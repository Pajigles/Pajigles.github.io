// @ts-check
import { h, announce } from "./lib/dom.js";
import { profile } from "./content.js";
import * as hello from "./pages/hello.js";
import * as about from "./pages/about.js";
import * as projects from "./pages/projects.js";
import * as nowPage from "./pages/now.js";
import * as more from "./pages/more.js";
import * as contactPage from "./pages/contact.js";
import * as notFound from "./pages/notfound.js";

/**
 * @typedef {{ render: (view: HTMLElement, ctx: { path: string }) => (void | (() => void)) }} Page
 * @typedef {{ path: string, label: string, page: Page }} Route
 */

/** Keep in sync with ROUTES in serve.py. @type {Route[]} */
export const ROUTES = [
  { path: "/", label: "_hello", page: hello },
  { path: "/about-me", label: "_about-me", page: about },
  { path: "/projects", label: "_projects", page: projects },
  { path: "/now", label: "_now", page: nowPage },
  { path: "/more", label: "_more", page: more },
  { path: "/contact-me", label: "_contact-me", page: contactPage },
];

/** @param {string} path */
export function normalize(path) {
  const clean = "/" + path.split(/[?#]/)[0].split("/").filter(Boolean).join("/");
  return clean.toLowerCase().replace(/\/index\.html$/, "/").replace(/(.)\/$/, "$1");
}

/** @param {string} path */
export function findRoute(path) {
  return ROUTES.find((r) => r.path === normalize(path)) ?? null;
}

/** @type {null | (() => void)} */
let cleanup = null;
/** @type {HTMLElement} */
let main;

/**
 * @param {string} path
 * @param {{ focus?: boolean }} [opts]
 */
function render(path, opts = {}) {
  const route = findRoute(path);
  if (cleanup) { try { cleanup(); } catch (err) { console.error(err); } }
  cleanup = null;

  const view = h("div", { class: "page" });
  main.replaceChildren(view);
  const result = (route ? route.page : notFound).render(view, { path });
  cleanup = typeof result === "function" ? result : null;

  const label = route ? route.label : "_404";
  document.title = route?.path === "/" ? `${profile.name} · ${profile.title}` : `${label} · ${profile.name}`;
  updateTabs(route?.path ?? "");
  // Fire before moving focus: the terminal overlay closes (and un-inerts the page) on this.
  window.dispatchEvent(new CustomEvent("app:routechange", { detail: { path: route?.path ?? null } }));

  if (opts.focus) {
    window.scrollTo(0, 0);
    const heading = view.querySelector("h1");
    if (heading instanceof HTMLElement) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    } else {
      main.focus({ preventScroll: true });
    }
    announce(`${label.replace(/^_/, "").replace(/-/g, " ")} page`);
  }
}

/** @param {string} activePath */
function updateTabs(activePath) {
  document.querySelectorAll(".tab").forEach((tab) => {
    const href = tab.getAttribute("href") ?? "";
    if (normalize(href) === activePath) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
}

/**
 * @param {string} path
 * @param {{ replace?: boolean }} [opts]
 */
export function navigate(path, opts = {}) {
  const url = new URL(path, location.origin);
  if (url.origin !== location.origin) return;
  const target = url.pathname + url.search + url.hash;
  if (target === location.pathname + location.search + location.hash) {
    render(url.pathname, { focus: true });
    return;
  }
  if (opts.replace) history.replaceState(null, "", target);
  else history.pushState(null, "", target);
  render(url.pathname, { focus: true });
  scrollToHash(url.hash);
}

/** @param {string} hash */
function scrollToHash(hash) {
  if (!hash) return;
  const el = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (el) requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
}

/** @param {MouseEvent} event */
function onClick(event) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const anchor = /** @type {Element} */ (event.target).closest?.("a[href]");
  if (!(anchor instanceof HTMLAnchorElement)) return;
  if (anchor.target && anchor.target !== "_self") return;
  if (anchor.hasAttribute("download")) return;
  const url = new URL(anchor.href);
  if (url.origin !== location.origin) return;
  // Same-page hash links (e.g. the skip link) keep native behaviour.
  if (url.pathname === location.pathname && url.hash) return;
  if (/\.[a-z0-9]+$/i.test(url.pathname)) return; // real files
  event.preventDefault();
  navigate(url.pathname + url.search + url.hash);
}

export function startRouter() {
  main = /** @type {HTMLElement} */ (document.getElementById("main"));
  document.addEventListener("click", onClick);
  window.addEventListener("popstate", () => render(location.pathname, { focus: true }));
  window.addEventListener("app:navigate", (e) => navigate(/** @type {CustomEvent} */ (e).detail.path));
  render(location.pathname, { focus: false });
  scrollToHash(location.hash);
}
