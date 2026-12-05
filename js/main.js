(function () {
  "use strict";
  var C = window.SITE_CONFIG;
  if (!C) return; // copy.js shows an error message
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var ICONS = {
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    server: '<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/>',
    wrench: '<path d="M14 6a4 4 0 005 5l-9 9a2.1 2.1 0 01-3-3l9-9z"/>',
    game: '<rect x="2" y="7" width="20" height="11" rx="4"/><path d="M7 10v5M4.5 12.5h5M16 11h.01M18 14h.01"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M13 15h4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    bot: '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 16.5h6"/>',
    ticket: '<path d="M3 9V7a2 2 0 012-2h14a2 2 0 012 2v2a3 3 0 000 6v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a3 3 0 000-6z"/><path d="M14 6v2M14 11v2M14 16v2"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-8M2 20h20"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M17 5a3 3 0 010 6M22 20c0-3-2-5-5-5.5"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    scroll: '<path d="M6 3h11a2 2 0 012 2v14a2 2 0 01-2 2H6z"/><path d="M9 8h7M9 12h7M9 16h4"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5c0-1 1.2-1.6 2.5-1.6s2.5.6 2.5 1.7c0 2.2-5 1.1-5 3.5 0 1.1 1.2 1.7 2.5 1.7s2.5-.6 2.5-1.5"/>'
  };
  var CAT_ICON = { "Moderation": "shield", "AntiNuke": "lock", "AutoMod": "bot", "Levelling": "chart", "AFK": "bolt", "Automations": "bolt", "Logging": "scroll", "Permit": "lock", "Reaction Roles": "layers", "Vanity Roles": "users", "Voice": "mic", "Embeds": "layers", "Music": "music", "Role Menus": "layers", "Tracker": "chart", "Autorole": "users", "Autoresponder": "bot", "Server Profile": "wrench", "Config": "wrench", "Join to Create": "mic", "Welcomer": "users", "Fun & Utility": "game", "Emoji Steal": "game", "Tickets": "ticket", "Currency": "coin", "Gambling": "coin" };
  var svg = function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || ICONS.bolt) + "</svg>"; };
  var esc = function (t) {
    return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  };
  // Only plain http(s) links are allowed from the config.
  var safeUrl = function (u) { return /^https?:\/\/[^\s"'<>]+$/i.test(u || "") ? u : ""; };
  var safeEmail = function (e) { return /^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/.test(e || "") ? e : ""; };

  // Theme and text
  var root = document.documentElement.style, colors = C.colors || {};
  Object.keys(colors).forEach(function (n) { root.setProperty("--" + n, colors[n]); });
  document.title = C.botName + " | Discord Bot";
  $$("[data-bot-name]").forEach(function (e) { e.textContent = C.botName; });
  $$("[data-tagline]").forEach(function (e) { e.textContent = C.tagline; });
  $$("[data-description]").forEach(function (e) { e.textContent = C.description; });
  $$("[data-logo]").forEach(function (e) { e.src = C.logo; });
  $("#year").textContent = new Date().getFullYear();
  if (C.statusText) $("#statusText").textContent = C.statusText; else $("#statusLine").hidden = true;
  if (C.commandsAreExamples === false) $("#cmdNote").textContent = "Search every command or pick a module. Server admins can change the prefix.";

  // Toast
  var toast = $("#toast"), toastTimer;
  function notify(msg) {
    toast.textContent = msg; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 4500);
  }

  // Configurable links (unset links show a message instead of breaking)
  function bindLink(sel, url, missingMsg) {
    $$(sel).forEach(function (a) {
      if (url) { a.href = url; if (url.indexOf("mailto:") !== 0) { a.target = "_blank"; a.rel = "noopener noreferrer"; } }
      else a.addEventListener("click", function (e) { e.preventDefault(); notify(missingMsg); });
    });
  }
  bindLink("[data-invite]", safeUrl(C.inviteUrl), "Invite link not set. Add inviteUrl in js/config.js.");
  bindLink("[data-support]", safeUrl(C.supportUrl), "Support server link not set. Add supportUrl in js/config.js.");
  // Documentation: use docsUrl if set, otherwise the built-in docs.html page
  if (safeUrl(C.docsUrl)) bindLink("[data-docs]", safeUrl(C.docsUrl), "");
  else $$("[data-docs]").forEach(function (a) { a.href = "docs.html"; });
  var email = safeEmail(C.contactEmail), owner = String(C.contactDiscord || "").trim();
  // Contact card: the email if set, otherwise the owner's Discord name (the card opens the support server).
  bindLink("[data-contact]", email ? "mailto:" + email : safeUrl(C.supportUrl), "Contact details not set. Add contactEmail or contactDiscord in js/config.js.");
  $("[data-contact-text]").textContent = email || (owner ? "Bot owner on Discord: " + owner : "Contact details not set yet.");
  $("#socials").innerHTML = (C.socials || []).filter(function (s) { return safeUrl(s.url); }).map(function (s) {
    return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.name) + "</a>";
  }).join(" ");

  // Features
  $("#featureGrid").innerHTML = C.features.map(function (f) {
    return '<article class="card reveal" tabindex="0">' + svg(f.icon) + "<h3>" + esc(f.title) + "</h3><p>" + esc(f.text) + "</p></article>";
  }).join("");

  // Module ticker (feature names, repeated so the loop is seamless)
  var tickerItems = C.features.map(function (f) { return "<span>" + esc(f.title) + "</span>"; }).join("");
  $("#tickerTrack").innerHTML = tickerItems + tickerItems;

  // Stats: only real numbers are shown. The section stays hidden until at least one exists.
  var isNum = function (v) { return typeof v === "number" && isFinite(v) && v >= 0; };
  $("#statGrid").innerHTML = C.stats.map(function (s, i) {
    return '<div class="card stat reveal" data-s="' + i + '"' + (isNum(s.value) ? "" : " hidden") + '><b data-i="' + i + '">0</b><p>' + esc(s.label) + "</p></div>";
  }).join("");
  function showStats(on) {
    $("#stats").hidden = !on;
    $$('a[href="#stats"]').forEach(function (a) { a.hidden = !on; });
  }
  showStats(C.stats.some(function (s) { return isNum(s.value); }));
  function fmt(s, v) { return (Number.isInteger(s.value) ? Math.round(v).toLocaleString() : v.toFixed(1)) + (s.suffix || ""); }
  function runStats() {
    $$("#statGrid b").forEach(function (el) {
      var s = C.stats[el.dataset.i], t0 = null;
      if (!isNum(s.value)) return;
      if (reduceMotion) { el.textContent = fmt(s, s.value); return; }
      requestAnimationFrame(function step(t) {
        t0 = t0 || t; var p = Math.min((t - t0) / 1200, 1);
        el.textContent = fmt(s, s.value * p);
        if (p < 1) requestAnimationFrame(step);
      });
    });
  }

  // Commands: search + category filter
  var cats = ["All"].concat(C.commands.map(function (c) { return c.category; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
  var PIN = "\u2605 Pinned";
  cats.splice(1, 0, PIN);
  var favs = [];
  try { favs = JSON.parse(localStorage.getItem("favCmds") || "[]"); if (!Array.isArray(favs)) favs = []; } catch (e) { favs = []; }
  function saveFavs() { try { localStorage.setItem("favCmds", JSON.stringify(favs)); } catch (e) { /* storage unavailable */ } }
  var activeCat = "All", query = "", PAGE = 12, shown = PAGE;
  var hue = function (cat) { return (cats.indexOf(cat) * 47) % 360; };
  $("#chips").innerHTML = cats.map(function (c) { return '<button class="chip" type="button" aria-pressed="' + (c === "All") + '">' + (CAT_ICON[c] ? svg(CAT_ICON[c]) : "") + esc(c) + "</button>"; }).join("");
  function renderCommands() {
    var list = C.commands.filter(function (c) {
      var hit = (c.name + " " + c.description + " " + c.category + " " + c.usage).toLowerCase().indexOf(query) > -1;
      return hit && (activeCat === "All" || (activeCat === PIN ? favs.indexOf(c.name) > -1 : c.category === activeCat));
    });
    // Pinned commands float to the top
    list = list.filter(function (c) { return favs.indexOf(c.name) > -1; }).concat(list.filter(function (c) { return favs.indexOf(c.name) === -1; }));
    $("#cmdGrid").innerHTML = list.slice(0, shown).map(function (c) {
      var on = favs.indexOf(c.name) > -1;
      return '<article class="card" style="--h:' + hue(c.category) + '"><span class="cat">' + (CAT_ICON[c.category] ? svg(CAT_ICON[c.category]) : "") + esc(c.category) + '</span><div class="name">' + esc(c.name) + "</div><p>" + esc(c.description) + "</p>" +
        '<div class="cmd-meta">' + CMDMETA.permBadge(c) + '<button type="button" class="fav-btn" data-fav="' + esc(c.name) + '" aria-pressed="' + on + '" aria-label="' + (on ? "Unpin " : "Pin ") + esc(c.name) + '" title="' + (on ? "Unpin" : "Pin to top") + '">' + (on ? "\u2605" : "\u2606") + "</button></div>" + copyCode(c.usage) + "</article>";
    }).join("");
    $("#empty").hidden = list.length > 0;
    $("#emptyMsg").textContent = activeCat === PIN && !query ? "No pinned commands yet. Tap the star on a command to pin it here." : "No commands match. Clear the search or pick another category.";
    $("#count").textContent = list.length + (list.length === 1 ? " command matches" : " commands match");
    var left = list.length - shown, more = $("#moreBtn");
    more.hidden = left <= 0;
    more.textContent = "Show more (" + left + " left)";
  }
  $("#chips").addEventListener("click", function (e) {
    var b = e.target.closest(".chip"); if (!b) return;
    activeCat = b.textContent; shown = PAGE;
    $$(".chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
    renderCommands();
  });
  $("#search").addEventListener("input", function (e) { query = e.target.value.trim().toLowerCase(); shown = PAGE; renderCommands(); });
  $("#moreBtn").addEventListener("click", function () { shown += PAGE; renderCommands(); });
  $("#cmdGrid").addEventListener("click", function (e) {
    var b = e.target.closest(".fav-btn"); if (!b) return;
    var n = b.getAttribute("data-fav"), i = favs.indexOf(n);
    if (i > -1) favs.splice(i, 1); else favs.push(n);
    saveFavs(); renderCommands();
    var again = $('.fav-btn[data-fav="' + n.replace(/"/g, "") + '"]'); if (again) again.focus();
  });
  $("#clearFilters").addEventListener("click", function () {
    query = ""; activeCat = "All"; shown = PAGE; $("#search").value = "";
    $$(".chip").forEach(function (x, i) { x.setAttribute("aria-pressed", i === 0); });
    renderCommands();
  });
  renderCommands();
  // Cards fade in one after another on first load only (not on every keystroke)
  $("#cmdGrid").classList.add("anim");
  setTimeout(function () { $("#cmdGrid").classList.remove("anim"); }, 1200);

  // Mobile menu
  var menu = $("#menu"), btn = $("#menuBtn");
  function setMenu(open) { menu.classList.toggle("open", open); btn.setAttribute("aria-expanded", open); btn.setAttribute("aria-label", open ? "Close menu" : "Open menu"); }
  btn.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); btn.focus(); }
  });
  window.matchMedia("(min-width: 900px)").addEventListener("change", function () { setMenu(false); });

  // Active nav link, scroll reveal, stat count-up
  var links = $$(".menu a[href^='#']:not(.btn)");
  var secObs = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (en.isIntersecting) links.forEach(function (l) { l.classList.toggle("active", l.getAttribute("href") === "#" + en.target.id); });
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  $$("main section[id]").forEach(function (s) { secObs.observe(s); });

  var statsDone = false;
  var revObs = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add("in"); revObs.unobserve(en.target);
      if (!statsDone && en.target.classList.contains("stat")) { statsDone = true; runStats(); }
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach(function (e) { revObs.observe(e); });

  // Hero terminal preview (text from config)
  var term = $("#termBody");
  $("#termTitle").textContent = C.botName;
  var lines = C.terminalDemo || [];
  function isCmd(l) { return /^[\/!]/.test(l); }
  function lineHtml(l) { return (isCmd(l) ? "<b>&gt;</b> " : "") + esc(l); }
  if (reduceMotion || !lines.length) { term.innerHTML = lines.map(lineHtml).join("\n"); }
  else {
    (function play() {
      var out = [], li = 0, ci = 0;
      (function tick() {
        if (li >= lines.length) { setTimeout(play, 3500); return; }
        var l = lines[li], typed = isCmd(l);
        ci = typed ? ci + 1 : l.length;
        var cur = out.concat(lineHtml(l.slice(0, ci))).join("\n");
        term.innerHTML = cur + '<span class="cur"></span>';
        if (ci >= l.length) { out.push(lineHtml(l)); li++; ci = 0; setTimeout(tick, typed ? 500 : 900); }
        else setTimeout(tick, 70);
      })();
    })();
  }

  // Card spotlight follows pointer; scroll progress bar
  document.addEventListener("pointermove", function (e) {
    var c = e.target.closest && e.target.closest(".card");
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
  }, { passive: true });
  var bar = $("#bar");
  window.addEventListener("scroll", function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (h > 0 ? Math.min(scrollY / h, 1) : 0) + ")";
  }, { passive: true });

  // Back to top
  var topBtn = $("#top");
  window.addEventListener("scroll", function () { topBtn.hidden = window.scrollY < 600; }, { passive: true });
  topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); });

  window.SITE = {
    esc: esc, safeUrl: safeUrl, bindLink: bindLink, fmt: fmt, notify: notify, showStats: showStats,
    statsDone: function () { return statsDone; },
    reveal: function () { $$(".reveal:not(.in)").forEach(function (e) { revObs.observe(e); }); }
  };
})();
