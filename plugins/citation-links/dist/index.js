// Runs after the citations plugin (order 85) and points citations at their
// source (DOI first, else URL), looked up by citekey in the bibliography file.
// - Reference list: garden-web.csl prints no URLs and marks each title with
//   small caps; that marker span becomes the link. Entries with no link just
//   lose the marker.
// - In-text citations: the "#bib-<citekey>" link is swapped for the source.
import fs from "node:fs"
import path from "node:path"

const isMarker = (node) =>
  node.type === "element" &&
  node.tagName === "span" &&
  /font-variant:\s*small-caps/.test(String(node.properties?.style ?? ""))

const classes = (node) => [].concat(node.properties?.className ?? [])

function loadLinks(file) {
  const links = new Map()
  try {
    const items = JSON.parse(fs.readFileSync(path.resolve(file), "utf8"))
    for (const item of items) {
      const href = item.DOI ? `https://doi.org/${item.DOI}` : item.URL
      if (item.id && href) links.set(`bib-${String(item.id).toLowerCase()}`, href)
    }
  } catch (err) {
    console.warn(`[citation-links] could not read ${file}: ${err.message}`)
  }
  return links
}

export default function CitationLinks(userOpts) {
  const opts = { bibliographyFile: "./bibliography.json", ...userOpts }
  let links
  return {
    name: "CitationLinks",
    htmlPlugins() {
      return [
        () => (tree) => {
          links ??= loadLinks(opts.bibliographyFile)
          const walk = (node, href) => {
            if (node.type === "element" && classes(node).includes("csl-entry")) {
              href = links.get(String(node.properties?.id ?? "").toLowerCase()) ?? null
            }
            if (href !== undefined && isMarker(node)) {
              delete node.properties.style
              if (href) {
                node.tagName = "a"
                node.properties.href = href
                node.properties.className = ["external", "citation-title"]
                node.properties.rel = ["noopener", "noreferrer"]
              }
              return
            }
            // In-text citations: link straight to the source instead of the
            // reference entry. Sources with no DOI/URL keep the #bib link.
            const target = node.type === "element" && node.tagName === "a" && node.properties?.href
            if (typeof target === "string" && target.startsWith("#bib-")) {
              const out = links.get(target.slice(1).toLowerCase())
              if (out) {
                node.properties.href = out
                node.properties.className = ["external", "citation-link"]
                node.properties.rel = ["noopener", "noreferrer"]
              }
              return
            }
            for (const child of node.children ?? []) walk(child, href)
          }
          walk(tree, undefined)
        },
      ]
    },
  }
}
export { CitationLinks }
