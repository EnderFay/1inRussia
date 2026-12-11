"""WSGI entry point and local development server."""

import errno
import json
import secrets
import socket
import sys
from datetime import date
from http import HTTPStatus
from http.client import HTTPConnection, HTTPException
from pathlib import Path
from wsgiref.simple_server import WSGIServer, make_server

from birth import CITY_DATA, PUBLIC_DATA, VERSION
from game import play

PUBLIC = Path(__file__).resolve().parent / "web"
ASSETS = {
    "/": ("index.html", "text/html"),
    "/app.css": ("app.css", "text/css"),
    "/app.js": ("app.js", "text/javascript"),
    "/life.css": ("life.css", "text/css"),
    "/life.js": ("life.js", "text/javascript"),
    "/scene.js": ("scene.js", "text/javascript"),
    "/russia.svg": ("russia.svg", "image/svg+xml"),
    "/icon.svg": ("icon.svg", "image/svg+xml"),
}
MAX_BODY_SIZE = 8192


class LocalServer(WSGIServer):
    def server_bind(self):
        if sys.platform == "win32":
            self.allow_reuse_address = False
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def application(environ, start_response):
    path = environ["PATH_INFO"]
    method = environ["REQUEST_METHOD"]

    def respond(status, body, content_type, *, allow=None):
        headers = [
            ("Content-Type", content_type + "; charset=utf-8"),
            ("Content-Length", str(len(body))),
            ("Cache-Control", "no-store"),
            ("X-Content-Type-Options", "nosniff"),
        ]
        if allow:
            headers.append(("Allow", allow))
        start_response(f"{status.value} {status.phrase}", headers)
        return [] if method == "HEAD" else [body]

    def json_response(data, status=HTTPStatus.OK, *, allow=None):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        return respond(status, body, "application/json", allow=allow)

    if path in ASSETS or path in {"/api/regions", "/api/cities", "/healthz"}:
        if method not in {"GET", "HEAD"}:
            return json_response({"error": "Метод не поддерживается."},
                                 HTTPStatus.METHOD_NOT_ALLOWED, allow="GET, HEAD")
        if path == "/healthz":
            return json_response({"status": "ok"})
        if path == "/api/regions":
            return json_response(PUBLIC_DATA)
        if path == "/api/cities":
            return json_response(CITY_DATA)
        filename, content_type = ASSETS[path]
        return respond(HTTPStatus.OK, (PUBLIC / filename).read_bytes(), content_type)

    if path in {"/api/start", "/api/life"}:
        if method != "POST":
            return json_response({"error": "Метод не поддерживается."},
                                 HTTPStatus.METHOD_NOT_ALLOWED, allow="POST")
        try:
            size = int(environ.get("CONTENT_LENGTH") or 0)
            if size > MAX_BODY_SIZE:
                return json_response({"error": "Слишком большой запрос."},
                                     HTTPStatus.REQUEST_ENTITY_TOO_LARGE)
            if size < 0:
                raise ValueError("Invalid content length")
            body = environ["wsgi.input"].read(size)
            if len(body) != size:
                raise ValueError("Incomplete request body")
            if path == "/api/start":
                save = {
                    "version": VERSION,
                    "seed": secrets.randbits(32),
                    "choices": [],
                    "birth_date": date.today().isoformat(),
                }
            else:
                save = json.loads(body)
            life = play(save)
        except (ValueError, RecursionError):
            return json_response({"error": "Не удалось прочитать решения этой истории."},
                                 HTTPStatus.BAD_REQUEST)
        return json_response(life)

    return json_response({"error": "Страница не найдена."}, HTTPStatus.NOT_FOUND)


def game_is_running(host, port):
    connection = HTTPConnection(host, port, timeout=1)
    try:
        connection.request("GET", "/")
        response = connection.getresponse()
        return response.status == HTTPStatus.OK and b"<title>1inRussia " in response.read(2048)
    except (OSError, HTTPException):
        return False
    finally:
        connection.close()


def run_local(port):
    host = "127.0.0.1"
    try:
        server = make_server(host, port, application, server_class=LocalServer)
    except OSError as error:
        winerror = getattr(error, "winerror", None)
        if error.errno != errno.EADDRINUSE and winerror not in {10048, 10013}:
            raise
        if game_is_running(host, port):
            print(f"1inRussia уже запущена. Откройте http://{host}:{port}/")
            return 0
        print(f"Порт {port} занят или недоступен. Освободите его и повторите запуск.", file=sys.stderr)
        return 1

    with server:
        print(f"http://127.0.0.1:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
    return 0


if __name__ == "__main__":
    sys.exit(run_local(int(sys.argv[1]) if len(sys.argv) > 1 else 8000))
