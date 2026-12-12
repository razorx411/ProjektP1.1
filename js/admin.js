/* admin.js — CRUD Controller for Content Studio */

(function () {
  "use strict";

  let data = window.ContentStore.load();
  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-show"), 2200);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function persist(msg) {
    window.ContentStore.save(data);
    renderAll();
    if (msg) showToast(msg);
  }

  /* ── THEME ── */
  function initTheme() {
    const btn = document.getElementById("themeBtn");
    let theme = localStorage.getItem("theme") || "light";
    const apply = (t) => {
      theme = t;
      document.documentElement.setAttribute("data-theme", t);
      localStorage.setItem("theme", t);
      if (btn) btn.textContent = t === "light" ? "Dark" : "Light";
    };
    apply(theme);
    if (btn) btn.addEventListener("click", () => apply(theme === "light" ? "dark" : "light"));
  }

  /* ── TABS ── */
  function initTabs() {
    const tabs = document.querySelectorAll(".studio-tab");
    const panels = document.querySelectorAll(".tab-panel");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
        panels.forEach((p) => p.classList.toggle("is-active", p.id === "panel-" + target));
      });
    });
  }

  /* ── MODALS ── */
  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("is-open");
  }
  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("is-open");
  }

  document.addEventListener("click", (e) => {
    const closeBtn = e.target.closest("[data-close-modal]");
    if (closeBtn) closeModal(closeBtn.dataset.closeModal);
    if (e.target.classList.contains("modal-backdrop")) {
      e.target.classList.remove("is-open");
    }
  });

  /* ── RENDER WORKS ── */
  function renderWorks() {
    const list = document.getElementById("worksList");
    const count = document.getElementById("countWorks");
    if (count) count.textContent = String(data.works.length);
    if (!list) return;

    if (!data.works.length) {
      list.innerHTML = '<div class="card" style="color:var(--muted);">Belum ada proyek. Klik <strong>+ Add Work</strong> untuk menambah.</div>';
      return;
    }

    list.innerHTML = data.works.map((w, idx) =>
      '<div class="item-row">' +
        '<div class="item-info">' +
          '<div class="item-title">' + escapeHtml(w.title) + '</div>' +
          '<div class="item-meta">' + escapeHtml(w.status) + ' · ' + escapeHtml(w.year) + ' · ' + escapeHtml(w.stack) + '</div>' +
          '<div class="item-excerpt">' + escapeHtml(w.desc_en) + '</div>' +
        '</div>' +
        '<div class="item-actions">' +
          '<button type="button" class="btn" data-edit-work="' + idx + '">Edit</button>' +
          '<button type="button" class="btn btn--danger" data-del-work="' + idx + '">Delete</button>' +
        '</div>' +
      '</div>'
    ).join("");
  }

  function openWorkForm(idx) {
    const isEdit = idx >= 0 && data.works[idx];
    const w = isEdit ? data.works[idx] : {
      title: "", status: "Finished", year: "2026", stack: "", repoUrl: "", image: "", desc_en: "", desc_id: ""
    };

    document.getElementById("workModalTitle").textContent = isEdit ? "Edit Work" : "Add Work";
    document.getElementById("w_idx").value = isEdit ? String(idx) : "-1";
    document.getElementById("w_title").value = w.title || "";
    document.getElementById("w_status").value = w.status || "Finished";
    document.getElementById("w_year").value = w.year || "";
    document.getElementById("w_stack").value = w.stack || "";
    document.getElementById("w_repo").value = w.repoUrl || "";
    document.getElementById("w_image").value = w.image || "";
    document.getElementById("w_upload").value = "";
    document.getElementById("w_desc_en").value = w.desc_en || "";
    document.getElementById("w_desc_id").value = w.desc_id || "";
    openModal("workModal");
  }

  /* ── RENDER ARTICLES ── */
  function renderArticles() {
    const list = document.getElementById("articlesList");
    const count = document.getElementById("countArticles");
    if (count) count.textContent = String(data.articles.length);
    if (!list) return;

    if (!data.articles.length) {
      list.innerHTML = '<div class="card" style="color:var(--muted);">Belum ada artikel. Klik <strong>+ Add Article</strong> untuk menulis.</div>';
      return;
    }

    list.innerHTML = data.articles.map((a, idx) =>
      '<div class="item-row">' +
        '<div class="item-info">' +
          '<div class="item-title">' + escapeHtml(a.title_en) + '</div>' +
          '<div class="item-meta">' + escapeHtml(a.topic_en) + '</div>' +
          '<div class="item-excerpt">' + escapeHtml(a.excerpt_en) + '</div>' +
        '</div>' +
        '<div class="item-actions">' +
          '<button type="button" class="btn" data-edit-article="' + idx + '">Edit</button>' +
          '<button type="button" class="btn btn--danger" data-del-article="' + idx + '">Delete</button>' +
        '</div>' +
      '</div>'
    ).join("");
  }

  function openArticleForm(idx) {
    const isEdit = idx >= 0 && data.articles[idx];
    const a = isEdit ? data.articles[idx] : {
      topic_en: "Dev · 5 min", topic_id: "Dev · 5 mnt",
      title_en: "", title_id: "",
      excerpt_en: "", excerpt_id: "",
      leftHtml_en: "<p></p>", rightHtml_en: "<p></p>",
      leftHtml_id: "<p></p>", rightHtml_id: "<p></p>"
    };

    document.getElementById("articleModalTitle").textContent = isEdit ? "Edit Article" : "Add Article";
    document.getElementById("a_idx").value = isEdit ? String(idx) : "-1";
    document.getElementById("a_topic_en").value = a.topic_en || "";
    document.getElementById("a_topic_id").value = a.topic_id || "";
    document.getElementById("a_title_en").value = a.title_en || "";
    document.getElementById("a_title_id").value = a.title_id || "";
    document.getElementById("a_exc_en").value = a.excerpt_en || "";
    document.getElementById("a_exc_id").value = a.excerpt_id || "";
    document.getElementById("a_left_en").value = a.leftHtml_en || "";
    document.getElementById("a_right_en").value = a.rightHtml_en || "";
    document.getElementById("a_left_id").value = a.leftHtml_id || "";
    document.getElementById("a_right_id").value = a.rightHtml_id || "";
    openModal("articleModal");
  }

  /* ── RENDER PROFILE ── */
  function renderProfile() {
    const p = data.profile;
    document.getElementById("p_name").value = p.name || "";
    document.getElementById("p_handle").value = p.handle || "";
    document.getElementById("p_role_en").value = p.role_en || "";
    document.getElementById("p_role_id").value = p.role_id || "";
    document.getElementById("p_bio_en").value = p.bio_en || "";
    document.getElementById("p_bio_id").value = p.bio_id || "";
    document.getElementById("p_location").value = p.location || "";
    document.getElementById("p_email").value = p.email || "";
    document.getElementById("p_open_en").value = p.open_en || "";
    document.getElementById("p_open_id").value = p.open_id || "";
    document.getElementById("p_github").value = p.github || "";
    document.getElementById("p_linkedin").value = p.linkedin || "";
    document.getElementById("p_kofi").value = p.kofi || "";
  }

  function renderAll() {
    renderWorks();
    renderArticles();
    renderProfile();
  }

  /* ── EXPORT / IMPORT HELPERS ── */
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function buildExportJsSource() {
    return (
      "/* content-store.js — Generated by Content Studio */\n\n" +
      "(function () {\n" +
      '  "use strict";\n\n' +
      '  const STORAGE_KEY = "razorbook_content_v1";\n\n' +
      "  const DEFAULT_CONTENT = " + JSON.stringify(data, null, 2) + ";\n\n" +
      "  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }\n" +
      "  function load() {\n" +
      "    try {\n" +
      "      const raw = localStorage.getItem(STORAGE_KEY);\n" +
      "      if (!raw) return clone(DEFAULT_CONTENT);\n" +
      "      const parsed = JSON.parse(raw);\n" +
      "      return {\n" +
      "        profile: Object.assign({}, DEFAULT_CONTENT.profile, parsed.profile || {}),\n" +
      "        works: Array.isArray(parsed.works) ? parsed.works : clone(DEFAULT_CONTENT.works),\n" +
      "        articles: Array.isArray(parsed.articles) ? parsed.articles : clone(DEFAULT_CONTENT.articles)\n" +
      "      };\n" +
      "    } catch { return clone(DEFAULT_CONTENT); }\n" +
      "  }\n" +
      "  function save(next) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); return true; } catch { return false; } }\n" +
      "  function reset() { try { localStorage.removeItem(STORAGE_KEY); } catch {} return clone(DEFAULT_CONTENT); }\n\n" +
      "  window.ContentStore = { STORAGE_KEY, DEFAULT_CONTENT, load, save, reset };\n" +
      "})();\n"
    );
  }

  /* ── EVENTS ── */
  function initEvents() {
    document.getElementById("addWorkBtn").addEventListener("click", () => openWorkForm(-1));
    document.getElementById("addArticleBtn").addEventListener("click", () => openArticleForm(-1));

    /* Image file upload to base64 */
    document.getElementById("w_upload").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        document.getElementById("w_image").value = reader.result;
        showToast("Image loaded");
      };
      reader.readAsDataURL(file);
    });

    /* Save work */
    document.getElementById("workForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const idx = Number(document.getElementById("w_idx").value);
      const entry = {
        id: "work-" + Date.now(),
        title: document.getElementById("w_title").value.trim(),
        status: document.getElementById("w_status").value,
        year: document.getElementById("w_year").value.trim(),
        stack: document.getElementById("w_stack").value.trim(),
        repoUrl: document.getElementById("w_repo").value.trim(),
        image: document.getElementById("w_image").value.trim(),
        frameStyle: (idx >= 0 && data.works[idx] && data.works[idx].frameStyle) || "default",
        desc_en: document.getElementById("w_desc_en").value.trim(),
        desc_id: document.getElementById("w_desc_id").value.trim()
      };
      if (idx >= 0 && data.works[idx]) {
        entry.id = data.works[idx].id;
        data.works[idx] = entry;
      } else {
        data.works.push(entry);
      }
      closeModal("workModal");
      persist("Work saved!");
    });

    /* Save article */
    document.getElementById("articleForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const idx = Number(document.getElementById("a_idx").value);
      const entry = {
        id: "art-" + Date.now(),
        topic_en: document.getElementById("a_topic_en").value.trim(),
        topic_id: document.getElementById("a_topic_id").value.trim(),
        title_en: document.getElementById("a_title_en").value.trim(),
        title_id: document.getElementById("a_title_id").value.trim(),
        excerpt_en: document.getElementById("a_exc_en").value.trim(),
        excerpt_id: document.getElementById("a_exc_id").value.trim(),
        leftHtml_en: document.getElementById("a_left_en").value.trim(),
        rightHtml_en: document.getElementById("a_right_en").value.trim(),
        leftHtml_id: document.getElementById("a_left_id").value.trim(),
        rightHtml_id: document.getElementById("a_right_id").value.trim()
      };
      if (idx >= 0 && data.articles[idx]) {
        entry.id = data.articles[idx].id;
        data.articles[idx] = entry;
      } else {
        data.articles.push(entry);
      }
      closeModal("articleModal");
      persist("Article saved!");
    });

    /* Save profile */
    document.getElementById("profileForm").addEventListener("submit", (e) => {
      e.preventDefault();
      data.profile = {
        name: document.getElementById("p_name").value.trim(),
        handle: document.getElementById("p_handle").value.trim(),
        role_en: document.getElementById("p_role_en").value.trim(),
        role_id: document.getElementById("p_role_id").value.trim(),
        bio_en: document.getElementById("p_bio_en").value.trim(),
        bio_id: document.getElementById("p_bio_id").value.trim(),
        location: document.getElementById("p_location").value.trim(),
        email: document.getElementById("p_email").value.trim(),
        open_en: document.getElementById("p_open_en").value.trim(),
        open_id: document.getElementById("p_open_id").value.trim(),
        github: document.getElementById("p_github").value.trim(),
        linkedin: document.getElementById("p_linkedin").value.trim(),
        kofi: document.getElementById("p_kofi").value.trim()
      };
      persist("Profile saved!");
    });

    /* Delegated edit / delete buttons */
    document.addEventListener("click", (e) => {
      const ew = e.target.closest("[data-edit-work]");
      if (ew) return openWorkForm(Number(ew.dataset.editWork));

      const dw = e.target.closest("[data-del-work]");
      if (dw) {
        if (confirm("Delete this work?")) {
          data.works.splice(Number(dw.dataset.delWork), 1);
          persist("Work deleted");
        }
        return;
      }

      const ea = e.target.closest("[data-edit-article]");
      if (ea) return openArticleForm(Number(ea.dataset.editArticle));

      const da = e.target.closest("[data-del-article]");
      if (da) {
        if (confirm("Delete this article?")) {
          data.articles.splice(Number(da.dataset.delArticle), 1);
          persist("Article deleted");
        }
      }
    });

    /* Export / Import / Reset */
    document.getElementById("exportJsBtn").addEventListener("click", () => {
      downloadFile("content-store.js", buildExportJsSource(), "application/javascript");
      showToast("Downloaded content-store.js");
    });

    document.getElementById("exportJsonBtn").addEventListener("click", () => {
      downloadFile("portfolio-content.json", JSON.stringify(data, null, 2), "application/json");
      showToast("Downloaded JSON");
    });

    document.getElementById("importJsonInput").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (parsed.profile) data.profile = Object.assign({}, data.profile, parsed.profile);
          if (Array.isArray(parsed.works)) data.works = parsed.works;
          if (Array.isArray(parsed.articles)) data.articles = parsed.articles;
          persist("JSON imported!");
        } catch {
          showToast("Invalid JSON file");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("resetBtn").addEventListener("click", () => {
      if (confirm("Reset all content back to default?")) {
        data = window.ContentStore.reset();
        renderAll();
        showToast("Reset to default");
      }
    });
  }

  /* ── AUTHENTICATION (Vercel /api/auth + Local Preview Fallback) ── */
  const isLocalHost =
    window.location.protocol === "file:" ||
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

  let useLocalFallback = false;

  function unlockStudio() {
    document.body.classList.remove("is-locked");
    renderAll();
  }

  function lockStudio() {
    document.body.classList.add("is-locked");
    const passInput = document.getElementById("loginPass");
    if (passInput) passInput.value = "";
  }

  function triggerLoginError(msg) {
    const err = document.getElementById("loginError");
    const card = document.getElementById("loginCard");
    if (err) err.textContent = msg;
    if (card) {
      card.classList.remove("is-shake");
      void card.offsetWidth;
      card.classList.add("is-shake");
    }
  }

  async function initAuth() {
    const form = document.getElementById("loginForm");
    const modeLabel = document.getElementById("loginMode");
    const submitBtn = document.getElementById("loginSubmitBtn");
    const logoutBtn = document.getElementById("logoutBtn");

    /* Check existing server session on Vercel */
    if (window.location.protocol !== "file:") {
      try {
        const res = await fetch("/api/auth", { credentials: "same-origin" });
        if (res.ok) {
          const body = await res.json();
          if (body && body.authenticated) {
            unlockStudio();
          }
        } else if (res.status === 404 && isLocalHost) {
          useLocalFallback = true;
        }
      } catch {
        if (isLocalHost) useLocalFallback = true;
      }
    } else {
      useLocalFallback = true;
    }

    if (useLocalFallback) {
      if (modeLabel) modeLabel.textContent = "Local Preview";
      if (sessionStorage.getItem("localAdminAuth") === "1") {
        unlockStudio();
      }
    }

    if (form) {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const username = document.getElementById("loginUser").value.trim();
        const password = document.getElementById("loginPass").value;
        const err = document.getElementById("loginError");
        if (err) err.textContent = "";

        if (useLocalFallback) {
          /* Local-only preview credential when running without Vercel serverless functions */
          if (username === "hafid" && password === "hafid123") {
            sessionStorage.setItem("localAdminAuth", "1");
            unlockStudio();
            showToast("Signed in (Local Preview)");
          } else {
            triggerLoginError("Local preview: gunakan hafid / hafid123");
          }
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Verifying...";
        }

        try {
          const res = await fetch("/api/auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ username, password })
          });
          const body = await res.json().catch(() => ({}));
          if (res.ok && body.ok) {
            unlockStudio();
            showToast("Signed in!");
          } else {
            triggerLoginError(body.error || "Username atau password salah.");
          }
        } catch {
          triggerLoginError("Gagal terhubung ke server auth.");
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Sign In →";
          }
        }
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        if (useLocalFallback) {
          sessionStorage.removeItem("localAdminAuth");
        } else {
          try { await fetch("/api/auth", { method: "DELETE", credentials: "same-origin" }); } catch { /* ignore */ }
        }
        lockStudio();
        showToast("Logged out");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initTabs();
    initEvents();
    initAuth();
  });
})();
