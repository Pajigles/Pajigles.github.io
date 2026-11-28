// @ts-check
import { h } from "../lib/dom.js";
import { Terminal } from "./terminal.js";

/** The backtick (`) terminal overlay, available on every route. */

/** @type {HTMLElement | null} */
let overlay = null;
/** @type {Terminal | null} */
let term = null;
/** @type {Element | null} */
let lastFocus = null;

const background = () => [document.querySelector(".topbar"), document.getElementById("main"), document.querySelector(".site-footer")];

function build() {
  term = new Terminal({ inOverlay: true, close: () => close() });
  term.print(h("span", { class: "term-dim" }, "overlay shell. type 'help', 'exit' or press ` / Esc to close."));

  const closeBtn = h("button", { class: "icon-btn", type: "button", onclick: () => close() }, "close [esc]");
  const win = h("div", { class: "panel overlay-win", role: "dialog", "aria-modal": "true", "aria-labelledby": "term-ov-title" },
    h("div", { class: "panel-bar" },
      h("span", { class: "name", id: "term-ov-title" }, "terminal: ~"),
      closeBtn
    ),
    term.el
  );
  overlay = h("div", { class: "overlay term-overlay", hidden: true }, win);
  overlay.addEventListener("mousedown", (e) => { if (e.target === overlay) close(); });
  overlay.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); close(); }
  });
  document.body.append(overlay);
}

export function isOpen() {
  return Boolean(overlay && !overlay.hidden);
}

export function open() {
  if (!overlay) build();
  if (!overlay || !term || isOpen()) return;
  lastFocus = document.activeElement;
  overlay.hidden = false;
  background().forEach((el) => el?.setAttribute("inert", ""));
  term.focus();
}

/** @param {{ restoreFocus?: boolean }} [opts] */
export function close(opts = { restoreFocus: true }) {
  if (!overlay || !isOpen()) return;
  overlay.hidden = true;
  background().forEach((el) => el?.removeAttribute("inert"));
  if (opts.restoreFocus && lastFocus instanceof HTMLElement && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
}

export function toggle() {
  isOpen() ? close() : open();
}

export function initOverlay() {
  document.addEventListener("keydown", (e) => {
    if (e.key !== "`" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector(".game-overlay")) return;
    e.preventDefault();
    toggle();
  });
  // Following a route link from inside the overlay: close it and let the router place focus.
  window.addEventListener("app:routechange", () => close({ restoreFocus: false }));
}
