// Copy-to-clipboard buttons for command usage snippets.
(function () {
  "use strict";
  var escAttr = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  // Returns markup for a command with a copy button next to it.
  window.copyCode = function (text) {
    return '<div class="code-wrap"><code>' + escAttr(text) + '</code>' +
      '<button type="button" class="copy-btn" data-copy="' + escAttr(text) + '" aria-label="Copy command" title="Copy">' + ICON + '</button></div>';
  };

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

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".copy-btn");
    if (!btn) return;
    e.preventDefault(); e.stopPropagation();
    copyText(btn.getAttribute("data-copy")).then(function () {
      btn.classList.add("copied"); btn.innerHTML = CHECK; btn.title = "Copied!"; btn.setAttribute("aria-label", "Copied");
      clearTimeout(btn._t);
      btn._t = setTimeout(function () { btn.classList.remove("copied"); btn.innerHTML = ICON; btn.title = "Copy"; btn.setAttribute("aria-label", "Copy command"); }, 1500);
    }, function () { btn.title = "Copy failed"; });
  });
})();
