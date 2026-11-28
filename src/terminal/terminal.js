// @ts-check
import { h } from "../lib/dom.js";
import { execute, complete } from "./commands.js";

/** Command history is shared by every terminal instance (embedded + overlay). */
const history = /** @type {string[]} */ ([]);
let seq = 0;

/**
 * A small interactive terminal. Output is built with DOM nodes only, so
 * anything typed is rendered as text, never markup.
 */
export class Terminal {
  /**
   * @param {{ embedded?: boolean, inOverlay?: boolean, close?: () => void }} [opts]
   */
  constructor(opts = {}) {
    this.inOverlay = Boolean(opts.inOverlay);
    this.close = opts.close ?? null;
    this.hIndex = history.length;
    this.draft = "";
    const id = `term-${++seq}`;

    this.out = h("div", {
      class: "term-out",
      role: "log",
      "aria-label": "Terminal output",
      tabindex: "0",
    });
    this.input = /** @type {HTMLInputElement} */ (h("input", {
      class: "term-input",
      id: `${id}-in`,
      type: "text",
      autocomplete: "off",
      autocapitalize: "off",
      spellcheck: "false",
      enterkeyhint: "go",
      "aria-describedby": `${id}-hint`,
    }));
    this.input.setAttribute("autocorrect", "off");

    const prompt = h("label", { class: "term-prompt", for: `${id}-in` },
      "pj", h("span", { class: "at" }, "@"), "frost:~$",
      h("span", { class: "sr-only" }, " terminal command")
    );

    this.el = h("div", { class: ["term", opts.embedded && "term--embedded"].filter(Boolean).join(" ") },
      this.out,
      h("div", { class: "term-input-row" }, prompt, this.input),
      h("p", { class: "term-hint", id: `${id}-hint` },
        "type ", h("code", null, "help"), " · ↑↓ history · Tab completes (empty line: moves focus) · ",
        h("kbd", null, "`"), " overlay"
      )
    );

    // Clicking anywhere in the terminal focuses the prompt (unless selecting text or clicking a link).
    this.el.addEventListener("click", (e) => {
      const target = /** @type {Element} */ (e.target);
      if (target.closest("a, button, input")) return;
      if (String(window.getSelection() ?? "").length) return;
      this.input.focus({ preventScroll: true });
    });

    this.input.addEventListener("keydown", (e) => this.onKey(e));
  }

  /** @param {KeyboardEvent} e */
  onKey(e) {
    if (e.key === "Enter") {
      e.preventDefault();
      const line = this.input.value;
      this.input.value = "";
      this.run(line);
    } else if (e.key === "ArrowUp") {
      if (!history.length) return;
      e.preventDefault();
      if (this.hIndex === history.length) this.draft = this.input.value;
      this.hIndex = Math.max(0, this.hIndex - 1);
      this.setInput(history[this.hIndex]);
    } else if (e.key === "ArrowDown") {
      if (this.hIndex >= history.length) return;
      e.preventDefault();
      this.hIndex += 1;
      this.setInput(this.hIndex === history.length ? this.draft : history[this.hIndex]);
    } else if (e.key === "Tab" && !e.shiftKey && this.input.value.trim()) {
      // Only hijack Tab when there's something to complete, so keyboard users can still tab out.
      e.preventDefault();
      this.tabComplete();
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      this.clear();
    } else if (e.key === "c" && e.ctrlKey && !String(window.getSelection() ?? "")) {
      e.preventDefault();
      this.echo(this.input.value + "^C");
      this.input.value = "";
    }
  }

  /** @param {string} value */
  setInput(value) {
    this.input.value = value;
    requestAnimationFrame(() => this.input.setSelectionRange(value.length, value.length));
  }

  tabComplete() {
    const { value, options } = complete(this.input.value);
    if (value !== this.input.value) this.setInput(value);
    if (options.length > 1) {
      this.echo(this.input.value);
      this.print(h("span", { class: "term-dim" }, options.join("    ")));
    }
  }

  /** @param {string} line */
  async run(line) {
    this.echo(line);
    const trimmed = line.trim();
    if (trimmed && history[history.length - 1] !== trimmed) history.push(trimmed);
    this.hIndex = history.length;
    this.draft = "";
    if (!trimmed) return;
    try {
      await execute(trimmed, this);
    } catch (err) {
      console.error(err);
      this.print(h("span", { class: "term-err" }, "segfault: something broke running that command"));
    }
  }

  /** @param {string} line */
  echo(line) {
    this.print(h("span", { class: "term-echo" }, h("span", { class: "p" }, "pj@frost:~$ "), line));
  }

  /** @param {...any} nodes */
  print(...nodes) {
    this.out.append(h("div", { class: "term-line" }, ...nodes));
    this.out.scrollTop = this.out.scrollHeight;
  }

  clear() {
    this.out.replaceChildren();
  }

  focus() {
    this.input.focus({ preventScroll: true });
  }

  history() {
    return history.slice();
  }
}
