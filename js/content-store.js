/* content-store.js — Thin client cache + live sync from Flask /api/bootstrap (single source of truth in Python/SQLite) */

(function () {
  "use strict";

  const STORAGE_KEY = "razorbook_content_v2";

  const FALLBACK_CONTENT = {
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
    works: [],
    articles: []
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeWork(w) {
    if (!w || typeof w !== "object") return w;
    return Object.assign({}, w, {
      id: w.slug || String(w.id || ""),
      slug: w.slug || String(w.id || ""),
      repoUrl: w.repoUrl || w.repo_url || "",
      demoUrl: w.demoUrl || w.demo_url || "",
      frameStyle: w.frameStyle || w.frame_style || "none"
    });
  }

  function normalizeArticle(a) {
    if (!a || typeof a !== "object") return a;
    return Object.assign({}, a, {
      id: a.slug || String(a.id || "")
    });
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(FALLBACK_CONTENT);
      const parsed = JSON.parse(raw);
      return {
        profile: Object.assign({}, FALLBACK_CONTENT.profile, parsed.profile || {}),
        works: Array.isArray(parsed.works) ? parsed.works.map(normalizeWork) : [],
        articles: Array.isArray(parsed.articles) ? parsed.articles.map(normalizeArticle) : []
      };
    } catch {
      return clone(FALLBACK_CONTENT);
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
    return clone(FALLBACK_CONTENT);
  }

  async function syncFromApi() {
    try {
      const res = await fetch("/api/bootstrap", { headers: { Accept: "application/json" } });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data || !data.ok) return null;
      const normalized = {
        profile: Object.assign({}, FALLBACK_CONTENT.profile, data.profile || {}),
        works: Array.isArray(data.works) ? data.works.map(normalizeWork) : [],
        articles: Array.isArray(data.articles) ? data.articles.map(normalizeArticle) : []
      };
      save(normalized);
      window.dispatchEvent(new CustomEvent("razorbook:content-ready", { detail: normalized }));
      return normalized;
    } catch {
      return null;
    }
  }

  window.ContentStore = {
    STORAGE_KEY,
    DEFAULT_CONTENT: FALLBACK_CONTENT,
    load,
    save,
    reset,
    syncFromApi
  };

  if (typeof window !== "undefined" && window.location && window.location.protocol !== "file:") {
    syncFromApi();
  }
})();
