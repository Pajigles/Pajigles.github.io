# Pajigles.github.io

Cybersecurity-focused personal site for PJ Frost: a neon terminal-style shell
with tabbed navigation, an interactive terminal, packet rain, a boot sequence and
a hidden game, plus a few small judo easter eggs. Live at https://pjfrost.com.

It's a plain static site: no build step, no npm, no dependencies.

## Quick start

### 1. Run it on your computer

You need [Git](https://git-scm.com/downloads) and Python 3.9 or newer.

```bash
git clone https://github.com/Pajigles/Pajigles.github.io.git
cd Pajigles.github.io
python serve.py
```

Open http://127.0.0.1:5174. Stop the server with Ctrl+C.

Why `serve.py` and not just opening `index.html`? The site uses ES modules and
root paths like `/src/main.js`, which browsers block on `file://` pages.
`serve.py` also makes links like `/about-me` work. To change the port, copy
`.env.example` to `.env` and set `PORT=`.

### 2. Make it your own

Start from a fork so you can publish it later.

1. Click **Fork** on GitHub, then rename your fork to `<your-username>.github.io`
   (Settings → General → Repository name). That exact name is what lets
   GitHub Pages serve it from the root, which this site requires.
2. Edit [`src/content.js`](src/content.js). It holds all the text: your name,
   bio, projects, links and the terminal's answers.
3. Replace `images/pj-frost.webp` (your photo) and `images/og.png` (the
   1200x630 link-preview image).
4. In `index.html`, change the title and description, and the four places that
   say `pjfrost.com`: `rel="canonical"`, `og:url`, `og:image` and
   `twitter:image`. Use `https://<your-username>.github.io/` if you have no
   custom domain.
5. Copy `index.html` over `404.html` (`cp index.html 404.html`, or
   `Copy-Item index.html 404.html` in PowerShell). Do this again whenever you
   edit `index.html`.
6. Delete the `CNAME` file unless you're using your own custom domain.

### 3. Publish it on GitHub Pages

1. Push your changes to the `main` branch of your `<your-username>.github.io` fork.
2. In the repo go to **Settings → Pages**. Under "Build and deployment" choose
   **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
3. After a minute or two your site is live at
   `https://<your-username>.github.io/`. Tick **Enforce HTTPS** once it's
   available.

**Optional: a custom domain.** Put your domain on one line in a file named
`CNAME`, add GitHub's four A records (and `www` as a CNAME to
`<your-username>.github.io`) at your DNS provider, then enter the domain under
Settings → Pages. See [GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site).

**Good to know:** deep links such as `/about-me` work on GitHub Pages through
`404.html`, but the server reports them with a 404 status. GitHub Pages can't
send custom security headers; see [Hosting](#hosting).

## Reference

The rest of this file is reference material for people changing how the site works.

## Stack

Plain ES modules, a JSDoc-typed content file and one stylesheet, with zero
runtime or build dependencies. The browser's native `import()` lazy-loads the
heavy parts (rain canvas, snake game, presence). Fonts (JetBrains Mono, Inter)
are self-hosted woff2 files under the SIL OFL (see `fonts/`), so the site makes
no third-party requests at all.

## Editing content

**Everything about me lives in [`src/content.js`](src/content.js).** Pages,
terminal commands and the incident timeline all read from it. Empty arrays
render as a themed `[ STATUS: 503 ]` "under construction" panel.

- `now`: set `lastUpdated` (for example `"November 2026"`) and edit the entries under
  `sections`, which can be named anything (`working_on`, `reading`, `next_up`, ...).
  Items are strings, `{ text, href }`, or `{ text, belt, beltColor }` for a rank pill.
  A section only appears if it has items. If every section is empty, the whole tab
  shows the under-construction panel.
- `experience`: newest first; `org`, `period`, `summary` and `tags` are optional.
- `skills.tools`: specific tools and platforms for the inventory.

`index.html` keeps a static copy of the title and description for crawlers and
link previews, which don't run JS. Update it if you change `meta` in content.js.

## Layout

```
index.html            shell: CSP meta, OG tags, tab bar, footer
serve.py              dev server: history fallback, security headers, blocks dotfiles
styles/site.css       tokens (two accents: --c1 cyan, --c2 magenta) and all styles
src/content.js        single source of truth
src/config.js         feature flags (presence: off)
src/main.js           boot: router, nav, overlay, Konami, lazy rain
src/router.js         History API router; ROUTES must match serve.py
src/pages/*.js        one module per tab, plus notfound.js
src/terminal/*        terminal, commands + virtual files, backtick overlay
src/fx/rain.js        packet-rain canvas (lazy)
src/game/snake.js     hidden game (lazy, `play snake`)
src/presence/*.js     optional live cursors (lazy, flag-gated)
src/eggs.js           judo easter eggs
```

## Terminal

`help`, `whoami`, `about`, `experience`, `projects`, `skills`, `contact`, `now`,
`ls [-a]`, `cat <file>`, `cd <tab>`, `clear`, `theme [default|amber|phosphor]`,
`fx on|off`, `history`, `exit`. Use ↑/↓ for history and Tab to complete. With an
empty line, Tab moves focus as normal, so keyboard users never get trapped.
Press <kbd>`</kbd> on any page to open the overlay terminal, and Esc to close it.

There are a few hidden commands and at least one other secret. Go poke around.

## Accessibility and motion

- When `prefers-reduced-motion: reduce` is set, there's no rain, glitch,
  scanlines, boot sequence or typing, and the timeline renders static.
  `fx off` in the terminal does the same as a per-visitor choice.
- Every tab is a real URL with `aria-current="page"`. Focus moves to the page
  heading on navigation and the change is announced. There's a skip link and
  arrow-key movement across the tab bar.
- Overlays (terminal, game) are modal: the rest of the page is `inert`, Esc
  closes them, and focus is restored afterwards.
- All palette pairs meet WCAG AA in all three skins (lowest is 6.3:1).

## Security hygiene

- No dependencies to pin and no secrets. `.env` is git-ignored and
  `.env.example` is the template.
- CSP is `default-src 'self'`, with no inline scripts or styles and no third
  parties. It's set as a `<meta>` in `index.html`. `serve.py` also sends it as
  a header, plus `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy:
  no-referrer`, a restrictive `Permissions-Policy` and COOP/CORP. Copy these
  headers to whatever host serves the site.
- The DOM is built with `createElement` and `textContent` only, never
  `innerHTML`, so the terminal and the 404 path can't inject markup.
- Every external link uses `target="_blank" rel="noopener noreferrer"`.
- Contact info is limited to public profile links (LinkedIn, GitHub, X), with no
  email or phone number.

## Checks (optional, need Node.js)

The site itself never needs Node. These are dev-only checks, run on demand with
pinned versions and nothing installed into the project:

```bash
# Type-check the JSDoc-annotated source (uses tsconfig.json; no emit)
npx -y -p typescript@5.9.3 tsc -p .

# Lighthouse against the running dev server (any Chromium works; set CHROME_PATH for Edge)
npx -y lighthouse@13.6.0 http://127.0.0.1:5174/about-me --view
```

Last run (2026-11-20, Lighthouse 13.6.0, all six tabs):
- Accessibility, best practices and SEO were 100 everywhere.
- Performance was 97–98 on mobile and 100 on desktop.
- The 404 page can't be scored, because Lighthouse refuses to audit a response
  with a real 404 status.

## Live presence (optional, off by default)

`src/config.js` has `presence.enabled: false`. Turning it on adds anonymous
cursors from other visitors on the same page and an "N online" badge. You need
to supply three things:

1. **A WebSocket relay you control** (for example a small Node or Go service,
   a Cloudflare Worker with a Durable Object, or similar). Nothing third-party
   is wired up. The protocol:
   - client → server: `{"type":"cursor","path":"/about-me","x":0.512,"y":0.204}`
     (x and y are fractions of the viewport, 3 decimals, sent at most every 80ms)
   - server → client: `{"type":"peers","count":3,"cursors":[{"id":"k3f9","x":0.4,"y":0.6,"path":"/about-me"}]}`
2. **Privacy rules on the relay:** keep state in memory only, use random
   per-connection ids, don't log IPs or user agents, don't persist anything,
   rate-limit and cap message size, and check the `Origin` header.
3. **Config:** set `presence.enabled = true` and `presence.url = "wss://…"` in
   `src/config.js`, then add that origin to `connect-src` in the CSP meta in
   `index.html` and to `CSP_CONNECT_EXTRA` in `.env`.

The client refuses non-`wss://` URLs (except `ws://localhost`), creates no
cookies or storage, validates every incoming message, and skips cursors on
touch devices and under reduced motion.

## Hosting

Any static host works if it can (a) serve `index.html` for the six routes and
for unknown paths with a 404 status, and (b) set the headers above.

- Asset paths are root-absolute (`/src/main.js`), so the site must be served from
  the root of a domain, not from a sub-path such as `user.github.io/repo/`.
- Hosts that can't rewrite routes (GitHub Pages, for example) need a `404.html`
  that is a copy of `index.html`, so deep links like `/about-me` still load.
  Those hosts also can't send the security headers; the CSP `<meta>` tag in
  `index.html` still applies, but `frame-ancestors` only works as a header.
- `_headers` holds the full security header set (same as `serve.py`) for hosts
  that read it, such as Cloudflare Pages or Netlify. GitHub Pages ignores it, so
  there only the CSP and referrer `<meta>` tags apply.
- `404.html` is a byte-for-byte copy of `index.html` for hosts like GitHub Pages.
  Re-copy it whenever `index.html` changes (`cp index.html 404.html`).
- The canonical link, `og:url` and `og:image` in `index.html` point at
  `https://pjfrost.com/`; change them if the site is served from another origin.
  The preview image is `images/og.png` (1200x630).

## License

The code is released under the [MIT License](LICENSE). My personal content is
not covered by it and is not licensed for reuse: the text in `src/content.js`
(bio, experience, write-up descriptions), the photo `images/pj-frost.webp`, the
preview image `images/og.png`, and my name and likeness. Replace all of that
with your own if you fork the site. The fonts keep their own licenses in `fonts/`.
