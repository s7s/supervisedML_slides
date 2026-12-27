"""Preview the course on this computer. Double-click this file, then open http://localhost:8124
It serves only the course pages, never the original decks, captions or videos, and always the newest files."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

OPEN = {"", "index.html", "shared", "vendor", "decks"}


class Course(SimpleHTTPRequestHandler):
    def send_head(self):
        parts = [p for p in unquote(urlsplit(self.path).path).replace("\\", "/").split("/") if p]
        if (parts[0] if parts else "") not in OPEN or ".." in parts:
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    print("Course preview: http://localhost:8124  (close this window to stop)", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8124), partial(Course, directory=str(Path(__file__).parent))).serve_forever()