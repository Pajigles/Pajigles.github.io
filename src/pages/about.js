// @ts-check
import { h } from "../lib/dom.js";
import { fxEnabled } from "../lib/motion.js";
import { profile, bio, credentials, experience, skills } from "../content.js";
import { pageHeader, panel } from "../ui/panels.js";

/** @param {HTMLElement} view */
export function render(view) {
  const initials = profile.name.split(/\s+/).map((w) => w[0]).join("").toUpperCase();

  view.append(
    pageHeader({ path: "~/about-me", title: "_about-me", lede: "Subject dossier and incident log." }),

    panel({ name: "dossier.txt", meta: "classification: public", labelledBy: "dossier-title" },
      h("h2", { id: "dossier-title", class: "sr-only" }, "Dossier"),
      h("div", { class: "dossier" },
        h("div", { class: "subject" },
          profile.photo?.src
            ? h("div", { class: "subject-photo" },
                h("img", { src: profile.photo.src, alt: profile.photo.alt, width: "480", height: "480", decoding: "async" }))
            : h("div", { class: "subject-id", "aria-hidden": "true" }, initials),
          h("dl", { class: "fields" },
            h("dt", null, "subject"), h("dd", null, profile.name),
            h("dt", null, "handle"), h("dd", null, profile.handle),
            h("dt", null, "role"), h("dd", null, profile.title),
            h("dt", null, "focus"), h("dd", null, skills.domains.join(" · ")),
            h("dt", null, "status"), h("dd", null, h("span", { class: "status-dot", "aria-hidden": "true" }), "active")
          )
        ),
        h("div", { class: "bio" }, bio.map((p) => h("p", null, p)))
      )
    ),

    h("section", { "aria-labelledby": "creds-title" },
      h("h2", { id: "creds-title", class: "section-title" }, "credentials"),
      h("ul", { class: "creds" },
        credentials.map((c) => h("li", { class: "cred" }, h("span", { class: "cred-code" }, c.code), h("span", null, c.name)))
      )
    ),

    timeline()
  );

  return startTrace(view);
}

function timeline() {
  /** @type {{ kind: string, cls?: string, title: string, meta?: string, summary?: string, tags?: string[] }[]} */
  const events = [
    ...experience.map((e) => ({
      kind: `role.${e.status ?? "logged"}`,
      title: e.role,
      meta: [e.org, e.period].filter(Boolean).join(" · ") || undefined,
      summary: e.summary,
      tags: e.tags,
    })),
    ...credentials.map((c) => ({
      kind: "credential.verified",
      cls: "evt--cred",
      title: c.code,
      meta: c.name,
    })),
  ];

  return h("section", { id: "timeline", "aria-labelledby": "timeline-title" },
    h("h2", { id: "timeline-title", class: "section-title" }, "incident_log --experience"),
    h("div", { class: "trace" },
      h("div", { class: "trace-rail", "aria-hidden": "true" }),
      h("div", { class: "trace-fill", "aria-hidden": "true" }),
      h("ol", { class: "trace-list" },
        events.map((e, i) =>
          h("li", { class: ["evt", e.cls].filter(Boolean).join(" ") },
            h("span", { class: "evt-node", "aria-hidden": "true" }),
            h("article", { class: "evt-card" },
              h("p", { class: "evt-head" },
                h("span", { class: "evt-id" }, `EVT-${String(i + 1).padStart(4, "0")}`),
                h("span", { class: "evt-kind" }, e.kind)
              ),
              h("h3", { class: "evt-title" }, e.title),
              e.meta ? h("p", { class: "evt-meta" }, e.meta) : null,
              e.summary ? h("p", { class: "evt-summary" }, e.summary) : null,
              e.tags?.length ? h("ul", { class: "tag-list" }, e.tags.map((t) => h("li", { class: "tag tag--c1" }, t))) : null
            )
          )
        )
      ),
      h("p", { class: "trace-tail" }, "$ tail -f incident.log ", h("span", { class: "cur", "aria-hidden": "true" }, "█"))
    )
  );
}

/**
 * Scroll-driven trace: the rail fills as you scroll, nodes light up as the
 * reading line passes them, and cards slide in when they enter the viewport.
 * @param {HTMLElement} view
 */
function startTrace(view) {
  const trace = /** @type {HTMLElement} */ (view.querySelector(".trace"));
  const items = /** @type {HTMLElement[]} */ ([...view.querySelectorAll(".evt")]);

  if (!fxEnabled() || !("IntersectionObserver" in window)) {
    trace.style.setProperty("--progress", "1");
    items.forEach((el) => el.classList.add("is-in", "is-lit"));
    return () => {};
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  items.forEach((el) => io.observe(el));

  let frame = 0;
  const update = () => {
    frame = 0;
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    // The "reading line" sits at 60% of the viewport, and drops to the bottom once you can't scroll further.
    const line = atBottom ? window.innerHeight : window.innerHeight * 0.6;
    const rect = trace.getBoundingClientRect();
    const progress = atBottom ? 1 : Math.min(1, Math.max(0, (line - rect.top) / rect.height));
    trace.style.setProperty("--progress", progress.toFixed(4));
    items.forEach((el) => {
      const node = el.getBoundingClientRect().top + 20;
      el.classList.toggle("is-lit", node < line);
    });
  };
  const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();

  return () => {
    io.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    if (frame) cancelAnimationFrame(frame);
  };
}
