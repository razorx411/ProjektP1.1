# Hafid Fathurrohman — 3D Book Portfolio (WIP)

An interactive personal portfolio designed as a physical 3D book resting on a desk, built with vanilla **HTML, CSS, JavaScript, and GSAP** — no frontend framework or build step required.

- **Live:** [razorcode.xyz](https://razorcode.xyz)
- **Version:** `v1.1.02s`
- **License:** [MPL-2.0](./LICENSE)

---

## Preview

<p align="center">
<<<<<<< HEAD
  <a href="./assets/vid/test1.mp4">
    <img src="./assets/images/test1.png" alt="3D Book Portfolio Preview" width="100%" />
  </a>
</p>

<p align="center">
  <sub>Click the preview image above (or <a href="./assets/vid/test1.mp4">here</a>) to watch the full video demo (MP4).</sub>
</p>

=======
  <img src="./assets/images/test1.png">
    <a href="./assets/images/test1.png"></a>.
  </img>
</p>
>>>>>>> e10465cc8c519c9e27cd5709166dcbe735de22d2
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
