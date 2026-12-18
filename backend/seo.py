"""
backend/seo.py — Generator metadata SEO: Schema.org JSON-LD, dynamic Sitemap XML, dan RSS 2.0 Feed.
"""

from html import escape
import json

from backend.config import APP_VERSION, SITE_URL


def build_person_jsonld(profile: dict | None) -> str:
    p = profile or {}
    payload = {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": p.get("name", "Hafid Fathurrohman"),
        "alternateName": p.get("handle", "@razorx411"),
        "url": SITE_URL,
        "jobTitle": p.get("role_en", "Information Systems Student & Software Builder"),
        "sameAs": [u for u in (p.get("github"), p.get("linkedin")) if u],
    }
    return json.dumps(payload, ensure_ascii=False)


def build_work_jsonld(work: dict, lang: str = "en") -> str:
    desc = work.get(f"desc_{lang}") or work.get("desc_en") or ""
    img = work.get("image") or "assets/images/test1.png"
    og_image = img if img.startswith("http") else f"{SITE_URL}/{img.lstrip('/')}"
    payload = {
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        "name": work.get("title", ""),
        "description": desc,
        "url": f"{SITE_URL}/work/{work.get('slug', '')}",
        "image": og_image,
        "author": {"@type": "Person", "name": "Hafid Fathurrohman", "url": SITE_URL},
        "keywords": work.get("stack", ""),
        "datePublished": work.get("year", "2026"),
    }
    return json.dumps(payload, ensure_ascii=False)


def build_sitemap_xml(works: list[dict]) -> str:
    urls = [
        f"  <url>\n    <loc>{escape(SITE_URL)}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>",
        f"  <url>\n    <loc>{escape(SITE_URL)}/feed.xml</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.5</priority>\n  </url>",
    ]
    for w in works:
        slug = w.get("slug")
        if slug:
            urls.append(
                f"  <url>\n    <loc>{escape(SITE_URL)}/work/{escape(slug)}</loc>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>"
            )
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(urls)
        + "\n</urlset>\n"
    )


def build_rss_xml(articles: list[dict]) -> str:
    items = []
    for a in articles:
        slug = escape(str(a.get("slug") or a.get("id") or ""))
        title = escape(str(a.get("title_en") or ""))
        desc = escape(str(a.get("excerpt_en") or ""))
        topic = escape(str(a.get("topic_en") or "Notes"))
        link = f"{escape(SITE_URL)}/#essay"
        items.append(
            "    <item>\n"
            f"      <title>{title}</title>\n"
            f"      <link>{link}</link>\n"
            f"      <guid isPermaLink=\"false\">{slug}</guid>\n"
            f"      <category>{topic}</category>\n"
            f"      <description>{desc}</description>\n"
            "    </item>"
        )
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0">\n'
        "  <channel>\n"
        "    <title>Hafid Fathurrohman — Field Notes &amp; Essays</title>\n"
        f"    <link>{escape(SITE_URL)}</link>\n"
        f"    <description>Notes on small systems, web apps, Linux, and databases ({escape(APP_VERSION)}).</description>\n"
        "    <language>en</language>\n"
        + "\n".join(items)
        + "\n  </channel>\n"
        "</rss>\n"
    )
