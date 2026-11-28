// @ts-check
import { h, store, announce } from "../lib/dom.js";
import { reducedMotion } from "../lib/motion.js";

/**
 * snake.exe: lazy-loaded from the terminal (`play snake`).
 * Arrows / WASD to steer, P or Space to pause, Esc to quit.
 * On touch screens there's a d-pad and swipe support.
 */

const GRID = 20;

/** Pause the background rain while playing, without loading it if it never started. */
function holdRain(hold) {
  if (!document.querySelector("canvas.rain")) return;
  import("../fx/rain.js").then((m) => m.holdRain(hold)).catch(() => {});
}
const BASE_TICK = 120;

/** @param {{ returnFocus?: HTMLElement }} [opts] */
export function launchSnake(opts = {}) {
  if (document.querySelector(".game-overlay")) return;

  const style = getComputedStyle(document.documentElement);
  const c1 = style.getPropertyValue("--c1").trim();
  const c2 = style.getPropertyValue("--c2").trim();
  const line = style.getPropertyValue("--line").trim();

  const score = h("span", { class: "v" }, "0");
  const best = h("span", { class: "v" }, store.get("snake-best") ?? "0");
  const msg = h("p", { class: "game-msg", "aria-live": "polite" }, "press any arrow key to start");
  const canvas = /** @type {HTMLCanvasElement} */ (h("canvas", {
    class: "game-canvas",
    width: "440",
    height: "440",
    role: "img",
    "aria-label": "Snake game board",
    tabindex: "0",
  }));
  const pad = (cls, label, dir) =>
    h("button", { class: cls, type: "button", "aria-label": label, onclick: () => steer(dir) }, { up: "▲", down: "▼", left: "◀", right: "▶" }[dir]);

  const quitBtn = h("button", { class: "icon-btn", type: "button", onclick: () => quit() }, "quit [esc]");
  const win = h("div", { class: "panel overlay-win game-win", role: "dialog", "aria-modal": "true", "aria-labelledby": "snake-title" },
    h("div", { class: "panel-bar" }, h("span", { class: "name", id: "snake-title" }, "snake.exe: exfiltrate the packets"), quitBtn),
    h("div", { class: "game-body" },
      h("p", { class: "game-hud" }, h("span", null, "score ", score), h("span", null, "best ", best)),
      canvas,
      msg,
      h("div", { class: "dpad" },
        pad("up", "Up", "up"), pad("left", "Left", "left"), pad("down", "Down", "down"), pad("right", "Right", "right")
      ),
      h("p", { class: "term-dim" }, "arrows / wasd · p pause · esc quit")
    )
  );
  const overlay = h("div", { class: "overlay game-overlay" }, win);
  document.body.append(overlay);
  const inertTargets = [document.querySelector(".topbar"), document.getElementById("main"), document.querySelector(".site-footer"), document.querySelector(".term-overlay")];
  inertTargets.forEach((el) => el?.setAttribute("inert", ""));
  holdRain(true);
  canvas.focus();

  const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
  const cell = canvas.width / GRID;

  /** @type {{x:number,y:number}[]} */
  let snake;
  let dir;
  /** @type {{x:number,y:number}[]} */
  let queue;
  let food;
  let points;
  let timer = 0;
  let state = "ready"; // ready | running | paused | over

  function reset() {
    snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }];
    dir = { x: 1, y: 0 };
    queue = [];
    points = 0;
    score.textContent = "0";
    food = spawn();
    draw();
  }

  function spawn() {
    let p;
    do p = { x: (Math.random() * GRID) | 0, y: (Math.random() * GRID) | 0 };
    while (snake.some((s) => s.x === p.x && s.y === p.y));
    return p;
  }

  function tickMs() {
    const speed = Math.max(60, BASE_TICK - points * 3);
    return reducedMotion() ? speed + 40 : speed;
  }

  function loop() {
    step();
    if (state === "running") timer = window.setTimeout(loop, tickMs());
  }

  function step() {
    if (queue.length) dir = queue.shift();
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID;
    const hitSelf = snake.some((s) => s.x === head.x && s.y === head.y);
    if (hitWall || hitSelf) return gameOver();
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      points += 1;
      score.textContent = String(points);
      food = spawn();
    } else {
      snake.pop();
    }
    draw();
  }

  function gameOver() {
    state = "over";
    const prev = Number(store.get("snake-best") ?? 0);
    if (points > prev) {
      store.set("snake-best", String(points));
      best.textContent = String(points);
    }
    msg.textContent = `connection reset. ${points} packet${points === 1 ? "" : "s"} exfiltrated. press enter to retry`;
    announce(msg.textContent);
    draw(true);
  }

  function draw(dead = false) {
    ctx.fillStyle = "#06070b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    for (let i = 1; i < GRID; i++) {
      ctx.beginPath(); ctx.moveTo(i * cell + 0.5, 0); ctx.lineTo(i * cell + 0.5, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * cell + 0.5); ctx.lineTo(canvas.width, i * cell + 0.5); ctx.stroke();
    }
    // packet
    ctx.fillStyle = c2;
    ctx.shadowColor = c2;
    ctx.shadowBlur = 12;
    ctx.fillRect(food.x * cell + 5, food.y * cell + 5, cell - 10, cell - 10);
    // snake
    ctx.shadowColor = c1;
    snake.forEach((s, i) => {
      ctx.fillStyle = dead ? c2 : c1;
      ctx.globalAlpha = i === 0 ? 1 : Math.max(0.35, 1 - i / (snake.length + 4));
      ctx.fillRect(s.x * cell + 2, s.y * cell + 2, cell - 4, cell - 4);
    });
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  /** @param {"up"|"down"|"left"|"right"} name */
  function steer(name) {
    const d = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }[name];
    const lastDir = queue.length ? queue[queue.length - 1] : dir;
    if (d.x === -lastDir.x && d.y === -lastDir.y) return; // no reversing into yourself
    if (d.x === lastDir.x && d.y === lastDir.y) { if (state === "ready") start(); return; }
    if (queue.length < 3) queue.push(d);
    if (state === "ready") start();
  }

  function start() {
    if (state === "running") return;
    if (state === "over") reset();
    state = "running";
    msg.textContent = "";
    clearTimeout(timer);
    timer = window.setTimeout(loop, tickMs());
  }

  function togglePause() {
    if (state === "running") {
      state = "paused";
      clearTimeout(timer);
      msg.textContent = "paused. press p to resume";
    } else if (state === "paused") {
      start();
    }
  }

  function quit() {
    clearTimeout(timer);
    document.removeEventListener("keydown", onKey, true);
    overlay.remove();
    inertTargets.forEach((el) => el?.removeAttribute("inert"));
    // The terminal overlay should stay modal if it was open underneath.
    const termOverlay = document.querySelector(".term-overlay");
    if (termOverlay && !(/** @type {HTMLElement} */ (termOverlay).hidden)) {
      [document.querySelector(".topbar"), document.getElementById("main"), document.querySelector(".site-footer")].forEach((el) => el?.setAttribute("inert", ""));
    }
    holdRain(false);
    opts.returnFocus?.focus({ preventScroll: true });
  }

  /** @param {KeyboardEvent} e */
  function onKey(e) {
    const map = {
      ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
      w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right",
    };
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); quit(); return; }
    if (e.key === "Tab") return; // let focus move between the board and quit button
    if (e.key in map) { e.preventDefault(); e.stopPropagation(); steer(/** @type {any} */ (map[e.key])); return; }
    if (e.key === "p" || e.key === "P" || e.key === " ") { e.preventDefault(); togglePause(); return; }
    if (e.key === "Enter" && state === "over") { e.preventDefault(); start(); }
  }
  document.addEventListener("keydown", onKey, true);

  // Swipe controls
  let touch = null;
  canvas.addEventListener("pointerdown", (e) => { touch = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener("pointerup", (e) => {
    if (!touch) return;
    const dx = e.clientX - touch.x;
    const dy = e.clientY - touch.y;
    touch = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) { if (state === "over") start(); return; }
    steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  });

  reset();
}
