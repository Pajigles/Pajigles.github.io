// @ts-check
/**
 * Feature flags. Nothing in here is secret: it ships to every visitor's browser.
 *
 * Live presence (other visitors' cursors + an "online" badge) is OFF by default.
 * It needs a realtime relay you run yourself; see "Live presence" in README.md
 * for the protocol, the privacy rules it must follow, and the CSP change needed.
 * No third-party service is wired up.
 */
export const config = {
  presence: {
    enabled: false,
    /** Your own WebSocket relay, e.g. "wss://presence.example.com/ws". Must also be added to the CSP connect-src. */
    url: "",
    showCursors: true,
    showBadge: true,
  },
};
