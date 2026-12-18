"""
backend/db.py — Manajemen koneksi SQLite, skema, migrasi aman, seeding, dan helper query.
"""

import json
import sqlite3

from backend.articles_seed import DEFAULT_ARTICLES
from backend.config import DATA_DIR, DB_PATH
from backend.seed import DEFAULT_CHANGELOG, DEFAULT_NOW, DEFAULT_PROFILE, DEFAULT_WORKS
from backend.validators import utc_now


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _ensure_column(conn: sqlite3.Connection, table: str, column: str, col_def: str) -> None:
    cols = {r[1] for r in conn.execute(f"PRAGMA table_info({table})").fetchall()}
    if column not in cols:
        conn.execute(f"ALTER TABLE {table} ADD COLUMN {column} {col_def}")


def serialize_work(row: sqlite3.Row) -> dict:
    d = dict(row)
    raw_detail = d.pop("detail_json", "{}") or "{}"
    try:
        d["detail"] = json.loads(raw_detail)
    except json.JSONDecodeError:
        d["detail"] = {}
    return d


def serialize_article(row: sqlite3.Row) -> dict:
    d = dict(row)
    try:
        d["body_en"] = json.loads(d.pop("body_en_json", "[]") or "[]")
    except json.JSONDecodeError:
        d["body_en"] = []
    try:
        d["body_id"] = json.loads(d.pop("body_id_json", "[]") or "[]")
    except json.JSONDecodeError:
        d["body_id"] = []
    return d


def init_db() -> None:
    """Buat seluruh tabel SQLite, jalankan migrasi kolom baru, dan isi seed default."""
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
                duration_en TEXT NOT NULL DEFAULT '',
                duration_id TEXT NOT NULL DEFAULT '',
                metrics_en TEXT NOT NULL DEFAULT '',
                metrics_id TEXT NOT NULL DEFAULT '',
                stack TEXT NOT NULL DEFAULT '',
                repo_url TEXT NOT NULL DEFAULT '',
                demo_url TEXT NOT NULL DEFAULT '',
                image TEXT NOT NULL DEFAULT '',
                frame_style TEXT NOT NULL DEFAULT 'none',
                desc_en TEXT NOT NULL DEFAULT '',
                desc_id TEXT NOT NULL DEFAULT '',
                outcome_en TEXT NOT NULL DEFAULT '',
                outcome_id TEXT NOT NULL DEFAULT '',
                detail_json TEXT NOT NULL DEFAULT '{}',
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

        from backend.analytics import init_analytics_table
        init_analytics_table(conn)

        # Migrasi aman untuk DB lokal lama
        for col, cdef in [
            ("slug", "TEXT"),
            ("publish_status", "TEXT NOT NULL DEFAULT 'published'"),
            ("duration_en", "TEXT NOT NULL DEFAULT ''"),
            ("duration_id", "TEXT NOT NULL DEFAULT ''"),
            ("metrics_en", "TEXT NOT NULL DEFAULT ''"),
            ("metrics_id", "TEXT NOT NULL DEFAULT ''"),
            ("demo_url", "TEXT NOT NULL DEFAULT ''"),
            ("frame_style", "TEXT NOT NULL DEFAULT 'none'"),
            ("outcome_en", "TEXT NOT NULL DEFAULT ''"),
            ("outcome_id", "TEXT NOT NULL DEFAULT ''"),
            ("detail_json", "TEXT NOT NULL DEFAULT '{}'"),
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

        now_ts = utc_now()

        if conn.execute("SELECT COUNT(*) FROM profile").fetchone()[0] == 0:
            conn.execute(
                "INSERT INTO profile (id, data_json, updated_at) VALUES (1, ?, ?)",
                (json.dumps(DEFAULT_PROFILE, ensure_ascii=False), now_ts),
            )

        if conn.execute("SELECT COUNT(*) FROM works WHERE deleted_at IS NULL").fetchone()[0] == 0:
            for w in DEFAULT_WORKS:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO works (
                        slug, title, status, publish_status, year,
                        duration_en, duration_id, metrics_en, metrics_id,
                        stack, repo_url, demo_url, image, frame_style,
                        desc_en, desc_id, outcome_en, outcome_id, detail_json,
                        created_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        w["slug"],
                        w["title"],
                        w["status"],
                        w["publish_status"],
                        w["year"],
                        w["duration_en"],
                        w["duration_id"],
                        w["metrics_en"],
                        w["metrics_id"],
                        w["stack"],
                        w["repo_url"],
                        w["demo_url"],
                        w["image"],
                        w["frame_style"],
                        w["desc_en"],
                        w["desc_id"],
                        w["outcome_en"],
                        w["outcome_id"],
                        json.dumps(w["detail"], ensure_ascii=False),
                        now_ts,
                        now_ts,
                    ),
                )

        if conn.execute("SELECT COUNT(*) FROM articles WHERE deleted_at IS NULL").fetchone()[0] == 0:
            for a in DEFAULT_ARTICLES:
                conn.execute(
                    """
                    INSERT OR IGNORE INTO articles (
                        slug, title_en, title_id, topic_en, topic_id,
                        excerpt_en, excerpt_id, body_en_json, body_id_json,
                        publish_status, created_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?)
                    """,
                    (
                        a["slug"],
                        a["title_en"],
                        a["title_id"],
                        a["topic_en"],
                        a["topic_id"],
                        a["excerpt_en"],
                        a["excerpt_id"],
                        json.dumps(a["body_en"], ensure_ascii=False),
                        json.dumps(a["body_id"], ensure_ascii=False),
                        now_ts,
                        now_ts,
                    ),
                )

        if conn.execute("SELECT COUNT(*) FROM now_status").fetchone()[0] == 0:
            conn.execute(
                "INSERT INTO now_status (id, body_en, body_id, updated_at) VALUES (1, ?, ?, ?)",
                (DEFAULT_NOW["body_en"], DEFAULT_NOW["body_id"], now_ts),
            )

        if conn.execute("SELECT COUNT(*) FROM changelog").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO changelog (version, summary_en, summary_id, created_at) VALUES (?, ?, ?, ?)",
                [(v, en, id_, now_ts) for (v, en, id_) in DEFAULT_CHANGELOG],
            )

        conn.commit()


def fetch_work_by_slug(slug: str, include_drafts: bool = False) -> dict | None:
    where = "WHERE slug = ? AND deleted_at IS NULL"
    if not include_drafts:
        where += " AND publish_status = 'published'"
    with get_db() as conn:
        row = conn.execute(f"SELECT * FROM works {where} LIMIT 1", (slug,)).fetchone()
    return serialize_work(row) if row else None


def fetch_published_works() -> list[dict]:
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM works WHERE deleted_at IS NULL AND publish_status = 'published' ORDER BY id ASC"
        ).fetchall()
    return [serialize_work(r) for r in rows]


def fetch_published_articles() -> list[dict]:
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM articles WHERE deleted_at IS NULL AND publish_status = 'published' ORDER BY id ASC"
        ).fetchall()
    return [serialize_article(r) for r in rows]
