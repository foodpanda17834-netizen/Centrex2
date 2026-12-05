// Copy-to-clipboard for command snippets: button, tap-to-copy, toast, and
// colored arguments. Also shows a friendly message if config.js fails to load.
(function () {
  "use strict";
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  // Colors <required> and [optional] arguments. The copied text stays plain.
  function highlight(text) {
    return String(text).split(/(<[^<>]+>|\[[^\[\]]+\])/).map(function (part) {
      if (/^<[^<>]+>$/.test(part)) return '<span class="arg-req">' + esc(part) + "</span>";
      if (/^\[[^\[\]]+\]$/.test(part)) return '<span class="arg-opt">' + esc(part) + "</span>";
      return esc(part);
    }).join("");
  }

  // Markup for a command with a copy button next to it. opts.plain skips argument colors.
  window.copyCode = function (text, opts) {
    var plain = opts && opts.plain, label = (opts && opts.label) || "Copy command";
    return '<div class="code-wrap"><code title="Tap to copy">' + (plain ? esc(text) : highlight(text)) + "</code>" +
      '<button type="button" class="copy-btn" data-copy="' + esc(text) + '" aria-label="' + esc(label) + '" title="Copy">' + ICON + "</button></div>";
  };

  // Toast
  var toast, toastTimer;
  function say(msg) {
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast copy-toast"; toast.setAttribute("role", "status"); toast.setAttribute("aria-live", "polite");
    }
    // A modal <dialog> sits above everything, so show the toast inside it while it is open.
    var host = document.querySelector("dialog[open]") || document.body;
    if (toast.parentNode !== host) host.appendChild(toast);
    toast.textContent = msg; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 1800);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); } finally { document.body.removeChild(ta); }
    });
  }

  // Copies text and gives feedback on the given button (if any).
  window.copyToClipboard = function (text, btn) {
    return copyText(text).then(function () {
      say("Copied: " + (text.length > 48 ? text.slice(0, 47) + "\u2026" : text));
      if (!btn) return;
      btn.classList.add("copied"); btn.innerHTML = CHECK; btn.title = "Copied!";
      clearTimeout(btn._t);
      btn._t = setTimeout(function () { btn.classList.remove("copied"); btn.innerHTML = ICON; btn.title = "Copy"; }, 1500);
    }, function () { say("Couldn't copy. Select the text and copy it manually."); });
  };

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".copy-btn");
    var code = !btn && e.target.closest && e.target.closest(".code-wrap code");
    if (code) {
      if (String(window.getSelection && window.getSelection()) !== "") return; // let people select text
      btn = code.parentNode.querySelector(".copy-btn");
    }
    if (!btn || !btn.hasAttribute("data-copy")) return;
    e.preventDefault(); e.stopPropagation();
    window.copyToClipboard(btn.getAttribute("data-copy"), btn);
  });

  // If config.js is missing or has a typo, say so instead of leaving a blank page.
  document.addEventListener("DOMContentLoaded", function () {
    if (window.SITE_CONFIG) return;
    var box = document.createElement("div");
    box.className = "load-error"; box.setAttribute("role", "alert");
    box.innerHTML = "<strong>This page couldn't load its content.</strong> Please refresh. If it keeps happening, the site's settings file may have an error.";
    (document.querySelector("main") || document.body).prepend(box);
  });
})();
