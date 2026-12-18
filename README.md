<div align="center">

# 📖 Hafid Fathurrohman — 3D Book Portfolio

**A personal portfolio built like a physical hardcover book resting on a desk.**  
*Open the cover, flip through real case studies, read 2-page field notes, and leave a postcard.*

[![Live Site](https://img.shields.io/badge/Live-razorcode.xyz-4285F4?style=flat-square&logo=vercel&logoColor=white)](https://razorx411.vercel.app/)
[![Version](https://img.shields.io/badge/Version-v1.1.03-10B981?style=flat-square)](https://github.com/razorx411/portfolio-me/releases)
[![Python](https://img.shields.io/badge/Backend-Python_%2B_Flask-3776AB?style=flat-square&logo=python&logoColor=white)](#architecture)
[![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)](#architecture)
[![License](https://img.shields.io/badge/License-MPL--2.0-F59E0B?style=flat-square)](./LICENSE)

[Explore Live ↗](https://razorx411.vercel.app/) · [Case Study Example](https://razorx411.vercel.app/work/aksaraloka) · [RSS Feed](https://razorx411.vercel.app/feed.xml) · [Report Issue](mailto:hafid16206@gmail.com)

</div>

---

## ✨ Preview

<p align="center">
  <a href="./assets/vid/test1.mp4" title="Watch interactive demo video">
    <img src="./assets/images/test1.png" alt="Interactive 3D Book Portfolio Preview" width="100%" />
  </a>
  <br />
  <sub><em>Click the preview above to watch the walkthrough video · Desktop 3D Book + Mobile Card Reader</em></sub>
</p>

---

## 🎯 Highlights

| Pillar | What It Does |
| :--- | :--- |
| **📖 Tactile 3D Book** | Physical page-turn transitions with GSAP, cover-only gentle float so reading pages stay calm, interactive silk bookmark ribbon (Matter.js), and soft page-turn audio. |
| **🧪 Real Case Studies (SSR)** | Dedicated `/work/<slug>` pages server-rendered via **Flask + Jinja2** with metrics, Problem → Decisions → Results, dynamic Open Graph tags, and Schema.org JSON-LD. |
| **🐍 Modular Python Backend** | Clean `backend/` package powering SQLite CRUD (pagination, unique slugs, draft/published, soft delete), live Now & Changelog, privacy-friendly analytics, and Gmail SMTP postcards. |
| **🌐 Bilingual & Accessible** | Instant **EN / ID** toggle served from `backend/i18n.py`, Light / Dark desk themes, keyboard navigation, focus-trapped modals, reduced-motion support, and a clean mobile reader fallback. |
| **🎵 Quiet Desk Atmosphere** | Optional built-in Lo-fi player with a minimal Dynamic Island indicator in the footer and a 2px reading progress bar. |

---

## 🧭 Controls

| Action | Shortcut / Gesture |
| :--- | :--- |
| **Open / Flip / Close Book** | Scroll up/down over the book or click page edges |
| **Previous / Next Spread** | `←` / `→` or `↑` / `↓` arrow keys, or bottom bar |
| **Jump to Chapter** | Top navigation tabs or Table of Contents on `p. 01` |
| **Toggle Language / Theme / Lo-fi** | Top-right desk toolbar |
| **Mobile Screens (`≤ 860px`)** | Automatically switches to the clean card-based reader |

---

## 🏗️ Architecture

```mermaid
flowchart LR
  U["Browser<br/>3D Book (HTML/CSS/JS + GSAP + Matter.js)"] -->|"/api/bootstrap & /js/i18n/*.js"| F["Flask App (app.py)<br/>backend/ Blueprints"]
  U -->|"/work/&lt;slug&gt; (SSR + JSON-LD)"| F
  U -->|"POST /api/postcard"| F
  F --> DB[("SQLite<br/>works · articles · now<br/>changelog · postcards · views")]
  F -.->|"Optional SMTP"| M["Gmail Notification"]
  CLI["manage.py CLI<br/>doctor · stats · export-json"] --> DB
```

<details>
<summary><strong>📂 Project Structure</strong></summary>

```text
.
├── app.py                      # Flask WSGI entrypoint
├── manage.py                   # Project management CLI (doctor, stats, seed, export)
├── api/index.py                # Vercel serverless entrypoint
├── backend/
│   ├── __init__.py             # Flask application factory
│   ├── config.py               # .env loader, Vercel detection & app constants
│   ├── db.py                   # SQLite schema, safe migrations & auto-seeding
│   ├── seed.py                 # Profile, works (with metrics/case studies), Now & Changelog
│   ├── articles_seed.py        # Bilingual structured-block field notes
│   ├── i18n.py                 # Single source of truth EN/ID translations
│   ├── routes_api.py           # REST API (CRUD, auth, postcards, bootstrap, stats)
│   ├── routes_pages.py         # Page routes, Jinja2 SSR, dynamic sitemap & RSS feed
│   ├── seo.py                  # Schema.org JSON-LD, sitemap.xml & feed.xml builders
│   ├── analytics.py            # Privacy-friendly pageview counter (SQLite)
│   ├── validators.py           # URL/image validation, slugify & block sanitization
│   └── mailer.py               # Optional Gmail SMTP postcard delivery
├── templates/
│   └── work_detail.html        # Jinja2 SSR Case Study template
├── me.html / admin.html        # Main 3D book & admin console
├── css/ & js/                  # Book engine, modular renderers & styles
└── tests/                      # Automated unittest suite + Playwright visual regression
```

</details>

<details>
<summary><strong>🔌 REST API & Feeds</strong></summary>

| Method & Endpoint | Access | Description |
| :--- | :---: | :--- |
| `GET /api/bootstrap` | Public | Returns profile, published works, articles, Now, and Changelog in one call |
| `GET /api/works` / `GET /api/works/<slug>` | Public | Paginated works list (`?page=&limit=`) & single case study |
| `POST / PUT / DELETE /api/works` | Admin | Create, update, or soft-delete works with URL & unique-slug validation |
| `GET / POST / PUT / DELETE /api/articles` | Mixed | Structured-block articles (`draft`/`published`, soft delete) |
| `GET / PUT /api/now` & `/api/changelog` | Mixed | Live Now status & version changelog displayed on `p. 03` |
| `POST /api/postcard` & `GET /api/postcards` | Mixed | Submit postcard note (SQLite + optional SMTP) & admin inbox |
| `GET /api/stats` & `POST /api/ping` | Mixed | Privacy-friendly hit summary (no cookies/IP tracking) |
| `GET /sitemap.xml` & `GET /feed.xml` | Public | Dynamic XML sitemap and RSS 2.0 feed for essays |

</details>

---

## 🚀 Run Locally

Requires **Python 3.11+**.

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Open **[http://127.0.0.1:5000](http://127.0.0.1:5000)** (or `/admin` for the content dashboard).

### 🛠️ Management CLI & Tests

```powershell
# Check environment, DB, and required files
python manage.py doctor

# View content counts & privacy-friendly pageview stats
python manage.py stats

# Run automated integrity & Flask API test suite (10 tests)
python tests/run_tests.py

# Optional: Playwright visual regression screenshots (1366x768 & 1920x1080)
python tests/visual_regression.py
```

---

## 🗺️ Roadmap

- [x] Interactive 3D hardcover book with stable reading pages
- [x] Bilingual EN / ID & Light / Dark desk themes
- [x] Mobile card-reader fallback
- [x] Modular Flask + SQLite backend with pagination, unique slugs & soft delete
- [x] Server-rendered Case Study pages (`/work/<slug>`) with JSON-LD & Open Graph
- [x] Live Now & Changelog API + Dynamic `/sitemap.xml` & `/feed.xml`
- [x] Automated backend & integrity test suite (`tests/run_tests.py`)
- [ ] Wire full Admin UI directly to live Flask CRUD, Now/Changelog & Postcard inbox
- [ ] Run Playwright visual regression automatically in GitHub Actions CI

---

<div align="center">

Built by **[Hafid Fathurrohman](https://github.com/razorx411)** in Surabaya, Indonesia.  
Licensed under the **[Mozilla Public License 2.0](./LICENSE)** · Say hi at [hafid16206@gmail.com](mailto:hafid16206@gmail.com)

</div>
