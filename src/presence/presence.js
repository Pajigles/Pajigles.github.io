// @ts-check
import { h } from "../lib/dom.js";
import { reducedMotion } from "../lib/motion.js";

/**
 * OPTIONAL live presence: other visitors' cursors + an "online" badge.
 * Only loaded when config.presence.enabled is true AND a url is set.
 *
 * Privacy by design:
 *  - no identifiers are created or stored client-side (no cookies, no storage)
 *  - the only data sent is { type, path, x, y }: the route and a cursor
 *    position as a 0..1 fraction of the viewport, rounded to 3 decimals
 *  - peer ids come from the relay and are only used as in-memory map keys
 *  - all incoming data is validated and rendered without innerHTML
 * Protocol and server requirements: README.md, "Live presence".
 *
 * @param {{ url: string, showCursors: boolean, showBadge: boolean }} cfg
 */
export function startPresence(cfg) {
  let url;
  try {
    url = new URL(cfg.url);
    if (url.protocol !== "wss:" && !(url.protocol === "ws:" && ["localhost", "127.0.0.1"].includes(url.hostname))) {
      console.warn("[presence] refusing non-wss URL");
      return;
    }
  } catch {
    console.warn("[presence] invalid URL");
    return;
  }

  const MAX_PEERS = 40;
  const showCursors = cfg.showCursors && !reducedMotion() && window.matchMedia("(pointer: fine)").matches;
  /** @type {Map<string, HTMLElement>} */
  const cursors = new Map();
  const count = h("span", null, "1");
  const badge = cfg.showBadge
    ? h("div", { class: "presence-badge", role: "status" }, h("span", { class: "dot", "aria-hidden": "true" }), count, " online")
    : null;
  if (badge) document.body.append(badge);

  /** @type {WebSocket | null} */
  let ws = null;
  let retries = 0;
  let lastSend = 0;

  const send = (msg) => { if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg)); };
  const round = (n) => Math.round(Math.min(1, Math.max(0, n)) * 1000) / 1000;

  /** @param {PointerEvent} e */
  const onMove = (e) => {
    const t = performance.now();
    if (t - lastSend < 80) return;
    lastSend = t;
    send({ type: "cursor", path: location.pathname, x: round(e.clientX / innerWidth), y: round(e.clientY / innerHeight) });
  };

  /** @param {MessageEvent} ev */
  const onMessage = (ev) => {
    if (typeof ev.data !== "string" || ev.data.length > 20000) return;
    let msg;
    try { msg = JSON.parse(ev.data); } catch { return; }
    if (!msg || msg.type !== "peers") return;
    if (Number.isInteger(msg.count) && msg.count >= 0) count.textContent = String(Math.min(msg.count, 9999));
    if (!showCursors || !Array.isArray(msg.cursors)) return;

    const seen = new Set();
    for (const c of msg.cursors.slice(0, MAX_PEERS)) {
      if (!c || typeof c.id !== "string" || c.id.length > 64) continue;
      if (typeof c.x !== "number" || typeof c.y !== "number" || c.path !== location.pathname) continue;
      seen.add(c.id);
      let el = cursors.get(c.id);
      if (!el) {
        el = h("div", { class: "peer-cursor", "aria-hidden": "true" });
        document.body.append(el);
        cursors.set(c.id, el);
      }
      el.style.transform = `translate(${round(c.x) * innerWidth}px, ${round(c.y) * innerHeight}px)`;
    }
    for (const [id, el] of cursors) if (!seen.has(id)) { el.remove(); cursors.delete(id); }
  };

  const connect = () => {
    ws = new WebSocket(url.toString());
    ws.addEventListener("open", () => { retries = 0; });
    ws.addEventListener("message", onMessage);
    ws.addEventListener("close", () => {
      for (const el of cursors.values()) el.remove();
      cursors.clear();
      if (retries++ < 3 && !document.hidden) setTimeout(connect, 2000 * retries);
    });
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) ws?.close();
    else if (!ws || ws.readyState === WebSocket.CLOSED) { retries = 0; connect(); }
  });
  connect();
}
