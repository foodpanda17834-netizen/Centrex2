// Extra info for commands: who can run them, and an auto-built example.
// Every value can be overridden per command in config.js with `perm` or `example`.
(function () {
  "use strict";

  // ---- Permissions -------------------------------------------------------
  // Best-guess defaults. Check them against the bot, then override with
  // `perm: "..."` on a command in config.js if any are different.
  var CAT = {
    "Moderation": "Moderator", "AntiNuke": "Owner / Extra owner", "AutoMod": "Manage Server",
    "Levelling": "Everyone", "AFK": "Everyone", "Automations": "Manage Server", "Logging": "Manage Server",
    "Permit": "Administrator", "Reaction Roles": "Manage Roles", "Vanity Roles": "Manage Roles",
    "Voice": "Moderator", "Embeds": "Manage Server", "Music": "Everyone", "Role Menus": "Manage Roles",
    "Tracker": "Everyone", "Autorole": "Manage Roles", "Autoresponder": "Manage Server",
    "Server Profile": "Manage Server", "Config": "Manage Server", "Join to Create": "Manage Server",
    "Welcomer": "Manage Server", "Fun & Utility": "Everyone", "Emoji Steal": "Manage Expressions",
    "Tickets": "Manage Server", "Currency": "Everyone", "Gambling": "Everyone"
  };
  var CMD = {
    "!clear": "Manage Messages", "!purge": "Manage Messages", "!purgebots": "Manage Messages",
    "!mute": "Moderate Members", "!unmute": "Moderate Members", "!timeout": "Moderate Members", "!untimeout": "Moderate Members",
    "!warn": "Moderate Members", "!warnings": "Moderate Members", "!clearwarns": "Moderate Members",
    "!kick": "Kick Members", "!ban": "Ban Members", "!unban": "Ban Members",
    "!slowmode": "Manage Channels", "!lock": "Manage Channels", "!hide": "Manage Channels", "!giverole": "Manage Roles",
    "!antinuke check": "Administrator",
    "!rank": "Everyone", "!levels": "Everyone",
    "!music": "Manage Server", "!music test": "Manage Server", "!music source": "Manage Server",
    "!settings": "Everyone", "!disabledcmds": "Everyone",
    "!close": "Ticket staff", "!testwelcome": "Manage Server"
  };
  function permFor(c) {
    if (c.perm) return c.perm;
    if (CMD[c.name]) return CMD[c.name];
    if (c.category === "Join to Create" && /^!vc /.test(c.name)) return "Channel owner";
    if (c.category === "Levelling" && /^!leveling/.test(c.name)) return "Manage Server";
    if (/^!ticket(add|remove)/.test(c.name)) return "Ticket staff";
    return CAT[c.category] || "Everyone";
  }
  function permLevel(p) {
    if (/^everyone$/i.test(p)) return "all";
    if (/owner|admin/i.test(p)) return "high";
    return "mid";
  }

  // ---- Examples ----------------------------------------------------------
  var SAMPLE = {
    reason: "spamming", number: "20", user_id: "123456789012345678", minutes: "10", seconds: "5", level: "10",
    role: "Moderator", text: "Hello everyone!", name: "welcome", word: "badword", command: "ban", trigger: "hello",
    reply: "Hi there!", "message id": "123456789012345678", emoji: "\uD83C\uDF89", embed: "welcome", "saved embed": "welcome",
    button: "rules", label: "Rules", value: "rules", type: "messages", category: "Support", channel: "#general",
    "song or link": "lofi hip hop", question: "Will it rain tomorrow?", "voice channel": "General", template: "{user}'s room",
    shield: "antispam", "embed or link": "welcome", sides: "20", color: "blue", song: "lofi hip hop", "emoji": "\uD83C\uDF89",
    amount: "100", "amount|all": "100"
  };
  function sampleFor(inner) {
    var t = inner.replace(/\s*\.\.\.\s*$/, "").trim();
    if (!t) return "";
    var range = /^(\d+)-(\d+)$/.exec(t);
    if (range) { var a = +range[1], b = +range[2]; return String(b <= 10 ? Math.round((a + b) / 2) : 10); }
    if (SAMPLE[t.toLowerCase()]) return SAMPLE[t.toLowerCase()];
    if (t.indexOf("|") > -1 && !/\s/.test(t)) { return sampleFor(t.split("|")[0]); }
    if (/^@role$/i.test(t)) return "@Moderator";
    if (/^@\w+$/.test(t)) return /^@a$/i.test(t) ? "@Sam" : /^@b$/i.test(t) ? "@Alex" : "@Sam";
    if (/^#from$/i.test(t)) return "#lobby";
    if (/^#to$/i.test(t)) return "#general";
    if (/^#\w+$/.test(t)) return "#general";
    return t;
  }
  var EX = {
    "!afk": "!afk Be right back", "!choose": "!choose pizza | tacos | sushi", "!poll": "!poll Best snack? | Pizza | Tacos",
    "!ticketoption add": "!ticketoption add Support | \uD83C\uDFAB | Get help from staff",
    "!ticketpanel": "!ticketpanel support #tickets", "!automation react": "!automation react #general \uD83D\uDC4D \uD83C\uDF89",
    "!steal emoji": "!steal \uD83C\uDF89 \uD83D\uDD25", "!reactionrole add": "!reactionrole add 123456789012345678 \uD83C\uDF89 @Member",
    "!rolemenu add": "!rolemenu add colors @Blue \uD83D\uDD35 Blue", "!rolemenu embed": "!rolemenu embed colors welcome",
    "!rolemenu title": "!rolemenu title colors Pick your color", "!embed button text": ""
  };
  function exampleFor(c) {
    if (c.example) return c.example;
    if (Object.prototype.hasOwnProperty.call(EX, c.name) && EX[c.name]) return EX[c.name];
    var u = String(c.usage || "").split(" / ")[0];
    u = u.replace(/\s*\([^)]*\)/g, "");                 // drop notes like "(attach an image)"
    var changed = false;
    // 1) <required> and [optional] placeholders
    u = u.replace(/<([^<>]+)>|\[([^\[\]]+)\]/g, function (m, req, opt) {
      var s = sampleFor(req || opt); if (s !== (req || opt)) changed = true; return s;
    });
    // 2) mentions, channels and unbracketed choices like add|remove|list
    u = u.replace(/(?:^|\s)((?:@\w+|#\w+)(?:\|(?:@\w+|#\w+))*)(?=\s|$)/g, function (m, tok) {
      var s = sampleFor(tok); if (s !== tok) changed = true; return m.replace(tok, s);
    });
    u = u.replace(/\b([a-z]+(?:\|[a-z]+)+)\b/g, function (m) { changed = true; return m.split("|")[0]; });
    u = u.replace(/\s*\.\.\.\s*$/, "").replace(/\s{2,}/g, " ").trim();
    return changed && u !== c.usage ? u : "";
  }

  window.CMDMETA = {
    perm: permFor, permLevel: permLevel, example: exampleFor,
    permBadge: function (c) {
      var p = permFor(c);
      return '<span class="perm perm-' + permLevel(p) + '" title="Who can use this command">' + escHtml(p) + "</span>";
    }
  };
  function escHtml(t) { return String(t).replace(/[&<>"']/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]; }); }
})();
