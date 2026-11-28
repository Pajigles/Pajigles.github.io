// @ts-check
import { h, announce } from "./lib/dom.js";
import { fxEnabled } from "./lib/motion.js";

/*
 * Judo easter eggs. Deliberately small and hidden: no judo theming elsewhere.
 *   sudo ippon             -> ASCII throw + a joke
 *   kuzushi/tsukuri/kake   -> one line each, judo phase -> IR phase
 *   Konami code            -> brief "IPPON!" overlay
 *   footer                 -> a tiny 柔 mark (index.html)
 */

export const IPPON_ART = String.raw`
                 .   *    .
            \  _o_  /             uke: airborne
          --  ( | )  --  ,
               / \    ,'
     o      _ /   \_,'
    /|\____/                      tori: seoi-nage
    / \
  ===========================  [ IPPON ]  ======
`;

export const IPPON_JOKE =
  "ippon: one clean throw ends the match. if only one clean containment ended the incident.";

export const JUDO_PHASES = {
  kuzushi: "kuzushi (unbalance) -> detection: find the signal and take the attacker off balance first.",
  tsukuri: "tsukuri (fit-in) -> containment: get into position so the threat has nowhere to move.",
  kake: "kake (execution) -> eradication & recovery: commit to the throw, then restore and harden.",
};

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

export function showIppon() {
  if (document.querySelector(".ippon")) return;
  const el = h("div", { class: ["ippon", !fxEnabled() && "static"].filter(Boolean).join(" "), "aria-hidden": "true" }, h("span", null, "IPPON!"));
  document.body.append(el);
  announce("Ippon!");
  setTimeout(() => el.remove(), 1500);
}

export function initKonami() {
  let pos = 0;
  document.addEventListener("keydown", (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = key === KONAMI[pos] ? pos + 1 : key === KONAMI[0] ? 1 : 0;
    if (pos === KONAMI.length) {
      pos = 0;
      showIppon();
    }
  });
}
