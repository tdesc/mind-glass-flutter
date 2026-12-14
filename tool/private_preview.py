"""Serve a static preview to the local browser only. Stop with Ctrl+C."""
import secrets, sys, webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from pathlib import Path

directory = Path(sys.argv[1]).resolve()
assert (directory / "index.html").is_file()
token = secrets.token_urlsafe(32)

class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args):
        super().__init__(*args, directory=str(directory))

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def send_head(self):
        if self.headers.get("Host") != f"127.0.0.1:{self.server.server_port}":
            self.send_error(403)
            return
        if self.path == "/login/" + token:
            self.send_response(303)
            self.send_header("Set-Cookie", f"mg_{self.server.server_port}={token}; HttpOnly; SameSite=Strict; Path=/")
            self.send_header("Location", "/")
            self.end_headers()
            return
        cookies = SimpleCookie(self.headers.get("Cookie", ""))
        key = cookies.get(f"mg_{self.server.server_port}")
        if not key or not secrets.compare_digest(key.value, token):
            self.send_error(401)
            return
        return super().send_head()

    def list_directory(self, path):
        self.send_error(403)

class PreviewServer(ThreadingHTTPServer):
    request_queue_size = 128


with PreviewServer(("127.0.0.1", 0), Preview) as server:
    entry = f"http://127.0.0.1:{server.server_port}/login/{token}"
    if "--test" in sys.argv:
        print(entry, flush=True)
    else:
        webbrowser.open(entry)
    server.serve_forever()
