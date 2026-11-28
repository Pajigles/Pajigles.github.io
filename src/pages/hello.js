// @ts-check
import { h, routeLink } from "../lib/dom.js";
import { fxEnabled } from "../lib/motion.js";
import { profile } from "../content.js";
import { panel } from "../ui/panels.js";
import { Terminal } from "../terminal/terminal.js";

const BOOT = [
  ["ok", "POST", "sec-os v2.6 // memory check passed"],
  ["ok", " OK ", "mounting /dossier (read-only)"],
  ["ok", " OK ", "loading threat-intel feeds"],
  ["ok", " OK ", "starting ird (incident response daemon)"],
  ["ok", " OK ", "training noise filter (ai-soc)"],
  ["warn", "WARN", "visitor detected: not an adversary (probably)"],
  ["ok", " OK ", "handshake complete. welcome."],
];
const BOOT_STEP_MS = 230; // 7 lines -> ~1.6s, plus the whoami reveal < 3s total

function bootSeen() {
  try { return sessionStorage.getItem("booted") === "1"; } catch { return true; }
}
function markBooted() {
  try { sessionStorage.setItem("booted", "1"); } catch { /* ignore */ }
}

/** @param {HTMLElement} view */
export function render(view) {
  /** @type {number[]} */
  const timers = [];
  const cleanups = /** @type {(() => void)[]} */ ([]);

  const stage = h("div", { class: "hello-stage" });
  view.append(stage);

  const showIntro = (animate) => {
    stage.replaceChildren(intro(animate));
    const term = new Terminal({ embedded: true });
    term.print(h("span", { class: "term-dim" }, "interactive shell. type 'help' to start, or just use the tabs."));
    view.append(
      panel({ name: "shell: pj@frost", meta: "tty1", class: animate ? "reveal" : undefined },
        h("div", { class: "term-wrap" }, term.el))
    );
  };

  if (!fxEnabled() || bootSeen()) {
    showIntro(false);
    return;
  }

  // ---- Boot sequence (skippable, < 3s) ----
  markBooted();
  const log = h("div", { class: "boot", "aria-hidden": "true" });
  const skip = h("button", { class: "boot-skip", type: "button" }, "skip boot [any key]");
  stage.append(h("p", { class: "sr-only" }, "Booting. Press any key to skip."), log, skip);

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    document.removeEventListener("keydown", onKey, true);
    showIntro(true);
  };
  /** @param {KeyboardEvent} e */
  const onKey = (e) => {
    if (e.key === "Tab" || e.key === "Shift") return;
    if (e.key !== "`") e.preventDefault();
    finish();
  };
  document.addEventListener("keydown", onKey, true);
  skip.addEventListener("click", finish);
  cleanups.push(() => document.removeEventListener("keydown", onKey, true));

  BOOT.forEach(([kind, tag, text], i) => {
    timers.push(window.setTimeout(() => {
      log.append(h("p", { class: "boot-line" }, "[", h("span", { class: kind }, tag), "] ", text));
    }, i * BOOT_STEP_MS));
  });
  timers.push(window.setTimeout(finish, BOOT.length * BOOT_STEP_MS + 350));

  return () => {
    timers.forEach(clearTimeout);
    cleanups.forEach((fn) => fn());
  };
}

/** @param {boolean} animate */
function intro(animate) {
  const cmd = h("span", null, "whoami");
  const block = h("section", { class: ["whoami", animate && "reveal"].filter(Boolean).join(" "), "aria-labelledby": "hero-name" },
    h("p", { class: "cmd", "aria-hidden": "true" }, h("span", { class: "p" }, "pj@frost:~$ "), cmd),
    h("h1", { id: "hero-name", class: "hero-name glitch", "data-text": profile.name }, profile.name),
    h("p", { class: "hero-title" }, profile.title),
    h("p", { class: "hero-summary" }, profile.summary),
    h("p", { class: "hero-motto" }, profile.motto),
    h("div", { class: "btn-row" },
      routeLink("/about-me", "_about-me", { class: "btn" }),
      routeLink("/projects", "_projects", { class: "btn" }),
      routeLink("/contact-me", "_contact-me", { class: "btn btn--alt" })
    )
  );
  if (animate) typeInto(cmd, "whoami");
  return block;
}

/** Typing effect for the prompt line. Only called when motion is allowed. */
function typeInto(el, text) {
  el.textContent = "";
  [...text].forEach((ch, i) => setTimeout(() => { el.textContent += ch; }, 40 * i));
}
