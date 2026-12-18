"""
backend/config.py — Konfigurasi terpusat dan loader .env untuk Flask backend.
"""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
APP_VERSION = "v1.1.03"
SITE_URL = os.environ.get("SITE_URL", "https://razorcode.xyz").rstrip("/")


def load_local_env(env_path: Path | None = None) -> None:
    """Muat file .env lokal ke os.environ tanpa dependency tambahan."""
    target = env_path or (BASE_DIR / ".env")
    if not target.is_file():
        return
    for raw_line in target.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val


load_local_env()

IS_VERCEL = bool(os.environ.get("VERCEL"))
DATA_DIR = Path("/tmp/razorbook_data") if IS_VERCEL else (BASE_DIR / "data")
DB_PATH = DATA_DIR / "postcards.db"

SECRET_KEY = os.environ.get("AUTH_SECRET", "dev-secret-ganti-saat-production")
ADMIN_USERNAME = os.environ.get("ADMIN_USERNAME", "hafid")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "hafid123")

MAIL_USER = os.environ.get("MAIL_USER", "")
MAIL_APP_PASSWORD = os.environ.get("MAIL_APP_PASSWORD", "")
MAIL_TO = os.environ.get("MAIL_TO", "hafid16206@gmail.com")

ALLOWED_STATIC_PREFIXES = ("css/", "js/", "assets/")
ALLOWED_ROOT_FILES = {
    "me.html",
    "admin.html",
    "work.html",
    "article.html",
    "404.html",
    "LICENSE",
    "robots.txt",
}
