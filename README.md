# Hafid Fathurrohman — 3D Book Portfolio

An interactive personal portfolio designed as a physical 3D book resting on a desk, built with vanilla **HTML, CSS, JavaScript, and GSAP** — no frontend framework or build step required.

- **Live:** [razorcode.xyz](https://razorcode.xyz)
- **Version:** `v1.1`
- **License:** [MPL-2.0](./LICENSE)

---

## Features

- **3D Interactive Book Spreads** — Double-sided 3D leaves with GSAP page-flip physics, dynamic stack thickness, spine shadows, and real page-turn audio (`assets/audio/page-turn.mp3`).
- **True Book Pagination** — No internal scrollbars; long essays automatically span two facing pages (`pp. 05–06`) with justified typesetting, hyphenation, and drop caps.
- **Persistent Lo-fi Player** — Built-in local audio player with GSAP fade-in/fade-out that keeps playing uninterrupted while flipping pages.
- **Bilingual (`EN` / `ID`) & Theming** — Split translation files (`js/i18n/en.js`, `js/i18n/id.js`) plus synced Light & Dark themes.
- **Content Studio (CRUD) + Vercel Auth** — Built-in admin panel (`admin.html`) to create, edit, and delete works, 2-page articles, and profile info, protected by a Vercel Serverless HMAC-SHA256 `HttpOnly` cookie auth endpoint (`api/auth.js`).

---

## Controls

| Action | How |
| --- | --- |
| Open / Turn / Close Book | Scroll down / up on the book stage |
| Flip Next / Previous | Click right/left page edges, bottom buttons, or press `←` / `→` |
| Jump to Chapter | Click the top-left chapter tabs or Table of Contents on `p. 01` |
| Mobile Navigation | Swipe left / right across the book |
| Music / Language / Theme / Info | Top-right controls bar |

---

## Project Structure

```text
.
├── me.html                  # Main 3D book portfolio (served at / via vercel.json)
├── admin.html               # Protected CRUD Content Studio
├── work.html                # Redirects to me.html#works
├── article.html             # Redirects to me.html#notes
├── vercel.json              # Root rewrite (/ -> /me.html)
├── LICENSE                  # Mozilla Public License 2.0
├── api/
│   └── auth.js              # Vercel Serverless auth (HttpOnly HMAC session cookie)
├── css/
│   ├── style.css            # 3D book, desk, modals, and typography styles
│   └── admin.css            # Content Studio & login gate styles
├── js/
│   ├── main.js              # 3D book engine, GSAP interactions, SFX, and Lo-fi player
│   ├── content-store.js     # Portfolio data store (localStorage + static default)
│   ├── admin.js             # CRUD controller & auth client
│   ├── i18n/
│   │   ├── en.js            # English UI strings
│   │   └── id.js            # Indonesian UI strings
│   └── vendor/
│       └── gsap.min.js      # Bundled GSAP library
└── assets/
    ├── audio/               # Page-turn SFX and Lo-fi background track
    ├── icons/               # Favicon and UI icons
    └── images/              # Profile avatar, project logos, and artwork
```

---

## Running Locally

No build step is needed. Open `me.html` with any local static server (such as VS Code **Live Server**, `npx serve .`, or `vercel dev`):

```bash
npx serve .
```

When running locally without Vercel serverless functions, `admin.html` uses a local preview login (`hafid` / `hafid123`).

---

## Deploying to Vercel

1. Push this repository to GitHub and import it into **Vercel** (Framework Preset: **Other**, no build command).
2. Add the following Environment Variables in **Project Settings → Environment Variables**:
   - `ADMIN_USERNAME` — your admin username (defaults to `hafid`)
   - `ADMIN_PASSWORD` — a strong password for `/admin.html`
   - `AUTH_SECRET` — a long random secret string (32+ characters) for signing session cookies
3. Redeploy so `/api/auth` picks up the environment variables.

To publish content edited in `admin.html` permanently to your live site, click **Export JS** in Content Studio, replace `js/content-store.js`, and push to GitHub.

---

## Feedback & Contact

Found a bug or have a suggestion? Reach out at [hafid16206@gmail.com](mailto:hafid16206@gmail.com) or connect via [GitHub](https://github.com/razorx411).

## License

Licensed under the **Mozilla Public License 2.0 (MPL-2.0)**. See [LICENSE](./LICENSE) for the full text.
