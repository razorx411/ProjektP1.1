"""
backend/analytics.py — Pencatat statistik kunjungan ringan & privacy-friendly di SQLite.
Tidak menyimpan IP, cookie pihak ketiga, atau data pribadi pengunjung.
"""

from datetime import datetime, timezone
import sqlite3

from backend.db import get_db


def init_analytics_table(conn: sqlite3.Connection) -> None:
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS page_views (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            path TEXT NOT NULL,
            lang TEXT NOT NULL DEFAULT 'en',
            viewed_date TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )
    conn.execute(
        "CREATE INDEX IF NOT EXISTS idx_page_views_date ON page_views (viewed_date)"
    )


def record_pageview(path: str, lang: str = "en") -> None:
    clean_path = str(path or "/")[:120].strip() or "/"
    clean_lang = "id" if str(lang or "").lower() == "id" else "en"
    now = datetime.now(timezone.utc)
    try:
        with get_db() as conn:
            conn.execute(
                "INSERT INTO page_views (path, lang, viewed_date, created_at) VALUES (?, ?, ?, ?)",
                (clean_path, clean_lang, now.strftime("%Y-%m-%d"), now.isoformat()),
            )
            conn.commit()
    except Exception:
        # Analytics tidak boleh mengganggu respons utama halaman
        pass


def get_analytics_summary() -> dict:
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    with get_db() as conn:
        total = conn.execute("SELECT COUNT(*) FROM page_views").fetchone()[0]
        today_hits = conn.execute(
            "SELECT COUNT(*) FROM page_views WHERE viewed_date = ?", (today,)
        ).fetchone()[0]
        top_paths = conn.execute(
            """
            SELECT path, COUNT(*) AS hits
            FROM page_views
            GROUP BY path
            ORDER BY hits DESC
            LIMIT 10
            """
        ).fetchall()
        daily = conn.execute(
            """
            SELECT viewed_date AS date, COUNT(*) AS hits
            FROM page_views
            GROUP BY viewed_date
            ORDER BY viewed_date DESC
            LIMIT 7
            """
        ).fetchall()
        langs = conn.execute(
            "SELECT lang, COUNT(*) AS hits FROM page_views GROUP BY lang ORDER BY hits DESC"
        ).fetchall()
    return {
        "total_views": total,
        "today_views": today_hits,
        "top_paths": [dict(r) for r in top_paths],
        "daily": [dict(r) for r in daily],
        "languages": [dict(r) for r in langs],
    }
