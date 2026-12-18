"""
app.py — Backend Flask untuk 3D Book Portfolio (v1.1.03)

Fitur:
  - Serving frontend (me.html, admin.html, work.html, 404.html, sitemap.xml)
  - Postcard API (/api/postcard, /api/postcards) + optional Gmail SMTP
  - Admin session auth (/api/auth)
  - Production-ready CRUD API (/api/profile, /api/works, /api/articles)
    dengan pagination, slug unik, draft/published, soft delete, & validasi URL/gambar
  - Live Now & Changelog API (/api/now, /api/changelog)
"""

from datetime import datetime, timezone
from email.message import EmailMessage
import json
import math
import os
import re
import secrets
import smtplib
import sqlite3
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory, session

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

app = Flask(__name__, static_folder=None)
app.secret_key = os.environ.get("AUTH_SECRET", "dev-secret-ganti-saat-production")
app.config.update(
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
    SESSION_COOKIE_SECURE=IS_VERCEL,
)

ADMIN_USERNAME = os.environ.get("ADMIN_USERNAME", "hafid")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "hafid123")

MAIL_USER = os.environ.get("MAIL_USER", "")
MAIL_APP_PASSWORD = os.environ.get("MAIL_APP_PASSWORD", "")
MAIL_TO = os.environ.get("MAIL_TO", "hafid16206@gmail.com")


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def slugify(text: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", str(text or "").lower()).strip("-")
    return s[:64] or "item"


def validate_url(url: str, allow_relative: bool = False) -> tuple[bool, str]:
    val = str(url or "").strip()
    if not val:
        return True, ""
    if len(val) > 512:
        return False, "URL terlalu panjang (maks 512 karakter)."
    if re.match(r"^https?://", val, re.I):
        return True, val
    if allow_relative and re.match(r"^assets/[a-zA-Z0-9._/\- ]+$", val):
        return True, val
    return False, "URL tidak valid (gunakan https:// atau path assets/...)."


def validate_image_field(img: str) -> tuple[bool, str]:
    val = str(img or "").strip()
    if not val:
        return True, ""
    # Tolak data URI besar (> 200KB) agar DB tetap ringan
    if val.lower().startswith("data:"):
        return False, "Gunakan path gambar lokal (assets/...) atau URL https://, bukan base64."
    return validate_url(val, allow_relative=True)


def sanitize_blocks(raw) -> list:
    if not isinstance(raw, list):
        return []
    clean = []
    allowed_types = {"paragraph", "heading", "quote", "code", "list"}
    for item in raw:
        if not isinstance(item, dict):
            continue
        btype = str(item.get("type", "paragraph")).lower()
        if btype not in allowed_types:
            btype = "paragraph"
        if btype == "list":
            items = [str(x).strip() for x in (item.get("items") or []) if str(x).strip()]
            if items:
                clean.append({"type": "list", "items": items})
        else:
            text = str(item.get("text", "")).strip()
            if text:
                clean.append({"type": btype, "text": text})
    return clean


def send_postcard_email(sender_name: str, message: str) -> bool:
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


def _ensure_column(conn, table: str, column: str, col_def: str):
    cols = {r[1] for r in conn.execute(f"PRAGMA table_info({table})").fetchall()}
    if column not in cols:
        conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {col_def}")


def init_db():
    """Buat tabel SQLite + migrasi kolom baru secara aman."""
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
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS profile (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                data_json TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS works (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT UNIQUE,
                title TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'Live',
                publish_status TEXT NOT NULL DEFAULT 'published',
                year TEXT NOT NULL DEFAULT '',
                stack TEXT NOT NULL DEFAULT '',
                repo_url TEXT NOT NULL DEFAULT '',
                demo_url TEXT NOT NULL DEFAULT '',
                image TEXT NOT NULL DEFAULT '',
                desc_en TEXT NOT NULL DEFAULT '',
                desc_id TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL DEFAULT '',
                deleted_at TEXT
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS articles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT UNIQUE,
                title_en TEXT NOT NULL,
                title_id TEXT NOT NULL DEFAULT '',
                topic_en TEXT NOT NULL DEFAULT '',
                topic_id TEXT NOT NULL DEFAULT '',
                excerpt_en TEXT NOT NULL DEFAULT '',
                excerpt_id TEXT NOT NULL DEFAULT '',
                body_en_json TEXT NOT NULL DEFAULT '[]',
                body_id_json TEXT NOT NULL DEFAULT '[]',
                publish_status TEXT NOT NULL DEFAULT 'published',
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL DEFAULT '',
                deleted_at TEXT
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS now_status (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                body_en TEXT NOT NULL,
                body_id TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS changelog (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                version TEXT NOT NULL,
                summary_en TEXT NOT NULL,
                summary_id TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )

        # Migrasi aman untuk DB lokal yang sudah dibuat sebelum versi ini
        for col, cdef in [
            ("slug", "TEXT"),
            ("publish_status", "TEXT NOT NULL DEFAULT 'published'"),
            ("demo_url", "TEXT NOT NULL DEFAULT ''"),
            ("updated_at", "TEXT NOT NULL DEFAULT ''"),
            ("deleted_at", "TEXT"),
        ]:
            _ensure_column(conn, "works", col, cdef)

        for col, cdef in [
            ("slug", "TEXT"),
            ("publish_status", "TEXT NOT NULL DEFAULT 'published'"),
            ("updated_at", "TEXT NOT NULL DEFAULT ''"),
            ("deleted_at", "TEXT"),
        ]:
            _ensure_column(conn, "articles", col, cdef)

        # Seed default Now & Changelog jika masih kosong
        if conn.execute("SELECT COUNT(*) FROM now_status").fetchone()[0] == 0:
            conn.execute(
                "INSERT INTO now_status (id, body_en, body_id, updated_at) VALUES (1, ?, ?, ?)",
                (
                    "Currently building Flask & PostgreSQL backends, refining AksaraLoka's script rules, and open to backend or full-stack internships.",
                    "Saat ini sedang mendalami backend Flask & PostgreSQL, merapikan aturan aksara di AksaraLoka, dan terbuka untuk magang backend / full-stack.",
                    utc_now(),
                ),
            )
        if conn.execute("SELECT COUNT(*) FROM changelog").fetchone()[0] == 0:
            now_ts = utc_now()
            conn.executemany(
                "INSERT INTO changelog (version, summary_en, summary_id, created_at) VALUES (?, ?, ?, ?)",
                [
                    ("v1.1.03", "Flask SQLite API, case study pages & mobile reader", "API Flask SQLite, halaman studi kasus & mode baca mobile", now_ts),
                    ("v1.1", "Rebuilt portfolio as a 3D desk book with 2-page notes", "Rombak portfolio jadi buku 3D dengan esai 2 halaman", now_ts),
                    ("v1.0", "First static personal site on razorcode.xyz", "Versi situs statis pertama di razorcode.xyz", now_ts),
                ],
            )
        conn.commit()


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def require_admin():
    if not session.get("admin_user"):
        return jsonify({"ok": False, "error": "Unauthorized"}), 401
    return None


def parse_pagination():
    try:
        page = max(1, int(request.args.get("page", 1)))
    except ValueError:
        page = 1
    try:
        limit = max(1, min(50, int(request.args.get("limit", 10))))
    except ValueError:
        limit = 10
    return page, limit


# ── ROUTES HALAMAN UTAMA ──────────────────────────────────────────────

@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "me.html")


@app.route("/admin")
@app.route("/admin.html")
def admin_page():
    return send_from_directory(BASE_DIR, "admin.html")


@app.route("/work/<slug>")
def work_detail_page(slug):
    return send_from_directory(BASE_DIR, "work.html")


# ── API KARTU POS ("Leave a Note") ────────────────────────────────────

@app.route("/api/postcard", methods=["POST"])
def create_postcard():
    payload = request.get_json(silent=True) or {}
    name = str(payload.get("name", "")).strip()
    message = str(payload.get("message", "")).strip()

    if not name or not message:
        return jsonify({"ok": False, "error": "Nama dan pesan wajib diisi."}), 400
    if len(name) > 80 or len(message) > 600:
        return jsonify({"ok": False, "error": "Nama atau pesan terlalu panjang."}), 400

    created_at = utc_now()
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
    unauth = require_admin()
    if unauth:
        return unauth
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, name, message, created_at FROM postcards ORDER BY id DESC"
        ).fetchall()
    return jsonify({"ok": True, "postcards": [dict(r) for r in rows]})


# ── API LOGIN ADMIN ───────────────────────────────────────────────────

@app.route("/api/auth", methods=["GET", "POST", "DELETE"])
def auth_handler():
    if request.method == "GET":
        user = session.get("admin_user")
        return jsonify({"authenticated": bool(user), "user": user})

    if request.method == "DELETE":
        session.pop("admin_user", None)
        return jsonify({"ok": True, "authenticated": False})

    payload = request.get_json(silent=True) or {}
    username = str(payload.get("username", "")).strip()
    password = str(payload.get("password", ""))

    valid_user = secrets.compare_digest(username, ADMIN_USERNAME)
    valid_pass = secrets.compare_digest(password, ADMIN_PASSWORD)
    if not (valid_user and valid_pass):
        return jsonify({"ok": False, "error": "Invalid username or password."}), 401

    session["admin_user"] = username
    return jsonify({"ok": True, "authenticated": True, "user": username})


# ── API NOW & CHANGELOG (Live!) ───────────────────────────────────────

@app.route("/api/now", methods=["GET", "PUT"])
def now_api():
    if request.method == "GET":
        with get_db() as conn:
            row = conn.execute("SELECT body_en, body_id, updated_at FROM now_status WHERE id = 1").fetchone()
        return jsonify({"ok": True, "now": dict(row) if row else None})

    unauth = require_admin()
    if unauth:
        return unauth
    p = request.get_json(silent=True) or {}
    body_en = str(p.get("body_en", "")).strip()
    body_id = str(p.get("body_id", "")).strip() or body_en
    if not body_en:
        return jsonify({"ok": False, "error": "body_en wajib diisi."}), 400
    now_ts = utc_now()
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO now_status (id, body_en, body_id, updated_at) VALUES (1, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET body_en=excluded.body_en, body_id=excluded.body_id, updated_at=excluded.updated_at
            """,
            (body_en, body_id, now_ts),
        )
        conn.commit()
    return jsonify({"ok": True, "now": {"body_en": body_en, "body_id": body_id, "updated_at": now_ts}})


@app.route("/api/changelog", methods=["GET", "POST"])
def changelog_api():
    if request.method == "GET":
        with get_db() as conn:
            rows = conn.execute(
                "SELECT id, version, summary_en, summary_id, created_at FROM changelog ORDER BY id DESC LIMIT 10"
            ).fetchall()
        return jsonify({"ok": True, "changelog": [dict(r) for r in rows]})

    unauth = require_admin()
    if unauth:
        return unauth
    p = request.get_json(silent=True) or {}
    version = str(p.get("version", "")).strip()
    summary_en = str(p.get("summary_en", "")).strip()
    summary_id = str(p.get("summary_id", "")).strip() or summary_en
    if not version or not summary_en:
        return jsonify({"ok": False, "error": "version dan summary_en wajib diisi."}), 400
    now_ts = utc_now()
    with get_db() as conn:
        cur = conn.execute(
            "INSERT INTO changelog (version, summary_en, summary_id, created_at) VALUES (?, ?, ?, ?)",
            (version, summary_en, summary_id, now_ts),
        )
        conn.commit()
        new_id = cur.lastrowid
    return jsonify({"ok": True, "id": new_id, "created_at": now_ts}), 201


# ── API CRUD KONTEN (Pagination, Unique Slug, Draft/Published, Soft Delete) ──

@app.route("/api/profile", methods=["GET", "PUT"])
def profile_api():
    if request.method == "GET":
        with get_db() as conn:
            row = conn.execute("SELECT data_json, updated_at FROM profile WHERE id = 1").fetchone()
        if not row:
            return jsonify({"ok": True, "profile": None})
        return jsonify({"ok": True, "profile": json.loads(row["data_json"]), "updated_at": row["updated_at"]})

    unauth = require_admin()
    if unauth:
        return unauth
    payload = request.get_json(silent=True) or {}
    now_ts = utc_now()
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO profile (id, data_json, updated_at) VALUES (1, ?, ?)
            ON CONFLICT(id) DO UPDATE SET data_json = excluded.data_json, updated_at = excluded.updated_at
            """,
            (json.dumps(payload, ensure_ascii=False), now_ts),
        )
        conn.commit()
    return jsonify({"ok": True, "profile": payload, "updated_at": now_ts})


@app.route("/api/works", methods=["GET", "POST"])
def works_collection_api():
    if request.method == "GET":
        page, limit = parse_pagination()
        include_drafts = bool(session.get("admin_user")) and request.args.get("all") == "1"
        where = "WHERE deleted_at IS NULL" + ("" if include_drafts else " AND publish_status = 'published'")
        with get_db() as conn:
            total = conn.execute(f"SELECT COUNT(*) FROM works {where}").fetchone()[0]
            rows = conn.execute(
                f"SELECT * FROM works {where} ORDER BY id ASC LIMIT ? OFFSET ?",
                (limit, (page - 1) * limit),
            ).fetchall()
        return jsonify({
            "ok": True,
            "works": [dict(r) for r in rows],
            "page": page,
            "limit": limit,
            "total": total,
            "total_pages": max(1, math.ceil(total / limit)),
        })

    unauth = require_admin()
    if unauth:
        return unauth

    p = request.get_json(silent=True) or {}
    title = str(p.get("title", "")).strip()
    if not title:
        return jsonify({"ok": False, "error": "Judul proyek wajib diisi."}), 400

    ok_repo, repo_val = validate_url(p.get("repo_url", ""))
    if not ok_repo:
        return jsonify({"ok": False, "error": f"repo_url: {repo_val}"}), 400
    ok_demo, demo_val = validate_url(p.get("demo_url", ""))
    if not ok_demo:
        return jsonify({"ok": False, "error": f"demo_url: {demo_val}"}), 400
    ok_img, img_val = validate_image_field(p.get("image", ""))
    if not ok_img:
        return jsonify({"ok": False, "error": f"image: {img_val}"}), 400

    slug = slugify(p.get("slug") or title)
    pub = str(p.get("publish_status", "published")).lower()
    if pub not in ("draft", "published"):
        pub = "published"
    now_ts = utc_now()

    with get_db() as conn:
        exists = conn.execute("SELECT id FROM works WHERE slug = ? AND deleted_at IS NULL", (slug,)).fetchone()
        if exists:
            return jsonify({"ok": False, "error": f"Slug '{slug}' sudah digunakan."}), 409
        cur = conn.execute(
            """
            INSERT INTO works
              (slug, title, status, publish_status, year, stack, repo_url, demo_url, image, desc_en, desc_id, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                slug,
                title,
                str(p.get("status", "Live")).strip(),
                pub,
                str(p.get("year", "")).strip(),
                str(p.get("stack", "")).strip(),
                repo_val,
                demo_val,
                img_val,
                str(p.get("desc_en", "")).strip(),
                str(p.get("desc_id", "")).strip(),
                now_ts,
                now_ts,
            ),
        )
        conn.commit()
        new_id = cur.lastrowid
    return jsonify({"ok": True, "id": new_id, "slug": slug, "created_at": now_ts}), 201


@app.route("/api/works/<int:work_id>", methods=["PUT", "DELETE"])
def work_item_api(work_id):
    unauth = require_admin()
    if unauth:
        return unauth

    now_ts = utc_now()
    with get_db() as conn:
        if request.method == "DELETE":
            # Soft delete (isi deleted_at & ubah slug agar slug bisa dipakai lagi)
            cur = conn.execute(
                "UPDATE works SET deleted_at = ?, updated_at = ?, slug = slug || '-deleted-' || id WHERE id = ? AND deleted_at IS NULL",
                (now_ts, now_ts, work_id),
            )
            conn.commit()
            if cur.rowcount == 0:
                return jsonify({"ok": False, "error": "Work not found"}), 404
            return jsonify({"ok": True, "soft_deleted": work_id, "deleted_at": now_ts})

        p = request.get_json(silent=True) or {}
        title = str(p.get("title", "")).strip()
        if not title:
            return jsonify({"ok": False, "error": "Judul proyek wajib diisi."}), 400
        ok_repo, repo_val = validate_url(p.get("repo_url", ""))
        if not ok_repo:
            return jsonify({"ok": False, "error": f"repo_url: {repo_val}"}), 400
        ok_demo, demo_val = validate_url(p.get("demo_url", ""))
        if not ok_demo:
            return jsonify({"ok": False, "error": f"demo_url: {demo_val}"}), 400
        ok_img, img_val = validate_image_field(p.get("image", ""))
        if not ok_img:
            return jsonify({"ok": False, "error": f"image: {img_val}"}), 400

        pub = str(p.get("publish_status", "published")).lower()
        if pub not in ("draft", "published"):
            pub = "published"

        cur = conn.execute(
            """
            UPDATE works
            SET title=?, status=?, publish_status=?, year=?, stack=?, repo_url=?, demo_url=?, image=?, desc_en=?, desc_id=?, updated_at=?
            WHERE id=? AND deleted_at IS NULL
            """,
            (
                title,
                str(p.get("status", "Live")).strip(),
                pub,
                str(p.get("year", "")).strip(),
                str(p.get("stack", "")).strip(),
                repo_val,
                demo_val,
                img_val,
                str(p.get("desc_en", "")).strip(),
                str(p.get("desc_id", "")).strip(),
                now_ts,
                work_id,
            ),
        )
        conn.commit()
        if cur.rowcount == 0:
            return jsonify({"ok": False, "error": "Work not found"}), 404
    return jsonify({"ok": True, "id": work_id, "updated_at": now_ts})


@app.route("/api/articles", methods=["GET", "POST"])
def articles_collection_api():
    if request.method == "GET":
        page, limit = parse_pagination()
        include_drafts = bool(session.get("admin_user")) and request.args.get("all") == "1"
        where = "WHERE deleted_at IS NULL" + ("" if include_drafts else " AND publish_status = 'published'")
        with get_db() as conn:
            total = conn.execute(f"SELECT COUNT(*) FROM articles {where}").fetchone()[0]
            rows = conn.execute(
                f"SELECT * FROM articles {where} ORDER BY id ASC LIMIT ? OFFSET ?",
                (limit, (page - 1) * limit),
            ).fetchall()
        out = []
        for r in rows:
            d = dict(r)
            d["body_en"] = json.loads(d.pop("body_en_json", "[]") or "[]")
            d["body_id"] = json.loads(d.pop("body_id_json", "[]") or "[]")
            out.append(d)
        return jsonify({
            "ok": True,
            "articles": out,
            "page": page,
            "limit": limit,
            "total": total,
            "total_pages": max(1, math.ceil(total / limit)),
        })

    unauth = require_admin()
    if unauth:
        return unauth

    p = request.get_json(silent=True) or {}
    title_en = str(p.get("title_en", "")).strip()
    if not title_en:
        return jsonify({"ok": False, "error": "Judul artikel (EN) wajib diisi."}), 400

    slug = slugify(p.get("slug") or title_en)
    pub = str(p.get("publish_status", "published")).lower()
    if pub not in ("draft", "published"):
        pub = "published"
    body_en = sanitize_blocks(p.get("body_en"))
    body_id = sanitize_blocks(p.get("body_id"))
    now_ts = utc_now()

    with get_db() as conn:
        exists = conn.execute("SELECT id FROM articles WHERE slug = ? AND deleted_at IS NULL", (slug,)).fetchone()
        if exists:
            return jsonify({"ok": False, "error": f"Slug '{slug}' sudah digunakan."}), 409
        cur = conn.execute(
            """
            INSERT INTO articles
              (slug, title_en, title_id, topic_en, topic_id, excerpt_en, excerpt_id, body_en_json, body_id_json, publish_status, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                slug,
                title_en,
                str(p.get("title_id", "")).strip(),
                str(p.get("topic_en", "")).strip(),
                str(p.get("topic_id", "")).strip(),
                str(p.get("excerpt_en", "")).strip(),
                str(p.get("excerpt_id", "")).strip(),
                json.dumps(body_en, ensure_ascii=False),
                json.dumps(body_id, ensure_ascii=False),
                pub,
                now_ts,
                now_ts,
            ),
        )
        conn.commit()
        new_id = cur.lastrowid
    return jsonify({"ok": True, "id": new_id, "slug": slug, "created_at": now_ts}), 201


@app.route("/api/articles/<int:article_id>", methods=["PUT", "DELETE"])
def article_item_api(article_id):
    unauth = require_admin()
    if unauth:
        return unauth

    now_ts = utc_now()
    with get_db() as conn:
        if request.method == "DELETE":
            cur = conn.execute(
                "UPDATE articles SET deleted_at = ?, updated_at = ?, slug = slug || '-deleted-' || id WHERE id = ? AND deleted_at IS NULL",
                (now_ts, now_ts, article_id),
            )
            conn.commit()
            if cur.rowcount == 0:
                return jsonify({"ok": False, "error": "Article not found"}), 404
            return jsonify({"ok": True, "soft_deleted": article_id, "deleted_at": now_ts})

        p = request.get_json(silent=True) or {}
        title_en = str(p.get("title_en", "")).strip()
        if not title_en:
            return jsonify({"ok": False, "error": "Judul artikel (EN) wajib diisi."}), 400
        pub = str(p.get("publish_status", "published")).lower()
        if pub not in ("draft", "published"):
            pub = "published"
        body_en = sanitize_blocks(p.get("body_en"))
        body_id = sanitize_blocks(p.get("body_id"))
        cur = conn.execute(
            """
            UPDATE articles
            SET title_en=?, title_id=?, topic_en=?, topic_id=?, excerpt_en=?, excerpt_id=?, body_en_json=?, body_id_json=?, publish_status=?, updated_at=?
            WHERE id=? AND deleted_at IS NULL
            """,
            (
                title_en,
                str(p.get("title_id", "")).strip(),
                str(p.get("topic_en", "")).strip(),
                str(p.get("topic_id", "")).strip(),
                str(p.get("excerpt_en", "")).strip(),
                str(p.get("excerpt_id", "")).strip(),
                json.dumps(body_en, ensure_ascii=False),
                json.dumps(body_id, ensure_ascii=False),
                pub,
                now_ts,
                article_id,
            ),
        )
        conn.commit()
        if cur.rowcount == 0:
            return jsonify({"ok": False, "error": "Article not found"}), 404
    return jsonify({"ok": True, "id": article_id, "updated_at": now_ts})


# ── FILE STATIS & SEO FILES ───────────────────────────────────────────

ALLOWED_STATIC_PREFIXES = ("css/", "js/", "assets/")
ALLOWED_ROOT_FILES = {
    "me.html", "admin.html", "work.html", "article.html",
    "404.html", "LICENSE", "sitemap.xml", "robots.txt",
}


@app.route("/<path:filepath>")
def serve_static(filepath):
    normalized = filepath.replace("\\", "/")
    if normalized in ALLOWED_ROOT_FILES or normalized.startswith(ALLOWED_STATIC_PREFIXES):
        full_path = (BASE_DIR / normalized).resolve()
        if full_path.is_file() and BASE_DIR in full_path.parents:
            return send_from_directory(BASE_DIR, normalized)
    return send_from_directory(BASE_DIR, "404.html"), 404


@app.errorhandler(404)
def page_not_found(_error):
    return send_from_directory(BASE_DIR, "404.html"), 404


init_db()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
