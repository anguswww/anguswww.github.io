// garden-web.csl prints no URLs. Instead it marks each reference title with
// small caps; this runs after the citations plugin (order 85) and swaps that
// marker span for a link to the source (DOI first, else URL). Entries with no
// link just lose the marker. Keys are matched via the entry id (bib-<citekey>).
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
            for (const child of node.children ?? []) walk(child, href)
          }
          walk(tree, undefined)
        },
      ]
    },
  }
}
export { CitationLinks }
