// @ts-check
import { profile } from "./content.js";
import { config } from "./config.js";
import { store } from "./lib/dom.js";
import { applyFxClass, fxEnabled } from "./lib/motion.js";
import { startRouter } from "./router.js";
import { initNav } from "./ui/nav.js";
import { initOverlay } from "./terminal/overlay.js";
import { initKonami } from "./eggs.js";

// Restore the visitor's terminal-chosen skin and effects preference first, to avoid a flash.
const savedTheme = store.get("theme");
if (savedTheme && savedTheme !== "default") document.documentElement.dataset.theme = savedTheme;
applyFxClass();

const wordmark = document.getElementById("wordmark");
if (wordmark) wordmark.textContent = profile.wordmark;
const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());

initNav();
startRouter();
initOverlay();
initKonami();

// ---- Heavy, optional bits are lazy-loaded after first paint ----------------

/** @param {() => void} fn */
const whenIdle = (fn) =>
  "requestIdleCallback" in window ? window.requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 600);

/** @type {Promise<typeof import("./fx/rain.js")> | null} */
let rainModule = null;
function syncRain() {
  if (fxEnabled()) {
    rainModule ??= import("./fx/rain.js");
    rainModule.then((m) => m.startRain());
  } else if (rainModule) {
    rainModule.then((m) => m.stopRain());
  }
}
window.addEventListener("load", () => whenIdle(syncRain));
window.addEventListener("fxchange", syncRain);

if (config.presence.enabled && config.presence.url) {
  window.addEventListener("load", () => whenIdle(() => import("./presence/presence.js").then((m) => m.startPresence(config.presence))));
}
