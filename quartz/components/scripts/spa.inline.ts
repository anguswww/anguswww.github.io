import micromorph from "micromorph"
import { FullSlug, RelativeURL, getFullSlug, normalizeRelativeURLs } from "../../util/path"
import { fetchCanonical, holdScroll } from "./util"

// Which shortcut the search field's hint shows: ⌘K on Apple devices, Ctrl K elsewhere
// (custom.scss reads this). <html> survives page swaps, so once is enough.
{
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
    navigator.platform
  document.documentElement.dataset.platform = /mac|iphone|ipad|ipod/i.test(platform)
    ? "apple"
    : "other"
}

// adapted from `micromorph`
// https://github.com/natemoo-re/micromorph
const NODE_TYPE_ELEMENT = 1
let announcer = document.createElement("route-announcer")
const isElement = (target: EventTarget | null): target is Element =>
  (target as Node)?.nodeType === NODE_TYPE_ELEMENT
const isLocalUrl = (href: string) => {
  try {
    const url = new URL(href)
    if (window.location.origin === url.origin) {
      return true
    }
  } catch (e) {}
  return false
}

const isSamePage = (url: URL): boolean => {
  const sameOrigin = url.origin === window.location.origin
  const samePath = url.pathname === window.location.pathname
  return sameOrigin && samePath
}

const getOpts = ({ target }: Event): { url: URL; scroll?: boolean } | undefined => {
  if (!isElement(target)) return
  if (target.attributes.getNamedItem("target")?.value === "_blank") return
  const a = target.closest("a")
  if (!a) return
  if ("routerIgnore" in a.dataset) return
  const { href } = a
  if (!isLocalUrl(href)) return
  return { url: new URL(href), scroll: "routerNoscroll" in a.dataset ? false : undefined }
}

function notifyNav(url: FullSlug) {
  const event: CustomEventMap["nav"] = new CustomEvent("nav", { detail: { url } })
  document.dispatchEvent(event)
}

const cleanupFns: Set<(...args: any[]) => void> = new Set()
window.addCleanup = (fn) => cleanupFns.add(fn)

function startLoading() {
  document.querySelector(".navigation-progress")?.remove()
  const loadingBar = document.createElement("div")
  loadingBar.className = "navigation-progress"
  loadingBar.style.width = "0"
  document.body.prepend(loadingBar)

  setTimeout(() => {
    loadingBar.style.width = "80%"
  }, 100)
}

function stopLoading() {
  const loadingBar = document.querySelector(".navigation-progress")
  if (loadingBar) {
    loadingBar.remove()
  }
}

let isNavigating = false
let p: DOMParser
let stopHold: (() => void) | undefined

// Jump to `#id` and stay on it while images above it load (see holdScroll)
function scrollToHash(hash: string) {
  stopHold?.()
  stopHold = undefined
  const id = decodeURIComponent(hash.substring(1))
  if (!document.getElementById(id)) return
  // looked up each time: the page being replaced can have an element with the same
  // id (e.g. a transclusion of this very section), and morphing may swap nodes
  // instant: base.scss sets `scroll-behavior: smooth`, and a smooth scroll restarted on
  // every image load never catches up with the heading it's chasing
  stopHold = holdScroll(
    () => document.getElementById(id)?.scrollIntoView({ behavior: "instant" }),
    [document.body],
  )
}
async function _navigate(url: URL, isBack: boolean = false) {
  isNavigating = true
  startLoading()
  p = p || new DOMParser()
  // Where the page really came from: a redirect (e.g. `folder` → `folder/`, or an alias page's
  // canonical link) changes the base its relative links resolve against, and the address bar
  // should show it too. fetch() drops the #hash, so keep the requested one.
  let finalUrl = url
  // A page fetched ahead (prefetch.inline.ts) is shown at once; one still loading is awaited.
  const prefetched = await window.quartzPrefetch?.load(url)
  if (prefetched && prefetched.text === undefined) {
    // not a page (e.g. a file served without an extension): let the browser open it
    window.location.assign(url)
    return
  }
  if (prefetched) {
    finalUrl = new URL(prefetched.url)
    finalUrl.hash = url.hash
  }
  const contents = prefetched
    ? prefetched.text
    : await fetchCanonical(url)
        .then((res) => {
          if (res.url) {
            finalUrl = new URL(res.url)
            finalUrl.hash = url.hash
          }
          const contentType = res.headers.get("content-type")
          if (contentType?.startsWith("text/html")) {
            return res.text()
          } else {
            window.location.assign(url)
          }
        })
        .catch(() => {
          window.location.assign(url)
        })

  if (!contents) return

  stopHold?.()
  stopHold = undefined

  // notify about to nav
  const event: CustomEventMap["prenav"] = new CustomEvent("prenav", { detail: {} })
  document.dispatchEvent(event)

  // cleanup old
  cleanupFns.forEach((fn) => fn())
  cleanupFns.clear()

  const html = p.parseFromString(contents, "text/html")
  normalizeRelativeURLs(html, finalUrl)

  let title = html.querySelector("title")?.textContent
  if (title) {
    document.title = title
  } else {
    const h1 = document.querySelector("h1")
    title = h1?.innerText ?? h1?.textContent ?? url.pathname
  }
  if (announcer.textContent !== title) {
    announcer.textContent = title
  }
  announcer.dataset.persist = ""
  html.body.appendChild(announcer)

  // Swap the page in, inside a view transition where the browser has them, so the
  // reading column morphs to the next note (see "Page morphs" in custom.scss).
  // Skipped when the reader asked for reduced motion.
  const swap = (scrollBehavior: ScrollBehavior) => {
    document.querySelector(".navigation-progress")?.remove()
    micromorph(document.body, html.body)

    // scroll into place and add history
    if (!isBack) {
      if (url.hash) {
        scrollToHash(url.hash)
      } else {
        window.scrollTo({ top: 0, behavior: scrollBehavior })
      }
    }
  }
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (typeof document.startViewTransition === "function" && !reduceMotion) {
    // the morph stands in for the smooth scroll back to the top
    await document.startViewTransition(() => swap("instant")).updateCallbackDone
  } else {
    swap("auto")
  }

  // now, patch head, re-executing scripts
  const elementsToRemove = document.head.querySelectorAll(":not([data-persist])")
  elementsToRemove.forEach((el) => el.remove())
  const elementsToAdd = html.head.querySelectorAll(":not([data-persist])")
  elementsToAdd.forEach((el) => document.head.appendChild(el))

  // delay setting the url until now
  // at this point everything is loaded so changing the url should resolve to the correct addresses
  if (!isBack) {
    history.pushState({}, "", finalUrl)
  }

  notifyNav(getFullSlug(window))
  delete announcer.dataset.persist
}

async function navigate(url: URL, isBack: boolean = false) {
  if (isNavigating) return
  isNavigating = true
  try {
    await _navigate(url, isBack)
  } catch (e) {
    console.error(e)
    window.location.assign(url)
  } finally {
    stopLoading()
    isNavigating = false
  }
}

window.spaNavigate = navigate

function createRouter() {
  if (typeof window !== "undefined") {
    window.addEventListener("click", async (event) => {
      const { url } = getOpts(event) ?? {}
      // dont hijack behaviour, just let browser act normally
      if (!url || event.ctrlKey || event.metaKey) return
      event.preventDefault()

      if (isSamePage(url) && url.hash) {
        // same page: everything has loaded, so the smooth scroll is fine
        stopHold?.()
        document.getElementById(decodeURIComponent(url.hash.substring(1)))?.scrollIntoView()
        history.pushState({}, "", url)
        return
      }

      navigate(url, false)
    })

    window.addEventListener("popstate", (event) => {
      const { url } = getOpts(event) ?? {}
      if (window.location.hash && window.location.pathname === url?.pathname) return
      navigate(new URL(window.location.toString()), true)
      return
    })
  }

  return new (class Router {
    go(pathname: RelativeURL) {
      const url = new URL(pathname, window.location.toString())
      return navigate(url, false)
    }

    back() {
      return window.history.back()
    }

    forward() {
      return window.history.forward()
    }
  })()
}

createRouter()
notifyNav(getFullSlug(window))

if (!customElements.get("route-announcer")) {
  const attrs = {
    "aria-live": "assertive",
    "aria-atomic": "true",
    style:
      "position: absolute; left: 0; top: 0; clip: rect(0 0 0 0); clip-path: inset(50%); overflow: hidden; white-space: nowrap; width: 1px; height: 1px",
  }

  customElements.define(
    "route-announcer",
    class RouteAnnouncer extends HTMLElement {
      constructor() {
        super()
      }
      connectedCallback() {
        for (const [key, value] of Object.entries(attrs)) {
          this.setAttribute(key, value)
        }
      }
    },
  )
}
