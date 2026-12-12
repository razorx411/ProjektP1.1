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
    if (!window.TRANSLATIONS) return;
    const t = window.TRANSLATIONS[currentLang] || window.TRANSLATIONS.en;
    const isLight = currentTheme === "light";
    if (label) label.textContent = isLight ? t.theme_dark : t.theme_light;
    if (icon) icon.src = isLight ? "assets/icons/moon.png" : "assets/icons/day-mode.png";
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem("theme", theme); } catch { /* ignore */ }
    currentTheme = theme;
    updateThemeButtonLabel();
  }

  let currentArticleIdx = 0;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getStoreData() {
    return window.ContentStore ? window.ContentStore.load() : { profile: {}, works: [], articles: [] };
  }

  function renderWorkCard(w, t) {
    const isId = currentLang === "id";
    const statusLabel = w.status === "In Progress"
      ? (t.proj_ongoing || "In Progress")
      : (t.proj_finished || "Finished");
    const desc = (isId ? w.desc_id : w.desc_en) || w.desc_en || "";
    const linkLabel = w.repoUrl && w.repoUrl.includes("/" + w.title)
      ? (t.p_view || "View Repo →")
      : (t.p_view || "View →");

    let frameHtml = "";
    if (w.image) {
      const cls = w.frameStyle === "loka"
        ? "work-frame work-frame--loka"
        : w.frameStyle === "notebeans"
          ? "work-frame work-frame--notebeans"
          : "work-frame";
      frameHtml = '<div class="' + cls + '"><img src="' + escapeHtml(w.image) + '" alt="' + escapeHtml(w.title) + '"></div>';
    }

    const linkHtml = w.repoUrl
      ? '<a href="' + escapeHtml(w.repoUrl) + '" target="_blank" rel="noopener" class="text-link">' + escapeHtml(linkLabel) + '</a>'
      : "";

    return (
      '<article class="work-entry">' +
        '<div class="work-head">' +
          '<h3 class="work-title">' + escapeHtml(w.title) + '</h3>' +
          '<span class="work-meta">' + escapeHtml(statusLabel) + (w.year ? ' · ' + escapeHtml(w.year) : '') + '</span>' +
        '</div>' +
        frameHtml +
        '<p class="work-desc">' + escapeHtml(desc) + '</p>' +
        '<div class="work-foot">' +
          '<span class="work-stack-line">' + escapeHtml(w.stack) + '</span>' +
          linkHtml +
        '</div>' +
      '</article>'
    );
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
    if (w1) w1.innerHTML = works.slice(0, 2).map((w) => renderWorkCard(w, t)).join("");
    if (w2) w2.innerHTML = works.slice(2, 4).map((w) => renderWorkCard(w, t)).join("");

    /* Articles list on Page 04 */
    const articles = store.articles || [];
    const aWrap = document.getElementById("articlesContainer");
    if (aWrap) {
      const readTxt = t.blog_read || "Read →";
      aWrap.innerHTML = articles.slice(0, 4).map((a, idx) => {
        const topic = isId ? (a.topic_id || a.topic_en) : a.topic_en;
        const title = isId ? (a.title_id || a.title_en) : a.title_en;
        const exc = isId ? (a.excerpt_id || a.excerpt_en) : a.excerpt_en;
        return (
          '<article class="note-item">' +
            '<p class="note-meta">' + escapeHtml(topic) + '</p>' +
            '<h3 class="note-title">' + escapeHtml(title) + '</h3>' +
            '<p class="note-exc">' + escapeHtml(exc) + '</p>' +
            '<button type="button" class="text-link" data-article="' + idx + '">' + escapeHtml(readTxt) + '</button>' +
          '</article>'
        );
      }).join("");
    }

    renderArticle(currentArticleIdx);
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
    const leftHtml = isId ? (a.leftHtml_id || a.leftHtml_en) : a.leftHtml_en;
    const rightHtml = isId ? (a.rightHtml_id || a.rightHtml_en) : a.rightHtml_en;

    if (topicEl) topicEl.textContent = topic || "";
    if (topicRightEl) topicRightEl.textContent = topic || "";
    if (titleEl) titleEl.textContent = title || "";
    if (leftEl) leftEl.innerHTML = leftHtml || "";
    if (rightEl) rightEl.innerHTML = rightHtml || "";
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

    const langCode = document.getElementById("langCode");
    if (langCode) langCode.textContent = lang.toUpperCase();

    document.documentElement.lang = lang;
    updateThemeButtonLabel();
    renderDynamicContent();
    if (window.BookEngine) window.BookEngine.refreshCounter();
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
    applyLang(currentLang);
  }

  /* ── REAL PAGE-TURN SFX (MP3) ── */

  const pageTurnBaseAudio = new Audio("assets/audio/page-turn.mp3");
  pageTurnBaseAudio.preload = "auto";

  function playPageFlipSound(isCover) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      const sfx = pageTurnBaseAudio.cloneNode(true);
      sfx.volume = isCover ? 0.65 : 0.5;
      sfx.playbackRate = isCover ? 0.88 : 1.0;
      sfx.play().catch(() => { /* ignore autoplay restriction */ });
    } catch { /* ignore audio errors */ }
  }

  /* ── 3D BOOK ENGINE (GSAP) ── */

  function initBookEngine() {
    const book = document.getElementById("book3d");
    const stage = document.getElementById("bookStage");
    if (!book) return;

    const gsap = window.gsap;
    const leaves = Array.from(book.querySelectorAll(".book-leaf"));
    const stackLeft = document.getElementById("stackLeft");
    const stackRight = document.getElementById("stackRight");
    const counter = document.getElementById("pageCounter");
    const prevBtn = document.getElementById("prevPageBtn");
    const nextBtn = document.getElementById("nextPageBtn");
    const maxSpread = 4;

    let currentSpread = 0;
    let isFlipping = false;
    let floatTween = null;

    const isMobile = () => window.innerWidth <= 720;
    const isReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function startFloat() {
      if (!gsap || isReduced() || isMobile()) return;
      if (floatTween) floatTween.kill();
      floatTween = gsap.to(book, {
        y: -8,
        duration: 2.1,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    }

    function stopFloat() {
      if (floatTween) {
        floatTween.kill();
        floatTween = null;
      }
      if (gsap) gsap.to(book, { y: 0, duration: 0.4, ease: "power2.out", overwrite: "auto" });
    }

    function applyRestingZIndices(spread) {
      leaves.forEach((leaf, i) => {
        leaf.style.zIndex = i < spread ? String(10 + i) : String(30 - i);
      });
    }

    function updateStacks(spread) {
      if (stackLeft) {
        stackLeft.style.width = spread === 0 ? "0px" : (4 + spread * 3) + "px";
      }
      if (stackRight) {
        stackRight.style.width = (4 + (maxSpread - spread) * 3) + "px";
      }
    }

    function refreshCounter() {
      const t = (window.TRANSLATIONS && window.TRANSLATIONS[currentLang]) || {};
      const labels = [
        t.counter_0 || "Cover",
        "pp. 01 – 02",
        "pp. 03 – 04",
        "pp. 05 – 06",
        "pp. 07 – 08"
      ];
      if (counter) counter.textContent = labels[currentSpread] || "";
      if (prevBtn) {
        prevBtn.disabled = currentSpread === 0;
        prevBtn.style.opacity = currentSpread === 0 ? "0.35" : "1";
      }
      if (nextBtn) {
        nextBtn.disabled = currentSpread === maxSpread;
        nextBtn.style.opacity = currentSpread === maxSpread ? "0.35" : "1";
      }

      document.querySelectorAll(".chapter-tab").forEach((tab) => {
        tab.classList.toggle("is-active", Number(tab.dataset.spread) === currentSpread);
      });

      if (window.ChapterNav) window.ChapterNav.moveTo(currentSpread);
    }

    function positionBook(spread, instant) {
      const closed = spread === 0;

      const targetXPercent = (!isMobile() && closed) ? -25 : 0;
      const targetRotX = isMobile() ? 0 : (closed ? 6 : 0);
      const targetRotY = isMobile() ? 0 : (closed ? -10 : 0);

      if (closed) {
        if (instant) book.classList.add("is-closed");
      } else {
        stopFloat();
        if (instant) book.classList.remove("is-closed");
      }

      if (!gsap || instant || isReduced()) {
        if (gsap) {
          gsap.set(book, { xPercent: targetXPercent, rotateX: targetRotX, rotateY: targetRotY, y: 0 });
        } else {
          book.style.transform = "translateX(" + targetXPercent + "%)";
        }
        if (closed) startFloat();
        return;
      }

      gsap.to(book, {
        xPercent: targetXPercent,
        rotateX: targetRotX,
        rotateY: targetRotY,
        y: 0,
        duration: 1.05,
        ease: "power3.inOut",
        overwrite: "auto",
        onComplete: () => {
          if (currentSpread === 0 && !isFlipping) startFloat();
        }
      });
    }

    function goToSpread(target) {
      target = Math.max(0, Math.min(maxSpread, target));
      if (target === currentSpread || isFlipping) return;

      const from = currentSpread;
      const forward = target > from;
      currentSpread = target;

      updateStacks(target);
      refreshCounter();
      positionBook(target, false);

      if (!gsap || isReduced()) {
        book.classList.toggle("is-closed", target === 0);
        leaves.forEach((leaf, i) => {
          const rot = i < target ? -180 : 0;
          if (gsap) gsap.set(leaf, { rotateY: rot });
          else leaf.style.transform = "rotateY(" + rot + "deg)";
        });
        applyRestingZIndices(target);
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
          book.classList.remove("is-flipping");
          book.classList.toggle("is-closed", target === 0);
          isFlipping = false;
          if (target === 0) startFloat();
        }
      });

      indices.forEach((leafIdx, step) => {
        const leaf = leaves[leafIdx];
        const glazes = leaf.querySelectorAll(".leaf-glaze");
        const isCover = leafIdx === 0;
        const dur = isCover ? 1.25 : 0.95;
        const startAt = step * 0.16;

        tl.call(() => {
          leaf.style.zIndex = String(50 + step);
          playPageFlipSound(isCover);
        }, null, startAt);

        /* Reveal/hide left board right as the cover crosses 90deg so there is zero left-side glitch */
        if (isCover) {
          tl.call(() => {
            book.classList.toggle("is-closed", !forward);
          }, null, startAt + dur * 0.52);
        }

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
      });
    }

    /* Initial layout (support direct hash like #works, #notes, #essay, #support) */
    const hashMap = { "#works": 1, "#notes": 2, "#essay": 3, "#support": 4 };
    const startSpread = hashMap[window.location.hash.toLowerCase()] || 0;
    currentSpread = startSpread;

    leaves.forEach((leaf, i) => {
      const rot = i < startSpread ? -180 : 0;
      if (gsap) gsap.set(leaf, { rotateY: rot });
      else leaf.style.transform = "rotateY(" + rot + "deg)";
    });
    applyRestingZIndices(startSpread);
    updateStacks(startSpread);
    positionBook(startSpread, true);
    refreshCounter();

    /* Interactive 3D tilt ONLY when closed (Spread 0); locked steady once opened! */
    if (gsap && stage && !isReduced()) {
      const quickRotY = gsap.quickTo(book, "rotateY", { duration: 0.5, ease: "power2.out" });
      const quickRotX = gsap.quickTo(book, "rotateX", { duration: 0.5, ease: "power2.out" });

      stage.addEventListener("pointermove", (e) => {
        if (isMobile() || isFlipping || currentSpread !== 0) return;
        const rect = stage.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        quickRotY(-10 + nx * 16);
        quickRotX(6 - ny * 10);
      });

      stage.addEventListener("pointerleave", () => {
        if (isMobile() || isFlipping || currentSpread !== 0) return;
        quickRotY(-10);
        quickRotX(6);
      });
    }

    /* Click handlers */
    const frontCover = document.getElementById("frontCoverFace");
    if (frontCover) {
      frontCover.addEventListener("click", () => goToSpread(1));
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

    if (prevBtn) prevBtn.addEventListener("click", () => goToSpread(currentSpread - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => goToSpread(currentSpread + 1));

    /* Mouse wheel / trackpad scroll up & down to open, flip pages, and close book directly */
    let lastWheelTurn = 0;
    if (stage) {
      stage.addEventListener("wheel", (e) => {
        if (Math.abs(e.deltaY) < 18 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
        e.preventDefault();
        const now = Date.now();
        if (isFlipping || now - lastWheelTurn < 650) return;
        lastWheelTurn = now;

        if (e.deltaY > 0) {
          goToSpread(currentSpread + 1);
        } else {
          goToSpread(currentSpread - 1);
        }
      }, { passive: false });
    }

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
      if (e.key === "ArrowRight") {
        goToSpread(currentSpread + 1);
      } else if (e.key === "ArrowLeft") {
        goToSpread(currentSpread - 1);
      } else if ((e.key === "Enter" || e.key === " ") && currentSpread === 0) {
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
      green:  { text: "#34a853", bg: "rgba(52, 168, 83, 0.16)",  border: "rgba(52, 168, 83, 0.42)",  shadow: "0 4px 16px rgba(52, 168, 83, 0.22)" },
      blue:   { text: "#4285f4", bg: "rgba(66, 133, 244, 0.16)", border: "rgba(66, 133, 244, 0.42)", shadow: "0 4px 16px rgba(66, 133, 244, 0.22)" },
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

  const LOFI_AUDIO_SRC = "assets/audio/Moavii - Warm Cup of Coffe (freetouse.com).mp3";

  function initLofiToggle() {
    const btn = document.getElementById("lofiToggle");
    if (!btn) return;
    const label = btn.querySelector(".lofi-label");
    const gsap = window.gsap;

    const audio = new Audio(LOFI_AUDIO_SRC);
    audio.loop = true;
    audio.preload = "metadata";
    audio.volume = 0;

    let isPlaying = false;

    const syncUI = (on) => {
      isPlaying = on;
      btn.classList.toggle("is-playing", on);
      btn.setAttribute("aria-pressed", String(on));
      if (label) label.textContent = on ? "Lo-fi: On" : "Lo-fi: Off";
      window.dispatchEvent(new CustomEvent("lofi:state", { detail: { playing: on } }));
    };

    btn.addEventListener("click", async () => {
      if (isPlaying) {
        syncUI(false);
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
        return;
      }

      try {
        await audio.play();
        syncUI(true);
        if (gsap) {
          gsap.to(audio, { volume: 0.42, duration: 0.55, ease: "power2.out", overwrite: "auto" });
        } else {
          audio.volume = 0.42;
        }
      } catch {
        syncUI(false);
      }
    });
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

  /* ── INFO POPUP MODAL (GSAP Rounded Card) ── */

  function initInfoModal() {
    const toggleBtn = document.getElementById("infoToggle");
    const backdrop = document.getElementById("infoModalBackdrop");
    const modal = document.getElementById("infoModal");
    const closeBtn = document.getElementById("infoCloseBtn");
    if (!toggleBtn || !backdrop || !modal) return;

    const gsap = window.gsap;
    let isOpen = false;

    function openModal() {
      if (isOpen) return;
      isOpen = true;
      backdrop.classList.add("is-open");
      backdrop.setAttribute("aria-hidden", "false");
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
    initWipModal();
    initBookEngine();
    initClickFeedback();
    initCopyEmail();
    initLofiToggle();
    initVibeBuddy();
    initCookieBanner();
  });
})();
