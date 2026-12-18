/* main.js — Full 3D Physical Book Engine (GSAP) + Lo-fi + i18n + Cookies */

(function () {
  "use strict";

  let currentLang = localStorage.getItem("lang") || "en";
  let currentTheme = localStorage.getItem("theme") || "light";

  function safeGetSession(key) {
    try { return sessionStorage.getItem(key); } catch { return null; }
  }
  function safeSetSession(key, val) {
    try { sessionStorage.setItem(key, val); } catch { /* ignore */ }
  }

  /* ── THEME & I18N ── */

  function updateThemeButtonLabel() {
    const label = document.getElementById("themeLabel");
    const icon = document.getElementById("themeIcon");
    const mobileThemeBtn = document.getElementById("mobileThemeToggle");
    if (!window.TRANSLATIONS) return;
    const t = window.TRANSLATIONS[currentLang] || window.TRANSLATIONS.en;
    const isLight = currentTheme === "light";
    if (label) label.textContent = isLight ? t.theme_dark : t.theme_light;
    if (mobileThemeBtn) mobileThemeBtn.textContent = isLight ? t.theme_dark : t.theme_light;
    if (icon) icon.src = isLight ? "assets/icons/moon.png" : "assets/icons/day-mode.png";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("theme", theme); } catch { /* ignore */ }
    currentTheme = theme;
    updateThemeButtonLabel();
  }

  let currentArticleIdx = 0;

  const R = window.BookRenderers || {};
  const escapeHtml = R.escapeHtml || ((s) => String(s || ""));
  const sanitizeArticleHtml = R.sanitizeArticleHtml || ((s) => String(s || ""));
  const renderStructuredBlocks = R.renderStructuredBlocks || (() => "");

  function getStoreData() {
    return window.ContentStore ? window.ContentStore.load() : { profile: {}, works: [], articles: [] };
  }

  function renderWorkCard(w, t) {
    return R.renderWorkCard ? R.renderWorkCard(w, t, currentLang === "id") : "";
  }

  function renderDynamicContent() {
    const store = getStoreData();
    const t = (window.TRANSLATIONS && window.TRANSLATIONS[currentLang]) || {};
    const isId = currentLang === "id";

    /* Profile */
    const p = store.profile || {};
    const setText = (id, val) => { const el = document.getElementById(id); if (el && val !== undefined) el.textContent = val; };
    setText("profileHandle", p.handle);
    setText("profileName", p.name);
    setText("profileRole", isId ? (p.role_id || p.role_en) : p.role_en);
    setText("profileBio", isId ? (p.bio_id || p.bio_en) : p.bio_en);
    setText("profileLocation", p.location);
    setText("profileOpen", isId ? (p.open_id || p.open_en) : p.open_en);

    const gh = document.getElementById("profileGithub");
    if (gh && p.github) gh.href = p.github;
    const li = document.getElementById("profileLinkedin");
    if (li && p.linkedin) li.href = p.linkedin;
    const kofi = document.getElementById("kofiLink");
    if (kofi && p.kofi) kofi.href = p.kofi;
    const emailBtn = document.getElementById("copyEmailBtn");
    if (emailBtn && p.email) emailBtn.dataset.email = p.email;

    /* Works split cleanly across Page 02 (first 2) and Page 03 (remaining) */
    const works = store.works || [];
    const w1 = document.getElementById("worksPageOne");
    const w2 = document.getElementById("worksPageTwo");
    if (w1) {
      w1.innerHTML = works.length
        ? works.slice(0, 2).map((w) => renderWorkCard(w, t)).join("")
        : (R.renderErrorFallback ? R.renderErrorFallback(isId) : "");
    }
    if (w2) w2.innerHTML = works.slice(2, 4).map((w) => renderWorkCard(w, t)).join("");

    /* Articles list on Page 04 */
    const articles = store.articles || [];
    const aWrap = document.getElementById("articlesContainer");
    if (aWrap) {
      const readTxt = t.blog_read || "Read →";
      aWrap.innerHTML = R.renderArticleList ? R.renderArticleList(articles, readTxt, isId) : "";
    }

    renderArticle(currentArticleIdx);
    renderMobileReader(store, t, isId);
    loadLiveNowAndChangelog();
  }

  let cachedLiveNow = null;
  let cachedLiveChangelog = null;

  async function loadLiveNowAndChangelog() {
    const nowEl = document.getElementById("nowSummaryText");
    const clTable = document.getElementById("changelogTable");
    if (!nowEl && !clTable) return;
    const isId = currentLang === "id";

    const applyLive = () => {
      if (nowEl && cachedLiveNow) {
        const txt = isId ? (cachedLiveNow.body_id || cachedLiveNow.body_en) : (cachedLiveNow.body_en || cachedLiveNow.body_id);
        if (txt) nowEl.textContent = txt;
      }
      if (clTable && Array.isArray(cachedLiveChangelog) && cachedLiveChangelog.length && R.renderChangelogRows) {
        clTable.innerHTML = R.renderChangelogRows(cachedLiveChangelog, isId);
      }
    };

    if (cachedLiveNow || cachedLiveChangelog) {
      applyLive();
      return;
    }

    try {
      const [nowRes, clRes] = await Promise.all([
        fetch("/api/now"),
        fetch("/api/changelog")
      ]);
      if (nowRes.ok) {
        const d = await nowRes.json().catch(() => null);
        if (d && d.ok && d.now) cachedLiveNow = d.now;
      }
      if (clRes.ok) {
        const d = await clRes.json().catch(() => null);
        if (d && d.ok && Array.isArray(d.changelog)) cachedLiveChangelog = d.changelog;
      }
      applyLive();
    } catch {
      /* Offline/static preview keeps default HTML content cleanly */
    }
  }

  function renderMobileReader(store, t, isId) {
    const p = store.profile || {};
    const mName = document.getElementById("mobileProfileName");
    const mRole = document.getElementById("mobileProfileRole");
    const mBio = document.getElementById("mobileProfileBio");
    if (mName && p.name) mName.textContent = p.name;
    if (mRole) mRole.textContent = isId ? (p.role_id || p.role_en || "") : (p.role_en || "");
    if (mBio) mBio.textContent = isId ? (p.bio_id || p.bio_en || "") : (p.bio_en || "");

    const mWorks = document.getElementById("mobileWorksList");
    if (mWorks) {
      mWorks.innerHTML = (store.works || []).map((w) => {
        const desc = isId ? (w.desc_id || w.desc_en) : w.desc_en;
        return (
          '<article class="mobile-work-item">' +
          '<div class="work-head"><h3 class="work-title">' + escapeHtml(w.title) + '</h3>' +
          '<span class="work-meta">' + escapeHtml(w.year || "") + '</span></div>' +
          '<p class="work-desc">' + escapeHtml(desc) + '</p>' +
          '<div class="work-foot"><span class="work-stack-line">' + escapeHtml(w.stack) + '</span>' +
          (w.repoUrl ? '<a href="' + escapeHtml(w.repoUrl) + '" target="_blank" rel="noopener" class="text-link">' + escapeHtml(t.p_view || "Repo →") + '</a>' : '') +
          '</div></article>'
        );
      }).join("");
    }

    const mArticles = document.getElementById("mobileArticlesList");
    if (mArticles) {
      mArticles.innerHTML = (store.articles || []).map((a) => {
        const topic = isId ? (a.topic_id || a.topic_en) : a.topic_en;
        const title = isId ? (a.title_id || a.title_en) : a.title_en;
        const blocks = isId ? (a.body_id || a.body_en) : a.body_en;
        let bodyHtml = "";
        if (Array.isArray(blocks) && blocks.length) {
          bodyHtml = renderStructuredBlocks(blocks);
        } else {
          const left = sanitizeArticleHtml(isId ? (a.leftHtml_id || a.leftHtml_en) : a.leftHtml_en);
          const right = sanitizeArticleHtml(isId ? (a.rightHtml_id || a.rightHtml_en) : a.rightHtml_en);
          bodyHtml = left + right;
        }
        return (
          '<details class="mobile-article-item">' +
          '<summary><span class="note-meta" style="display:block;">' + escapeHtml(topic) + '</span>' + escapeHtml(title) + '</summary>' +
          '<div class="mobile-article-body">' + bodyHtml + '</div>' +
          '</details>'
        );
      }).join("");
    }
  }

  window.addEventListener("razorbook:content-ready", () => {
    renderDynamicContent();
    renderArticle(currentArticleIdx);
    renderMobileReader();
  });

  window.BookUtils = { sanitizeArticleHtml, renderStructuredBlocks };

  /* ── AUTO-FIT BOOK PAGES (Gentle scale down to 0.88 + graceful internal scroll fallback) ── */

  function fitBookPages() {
    const pages = document.querySelectorAll(".page-scroll");
    pages.forEach((page) => {
      page.classList.remove("is-overflowing");
      page.style.setProperty("--page-scale", "1");
      if (page.clientHeight <= 0) return;
      let scale = 1;
      let guard = 0;
      while (page.scrollHeight > page.clientHeight + 1 && scale > 0.88 && guard < 6) {
        scale = Number((scale - 0.025).toFixed(3));
        page.style.setProperty("--page-scale", String(scale));
        guard += 1;
      }
      if (page.scrollHeight > page.clientHeight + 2) {
        page.classList.add("is-overflowing");
      }
    });
  }

  function renderArticle(idx) {
    const store = getStoreData();
    const list = store.articles || [];
    if (!list.length) return;
    currentArticleIdx = Math.max(0, Math.min(list.length - 1, idx));
    const a = list[currentArticleIdx];
    const isId = currentLang === "id";

    const topicEl = document.getElementById("essayTopic");
    const topicRightEl = document.getElementById("essayTopicRight");
    const titleEl = document.getElementById("essayTitle");
    const leftEl = document.getElementById("essayBodyLeft");
    const rightEl = document.getElementById("essayBodyRight");

    const topic = isId ? (a.topic_id || a.topic_en) : a.topic_en;
    const title = isId ? (a.title_id || a.title_en) : a.title_en;

    /* Support both structured JSON blocks (preferred for Flask CRUD) and legacy HTML */
    const bodyBlocks = isId ? (a.body_id || a.body_en) : a.body_en;
    let leftMarkup = "";
    let rightMarkup = "";
    if (Array.isArray(bodyBlocks) && bodyBlocks.length) {
      const splitAt = Math.ceil(bodyBlocks.length / 2);
      leftMarkup = renderStructuredBlocks(bodyBlocks.slice(0, splitAt));
      rightMarkup = renderStructuredBlocks(bodyBlocks.slice(splitAt));
    } else {
      const leftHtml = isId ? (a.leftHtml_id || a.leftHtml_en) : a.leftHtml_en;
      const rightHtml = isId ? (a.rightHtml_id || a.rightHtml_en) : a.rightHtml_en;
      leftMarkup = sanitizeArticleHtml(leftHtml);
      rightMarkup = sanitizeArticleHtml(rightHtml);
    }

    if (topicEl) topicEl.textContent = topic || "";
    if (topicRightEl) topicRightEl.textContent = topic || "";
    if (titleEl) titleEl.textContent = title || "";
    if (leftEl) leftEl.innerHTML = leftMarkup;
    if (rightEl) rightEl.innerHTML = rightMarkup;

    requestAnimationFrame(fitBookPages);
  }

  function applyLang(lang) {
    const t = window.TRANSLATIONS && window.TRANSLATIONS[lang];
    if (!t) return;
    currentLang = lang;
    try { localStorage.setItem("lang", lang); } catch { /* ignore */ }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (t[key] !== undefined) {
        el.textContent = t[key];
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (t[key] !== undefined) {
        el.setAttribute("placeholder", t[key]);
      }
    });

    const langCode = document.getElementById("langCode");
    if (langCode) langCode.textContent = lang.toUpperCase();
    const mobileLangBtn = document.getElementById("mobileLangToggle");
    if (mobileLangBtn) mobileLangBtn.textContent = lang.toUpperCase();

    document.documentElement.lang = lang;
    updateThemeButtonLabel();
    renderDynamicContent();
    if (window.BookEngine) window.BookEngine.refreshCounter();
    requestAnimationFrame(fitBookPages);
  }

  let fitResizeTimer = null;
  window.addEventListener("resize", () => {
    if (fitResizeTimer) clearTimeout(fitResizeTimer);
    fitResizeTimer = setTimeout(fitBookPages, 120);
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(fitBookPages);
  }

  function initThemeAndLang() {
    const darkBtn = document.getElementById("darkToggle");
    applyTheme(currentTheme);
    if (darkBtn) {
      darkBtn.addEventListener("click", () => {
        applyTheme(currentTheme === "light" ? "dark" : "light");
      });
    }

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        applyLang(currentLang === "en" ? "id" : "en");
      });
    }
    const mobileDarkBtn = document.getElementById("mobileThemeToggle");
    if (mobileDarkBtn) {
      mobileDarkBtn.addEventListener("click", () => {
        applyTheme(currentTheme === "light" ? "dark" : "light");
      });
    }
    const mobileLangBtn = document.getElementById("mobileLangToggle");
    if (mobileLangBtn) {
      mobileLangBtn.addEventListener("click", () => {
        applyLang(currentLang === "en" ? "id" : "en");
      });
    }
    applyLang(currentLang);
  }

  /* ── REAL PAGE-TURN SFX (MP3, lightweight 2-slot pool instead of cloneNode per flip) ── */

  const pageTurnPool = [new Audio("assets/audio/page-turn.mp3"), new Audio("assets/audio/page-turn.mp3")];
  pageTurnPool.forEach((a) => { a.preload = "auto"; });
  let pageTurnIdx = 0;

  function playPageFlipSound(isCover) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      const sfx = pageTurnPool[pageTurnIdx % pageTurnPool.length];
      pageTurnIdx += 1;
      sfx.currentTime = 0;
      sfx.volume = isCover ? 0.65 : 0.5;
      sfx.playbackRate = isCover ? 0.88 : 1.0;
      sfx.play().catch(() => { /* ignore autoplay restriction */ });
    } catch { /* ignore audio errors */ }
  }

  /* ── 3D BOOK ENGINE (GSAP) ── */

  function initBookEngine() {
    const book = document.getElementById("book3d");
    const bookMotion = document.getElementById("bookMotion");
    const stage = document.getElementById("bookStage");
    if (!book) return;

    const gsap = window.gsap;
    const leaves = Array.from(book.querySelectorAll(".book-leaf"));
    const stackLeft = document.getElementById("stackLeft");
    const stackRight = document.getElementById("stackRight");
    const counter = document.getElementById("pageCounter");
    const prevBtn = document.getElementById("prevPageBtn");
    const nextBtn = document.getElementById("nextPageBtn");
    const progressFill = document.getElementById("readingProgressFill");
    const bookRibbon = document.getElementById("bookRibbon");
    const ribbonGroup = document.getElementById("ribbonGroup");
    const ribbonBodyPath = document.getElementById("ribbonBodyPath");
    const ribbonShadePath = document.getElementById("ribbonShadePath");
    const ribbonHighlightPath = document.getElementById("ribbonHighlightPath");
    const coverSheen = document.getElementById("coverSheen");
    const backCoverSheen = document.getElementById("backCoverSheen");
    const coverCastShadow = document.getElementById("coverCastShadow");
    const deskShadow = book.querySelector(".book-desk-shadow");
    const outroStage = document.getElementById("outroStage");
    const scrollToOutroBtn = document.getElementById("scrollToOutroBtn");
    const outroBackBookBtn = document.getElementById("outroBackBookBtn");
    const outroFrontCoverBtn = document.getElementById("outroFrontCoverBtn");
    const maxSpread = 5;

    let currentSpread = 0;
    let isFlipping = false;
    let queuedSpread = null;
    let isOutroOpen = false;
    let isOutroAnimating = false;
    let floatTween = null;

    const SPREAD_HASHES = ["#cover", "#works", "#notes", "#essay", "#support", "#back"];
    const HASH_TO_SPREAD = {
      "#cover": 0,
      "#works": 1,
      "#notes": 2,
      "#essay": 3,
      "#support": 4,
      "#back": 5
    };

    function syncUrlHash(hash, replace) {
      if (!window.history || !window.history.pushState) return;
      if (window.location.hash === hash) return;
      try {
        if (replace) window.history.replaceState({ hash }, "", hash);
        else window.history.pushState({ hash }, "", hash);
      } catch { /* ignore file:// restrictions */ }
    }

    const isMobile = () => window.innerWidth <= 720;
    const isReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Matter.js Real Multi-Link Constraint Silk Ribbon Physics */
    let isDraggingRibbon = false;
    let swayRibbon = () => { };
    let syncRibbonTuck = () => { };

    if (bookRibbon && ribbonBodyPath && window.Matter && !isReduced()) {
      const { Engine, World, Bodies, Body, Constraint } = window.Matter;
      const engine = Engine.create({
        positionIterations: 6,
        velocityIterations: 4,
        constraintIterations: 3
      });
      engine.gravity.x = 0;
      engine.gravity.y = 1.25;

      const BASE_X = 28;
      const TOTAL_LEN = 758;
      const SEGMENTS = 9;
      const SEG_LEN = TOTAL_LEN / SEGMENTS;
      const HW = 6.5;
      const NOTCH = 14;

      const nodes = [];
      for (let i = 0; i <= SEGMENTS; i++) {
        const isTop = i === 0;
        const body = Bodies.circle(BASE_X, i * SEG_LEN, 6, {
          isStatic: isTop,
          frictionAir: 0.048,
          density: 0.0022,
          collisionFilter: { mask: 0 }
        });
        nodes.push(body);
        World.add(engine.world, body);

        if (i > 0) {
          World.add(
            engine.world,
            Constraint.create({
              bodyA: nodes[i - 1],
              bodyB: body,
              length: SEG_LEN,
              stiffness: 0.96,
              damping: 0.08
            })
          );
        }
        /* Subtle skip-1 bending constraint for realistic satin cloth body */
        if (i > 1) {
          World.add(
            engine.world,
            Constraint.create({
              bodyA: nodes[i - 2],
              bodyB: body,
              length: SEG_LEN * 2,
              stiffness: 0.035,
              damping: 0.06
            })
          );
        }
      }

      let dragConstraint = null;
      let rafId = null;
      let lastTs = 0;
      let stillFrames = 0;

      function renderMatterRibbon() {
        const leftPts = [];
        const rightPts = [];
        const midPts = [];

        for (let i = 0; i < nodes.length; i++) {
          const p = nodes[i].position;
          const prev = nodes[Math.max(0, i - 1)].position;
          const next = nodes[Math.min(nodes.length - 1, i + 1)].position;
          let tx = next.x - prev.x;
          let ty = next.y - prev.y;
          const len = Math.hypot(tx, ty) || 1;
          tx /= len;
          ty /= len;

          /* Perpendicular normal pointing right of downward tangent */
          const nx = ty;
          const ny = -tx;

          leftPts.push({ x: p.x - nx * HW, y: p.y - ny * HW });
          rightPts.push({ x: p.x + nx * HW, y: p.y + ny * HW });
          midPts.push({ x: p.x, y: p.y });
        }

        /* Tip swallowtail notch aligned with final link tangent */
        const tip = nodes[nodes.length - 1].position;
        const beforeTip = nodes[nodes.length - 2].position;
        let tdx = tip.x - beforeTip.x;
        let tdy = tip.y - beforeTip.y;
        const tlen = Math.hypot(tdx, tdy) || 1;
        tdx /= tlen;
        tdy /= tlen;
        const notchX = (tip.x - tdx * NOTCH).toFixed(1);
        const notchY = (tip.y - tdy * NOTCH).toFixed(1);

        const buildSmoothSide = (pts, forwardDir) => {
          const ordered = forwardDir ? pts : pts.slice().reverse();
          let seg = "";
          for (let i = 1; i < ordered.length - 1; i++) {
            const mx = ((ordered[i].x + ordered[i + 1].x) * 0.5).toFixed(1);
            const my = ((ordered[i].y + ordered[i + 1].y) * 0.5).toFixed(1);
            seg += " Q " + ordered[i].x.toFixed(1) + "," + ordered[i].y.toFixed(1) + " " + mx + "," + my;
          }
          const last = ordered[ordered.length - 1];
          seg += " L " + last.x.toFixed(1) + "," + last.y.toFixed(1);
          return seg;
        };

        const bodyD =
          "M " + leftPts[0].x.toFixed(1) + "," + leftPts[0].y.toFixed(1) +
          buildSmoothSide(leftPts, true) +
          " L " + notchX + "," + notchY +
          " L " + rightPts[rightPts.length - 1].x.toFixed(1) + "," + rightPts[rightPts.length - 1].y.toFixed(1) +
          buildSmoothSide(rightPts, false) +
          " Z";

        const hlPts = midPts.slice(0, -1).concat([{ x: Number(notchX), y: Number(notchY) }]);
        const hlD =
          "M " + hlPts[0].x.toFixed(1) + "," + hlPts[0].y.toFixed(1) +
          buildSmoothSide(hlPts, true);

        ribbonBodyPath.setAttribute("d", bodyD);
        if (ribbonShadePath) ribbonShadePath.setAttribute("d", bodyD);
        if (ribbonHighlightPath) ribbonHighlightPath.setAttribute("d", hlD);
      }

      function stepPhysics(ts) {
        if (document.hidden || isOutroOpen || currentSpread === maxSpread || window.innerWidth <= 860) {
          rafId = null;
          lastTs = 0;
          return;
        }
        if (!lastTs) lastTs = ts;
        const dt = Math.min(20, Math.max(8, ts - lastTs));
        lastTs = ts;

        Engine.update(engine, dt);
        renderMatterRibbon();

        /* Pause loop cleanly when settled straight at rest (0% idle CPU) */
        if (!isDraggingRibbon) {
          let energy = 0;
          for (let i = 1; i < nodes.length; i++) {
            const v = nodes[i].velocity;
            const driftX = Math.abs(nodes[i].position.x - BASE_X);
            energy += Math.hypot(v.x, v.y) + driftX * 0.015;
          }
          if (energy < 0.08) stillFrames += 1;
          else stillFrames = 0;

          if (stillFrames > 35) {
            rafId = null;
            lastTs = 0;
            stillFrames = 0;
            return;
          }
        } else {
          stillFrames = 0;
        }

        rafId = requestAnimationFrame(stepPhysics);
      }

      function wakePhysics() {
        if (document.hidden || isOutroOpen || currentSpread === maxSpread || window.innerWidth <= 860) return;
        stillFrames = 0;
        if (!rafId) {
          lastTs = 0;
          rafId = requestAnimationFrame(stepPhysics);
        }
      }

      document.addEventListener("visibilitychange", () => {
        if (document.hidden && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
          lastTs = 0;
        }
      });

      let isTucked = true;
      let tuckPin = null;

      syncRibbonTuck = (spread) => {
        const tucked = spread !== 4;
        isTucked = tucked;
        bookRibbon.classList.toggle("is-tucked", tucked);
        if (ribbonGroup) {
          if (tucked) ribbonGroup.setAttribute("clip-path", "url(#ribbonTuckClip)");
          else ribbonGroup.removeAttribute("clip-path");
        }

        /* Release any active drag cleanly if user turns page mid-drag */
        if (isDraggingRibbon && dragConstraint) {
          isDraggingRibbon = false;
          bookRibbon.classList.remove("is-dragging");
          World.remove(engine.world, dragConstraint);
          dragConstraint = null;
        }

        /* Hold node 13 at bottom edge via a soft Constraint (never corrupt mass via setStatic!) */
        if (tucked && !tuckPin) {
          tuckPin = Constraint.create({
            pointA: { x: BASE_X, y: (SEGMENTS - 1) * SEG_LEN },
            bodyB: nodes[SEGMENTS - 1],
            length: 0,
            stiffness: 0.85,
            damping: 0.25
          });
          World.add(engine.world, tuckPin);
        } else if (!tucked && tuckPin) {
          World.remove(engine.world, tuckPin);
          tuckPin = null;
        }
        wakePhysics();
      };

      swayRibbon = (forward) => {
        if (isDraggingRibbon) return;
        const dir = forward ? 1 : -1;
        const startIdx = isTucked ? SEGMENTS : 4;
        for (let i = startIdx; i < nodes.length; i++) {
          const weight = (i / nodes.length) * (isTucked ? 0.0036 : 0.0024);
          Body.applyForce(nodes[i], nodes[i].position, { x: dir * weight, y: 0 });
        }
        wakePhysics();
      };

      const toWorldPoint = (clientX, clientY) => {
        const rect = bookRibbon.getBoundingClientRect();
        const sx = rect.width ? 56 / rect.width : 1;
        const sy = rect.height ? 760 / rect.height : 1;
        const x = Math.max(-220, Math.min(280, (clientX - rect.left) * sx));
        const minY = isTucked ? 720 : 20;
        const maxY = isTucked ? 820 : 860;
        const y = Math.max(minY, Math.min(maxY, (clientY - rect.top) * sy));
        return { x, y };
      };

      ribbonBodyPath.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        isDraggingRibbon = true;
        bookRibbon.classList.add("is-dragging");

        const pt = toWorldPoint(e.clientX, e.clientY);
        /* Pick the nearest movable chain node along the silk ribbon */
        const minNodeIdx = isTucked ? SEGMENTS : 2;
        let nearest = nodes[nodes.length - 1];
        let bestDist = Infinity;
        for (let i = minNodeIdx; i < nodes.length; i++) {
          const d = Math.hypot(nodes[i].position.x - pt.x, nodes[i].position.y - pt.y);
          if (d < bestDist) {
            bestDist = d;
            nearest = nodes[i];
          }
        }

        if (dragConstraint) World.remove(engine.world, dragConstraint);
        dragConstraint = Constraint.create({
          pointA: { x: pt.x, y: pt.y },
          bodyB: nearest,
          length: 0,
          stiffness: 0.24,
          damping: 0.14
        });
        World.add(engine.world, dragConstraint);
        try { ribbonBodyPath.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        wakePhysics();
      });

      ribbonBodyPath.addEventListener("pointermove", (e) => {
        if (!isDraggingRibbon || !dragConstraint) return;
        e.stopPropagation();
        const pt = toWorldPoint(e.clientX, e.clientY);
        dragConstraint.pointA.x = pt.x;
        dragConstraint.pointA.y = pt.y;
      });

      const releaseRibbon = (e) => {
        if (!isDraggingRibbon) return;
        isDraggingRibbon = false;
        bookRibbon.classList.remove("is-dragging");
        if (dragConstraint) {
          World.remove(engine.world, dragConstraint);
          dragConstraint = null;
        }
        try {
          if (e && e.pointerId !== undefined) ribbonBodyPath.releasePointerCapture(e.pointerId);
        } catch { /* ignore */ }
        wakePhysics();
      };

      ribbonBodyPath.addEventListener("pointerup", releaseRibbon);
      ribbonBodyPath.addEventListener("pointercancel", releaseRibbon);
      ribbonBodyPath.addEventListener("click", (e) => e.stopPropagation());
    }

    function startFloat() {
      if (!bookMotion || isReduced() || isMobile()) return;
      bookMotion.classList.add("is-cover");
    }

    function stopFloat() {
      if (!bookMotion) return;
      bookMotion.classList.remove("is-cover");
    }

    function applyRestingZIndices(spread) {
      leaves.forEach((leaf, i) => {
        leaf.style.zIndex = i < spread ? String(10 + i) : String(30 - i);
      });
    }

    function updateStacks(spread) {
      if (stackLeft) {
        stackLeft.style.width = spread === 0 ? "0px" : (4 + Math.min(spread, 4) * 3) + "px";
      }
      if (stackRight) {
        stackRight.style.width = spread === maxSpread ? "0px" : (4 + Math.max(0, 4 - spread) * 3) + "px";
      }
    }

    function refreshCounter() {
      const t = (window.TRANSLATIONS && window.TRANSLATIONS[currentLang]) || {};
      const labels = [
        t.counter_0 || "Cover",
        "pp. 01 – 02",
        "pp. 03 – 04",
        "pp. 05 – 06",
        "pp. 07 – 08",
        t.counter_5 || "Back Cover"
      ];
      if (counter) {
        counter.textContent = isOutroOpen ? (t.counter_outro || "Let's Talk") : (labels[currentSpread] || "");
      }
      if (prevBtn) {
        const prevDisabled = !isOutroOpen && currentSpread === 0;
        prevBtn.disabled = prevDisabled;
        prevBtn.setAttribute("aria-disabled", String(prevDisabled));
        prevBtn.style.opacity = prevDisabled ? "0.35" : "1";
      }
      if (nextBtn) {
        const nextDisabled = isOutroOpen;
        nextBtn.disabled = nextDisabled;
        nextBtn.setAttribute("aria-disabled", String(nextDisabled));
        nextBtn.style.opacity = nextDisabled ? "0.35" : "1";
      }

      const activeTabSpread = Math.min(currentSpread, 4);
      document.querySelectorAll(".chapter-tab").forEach((tab) => {
        const active = !isOutroOpen && Number(tab.dataset.spread) === activeTabSpread;
        tab.classList.toggle("is-active", active);
        if (active) tab.setAttribute("aria-current", "page");
        else tab.removeAttribute("aria-current");
      });

      if (window.ChapterNav && !isOutroOpen) window.ChapterNav.moveTo(activeTabSpread);

      const deskShell = document.querySelector(".desk-shell");
      if (deskShell) {
        deskShell.classList.toggle("is-reading", !isOutroOpen && currentSpread > 0 && currentSpread < maxSpread);
      }

      if (progressFill) {
        const pct = isOutroOpen ? 100 : Math.round((currentSpread / maxSpread) * 100);
        if (gsap && !isReduced()) {
          gsap.to(progressFill, {
            width: pct + "%",
            duration: 0.72,
            ease: "power3.out",
            overwrite: "auto"
          });
        } else {
          progressFill.style.width = pct + "%";
        }
      }
    }

    function positionBook(spread, instant, isCoverTransition) {
      const frontClosed = spread === 0;
      const backClosed = spread === maxSpread;
      const anyClosed = frontClosed || backClosed;

      const targetXPercent = isMobile() ? 0 : (frontClosed ? -25 : (backClosed ? 25 : 0));
      const targetRotX = isMobile() ? 0 : (anyClosed ? 6 : 0);
      const targetRotY = isMobile() ? 0 : (frontClosed ? -10 : (backClosed ? 10 : 0));

      if (anyClosed) {
        if (instant) {
          book.classList.toggle("is-closed", frontClosed);
          book.classList.toggle("is-back-closed", backClosed);
        }
      } else {
        stopFloat();
        if (instant) {
          book.classList.remove("is-closed");
          book.classList.remove("is-back-closed");
        }
      }

      if (!gsap || instant || isReduced()) {
        if (gsap) {
          gsap.set(book, { xPercent: targetXPercent, rotateX: targetRotX, rotateY: targetRotY });
        } else {
          book.style.transform = "translateX(" + targetXPercent + "%)";
        }
        if (anyClosed && !isOutroOpen) startFloat();
        return;
      }

      gsap.to(book, {
        xPercent: targetXPercent,
        rotateX: targetRotX,
        rotateY: targetRotY,
        duration: isCoverTransition ? 1.25 : 1.05,
        ease: isCoverTransition ? "power2.inOut" : "power3.inOut",
        overwrite: "auto",
        onComplete: () => {
          if ((currentSpread === 0 || currentSpread === maxSpread) && !isFlipping && !isOutroOpen) startFloat();
        }
      });
    }

    /* ── GSAP CAMERA PAN: BACK COVER -> LEAVE A NOTE POSTCARD ── */

    function enterOutro(fromPopState) {
      if (!outroStage || isOutroOpen || isOutroAnimating || isFlipping) return;
      isOutroOpen = true;
      isOutroAnimating = true;
      stopFloat();
      if (backCoverSheen) backCoverSheen.style.opacity = "0";
      if (!fromPopState) syncUrlHash("#note", false);
      refreshCounter();

      outroStage.classList.add("is-active");
      outroStage.setAttribute("aria-hidden", "false");

      if (!gsap || isReduced()) {
        if (stage) stage.style.opacity = "0";
        outroStage.style.opacity = "1";
        isOutroAnimating = false;
        return;
      }

      const card = outroStage.querySelector(".postcard");
      const postmark = outroStage.querySelector(".postmark");
      const postage = outroStage.querySelector(".postage-box");

      const tl = gsap.timeline({
        onComplete: () => {
          isOutroAnimating = false;
        }
      });

      tl.to(stage, { y: "-82vh", scale: 0.9, opacity: 0, duration: 0.72, ease: "power3.inOut" }, 0)
        .fromTo(outroStage, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power2.out" }, 0.14);

      if (card) {
        tl.fromTo(card, { opacity: 0, y: 42, rotation: -1.6, scale: 0.94 }, { opacity: 1, y: 0, rotation: 0, scale: 1, duration: 0.68, ease: "power3.out" }, 0.16);
      }
      if (postage) {
        tl.fromTo(postage, { opacity: 0, scale: 0.7, y: -10 }, { opacity: 1, scale: 1, y: 0, duration: 0.34, ease: "back.out(1.8)" }, 0.52);
      }
      if (postmark) {
        tl.fromTo(postmark, { opacity: 0, scale: 2.1, rotation: -28 }, { opacity: 1, scale: 1, rotation: -11, duration: 0.36, ease: "back.out(2.1)" }, 0.64);
      }
    }

    function exitOutro(afterSpread, fromPopState) {
      if (!outroStage || !isOutroOpen || isOutroAnimating) return;
      isOutroOpen = false;
      isOutroAnimating = true;
      outroStage.setAttribute("aria-hidden", "true");
      if (!fromPopState && typeof afterSpread !== "number") {
        syncUrlHash(SPREAD_HASHES[currentSpread] || "#back", false);
      }
      refreshCounter();

      const finish = () => {
        outroStage.classList.remove("is-active");
        isOutroAnimating = false;
        if (typeof afterSpread === "number" && afterSpread !== currentSpread) {
          goToSpread(afterSpread, fromPopState);
        } else if (currentSpread === 0 || currentSpread === maxSpread) {
          startFloat();
        }
      };

      if (!gsap || isReduced()) {
        if (stage) stage.style.opacity = "1";
        outroStage.style.opacity = "0";
        finish();
        return;
      }

      const tl = gsap.timeline({ onComplete: finish });
      tl.to(outroStage, { opacity: 0, y: 60, duration: 0.42, ease: "power2.in" }, 0)
        .to(stage, { y: 0, scale: 1, opacity: 1, duration: 0.72, ease: "power3.out" }, 0.1);
    }

    function goToSpread(target, fromPopState) {
      target = Math.max(0, Math.min(maxSpread, target));
      if (isOutroOpen) {
        exitOutro(target, fromPopState);
        return;
      }
      if (isFlipping) {
        /* 1-step navigation queue so rapid clicks never feel dropped */
        queuedSpread = target;
        return;
      }
      if (target === currentSpread) return;

      const from = currentSpread;
      const forward = target > from;
      currentSpread = target;
      /* Freeze cover motion before any leaf flip, including the back cover. */
      stopFloat();
      if (!fromPopState) syncUrlHash(SPREAD_HASHES[target] || "#cover", false);

      if (coverSheen && target !== 0) coverSheen.style.opacity = "0";
      if (backCoverSheen && target !== maxSpread) backCoverSheen.style.opacity = "0";
      if (target === 4) syncRibbonTuck(target);
      swayRibbon(forward);

      const isCoverTransition =
        (from === 0 && target > 0) ||
        (target === 0 && from > 0) ||
        (from === maxSpread && target < maxSpread) ||
        (target === maxSpread && from < maxSpread);

      updateStacks(target);
      refreshCounter();
      positionBook(target, false, isCoverTransition);

      if (!gsap || isReduced()) {
        book.classList.toggle("is-closed", target === 0);
        book.classList.toggle("is-back-closed", target === maxSpread);
        leaves.forEach((leaf, i) => {
          const rot = i < target ? -180 : 0;
          if (gsap) gsap.set(leaf, { rotateY: rot });
          else leaf.style.transform = "rotateY(" + rot + "deg)";
        });
        applyRestingZIndices(target);
        syncRibbonTuck(target);
        return;
      }

      isFlipping = true;
      book.classList.add("is-flipping");

      const indices = [];
      if (forward) {
        for (let i = from; i < target; i++) indices.push(i);
      } else {
        for (let i = from - 1; i >= target; i--) indices.push(i);
      }

      const tl = gsap.timeline({
        onComplete: () => {
          applyRestingZIndices(target);
          syncRibbonTuck(target);
          book.classList.remove("is-flipping");
          book.classList.toggle("is-closed", target === 0);
          book.classList.toggle("is-back-closed", target === maxSpread);
          isFlipping = false;
          if (queuedSpread !== null && queuedSpread !== currentSpread) {
            const nextQueued = queuedSpread;
            queuedSpread = null;
            goToSpread(nextQueued);
            return;
          }
          queuedSpread = null;
          if (target === 0 || target === maxSpread) startFloat();
        }
      });

      indices.forEach((leafIdx, step) => {
        const leaf = leaves[leafIdx];
        const glazes = leaf.querySelectorAll(".leaf-glaze");
        const isFrontCover = leafIdx === 0;
        const isBackCover = leafIdx === leaves.length - 1;
        const isHardcover = isFrontCover || isBackCover;
        const startAt = step * 0.16;

        tl.call(() => {
          leaf.style.zIndex = String(50 + step);
          playPageFlipSound(isHardcover);
        }, null, startAt);

        if (isHardcover) {
          const liftDur = forward ? 0.56 : 0.54;
          const landDur = forward ? 0.78 : 0.66;
          const totalDur = liftDur + landDur;

          if (isFrontCover) {
            tl.call(() => {
              book.classList.toggle("is-closed", !forward);
            }, null, startAt + liftDur + 0.04);
          } else if (isBackCover) {
            tl.call(() => {
              book.classList.toggle("is-back-closed", forward);
            }, null, startAt + liftDur + 0.04);
          }

          if (forward) {
            tl.to(leaf, { rotateY: -84, duration: liftDur, ease: "power2.in" }, startAt);
            tl.to(leaf, { rotateY: -180, duration: landDur, ease: "power3.out" }, startAt + liftDur);

            if (isFrontCover && coverCastShadow) {
              tl.fromTo(
                coverCastShadow,
                { opacity: 0.75, scaleX: 1 },
                { opacity: 0.34, scaleX: 0.62, duration: liftDur, ease: "power1.in" },
                startAt
              ).to(
                coverCastShadow,
                { opacity: 0, scaleX: 0.2, duration: landDur * 0.75, ease: "power2.out" },
                startAt + liftDur
              );
            }

          } else {
            tl.to(leaf, { rotateY: -94, duration: liftDur, ease: "power2.in" }, startAt);
            tl.to(leaf, { rotateY: 0, duration: landDur, ease: "power2.out" }, startAt + liftDur);

            if (isFrontCover && coverCastShadow) {
              tl.fromTo(
                coverCastShadow,
                { opacity: 0, scaleX: 0.25 },
                { opacity: 0.42, scaleX: 0.72, duration: liftDur, ease: "power1.in" },
                startAt
              ).to(
                coverCastShadow,
                { opacity: 0.82, scaleX: 1, duration: landDur * 0.85, ease: "power2.in" },
                startAt + liftDur
              ).set(coverCastShadow, { opacity: 0 }, startAt + totalDur);
            }

          }

          if (deskShadow) {
            tl.to(deskShadow, { opacity: 0.74, duration: liftDur, ease: "sine.inOut" }, startAt)
              .to(deskShadow, { opacity: 1, duration: landDur, ease: "power2.out" }, startAt + liftDur);
          }

          tl.to(glazes, { opacity: 0.88, duration: liftDur, ease: "power1.in" }, startAt)
            .to(glazes, { opacity: 0, duration: landDur, ease: "power1.out" }, startAt + liftDur);
        } else {
          const dur = 0.95;
          tl.to(leaf, {
            rotateY: forward ? -180 : 0,
            duration: dur,
            ease: "power2.inOut"
          }, startAt);

          tl.to(glazes, {
            opacity: 0.85,
            duration: dur * 0.45,
            ease: "power1.in"
          }, startAt);

          tl.to(glazes, {
            opacity: 0,
            duration: dur * 0.55,
            ease: "power1.out"
          }, startAt + dur * 0.45);
        }
      });
    }

    /* Initial layout (support direct hash like #cover, #works, #notes, #essay, #support, #back, #note) */
    const initHash = window.location.hash.toLowerCase();
    const startOutro = initHash === "#note";
    const startSpread = startOutro ? maxSpread : (HASH_TO_SPREAD[initHash] ?? 0);
    currentSpread = startSpread;
    if (!initHash) syncUrlHash(SPREAD_HASHES[startSpread], true);

    leaves.forEach((leaf, i) => {
      const rot = i < startSpread ? -180 : 0;
      if (gsap) gsap.set(leaf, { rotateY: rot });
      else leaf.style.transform = "rotateY(" + rot + "deg)";
    });
    applyRestingZIndices(startSpread);
    syncRibbonTuck(startSpread);
    updateStacks(startSpread);
    positionBook(startSpread, true);
    refreshCounter();
    if (startOutro) enterOutro(true);

    /* Sync browser Back / Forward buttons with book spreads & outro */
    window.addEventListener("popstate", () => {
      const h = window.location.hash.toLowerCase();
      if (h === "#note") {
        if (currentSpread !== maxSpread) goToSpread(maxSpread, true);
        setTimeout(() => enterOutro(true), 80);
        return;
      }
      const nextSpread = HASH_TO_SPREAD[h] ?? 0;
      if (isOutroOpen) {
        exitOutro(nextSpread, true);
      } else {
        goToSpread(nextSpread, true);
      }
    });

    /* Interactive 3D tilt + soft hardcover sheen when closed (Front Cover 0 or Back Cover 5) */
    if (gsap && stage && !isReduced()) {
      const quickRotY = gsap.quickTo(book, "rotateY", { duration: 0.5, ease: "power2.out" });
      const quickRotX = gsap.quickTo(book, "rotateX", { duration: 0.5, ease: "power2.out" });

      stage.addEventListener("pointermove", (e) => {
        const onClosedCover = currentSpread === 0 || currentSpread === maxSpread;
        if (isMobile() || isFlipping || !onClosedCover || isDraggingRibbon || isOutroOpen) return;
        const rect = stage.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        const baseY = currentSpread === 0 ? -10 : 10;
        quickRotY(baseY + nx * 16);
        quickRotX(6 - ny * 10);

        const activeSheen = currentSpread === 0 ? coverSheen : backCoverSheen;
        if (activeSheen) {
          const sx = Math.round(((nx + 1) / 2) * 100);
          const sy = Math.round(((ny + 1) / 2) * 100);
          const angle = Math.round(115 + nx * 24 - ny * 12);
          activeSheen.style.setProperty("--sheen-x", sx + "%");
          activeSheen.style.setProperty("--sheen-y", sy + "%");
          activeSheen.style.setProperty("--sheen-angle", angle + "deg");
          activeSheen.style.opacity = "0.45";
        }
      });

      stage.addEventListener("pointerleave", () => {
        const onClosedCover = currentSpread === 0 || currentSpread === maxSpread;
        if (isMobile() || isFlipping || !onClosedCover || isOutroOpen) return;
        quickRotY(currentSpread === 0 ? -10 : 10);
        quickRotX(6);
        if (coverSheen) coverSheen.style.opacity = "0";
        if (backCoverSheen) backCoverSheen.style.opacity = "0";
      });
    }

    if (scrollToOutroBtn) scrollToOutroBtn.addEventListener("click", (e) => { e.stopPropagation(); enterOutro(); });
    if (outroBackBookBtn) outroBackBookBtn.addEventListener("click", () => exitOutro());
    if (outroFrontCoverBtn) outroFrontCoverBtn.addEventListener("click", () => exitOutro(0));

    const pcFrontCoverBtn = document.getElementById("pcFrontCoverBtn");
    if (pcFrontCoverBtn) pcFrontCoverBtn.addEventListener("click", () => exitOutro(0));

    /* Postcard submit -> Flask POST /api/postcard (with automatic mailto fallback if run statically) */
    const postcardForm = document.getElementById("postcardForm");
    if (postcardForm) {
      const pcStatus = document.getElementById("pcStatus");
      const pcSubmitBtn = document.getElementById("pcSubmitBtn");

      postcardForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const nameEl = document.getElementById("pcName");
        const msgEl = document.getElementById("pcMsg");
        const name = (nameEl?.value || "").trim();
        const message = (msgEl?.value || "").trim();
        if (!name || !message) return;

        const isId = currentLang === "id";
        if (pcStatus) {
          pcStatus.classList.remove("is-error");
          pcStatus.textContent = isId ? "Mengirim kartu pos..." : "Sending postcard...";
        }
        if (pcSubmitBtn) pcSubmitBtn.disabled = true;

        try {
          const res = await fetch("/api/postcard", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, message })
          });
          if (res.status === 404 || res.status === 405) {
            throw new Error("STATIC_PREVIEW");
          }
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.ok) {
            if (pcStatus) {
              pcStatus.classList.add("is-error");
              pcStatus.textContent = data.error || (isId ? "Gagal mengirim kartu pos. Coba lagi." : "Failed to send postcard. Please try again.");
            }
            return;
          }

          if (pcStatus) {
            pcStatus.classList.remove("is-error");
            pcStatus.textContent = isId
              ? "Kartu pos terkirim & tersimpan! Terima kasih ✉️"
              : "Postcard sent & saved! Thank you ✉️";
          }
          if (nameEl) nameEl.value = "";
          if (msgEl) msgEl.value = "";
        } catch (err) {
          if (err && err.message !== "STATIC_PREVIEW") {
            if (pcStatus) {
              pcStatus.classList.add("is-error");
              pcStatus.textContent = isId
                ? "Koneksi gagal. Membuka aplikasi email sebagai alternatif..."
                : "Network unavailable. Opening your email app as fallback...";
            }
          } else if (pcStatus) {
            pcStatus.textContent = isId
              ? "Membuka aplikasi email..."
              : "Opening your email app...";
          }
          const subject = encodeURIComponent("Postcard from " + name + " (razorcode.xyz)");
          const body = encodeURIComponent("Hi Hafid,\n\n" + message + "\n\n— " + name);
          window.location.href = "mailto:hafid16206@gmail.com?subject=" + subject + "&body=" + body;
        } finally {
          if (pcSubmitBtn) pcSubmitBtn.disabled = false;
        }
      });
    }

    /* Click handlers: cover only opens on Open Book button or non-interactive cover area */
    const frontCover = document.getElementById("frontCoverFace");
    if (frontCover) {
      frontCover.addEventListener("click", (e) => {
        if (e.target.closest("a, button:not(#openBookBtn), input, textarea, select")) return;
        goToSpread(1);
      });
    }

    document.addEventListener("click", (e) => {
      const articleBtn = e.target.closest("[data-article]");
      if (articleBtn) {
        renderArticle(Number(articleBtn.dataset.article) || 0);
        goToSpread(3);
        return;
      }
      const spreadBtn = e.target.closest("[data-spread]");
      if (spreadBtn) {
        goToSpread(Number(spreadBtn.dataset.spread));
        return;
      }
      const turnBtn = e.target.closest("[data-turn]");
      if (turnBtn) {
        if (turnBtn.dataset.turn === "next") goToSpread(currentSpread + 1);
        else goToSpread(currentSpread - 1);
      }
    });

    if (prevBtn) prevBtn.addEventListener("click", () => (isOutroOpen ? exitOutro() : goToSpread(currentSpread - 1)));
    if (nextBtn) nextBtn.addEventListener("click", () => {
      if (isOutroOpen) return;
      if (currentSpread === maxSpread) enterOutro();
      else goToSpread(currentSpread + 1);
    });

    /* Mouse wheel / trackpad scroll up & down to open, flip pages, close to back cover, and pan into Outro */
    let lastWheelTurn = 0;
    const handleDeskWheel = (e) => {
      if (Math.abs(e.deltaY) < 18 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;

      /* If scrolling inside an overflowing page, let internal scroll finish before flipping */
      const scrollBox = e.target && e.target.closest ? e.target.closest(".page-scroll.is-overflowing") : null;
      if (scrollBox) {
        const atTop = scrollBox.scrollTop <= 1;
        const atBottom = scrollBox.scrollTop + scrollBox.clientHeight >= scrollBox.scrollHeight - 2;
        if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) return;
      }

      e.preventDefault();
      const now = Date.now();
      if (isFlipping || isOutroAnimating || now - lastWheelTurn < 650) return;
      lastWheelTurn = now;

      if (e.deltaY > 0) {
        if (isOutroOpen) return;
        if (currentSpread === maxSpread) enterOutro();
        else goToSpread(currentSpread + 1);
      } else {
        if (isOutroOpen) exitOutro();
        else goToSpread(currentSpread - 1);
      }
    };

    if (stage) stage.addEventListener("wheel", handleDeskWheel, { passive: false });
    if (outroStage) outroStage.addEventListener("wheel", handleDeskWheel, { passive: false });

    /* Mobile / touch horizontal swipe to flip pages */
    let touchStartX = 0;
    let touchStartY = 0;
    if (stage) {
      stage.addEventListener("touchstart", (e) => {
        if (e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });

      stage.addEventListener("touchend", (e) => {
        if (!e.changedTouches || e.changedTouches.length !== 1) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0) goToSpread(currentSpread + 1);
          else goToSpread(currentSpread - 1);
        }
      }, { passive: true });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || (e.key === "ArrowDown" && currentSpread === maxSpread)) {
        if (!isOutroOpen && currentSpread === maxSpread) enterOutro();
        else if (!isOutroOpen) goToSpread(currentSpread + 1);
      } else if (e.key === "ArrowLeft" || (e.key === "ArrowUp" && isOutroOpen)) {
        if (isOutroOpen) exitOutro();
        else goToSpread(currentSpread - 1);
      } else if ((e.key === "Enter" || e.key === " ") && currentSpread === 0 && !isOutroOpen) {
        e.preventDefault();
        goToSpread(1);
      }
    });

    window.addEventListener("resize", () => positionBook(currentSpread, true));

    window.BookEngine = { goToSpread, refreshCounter };
  }

  /* ── COLORFUL GSAP CHAPTER NAV (Top-Left Tabs) ── */

  function initChapterNav() {
    const nav = document.querySelector(".desk-chapters");
    if (!nav) return;
    const tabs = Array.from(nav.querySelectorAll(".chapter-tab"));
    if (!tabs.length) return;

    const gsap = window.gsap;
    const palette = [
      { color: "#4285f4", bg: "rgba(66, 133, 244, 0.14)" },
      { color: "#34a853", bg: "rgba(52, 168, 83, 0.14)" },
      { color: "#8b5cf6", bg: "rgba(139, 92, 246, 0.15)" },
      { color: "#ea4335", bg: "rgba(234, 67, 53, 0.14)" },
      { color: "#ec4899", bg: "rgba(236, 72, 153, 0.14)" }
    ];

    const indicator = document.createElement("span");
    indicator.className = "chapter-indicator";
    indicator.setAttribute("aria-hidden", "true");
    nav.insertBefore(indicator, nav.firstChild);

    let activeIdx = 0;

    function moveToTab(tab, instant) {
      if (!tab) return;
      const idx = Number(tab.dataset.spread) || 0;
      const p = palette[idx] || palette[0];
      const navRect = nav.getBoundingClientRect();
      const tabRect = tab.getBoundingClientRect();
      const x = tabRect.left - navRect.left;
      const w = tabRect.width;

      if (!gsap || instant) {
        indicator.style.transform = "translate(" + x + "px, -50%)";
        indicator.style.width = w + "px";
        indicator.style.borderBottomColor = p.color;
        indicator.style.backgroundColor = p.bg;
        return;
      }

      gsap.to(indicator, {
        x,
        width: w,
        borderBottomColor: p.color,
        backgroundColor: p.bg,
        duration: 0.36,
        ease: "power3.out",
        overwrite: "auto"
      });
    }

    tabs.forEach((tab) => {
      const idx = Number(tab.dataset.spread) || 0;
      const p = palette[idx] || palette[0];

      const icon = tab.querySelector(".nav-icon");

      tab.addEventListener("pointerenter", () => {
        moveToTab(tab, false);
        if (gsap) {
          gsap.to(tab, { y: -1.5, color: p.color, duration: 0.22, ease: "power2.out", overwrite: "auto" });
          if (icon) gsap.to(icon, { scale: 1.16, rotation: -6, duration: 0.26, ease: "back.out(2.4)", overwrite: "auto" });
        }
      });

      tab.addEventListener("pointerleave", () => {
        if (gsap) {
          const isCur = idx === activeIdx;
          gsap.to(tab, {
            y: 0,
            color: isCur ? p.color : "",
            duration: 0.22,
            ease: "power2.out",
            clearProps: isCur ? "" : "color",
            overwrite: "auto"
          });
          if (icon) gsap.to(icon, { scale: 1, rotation: 0, duration: 0.22, ease: "power2.out", overwrite: "auto" });
        }
      });

      tab.addEventListener("click", () => {
        if (gsap) {
          gsap.fromTo(
            tab,
            { scale: 0.92 },
            { scale: 1, duration: 0.42, ease: "back.out(3)", overwrite: "auto" }
          );
          gsap.fromTo(
            indicator,
            { scaleY: 0.82 },
            { scaleY: 1, duration: 0.38, ease: "back.out(2.6)", overwrite: "auto" }
          );
        }
      });
    });

    nav.addEventListener("pointerleave", () => {
      moveToTab(tabs[activeIdx], false);
    });

    window.addEventListener("resize", () => moveToTab(tabs[activeIdx], true));

    window.ChapterNav = {
      moveTo: (spreadIdx) => {
        activeIdx = spreadIdx;
        tabs.forEach((t) => {
          const idx = Number(t.dataset.spread) || 0;
          if (idx === spreadIdx) {
            t.style.color = (palette[idx] || palette[0]).color;
          } else {
            t.style.color = "";
          }
        });
        requestAnimationFrame(() => moveToTab(tabs[spreadIdx], false));
      }
    };

    requestAnimationFrame(() => moveToTab(tabs[activeIdx], true));
  }

  /* ── COLORFUL GSAP BUBBLE CONTROLS (Top-Right Bar) ── */

  function initControlsBubble() {
    const bar = document.getElementById("deskControls");
    if (!bar) return;
    const buttons = Array.from(bar.querySelectorAll(".desk-text-btn"));
    if (!buttons.length) return;

    const gsap = window.gsap;
    const colors = {
      green: { text: "#34a853", bg: "rgba(52, 168, 83, 0.16)", border: "rgba(52, 168, 83, 0.42)", shadow: "0 4px 16px rgba(52, 168, 83, 0.22)" },
      blue: { text: "#4285f4", bg: "rgba(66, 133, 244, 0.16)", border: "rgba(66, 133, 244, 0.42)", shadow: "0 4px 16px rgba(66, 133, 244, 0.22)" },
      purple: { text: "#8b5cf6", bg: "rgba(139, 92, 246, 0.16)", border: "rgba(139, 92, 246, 0.42)", shadow: "0 4px 16px rgba(139, 92, 246, 0.22)" }
    };

    const bubble = document.createElement("span");
    bubble.className = "controls-bubble";
    bubble.setAttribute("aria-hidden", "true");
    bar.insertBefore(bubble, bar.firstChild);

    if (gsap) gsap.set(bubble, { yPercent: -50, scale: 0.78, opacity: 0 });
    let isVisible = false;

    function showBubbleOn(btn) {
      const c = colors[btn.dataset.ctrlColor] || colors.blue;
      const barRect = bar.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const x = btnRect.left - barRect.left;
      const w = btnRect.width;

      if (!gsap) {
        bubble.style.left = x + "px";
        bubble.style.width = w + "px";
        bubble.style.opacity = "1";
        bubble.style.backgroundColor = c.bg;
        bubble.style.borderColor = c.border;
        return;
      }

      if (!isVisible) {
        isVisible = true;
        gsap.set(bubble, { x, width: w, backgroundColor: c.bg, borderColor: c.border, boxShadow: c.shadow });
        gsap.to(bubble, {
          opacity: 1,
          scale: 1,
          duration: 0.34,
          ease: "back.out(2.4)",
          overwrite: "auto"
        });
      } else {
        gsap.to(bubble, {
          x,
          width: w,
          opacity: 1,
          scale: 1,
          backgroundColor: c.bg,
          borderColor: c.border,
          boxShadow: c.shadow,
          duration: 0.34,
          ease: "power3.out",
          overwrite: "auto"
        });
      }
    }

    buttons.forEach((btn) => {
      const c = colors[btn.dataset.ctrlColor] || colors.blue;
      const icon = btn.querySelector(".lang-icon, .info-icon, .lofi-icon, .theme-icon");

      btn.addEventListener("pointerenter", () => {
        showBubbleOn(btn);
        if (gsap) {
          gsap.to(btn, { y: -1.5, color: c.text, duration: 0.22, ease: "power2.out", overwrite: "auto" });
          if (icon) gsap.to(icon, { scale: 1.15, rotation: -8, duration: 0.28, ease: "back.out(2.5)", overwrite: "auto" });
        }
      });

      btn.addEventListener("pointerleave", () => {
        if (gsap) {
          gsap.to(btn, { y: 0, duration: 0.22, ease: "power2.out", clearProps: "color", overwrite: "auto" });
          if (icon) gsap.to(icon, { scale: 1, rotation: 0, duration: 0.24, ease: "power2.out", overwrite: "auto" });
        }
      });

      btn.addEventListener("click", () => {
        if (gsap) {
          gsap.fromTo(btn, { scale: 0.9 }, { scale: 1, duration: 0.4, ease: "back.out(3)", overwrite: "auto" });
          gsap.fromTo(bubble, { scale: 0.88 }, { scale: 1.04, duration: 0.18, ease: "power2.out", yoyo: true, repeat: 1, overwrite: "auto" });
        }
        /* Refresh bubble width if button text changed (e.g. Lo-fi: Off -> Lo-fi: On, Dark -> Light) */
        requestAnimationFrame(() => {
          if (isVisible) showBubbleOn(btn);
        });
      });
    });

    bar.addEventListener("pointerleave", () => {
      isVisible = false;
      if (gsap) {
        gsap.to(bubble, { opacity: 0, scale: 0.78, duration: 0.22, ease: "power2.in", overwrite: "auto" });
      } else {
        bubble.style.opacity = "0";
      }
    });
  }

  /* ── GSAP TACTILE CLICK MICRO-INTERACTIONS ── */

  function initClickFeedback() {
    if (typeof window.gsap === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gsap = window.gsap;

    const sel = ".chapter-tab, .desk-pill, .ctrl-btn, .btn-book, .cover-open-btn";
    document.addEventListener("pointerdown", (e) => {
      const el = e.target.closest(sel);
      if (el) gsap.to(el, { scale: 0.95, duration: 0.1, ease: "power2.out", overwrite: "auto" });
    });
    const up = (e) => {
      const el = e.target.closest ? e.target.closest(sel) : null;
      if (el) gsap.to(el, { scale: 1, duration: 0.3, ease: "back.out(2.4)", overwrite: "auto" });
    };
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", up);
  }

  /* ── LOCAL LO-FI AUDIO PLAYER (assets/audio/) ── */

  const LOFI_AUDIO_SRC = "assets/audio/Moavii - Warm Cup of Coffee (freetouse.com).mp3";

  function initLofiToggle() {
    const btn = document.getElementById("lofiToggle");
    const island = document.getElementById("nowPlayingIsland");
    const stateIcon = document.getElementById("islandStateIcon");
    if (!btn) return;
    const label = btn.querySelector(".lofi-label");
    const gsap = window.gsap;

    const audio = new Audio(LOFI_AUDIO_SRC);
    audio.loop = true;
    audio.preload = "metadata";
    audio.volume = 0;

    let isPlaying = false;
    let islandShown = false;

    const setIslandDock = (show) => {
      if (!island || show === islandShown) return;
      islandShown = show;
      island.setAttribute("aria-hidden", String(!show));
      island.tabIndex = show ? 0 : -1;

      if (gsap) {
        gsap.killTweensOf(island);
        if (show) {
          island.classList.add("is-visible");
          gsap.to(island, {
            width: "auto",
            paddingLeft: 5,
            paddingRight: 10,
            marginRight: 10,
            opacity: 1,
            duration: 0.46,
            ease: "power3.out"
          });
        } else {
          gsap.to(island, {
            width: 0,
            paddingLeft: 0,
            paddingRight: 0,
            marginRight: 0,
            opacity: 0,
            duration: 0.32,
            ease: "power2.inOut",
            onComplete: () => island.classList.remove("is-visible")
          });
        }
      } else {
        island.classList.toggle("is-visible", show);
        island.style.width = show ? "auto" : "0px";
        island.style.padding = show ? "0 10px 0 5px" : "0";
        island.style.marginRight = show ? "10px" : "0px";
        island.style.opacity = show ? "1" : "0";
      }
    };

    const syncUI = (on, keepIsland) => {
      isPlaying = on;
      btn.classList.toggle("is-playing", on);
      btn.setAttribute("aria-pressed", String(on));
      if (label) {
        label.textContent = on ? "Lo-fi: On" : (keepIsland ? "Lo-fi: Paused" : "Lo-fi: Off");
      }
      if (island) {
        island.classList.toggle("is-playing", on);
        island.classList.toggle("is-paused", !on && Boolean(keepIsland));
      }
      if (stateIcon) stateIcon.textContent = on ? "⏸" : "▶";
      setIslandDock(on || Boolean(keepIsland));
      window.dispatchEvent(new CustomEvent("lofi:state", { detail: { playing: on } }));
    };

    const fadePause = (keepIsland) => {
      syncUI(false, keepIsland);
      if (gsap) {
        gsap.to(audio, {
          volume: 0,
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto",
          onComplete: () => { if (!isPlaying) audio.pause(); }
        });
      } else {
        audio.pause();
        audio.volume = 0;
      }
    };

    const fadePlay = async () => {
      if (label) label.textContent = "Lo-fi: Loading...";
      btn.disabled = true;
      try {
        await audio.play();
        syncUI(true, true);
        if (gsap) {
          gsap.to(audio, { volume: 0.42, duration: 0.55, ease: "power2.out", overwrite: "auto" });
        } else {
          audio.volume = 0.42;
        }
      } catch {
        syncUI(false, false);
        if (label) {
          label.textContent = "Lo-fi: Error";
          setTimeout(() => { if (!isPlaying) label.textContent = "Lo-fi: Off"; }, 2400);
        }
      } finally {
        btn.disabled = false;
      }
    };

    audio.addEventListener("error", () => {
      syncUI(false, false);
      if (label) {
        label.textContent = "Lo-fi: Error";
        setTimeout(() => { if (!isPlaying) label.textContent = "Lo-fi: Off"; }, 2400);
      }
    });

    /* Top-right Lo-fi button turns player fully ON or OFF (hiding island & shifting links back) */
    btn.addEventListener("click", () => {
      if (isPlaying || islandShown) fadePause(false);
      else fadePlay();
    });

    /* Clicking the Dynamic Island pauses / resumes cleanly in place */
    if (island) {
      island.addEventListener("click", () => {
        if (isPlaying) fadePause(true);
        else fadePlay();
      });
    }
  }

  /* ── COOKIE NOTICE ── */

  function initCookieBanner() {
    let accepted = null;
    try { accepted = localStorage.getItem("cookieConsent"); } catch { /* ignore */ }
    if (accepted === "accepted" || safeGetSession("cookieConsent") === "declined") return;

    const t = (window.TRANSLATIONS && window.TRANSLATIONS[currentLang]) || (window.TRANSLATIONS && window.TRANSLATIONS.en) || {};
    const banner = document.createElement("aside");
    banner.className = "cookie-banner";
    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Cookie notice");
    banner.innerHTML =
      '<div class="cookie-copy">' +
      '<span class="cookie-title" data-i18n="cookie_title">' + (t.cookie_title || "Cookies & Local Storage") + '</span>' +
      '<p class="cookie-text" data-i18n="cookie_text">' + (t.cookie_text || "This site only stores small local preferences (theme and language). No ads or third-party trackers.") + '</p>' +
      '</div>' +
      '<div class="cookie-actions">' +
      '<button type="button" class="btn-book" id="cookieDecline" data-i18n="cookie_decline">' + (t.cookie_decline || "Decline") + '</button>' +
      '<button type="button" class="btn-book btn-book--accent" id="cookieAccept" data-i18n="cookie_accept">' + (t.cookie_accept || "Accept") + '</button>' +
      '</div>';

    document.body.appendChild(banner);

    const dismiss = (choice) => {
      if (choice === "accepted") {
        try { localStorage.setItem("cookieConsent", "accepted"); } catch { /* ignore */ }
      } else {
        safeSetSession("cookieConsent", "declined");
      }
      banner.classList.add("is-hiding");
      setTimeout(() => banner.remove(), 260);
    };

    banner.querySelector("#cookieAccept").addEventListener("click", () => dismiss("accepted"));
    banner.querySelector("#cookieDecline").addEventListener("click", () => dismiss("declined"));
  }

  function initCopyEmail() {
    const btn = document.getElementById("copyEmailBtn");
    if (!btn) return;
    btn.addEventListener("click", async () => {
      const email = btn.dataset.email || "hello@razorcode.xyz";
      const t = (window.TRANSLATIONS && window.TRANSLATIONS[currentLang]) || {};
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const ta = document.createElement("textarea");
          ta.value = email;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        btn.textContent = t.btn_copied || "Copied!";
        setTimeout(() => {
          const cur = (window.TRANSLATIONS && window.TRANSLATIONS[currentLang]) || {};
          btn.textContent = cur.btn_copy_email || "Copy Email";
        }, 1800);
      } catch {
        window.location.href = "mailto:" + email;
      }
    });
  }

  /* ── ACCESSIBLE FOCUS TRAP HELPER FOR MODALS ── */

  function createFocusTrap(modalEl) {
    let prevFocus = null;
    const selector = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

    const onKeydown = (e) => {
      if (e.key !== "Tab") return;
      const focusables = Array.from(modalEl.querySelectorAll(selector)).filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    return {
      activate() {
        prevFocus = document.activeElement;
        modalEl.addEventListener("keydown", onKeydown);
        const first = modalEl.querySelector(selector);
        if (first) setTimeout(() => first.focus(), 40);
      },
      deactivate() {
        modalEl.removeEventListener("keydown", onKeydown);
        if (prevFocus && typeof prevFocus.focus === "function") {
          try { prevFocus.focus(); } catch { /* ignore */ }
        }
      }
    };
  }

  /* ── INFO POPUP MODAL (GSAP Rounded Card) ── */

  function initInfoModal() {
    const toggleBtn = document.getElementById("infoToggle");
    const backdrop = document.getElementById("infoModalBackdrop");
    const modal = document.getElementById("infoModal");
    const closeBtn = document.getElementById("infoCloseBtn");
    if (!toggleBtn || !backdrop || !modal) return;

    const gsap = window.gsap;
    const trap = createFocusTrap(modal);
    let isOpen = false;

    function openModal() {
      if (isOpen) return;
      isOpen = true;
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
      trap.activate();
      if (gsap) {
        gsap.to(backdrop, { opacity: 1, duration: 0.24, ease: "power2.out", overwrite: "auto" });
        gsap.fromTo(
          modal,
          { opacity: 0, scale: 0.9, y: 12 },
          { opacity: 1, scale: 1, y: 0, duration: 0.34, ease: "back.out(2)", overwrite: "auto" }
        );
      } else {
        backdrop.style.opacity = "1";
      }
    }

    function closeModal() {
      if (!isOpen) return;
      isOpen = false;
      backdrop.setAttribute("aria-hidden", "true");
      trap.deactivate();
      if (gsap) {
        gsap.to(modal, { opacity: 0, scale: 0.94, y: 8, duration: 0.18, ease: "power2.in", overwrite: "auto" });
        gsap.to(backdrop, {
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
          overwrite: "auto",
          onComplete: () => backdrop.classList.remove("is-open")
        });
      } else {
        backdrop.style.opacity = "0";
        backdrop.classList.remove("is-open");
      }
    }

    toggleBtn.addEventListener("click", () => (isOpen ? closeModal() : openModal()));
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) closeModal();
    });
  }

  /* ── SOURCE CODE & USAGE POLICY MODAL ── */

  function initPolicyModal() {
    const toggleBtn = document.getElementById("policyToggle");
    const backdrop = document.getElementById("policyModalBackdrop");
    const modal = document.getElementById("policyModal");
    const closeBtn = document.getElementById("policyCloseBtn");
    if (!toggleBtn || !backdrop || !modal) return;

    const gsap = window.gsap;
    const trap = createFocusTrap(modal);
    let isOpen = false;

    function openModal() {
      if (isOpen) return;
      isOpen = true;
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
      trap.activate();
      if (gsap) {
        gsap.to(backdrop, { opacity: 1, duration: 0.24, ease: "power2.out", overwrite: "auto" });
        gsap.fromTo(
          modal,
          { opacity: 0, scale: 0.9, y: 12 },
          { opacity: 1, scale: 1, y: 0, duration: 0.34, ease: "back.out(2)", overwrite: "auto" }
        );
      } else {
        backdrop.style.opacity = "1";
      }
    }

    function closeModal() {
      if (!isOpen) return;
      isOpen = false;
      backdrop.setAttribute("aria-hidden", "true");
      trap.deactivate();
      if (gsap) {
        gsap.to(modal, { opacity: 0, scale: 0.94, y: 8, duration: 0.18, ease: "power2.in", overwrite: "auto" });
        gsap.to(backdrop, {
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
          overwrite: "auto",
          onComplete: () => backdrop.classList.remove("is-open")
        });
      } else {
        backdrop.style.opacity = "0";
        backdrop.classList.remove("is-open");
      }
    }

    toggleBtn.addEventListener("click", () => (isOpen ? closeModal() : openModal()));
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) closeModal();
    });
  }

  /* ── WIP WELCOME POPUP (Animated GSAP entrance, shown once per session) ── */

  function initWipModal() {
    if (safeGetSession("wipDismissed") === "1") return;
    const backdrop = document.getElementById("wipModalBackdrop");
    const modal = document.getElementById("wipModal");
    const closeBtn = document.getElementById("wipCloseBtn");
    const contBtn = document.getElementById("wipContinueBtn");
    const copyBtn = document.getElementById("wipCopyEmailBtn");
    if (!backdrop || !modal) return;

    const gsap = window.gsap;
    const staggers = modal.querySelectorAll(".wip-stagger");
    let isOpen = true;

    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");

    if (gsap) {
      const tl = gsap.timeline();
      tl.to(backdrop, { opacity: 1, duration: 0.3, ease: "power2.out" }, 0);
      tl.fromTo(
        modal,
        { opacity: 0, scale: 0.86, y: 26, rotationX: -12 },
        { opacity: 1, scale: 1, y: 0, rotationX: 0, duration: 0.52, ease: "back.out(1.7)" },
        0.04
      );
      if (staggers.length) {
        tl.fromTo(
          staggers,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.38, stagger: 0.075, ease: "power3.out" },
          0.18
        );
      }
    } else {
      backdrop.style.opacity = "1";
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const email = copyBtn.dataset.email || "hafid16206@gmail.com";
        const t = (window.TRANSLATIONS && window.TRANSLATIONS[currentLang]) || {};
        try {
          await navigator.clipboard.writeText(email);
          copyBtn.textContent = t.btn_copied || "Copied!";
          setTimeout(() => {
            const cur = (window.TRANSLATIONS && window.TRANSLATIONS[currentLang]) || {};
            copyBtn.textContent = cur.btn_copy || "Copy";
          }, 1600);
        } catch {
          window.location.href = "mailto:" + email;
        }
      });
    }

    function dismiss() {
      if (!isOpen) return;
      isOpen = false;
      safeSetSession("wipDismissed", "1");
      backdrop.setAttribute("aria-hidden", "true");
      if (gsap) {
        gsap.to(modal, { opacity: 0, scale: 0.9, y: 16, rotationX: 8, duration: 0.24, ease: "power2.in" });
        gsap.to(backdrop, {
          opacity: 0,
          duration: 0.26,
          ease: "power2.in",
          onComplete: () => backdrop.classList.remove("is-open")
        });
      } else {
        backdrop.style.opacity = "0";
        backdrop.classList.remove("is-open");
      }
    }

    if (closeBtn) closeBtn.addEventListener("click", dismiss);
    if (contBtn) contBtn.addEventListener("click", dismiss);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) dismiss();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) dismiss();
    });
  }

  /* ── CUTE ANIME VIBING COMPANION ── */

  function initVibeBuddy() {
    const wrap = document.getElementById("vibeBuddyWrap");
    const btn = document.getElementById("vibeBuddyBtn");
    const toast = document.getElementById("vibeToast");
    if (!wrap || !btn || !toast) return;

    const gsap = window.gsap;
    const notes = wrap.querySelectorAll(".vibe-note");
    let lofiPlaying = false;
    let clickCount = 0;
    let hideTimer = null;
    let bobTween = null;
    let noteTweens = [];

    const startVibing = () => {
      wrap.classList.add("is-vibing");
      if (!gsap) return;
      if (bobTween) bobTween.kill();
      bobTween = gsap.to(btn, {
        scaleY: 1.045,
        scaleX: 0.98,
        rotation: 2.2,
        duration: 0.42,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });

      noteTweens.forEach((tw) => tw.kill());
      noteTweens = [];
      notes.forEach((note, i) => {
        const tl = gsap.timeline({ repeat: -1, delay: i * 0.55 });
        tl.fromTo(
          note,
          { y: 6, x: 0, opacity: 0, scale: 0.7, rotation: -10 },
          { y: -26, x: i % 2 === 0 ? -7 : 7, opacity: 0.95, scale: 1.05, rotation: 10, duration: 1.15, ease: "power1.out" }
        ).to(note, {
          y: -44,
          opacity: 0,
          scale: 0.85,
          duration: 0.65,
          ease: "power1.in"
        });
        noteTweens.push(tl);
      });
    };

    const stopVibing = () => {
      wrap.classList.remove("is-vibing");
      if (bobTween) {
        bobTween.kill();
        bobTween = null;
      }
      noteTweens.forEach((tw) => tw.kill());
      noteTweens = [];
      if (gsap) {
        gsap.to(btn, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: 0.35, ease: "power2.out", overwrite: "auto" });
        gsap.to(notes, { opacity: 0, duration: 0.25, overwrite: "auto" });
      }
    };

    window.addEventListener("lofi:state", (e) => {
      lofiPlaying = Boolean(e.detail && e.detail.playing);
      if (lofiPlaying) startVibing();
      else stopVibing();
    });

    const showToast = (text) => {
      toast.textContent = text;
      toast.classList.add("is-visible");
      toast.setAttribute("aria-hidden", "false");

      if (hideTimer) clearTimeout(hideTimer);

      if (gsap) {
        gsap.killTweensOf(toast);
        gsap.fromTo(
          toast,
          { opacity: 0, y: 10, scale: 0.88 },
          { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: "back.out(1.9)" }
        );
      } else {
        toast.style.opacity = "1";
        toast.style.transform = "translateY(0) scale(1)";
      }

      hideTimer = setTimeout(() => {
        toast.setAttribute("aria-hidden", "true");
        if (gsap) {
          gsap.to(toast, {
            opacity: 0,
            y: 6,
            scale: 0.94,
            duration: 0.24,
            ease: "power2.in",
            onComplete: () => toast.classList.remove("is-visible")
          });
        } else {
          toast.style.opacity = "0";
          toast.classList.remove("is-visible");
        }
      }, 3200);
    };

    btn.addEventListener("click", () => {
      const t = (window.TRANSLATIONS && window.TRANSLATIONS[currentLang]) || (window.TRANSLATIONS && window.TRANSLATIONS.en) || {};
      const step = clickCount % 3;
      clickCount += 1;

      const messages = [
        t.vibe_msg_1 || "Shh… don't disturb her, she's lost in the music! 🎧",
        lofiPlaying
          ? (t.vibe_msg_2_on || "You're listening to the exact same track with her right now~ enjoy the vibe 🎶")
          : (t.vibe_msg_2_off || "Want to hear what she's listening to? Don't forget to turn on the Lo-fi music up top! 🎶"),
        t.vibe_msg_3 || "Hey, stop poking~ let her vibe in peace for a bit (〃▽〃)"
      ];

      if (gsap) {
        if (bobTween) bobTween.pause();
        const resumeVibe = () => {
          if (lofiPlaying) startVibing();
        };

        if (step === 0) {
          /* Effect 1: Startled elastic squish */
          gsap.fromTo(
            btn,
            { scaleX: 1.12, scaleY: 0.88, rotation: -4, x: 0, y: 0 },
            { scaleX: 1, scaleY: 1, rotation: 0, duration: 0.48, ease: "elastic.out(1.2, 0.45)", onComplete: resumeVibe }
          );
        } else if (step === 1) {
          /* Effect 2: Playful little hop on the footer */
          const tl = gsap.timeline({ onComplete: resumeVibe });
          tl.to(btn, { y: -11, scaleY: 1.07, scaleX: 0.96, rotation: 2, duration: 0.17, ease: "power2.out" })
            .to(btn, { y: 0, scaleY: 0.93, scaleX: 1.05, rotation: 0, duration: 0.16, ease: "power2.in" })
            .to(btn, { scaleY: 1, scaleX: 1, duration: 0.24, ease: "elastic.out(1.1, 0.5)" });
        } else {
          /* Effect 3: Shy head-shake wiggle */
          const tl = gsap.timeline({ onComplete: resumeVibe });
          tl.to(btn, { x: -4, rotation: -3.5, duration: 0.07, ease: "power1.inOut" })
            .to(btn, { x: 4, rotation: 3.5, duration: 0.08, ease: "power1.inOut" })
            .to(btn, { x: -3, rotation: -2.5, duration: 0.08, ease: "power1.inOut" })
            .to(btn, { x: 2, rotation: 1.8, duration: 0.08, ease: "power1.inOut" })
            .to(btn, { x: 0, rotation: 0, duration: 0.12, ease: "power2.out" });
        }
      }

      showToast(messages[step]);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initThemeAndLang();
    initChapterNav();
    initControlsBubble();
    initInfoModal();
    initPolicyModal();
    initWipModal();
    initBookEngine();
    initClickFeedback();
    initCopyEmail();
    initLofiToggle();
    initVibeBuddy();
    initCookieBanner();
  });
})();
