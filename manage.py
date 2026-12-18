"""
manage.py — CLI manajemen proyek Flask 3D Book Portfolio.

Contoh penggunaan:
  python manage.py doctor          # Cek kesehatan konfigurasi, DB, & file penting
  python manage.py seed            # Inisialisasi / pastikan seed SQLite lengkap
  python manage.py stats           # Ringkasan jumlah proyek, artikel, kartu pos, & kunjungan
  python manage.py list-postcards  # Tampilkan pesan kartu pos terbaru dari SQLite
  python manage.py export-json     # Ekspor seluruh data SQLite ke JSON stdout / file
  python manage.py routes          # Daftar seluruh endpoint Flask aktif
"""

import argparse
import json
import sys
from pathlib import Path

from backend import create_app
from backend.analytics import get_analytics_summary
from backend.config import APP_VERSION, BASE_DIR, DB_PATH, MAIL_APP_PASSWORD, MAIL_USER
from backend.db import fetch_published_works, get_db, init_db, serialize_article


def cmd_doctor(_args) -> int:
    print(f"3D Book Portfolio CLI · {APP_VERSION}")
    print(f"Base dir : {BASE_DIR}")
    print(f"SQLite DB: {DB_PATH} ({'exists' if DB_PATH.is_file() else 'will be created'})")
    print(f"SMTP Mail: {'configured' if (MAIL_USER and MAIL_APP_PASSWORD) else 'disabled (SQLite only)'}")

    required = ["me.html", "admin.html", "404.html", "templates/work_detail.html", "vercel.json"]
    missing = [f for f in required if not (BASE_DIR / f).is_file()]
    if missing:
        print(f"[WARN] Missing files: {', '.join(missing)}")
        return 1
    print("[OK] Semua file inti dan paket backend siap dijalankan.")
    return 0


def cmd_seed(_args) -> int:
    init_db()
    print(f"[OK] Database SQLite berhasil diinisialisasi & diseed di {DB_PATH}")
    return 0


def cmd_stats(_args) -> int:
    init_db()
    with get_db() as conn:
        works_n = conn.execute("SELECT COUNT(*) FROM works WHERE deleted_at IS NULL").fetchone()[0]
        articles_n = conn.execute("SELECT COUNT(*) FROM articles WHERE deleted_at IS NULL").fetchone()[0]
        postcards_n = conn.execute("SELECT COUNT(*) FROM postcards").fetchone()[0]
        cl_n = conn.execute("SELECT COUNT(*) FROM changelog").fetchone()[0]
    analytics = get_analytics_summary()
    print(f"Version    : {APP_VERSION}")
    print(f"Works      : {works_n}")
    print(f"Articles   : {articles_n}")
    print(f"Postcards  : {postcards_n}")
    print(f"Changelog  : {cl_n}")
    print(f"Page views : {analytics['total_views']} total ({analytics['today_views']} today)")
    return 0


def cmd_list_postcards(args) -> int:
    init_db()
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, name, message, created_at FROM postcards ORDER BY id DESC LIMIT ?",
            (args.limit,),
        ).fetchall()
    if not rows:
        print("Belum ada kartu pos masuk.")
        return 0
    for r in rows:
        print(f"#{r['id']} [{r['created_at'][:19]}] {r['name']}: {r['message']}")
    return 0


def cmd_export_json(args) -> int:
    init_db()
    with get_db() as conn:
        prof = conn.execute("SELECT data_json FROM profile WHERE id = 1").fetchone()
        articles = conn.execute(
            "SELECT * FROM articles WHERE deleted_at IS NULL ORDER BY id ASC"
        ).fetchall()
        now_row = conn.execute("SELECT body_en, body_id, updated_at FROM now_status WHERE id = 1").fetchone()
        cl_rows = conn.execute(
            "SELECT id, version, summary_en, summary_id, created_at FROM changelog ORDER BY id DESC"
        ).fetchall()
    bundle = {
        "version": APP_VERSION,
        "profile": json.loads(prof["data_json"]) if prof else None,
        "works": fetch_published_works(),
        "articles": [serialize_article(r) for r in articles],
        "now": dict(now_row) if now_row else None,
        "changelog": [dict(r) for r in cl_rows],
    }
    text = json.dumps(bundle, ensure_ascii=False, indent=2)
    if args.output:
        Path(args.output).write_text(text, encoding="utf-8")
        print(f"[OK] Diekspor ke {args.output}")
    else:
        print(text)
    return 0


def cmd_routes(_args) -> int:
    flask_app = create_app()
    for rule in sorted(flask_app.url_map.iter_rules(), key=lambda r: r.rule):
        methods = ",".join(sorted(m for m in rule.methods if m not in {"HEAD", "OPTIONS"}))
        print(f"{methods:18s} {rule.rule}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="CLI manajemen 3D Book Portfolio (Flask)")
    sub = parser.add_subparsers(dest="command", required=True)

    p_doc = sub.add_parser("doctor", help="Cek kesehatan environment & file inti")
    p_doc.set_defaults(func=cmd_doctor)

    p_seed = sub.add_parser("seed", help="Inisialisasi & seed SQLite")
    p_seed.set_defaults(func=cmd_seed)

    p_stats = sub.add_parser("stats", help="Lihat statistik konten & kunjungan")
    p_stats.set_defaults(func=cmd_stats)

    p_pc = sub.add_parser("list-postcards", help="Tampilkan kartu pos masuk")
    p_pc.add_argument("--limit", type=int, default=20, help="Jumlah maksimal baris")
    p_pc.set_defaults(func=cmd_list_postcards)

    p_exp = sub.add_parser("export-json", help="Ekspor konten SQLite ke JSON")
    p_exp.add_argument("-o", "--output", default="", help="Path file output JSON")
    p_exp.set_defaults(func=cmd_export_json)

    p_rt = sub.add_parser("routes", help="Daftar semua route Flask")
    p_rt.set_defaults(func=cmd_routes)

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    return int(args.func(args))


if __name__ == "__main__":
    sys.exit(main())
