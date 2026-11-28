// @ts-check
import { h } from "../lib/dom.js";

/**
 * A neon "window": title bar + body.
 * @param {{ name: string, meta?: string, labelledBy?: string, class?: string }} opts
 * @param {...any} children
 */
export function panel(opts, ...children) {
  return h(
    "section",
    { class: ["panel", opts.class].filter(Boolean).join(" "), "aria-labelledby": opts.labelledBy },
    h("div", { class: "panel-bar", "aria-hidden": "true" },
      h("span", { class: "name" }, opts.name),
      h("span", null, opts.meta ?? "rw-r--r--")
    ),
    h("div", { class: "panel-body" }, ...children)
  );
}

/**
 * The themed "under construction" block for anything without content yet.
 * @param {string} module  e.g. "/now"
 * @param {{ inline?: boolean, note?: string }} [opts]
 */
export function underConstruction(module, opts = {}) {
  return h(
    "div",
    { class: ["uc", opts.inline && "uc--inline"].filter(Boolean).join(" ") },
    h("div", { class: "uc-stripe", "aria-hidden": "true" }),
    h("div", { class: "uc-body" },
      h("p", { class: "uc-req" }, `> GET ${module}`),
      h("p", { class: "uc-status" }, "[ STATUS: 503 ] module under construction // check back soon"),
      opts.note ? h("p", { class: "uc-note" }, opts.note) : null
    )
  );
}

/**
 * Page header: eyebrow (terminal path) + h1 + optional lede.
 * @param {{ path: string, title: string, lede?: any, id?: string }} opts
 */
export function pageHeader(opts) {
  return h("header", { class: "page-head" },
    h("p", { class: "eyebrow" }, h("span", { class: "dim" }, "pj@frost:"), opts.path),
    h("h1", { class: "page-title", id: opts.id }, opts.title),
    opts.lede ? h("p", { class: "page-lede" }, opts.lede) : null
  );
}
