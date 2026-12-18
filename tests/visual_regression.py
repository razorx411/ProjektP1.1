"""
tests/visual_regression.py — Playwright visual regression screenshot suite.

Prasyarat (sekali install):
  pip install playwright
  playwright install chromium

Cara jalanin:
  1. Jalankan server Flask di terminal lain: python app.py
  2. Jalankan: python tests/visual_regression.py

Screenshot disimpan di tests/screenshots/ untuk:
  - 1366x768 & 1920x1080
  - Cover, Open Spread (#works), Back Cover (#back), Dark Mode, dan Project Detail
"""

import os
import sys
from pathlib import Path

BASE_URL = os.environ.get("TEST_BASE_URL", "http://127.0.0.1:5000")
OUT_DIR = Path(__file__).resolve().parent / "screenshots"


def main():
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("Playwright belum terpasang. Install dulu dengan:")
        print("  pip install playwright")
        print("  playwright install chromium")
        sys.exit(1)

    OUT_DIR.mkdir(exist_ok=True)
    errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch()
        for label, vw, vh in [("1366x768", 1366, 768), ("1920x1080", 1920, 1080)]:
            ctx = browser.new_context(viewport={"width": vw, "height": vh})
            page = ctx.new_page()
            page.on("pageerror", lambda err: errors.append(f"[{label}] pageerror: {err}"))

            # Dismiss WIP modal & cookie banner via storage before loading
            page.add_init_script(
                "sessionStorage.setItem('wipDismissed','1'); localStorage.setItem('cookieConsent','accepted');"
            )

            # 1. Cover
            page.goto(f"{BASE_URL}/#cover", wait_until="networkidle")
            page.wait_for_timeout(500)
            page.screenshot(path=str(OUT_DIR / f"cover_{label}.png"))

            # 2. Spread isi (#works)
            page.goto(f"{BASE_URL}/#works", wait_until="networkidle")
            page.wait_for_timeout(600)
            page.screenshot(path=str(OUT_DIR / f"spread_works_{label}.png"))

            # 3. Back cover (#back)
            page.goto(f"{BASE_URL}/#back", wait_until="networkidle")
            page.wait_for_timeout(600)
            page.screenshot(path=str(OUT_DIR / f"back_cover_{label}.png"))

            # 4. Dark mode on open spread
            page.goto(f"{BASE_URL}/#works", wait_until="networkidle")
            page.click("#darkToggle")
            page.wait_for_timeout(400)
            page.screenshot(path=str(OUT_DIR / f"dark_spread_{label}.png"))

            # 5. Project detail page
            page.goto(f"{BASE_URL}/work/aksaraloka", wait_until="networkidle")
            page.wait_for_timeout(300)
            page.screenshot(path=str(OUT_DIR / f"work_detail_{label}.png"))

            ctx.close()
        browser.close()

    if errors:
        print("ERRORS FOUND:")
        for e in errors:
            print(" -", e)
        sys.exit(1)

    print(f"OK! 10 visual regression screenshots saved to: {OUT_DIR}")


if __name__ == "__main__":
    main()
