(function () {
  "use strict";
  var C = window.SITE_CONFIG, S = window.SITE;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = S.esc;
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function hideSection(id) {
    $("#" + id).hidden = true;
    $$('.flinks a[href="#' + id + '"]').forEach(function (a) { a.hidden = true; });
  }

  // Pricing
  if (C.showPricing === false || !(C.plans || []).length) hideSection("pricing");
  else {
    if (C.pricingAreExamples === false) $("#pricingNote").textContent = "Choose the plan that fits your server.";
    $("#pricingGrid").innerHTML = C.plans.map(function (p) {
      return '<article class="card plan reveal' + (p.featured ? " featured" : "") + '"><h3>' + esc(p.name) + '</h3><p class="price"><b>' + esc(p.price) + "</b> <span>" + esc(p.period || "") + "</span></p><ul>" +
        (p.features || []).map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + '</ul><a class="btn ' + (p.featured ? "btn-primary" : "btn-ghost") + '" href="#" data-invite>' + esc(p.cta || "Get started") + "</a></article>";
    }).join("");
    S.bindLink("#pricingGrid [data-invite]", S.safeUrl(C.inviteUrl), "Invite link not set. Add inviteUrl in js/config.js.");
  }

  // Changelog
  if (!(C.changelog || []).length) hideSection("changelog");
  else {
    if (C.changelogAreExamples === false) $("#changelogNote").textContent = "Recent updates to the bot.";
    $("#timeline").innerHTML = C.changelog.map(function (c) {
      return '<li class="reveal"><span class="ver">' + esc(c.version) + "</span> <time>" + esc(c.date || "") + "</time><ul>" +
        (c.notes || []).map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + "</ul></li>";
    }).join("");
  }

  // FAQ
  if (!(C.faq || []).length) hideSection("faq");
  else $("#faqList").innerHTML = C.faq.map(function (f) {
    return '<details class="card faq reveal"><summary>' + esc(f.q) + "</summary><p>" + esc(f.a) + "</p></details>";
  }).join("");
  S.reveal();

  // Live stats (optional). If it fails, only the numbers set in config.js are shown.
  if (S.safeUrl(C.statsEndpoint) && window.fetch) {
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 6000);
    fetch(C.statsEndpoint, { signal: ctl.signal, cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("bad status"); return r.json(); })
      .then(function (d) {
        var any = false;
        C.stats.forEach(function (s, i) {
          var v = d && d[s.key];
          if (typeof v !== "number" || !isFinite(v) || v < 0) return;
          s.value = v; any = true;
          var el = $('#statGrid b[data-i="' + i + '"]');
          if (el && S.statsDone()) el.textContent = S.fmt(s, v);
        });
        if (any) {
          $$("#statGrid .card").forEach(function (card) { card.hidden = typeof C.stats[card.dataset.s].value !== "number"; });
          S.showStats(true);
          $("#statsNote").textContent = "Live numbers from the bot.";
        }
      })
      .catch(function () { /* keep whatever is in config.js */ })
      .then(function () { clearTimeout(timer); });
  }

  // Status page link (optional)
  if (S.safeUrl(C.statusUrl)) {
    var fl = $(".flinks"), sa = document.createElement("a");
    sa.href = C.statusUrl; sa.textContent = "Status"; sa.target = "_blank"; sa.rel = "noopener noreferrer";
    fl.insertBefore(sa, $("#socials"));
  }

  // (The light/dark theme toggle lives in js/boot.js.)

  // Command palette (Ctrl/Cmd+K or "/")
  var dlg = $("#palette"), pin = $("#palInput"), plist = $("#palList"), palBtn = $("#palBtn"), sel = 0, items = [];
  if (typeof dlg.showModal !== "function") palBtn.hidden = true;
  else {
    var COPY_ICON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
    var render = function () {
      var q = pin.value.trim().toLowerCase();
      items = C.commands.filter(function (c) { return (c.name + " " + c.description + " " + c.category + " " + c.usage).toLowerCase().indexOf(q) > -1; }).slice(0, 30);
      sel = 0;
      plist.innerHTML = items.length ? items.map(function (c, i) {
        return '<li role="option" id="pal' + i + '" data-i="' + i + '" aria-selected="' + (i === 0) + '"><b>' + esc(c.name) + "</b><span>" + esc(c.description) + '</span><button type="button" class="copy-btn pal-copy" tabindex="-1" data-copy="' + esc(c.usage) + '" aria-label="Copy ' + esc(c.name) + ' usage" title="Copy usage">' + COPY_ICON + "</button></li>";
      }).join("") : '<li class="none">No commands found</li>';
      pin.setAttribute("aria-activedescendant", items.length ? "pal0" : "");
    };
    var move = function (d) {
      if (!items.length) return;
      sel = (sel + d + items.length) % items.length;
      $$("#palList li").forEach(function (li, i) { li.setAttribute("aria-selected", i === sel); });
      pin.setAttribute("aria-activedescendant", "pal" + sel);
      var el = $("#pal" + sel); if (el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
    };
    var choose = function (i) {
      var c = items[i]; if (!c) return;
      dlg.close();
      $$(".chip")[0].click();
      var box = $("#search"); box.value = c.name; box.dispatchEvent(new Event("input"));
      $("#commands").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    };
    var open = function () { if (dlg.open) return; dlg.showModal(); pin.value = ""; render(); pin.focus(); };
    palBtn.addEventListener("click", open);
    pin.addEventListener("input", render);
    pin.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter" && e.shiftKey) { e.preventDefault(); if (items[sel]) window.copyToClipboard(items[sel].usage); }
      else if (e.key === "Enter") { e.preventDefault(); choose(sel); }
    });
    plist.addEventListener("click", function (e) { if (e.target.closest(".copy-btn")) return; var li = e.target.closest("li[data-i]"); if (li) choose(+li.dataset.i); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    document.addEventListener("keydown", function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName);
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); open(); }
      else if (e.key === "/" && !typing && !dlg.open) { e.preventDefault(); open(); }
    });
  }

  // Particle network background (skipped for reduced motion)
  var cv = $("#fx");
  if (reduceMotion || !cv.getContext) cv.hidden = true;
  else {
    var ctx = cv.getContext("2d"), pts = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), raf = 0;
    var cs = getComputedStyle(root), col = [cs.getPropertyValue("--cyan").trim() || "#22d3ee", cs.getPropertyValue("--purple").trim() || "#8b5cf6"];
    var size = function () {
      W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(70, Math.round(W * H / 18000));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, c: i % 2 });
    };
    var frame = function () {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.globalAlpha = .6; ctx.fillStyle = col[p.c];
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, 6.283); ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 12100) { ctx.globalAlpha = (1 - d / 12100) * .25; ctx.strokeStyle = col[0]; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
      raf = requestAnimationFrame(frame);
    };
    size(); frame();
    window.addEventListener("resize", size);
    document.addEventListener("visibilitychange", function () {
      cancelAnimationFrame(raf); if (!document.hidden) frame();
    });
  }
})();
