"""
app.py — Backend Flask untuk 3D Book Portfolio (v1.1.02s)

Cara jalanin di lokal (PowerShell / Terminal):
  1. pip install -r requirements.txt
  2. python app.py
  3. Buka browser: http://127.0.0.1:5000
"""

from datetime import datetime, timezone
from email.message import EmailMessage
import os
import secrets
import smtplib
import sqlite3
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory, session

# 1. Tentukan folder root proyek & lokasi database SQLite
#    Di Vercel Serverless, folder proyek bersifat read-only, jadi pakai /tmp agar tidak error
BASE_DIR = Path(__file__).resolve().parent


def load_local_env():
    """Muat file .env lokal (jika ada) ke os.environ tanpa perlu library tambahan."""
    env_file = BASE_DIR / ".env"
    if not env_file.is_file():
        return
    for raw_line in env_file.read_text(encoding="utf-8").splitlines():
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

# 2. Inisialisasi aplikasi Flask
#    static_folder=None karena kita melayani file statis secara eksplisit lewat route di bawah
app = Flask(__name__, static_folder=None)

# Secret key dipakai Flask untuk menandatangani cookie session agar tidak bisa dipalsukan
app.secret_key = os.environ.get("AUTH_SECRET", "dev-secret-ganti-saat-production")
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=IS_VERCEL,
)

# Kredensial admin (bisa diubah lewat environment variable ADMIN_USERNAME & ADMIN_PASSWORD)
ADMIN_USERNAME = os.environ.get("ADMIN_USERNAME", "hafid")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "hafid123")

# Pengaturan email otomatis (opsional — pakai Gmail App Password 16 digit)
MAIL_USER = os.environ.get("MAIL_USER", "")
MAIL_APP_PASSWORD = os.environ.get("MAIL_APP_PASSWORD", "")
MAIL_TO = os.environ.get("MAIL_TO", "hafid16206@gmail.com")


def send_postcard_email(sender_name: str, message: str) -> bool:
    """Kirim notifikasi email otomatis lewat Gmail SMTP jika env var sudah diisi."""
    if not MAIL_USER or not MAIL_APP_PASSWORD:
        return False
    try:
        msg = EmailMessage()
        msg["Subject"] = f"[Postcard] Pesan baru dari {sender_name} (razorcode.xyz)"
        msg["From"] = MAIL_USER
        msg["To"] = MAIL_TO
        msg.set_content(f"Halo Hafid,\n\nAda kartu pos baru dari {sender_name}:\n\n{message}\n")

        with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=10) as smtp:
            smtp.login(MAIL_USER, MAIL_APP_PASSWORD)
            smtp.send_message(msg)
        return True
    except Exception:
        return False


# 3. Fungsi pembantu Database (SQLite bawaan Python, tidak perlu install MySQL dulu)
def init_db():
    """Membuat folder data/ dan tabel postcards jika belum ada."""
    DATA_DIR.mkdir(exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS postcards (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                message TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row  # Supaya hasil query bisa diakses seperti dict
    return conn


# ── ROUTES HALAMAN UTAMA ──────────────────────────────────────────────

@app.route("/")
def home():
    """Halaman utama -> kirim file me.html."""
    return send_from_directory(BASE_DIR, "me.html")


@app.route("/admin")
@app.route("/admin.html")
def admin_page():
    """Halaman Content Studio (CRUD)."""
    return send_from_directory(BASE_DIR, "admin.html")


# ── API KARTU POS ("Leave a Note") ────────────────────────────────────

@app.route("/api/postcard", methods=["POST"])
def create_postcard():
    """Menerima pesan JSON dari form Kartu Pos dan menyimpannya ke SQLite."""
    payload = request.get_json(silent=True) or {}
    name = str(payload.get("name", "")).strip()
    message = str(payload.get("message", "")).strip()

    if not name or not message:
        return jsonify({"ok": False, "error": "Nama dan pesan wajib diisi."}), 400
    if len(name) > 80 or len(message) > 600:
        return jsonify({"ok": False, "error": "Nama atau pesan terlalu panjang."}), 400

    created_at = datetime.now(timezone.utc).isoformat()
    with get_db() as conn:
        cur = conn.execute(
            "INSERT INTO postcards (name, message, created_at) VALUES (?, ?, ?)",
            (name, message, created_at),
        )
        conn.commit()
        new_id = cur.lastrowid

    emailed = send_postcard_email(name, message)
    return jsonify({"ok": True, "id": new_id, "created_at": created_at, "emailed": emailed}), 201


@app.route("/api/postcards", methods=["GET"])
def list_postcards():
    """Melihat semua kartu pos yang masuk (hanya bisa diakses kalau sudah login admin)."""
    if not session.get("admin_user"):
        return jsonify({"ok": False, "error": "Unauthorized"}), 401

    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, name, message, created_at FROM postcards ORDER BY id DESC"
        ).fetchall()

    return jsonify({"ok": True, "postcards": [dict(r) for r in rows]})


# ── API LOGIN ADMIN (Kompatibel langsung dengan admin.html) ───────────

@app.route("/api/auth", methods=["GET", "POST", "DELETE"])
def auth_handler():
    """Menangani cek sesi (GET), login (POST), dan logout (DELETE) untuk admin.html."""
    if request.method == "GET":
        user = session.get("admin_user")
        return jsonify({"authenticated": bool(user), "user": user})

    if request.method == "DELETE":
        session.pop("admin_user", None)
        return jsonify({"ok": True, "authenticated": False})

    # POST -> proses login
    payload = request.get_json(silent=True) or {}
    username = str(payload.get("username", "")).strip()
    password = str(payload.get("password", ""))

    valid_user = secrets.compare_digest(username, ADMIN_USERNAME)
    valid_pass = secrets.compare_digest(password, ADMIN_PASSWORD)
    if not (valid_user and valid_pass):
        return jsonify({"ok": False, "error": "Invalid username or password."}), 401

    session["admin_user"] = username
    return jsonify({"ok": True, "authenticated": True, "user": username})


# ── FILE STATIS (CSS, JS, ASSETS, HTML LAIN) ──────────────────────────

ALLOWED_STATIC_PREFIXES = ("css/", "js/", "assets/")
ALLOWED_ROOT_FILES = {"me.html", "admin.html", "work.html", "article.html", "404.html", "LICENSE"}


@app.route("/<path:filepath>")
def serve_static(filepath):
    """Melayani file frontend yang diizinkan; selain itu otomatis lempar 404."""
    normalized = filepath.replace("\\", "/")
    if normalized in ALLOWED_ROOT_FILES or normalized.startswith(ALLOWED_STATIC_PREFIXES):
        full_path = (BASE_DIR / normalized).resolve()
        if full_path.is_file() and BASE_DIR in full_path.parents:
            return send_from_directory(BASE_DIR, normalized)
    return send_from_directory(BASE_DIR, "404.html"), 404


# ── CUSTOM 404 HANDLER ────────────────────────────────────────────────

@app.errorhandler(404)
def page_not_found(_error):
    """Setiap URL yang tidak cocok otomatis menampilkan 404.html dengan status 404."""
    return send_from_directory(BASE_DIR, "404.html"), 404


# Jalankan inisialisasi DB saat app dimuat
init_db()

if __name__ == "__main__":
    # debug=True -> otomatis reload setiap kali app.py kamu simpan!
    app.run(host="127.0.0.1", port=5000, debug=True)
