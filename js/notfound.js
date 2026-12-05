(function () {
  "use strict";
  var C = window.SITE_CONFIG;
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  document.getElementById("year").textContent = new Date().getFullYear();
  if (!C) return;
  document.title = "Page not found | " + C.botName;
  var colors = C.colors || {};
  Object.keys(colors).forEach(function (n) { document.documentElement.style.setProperty("--" + n, colors[n]); });
  if (document.documentElement.getAttribute("data-theme") === "light") { document.documentElement.style.removeProperty("--bg"); document.documentElement.style.removeProperty("--panel"); }
  all("[data-bot-name]").forEach(function (e) { e.textContent = C.botName; });
  all("[data-logo]").forEach(function (e) { e.src = C.logo; });
  var ok = /^https?:\/\/[^\s"'<>]+$/i.test(C.supportUrl || "");
  all("[data-support]").forEach(function (a) {
    if (ok) { a.href = C.supportUrl; a.target = "_blank"; a.rel = "noopener noreferrer"; } else a.hidden = true;
  });
})();
