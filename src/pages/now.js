// @ts-check
import { h, extLink } from "../lib/dom.js";
import { now } from "../content.js";
import { pageHeader, underConstruction } from "../ui/panels.js";

/**
 * The now page (https://nownownow.com/about). Entirely data-driven from
 * `now` in content.js: sections without items are skipped, and if nothing has
 * items the whole tab is "under construction". No widgets, no API calls.
 */
/**
 * Small belt-shaped rank indicator. Colour comes from the data; only a plain
 * hex value is accepted, and it's applied via a CSS custom property (CSP-safe).
 * @param {{ belt?: string, beltColor?: string }} item
 */
function beltPill(item) {
  if (!item.belt || !item.beltColor || !/^#[0-9a-f]{3,8}$/i.test(item.beltColor)) return null;
  // The colour is now the only visual cue, so also show the rank as a hover tooltip.
  const pill = h("span", { class: "belt-pill", role: "img", "aria-label": `${item.belt} belt`, title: `${item.belt} belt` });
  pill.style.setProperty("--belt", item.beltColor);
  return pill;
}

/** @param {HTMLElement} view */
export function render(view) {
  const sections = Object.entries(now.sections).filter(([, items]) => items.length > 0);

  if (!sections.length) {
    view.append(
      pageHeader({ path: "~/now", title: "_now" }),
      underConstruction("/now", { note: "a snapshot of what I'm focused on is coming soon." })
    );
    return;
  }

  view.append(
    h("header", { class: "now-head" },
      h("h1", { class: "now-comment" }, h("span", { class: "slash", "aria-hidden": "true" }, "// "), "now"),
      now.lastUpdated
        ? h("p", { class: "now-updated" }, "last_updated: ", h("span", { class: "v" }, now.lastUpdated))
        : null,
      h("p", { class: "now-intro" },
        "A snapshot of what I'm focused on at this point in my life. ",
        extLink("https://nownownow.com/about", "(now page)")
      )
    ),
    h("div", { class: "now-sections" },
      sections.map(([name, items]) =>
        h("section", { class: "now-section", "aria-labelledby": `now-${name}` },
          h("h2", { id: `now-${name}` }, h("span", { class: "gt", "aria-hidden": "true" }, "> "), name),
          h("ul", null,
            items.map((item) =>
              h("li", null,
                typeof item === "string" ? item : item.href ? extLink(item.href, item.text) : item.text,
                typeof item === "string" ? null : beltPill(item)
              )
            )
          )
        )
      )
    )
  );
}
