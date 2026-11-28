// @ts-check
import { h, extLink } from "../lib/dom.js";
import { interests, writeups, offTheClock } from "../content.js";
import { pageHeader, panel } from "../ui/panels.js";

/** @param {HTMLElement} view */
export function render(view) {
  view.append(
    pageHeader({ path: "~/more", title: "_more", lede: "Secondary bits: interests, links and off-hours." }),

    h("div", { class: "inventory" },
      panel({ name: "interests.txt", meta: "sorted by priority", labelledBy: "int-title" },
        h("h2", { id: "int-title", class: "section-title" }, "interests"),
        h("ul", { class: "prio-list" },
          interests.map((i) => h("li", { class: "prio" }, h("span", { class: "lvl" }, i.priority), i.label))
        )
      ),
      panel({ name: "links.txt", labelledBy: "links-title" },
        h("h2", { id: "links-title", class: "section-title" }, "links"),
        h("ul", { class: "prio-list" },
          h("li", { class: "prio" }, h("span", { class: "lvl" }, "repo"), extLink(writeups.repo, "Write-ups repository")),
        )
      )
    ),

    // Low-key on purpose: judo stays an easter egg on this site.
    h("details", { class: "offhours" },
      h("summary", null, "off_the_clock"),
      h("p", null, offTheClock)
    )
  );
}
