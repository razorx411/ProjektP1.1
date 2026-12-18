"""
app.py — Entrypoint utama Backend Flask untuk 3D Book Portfolio (v1.1.03).

Arsitektur modular berada di paket `backend/`:
  - backend/config.py       : Konfigurasi, loader .env, & deteksi Vercel
  - backend/db.py           : Skema SQLite, migrasi kolom aman, & seeding otomatis
  - backend/seed.py         : Data default profil, studi kasus, Now, & Changelog
  - backend/validators.py   : Validasi URL/gambar, slugify, & sanitasi blok
  - backend/mailer.py       : Notifikasi email Gmail SMTP (opsional)
  - backend/routes_api.py   : REST API CRUD, Auth, Postcards, & Bootstrap
  - backend/routes_pages.py : Halaman utama, Jinja2 SSR Case Study, & Dynamic Sitemap
"""

from backend import create_app
from backend.config import ADMIN_PASSWORD, ADMIN_USERNAME, DB_PATH

app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
