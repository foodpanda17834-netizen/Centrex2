(function () {
  "use strict";
  var C = window.SITE_CONFIG, $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  all("[data-bot-name]").forEach(function (e) { e.textContent = C.botName; });
  all("[data-logo]").forEach(function (e) { e.src = C.logo; });
  var colors = C.colors || {};
  Object.keys(colors).forEach(function (n) { document.documentElement.style.setProperty("--" + n, colors[n]); });
  try { if (localStorage.getItem("theme") === "light") { document.documentElement.setAttribute("data-theme", "light"); document.documentElement.style.removeProperty("--bg"); document.documentElement.style.removeProperty("--panel"); } } catch (e) { /* ignore */ }
  document.title = document.title + " | " + C.botName;
  $("#year").textContent = new Date().getFullYear();
  $("#tplNotice").hidden = C.legalIsTemplate === false;
  if (C.legalLastUpdated) { $("#updated").textContent = "Last updated: " + C.legalLastUpdated; $("#updated").hidden = false; }
  var ok = /^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/.test(C.contactEmail || "");
  var link = $("#contactLink");
  var owner = String(C.contactDiscord || "").trim(), support = /^https?:\/\/[^\s"'<>]+$/i.test(C.supportUrl || "") ? C.supportUrl : "";
  if (ok) { link.href = "mailto:" + C.contactEmail; link.textContent = C.contactEmail; }
  else if (owner) {
    link.textContent = owner + " on Discord";
    if (support) { link.href = support; link.target = "_blank"; link.rel = "noopener noreferrer"; }
    else link.addEventListener("click", function (e) { e.preventDefault(); });
  }
  else link.addEventListener("click", function (e) { e.preventDefault(); });
})();
