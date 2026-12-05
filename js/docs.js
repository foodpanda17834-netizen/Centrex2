(function () {
  "use strict";
  var C = window.SITE_CONFIG;
  if (!C) return; // copy.js shows an error message
  var D = C.docs || {};
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  // Tiny formatter: `code` and **bold**, after escaping.
  var md = function (t) { return esc(t).replace(/`([^`]+)`/g, '<code class="ic">$1</code>').replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"); };
  var slug = function (t) { return "m-" + String(t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Theme and names (same behavior as the other pages)
  var root = document.documentElement, colors = C.colors || {};
  Object.keys(colors).forEach(function (n) { root.style.setProperty("--" + n, colors[n]); });
  if (root.getAttribute("data-theme") === "light") { root.style.removeProperty("--bg"); root.style.removeProperty("--panel"); }
  $$("[data-bot-name]").forEach(function (e) { e.textContent = C.botName; });
  $$("[data-logo]").forEach(function (e) { e.src = C.logo; });
  document.title = "Documentation | " + C.botName;
  var emptyBtn = $("#docClear");
  if (emptyBtn) emptyBtn.addEventListener("click", function () { input.value = ""; input.dispatchEvent(new Event("input")); input.focus(); });
  $("#year").textContent = new Date().getFullYear();
  var support = /^https?:\/\/[^\s"'<>]+$/i.test(C.supportUrl || "") ? C.supportUrl : "";
  $$("[data-support]").forEach(function (a) {
    if (support) { a.href = support; a.target = "_blank"; a.rel = "noopener noreferrer"; }
    else a.addEventListener("click", function (e) { e.preventDefault(); });
  });

  var cats = C.commands.map(function (c) { return c.category; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
  var hue = function (cat) { return (cats.indexOf(cat) * 47) % 360; };
  var sections = [];

  function steps(list) {
    return '<ol class="steps">' + list.map(function (s) { return "<li>" + md(s) + "</li>"; }).join("") + "</ol>";
  }
  if (D.start) sections.push({ id: "m-start", title: D.start.title || "Getting started", html: '<div class="guide"><p>' + md(D.start.intro || "") + "</p>" + steps(D.start.steps || []) + "</div>" });

  cats.forEach(function (cat) {
    var g = (D.guides || {})[cat], cmds = C.commands.filter(function (c) { return c.category === cat; });
    var html = '<div class="guide">' + (g ? "<p>" + md(g.intro) + "</p>" + steps(g.steps || []) : "") + "</div>" +
      '<h3 class="ref">Commands</h3><div class="cmd-list">' + cmds.map(function (c) {
        var ex = CMDMETA.example(c);
        return '<div class="cmd-row"><b class="cn">' + esc(c.name) + "</b>" + CMDMETA.permBadge(c) + "<p>" + esc(c.description) + "</p>" + copyCode(c.usage) +
          (ex ? '<div class="ex-row"><span class="ex-label">Example</span>' + copyCode(ex, { plain: true, label: "Copy example" }) + "</div>" : "") + "</div>";
      }).join("") + "</div>";
    sections.push({ id: slug(cat), title: cat, hue: hue(cat), html: html });
  });

  if ((D.troubleshooting || []).length) sections.push({ id: "m-troubleshooting", title: "Troubleshooting", html: '<div class="guide faqs">' + D.troubleshooting.map(function (t) {
    return '<details class="card faq"><summary>' + esc(t.q) + "</summary><p>" + md(t.a) + "</p></details>";
  }).join("") + "</div>" });

  $("#docMain").innerHTML = sections.map(function (s) {
    return '<section class="doc-sec" id="' + s.id + '" style="--h:' + (s.hue || 260) + '"><h2>' + esc(s.title) + "</h2>" + s.html + "</section>";
  }).join("");
  $("#toc").innerHTML = sections.map(function (s) { return '<a href="#' + s.id + '">' + esc(s.title) + "</a>"; }).join("");

  // Search: filters command rows and hides guides while searching
  var input = $("#docSearch");
  input.addEventListener("input", function () {
    var q = input.value.trim().toLowerCase(), shownRows = 0;
    document.body.classList.toggle("searching", !!q);
    $$(".doc-sec").forEach(function (sec) {
      var rows = $$(".cmd-row", sec), any = false;
      rows.forEach(function (r) { var hit = !q || r.textContent.toLowerCase().indexOf(q) > -1; r.hidden = !hit; if (hit) { any = true; shownRows++; } });
      sec.hidden = !!q && (!rows.length || !any);
    });
    $$("#toc a").forEach(function (a) { var s = $(a.getAttribute("href")); a.hidden = s.hidden; });
    $("#docEmpty").hidden = !q || shownRows > 0;
    $("#docCount").textContent = q ? shownRows + (shownRows === 1 ? " command matches" : " commands match") : "";
  });
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  // Highlight the current section in the contents list
  var links = $$("#toc a");
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (en.isIntersecting) links.forEach(function (l) { l.classList.toggle("active", l.getAttribute("href") === "#" + en.target.id); });
    });
  }, { rootMargin: "-20% 0px -70% 0px" });
  $$(".doc-sec").forEach(function (s) { spy.observe(s); });
})();
