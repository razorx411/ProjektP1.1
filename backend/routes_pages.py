"""
backend/routes_pages.py — Page Routes, Jinja2 SSR Case Study, Dynamic Sitemap, RSS Feed & i18n JS.
"""

from flask import Blueprint, Response, render_template, request, send_from_directory

from backend.analytics import record_pageview
from backend.config import (
    ALLOWED_ROOT_FILES,
    ALLOWED_STATIC_PREFIXES,
    APP_VERSION,
    BASE_DIR,
    SITE_URL,
)
from backend.db import fetch_published_articles, fetch_published_works, fetch_work_by_slug
from backend.i18n import render_i18n_script
from backend.seo import build_rss_xml, build_sitemap_xml, build_work_jsonld

pages_bp = Blueprint("pages", __name__)


@pages_bp.route("/")
def home():
    record_pageview("/", request.args.get("lang", "en"))
    return send_from_directory(BASE_DIR, "me.html")


@pages_bp.route("/admin")
@pages_bp.route("/admin.html")
def admin_page():
    return send_from_directory(BASE_DIR, "admin.html")


@pages_bp.route("/js/i18n/<lang>.js")
def dynamic_i18n_js(lang):
    """Sajikan bundle terjemahan JS langsung dari backend/i18n.py."""
    return Response(
        render_i18n_script(lang),
        mimetype="application/javascript; charset=utf-8",
        headers={"Cache-Control": "public, max-age=3600"},
    )


@pages_bp.route("/work/<slug>")
def work_detail_page(slug):
    """Server-side rendered Case Study page dengan Jinja2 + JSON-LD + SEO meta dinamis."""
    work = fetch_work_by_slug(slug)
    if not work:
        return send_from_directory(BASE_DIR, "404.html"), 404

    lang = "id" if request.args.get("lang", "en").lower() == "id" else "en"
    record_pageview(f"/work/{work['slug']}", lang)

    desc_text = work.get(f"desc_{lang}") or work.get("desc_en") or ""
    duration_text = work.get(f"duration_{lang}") or work.get("duration_en") or ""
    metrics_raw = work.get(f"metrics_{lang}") or work.get("metrics_en") or ""
    metric_chips = [m.strip() for m in metrics_raw.split("·") if m.strip()]

    detail = work.get("detail") or {}
    if lang == "id":
        labels = [
            ("Masalah", "problem_id", "problem_en"),
            ("Peran & Kontribusi", "role_id", "role_en"),
            ("Proses", "process_id", "process_en"),
            ("Keputusan Teknis", "decisions_id", "decisions_en"),
            ("Hasil & Metrik", "result_id", "result_en"),
            ("Pembelajaran", "lessons_id", "lessons_en"),
        ]
    else:
        labels = [
            ("Problem", "problem_en", "problem_id"),
            ("Role & Contribution", "role_en", "role_id"),
            ("Process", "process_en", "process_id"),
            ("Technical Decisions", "decisions_en", "decisions_id"),
            ("Result & Metrics", "result_en", "result_id"),
            ("Lessons Learned", "lessons_en", "lessons_id"),
        ]

    sections = []
    for title, primary_key, fallback_key in labels:
        val = detail.get(primary_key) or detail.get(fallback_key) or ""
        if val:
            sections.append((title, val))

    if not sections and desc_text:
        sections.append(("Overview", desc_text))

    img = work.get("image") or "assets/images/test1.png"
    og_image = img if img.startswith("http") else f"{SITE_URL}/{img.lstrip('/')}"

    return render_template(
        "work_detail.html",
        work=work,
        lang=lang,
        desc_text=desc_text,
        duration_text=duration_text,
        metric_chips=metric_chips,
        sections=sections,
        canonical_url=f"{SITE_URL}/work/{work['slug']}",
        og_image=og_image,
        jsonld_script=build_work_jsonld(work, lang),
        app_version=APP_VERSION,
    )


@pages_bp.route("/sitemap.xml")
def dynamic_sitemap():
    return Response(build_sitemap_xml(fetch_published_works()), mimetype="application/xml")


@pages_bp.route("/feed.xml")
def rss_feed():
    return Response(build_rss_xml(fetch_published_articles()), mimetype="application/rss+xml; charset=utf-8")


@pages_bp.route("/<path:filepath>")
def serve_static(filepath):
    normalized = filepath.replace("\\", "/")
    if normalized in ALLOWED_ROOT_FILES or normalized.startswith(ALLOWED_STATIC_PREFIXES):
        full_path = (BASE_DIR / normalized).resolve()
        if full_path.is_file() and BASE_DIR in full_path.parents:
            return send_from_directory(BASE_DIR, normalized)
    return send_from_directory(BASE_DIR, "404.html"), 404
