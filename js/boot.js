// Runs first (in <head>): applies the theme before the page paints, wires the
// theme toggle, and loads optional privacy-friendly analytics.
(function () {
  "use strict";
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;

  function saved() {
    try { var s = localStorage.getItem("theme"); return s === "light" || s === "dark" ? s : null; } catch (e) { return null; }
  }
  function current() { return saved() || (mq && mq.matches ? "light" : "dark"); }

  function apply(t) {
    var cc = (window.SITE_CONFIG || {}).colors || {};
    root.setAttribute("data-theme", t);
    if (t === "light") { root.style.removeProperty("--bg"); root.style.removeProperty("--panel"); }
    else { if (cc.bg) root.style.setProperty("--bg", cc.bg); if (cc.panel) root.style.setProperty("--panel", cc.panel); }
    var btn = document.getElementById("themeBtn");
    if (btn) {
      btn.setAttribute("aria-pressed", t === "light");
      btn.setAttribute("aria-label", t === "light" ? "Switch to dark theme" : "Switch to light theme");
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "light" ? "#f4f6fc" : (cc.bg || "#05070f"));
  }

  apply(current());

  document.addEventListener("DOMContentLoaded", function () {
    apply(current());
    var btn = document.getElementById("themeBtn");
    if (btn) btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      apply(next);
      try { localStorage.setItem("theme", next); } catch (e) { /* storage unavailable */ }
    });
    // Follow the system setting live, unless the visitor picked a theme themselves.
    if (mq && mq.addEventListener) mq.addEventListener("change", function () { if (!saved()) apply(current()); });

    // Optional analytics (Plausible). Off unless analytics.plausibleDomain is set in config.js.
    var A = (window.SITE_CONFIG || {}).analytics || {};
    var dnt = navigator.doNotTrack === "1" || window.doNotTrack === "1";
    if (A.plausibleDomain && /^[a-z0-9.-]+$/i.test(A.plausibleDomain) && !dnt) {
      var s = document.createElement("script");
      s.defer = true; s.setAttribute("data-domain", A.plausibleDomain);
      s.src = "https://plausible.io/js/script.js";
      document.head.appendChild(s);
    }
  });
})();
