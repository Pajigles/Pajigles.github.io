// @ts-check
/**
 * Decoupled navigation: modules (terminal, pages) call go("/path") without
 * importing the router, which avoids import cycles.
 * @param {string} path
 */
export function go(path) {
  window.dispatchEvent(new CustomEvent("app:navigate", { detail: { path } }));
}
