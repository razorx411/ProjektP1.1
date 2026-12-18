/* content-store.js — Single source of truth for 3D Book Portfolio (localStorage + static export) */

(function () {
  "use strict";

  const STORAGE_KEY = "razorbook_content_v1";

  const DEFAULT_CONTENT = {
    profile: {
      name: "Hafid Fathurrohman",
      handle: "@razorx411",
      role_en: "Information Systems · UPN Veteran Jatim",
      role_id: "Sistem Informasi · UPN Veteran Jatim",
      bio_en: "Undergraduate student at UPN Veteran Jawa Timur. I like poking around web apps, small games, Linux servers, and databases to see how pieces fit together.",
      bio_id: "Mahasiswa Sistem Informasi di UPN Veteran Jawa Timur. Suka ngulik web, game kecil, server Linux, dan database buat lihat gimana semuanya nyambung.",
      location: "Surabaya, East Java",
      open_en: "Internships & Collabs",
      open_id: "Magang & Kolaborasi",
      email: "hafid16206@gmail.com",
      github: "https://github.com/razorx411",
      linkedin: "https://www.linkedin.com/in/hafid-fathurrohman-99455b325",
      kofi: "https://ko-fi.com/hafidfathurrohman"
    },

    works: [
      {
        id: "aksaraloka",
        slug: "aksaraloka",
        title: "AksaraLoka",
        status: "Live",
        year: "2026",
        duration_en: "3 weeks · Solo",
        duration_id: "3 minggu · Mandiri",
        metrics_en: "3 core modules · 12 student testers · <120ms transliteration",
        metrics_id: "3 modul inti · 12 penguji mahasiswa · transliterasi <120ms",
        stack: "HTML · CSS · JavaScript · PHP · MySQL",
        repoUrl: "https://github.com/razorx411/AksaraLoka",
        demoUrl: "https://razorcode.xyz",
        image: "assets/images/loka-logo.png",
        frameStyle: "loka",
        desc_en: "Regional script learners only had blurry PDF scans. I built the syllable-tokenizing converter, MySQL schema, and practice loop from scratch—cutting half the initial scope so it shipped.",
        desc_id: "Pembelajar aksara daerah dulu cuma punya PDF scan buram. Aku merancang konverter suku kata, skema MySQL, dan alur latihannya dari nol—memangkas separuh fitur awal biar benar-benar rilis.",
        outcome_en: "3 wks · 12 testers · <120ms conversion · cut 50% scope to ship clean.",
        outcome_id: "3 mgg · 12 penguji · konversi <120ms · pangkas 50% scope agar rilis rapi.",
        detail: {
          problem_en: "Students trying to read Javanese and Indonesian regional scripts relied on static, low-resolution PDF tables with no interactive feedback for sandhangan or consonant clusters.",
          problem_id: "Pelajar yang ingin membaca aksara Jawa dan daerah hanya bergantung pada tabel PDF buram tanpa umpan balik interaktif untuk sandhangan dan pasangan.",
          role_en: "Sole designer and developer: schema modeling, syllable tokenizer engine, vanilla PHP backend, and reading UI.",
          role_id: "Desainer & pengembang tunggal: perancangan skema MySQL, mesin tokenisasi suku kata, backend PHP murni, dan UI baca.",
          process_en: "Drafted an overly big platform first (accounts, forums, quiz engine), realized nothing worked after 2 weeks, stripped it down to one focused loop: pick script → inspect glyphs → practice syllables.",
          process_id: "Awalnya terlalu melebar (akun, forum, mesin kuis), lalu setelah 2 minggu dipangkas ke satu alur inti: pilih aksara → pahami huruf → latihan suku kata.",
          decisions_en: "Replaced a brittle monolithic regex with sequential syllable-tokenizing passes; kept stack dependency-free (vanilla PHP + MySQL) for cheap, zero-friction hosting.",
          decisions_id: "Mengganti satu regex raksasa yang rapuh dengan beberapa tahap tokenisasi suku kata; menjaga stack tanpa framework berat agar hemat & gampang di-deploy.",
          result_en: "Shipped in 3 weeks, tested by 12 classmates with zero setup friction, sub-120ms conversion response, and 50% smaller SQL schema than draft v0.",
          result_id: "Rilis dalam 3 minggu, diuji 12 teman kampus tanpa hambatan, respons konversi <120ms, dan skema SQL 50% lebih ringkas dari draf awal.",
          lessons_en: "Validate the core reading loop with two real users before designing feature number three.",
          lessons_id: "Validasi alur inti ke dua pengguna nyata dulu sebelum merancang fitur ketiga."
        }
      },
      {
        id: "chikaai",
        slug: "chikaai",
        title: "ChikaAI",
        status: "Prototype",
        year: "2024–",
        duration_en: "Ongoing · 2-weekend v0",
        duration_id: "Berjalan · v0 2 akhir pekan",
        metrics_en: "4 prompt pipelines · ~40% faster local eval · JSON log diffs",
        metrics_id: "4 alur prompt · evaluasi lokal ~40% lebih cepat · diff log JSON",
        stack: "Python · Prompt Pipelines · CLI",
        repoUrl: "https://github.com/razorx411",
        demoUrl: "",
        image: "",
        frameStyle: "none",
        desc_en: "Needed a repeatable way to test prompt chains locally instead of copy-pasting into web chats. I wrote a small Python runner that logs inputs, latency, and structured outputs.",
        desc_id: "Butuh cara rapi buat menguji alur prompt secara lokal tanpa copy-paste manual. Aku bikin runner Python kecil yang mencatat input, latensi, dan output terstruktur.",
        outcome_en: "4 pipelines · ~40% faster prompt iteration via versioned JSON configs.",
        outcome_id: "4 pipeline · iterasi prompt ~40% lebih cepat lewat config JSON berversi.",
        detail: {
          problem_en: "Testing multi-step prompt workflows manually in browser chat UIs made it impossible to compare regressions, latency, or formatting consistency across iterations.",
          problem_id: "Menguji alur prompt bertahap secara manual di chat browser membuat perbandingan regresi, latensi, dan konsistensi format sulit dilacak.",
          role_en: "Creator: Python CLI runner, config schema, structured output logger, and local benchmark scripts.",
          role_id: "Pembuat: runner CLI Python, skema config, logger output terstruktur, dan skrip benchmark lokal.",
          process_en: "Started as a single script for personal study notes, then modularized into reusable prompt templates with automated JSONL run logs.",
          process_id: "Dimulai dari satu skrip kecil untuk catatan kuliah, lalu dipecah menjadi template prompt modular dengan log otomatis JSONL.",
          decisions_en: "Stored prompts as plain versioned JSON/YAML files outside Python code so prompt experiments never pollute application logic.",
          decisions_id: "Menyimpan prompt sebagai file config terpisah dari kode Python agar eksperimen prompt tidak mengotori logika utama.",
          result_en: "Cut manual prompt comparison time by ~40% across 4 reusable local pipelines with reproducible latency logs.",
          result_id: "Memangkas waktu perbandingan prompt ~40% di 4 pipeline lokal dengan catatan latensi yang bisa diulang.",
          lessons_en: "Treat prompts like code—version them, log outputs, and measure before tweaking.",
          lessons_id: "Perlakukan prompt seperti kode—beri versi, catat hasil, dan ukur dulu sebelum diubah."
        }
      },
      {
        id: "notebeans",
        slug: "notebeans",
        title: "NoteBeans",
        status: "Archived",
        year: "2024",
        duration_en: "2 weeks · Coursework",
        duration_id: "2 minggu · Tugas PBO",
        metrics_en: "<0.8s cold start · 100% offline · 6 keyboard shortcuts",
        metrics_id: "Start <0.8 dtk · 100% offline · 6 pintasan keyboard",
        stack: "Java · JavaFX · OOP",
        repoUrl: "https://github.com/razorx411/NoteBeans",
        demoUrl: "",
        image: "assets/images/notebeans-logo.jpg",
        frameStyle: "notebeans",
        desc_en: "Built for a university OOP course to replace heavy browser task managers during offline study. I designed the MVC separation, keyboard-first task entry, and local persistence.",
        desc_id: "Dibuat untuk tugas PBO sebagai pengganti task manager browser yang berat saat belajar offline. Aku merancang pemisahan MVC, input cepat via keyboard, dan penyimpanan lokal.",
        outcome_en: "2 wks · <0.8s startup · 100% offline · zero UI rewrites when adding filters.",
        outcome_id: "2 mgg · buka <0.8 dtk · 100% offline · tambah filter tanpa rombak UI.",
        detail: {
          problem_en: "Browser-based to-do apps consumed too much RAM during offline exam prep and required slow mouse clicks for simple task entry.",
          problem_id: "Aplikasi to-do berbasis browser boros RAM saat belajar offline dan lambat karena terlalu banyak klik mouse.",
          role_en: "Developer: Java OOP domain models, JavaFX views, keyboard shortcut bindings, and local file storage.",
          role_id: "Pengembang: model OOP Java, tampilan JavaFX, pintasan keyboard, dan penyimpanan file lokal.",
          process_en: "Designed clean domain classes first (Task, Board, Filter), then attached a minimal JavaFX layer without coupling persistence to UI controllers.",
          process_id: "Merancang kelas domain dulu (Task, Board, Filter), baru memasang lapisan JavaFX tanpa mencampur kode simpan file ke controller UI.",
          decisions_en: "Used plain local serialization instead of an embedded database to keep cold startup under 0.8 seconds.",
          decisions_id: "Memakai penyimpanan file lokal ringan alih-alih database berat agar waktu buka tetap di bawah 0,8 detik.",
          result_en: "Delivered in 2 weeks, starts in <0.8s offline, supports 6 keyboard shortcuts, and passed OOP architecture review cleanly.",
          result_id: "Selesai 2 minggu, terbuka <0,8 detik secara offline, mendukung 6 pintasan keyboard, dan lolos evaluasi arsitektur PBO.",
          lessons_en: "Strict MVC separation pays off immediately the moment you add sorting or filtering.",
          lessons_id: "Pemisahan MVC yang disiplin langsung terasa manfaatnya begitu ingin menambah fitur filter."
        }
      }
    ],

    articles: [
      {
        id: "aksaraloka-from-scratch",
        topic_en: "Dev · 6 min",
        topic_id: "Dev · 6 mnt",
        title_en: "What I learned building AksaraLoka from scratch",
        title_id: "Pelajaran dari bikin AksaraLoka dari nol",
        excerpt_en: "Building a site for Indonesian regional scripts taught me way more about scope creep and shipping than any class project.",
        excerpt_id: "Bikin web aksara daerah ngajarin banyak soal nahan fitur biar nggak melebar dan beneran selesai.",
        leftHtml_en:
          "<p>When I started AksaraLoka, the idea was tiny: a single page where people could look up Javanese and other Indonesian regional scripts without digging through blurry PDF scans from 2009. Two weeks in, I had somehow drafted an account system, a forum, and a custom quiz engine—and none of it worked yet.</p>" +
          "<p>Looking back, the mistake was obvious. I was treating a weekend side project like an enterprise platform before proving that even the core reading experience felt good to use. Every extra screen I sketched felt productive, yet the actual script converter was still sitting half-written in a scratch file.</p>" +
          "<h3>Cutting features was the hardest part</h3>" +
          "<p>I kept adding tables to MySQL before the basic transliteration flow felt right. Eventually I threw out half the schema and focused on one simple loop: pick a script, inspect its characters, and practice reading real syllables. Once that loop ran smoothly on plain PHP and JavaScript, every next decision became much clearer.</p>" +
          "<p>Removing features felt like throwing away work, but it was the only reason the project ever reached a usable state. Keeping the stack boring—vanilla PHP, plain CSS, and straightforward SQL—meant I spent my time on the script rules instead of fighting build configs.</p>",
        rightHtml_en:
          "<blockquote>Shipping a small thing that actually works beats a big architecture diagram sitting untouched in a folder.</blockquote>" +
          "<h3>Handling script conversion</h3>" +
          "<p>Indonesian regional scripts are not a 1-to-1 character swap. Vowel marks, consonant clusters, and sandhangan rules break naive string replacements immediately. A single syllable like \"ngga\" or \"krama\" behaves differently depending on what comes right before and after it.</p>" +
          "<p>Splitting the converter into small syllable-tokenizing passes made debugging far less painful. Instead of one giant regex nobody could read a week later, each pass handled one clear rule and could be tested on its own.</p>" +
          "<pre><code>function tokenizeSyllables(input) {\n  return input.toLowerCase().trim().split(/\\s+/);\n}</code></pre>" +
          "<h3>Notes for the next project</h3>" +
          "<ul><li>Design the data model before touching CSS or layout polish.</li><li>Ship an ugly working version in the first weekend so you can feel the real flow early.</li><li>Ask two friends to try it without explaining anything before building feature number three.</li></ul>" +
          "<p>AksaraLoka is still small, and that is the part I like most about it. Finishing a small tool cleanly taught me more about product judgment than any half-finished big idea ever did.</p>",
        leftHtml_id:
          "<p>Waktu mulai bikin AksaraLoka, idenya sebenarnya kecil sekali: satu halaman web buat belajar aksara Jawa dan aksara daerah lain tanpa harus buka PDF scan buram. Dua minggu jalan, entah kenapa aku malah sudah merancang sistem akun, forum, sampai kuis—dan semuanya belum ada yang benar-benar jalan.</p>" +
          "<p>Kalau dilihat lagi, kesalahannya jelas. Aku memperlakukan proyek akhir pekan seperti platform besar sebelum memastikan alur belajar dasarnya saja sudah enak dipakai. Setiap halaman tambahan yang kubuat terasa produktif, padahal konverter aksaranya sendiri masih setengah jadi.</p>" +
          "<h3>Memangkas fitur justru bagian tersulit</h3>" +
          "<p>Aku terus menambah tabel MySQL padahal transliterasi dasarnya saja masih sering meleset. Akhirnya separuh skema kubuang dan fokus ke satu alur utama: pilih aksara, pelajari hurufnya, lalu latihan membaca suku kata asli. Begitu inti itu jalan lancar di PHP dan JavaScript murni, keputusan fitur berikutnya jadi jauh lebih jelas.</p>" +
          "<p>Menghapus fitur memang rasanya seperti membuang tenaga, tapi justru itu alasan proyeknya akhirnya selesai. Memakai stack sederhana—PHP murni, CSS biasa, dan SQL langsung—membuat waktuku habis untuk membenahi aturan aksara, bukan bertarung dengan konfigurasi build.</p>",
        rightHtml_id:
          "<blockquote>Menyelesaikan hal kecil yang benar-benar jalan jauh lebih berguna daripada diagram arsitektur besar yang cuma diam di folder.</blockquote>" +
          "<h3>Menangani konversi aksara</h3>" +
          "<p>Aksara daerah bukan sekadar tukar huruf satu lawan satu. Sandhangan, pasangan, dan gugus konsonan langsung merusak replace string biasa. Satu suku kata seperti \"ngga\" atau \"krama\" berubah perilakunya tergantung huruf sebelum dan sesudahnya.</p>" +
          "<p>Memecah konverter menjadi beberapa tahap pemetaan suku kata membuat proses debugging jauh lebih ringan. Alih-alih satu regex raksasa yang sulit dibaca seminggu kemudian, tiap tahap punya satu tugas jelas yang gampang diuji sendiri.</p>" +
          "<pre><code>function tokenizeSyllables(input) {\n  return input.toLowerCase().trim().split(/\\s+/);\n}</code></pre>" +
          "<h3>Catatan buat proyek berikutnya</h3>" +
          "<ul><li>Rancang model data dulu sebelum utak-atik tampilan CSS.</li><li>Rilis versi sederhana tapi jalan di akhir pekan pertama biar alurnya langsung terasa.</li><li>Minta dua teman mencoba tanpa banyak penjelasan sebelum bikin fitur ketiga.</li></ul>" +
          "<p>AksaraLoka memang masih sederhana, dan justru itu bagian yang paling kusuka. Menyelesaikan alat kecil dengan rapi mengajariku lebih banyak soal produk daripada ide besar yang berhenti di tengah jalan.</p>"
      },
      {
        id: "devops-early",
        topic_en: "DevOps · 8 min",
        topic_id: "DevOps · 8 mnt",
        title_en: "Why I started learning DevOps early",
        title_id: "Kenapa aku mulai belajar DevOps lebih awal",
        excerpt_en: "Most students wait until deployment week to touch Linux or Docker. Starting earlier saved me a lot of headaches.",
        excerpt_id: "Banyak yang baru nyentuh Linux atau Docker pas mau deploy. Mulai lebih dulu bikin proses deploy jauh lebih tenang.",
        leftHtml_en:
          "<p>Most students only touch Linux terminals or deployment configs during the final week of a semester project, right when everything is already on fire. I did that once, spent six hours fighting file permissions over SSH, and decided never to leave infrastructure for last again.</p>" +
          "<p>Learning basic DevOps early does not mean running Kubernetes clusters for a to-do app. It starts with understanding how your code actually leaves your laptop, listens on a port, talks to a database, and stays alive on another machine without babysitting.</p>" +
          "<h3>Breaking things on a cheap VM</h3>" +
          "<p>The fastest way I learned was renting a tiny Linux server and deliberately deploying small side projects by hand. Setting up systemd services, configuring UFW firewalls, and renewing SSL certificates with Certbot turned intimidating buzzwords into ordinary, readable text files.</p>" +
          "<p>Once you have broken Nginx twice and fixed it by reading five lines of error logs, server administration stops feeling like black magic.</p>",
        rightHtml_en:
          "<h3>What actually helped day-to-day</h3>" +
          "<p>Three habits paid off immediately: keeping a clean Dockerfile for local databases, reading Nginx error logs instead of guessing, and automating deployments with Git hooks or GitHub Actions. Suddenly, \"it works on my machine\" stopped being a mystery.</p>" +
          "<blockquote>Understanding where your app runs changes how you write the app itself.</blockquote>" +
          "<pre><code>docker compose up -d\nnginx -t && systemctl reload nginx</code></pre>" +
          "<h3>Why it pays off early</h3>" +
          "<ul><li>You catch environment-variable and path bugs on day one instead of demo night.</li><li>You write cleaner logs because you are the one reading them at 1 AM.</li><li>Sharing a live URL with friends or lecturers takes two minutes instead of a whole weekend.</li></ul>" +
          "<p>Even if you plan to focus on frontend or product engineering, knowing how DNS, reverse proxies, and Linux processes behave gives you calm confidence every time you ship.</p>",
        leftHtml_id:
          "<p>Kebanyakan mahasiswa baru menyentuh terminal Linux atau konfigurasi server di minggu terakhir deadline tugas besar, tepat saat semuanya sedang panik. Aku pernah mengalami itu sekali, habis enam jam cuma berantem sama file permission lewat SSH, lalu berjanji tidak akan menunda urusan infrastruktur lagi.</p>" +
          "<p>Belajar DevOps sejak awal bukan berarti harus pasang Kubernetes buat aplikasi to-do list. Cukup mulai dari paham bagaimana kode keluar dari laptop kita, mendengarkan port, terhubung ke database, dan tetap hidup stabil di mesin lain.</p>" +
          "<h3>Belajar langsung di VM kecil</h3>" +
          "<p>Cara tercepat yang kurasakan adalah menyewa server Linux kecil lalu men-deploy proyek sampingan secara manual. Mengatur service systemd, memasang firewall UFW, dan memperbarui SSL lewat Certbot mengubah istilah yang tadinya menakutkan menjadi file teks biasa yang mudah dibaca.</p>" +
          "<p>Begitu pernah dua kali bikin Nginx error lalu memperbaikinya hanya dengan membaca lima baris log, urusan server tidak lagi terasa seperti sihir gelap.</p>",
        rightHtml_id:
          "<h3>Kebiasaan kecil yang paling terasa manfaatnya</h3>" +
          "<p>Ada tiga hal yang langsung terasa efeknya: pakai Dockerfile rapi untuk database lokal, membiasakan baca log error Nginx alih-alih menebak, dan mengotomatiskan deploy lewat GitHub Actions. Kalimat klasik \"di laptopku jalan kok\" pelan-pelan hilang sendiri.</p>" +
          "<blockquote>Paham di mana aplikasimu berjalan akan mengubah cara kamu menulis kodenya sejak awal.</blockquote>" +
          "<pre><code>docker compose up -d\nnginx -t && systemctl reload nginx</code></pre>" +
          "<h3>Kenapa untung dimulai lebih awal</h3>" +
          "<ul><li>Bug environment variable dan path langsung ketahuan sejak hari pertama, bukan malam presentasi.</li><li>Log aplikasi jadi lebih rapi karena kita sendiri yang membacanya tengah malam.</li><li>Membagikan link demo ke teman atau dosen cukup dua menit, bukan habis satu akhir pekan.</li></ul>" +
          "<p>Meskipun fokus utamamu di frontend atau pengembangan produk, mengerti cara kerja DNS, reverse proxy, dan proses Linux bikin setiap rilis terasa jauh lebih tenang.</p>"
      },
      {
        id: "gamedev-systems",
        topic_en: "GameDev · 5 min",
        topic_id: "GameDev · 5 mnt",
        title_en: "Game dev taught me to think in systems",
        title_id: "Belajar mikir sistem lewat bikin game",
        excerpt_en: "Game loops, state machines, and collision bugs turned out to be the best way to understand state and architecture.",
        excerpt_id: "Game loop, state machine, dan bug collision ternyata cara paling kerasa buat paham arsitektur dan state.",
        leftHtml_en:
          "<p>Before building web apps, I spent a lot of evenings tinkering with small 2D games. At the time it felt like a distraction from regular coursework, but almost every architectural instinct I rely on today came from debugging game loops.</p>" +
          "<p>In a game, everything happens sixty times a second. If your player state, physics, and UI are tangled together, the bug shows up immediately on screen—characters clip through floors, jump inputs get eaten, or animations freeze mid-air.</p>" +
          "<h3>Separating input, state, and rendering</h3>" +
          "<p>A basic game loop forces a clean boundary: read input first, update the world state using delta time, then render the current snapshot. Bringing that exact separation back to web projects immediately stopped me from stuffing business logic inside random button click handlers.</p>" +
          "<p>When state lives in one predictable place, adding a new interaction feels like plugging in a new piece rather than performing surgery on fragile DOM code.</p>",
        rightHtml_en:
          "<h3>State machines everywhere</h3>" +
          "<p>Modeling a character as explicit states—Idle, Running, Jumping, Falling—made me realize web interfaces work the exact same way. Loading, empty, error, and interactive states are far cleaner when transitions are explicit instead of hidden behind five boolean flags.</p>" +
          "<blockquote>A clean state machine eliminates an entire class of impossible bugs before you even write tests.</blockquote>" +
          "<pre><code>if (state === \"IDLE\" && input.jump) {\n  state = \"JUMPING\";\n}</code></pre>" +
          "<h3>Respecting feel and timing</h3>" +
          "<p>Game development also taught me to respect frame budgets and tactile feedback. A subtle 180ms transition, a slight button press spring, or a quiet page-turn sound cue is often the difference between software that feels mechanical and software that feels alive.</p>" +
          "<p>Even if you never ship a commercial game, building one small playable prototype will permanently sharpen how you design interactive systems.</p>",
        leftHtml_id:
          "<p>Sebelum banyak bikin aplikasi web, aku sering menghabiskan malam mengutak-atik game 2D kecil. Dulu rasanya seperti selingan di luar kuliah, tapi hampir semua insting arsitektur yang kupakai sekarang justru lahir dari debugging game loop.</p>" +
          "<p>Di dalam game, semuanya berjalan enam puluh kali per detik. Kalau state karakter, fisika, dan UI saling campur aduk, bug-nya langsung kelihatan di layar—karakter tembus lantai, tombol lompat tidak terbaca, atau animasi nyangkut di udara.</p>" +
          "<h3>Memisahkan input, state, dan tampilan</h3>" +
          "<p>Game loop sederhana memaksa batas yang tegas: baca input dulu, perbarui state dunia memakai delta time, baru gambar tampilan terbarunya. Membawa pola pemisahan ini ke proyek web langsung menghentikan kebiasaanku menumpuk logika bisnis di dalam event klik tombol.</p>" +
          "<p>Saat state disimpan di satu tempat yang rapi, menambah interaksi baru terasa seperti memasang komponen baru, bukan membongkar ulang kode DOM yang rapuh.</p>",
        rightHtml_id:
          "<h3>State machine ada di mana-mana</h3>" +
          "<p>Memodelkan karakter ke state eksplisit seperti Idle, Running, Jumping, dan Falling membuatku sadar bahwa antarmuka web bekerja dengan pola yang sama. State loading, kosong, error, dan aktif jauh lebih bersih jika transisinya jelas alih-alih ditumpuk dalam lima variabel boolean.</p>" +
          "<blockquote>State machine yang rapi langsung memusnahkan banyak bug aneh bahkan sebelum kita menulis unit test.</blockquote>" +
          "<pre><code>if (state === \"IDLE\" && input.jump) {\n  state = \"JUMPING\";\n}</code></pre>" +
          "<h3>Menghargai rasa dan tempo</h3>" +
          "<p>Bikin game juga mengajariku menghargai kelancaran frame dan umpan balik sentuhan. Transisi tipis, efek pegas saat tombol ditekan, atau bunyi balik kertas yang halus sering kali menjadi pembeda antara aplikasi yang terasa kaku dan yang terasa hidup.</p>" +
          "<p>Walau tidak berniat merilis game komersial, menyelesaikan satu prototipe kecil saja sudah cukup untuk mempertajam cara kita merancang sistem interaktif.</p>"
      },
      {
        id: "database-mistakes",
        topic_en: "Database · 7 min",
        topic_id: "Database · 7 mnt",
        title_en: "Database design mistakes I made and how I fixed them",
        title_id: "Salah desain database yang pernah kubuat",
        excerpt_en: "I skipped normalization, named columns on a whim, and forgot indexes until queries crawled. Here is what I changed.",
        excerpt_id: "Dulu skip normalisasi, namain kolom seenaknya, dan lupa index sampai query lemot. Ini perbaikannya.",
        leftHtml_en:
          "<p>My very first MySQL database was a museum of bad habits. I stored comma-separated tags in a single VARCHAR column, named tables inconsistently, and never added a single index because queries felt instant with twenty rows of dummy data.</p>" +
          "<p>Everything looked fine until real data arrived. Suddenly, filtering by tag required ugly LIKE queries that scanned every row, and joining three tables took over a second on a tiny VPS.</p>" +
          "<h3>Why shortcuts hurt later</h3>" +
          "<p>Changing UI code is cheap; migrating a messy production table with live user rows is stressful. I learned the hard way that saving ten minutes during schema design can easily cost ten hours of painful cleanup scripts a month later.</p>" +
          "<p>Treating constraints—NOT NULL, UNIQUE, and foreign keys—as allies rather than annoyances stopped bad data from ever sneaking into the database in the first place. Once the database itself enforces the rules, application code becomes dramatically simpler and far less defensive.</p>",
        rightHtml_en:
          "<h3>Three fixes that changed everything</h3>" +
          "<p>First, I normalized many-to-many relationships into proper junction tables so filtering became clean SQL instead of string hacking. Second, I ran EXPLAIN on every slow query and added composite indexes on the columns actually used in WHERE and ORDER BY clauses.</p>" +
          "<pre><code>CREATE INDEX idx_posts_topic_date\n  ON posts (topic_id, created_at DESC);</code></pre>" +
          "<blockquote>Indexes are not magic—they only help when they match the shape of the queries you actually run.</blockquote>" +
          "<h3>Naming and hygiene</h3>" +
          "<p>Third, I started naming columns predictably—always snake_case, always explicit foreign keys like user_id, and always keeping created_at timestamps on core tables.</p>" +
          "<ul><li>Keep one clear primary key per table and enforce foreign keys early.</li><li>Test queries against realistic seed data before shipping.</li></ul>" +
          "<p>Good schema hygiene feels boring at first, until six months later when you come back to an old project and still understand every table in thirty seconds.</p>",
        leftHtml_id:
          "<p>Database MySQL pertamaku dulu benar-benar kumpulan kebiasaan buruk. Aku menyimpan daftar tag dipisah koma di satu kolom VARCHAR, menamai tabel tidak konsisten, dan tidak pernah memasang index karena query terasa instan saat isinya baru dua puluh baris data dummy.</p>" +
          "<p>Semuanya terlihat baik-baik saja sampai data asli masuk. Tiba-tiba filter berdasarkan tag harus memakai query LIKE yang memindai seluruh tabel, dan join tiga tabel memakan waktu lebih dari satu detik di VPS kecil.</p>" +
          "<h3>Kenapa jalan pintas mahal di belakang</h3>" +
          "<p>Mengubah tampilan UI itu murah, tapi memigrasi tabel berantakan yang sudah terisi data asli jauh lebih menegangkan. Aku belajar dengan cara keras bahwa menghemat sepuluh menit saat merancang skema bisa berubah menjadi sepuluh jam bersih-bersih data sebulan kemudian.</p>" +
          "<p>Memakai constraint seperti NOT NULL, UNIQUE, dan foreign key sebagai pelindung justru mencegah data rusak masuk sejak awal. Begitu database sendiri yang menjaga aturan, kode aplikasi jadi jauh lebih sederhana dan jarang butuh validasi tambal sulam.</p>",
        rightHtml_id:
          "<h3>Tiga perbaikan yang paling berdampak</h3>" +
          "<p>Pertama, aku menormalisasi relasi many-to-many ke tabel penghubung yang semestinya agar filter memakai SQL bersih bukan manipulasi string. Kedua, aku selalu mengecek EXPLAIN pada query yang lambat lalu menambahkan composite index pada kolom yang dipakai di WHERE dan ORDER BY.</p>" +
          "<pre><code>CREATE INDEX idx_posts_topic_date\n  ON posts (topic_id, created_at DESC);</code></pre>" +
          "<blockquote>Index bukan sihir—ia hanya bekerja cepat kalau urutannya cocok dengan bentuk query yang benar-benar kita jalankan.</blockquote>" +
          "<h3>Penamaan yang konsisten</h3>" +
          "<p>Ketiga, aku membiasakan penamaan kolom yang mudah ditebak—selalu snake_case, foreign key eksplisit seperti user_id, dan kolom waktu created_at di tabel utama.</p>" +
          "<ul><li>Pastikan tiap tabel punya primary key jelas dan foreign key aktif sejak awal.</li><li>Uji query memakai data dummy yang realistis sebelum rilis.</li></ul>" +
          "<p>Skema yang rapi memang terasa membosankan di awal, sampai enam bulan kemudian saat kembali membuka proyek lama dan masih paham seluruh tabelnya dalam tiga puluh detik.</p>"
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_CONTENT);
      const parsed = JSON.parse(raw);
      return {
        profile: Object.assign({}, DEFAULT_CONTENT.profile, parsed.profile || {}),
        works: Array.isArray(parsed.works) ? parsed.works : clone(DEFAULT_CONTENT.works),
        articles: Array.isArray(parsed.articles) ? parsed.articles : clone(DEFAULT_CONTENT.articles)
      };
    } catch {
      return clone(DEFAULT_CONTENT);
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  function reset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    return clone(DEFAULT_CONTENT);
  }

  window.ContentStore = {
    STORAGE_KEY,
    DEFAULT_CONTENT,
    load,
    save,
    reset
  };
})();
