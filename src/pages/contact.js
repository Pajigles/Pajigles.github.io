// @ts-check
import { h, extLink } from "../lib/dom.js";
import { contact, profile } from "../content.js";
import { pageHeader, panel, underConstruction } from "../ui/panels.js";

/** Public profile links only. No email by design. */
/** @param {HTMLElement} view */
export function render(view) {
  view.append(pageHeader({ path: "~/contact-me", title: "_contact-me", lede: contact.intro }));

  if (!contact.links.length) {
    view.append(underConstruction("/contact-me"));
    return;
  }

  view.append(
    panel({ name: "channels.conf", meta: "tls: on · email: none", labelledBy: "ch-title" },
      h("h2", { id: "ch-title", class: "sr-only" }, "Channels"),
      h("ul", { class: "channels" },
        contact.links.map((l) =>
          h("li", { class: "channel" },
            h("span", { class: "kind" }, l.kind),
            extLink(l.href, l.label, { "aria-label": `${profile.name} on ${l.kind} (opens in a new tab)` })
          )
        )
      )
    )
  );
}
