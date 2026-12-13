"""Local preview of the GitHub Pages template (requires Python markdown)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import markdown

ROOT = Path(__file__).resolve().parents[1]

def render():
    page = (ROOT / "index.html").read_text(encoding="utf-8")
    page = re.sub(r"^---\n.*?\n---\s*\n", "", page, flags=re.S)
    for raid, filename in [("barrow", "Barrow Deeps.md"), ("hyjal", "Hyjal Summit.md")]:
        pattern = r"{% assign " + raid + r"_guide = .*?{{ " + raid + r"_guide.content \| markdownify }}"
        rendered = markdown.markdown((ROOT / filename).read_text(encoding="utf-8"), extensions=["extra", "nl2br"])
        page = re.sub(pattern, lambda match: rendered, page, flags=re.S)
    return re.sub(r"{{ '([^']+)' \| relative_url }}", lambda match: match[1], page).encode("utf-8")

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split("?")[0] in ["/", "/index.html"]:
            content = render()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(content)))
            self.end_headers()
            self.wfile.write(content)
        else:
            super().do_GET()

if __name__ == "__main__":
    print("Local preview: http://127.0.0.1:8765", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8765), partial(Handler, directory=str(ROOT))).serve_forever()
