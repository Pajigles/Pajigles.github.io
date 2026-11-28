// @ts-check
import { h, extLink } from "../lib/dom.js";
import { projects, writeups, skills, credentials } from "../content.js";
import { pageHeader, underConstruction } from "../ui/panels.js";

/** @param {HTMLElement} view */
export function render(view) {
  view.append(pageHeader({ path: "~/projects", title: "_projects", lede: writeups.intro }));

  // Projects (operations): only rendered when there are any.
  const ops = projects.length
    ? h("section", { "aria-labelledby": "ops-title" },
        h("h2", { id: "ops-title", class: "section-title" }, "operations"),
        h("ul", { class: "cases" },
          projects.map((p, i) =>
            h("li", { class: "case" },
              h("p", { class: "case-head" },
                h("span", { class: "case-id" }, `OP-${String(i + 1).padStart(2, "0")}`),
                h("span", { class: "tag tag--c1" }, p.tag)
              ),
              h("h3", { class: "case-title" }, p.href ? extLink(p.href, p.title) : p.title),
              h("p", null, p.summary)
            )
          )
        )
      )
    : null;

  // Case files
  const cases = h("section", { "aria-labelledby": "cases-title" },
    h("h2", { id: "cases-title", class: "section-title" }, "case_files"),
    writeups.items.length
      ? [
          h("ul", { class: "cases" },
            writeups.items.map((w, i) =>
              h("li", { class: "case" },
                h("p", { class: "case-head" },
                  h("span", { class: "case-id" }, `CASE-${String(i + 1).padStart(2, "0")}`),
                  h("span", { class: "tag" }, w.tag)
                ),
                h("h3", { class: "case-title" }, extLink(w.href, w.title)),
                h("p", null, w.summary),
                h("p", { class: "case-foot", "aria-hidden": "true" }, "open case file")
              )
            )
          ),
          h("p", { class: "btn-row" }, extLink(writeups.repo, "View all write-ups on GitHub", { class: "btn" })),
        ]
      : underConstruction("/projects")
  );

  // Tools inventory
  const inventory = h("section", { "aria-labelledby": "inv-title" },
    h("h2", { id: "inv-title", class: "section-title" }, "tools_inventory"),
    h("div", { class: "inventory" },
      h("div", null,
        h("h3", { class: "evt-meta" }, "modules loaded"),
        h("ul", { class: "slot-list" },
          skills.domains.map((d, i) =>
            h("li", { class: "slot" }, h("span", { class: "lvl" }, `0${i + 1}`), d, h("span", { class: "ok", "aria-hidden": "true" }, "[ok]"))
          )
        )
      ),
      h("div", null,
        h("h3", { class: "evt-meta" }, "licenses"),
        h("ul", { class: "slot-list" },
          credentials.map((c) =>
            h("li", { class: "slot" }, h("span", { class: "lvl" }, "lic"), c.code, h("span", { class: "ok" }, c.name))
          )
        )
      ),
      h("div", null,
        h("h3", { class: "evt-meta" }, "tooling"),
        skills.tools.length
          ? h("ul", { class: "slot-list" }, skills.tools.map((t) => h("li", { class: "slot" }, h("span", { class: "lvl" }, ">"), t)))
          : underConstruction("/projects/tooling", { inline: true })
      )
    )
  );

  view.append(...[ops, cases, inventory].filter(Boolean));
}
