"""
backend/seed.py — Data seed terstruktur (bilingual EN/ID) untuk SQLite & SSR Jinja2.
"""

from backend.config import APP_VERSION

DEFAULT_PROFILE = {
    "name": "Hafid Fathurrohman",
    "handle": "@razorx411",
    "role_en": "Information Systems · UPN Veteran Jatim",
    "role_id": "Sistem Informasi · UPN Veteran Jatim",
    "bio_en": (
        "Undergraduate student at UPN Veteran Jawa Timur. I like poking around "
        "web apps, small games, Linux servers, and databases to see how pieces fit together."
    ),
    "bio_id": (
        "Mahasiswa Sistem Informasi di UPN Veteran Jawa Timur. Suka ngulik web, "
        "game kecil, server Linux, dan database buat lihat gimana semuanya nyambung."
    ),
    "location": "Surabaya, East Java",
    "open_en": "Internships & Collabs",
    "open_id": "Magang & Kolaborasi",
    "email": "hafid16206@gmail.com",
    "github": "https://github.com/razorx411",
    "linkedin": "https://www.linkedin.com/in/hafid-fathurrohman-99455b325",
    "kofi": "https://ko-fi.com/hafidfathurrohman",
}

DEFAULT_WORKS = [
    {
        "slug": "aksaraloka",
        "title": "AksaraLoka",
        "status": "Live",
        "publish_status": "published",
        "year": "2026",
        "duration_en": "3 weeks · Solo",
        "duration_id": "3 minggu · Mandiri",
        "metrics_en": "3 core modules · 12 student testers · <120ms transliteration",
        "metrics_id": "3 modul inti · 12 penguji mahasiswa · transliterasi <120ms",
        "stack": "HTML · CSS · JavaScript · PHP · MySQL",
        "repo_url": "https://github.com/razorx411/AksaraLoka",
        "demo_url": "https://razorcode.xyz",
        "image": "assets/images/loka-logo.png",
        "frame_style": "loka",
        "desc_en": (
            "Regional script learners only had blurry PDF scans. I built the syllable-tokenizing "
            "converter, MySQL schema, and practice loop from scratch—cutting half the initial scope so it shipped."
        ),
        "desc_id": (
            "Pembelajar aksara daerah dulu cuma punya PDF scan buram. Aku merancang konverter suku kata, "
            "skema MySQL, dan alur latihannya dari nol—memangkas separuh fitur awal biar benar-benar rilis."
        ),
        "outcome_en": "3 wks · 12 testers · <120ms conversion · cut 50% scope to ship clean.",
        "outcome_id": "3 mgg · 12 penguji · konversi <120ms · pangkas 50% scope agar rilis rapi.",
        "detail": {
            "problem_en": (
                "Students trying to read Javanese and Indonesian regional scripts relied on static, "
                "low-resolution PDF tables with no interactive feedback for sandhangan or consonant clusters."
            ),
            "problem_id": (
                "Pelajar yang ingin membaca aksara Jawa dan daerah hanya bergantung pada tabel PDF buram "
                "tanpa umpan balik interaktif untuk sandhangan dan pasangan."
            ),
            "role_en": "Sole designer and developer: schema modeling, syllable tokenizer engine, vanilla PHP backend, and reading UI.",
            "role_id": "Desainer & pengembang tunggal: perancangan skema MySQL, mesin tokenisasi suku kata, backend PHP murni, dan UI baca.",
            "process_en": (
                "Drafted an overly big platform first (accounts, forums, quiz engine), realized nothing worked "
                "after 2 weeks, stripped it down to one focused loop: pick script → inspect glyphs → practice syllables."
            ),
            "process_id": (
                "Awalnya terlalu melebar (akun, forum, mesin kuis), lalu setelah 2 minggu dipangkas ke satu alur inti: "
                "pilih aksara → pahami huruf → latihan suku kata."
            ),
            "decisions_en": (
                "Replaced a brittle monolithic regex with sequential syllable-tokenizing passes; kept stack "
                "dependency-free (vanilla PHP + MySQL) for cheap, zero-friction hosting."
            ),
            "decisions_id": (
                "Mengganti satu regex raksasa yang rapuh dengan beberapa tahap tokenisasi suku kata; menjaga stack "
                "tanpa framework berat agar hemat & gampang di-deploy."
            ),
            "result_en": (
                "Shipped in 3 weeks, tested by 12 classmates with zero setup friction, sub-120ms conversion response, "
                "and 50% smaller SQL schema than draft v0."
            ),
            "result_id": (
                "Rilis dalam 3 minggu, diuji 12 teman kampus tanpa hambatan, respons konversi <120ms, "
                "dan skema SQL 50% lebih ringkas dari draf awal."
            ),
            "lessons_en": "Validate the core reading loop with two real users before designing feature number three.",
            "lessons_id": "Validasi alur inti ke dua pengguna nyata dulu sebelum merancang fitur ketiga.",
        },
    },
    {
        "slug": "chikaai",
        "title": "ChikaAI",
        "status": "Prototype",
        "publish_status": "published",
        "year": "2024–",
        "duration_en": "Ongoing · 2-weekend v0",
        "duration_id": "Berjalan · v0 2 akhir pekan",
        "metrics_en": "4 prompt pipelines · ~40% faster local eval · JSON log diffs",
        "metrics_id": "4 alur prompt · evaluasi lokal ~40% lebih cepat · diff log JSON",
        "stack": "Python · Prompt Pipelines · CLI",
        "repo_url": "https://github.com/razorx411",
        "demo_url": "",
        "image": "",
        "frame_style": "none",
        "desc_en": (
            "Needed a repeatable way to test prompt chains locally instead of copy-pasting into web chats. "
            "I wrote a small Python runner that logs inputs, latency, and structured outputs."
        ),
        "desc_id": (
            "Butuh cara rapi buat menguji alur prompt secara lokal tanpa copy-paste manual. "
            "Aku bikin runner Python kecil yang mencatat input, latensi, dan output terstruktur."
        ),
        "outcome_en": "4 pipelines · ~40% faster prompt iteration via versioned JSON configs.",
        "outcome_id": "4 pipeline · iterasi prompt ~40% lebih cepat lewat config JSON berversi.",
        "detail": {
            "problem_en": (
                "Testing multi-step prompt workflows manually in browser chat UIs made it impossible to compare "
                "regressions, latency, or formatting consistency across iterations."
            ),
            "problem_id": (
                "Menguji alur prompt bertahap secara manual di chat browser membuat perbandingan regresi, "
                "latensi, dan konsistensi format sulit dilacak."
            ),
            "role_en": "Creator: Python CLI runner, config schema, structured output logger, and local benchmark scripts.",
            "role_id": "Pembuat: runner CLI Python, skema config, logger output terstruktur, dan skrip benchmark lokal.",
            "process_en": (
                "Started as a single script for personal study notes, then modularized into reusable prompt "
                "templates with automated JSONL run logs."
            ),
            "process_id": (
                "Dimulai dari satu skrip kecil untuk catatan kuliah, lalu dipecah menjadi template prompt modular "
                "dengan log otomatis JSONL."
            ),
            "decisions_en": (
                "Stored prompts as plain versioned JSON/YAML files outside Python code so prompt experiments "
                "never pollute application logic."
            ),
            "decisions_id": (
                "Menyimpan prompt sebagai file config terpisah dari kode Python agar eksperimen prompt "
                "tidak mengotori logika utama."
            ),
            "result_en": "Cut manual prompt comparison time by ~40% across 4 reusable local pipelines with reproducible latency logs.",
            "result_id": "Memangkas waktu perbandingan prompt ~40% di 4 pipeline lokal dengan catatan latensi yang bisa diulang.",
            "lessons_en": "Treat prompts like code—version them, log outputs, and measure before tweaking.",
            "lessons_id": "Perlakukan prompt seperti kode—beri versi, catat hasil, dan ukur dulu sebelum diubah.",
        },
    },
    {
        "slug": "notebeans",
        "title": "NoteBeans",
        "status": "Archived",
        "publish_status": "published",
        "year": "2024",
        "duration_en": "2 weeks · Coursework",
        "duration_id": "2 minggu · Tugas PBO",
        "metrics_en": "<0.8s cold start · 100% offline · 6 keyboard shortcuts",
        "metrics_id": "Start <0.8 dtk · 100% offline · 6 pintasan keyboard",
        "stack": "Java · JavaFX · OOP",
        "repo_url": "https://github.com/razorx411/NoteBeans",
        "demo_url": "",
        "image": "assets/images/notebeans-logo.jpg",
        "frame_style": "notebeans",
        "desc_en": (
            "Built for a university OOP course to replace heavy browser task managers during offline study. "
            "I designed the MVC separation, keyboard-first task entry, and local persistence."
        ),
        "desc_id": (
            "Dibuat untuk tugas PBO sebagai pengganti task manager browser yang berat saat belajar offline. "
            "Aku merancang pemisahan MVC, input cepat via keyboard, dan penyimpanan lokal."
        ),
        "outcome_en": "2 wks · <0.8s startup · 100% offline · zero UI rewrites when adding filters.",
        "outcome_id": "2 mgg · buka <0.8 dtk · 100% offline · tambah filter tanpa rombak UI.",
        "detail": {
            "problem_en": "Browser-based to-do apps consumed too much RAM during offline exam prep and required slow mouse clicks for simple task entry.",
            "problem_id": "Aplikasi to-do berbasis browser boros RAM saat belajar offline dan lambat karena terlalu banyak klik mouse.",
            "role_en": "Developer: Java OOP domain models, JavaFX views, keyboard shortcut bindings, and local file storage.",
            "role_id": "Pengembang: model OOP Java, tampilan JavaFX, pintasan keyboard, dan penyimpanan file lokal.",
            "process_en": "Designed clean domain classes first (Task, Board, Filter), then attached a minimal JavaFX layer without coupling persistence to UI controllers.",
            "process_id": "Merancang kelas domain dulu (Task, Board, Filter), baru memasang lapisan JavaFX tanpa mencampur kode simpan file ke controller UI.",
            "decisions_en": "Used plain local serialization instead of an embedded database to keep cold startup under 0.8 seconds.",
            "decisions_id": "Memakai penyimpanan file lokal ringan alih-alih database berat agar waktu buka tetap di bawah 0,8 detik.",
            "result_en": "Delivered in 2 weeks, starts in <0.8s offline, supports 6 keyboard shortcuts, and passed OOP architecture review cleanly.",
            "result_id": "Selesai 2 minggu, terbuka <0,8 detik secara offline, mendukung 6 pintasan keyboard, dan lolos evaluasi arsitektur PBO.",
            "lessons_en": "Strict MVC separation pays off immediately the moment you add sorting or filtering.",
            "lessons_id": "Pemisahan MVC yang disiplin langsung terasa manfaatnya begitu ingin menambah fitur filter.",
        },
    },
]

DEFAULT_NOW = {
    "body_en": (
        "Currently building Flask & PostgreSQL backends, refining AksaraLoka's script rules, "
        "and open to backend or full-stack internships."
    ),
    "body_id": (
        "Saat ini sedang mendalami backend Flask & PostgreSQL, merapikan aturan aksara di AksaraLoka, "
        "dan terbuka untuk magang backend / full-stack."
    ),
}

DEFAULT_CHANGELOG = [
    (
        APP_VERSION,
        "Modular Flask package, Jinja2 SSR case studies & live SQLite API",
        "Paket Flask modular, studi kasus Jinja2 SSR & API SQLite live",
    ),
    (
        "v1.1",
        "Rebuilt portfolio as a 3D desk book with 2-page notes",
        "Rombak portfolio jadi buku 3D dengan esai 2 halaman",
    ),
    (
        "v1.0",
        "First static personal site on razorcode.xyz",
        "Versi situs statis pertama di razorcode.xyz",
    ),
]
