# Hafid Fathurrohman — 3D Book Portfolio

> A portfolio that behaves like a book: open the cover, turn the pages, and explore the work behind the interface.

An interactive personal portfolio built around a physical 3D book metaphor. The reading experience is written in vanilla HTML, CSS, and JavaScript, while a small Flask + SQLite backend powers structured content, admin CRUD, postcards, and dynamic metadata.

**Live:** [razorcode.xyz](https://razorx411.vercel.app/) · **Version:** `v1.1.03` · **License:** [MPL-2.0](./LICENSE)

## Preview

<p align="center">
  <a href="./assets/vid/test1.mp4">
    <img src="./assets/images/test1.png" alt="Interactive 3D book portfolio preview" width="100%" />
  </a>
</p>

## What makes it different

- A 3D book interface with physical page-turn transitions.
- Cover-only floating motion so reading pages stay calm and stable.
- Structured case studies with `Live`, `Prototype`, and `Archived` statuses.
- English / Indonesian content, light / dark themes, and reduced-motion support.
- Mobile reading fallback instead of a desktop-only dead end.
- Admin-protected Flask CRUD for profile, works, and structured articles.
- Optional lo-fi audio, bookmark physics, postcard messages, and a small Now & Changelog section.

## Controls

| Action | How |
| --- | --- |
| Open / turn / close | Scroll over the book or use the page edges |
| Previous / next | Bottom controls, page edges, `←` / `→`, or `↑` / `↓` |
| Jump to a chapter | Top navigation or the table of contents |
| Change language / theme | Controls in the top-right corner |
| Read on mobile | Use the automatic mobile reader fallback |

## Tech stack

**Frontend:** HTML, CSS, vanilla JavaScript, GSAP, Matter.js<br>
**Backend:** Python, Flask, SQLite<br>
**Deployment:** Vercel-compatible Flask entrypoint<br>
**Testing:** Python `unittest`, JavaScript syntax checks, integrity checks, visual regression helpers

## Project structure

```text
.
├── me.html                 # Main book reader
├── admin.html              # Admin interface
├── app.py                  # Flask entrypoint
├── backend/                # Database, routes, validation, seed, SEO
├── css/style.css           # Book, desk, reader, and responsive styles
├── js/main.js              # Book engine, navigation, i18n, and interactions
├── js/content-store.js     # Frontend content fallback and local data
├── assets/                 # Images, icons, video, and audio
└── tests/                  # Automated and visual regression checks
```

## Run locally

Requires Python 3.11+.

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Open [http://127.0.0.1:5000](http://127.0.0.1:5000). For a static frontend preview, open `me.html` directly, but API-backed features require Flask.

## Test

Run the full integrity and backend suite:

```powershell
python tests/run_tests.py
```

The suite covers JavaScript syntax, assets, duplicate IDs, known typos, API authentication, postcard validation, and CRUD for works and structured articles.

## Content model

Articles are stored as safe structured blocks instead of unrestricted HTML:

```json
[
  { "type": "heading", "text": "What changed" },
  { "type": "paragraph", "text": "A short field note..." },
  { "type": "quote", "text": "Build small, learn loudly." },
  { "type": "code", "text": "python app.py" }
]
```

Write operations are protected by admin authentication and validated before persistence.

## Roadmap

- [x] 3D book reader and stable page transitions
- [x] Structured case studies and Flask CRUD
- [x] Mobile reader fallback
- [x] EN / ID, light / dark, and reduced-motion support
- [x] Automated integrity and API tests
- [ ] Add richer project detail pages
- [ ] Add screenshot-based visual regression to CI
- [ ] Add draft / published workflow for admin content

## Contact

Found a bug or have an idea? Open an issue or reach out via [GitHub](https://github.com/razorx411) or [email](mailto:hafid16206@gmail.com).

## License

Licensed under the [Mozilla Public License 2.0](./LICENSE).
