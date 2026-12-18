/* js/renderers.js — Modular UI renderers separated from 3D Book engine (main.js) */

(function () {
  "use strict";

  const ALLOWED_TAGS = new Set([
    "P", "H3", "H4", "BLOCKQUOTE", "PRE", "CODE",
    "UL", "OL", "LI", "STRONG", "B", "EM", "I", "BR", "SPAN", "A"
  ]);

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sanitizeArticleHtml(rawHtml) {
    if (!rawHtml) return "";
    const tpl = document.createElement("template");
    tpl.innerHTML = String(rawHtml);

    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 1) {
          const tag = child.tagName.toUpperCase();
          if (!ALLOWED_TAGS.has(tag)) {
            if (tag === "SCRIPT" || tag === "STYLE" || tag === "IFRAME" || tag === "OBJECT" || tag === "EMBED") {
              child.remove();
            } else {
              walk(child);
              child.replaceWith(...Array.from(child.childNodes));
            }
            return;
          }
          Array.from(child.attributes).forEach((attr) => {
            const name = attr.name.toLowerCase();
            if (tag === "A" && name === "href") {
              const val = attr.value.trim();
              if (!/^(https?:\/\/|mailto:|#|\/)/i.test(val)) {
                child.removeAttribute("href");
              } else {
                child.setAttribute("rel", "noopener noreferrer");
                if (/^https?:\/\//i.test(val)) child.setAttribute("target", "_blank");
              }
            } else if (tag === "A" && (name === "target" || name === "rel")) {
              /* handled above */
            } else {
              child.removeAttribute(attr.name);
            }
          });
          walk(child);
        } else if (child.nodeType === 8) {
          child.remove();
        }
      });
    };

    walk(tpl.content);
    return tpl.innerHTML;
  }

  function renderStructuredBlocks(blocks) {
    if (!Array.isArray(blocks) || !blocks.length) return "";
    return blocks.map((b) => {
      if (!b || typeof b !== "object") return "";
      const type = String(b.type || "paragraph").toLowerCase();
      if (type === "heading") return "<h3>" + escapeHtml(b.text) + "</h3>";
      if (type === "quote") return "<blockquote>" + escapeHtml(b.text) + "</blockquote>";
      if (type === "code") return "<pre><code>" + escapeHtml(b.text) + "</code></pre>";
      if (type === "list" && Array.isArray(b.items)) {
        return "<ul>" + b.items.map((it) => "<li>" + escapeHtml(it) + "</li>").join("") + "</ul>";
      }
      return "<p>" + escapeHtml(b.text) + "</p>";
    }).join("");
  }

  function renderErrorFallback(isId) {
    const msg = isId ? "Konten sementara tidak tersedia." : "Content temporarily unavailable.";
    return '<p class="page-text" style="color:var(--muted);font-style:italic;">' + escapeHtml(msg) + "</p>";
  }

  function renderWorkCard(w, t, isId) {
    const statusMap = {
      "Live": t.status_live || "Live",
      "Prototype": t.status_prototype || "Prototype",
      "Archived": t.status_archived || "Archived",
      "WIP": t.status_wip || "WIP",
      "In Progress": t.status_wip || "WIP",
      "Finished": t.status_live || "Live"
    };
    const statusLabel = statusMap[w.status] || w.status || "WIP";
    const desc = (isId ? w.desc_id : w.desc_en) || w.desc_en || "";
    const outcome = (isId ? w.outcome_id : w.outcome_en) || w.outcome_en || "";
    const slug = encodeURIComponent(w.slug || w.id || "");
    const detailHref = "work.html?slug=" + slug;
    const detailLabel = isId ? "Detail →" : "Case Study →";
    const sourceLabel = t.p_view || "Source ↗";

    let frameHtml = "";
    if (w.image) {
      const cls = w.frameStyle === "loka"
        ? "work-frame work-frame--loka"
        : w.frameStyle === "notebeans"
          ? "work-frame work-frame--notebeans"
          : "work-frame";
      frameHtml = '<div class="' + cls + '"><img src="' + escapeHtml(w.image) + '" alt="' + escapeHtml(w.title) + '"></div>';
    } else {
      const slugClean = escapeHtml((w.id || w.title || "app").toLowerCase().replace(/\s+/g, "-"));
      const stackFirst = escapeHtml((w.stack || "sandbox").split("·")[0].trim().toLowerCase());
      frameHtml =
        '<div class="work-frame work-frame--code" aria-hidden="true">' +
        '<div class="work-code-preview">' +
        '<div><span class="wc-dim">$</span> <span class="wc-accent">' + stackFirst + '</span> run ' + slugClean + "</div>" +
        '<div><span class="wc-dim">&gt;</span> loading prompt pipeline &amp; local tools...</div>' +
        '<div><span class="wc-ok">ready</span> <span class="wc-dim">· interactive sandbox active</span></div>' +
        "</div>" +
        "</div>";
    }

    const detailHtml = '<a href="' + detailHref + '" class="text-link">' + escapeHtml(detailLabel) + "</a>";
    const repoHtml = w.repoUrl
      ? '<a href="' + escapeHtml(w.repoUrl) + '" target="_blank" rel="noopener" class="text-link">' + escapeHtml(sourceLabel) + "</a>"
      : "";
    const linksHtml = '<span class="work-links">' + detailHtml + (repoHtml ? " · " + repoHtml : "") + "</span>";
    const outcomeHtml = outcome ? '<p class="work-outcome">' + escapeHtml(outcome) + "</p>" : "";

    return (
      '<article class="work-entry">' +
      '<div class="work-head">' +
      '<h3 class="work-title"><a href="' + detailHref + '">' + escapeHtml(w.title) + "</a></h3>" +
      '<span class="work-meta">' + escapeHtml(statusLabel) + (w.year ? " · " + escapeHtml(w.year) : "") + "</span>" +
      "</div>" +
      frameHtml +
      '<p class="work-desc">' + escapeHtml(desc) + "</p>" +
      outcomeHtml +
      '<div class="work-foot">' +
      '<span class="work-stack-line">' + escapeHtml(w.stack) + "</span>" +
      linksHtml +
      "</div>" +
      "</article>"
    );
  }

  function renderArticleList(articles, readTxt, isId) {
    if (!Array.isArray(articles) || !articles.length) return renderErrorFallback(isId);
    return articles.slice(0, 4).map((a, idx) => {
      const topic = isId ? (a.topic_id || a.topic_en) : a.topic_en;
      const title = isId ? (a.title_id || a.title_en) : a.title_en;
      const exc = isId ? (a.excerpt_id || a.excerpt_en) : a.excerpt_en;
      return (
        '<article class="note-item">' +
        '<p class="note-meta">' + escapeHtml(topic) + "</p>" +
        '<h3 class="note-title">' + escapeHtml(title) + "</h3>" +
        '<p class="note-exc">' + escapeHtml(exc) + "</p>" +
        '<button type="button" class="text-link" data-article="' + idx + '">' + escapeHtml(readTxt) + "</button>" +
        "</article>"
      );
    }).join("");
  }

  function renderChangelogRows(items, isId) {
    if (!Array.isArray(items) || !items.length) return "";
    return items.slice(0, 4).map((it) => {
      const summary = isId ? (it.summary_id || it.summary_en) : (it.summary_en || it.summary_id);
      return (
        '<div class="info-row">' +
        '<span class="info-k">' + escapeHtml(it.version) + "</span>" +
        "<span>" + escapeHtml(summary) + "</span>" +
        "</div>"
      );
    }).join("");
  }

  window.BookRenderers = {
    escapeHtml,
    sanitizeArticleHtml,
    renderStructuredBlocks,
    renderErrorFallback,
    renderWorkCard,
    renderArticleList,
    renderChangelogRows
  };
})();
