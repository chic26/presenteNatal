"""
app.py
Servidor web de produção (Flask + Gunicorn) para hospedagem no Render.com.
Serve o index.html, os módulos ES6 JavaScript, o áudio MP3 (com suporte a Range),
as fotos da família e a API paramétrica em Python.
"""
import os
from pathlib import Path
from flask import Flask, jsonify, send_from_directory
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
    blocked_prefixes = ("python/", "pascal/", ".git", "requirements.txt", "app.py", "Procfile", "render.yaml")
    if filepath.startswith(blocked_prefixes):
        return ("Acesso não permitido", 403)
    return send_from_directory(BASE_DIR, filepath)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    app.run(host="0.0.0.0", port=port, debug=False)
