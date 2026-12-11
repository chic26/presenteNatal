"""
run_server.py
Servidor HTTP local em Python (class + def) para rodar a arquitetura modular
JavaScript ES6 + WebGL no computador ou em ambiente cloud.
"""
import http.server
import os
import socketserver
import webbrowser
from pathlib import Path


class NatalLocalServer:
    def __init__(self, port: int = 8080, is_cloud: bool = False):
        self.port = port
        self.is_cloud = is_cloud
        self.root_dir = Path(__file__).resolve().parent.parent

    def start(self) -> None:
        os.chdir(self.root_dir)
        handler = http.server.SimpleHTTPRequestHandler
        with socketserver.TCPServer(("0.0.0.0", self.port), handler) as httpd:
            url = f"http://localhost:{self.port}/index.html"
            print(f"Servidor Natal WebGL ativo em: {url}")
            if not self.is_cloud:
                print("Pressione Ctrl+C para encerrar.")
                webbrowser.open(url)
            httpd.serve_forever()


def main() -> None:
    env_port = os.environ.get("PORT")
    port = int(env_port) if env_port else 8080
    server = NatalLocalServer(port=port, is_cloud=bool(env_port))
    server.start()


if __name__ == "__main__":
    main()
