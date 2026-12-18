"""
backend/routes_api.py — REST API Blueprint (Auth, Postcards, Works, Articles, Now & Changelog).
"""

import json
import math
import secrets
from flask import Blueprint, Response, jsonify, request, session

from backend.analytics import get_analytics_summary, record_pageview
from backend.config import ADMIN_PASSWORD, ADMIN_USERNAME, APP_VERSION
from backend.db import fetch_work_by_slug, get_db, serialize_article, serialize_work
from backend.i18n import TRANSLATIONS, get_translations, render_i18n_script
from backend.mailer import send_postcard_email
from backend.validators import (
    normalize_publish_status,
    parse_pagination,
    require_admin,
    sanitize_blocks,
    sanitize_detail_dict,
    slugify,
    utc_now,
    validate_image_field,
    validate_url,
)

api_bp = Blueprint("api", __name__, url_prefix="/api")


@api_bp.route("/health", methods=["GET"])
def health_check():
    return jsonify({"ok": True, "version": APP_VERSION, "runtime": "flask-sqlite"})


@api_bp.route("/bootstrap", methods=["GET"])
def bootstrap_payload():
    """Endpoint terpadu untuk memuat profil, proyek, artikel, now, & changelog dalam 1 request."""
    with get_db() as conn:
        prof = conn.execute("SELECT data_json, updated_at FROM profile WHERE id = 1").fetchone()
        works = conn.execute(
            "SELECT * FROM works WHERE deleted_at IS NULL AND publish_status = 'published' ORDER BY id ASC"
        ).fetchall()
        articles = conn.execute(
            "SELECT * FROM articles WHERE deleted_at IS NULL AND publish_status = 'published' ORDER BY id ASC"
        ).fetchall()
        now_row = conn.execute("SELECT body_en, body_id, updated_at FROM now_status WHERE id = 1").fetchone()
        cl_rows = conn.execute(
            "SELECT id, version, summary_en, summary_id, created_at FROM changelog ORDER BY id DESC LIMIT 10"
        ).fetchall()
    return jsonify({
        "ok": True,
        "version": APP_VERSION,
        "profile": json.loads(prof["data_json"]) if prof else None,
        "works": [serialize_work(r) for r in works],
        "articles": [serialize_article(r) for r in articles],
        "now": dict(now_row) if now_row else None,
        "changelog": [dict(r) for r in cl_rows],
    })


@api_bp.route("/i18n", methods=["GET"])
def i18n_all():
    return jsonify({"ok": True, "translations": TRANSLATIONS})


@api_bp.route("/i18n/<lang>", methods=["GET"])
def i18n_lang(lang):
    if lang.endswith(".js"):
        code = lang[:-3]
        return Response(
            render_i18n_script(code),
            mimetype="application/javascript; charset=utf-8",
            headers={"Cache-Control": "public, max-age=3600"},
        )
    return jsonify({"ok": True, "lang": "id" if lang == "id" else "en", "messages": get_translations(lang)})


@api_bp.route("/ping", methods=["POST"])
def analytics_ping():
    p = request.get_json(silent=True) or {}
    record_pageview(p.get("path", "/"), p.get("lang", "en"))
    return jsonify({"ok": True})


@api_bp.route("/stats", methods=["GET"])
def admin_stats():
    unauth = require_admin()
    if unauth:
        return unauth
    with get_db() as conn:
        counts = {
            "works": conn.execute("SELECT COUNT(*) FROM works WHERE deleted_at IS NULL").fetchone()[0],
            "articles": conn.execute("SELECT COUNT(*) FROM articles WHERE deleted_at IS NULL").fetchone()[0],
            "postcards": conn.execute("SELECT COUNT(*) FROM postcards").fetchone()[0],
            "changelog": conn.execute("SELECT COUNT(*) FROM changelog").fetchone()[0],
        }
    return jsonify({"ok": True, "version": APP_VERSION, "counts": counts, "analytics": get_analytics_summary()})


# ── POSTCARDS ─────────────────────────────────────────────────────────

@api_bp.route("/postcard", methods=["POST"])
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


@api_bp.route("/postcards", methods=["GET"])
def list_postcards():
    unauth = require_admin()
    if unauth:
        return unauth
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, name, message, created_at FROM postcards ORDER BY id DESC"
        ).fetchall()
    return jsonify({"ok": True, "postcards": [dict(r) for r in rows]})


# ── AUTH ──────────────────────────────────────────────────────────────

@api_bp.route("/auth", methods=["GET", "POST", "DELETE"])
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


# ── NOW & CHANGELOG ───────────────────────────────────────────────────

@api_bp.route("/now", methods=["GET", "PUT"])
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


@api_bp.route("/changelog", methods=["GET", "POST"])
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


# ── PROFILE ───────────────────────────────────────────────────────────

@api_bp.route("/profile", methods=["GET", "PUT"])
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


# ── WORKS CRUD ────────────────────────────────────────────────────────

@api_bp.route("/works", methods=["GET", "POST"])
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
            "works": [serialize_work(r) for r in rows],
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
    pub = normalize_publish_status(p.get("publish_status", "published"))
    detail_dict = sanitize_detail_dict(p.get("detail"))
    now_ts = utc_now()

    with get_db() as conn:
        exists = conn.execute("SELECT id FROM works WHERE slug = ? AND deleted_at IS NULL", (slug,)).fetchone()
        if exists:
            return jsonify({"ok": False, "error": f"Slug '{slug}' sudah digunakan."}), 409
        cur = conn.execute(
            """
            INSERT INTO works (
                slug, title, status, publish_status, year,
                duration_en, duration_id, metrics_en, metrics_id,
                stack, repo_url, demo_url, image, frame_style,
                desc_en, desc_id, outcome_en, outcome_id, detail_json,
                created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                slug,
                title,
                str(p.get("status", "Live")).strip(),
                pub,
                str(p.get("year", "")).strip(),
                str(p.get("duration_en", "")).strip(),
                str(p.get("duration_id", "")).strip(),
                str(p.get("metrics_en", "")).strip(),
                str(p.get("metrics_id", "")).strip(),
                str(p.get("stack", "")).strip(),
                repo_val,
                demo_val,
                img_val,
                str(p.get("frame_style", "none")).strip(),
                str(p.get("desc_en", "")).strip(),
                str(p.get("desc_id", "")).strip(),
                str(p.get("outcome_en", "")).strip(),
                str(p.get("outcome_id", "")).strip(),
                json.dumps(detail_dict, ensure_ascii=False),
                now_ts,
                now_ts,
            ),
        )
        conn.commit()
        new_id = cur.lastrowid
    return jsonify({"ok": True, "id": new_id, "slug": slug, "created_at": now_ts}), 201


@api_bp.route("/works/<slug>", methods=["GET"])
def work_by_slug_api(slug):
    include_drafts = bool(session.get("admin_user"))
    work = fetch_work_by_slug(slug, include_drafts=include_drafts)
    if not work:
        return jsonify({"ok": False, "error": "Work not found"}), 404
    return jsonify({"ok": True, "work": work})


@api_bp.route("/works/<int:work_id>", methods=["PUT", "DELETE"])
def work_item_api(work_id):
    unauth = require_admin()
    if unauth:
        return unauth

    now_ts = utc_now()
    with get_db() as conn:
        if request.method == "DELETE":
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

        pub = normalize_publish_status(p.get("publish_status", "published"))
        detail_dict = sanitize_detail_dict(p.get("detail"))

        cur = conn.execute(
            """
            UPDATE works
            SET title=?, status=?, publish_status=?, year=?,
                duration_en=?, duration_id=?, metrics_en=?, metrics_id=?,
                stack=?, repo_url=?, demo_url=?, image=?, frame_style=?,
                desc_en=?, desc_id=?, outcome_en=?, outcome_id=?, detail_json=?, updated_at=?
            WHERE id=? AND deleted_at IS NULL
            """,
            (
                title,
                str(p.get("status", "Live")).strip(),
                pub,
                str(p.get("year", "")).strip(),
                str(p.get("duration_en", "")).strip(),
                str(p.get("duration_id", "")).strip(),
                str(p.get("metrics_en", "")).strip(),
                str(p.get("metrics_id", "")).strip(),
                str(p.get("stack", "")).strip(),
                repo_val,
                demo_val,
                img_val,
                str(p.get("frame_style", "none")).strip(),
                str(p.get("desc_en", "")).strip(),
                str(p.get("desc_id", "")).strip(),
                str(p.get("outcome_en", "")).strip(),
                str(p.get("outcome_id", "")).strip(),
                json.dumps(detail_dict, ensure_ascii=False),
                now_ts,
                work_id,
            ),
        )
        conn.commit()
        if cur.rowcount == 0:
            return jsonify({"ok": False, "error": "Work not found"}), 404
    return jsonify({"ok": True, "id": work_id, "updated_at": now_ts})


# ── ARTICLES CRUD ─────────────────────────────────────────────────────

@api_bp.route("/articles", methods=["GET", "POST"])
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
        return jsonify({
            "ok": True,
            "articles": [serialize_article(r) for r in rows],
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
    pub = normalize_publish_status(p.get("publish_status", "published"))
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


@api_bp.route("/articles/<int:article_id>", methods=["PUT", "DELETE"])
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
        pub = normalize_publish_status(p.get("publish_status", "published"))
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
