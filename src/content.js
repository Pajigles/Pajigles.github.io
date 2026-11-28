// @ts-check
/**
 * content.js: the single source of truth for everything the site says about me.
 *
 * Every page, terminal command and meta tag reads from here. Edit this file to
 * update the site; there is no other copy of this content.
 *
 * Empty arrays render an "under construction" panel on the page that uses them.
 */

/**
 * @typedef {{ label: string, href: string }} Link
 * @typedef {string | { text: string, href?: string, belt?: string, beltColor?: string }} NowItem
 * @typedef {{ code: string, name: string }} Credential
 * @typedef {{ label: string, priority: string }} Interest
 * @typedef {{ tag: string, title: string, href: string, summary: string }} Writeup
 * @typedef {{ tag: string, title: string, href?: string, summary: string }} Project
 * @typedef {{
 *   role: string,
 *   org?: string,
 *   period?: string,
 *   status?: string,
 *   summary?: string,
 *   tags?: string[],
 * }} ExperienceEntry
 */

export const profile = {
  name: "PJ Frost",
  /** Shown as the wordmark in the nav. */
  wordmark: "pj_frost",
  /** Dossier photo (square, metadata stripped). Set to "" to fall back to initials. */
  photo: { src: "/images/pj-frost.webp", alt: "PJ Frost, smiling, in profile" },
  /** Same handle on most platforms. */
  handle: "@pajigles",
  title: "Cybersecurity incident manager",
  summary: "Incident response, cyber threat intelligence, and AI for security operations.",
  motto: "Maximum efficiency, minimum effort.",
};

/** Bio paragraphs for the dossier on _about-me. */
export const bio = [
  "I’m a cybersecurity professional who specializes in incident response. When something goes wrong, I help organizations detect it, contain it, and recover. I also work across the broader security space, and I’m increasingly focused on bringing AI into security operations to cut through noise and give defenders back time for the decisions that need human judgment.",
];

/** The off-the-clock paragraph. Shown low-key under _more (judo stays an easter egg). */
export const offTheClock =
  "Off the clock I compete in Judo and train BJJ. I also keep a 1996 Mazda Miata on the road, because I like things light, balanced, and efficient. In August 2026 I trained at the Kodokan in Tokyo, the home of Judo. Judo isn't about overpowering anyone. It's about using the other person's force against them with as little effort as possible, and that idea shapes how I approach incident response too.";

/** @type {Credential[]} */
export const credentials = [
  { code: "ECIH", name: "EC-Council Certified Incident Handler" },
  { code: "Security+", name: "CompTIA" },
  { code: "CySA+", name: "CompTIA" },
  { code: "eJPT", name: "eLearnSecurity Junior Penetration Tester" },
];

/** Interests, in priority order (P1 first). */
/** @type {Interest[]} */
export const interests = [
  { priority: "P1", label: "Incident response" },
  { priority: "P2", label: "AI for security operations" },
  { priority: "P3", label: "Judo & BJJ" },
  { priority: "P4", label: "Photography" },
  { priority: "P5", label: "Miatas" },
];

/**
 * Experience for the incident-timeline on _about-me, newest first.
 * `org`, `period`, `summary` and `tags` are optional. The current role
 * intentionally omits the employer and dates.
 * @type {ExperienceEntry[]}
 */
export const experience = [
  {
    role: "Cybersecurity incident manager",
    status: "active",
    summary: "Helping organizations detect, contain, and recover when something goes wrong.",
    tags: ["incident response", "cyber threat intelligence", "AI for security operations"],
  },
];

/** Skills inventory for _projects. */
export const skills = {
  domains: ["Incident response", "Cyber threat intelligence", "AI for security operations"],
  /** Tools and platforms for the inventory on _projects. */
  /** @type {string[]} */
  tools: ["Kali Linux", "Wireshark", "EDR", "Splunk"],
};

/**
 * Projects for _projects (shown above the write-ups).
 * @type {Project[]}
 */
export const projects = [
  {
    tag: "Volunteer",
    title: "NECCDC Volunteer",
    summary: "Supports the Northeast Collegiate Cyber Defense Competition, helping run a hands-on contest for the next generation of defenders. Returning for the March 2027 regional.",
  },
];

export const writeups = {
  intro: "Security learning write-ups from TryHackMe, CTFs and other projects. Everything lives in one repository on GitHub.",
  repo: "https://github.com/Pajigles/Writeups",
  /** @type {Writeup[]} */
  items: [
    {
      tag: "TryHackMe",
      title: "Mr Robot",
      href: "https://github.com/Pajigles/Writeups/blob/main/Mr%20Robot%20THM.pdf",
      summary: "Write-up for the Mr Robot room on TryHackMe.",
    },
    {
      tag: "TryHackMe",
      title: "Pickle Rick",
      href: "https://github.com/Pajigles/Writeups/blob/main/Pickle%20Rick%20THM.pdf",
      summary: "Write-up for the Pickle Rick room on TryHackMe.",
    },
    {
      tag: "Cloud",
      title: "AWS S3: pjsbucketworld",
      href: "https://github.com/Pajigles/Writeups/blob/main/%28AWS%29%20S3%20pjsbucketworld.pdf",
      summary: "Write-up on an AWS S3 bucket project.",
    },
    {
      tag: "Study notes",
      title: "eJPT notes",
      href: "https://github.com/Pajigles/Writeups/blob/main/eJPT%20notes.pdf",
      summary: "My study notes for the eJPT penetration testing certification.",
    },
  ],
};

export const contact = {
  intro: "Whether it’s incident response, AI for security operations, or a few rounds on the mat, I’m happy to talk. Find me on LinkedIn, GitHub or X.",
  /** No email on purpose: LinkedIn is the way to reach out. */
  /** @type {(Link & { kind: string })[]} */
  links: [
    { kind: "LinkedIn", label: "linkedin.com/in/peterjfrost", href: "https://www.linkedin.com/in/peterjfrost/" },
    { kind: "GitHub", label: "github.com/Pajigles", href: "https://github.com/Pajigles" },
    { kind: "X", label: "x.com/Pajigles", href: "https://x.com/Pajigles" },
  ],
};

/**
 * The _now page. Every section is optional: a section renders only if it has
 * items, and if all are empty the whole tab shows "under construction".
 * Sections render in the order written here, and new ones can be added freely.
 * Items are plain strings, or objects:
 *   { text, href }                   optional link
 *   { text, belt, beltColor }        belt-rank indicator after the text;
 *                                    `belt` is read to screen readers ("green belt"),
 *                                    `beltColor` is a hex colour. Update both on promotion.
 * @type {{ lastUpdated: string, sections: Record<string, NowItem[]> }}
 */
export const now = {
  lastUpdated: "November 2026",
  sections: {
    working_on: [
      "AI skills for cybersecurity operations",
      "This website :P",
    ],
    training: [
      { text: "Judo", belt: "green", beltColor: "#2e9e4f" },
      { text: "BJJ", belt: "white", beltColor: "#f5f5f5" },
    ],
    reading: [
      "Mistborn: The Alloy of Law",
      "Chainsaw Man",
    ],
    playing: [
      "FTL: Faster Than Light",
    ],
    practicing: [
      "Guitar: midwest emo on a Telecaster",
    ],
    shooting: [
      "Photography with a Fujifilm X-M5",
    ],
    watching: [
      "Lioness",
      "Tehran",
    ],
    driving: [
      "1996 Miata",
    ],
    listening_to: [
      "EDM",
      "midwest emo",
      "J-pop",
    ],
    next_up: [
      "Competing in the Copa Virginia Winter 2026 BJJ tournament (Dec 19)",
    ],
  },
};

export const meta = {
  title: "PJ Frost · Incident response & threat intel",
  description: "PJ Frost: cybersecurity incident manager. Incident response, cyber threat intelligence, and AI for security operations.",
};
