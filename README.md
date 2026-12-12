# Hafid Fathurrohman — 3D Book Portfolio (WIP)

An interactive personal portfolio designed as a physical 3D book resting on a desk, built with vanilla **HTML, CSS, JavaScript, and GSAP** — no frontend framework or build step required.

<<<<<<< HEAD
- **Live:** [razorcode.xyz](https://razorcode.xyz)
<<<<<<< HEAD
- **Version:** `v1.1.02s`
=======
- **Version:** `v1.1.02 BETA`
>>>>>>> 35be045dc903feb78b756c6665cac97b34ebcd5d
=======
- **Live:** [razorcode.xyz](https://razorx411.vercel.app/)
- **Version:** `v1.1.02s (STABLE)`
>>>>>>> b9830fbd2c8b3f998e112da916d31aa3af241467
- **License:** [MPL-2.0](./LICENSE)

---

## Preview

<p align="center">
  <a href="./assets/vid/test1.mp4">
    <img src="./assets/images/test1.png" alt="3D Book Portfolio Preview" width="100%" />
    <p>Preview based on 1.1.02v BETA</p>
  </a>
</p>

---

## Features

- **3D Interactive Book Spreads** — Double-sided 3D leaves with GSAP page-flip physics, dynamic stack thickness, spine shadows, and real page-turn audio (`assets/audio/page-turn.mp3`).
- **True Book Pagination** — No internal scrollbars; long essays automatically span two facing pages (`pp. 05–06`) with justified typesetting, hyphenation, and drop caps.
- **Persistent Lo-fi Player & Vibing Companion** — Built-in local audio player with GSAP fade-in/fade-out that keeps playing uninterrupted while flipping pages, paired with an interactive bottom-right anime companion that vibes to the beat.
- **Bilingual (`EN` / `ID`) & Theming** — Split translation files (`js/i18n/en.js`, `js/i18n/id.js`) plus synced Light & Dark themes.
- **Desktop-Focused Experience** — Tailored for desktop screens with a clean mobile notice screen on small viewports.
- **Content Studio (CRUD) + Vercel Auth** — Built-in admin panel (`admin.html`) to create, edit, and delete works, 2-page articles, and profile info, protected by a Vercel Serverless HMAC-SHA256 `HttpOnly` cookie auth endpoint (`api/auth.js`).

---

## Controls

| Action | How |
| --- | --- |
| Open / Turn / Close Book | Scroll down / up on the book stage |
| Flip Next / Previous | Click right/left page edges, bottom buttons, or press `←` / `→` |
| Jump to Chapter | Click the top-left chapter tabs or Table of Contents on `p. 01` |
| Music / Language / Theme / Info | Top-right controls bar |
| Vibing Companion | Click the character on the bottom-right footer for interactive reactions |

---

## Feedback & Contact

Found a bug or have a suggestion? Reach out at [hafid16206@gmail.com](mailto:hafid16206@gmail.com) or connect via [GitHub](https://github.com/razorx411).

## License

Licensed under the **Mozilla Public License 2.0 (MPL-2.0)**. See [LICENSE](./LICENSE) for the full text.
