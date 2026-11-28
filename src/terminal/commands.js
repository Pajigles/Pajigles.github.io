// @ts-check
import { h, extLink, routeLink, store, announce } from "../lib/dom.js";
import { go } from "../lib/bus.js";
import { setFx, fxEnabled } from "../lib/motion.js";
import {
  profile, bio, credentials, experience, skills, projects, writeups, contact, now, interests,
} from "../content.js";
import { IPPON_ART, IPPON_JOKE, JUDO_PHASES } from "../eggs.js";

/** @typedef {import("./terminal.js").Terminal} Terminal */

const THEMES = {
  default: "cyan + magenta",
  amber: "amber + violet",
  phosphor: "phosphor green + pink",
};

const TABS = {
  hello: "/",
  "about-me": "/about-me",
  projects: "/projects",
  now: "/now",
  more: "/more",
  "contact-me": "/contact-me",
};

const span = (cls, ...c) => h("span", { class: cls }, ...c);
const dim = (...c) => span("term-dim", ...c);
const ok = (...c) => span("term-ok", ...c);
const err = (...c) => span("term-err", ...c);
const ul = (items) => h("ul", null, items.map((i) => h("li", null, i)));

const nowItems = () => Object.entries(now.sections).filter(([, items]) => items.length);

/** @param {import("../content.js").NowItem} item */
const nowItem = (item) =>
  typeof item === "string"
    ? item
    : [item.href ? extLink(item.href, item.text) : item.text, item.belt ? dim(` [${item.belt} belt]`) : null];

// ---- Virtual filesystem (read-only) -----------------------------------------

/** @type {Record<string, { hidden?: boolean, read: () => any[] }>} */
const FILES = {
  "about.txt": { read: () => bio.map((p) => h("p", null, p)) },
  "credentials.txt": { read: () => credentials.map((c) => h("div", null, ok(c.code.padEnd(11)), c.name)) },
  "experience.log": { read: () => experienceLines() },
  "skills.json": { read: () => [JSON.stringify({ domains: skills.domains, credentials: credentials.map((c) => c.code), tools: skills.tools.length ? skills.tools : "TODO" }, null, 2)] },
  "projects.txt": { read: () => projectLines() },
  "writeups.txt": { read: () => writeupLines() },
  "contact.txt": { read: () => contactLines() },
  "now.md": { read: () => nowLines() },
  "interests.txt": { read: () => interests.map((i) => h("div", null, ok(i.priority), "  ", i.label)) },
  ".ippon": { hidden: true, read: () => [dim("# you found a hidden file."), "\ntry: ", ok("sudo ippon")] },
  ".arcade": { hidden: true, read: () => [dim("# 1 game installed"), "\nrun: ", ok("play snake")] },
};

function experienceLines() {
  return experience.map((e, i) =>
    h("div", null,
      err(`EVT-${String(i + 1).padStart(4, "0")} `),
      e.status ? ok(`[${e.status}] `) : null,
      e.role,
      e.org ? ` @ ${e.org}` : "",
      e.period ? dim(` (${e.period})`) : "",
      e.summary ? h("div", null, dim("  ", e.summary)) : null
    )
  );
}

function projectLines() {
  return projects.map((p) =>
    h("div", null, ok(`[${p.tag}] `), p.href ? extLink(p.href, p.title) : p.title, h("div", null, dim("  ", p.summary)))
  );
}

function writeupLines() {
  return [
    ul(writeups.items.map((w) => [extLink(w.href, w.title), dim(`  [${w.tag}] `), w.summary])),
    h("div", null, "repo: ", extLink(writeups.repo, writeups.repo.replace("https://", ""))),
  ];
}

function contactLines() {
  return contact.links.map((l) => h("div", null, ok(l.kind.padEnd(10)), extLink(l.href, l.label)));
}

function nowLines() {
  const sections = nowItems();
  if (!sections.length) return [err("[ STATUS: 503 ] /now under construction // check back soon")];
  return [
    dim(`// now · last_updated: ${now.lastUpdated || "unknown"}`),
    ...sections.map(([name, items]) => h("div", null, ok(`> ${name}`), ul(items.map(nowItem)))),
  ];
}

// ---- Commands -----------------------------------------------------------------

/**
 * @type {Record<string, { desc?: string, usage?: string, hidden?: boolean, run: (args: string[], t: Terminal) => void | Promise<void> }>}
 */
const COMMANDS = {
  help: {
    desc: "list commands",
    run(_args, t) {
      const visible = Object.entries(COMMANDS).filter(([, c]) => !c.hidden);
      t.print(...visible.map(([name, c]) => h("div", null, ok((c.usage ?? name).padEnd(18)), dim(c.desc ?? ""))));
      t.print(dim("tabs work too: no commands needed. some commands aren't listed."));
    },
  },
  whoami: {
    desc: "who is this",
    run(_a, t) {
      t.print(h("div", null, ok(profile.name), dim(`  (${profile.handle})`)));
      t.print(profile.title);
      t.print(dim(profile.summary));
    },
  },
  about: {
    desc: "bio",
    run(_a, t) {
      t.print(...FILES["about.txt"].read());
      t.print(dim("full dossier: "), routeLink("/about-me", "/about-me"));
    },
  },
  experience: {
    desc: "incident timeline",
    run(_a, t) {
      t.print(...experienceLines());
      t.print(dim("timeline: "), routeLink("/about-me#timeline", "/about-me#timeline"));
    },
  },
  projects: {
    desc: "projects and case files (write-ups)",
    run(_a, t) {
      if (projects.length) t.print(...projectLines());
      t.print(...writeupLines());
      t.print(dim("case files: "), routeLink("/projects", "/projects"));
    },
  },
  skills: {
    desc: "tools inventory",
    run(_a, t) {
      t.print(ok("domains"), ul(skills.domains));
      t.print(ok("credentials"), ul(credentials.map((c) => `${c.code}: ${c.name}`)));
      t.print(ok("tools"), skills.tools.length ? ul(skills.tools) : h("div", null, err("  [ 503 ] inventory pending")));
    },
  },
  contact: {
    desc: "how to reach me",
    run(_a, t) {
      t.print(dim(contact.intro));
      t.print(...contactLines());
    },
  },
  now: {
    desc: "what I'm focused on",
    run(_a, t) { t.print(...nowLines()); },
  },
  ls: {
    usage: "ls [-a]",
    desc: "list files",
    run(args, t) {
      const all = args.includes("-a") || args.includes("-la") || args.includes("-al");
      const names = Object.entries(FILES).filter(([, f]) => all || !f.hidden).map(([n]) => n);
      t.print(h("span", null, ...names.map((n) => [span(n.startsWith(".") ? "term-err" : "term-ok", n), "   "])));
    },
  },
  cat: {
    usage: "cat <file>",
    desc: "print a file",
    run(args, t) {
      const name = args[0];
      if (!name) return t.print(err("usage: cat <file>   (try ls)"));
      const file = FILES[name.replace(/^\.\//, "")];
      if (!file) return t.print(err(`cat: ${name}: No such file or directory`));
      t.print(...file.read());
    },
  },
  cd: {
    usage: "cd <tab>",
    desc: "open a tab, e.g. cd projects",
    run(args, t) {
      const raw = (args[0] ?? "~").replace(/^[/_~]+/, "").replace(/\/$/, "");
      if (raw === "" || raw === "..") return go("/");
      const path = TABS[/** @type {keyof typeof TABS} */ (raw)];
      if (!path) return t.print(err(`cd: ${args[0]}: No such tab. Tabs: ${Object.keys(TABS).join(", ")}`));
      go(path);
    },
  },
  clear: { desc: "clear the screen (ctrl+l)", run(_a, t) { t.clear(); } },
  theme: {
    usage: "theme [name]",
    desc: "switch colour skin",
    run(args, t) {
      const current = document.documentElement.dataset.theme ?? "default";
      const name = args[0];
      if (!name) {
        t.print(...Object.entries(THEMES).map(([k, v]) => h("div", null, k === current ? ok(`* ${k}`) : `  ${k}`, dim(`  ${v}`))));
        return t.print(dim("usage: theme <name>"));
      }
      if (!(name in THEMES)) return t.print(err(`theme: unknown skin '${name}'`));
      if (name === "default") delete document.documentElement.dataset.theme;
      else document.documentElement.dataset.theme = name;
      store.set("theme", name);
      window.dispatchEvent(new CustomEvent("themechange"));
      t.print(ok(`skin -> ${name}`));
      announce(`Theme set to ${name}`);
    },
  },
  fx: {
    usage: "fx [on|off]",
    desc: "toggle rain, glitch and scanlines",
    run(args, t) {
      if (args[0] !== "on" && args[0] !== "off") return t.print(`fx is ${fxEnabled() ? "on" : "off"}. usage: fx on|off`);
      if (args[0] === "on" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return t.print(dim("your system asks for reduced motion, so effects stay off."));
      }
      setFx(args[0] === "on");
      t.print(ok(`fx ${args[0]}`));
    },
  },
  play: {
    hidden: true,
    async run(args, t) {
      if (args[0] !== "snake") return t.print(err("usage: play snake"));
      t.print(dim("loading snake.exe ..."));
      const { launchSnake } = await import("../game/snake.js");
      launchSnake({ returnFocus: t.input });
    },
  },
  history: {
    desc: "previous commands",
    run(_a, t) { t.print(...t.history().map((c, i) => h("div", null, dim(String(i + 1).padStart(4) + "  "), c))); },
  },
  echo: { hidden: true, run(args, t) { t.print(args.join(" ")); } },
  date: { hidden: true, run(_a, t) { t.print(new Date().toString()); } },
  exit: {
    desc: "close the overlay",
    run(_a, t) {
      if (t.inOverlay && t.close) t.close();
      else t.print(dim("this shell lives on _hello. press ` for the overlay version."));
    },
  },
  sudo: {
    hidden: true,
    run(args, t) {
      if (args[0] === "ippon") {
        t.print(span("term-art", IPPON_ART));
        t.print(ok(IPPON_JOKE));
        return;
      }
      t.print(err(`${profile.handle.replace(/^@/, "")} is not in the sudoers file. This incident will be reported.`));
    },
  },
  ...Object.fromEntries(
    Object.entries(JUDO_PHASES).map(([name, line]) => [name, { hidden: true, run: (_a, t) => t.print(ok(line)) }])
  ),
  rm: { hidden: true, run(_a, t) { t.print(err("rm: permission denied. nice try, though.")); } },
};

/** @param {string} line */
function tokenize(line) {
  return line.trim().split(/\s+/).filter(Boolean);
}

/**
 * @param {string} line
 * @param {Terminal} t
 */
export async function execute(line, t) {
  const [rawName, ...args] = tokenize(line);
  const name = rawName.toLowerCase();
  const cmd = Object.prototype.hasOwnProperty.call(COMMANDS, name) ? COMMANDS[name] : null;
  if (!cmd) {
    t.print(err(`${rawName}: command not found. `), dim("try 'help'"));
    return;
  }
  await cmd.run(args, t);
}

/**
 * Tab completion for commands, files, tabs, skins and games.
 * @param {string} input
 * @returns {{ value: string, options: string[] }}
 */
export function complete(input) {
  const endsWithSpace = /\s$/.test(input);
  const parts = tokenize(input);
  if (!parts.length) return { value: input, options: [] };

  let pool;
  let prefix;
  if (parts.length === 1 && !endsWithSpace) {
    pool = Object.keys(COMMANDS).filter((c) => !COMMANDS[c].hidden);
    prefix = parts[0];
  } else {
    const cmd = parts[0].toLowerCase();
    prefix = endsWithSpace ? "" : parts[parts.length - 1];
    pool = {
      cat: Object.keys(FILES).filter((f) => !FILES[f].hidden || prefix.startsWith(".")),
      cd: Object.keys(TABS),
      theme: Object.keys(THEMES),
      play: ["snake"],
      fx: ["on", "off"],
    }[cmd] ?? [];
  }

  const options = pool.filter((p) => p.startsWith(prefix));
  if (!options.length) return { value: input, options: [] };

  const base = endsWithSpace ? input : input.slice(0, input.length - prefix.length);
  if (options.length === 1) return { value: base + options[0] + " ", options };

  // Fill in the longest common prefix.
  let common = options[0];
  for (const o of options) while (!o.startsWith(common)) common = common.slice(0, -1);
  return { value: base + common, options };
}
