"""
app.py
Servidor web de produção (Flask + Gunicorn) para hospedagem no Render.com.
Serve o index.html, os módulos ES6 JavaScript, o áudio MP3 (com suporte a Range),
as fotos da família, o Service Worker e o manifest da PWA.
"""
import os
from pathlib import Path
from flask import Flask, jsonify, send_from_directory, make_response

from python.src.natal_scene_exporter import generate_scene_manifest

BASE_DIR = Path(__file__).resolve().parent

app = Flask(__name__, static_folder=None)


@app.route("/")
def index():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/api/manifest")
def scene_manifest():
    return jsonify(generate_scene_manifest())


@app.route("/<path:filepath>")
def static_files(filepath: str):
    # Bloqueia acesso direto a arquivos de código-fonte internos
    blocked_prefixes = (
        "python/",
        "pascal/",
        ".git",
        "requirements.txt",
        "app.py",
        "Procfile",
        "render.yaml",
    )
    if filepath.startswith(blocked_prefixes):
        return ("Acesso não permitido", 403)

    resp = make_response(send_from_directory(BASE_DIR, filepath))

    # Headers úteis para PWA / Service Worker
    if filepath.endswith("sw.js"):
        resp.headers["Service-Worker-Allowed"] = "/"
        resp.headers["Cache-Control"] = "no-cache"
    elif filepath.endswith("manifest.json"):
        resp.headers["Content-Type"] = "application/manifest+json"
    elif filepath.endswith((".js", ".css", ".png", ".jpeg", ".jpg", ".mp3", ".woff2")):
        resp.headers["Cache-Control"] = "public, max-age=86400"

    return resp


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    app.run(host="0.0.0.0", port=port, debug=False)
