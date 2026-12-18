"""
tests/run_tests.py — Automated test suite for 3D Book Portfolio + Flask backend.
Run with: python tests/run_tests.py
"""

import os
import re
import sqlite3
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

import app as flask_app  # noqa: E402


class TestPortfolioIntegrity(unittest.TestCase):
    def test_js_syntax(self):
        js_files = [
            "js/renderers.js",
            "js/main.js",
            "js/admin.js",
            "js/content-store.js",
        ]
        for rel in js_files:
            res = subprocess.run(["node", "--check", str(ROOT / rel)], capture_output=True, text=True)
            self.assertEqual(res.returncode, 0, f"Syntax error in {rel}: {res.stderr}")

    def test_no_known_typos(self):
        me_html = (ROOT / "me.html").read_text(encoding="utf-8")
        main_js = (ROOT / "js/main.js").read_text(encoding="utf-8")
        self.assertNotIn("%amp;", me_html)
        self.assertNotIn("Postgre,", me_html)
        self.assertNotIn("Coffe ", main_js)
        self.assertTrue((ROOT / "assets/audio/Moavii - Warm Cup of Coffee (freetouse.com).mp3").is_file())

    def test_no_duplicate_ids_and_assets_exist(self):
        html = (ROOT / "me.html").read_text(encoding="utf-8")
        ids = re.findall(r'\bid="([^"]+)"', html)
        dupes = {i for i in ids if ids.count(i) > 1}
        self.assertEqual(dupes, set(), f"Duplicate IDs in me.html: {dupes}")

        srcs = re.findall(r'\bsrc="(assets/[^"]+)"', html)
        for s in srcs:
            self.assertTrue((ROOT / s).is_file(), f"Missing asset referenced in me.html: {s}")

    def test_p0_p1_p2_hooks_present(self):
        js = (ROOT / "js/main.js").read_text(encoding="utf-8")
        css = (ROOT / "css/style.css").read_text(encoding="utf-8")
        for token in [
            "sanitizeArticleHtml",
            "renderStructuredBlocks",
            "bookMotion",
            "queuedSpread",
            "history.pushState",
            "popstate",
            "is-overflowing",
            "aria-current",
            "createFocusTrap",
            "renderMobileReader",
            "visibilitychange",
        ]:
            self.assertIn(token, js, f"Missing expected feature hook in js/main.js: {token}")
        self.assertIn(".book-motion.is-cover", css)
        self.assertIn(".page-scroll.is-overflowing", css)
        self.assertIn(".mobile-reader", css)


class TestFlaskBackend(unittest.TestCase):
    def setUp(self):
        self.client = flask_app.app.test_client()

    def tearDown(self):
        if flask_app.DB_PATH.is_file():
            with sqlite3.connect(flask_app.DB_PATH) as conn:
                conn.execute("DELETE FROM postcards WHERE name = ?", ("__AUTO_TEST__",))
                conn.commit()

    def test_home_and_admin_pages(self):
        self.assertEqual(self.client.get("/").status_code, 200)
        self.assertEqual(self.client.get("/admin").status_code, 200)

    def test_custom_404_route(self):
        res = self.client.get("/jalur-tidak-ada-404")
        self.assertEqual(res.status_code, 404)
        self.assertIn(b"reactions.gif", res.data)

    def test_postcard_validation_and_persistence(self):
        bad = self.client.post("/api/postcard", json={"name": "", "message": ""})
        self.assertEqual(bad.status_code, 400)

        ok = self.client.post(
            "/api/postcard",
            json={"name": "__AUTO_TEST__", "message": "Automated test note"},
        )
        self.assertEqual(ok.status_code, 201)
        self.assertTrue(ok.get_json().get("ok"))

    def test_auth_flow_and_protected_postcards(self):
        self.assertEqual(self.client.get("/api/postcards").status_code, 401)

        bad_login = self.client.post("/api/auth", json={"username": "wrong", "password": "wrong"})
        self.assertEqual(bad_login.status_code, 401)

        login = self.client.post(
            "/api/auth",
            json={"username": flask_app.ADMIN_USERNAME, "password": flask_app.ADMIN_PASSWORD},
        )
        self.assertEqual(login.status_code, 200)
        self.assertTrue(login.get_json().get("authenticated"))

        listed = self.client.get("/api/postcards")
        self.assertEqual(listed.status_code, 200)
        self.assertTrue(listed.get_json().get("ok"))

        logout = self.client.delete("/api/auth")
        self.assertEqual(logout.status_code, 200)
        self.assertEqual(self.client.get("/api/postcards").status_code, 401)

    def test_crud_works_and_structured_articles(self):
        # Unauthenticated write must fail with 401
        self.assertEqual(self.client.post("/api/works", json={"title": "Blocked"}).status_code, 401)
        self.assertEqual(self.client.post("/api/articles", json={"title_en": "Blocked"}).status_code, 401)

        # Login as admin
        login = self.client.post(
            "/api/auth",
            json={"username": flask_app.ADMIN_USERNAME, "password": flask_app.ADMIN_PASSWORD},
        )
        self.assertEqual(login.status_code, 200)

        # Create, read, update, soft-delete a work + verify unique slug, pagination, & URL validation
        bad_url = self.client.post("/api/works", json={"title": "Bad", "repo_url": "javascript:alert(1)"})
        self.assertEqual(bad_url.status_code, 400)

        w_create = self.client.post(
            "/api/works",
            json={"title": "__TEST_WORK__", "slug": "auto-test-work", "year": "2026", "publish_status": "published"},
        )
        self.assertEqual(w_create.status_code, 201)
        wid = w_create.get_json()["id"]

        # Duplicate slug must return 409
        dup = self.client.post("/api/works", json={"title": "Dup", "slug": "auto-test-work"})
        self.assertEqual(dup.status_code, 409)

        # Pagination metadata present
        page_res = self.client.get("/api/works?page=1&limit=5").get_json()
        self.assertIn("total_pages", page_res)
        self.assertEqual(self.client.put(f"/api/works/{wid}", json={"title": "__TEST_WORK_2__"}).status_code, 200)

        # Soft delete hides item from GET
        del_res = self.client.delete(f"/api/works/{wid}")
        self.assertEqual(del_res.status_code, 200)
        self.assertIn("deleted_at", del_res.get_json())
        after_works = self.client.get("/api/works").get_json()["works"]
        self.assertFalse(any(w["id"] == wid for w in after_works))

        # Create, read, soft-delete a structured-block article (draft hidden from public)
        a_create = self.client.post(
            "/api/articles",
            json={
                "title_en": "__TEST_ARTICLE__",
                "title_id": "__ARTIKEL_TES__",
                "slug": "auto-test-article",
                "publish_status": "draft",
                "body_en": [
                    {"type": "heading", "text": "Intro"},
                    {"type": "paragraph", "text": "Clean structured block."},
                ],
                "body_id": [{"type": "paragraph", "text": "Blok terstruktur rapi."}],
            },
        )
        self.assertEqual(a_create.status_code, 201)
        aid = a_create.get_json()["id"]
        pub_list = self.client.get("/api/articles").get_json()["articles"]
        self.assertFalse(any(a["id"] == aid for a in pub_list))
        all_list = self.client.get("/api/articles?all=1").get_json()["articles"]
        found = [a for a in all_list if a["id"] == aid]
        self.assertEqual(len(found), 1)
        self.assertEqual(found[0]["body_en"][0]["type"], "heading")
        self.assertEqual(self.client.delete(f"/api/articles/{aid}").status_code, 200)

        # Cleanup soft-deleted test rows from SQLite
        with sqlite3.connect(flask_app.DB_PATH) as conn:
            conn.execute("DELETE FROM works WHERE id = ?", (wid,))
            conn.execute("DELETE FROM articles WHERE id = ?", (aid,))
            conn.commit()

    def test_live_now_changelog_and_seo_routes(self):
        health = self.client.get("/api/health")
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.get_json()["runtime"], "flask-sqlite")

        boot = self.client.get("/api/bootstrap")
        self.assertEqual(boot.status_code, 200)
        boot_json = boot.get_json()
        self.assertGreaterEqual(len(boot_json["works"]), 3)
        self.assertGreaterEqual(len(boot_json["articles"]), 4)

        self.assertEqual(self.client.get("/api/i18n/en").status_code, 200)
        js_en = self.client.get("/js/i18n/en.js")
        self.assertEqual(js_en.status_code, 200)
        self.assertIn(b"window.TRANSLATIONS.en", js_en.data)
        js_id = self.client.get("/js/i18n/id.js")
        self.assertEqual(js_id.status_code, 200)
        self.assertIn(b"window.TRANSLATIONS.id", js_id.data)

        self.assertEqual(self.client.get("/api/now").status_code, 200)
        cl = self.client.get("/api/changelog")
        self.assertEqual(cl.status_code, 200)
        self.assertGreaterEqual(len(cl.get_json()["changelog"]), 1)

        ssr = self.client.get("/work/aksaraloka")
        self.assertEqual(ssr.status_code, 200)
        self.assertIn(b"AksaraLoka", ssr.data)
        self.assertIn(b'property="og:title"', ssr.data)
        self.assertIn(b"application/ld+json", ssr.data)

        ssr_id = self.client.get("/work/aksaraloka?lang=id")
        self.assertEqual(ssr_id.status_code, 200)
        self.assertIn(b"Keputusan Teknis", ssr_id.data)

        self.assertEqual(self.client.get("/work/slug-tidak-ada").status_code, 404)

        sm = self.client.get("/sitemap.xml")
        self.assertEqual(sm.status_code, 200)
        self.assertIn(b"/work/aksaraloka", sm.data)

        rss = self.client.get("/feed.xml")
        self.assertEqual(rss.status_code, 200)
        self.assertIn(b"<rss version=\"2.0\">", rss.data)
        self.assertIn(b"AksaraLoka", rss.data)

        self.assertEqual(self.client.post("/api/ping", json={"path": "/", "lang": "id"}).status_code, 200)
        self.assertEqual(self.client.get("/api/stats").status_code, 401)
        self.assertEqual(self.client.get("/robots.txt").status_code, 200)


if __name__ == "__main__":
    unittest.main(verbosity=2)
