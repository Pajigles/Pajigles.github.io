// @ts-check
/**
 * "Packet rain": a canvas background of falling hex and symbol glyphs.
 * Lazy-loaded after first paint, only when effects are allowed.
 *  - pauses when the tab is hidden or the canvas is off screen
 *  - columns near the cursor speed up and flare into the secondary accent
 *  - capped at ~30fps and 1.5x DPR to stay cheap
 */

const GLYPHS = "0123456789ABCDEF<>/{}[]#$%&*+=;:_|~^".split("");
const FONT_PX = 15;
const FRAME_MS = 1000 / 30;
const MOUSE_RADIUS = 140;

/** @type {HTMLCanvasElement | null} */
let canvas = null;
/** @type {CanvasRenderingContext2D | null} */
let ctx = null;
let running = false;
let visible = true;
let raf = 0;
let last = 0;
let width = 0;
let height = 0;
let dpr = 1;
/** @type {{ y: number, speed: number }[]} */
let columns = [];
const mouse = { x: -1e4, y: -1e4 };
let colors = { c1: "#00e5ff", c2: "#ff3dcb", bg: "#06070b" };
/** @type {IntersectionObserver | null} */
let io = null;

function readColors() {
  const s = getComputedStyle(document.documentElement);
  colors = {
    c1: s.getPropertyValue("--c1").trim() || colors.c1,
    c2: s.getPropertyValue("--c2").trim() || colors.c2,
    bg: s.getPropertyValue("--bg").trim() || colors.bg,
  };
}

function resize() {
  if (!canvas || !ctx) return;
  dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = `${FONT_PX}px "JetBrains Mono", monospace`;
  const count = Math.ceil(width / FONT_PX);
  columns = Array.from({ length: count }, (_, i) => columns[i] ?? {
    y: Math.random() * -height,
    speed: 0.5 + Math.random() * 0.9,
  });
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, width, height);
}

/** @param {number} t */
function frame(t) {
  raf = requestAnimationFrame(frame);
  if (t - last < FRAME_MS || !ctx) return;
  last = t;

  // Fade the previous frame to leave trails.
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 1;

  for (let i = 0; i < columns.length; i++) {
    const col = columns[i];
    const x = i * FONT_PX;
    const dx = x - mouse.x;
    const dy = col.y - mouse.y;
    const near = dx * dx + dy * dy < MOUSE_RADIUS * MOUSE_RADIUS;
    const columnNear = Math.abs(dx) < MOUSE_RADIUS * 0.6;

    ctx.fillStyle = near ? colors.c2 : Math.random() > 0.975 ? "#ffffff" : colors.c1;
    ctx.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], x, col.y);

    col.y += FONT_PX * col.speed * (columnNear ? 1.9 : 1);
    if (col.y > height + FONT_PX && Math.random() > 0.96) {
      col.y = -FONT_PX * (1 + Math.random() * 20);
      col.speed = 0.5 + Math.random() * 0.9;
    }
  }
}

function play() {
  if (!running || !visible || document.hidden || raf) return;
  last = 0;
  raf = requestAnimationFrame(frame);
}

function pause() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
}

/** @param {PointerEvent} e */
function onPointer(e) {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
}
function onLeave() {
  mouse.x = mouse.y = -1e4;
}
function onVisibility() {
  document.hidden ? pause() : play();
}
function onTheme() {
  readColors();
}

export function startRain() {
  if (running) return;
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.className = "rain";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);
    ctx = canvas.getContext("2d", { alpha: false });
    io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? play() : pause();
    });
    io.observe(canvas);
  }
  running = true;
  readColors();
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("pointerleave", onLeave);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("themechange", onTheme);
  requestAnimationFrame(() => canvas?.classList.add("is-on"));
  play();
}

export function stopRain() {
  running = false;
  pause();
  canvas?.classList.remove("is-on");
  window.removeEventListener("resize", resize);
  window.removeEventListener("pointermove", onPointer);
  document.removeEventListener("pointerleave", onLeave);
  document.removeEventListener("visibilitychange", onVisibility);
  window.removeEventListener("themechange", onTheme);
}

/** Pause while something else needs the frame budget (e.g. the game). */
export function holdRain(hold) {
  hold ? pause() : play();
}
