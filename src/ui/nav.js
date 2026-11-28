// @ts-check
/** Mobile menu: collapses the tab bar behind a button with the same labels. */
export function initNav() {
  const btn = /** @type {HTMLButtonElement} */ (document.querySelector(".menu-btn"));
  const nav = /** @type {HTMLElement} */ (document.getElementById("primary-nav"));
  if (!btn || !nav) return;

  /** @param {boolean} open */
  const setOpen = (open) => {
    btn.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  };

  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    setOpen(open);
    if (open) nav.querySelector("a")?.focus();
  });

  nav.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      btn.focus();
    }
  });

  document.addEventListener("click", (e) => {
    if (!nav.classList.contains("is-open")) return;
    const t = /** @type {Node} */ (e.target);
    if (!nav.contains(t) && !btn.contains(t)) setOpen(false);
  });

  window.addEventListener("app:routechange", () => setOpen(false));

  // Arrow keys move between tabs on desktop (Tab still works as normal).
  const tabs = /** @type {HTMLAnchorElement[]} */ ([...nav.querySelectorAll(".tab")]);
  nav.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(/** @type {HTMLAnchorElement} */ (document.activeElement));
    if (i < 0) return;
    const horizontal = !btn.offsetParent; // menu button hidden => horizontal bar
    const next = horizontal ? "ArrowRight" : "ArrowDown";
    const prev = horizontal ? "ArrowLeft" : "ArrowUp";
    if (e.key === next) { e.preventDefault(); tabs[(i + 1) % tabs.length].focus(); }
    else if (e.key === prev) { e.preventDefault(); tabs[(i - 1 + tabs.length) % tabs.length].focus(); }
    else if (e.key === "Home") { e.preventDefault(); tabs[0].focus(); }
    else if (e.key === "End") { e.preventDefault(); tabs[tabs.length - 1].focus(); }
  });
}
