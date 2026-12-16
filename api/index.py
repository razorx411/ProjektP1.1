"""
api/index.py — Entrypoint Vercel Serverless untuk backend Flask (app.py).
Vercel otomatis mendeteksi objek WSGI `app` di file ini.
"""

import sys
from pathlib import Path

ROOT_DIR = str(Path(__file__).resolve().parent.parent)
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from app import app  # noqa: E402, F401
