#!/usr/bin/env python3
"""Local dev server for personal-site-cyber. Standard library only.

    python serve.py            -> http://127.0.0.1:5174

What it does beyond `python -m http.server`:
  * history-API fallback: /about-me etc. return index.html, so deep links and
    the back button work. Unknown routes also get index.html (the app renders
    its 404 terminal) but with a real 404 status.
  * sends the same security headers you'd want from a production host
    (CSP, nosniff, frame-ancestors, referrer and permissions policies).
  * refuses to serve dotfiles (.git, .env) and server-side source.
  * forces correct MIME types; Windows' registry sometimes maps .js to
    text/plain, which breaks ES modules.

Config comes from the environment or an optional .env file (see .env.example).
"""

from __future__ import annotations

import os
import posixpath
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import unquote, urlsplit

ROOT = os.path.dirname(os.path.abspath(__file__))

# Keep in sync with ROUTES in src/router.js.
ROUTES = {"/", "/about-me", "/projects", "/now", "/more", "/contact-me"}

BLOCKED_SUFFIXES = (".py", ".md", ".example")


def load_dotenv(path: str) -> None:
    """Minimal KEY=VALUE reader. Existing environment variables win."""
    if not os.path.isfile(path):
        return
    with open(path, encoding="utf-8") as fh:
        for raw in fh:
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, _, value = line.partition("=")
            os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


load_dotenv(os.path.join(ROOT, ".env"))

# Extra origins for connect-src, only needed if live presence is switched on
# (see src/config.js and README). Space separated, e.g. "wss://presence.example.com".
EXTRA_CONNECT = os.environ.get("CSP_CONNECT_EXTRA", "").strip()

CSP = "; ".join(
    [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        f"connect-src 'self'{(' ' + EXTRA_CONNECT) if EXTRA_CONNECT else ''}",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
        "frame-ancestors 'none'",
        "upgrade-insecure-requests",
    ]
)

SECURITY_HEADERS = {
    "Content-Security-Policy": CSP,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Cache-Control": "no-store",
}


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".css": "text/css",
        ".svg": "image/svg+xml",
        ".woff2": "font/woff2",
        ".json": "application/json",
        ".txt": "text/plain; charset=utf-8",
        ".webmanifest": "application/manifest+json",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self) -> None:
        for key, value in SECURITY_HEADERS.items():
            self.send_header(key, value)
        super().end_headers()

    def _send_index(self, status: HTTPStatus, head_only: bool = False) -> None:
        with open(os.path.join(ROOT, "index.html"), "rb") as fh:
            body = fh.read()
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if not head_only:
            self.wfile.write(body)

    def _route(self, head_only: bool = False) -> None:
        path = unquote(urlsplit(self.path).path)
        segments = [s for s in path.split("/") if s]

        # Never expose dotfiles (.git, .env) or server-side source.
        if any(s.startswith(".") for s in segments) or path.endswith(BLOCKED_SUFFIXES):
            return self._send_index(HTTPStatus.NOT_FOUND, head_only)

        clean = "/" + "/".join(segments)
        if clean == "/favicon.ico":  # browsers probe for this; serve the SVG instead of a 404
            self.path = "/favicon.svg"
            return super().do_HEAD() if head_only else super().do_GET()
        if clean in ROUTES:
            return self._send_index(HTTPStatus.OK, head_only)

        # Extensionless and not a known route: let the app show its 404 page.
        if "." not in posixpath.basename(clean):
            return self._send_index(HTTPStatus.NOT_FOUND, head_only)

        if not os.path.isfile(self.translate_path(path)):
            return self._send_index(HTTPStatus.NOT_FOUND, head_only)

        return super().do_HEAD() if head_only else super().do_GET()

    def do_GET(self) -> None:  # noqa: N802 (stdlib naming)
        self._route()

    def do_HEAD(self) -> None:  # noqa: N802
        self._route(head_only=True)

    def list_directory(self, path):  # no directory listings
        self.send_error(HTTPStatus.NOT_FOUND)
        return None


def main() -> None:
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "5174"))
    with ThreadingHTTPServer((host, port), Handler) as httpd:
        print(f"personal-site-cyber dev server: http://{host}:{port}  (Ctrl+C to stop)")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
