// @ts-check
import { h, routeLink } from "../lib/dom.js";
import { panel } from "../ui/panels.js";

/**
 * Custom 404: a fake nmap scan of the missing path. The path is inserted with
 * textContent (via h()), so a crafted URL can't inject markup.
 * @param {HTMLElement} view
 * @param {{ path: string }} ctx
 */
export function render(view, ctx) {
  const target = decodeSafe(ctx.path).slice(0, 120);
  const now = new Date();
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const bad = (t) => h("span", { class: "bad" }, t);
  const hi = (t) => h("span", { class: "hi" }, t);

  view.append(
    h("header", { class: "page-head" },
      h("p", { class: "eyebrow" }, h("span", { class: "dim" }, "pj@frost:"), "~/404"),
      h("h1", { class: "page-title glitch", "data-text": "404: host unreachable" }, "404: host unreachable")
    ),
    panel({ name: "nmap", meta: "exit 1" },
      h("pre", { class: "scan" },
        hi("$ "), `nmap -sV -Pn ${location.host}${target}\n`,
        `Starting Nmap at ${stamp}\n`,
        `Nmap scan report for ${location.host}${target}\n`,
        "Host is up, but that path is not (0.0004s latency).\n",
        "PORT     STATE     SERVICE\n",
        "443/tcp  ", bad("filtered"), "  ", bad("route-not-found"), "\n\n",
        bad(`Note: ${target} returned no services. Host seems down or the page never existed.\n`),
        "Nmap done: 1 path scanned (", bad("0 hosts up"), ")\n"
      ),
      h("p", { class: "btn-row" },
        routeLink("/", "cd ~ (go home)", { class: "btn" }),
        routeLink("/projects", "_projects", { class: "btn btn--alt" })
      )
    )
  );
}

/** @param {number} n */
function pad(n) { return String(n).padStart(2, "0"); }

/** @param {string} s */
function decodeSafe(s) {
  try { return decodeURIComponent(s); } catch { return s; }
}
