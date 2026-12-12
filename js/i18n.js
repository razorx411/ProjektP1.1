/* i18n.js — EN / ID translations for 3D Book Portfolio */

window.TRANSLATIONS = {
  en: {
    tab_cover:   "Cover",
    tab_works:   "About & Works",
    tab_notes:   "Stack & Notes",
    tab_essay:   "Essay",
    tab_support: "Support",

    counter_0: "Cover",
    nav_prev:  "← Prev",
    nav_next:  "Next →",

    theme_dark:  "Dark",
    theme_light: "Light",

    cover_edition:  "Vol. I · Personal Edition",
    cover_subtitle: "Selected works, notes, and late-night experiments.",
    cover_open:     "Open Book →",
    cover_hint:     "Click cover to open",

    sidebar_about:    "About",
    profile_role:     "Information Systems · UPN Veteran Jatim",
    about_bio_short:  "Undergraduate student at UPN Veteran Jawa Timur. I like poking around web apps, small games, Linux servers, and databases to see how pieces fit together.",
    meta_loc:         "Based in",
    meta_open:        "Open to",
    meta_open_v:      "Internships & Collabs",
    stat_works:       "Works",
    stat_articles:    "Notes",

    toc_heading: "Contents",
    toc_1:       "I. Selected Works",
    toc_2:       "II. NoteBeans & Notes",
    toc_3:       "III. AksaraLoka Essay & Matcha",

    folio_left_hint: "← Cover",
    folio_next_hint: "Turn page →",
    folio_prev_hint: "← Prev",

    heading_featured:   "Selected Works",
    heading_more_works: "More Works & Stack",
    stack_heading:      "Tools & Curiosity",
    heading_articles:   "Articles & Notes",
    colophon_heading:   "Colophon",
    colophon_title:     "Thanks for reading.",
    colophon_body:      "This portfolio is built as a lightweight interactive 3D book using plain HTML, CSS, GSAP, and Web Audio—no heavy frameworks or page reloads.",
    info_version_label: "Version",
    info_updated_label: "Last Update",
    info_updated_val:   "12 Dec 2026",
    info_modal_title:   "About This Book",
    info_modal_ver:     "Version 1.1 · Last Update: 12 Dec 2026",
    info_features_title:"Features",
    info_f1:            "Interactive 3D double-sided book with GSAP page flips & real page-turn SFX.",
    info_f2:            "Persistent YouTube Lo-fi music player (never resets between pages).",
    info_f3:            "Bilingual EN / ID switch, Dark / Light theme, and 2-page justified essays.",
    info_howto_title:   "How to Use",
    info_h1:            "Scroll down / up to open the book, flip pages, and close back to cover.",
    info_h2:            "Click page edges, top chapter tabs, or use ← / → arrow keys (swipe on mobile).",
    info_h3:            "Click any article on page 04 to read it across pages 05–06.",
    btn_close_book:     "Close Book ↺",

    proj_ongoing:  "In Progress",
    proj_finished: "Finished",
    p_view:        "View Repo →",
    p_github:      "GitHub →",

    akslok_desc:    "A web project for reading and practicing Indonesian regional scripts. Built with vanilla PHP, MySQL, and JavaScript so it stays fast and easy to host anywhere.",
    chika_desc:     "Personal sandbox in Python for testing chat interfaces, prompt pipelines, and hooking language models into small everyday tools.",
    notebeans_desc: "A lightweight desktop to-do app written in Java and JavaFX. Built as an OOP assignment and kept around because it starts fast and stays out of the way.",

    blog_sub:    "Notes on building things, learning in public, and mistakes worth remembering.",
    tag_dev:     "Dev · 6 min",
    tag_ops:     "DevOps · 8 min",
    tag_game:    "GameDev · 5 min",
    tag_db:      "Database · 7 min",
    blog_read:   "Read →",
    blog_coming: "Drafting",

    blog1:     "What I learned building AksaraLoka from scratch",
    blog1_exc: "Building a site for Indonesian regional scripts taught me way more about scope creep and shipping than any class project.",
    blog2:     "Why I started learning DevOps early",
    blog2_exc: "Most students wait until deployment week to touch Linux or Docker. Starting earlier saved me a lot of headaches.",
    blog3:     "Game dev taught me to think in systems",
    blog3_exc: "Game loops, state machines, and collision bugs turned out to be the best way to understand state and architecture.",
    blog4:     "Database design mistakes I made and how I fixed them",
    blog4_exc: "I skipped normalization, named columns on a whim, and forgot indexes until queries crawled. Here is what I changed.",

    support_line1: "a-.. ano.. e-ehem.. (〃▽〃)",
    support_line2: "if you have spare change.. c-can you treat me a matcha..? >_<",
    support_btn:   "buy me a matcha",
    support_disc:  "100% optional. No pressure.",

    cookie_title:   "Cookies & Local Storage",
    cookie_text:    "This site only stores small local preferences (theme and language). No ads or third-party trackers.",
    cookie_accept:  "Accept",
    cookie_decline: "Decline",

    btn_copy_email: "Copy Email",
    btn_copied:     "Copied!",

    essay_p1:  "When I started AksaraLoka, the idea was tiny: a single page where people could look up Javanese and other Indonesian regional scripts without digging through PDF scans from 2009. Two weeks in, I had somehow drafted a user account system, a forum, and a custom quiz engine. None of it worked yet.",
    essay_h1:  "Cutting features was the hardest part",
    essay_p2:  "I kept adding tables to MySQL before the basic transliteration flow even felt right. Eventually I threw out half the schema and focused on one loop: pick a script, inspect characters, practice reading them. Once that worked on plain PHP and JavaScript, everything else became much clearer.",
    essay_q:   "Shipping a small thing that actually works beats a big architecture diagram sitting in a folder.",
    essay_h2:  "Handling script conversion",
    essay_p3:  "Regional scripts aren't a 1-to-1 character swap. Vowel marks, consonant clusters, and sandhangan rules break naive string replacements fast. Splitting the converter into small mapping passes made debugging far less painful.",
    essay_h3:  "Notes for the next project",
    essay_li1: "Design the data model before touching CSS.",
    essay_li2: "Ship an ugly working version in the first weekend.",
    essay_li3: "Ask two friends to try it before building feature #3.",

    footer_right: "Plain HTML, CSS & Matcha."
  },

  id: {
    tab_cover:   "Sampul",
    tab_works:   "Tentang & Proyek",
    tab_notes:   "Stack & Catatan",
    tab_essay:   "Esai",
    tab_support: "Dukungan",

    counter_0: "Sampul",
    nav_prev:  "← Sebelumnya",
    nav_next:  "Berikutnya →",

    theme_dark:  "Gelap",
    theme_light: "Terang",

    cover_edition:  "Vol. I · Edisi Pribadi",
    cover_subtitle: "Kumpulan proyek, catatan, dan eksperimen tengah malam.",
    cover_open:     "Buka Buku →",
    cover_hint:     "Klik sampul untuk membuka",

    sidebar_about:    "Tentang",
    profile_role:     "Sistem Informasi · UPN Veteran Jatim",
    about_bio_short:  "Mahasiswa Sistem Informasi di UPN Veteran Jawa Timur. Suka ngulik web, game kecil, server Linux, dan database buat lihat gimana semuanya nyambung.",
    meta_loc:         "Domisili",
    meta_open:        "Terbuka untuk",
    meta_open_v:      "Magang & Kolaborasi",
    stat_works:       "Proyek",
    stat_articles:    "Catatan",

    toc_heading: "Daftar Isi",
    toc_1:       "I. Proyek Pilihan",
    toc_2:       "II. NoteBeans & Catatan",
    toc_3:       "III. Esai AksaraLoka & Matcha",

    folio_left_hint: "← Sampul",
    folio_next_hint: "Balik halaman →",
    folio_prev_hint: "← Sebelumnya",

    heading_featured:   "Proyek Pilihan",
    heading_more_works: "Proyek Lain & Stack",
    stack_heading:      "Tools & Ketertarikan",
    heading_articles:   "Tulisan & Catatan",
    colophon_heading:   "Kolofon",
    colophon_title:     "Terima kasih sudah membaca.",
    colophon_body:      "Portfolio ini dibuat sebagai buku 3D interaktif yang ringan menggunakan HTML, CSS, GSAP, dan audio—tanpa framework berat atau reload halaman.",
    info_version_label: "Versi",
    info_updated_label: "Update Terakhir",
    info_updated_val:   "12 Des 2026",
    info_modal_title:   "Tentang Buku Ini",
    info_modal_ver:     "Versi 1.1 · Update Terakhir: 12 Des 2026",
    info_features_title:"Fitur Ringkas",
    info_f1:            "Buku 3D interaktif bolak-balik dengan animasi GSAP & suara balik kertas asli.",
    info_f2:            "Pemutar musik Lo-fi YouTube yang terus berjalan tanpa reset antar halaman.",
    info_f3:            "Ganti bahasa EN / ID, tema Dark / Light, dan esai justified 2 halaman tanpa scroll.",
    info_howto_title:   "Cara Pakai",
    info_h1:            "Scroll ke bawah / atas untuk membuka buku, membalik halaman, dan menutup sampul.",
    info_h2:            "Klik tepi halaman, tab bab di atas, atau pakai tombol panah ← / → (swipe di HP).",
    info_h3:            "Klik artikel mana saja di halaman 04 untuk membacanya di halaman 05–06.",
    btn_close_book:     "Tutup Buku ↺",

    proj_ongoing:  "Sedang Jalan",
    proj_finished: "Selesai",
    p_view:        "Lihat Repo →",
    p_github:      "GitHub →",

    akslok_desc:    "Web buat baca dan latihan aksara daerah Indonesia. Dibangun pakai PHP murni, MySQL, dan JavaScript biar ringan dan gampang di-deploy.",
    chika_desc:     "Proyek eksperimen pakai Python buat nyoba antarmuka chat, alur prompt, dan nyambungin model bahasa ke tools kecil sehari-hari.",
    notebeans_desc: "Aplikasi to-do desktop ringan pakai Java dan JavaFX. Awalnya tugas PBO, tapi tetap kusimpan karena buka-tutupnya cepat dan simpel.",

    blog_sub:    "Catatan soal bikin proyek, belajar pelan-pelan, dan error yang sayang kalau lupa.",
    tag_dev:     "Dev · 6 mnt",
    tag_ops:     "DevOps · 8 mnt",
    tag_game:    "GameDev · 5 mnt",
    tag_db:      "Database · 7 mnt",
    blog_read:   "Baca →",
    blog_coming: "Masih Draf",

    blog1:     "Pelajaran dari bikin AksaraLoka dari nol",
    blog1_exc: "Bikin web aksara daerah ngajarin banyak soal nahan fitur biar nggak melebar dan beneran selesai.",
    blog2:     "Kenapa aku mulai belajar DevOps lebih awal",
    blog2_exc: "Banyak yang baru nyentuh Linux atau Docker pas mau deploy. Mulai lebih dulu bikin proses deploy jauh lebih tenang.",
    blog3:     "Belajar mikir sistem lewat bikin game",
    blog3_exc: "Game loop, state machine, dan bug collision ternyata cara paling kerasa buat paham arsitektur dan state.",
    blog4:     "Salah desain database yang pernah kubuat",
    blog4_exc: "Dulu skip normalisasi, namain kolom seenaknya, dan lupa index sampai query lemot. Ini perbaikannya.",

    support_line1: "a-.. ano.. e-ehem.. (〃▽〃)",
    support_line2: "kalau lagi ada rezeki lebih.. b-bisa traktir matcha gak..? >_<",
    support_btn:   "traktir matcha",
    support_disc:  "100% opsional. Santai aja.",

    cookie_title:   "Cookie & Penyimpanan Lokal",
    cookie_text:    "Situs ini cuma nyimpan preferensi lokal (tema dan bahasa). Nggak ada iklan atau tracker pihak ketiga.",
    cookie_accept:  "Terima",
    cookie_decline: "Tolak",

    btn_copy_email: "Salin Email",
    btn_copied:     "Tersalin!",

    essay_p1:  "Waktu mulai bikin AksaraLoka, idenya simpel banget: satu halaman buat lihat aksara Jawa dan aksara daerah lain tanpa harus buka PDF scan jadul. Dua minggu jalan, entah kenapa aku malah sudah merancang sistem akun, forum, sampai kuis—dan semuanya belum ada yang jalan.",
    essay_h1:  "Memangkas fitur justru bagian tersulit",
    essay_p2:  "Aku terus nambah tabel MySQL padahal alur transliterasi dasarnya saja belum enak dipakai. Akhirnya separuh skema kubuang dan fokus ke satu alur utama: pilih aksara, lihat karakter, latihan baca. Begitu inti itu jalan di PHP dan JavaScript murni, sisanya jadi jauh lebih jelas.",
    essay_q:   "Menyelesaikan hal kecil yang benar-benar jalan jauh lebih berguna daripada diagram arsitektur besar yang cuma diam di folder.",
    essay_h2:  "Menangani konversi aksara",
    essay_p3:  "Aksara daerah bukan sekadar tukar huruf 1-ke-1. Sandhangan, pasangan, dan gugus konsonan langsung merusak replace string biasa. Memecah konverter jadi beberapa tahap pemetaan kecil bikin debugging jauh lebih ringan.",
    essay_h3:  "Catatan buat proyek berikutnya",
    essay_li1: "Rancang model data dulu sebelum utak-atik CSS.",
    essay_li2: "Rilis versi jelek tapi jalan di akhir pekan pertama.",
    essay_li3: "Minta dua teman mencoba dulu sebelum bikin fitur ketiga.",

    footer_right: "HTML, CSS & Matcha."
  }
};

window.ARTICLES = [
  {
    en: {
      topic: "Dev · 6 min",
      title: "What I learned building AksaraLoka from scratch",
      leftHtml:
        "<p>When I started AksaraLoka, the idea was tiny: a single page where people could look up Javanese and other Indonesian regional scripts without digging through blurry PDF scans from 2009. Two weeks in, I had somehow drafted an account system, a forum, and a custom quiz engine—and none of it worked yet.</p>" +
        "<p>Looking back, the mistake was obvious. I was treating a weekend side project like an enterprise platform before proving that even the core reading experience felt good to use. Every extra screen I sketched felt productive, yet the actual script converter was still sitting half-written in a scratch file.</p>" +
        "<h3>Cutting features was the hardest part</h3>" +
        "<p>I kept adding tables to MySQL before the basic transliteration flow felt right. Eventually I threw out half the schema and focused on one simple loop: pick a script, inspect its characters, and practice reading real syllables. Once that loop ran smoothly on plain PHP and JavaScript, every next decision became much clearer.</p>" +
        "<p>Removing features felt like throwing away work, but it was the only reason the project ever reached a usable state. Keeping the stack boring—vanilla PHP, plain CSS, and straightforward SQL—meant I spent my time on the script rules instead of fighting build configs.</p>",
      rightHtml:
        "<blockquote>Shipping a small thing that actually works beats a big architecture diagram sitting untouched in a folder.</blockquote>" +
        "<h3>Handling script conversion</h3>" +
        "<p>Indonesian regional scripts are not a 1-to-1 character swap. Vowel marks, consonant clusters, and sandhangan rules break naive string replacements immediately. A single syllable like \"ngga\" or \"krama\" behaves differently depending on what comes right before and after it.</p>" +
        "<p>Splitting the converter into small syllable-tokenizing passes made debugging far less painful. Instead of one giant regex nobody could read a week later, each pass handled one clear rule and could be tested on its own.</p>" +
        "<pre><code>function tokenizeSyllables(input) {\n  return input.toLowerCase().trim().split(/\\s+/);\n}</code></pre>" +
        "<h3>Notes for the next project</h3>" +
        "<ul><li>Design the data model before touching CSS or layout polish.</li><li>Ship an ugly working version in the first weekend so you can feel the real flow early.</li><li>Ask two friends to try it without explaining anything before building feature number three.</li></ul>" +
        "<p>AksaraLoka is still small, and that is the part I like most about it. Finishing a small tool cleanly taught me more about product judgment than any half-finished big idea ever did.</p>"
    },
    id: {
      topic: "Dev · 6 mnt",
      title: "Pelajaran dari bikin AksaraLoka dari nol",
      leftHtml:
        "<p>Waktu mulai bikin AksaraLoka, idenya sebenarnya kecil sekali: satu halaman web buat belajar aksara Jawa dan aksara daerah lain tanpa harus buka PDF scan buram. Dua minggu jalan, entah kenapa aku malah sudah merancang sistem akun, forum, sampai kuis—dan semuanya belum ada yang benar-benar jalan.</p>" +
        "<p>Kalau dilihat lagi, kesalahannya jelas. Aku memperlakukan proyek akhir pekan seperti platform besar sebelum memastikan alur belajar dasarnya saja sudah enak dipakai. Setiap halaman tambahan yang kubuat terasa produktif, padahal konverter aksaranya sendiri masih setengah jadi.</p>" +
        "<h3>Memangkas fitur justru bagian tersulit</h3>" +
        "<p>Aku terus menambah tabel MySQL padahal transliterasi dasarnya saja masih sering meleset. Akhirnya separuh skema kubuang dan fokus ke satu alur utama: pilih aksara, pelajari hurufnya, lalu latihan membaca suku kata asli. Begitu inti itu jalan lancar di PHP dan JavaScript murni, keputusan fitur berikutnya jadi jauh lebih jelas.</p>" +
        "<p>Menghapus fitur memang rasanya seperti membuang tenaga, tapi justru itu alasan proyeknya akhirnya selesai. Memakai stack sederhana—PHP murni, CSS biasa, dan SQL langsung—membuat waktuku habis untuk membenahi aturan aksara, bukan bertarung dengan konfigurasi build.</p>",
      rightHtml:
        "<blockquote>Menyelesaikan hal kecil yang benar-benar jalan jauh lebih berguna daripada diagram arsitektur besar yang cuma diam di folder.</blockquote>" +
        "<h3>Menangani konversi aksara</h3>" +
        "<p>Aksara daerah bukan sekadar tukar huruf satu lawan satu. Sandhangan, pasangan, dan gugus konsonan langsung merusak replace string biasa. Satu suku kata seperti \"ngga\" atau \"krama\" berubah perilakunya tergantung huruf sebelum dan sesudahnya.</p>" +
        "<p>Memecah konverter menjadi beberapa tahap pemetaan suku kata membuat proses debugging jauh lebih ringan. Alih-alih satu regex raksasa yang sulit dibaca seminggu kemudian, tiap tahap punya satu tugas jelas yang gampang diuji sendiri.</p>" +
        "<pre><code>function tokenizeSyllables(input) {\n  return input.toLowerCase().trim().split(/\\s+/);\n}</code></pre>" +
        "<h3>Catatan buat proyek berikutnya</h3>" +
        "<ul><li>Rancang model data dulu sebelum utak-atik tampilan CSS.</li><li>Rilis versi sederhana tapi jalan di akhir pekan pertama biar alurnya langsung terasa.</li><li>Minta dua teman mencoba tanpa banyak penjelasan sebelum bikin fitur ketiga.</li></ul>" +
        "<p>AksaraLoka memang masih sederhana, dan justru itu bagian yang paling kusuka. Menyelesaikan alat kecil dengan rapi mengajariku lebih banyak soal produk daripada ide besar yang berhenti di tengah jalan.</p>"
    }
  },
  {
    en: {
      topic: "DevOps · 8 min",
      title: "Why I started learning DevOps early",
      leftHtml:
        "<p>Most students only touch Linux terminals or deployment configs during the final week of a semester project, right when everything is already on fire. I did that once, spent six hours fighting file permissions over SSH, and decided never to leave infrastructure for last again.</p>" +
        "<p>Learning basic DevOps early does not mean running Kubernetes clusters for a to-do app. It starts with understanding how your code actually leaves your laptop, listens on a port, talks to a database, and stays alive on another machine without babysitting.</p>" +
        "<h3>Breaking things on a cheap VM</h3>" +
        "<p>The fastest way I learned was renting a tiny Linux server and deliberately deploying small side projects by hand. Setting up systemd services, configuring UFW firewalls, and renewing SSL certificates with Certbot turned intimidating buzzwords into ordinary, readable text files.</p>" +
        "<p>Once you have broken Nginx twice and fixed it by reading five lines of error logs, server administration stops feeling like black magic.</p>",
      rightHtml:
        "<h3>What actually helped day-to-day</h3>" +
        "<p>Three habits paid off immediately: keeping a clean Dockerfile for local databases, reading Nginx error logs instead of guessing, and automating deployments with Git hooks or GitHub Actions. Suddenly, \"it works on my machine\" stopped being a mystery.</p>" +
        "<blockquote>Understanding where your app runs changes how you write the app itself.</blockquote>" +
        "<pre><code>docker compose up -d\nnginx -t && systemctl reload nginx</code></pre>" +
        "<h3>Why it pays off early</h3>" +
        "<ul><li>You catch environment-variable and path bugs on day one instead of demo night.</li><li>You write cleaner logs because you are the one reading them at 1 AM.</li><li>Sharing a live URL with friends or lecturers takes two minutes instead of a whole weekend.</li></ul>" +
        "<p>Even if you plan to focus on frontend or product engineering, knowing how DNS, reverse proxies, and Linux processes behave gives you calm confidence every time you ship.</p>"
    },
    id: {
      topic: "DevOps · 8 mnt",
      title: "Kenapa aku mulai belajar DevOps lebih awal",
      leftHtml:
        "<p>Kebanyakan mahasiswa baru menyentuh terminal Linux atau konfigurasi server di minggu terakhir deadline tugas besar, tepat saat semuanya sedang panik. Aku pernah mengalami itu sekali, habis enam jam cuma berantem sama file permission lewat SSH, lalu berjanji tidak akan menunda urusan infrastruktur lagi.</p>" +
        "<p>Belajar DevOps sejak awal bukan berarti harus pasang Kubernetes buat aplikasi to-do list. Cukup mulai dari paham bagaimana kode keluar dari laptop kita, mendengarkan port, terhubung ke database, dan tetap hidup stabil di mesin lain.</p>" +
        "<h3>Belajar langsung di VM kecil</h3>" +
        "<p>Cara tercepat yang kurasakan adalah menyewa server Linux kecil lalu men-deploy proyek sampingan secara manual. Mengatur service systemd, memasang firewall UFW, dan memperbarui SSL lewat Certbot mengubah istilah yang tadinya menakutkan menjadi file teks biasa yang mudah dibaca.</p>" +
        "<p>Begitu pernah dua kali bikin Nginx error lalu memperbaikinya hanya dengan membaca lima baris log, urusan server tidak lagi terasa seperti sihir gelap.</p>",
      rightHtml:
        "<h3>Kebiasaan kecil yang paling terasa manfaatnya</h3>" +
        "<p>Ada tiga hal yang langsung terasa efeknya: pakai Dockerfile rapi untuk database lokal, membiasakan baca log error Nginx alih-alih menebak, dan mengotomatiskan deploy lewat GitHub Actions. Kalimat klasik \"di laptopku jalan kok\" pelan-pelan hilang sendiri.</p>" +
        "<blockquote>Paham di mana aplikasimu berjalan akan mengubah cara kamu menulis kodenya sejak awal.</blockquote>" +
        "<pre><code>docker compose up -d\nnginx -t && systemctl reload nginx</code></pre>" +
        "<h3>Kenapa untung dimulai lebih awal</h3>" +
        "<ul><li>Bug environment variable dan path langsung ketahuan sejak hari pertama, bukan malam presentasi.</li><li>Log aplikasi jadi lebih rapi karena kita sendiri yang membacanya tengah malam.</li><li>Membagikan link demo ke teman atau dosen cukup dua menit, bukan habis satu akhir pekan.</li></ul>" +
        "<p>Meskipun fokus utamamu di frontend atau pengembangan produk, mengerti cara kerja DNS, reverse proxy, dan proses Linux bikin setiap rilis terasa jauh lebih tenang.</p>"
    }
  },
  {
    en: {
      topic: "GameDev · 5 min",
      title: "Game dev taught me to think in systems",
      leftHtml:
        "<p>Before building web apps, I spent a lot of evenings tinkering with small 2D games. At the time it felt like a distraction from regular coursework, but almost every architectural instinct I rely on today came from debugging game loops.</p>" +
        "<p>In a game, everything happens sixty times a second. If your player state, physics, and UI are tangled together, the bug shows up immediately on screen—characters clip through floors, jump inputs get eaten, or animations freeze mid-air.</p>" +
        "<h3>Separating input, state, and rendering</h3>" +
        "<p>A basic game loop forces a clean boundary: read input first, update the world state using delta time, then render the current snapshot. Bringing that exact separation back to web projects immediately stopped me from stuffing business logic inside random button click handlers.</p>" +
        "<p>When state lives in one predictable place, adding a new interaction feels like plugging in a new piece rather than performing surgery on fragile DOM code.</p>",
      rightHtml:
        "<h3>State machines everywhere</h3>" +
        "<p>Modeling a character as explicit states—Idle, Running, Jumping, Falling—made me realize web interfaces work the exact same way. Loading, empty, error, and interactive states are far cleaner when transitions are explicit instead of hidden behind five boolean flags.</p>" +
        "<blockquote>A clean state machine eliminates an entire class of impossible bugs before you even write tests.</blockquote>" +
        "<pre><code>if (state === \"IDLE\" && input.jump) {\n  state = \"JUMPING\";\n}</code></pre>" +
        "<h3>Respecting feel and timing</h3>" +
        "<p>Game development also taught me to respect frame budgets and tactile feedback. A subtle 180ms transition, a slight button press spring, or a quiet page-turn sound cue is often the difference between software that feels mechanical and software that feels alive.</p>" +
        "<p>Even if you never ship a commercial game, building one small playable prototype will permanently sharpen how you design interactive systems.</p>"
    },
    id: {
      topic: "GameDev · 5 mnt",
      title: "Belajar mikir sistem lewat bikin game",
      leftHtml:
        "<p>Sebelum banyak bikin aplikasi web, aku sering menghabiskan malam mengutak-atik game 2D kecil. Dulu rasanya seperti selingan di luar kuliah, tapi hampir semua insting arsitektur yang kupakai sekarang justru lahir dari debugging game loop.</p>" +
        "<p>Di dalam game, semuanya berjalan enam puluh kali per detik. Kalau state karakter, fisika, dan UI saling campur aduk, bug-nya langsung kelihatan di layar—karakter tembus lantai, tombol lompat tidak terbaca, atau animasi nyangkut di udara.</p>" +
        "<h3>Memisahkan input, state, dan tampilan</h3>" +
        "<p>Game loop sederhana memaksa batas yang tegas: baca input dulu, perbarui state dunia memakai delta time, baru gambar tampilan terbarunya. Membawa pola pemisahan ini ke proyek web langsung menghentikan kebiasaanku menumpuk logika bisnis di dalam event klik tombol.</p>" +
        "<p>Saat state disimpan di satu tempat yang rapi, menambah interaksi baru terasa seperti memasang komponen baru, bukan membongkar ulang kode DOM yang rapuh.</p>",
      rightHtml:
        "<h3>State machine ada di mana-mana</h3>" +
        "<p>Memodelkan karakter ke state eksplisit seperti Idle, Running, Jumping, dan Falling membuatku sadar bahwa antarmuka web bekerja dengan pola yang sama. State loading, kosong, error, dan aktif jauh lebih bersih jika transisinya jelas alih-alih ditumpuk dalam lima variabel boolean.</p>" +
        "<blockquote>State machine yang rapi langsung memusnahkan banyak bug aneh bahkan sebelum kita menulis unit test.</blockquote>" +
        "<pre><code>if (state === \"IDLE\" && input.jump) {\n  state = \"JUMPING\";\n}</code></pre>" +
        "<h3>Menghargai rasa dan tempo</h3>" +
        "<p>Bikin game juga mengajariku menghargai kelancaran frame dan umpan balik sentuhan. Transisi tipis, efek pegas saat tombol ditekan, atau bunyi balik kertas yang halus sering kali menjadi pembeda antara aplikasi yang terasa kaku dan yang terasa hidup.</p>" +
        "<p>Walau tidak berniat merilis game komersial, menyelesaikan satu prototipe kecil saja sudah cukup untuk mempertajam cara kita merancang sistem interaktif.</p>"
    }
  },
  {
    en: {
      topic: "Database · 7 min",
      title: "Database design mistakes I made and how I fixed them",
      leftHtml:
        "<p>My very first MySQL database was a museum of bad habits. I stored comma-separated tags in a single VARCHAR column, named tables inconsistently, and never added a single index because queries felt instant with twenty rows of dummy data.</p>" +
        "<p>Everything looked fine until real data arrived. Suddenly, filtering by tag required ugly LIKE queries that scanned every row, and joining three tables took over a second on a tiny VPS.</p>" +
        "<h3>Why shortcuts hurt later</h3>" +
        "<p>Changing UI code is cheap; migrating a messy production table with live user rows is stressful. I learned the hard way that saving ten minutes during schema design can easily cost ten hours of painful cleanup scripts a month later.</p>" +
        "<p>Treating constraints—NOT NULL, UNIQUE, and foreign keys—as allies rather than annoyances stopped bad data from ever sneaking into the database in the first place.</p>",
      rightHtml:
        "<h3>Three fixes that changed everything</h3>" +
        "<p>First, I normalized many-to-many relationships into proper junction tables so filtering became clean SQL instead of string hacking. Second, I ran EXPLAIN on every slow query and added composite indexes on the columns actually used in WHERE and ORDER BY clauses.</p>" +
        "<pre><code>CREATE INDEX idx_posts_topic_date\n  ON posts (topic_id, created_at DESC);</code></pre>" +
        "<blockquote>Indexes are not magic—they only help when they match the shape of the queries you actually run.</blockquote>" +
        "<h3>Naming and hygiene</h3>" +
        "<p>Third, I started naming columns predictably—always snake_case, always explicit foreign keys like user_id, and always keeping created_at timestamps on core tables.</p>" +
        "<p>Good schema hygiene feels boring at first, until six months later when you come back to an old project and still understand every table and relationship in thirty seconds.</p>"
    },
    id: {
      topic: "Database · 7 mnt",
      title: "Salah desain database yang pernah kubuat",
      leftHtml:
        "<p>Database MySQL pertamaku dulu benar-benar kumpulan kebiasaan buruk. Aku menyimpan daftar tag dipisah koma di satu kolom VARCHAR, menamai tabel tidak konsisten, dan tidak pernah memasang index karena query terasa instan saat isinya baru dua puluh baris data dummy.</p>" +
        "<p>Semuanya terlihat baik-baik saja sampai data asli masuk. Tiba-tiba filter berdasarkan tag harus memakai query LIKE yang memindai seluruh tabel, dan join tiga tabel memakan waktu lebih dari satu detik di VPS kecil.</p>" +
        "<h3>Kenapa jalan pintas mahal di belakang</h3>" +
        "<p>Mengubah tampilan UI itu murah, tapi memigrasi tabel berantakan yang sudah terisi data asli jauh lebih menegangkan. Aku belajar dengan cara keras bahwa menghemat sepuluh menit saat merancang skema bisa berubah menjadi sepuluh jam bersih-bersih data sebulan kemudian.</p>" +
        "<p>Memakai constraint seperti NOT NULL, UNIQUE, dan foreign key sebagai pelindung justru mencegah data rusak masuk ke database sejak awal.</p>",
      rightHtml:
        "<h3>Tiga perbaikan yang paling berdampak</h3>" +
        "<p>Pertama, aku menormalisasi relasi many-to-many ke tabel penghubung yang semestinya agar filter memakai SQL bersih bukan manipulasi string. Kedua, aku selalu mengecek EXPLAIN pada query yang lambat lalu menambahkan composite index pada kolom yang dipakai di WHERE dan ORDER BY.</p>" +
        "<pre><code>CREATE INDEX idx_posts_topic_date\n  ON posts (topic_id, created_at DESC);</code></pre>" +
        "<blockquote>Index bukan sihir—ia hanya bekerja cepat kalau urutannya cocok dengan bentuk query yang benar-benar kita jalankan.</blockquote>" +
        "<h3>Penamaan yang konsisten</h3>" +
        "<p>Ketiga, aku membiasakan penamaan kolom yang mudah ditebak—selalu snake_case, foreign key eksplisit seperti user_id, dan kolom waktu created_at di tabel utama.</p>" +
        "<p>Skema yang rapi memang terasa membosankan di awal, sampai enam bulan kemudian saat kembali membuka proyek lama dan masih paham seluruh tabel serta relasinya dalam tiga puluh detik.</p>"
    }
  }
];
