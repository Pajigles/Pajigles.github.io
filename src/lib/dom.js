// @ts-check
/**
 * Tiny DOM helpers. Everything is built with createElement + textContent, never
 * innerHTML, so content (and anything a visitor types into the terminal) can't
 * inject markup. This also keeps us compatible with a strict CSP.
 */

/**
 * @typedef {Node | string | number | null | undefined | false} Child
 * @param {string} tag
 * @param {Record<string, any> | null} [attrs]
 * @param {...(Child | Child[])} children
 * @returns {HTMLElement}
 */
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [key, value] of Object.entries(attrs)) {
      if (value === undefined || value === null || value === false) continue;
      if (key === "class") el.className = String(value);
      else if (key === "dataset") Object.assign(el.dataset, value);
      else if (key.startsWith("on") && typeof value === "function") {
        el.addEventListener(key.slice(2).toLowerCase(), value);
      } else if (key === "style") {
        throw new Error("Use classes or el.style.setProperty, not style attributes (CSP).");
      } else if (value === true) el.setAttribute(key, "");
      else el.setAttribute(key, String(value));
    }
  }
  append(el, children);
  return el;
}

/** @param {Node} parent @param {any[]} children */
export function append(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    parent.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return parent;
}

/** @param {Element} el */
export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

/**
 * External link: new tab, rel="noopener noreferrer", and a screen-reader hint.
 * @param {string} href
 * @param {Child | Child[]} label
 * @param {Record<string, any>} [attrs]
 */
export function extLink(href, label, attrs = {}) {
  const cls = ["ext", attrs.class].filter(Boolean).join(" ");
  return h(
    "a",
    { ...attrs, class: cls, href, target: "_blank", rel: "noopener noreferrer" },
    label,
    h("span", { class: "sr-only" }, " (opens in a new tab)")
  );
}

/**
 * Internal route link (handled by the router, no reload).
 * @param {string} path
 * @param {Child | Child[]} label
 * @param {Record<string, any>} [attrs]
 */
export function routeLink(path, label, attrs = {}) {
  return h("a", { ...attrs, href: path }, label);
}

/** Polite screen-reader announcement via the shared live region. */
export function announce(message) {
  const live = document.getElementById("live");
  if (!live) return;
  live.textContent = "";
  // Next frame so repeated identical messages are still announced.
  requestAnimationFrame(() => { live.textContent = message; });
}

/** Safe localStorage wrappers (private windows can throw). */
export const store = {
  /** @param {string} key */
  get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  /** @param {string} key @param {string} value */
  set(key, value) {
    try { localStorage.setItem(key, value); } catch { /* ignore */ }
  },
};
