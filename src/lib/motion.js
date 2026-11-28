// @ts-check
import { store } from "./dom.js";

/**
 * Motion / effects preferences.
 *  - prefers-reduced-motion: reduce  -> no rain, glitch, scanlines or typing.
 *  - `fx off` in the terminal         -> same, as a per-visitor choice (saved locally).
 */
const mq = window.matchMedia("(prefers-reduced-motion: reduce)");

export function reducedMotion() {
  return mq.matches;
}

export function fxEnabled() {
  return !mq.matches && store.get("fx") !== "off";
}

/** @param {boolean} on */
export function setFx(on) {
  store.set("fx", on ? "on" : "off");
  applyFxClass();
  window.dispatchEvent(new CustomEvent("fxchange", { detail: { on: fxEnabled() } }));
}

export function applyFxClass() {
  const root = document.documentElement;
  root.classList.toggle("fx-off", !fxEnabled());
  root.classList.toggle("js-motion", fxEnabled());
}

mq.addEventListener("change", () => {
  applyFxClass();
  window.dispatchEvent(new CustomEvent("fxchange", { detail: { on: fxEnabled() } }));
});

/** Promise that resolves after `ms`, or immediately when motion is off. */
export function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, fxEnabled() ? ms : 0));
}
