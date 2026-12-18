"""
backend/validators.py — Validasi input, sanitasi blok konten, dan helper auth/pagination.
"""

from datetime import datetime, timezone
import re
from flask import jsonify, request, session


ALLOWED_BLOCK_TYPES = {"paragraph", "heading", "quote", "code", "list"}
ALLOWED_PUBLISH_STATUSES = {"draft", "published"}
ALLOWED_WORK_STATUSES = {"Live", "Prototype", "Archived", "WIP"}

DETAIL_KEYS = (
    "problem_en",
    "problem_id",
    "role_en",
    "role_id",
    "process_en",
    "process_id",
    "decisions_en",
    "decisions_id",
    "result_en",
    "result_id",
    "lessons_en",
    "lessons_id",
)


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def slugify(text: str) -> str:
    cleaned = re.sub(r"[^a-z0-9]+", "-", str(text or "").lower()).strip("-")
    return cleaned[:64] or "item"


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
    if val.lower().startswith("data:"):
        return False, "Gunakan path gambar lokal (assets/...) atau URL https://, bukan base64."
    return validate_url(val, allow_relative=True)


def normalize_publish_status(value: str) -> str:
    pub = str(value or "published").strip().lower()
    return pub if pub in ALLOWED_PUBLISH_STATUSES else "published"


def sanitize_blocks(raw) -> list[dict]:
    """Sanitasi daftar blok artikel terstruktur sebelum disimpan ke SQLite."""
    if not isinstance(raw, list):
        return []
    clean: list[dict] = []
    for item in raw:
        if not isinstance(item, dict):
            continue
        btype = str(item.get("type", "paragraph")).lower()
        if btype not in ALLOWED_BLOCK_TYPES:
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


def sanitize_detail_dict(raw) -> dict[str, str]:
    """Sanitasi payload detail studi kasus (problem, role, process, decisions, result, lessons)."""
    if not isinstance(raw, dict):
        return {}
    out: dict[str, str] = {}
    for key in DETAIL_KEYS:
        val = str(raw.get(key, "")).strip()
        if val:
            out[key] = val[:1500]
    return out


def require_admin():
    if not session.get("admin_user"):
        return jsonify({"ok": False, "error": "Unauthorized"}), 401
    return None


def parse_pagination(default_limit: int = 10, max_limit: int = 50) -> tuple[int, int]:
    try:
        page = max(1, int(request.args.get("page", 1)))
    except ValueError:
        page = 1
    try:
        limit = max(1, min(max_limit, int(request.args.get("limit", default_limit))))
    except ValueError:
        limit = default_limit
    return page, limit
