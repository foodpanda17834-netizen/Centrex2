# Discord Bot Website

Open `index.html` in a browser. No internet, build tools or installs needed.

Everything you will want to change is in `js/config.js`.

| To change | Edit in `js/config.js` |
|---|---|
| Bot name / description | `botName`, `tagline`, `description` |
| Logo | Replace `assets/images/logo.svg` (or point `logo` to your own file in `assets/images/`) |
| Invite link | `inviteUrl` (your Discord OAuth2 bot URL) |
| Support server | `supportUrl` |
| Docs / contact | `docsUrl` (optional, leave empty to use the built-in `docs.html`), `contactEmail` |
| Features | `features` list (`icon`, `title`, `text`) |
| Commands | `commands` list (`name`, `category`, `description`, `usage`) |
| Colors | `colors` (purple, blue, cyan, bg, panel) |
| Statistics | `stats` (put your real numbers in `value`; the section stays hidden until at least one is set) |
| Hero status badge | `statusText` (decorative text, not a live status; `""` hides it) |
| "Example" labels | `commandsAreExamples`, `pricingAreExamples`, `changelogAreExamples` (set to `false` when your data is real) |
| Social links | `socials`, e.g. `{ name: "GitHub", url: "https://..." }` |

Only `http://` and `https://` links are accepted (and a valid email for `contactEmail`). If a link is empty or invalid, clicking it shows a message instead of going to a broken page.

## Troubleshooting
- Blank sections: a typo in `config.js` (missing comma or quote) stops the page. Check the browser console.
- Logo missing: check the path in `logo` matches the file name exactly.
- Invite button shows a message: `inviteUrl` is still empty.
- Changes not showing: refresh the page (hard refresh on mobile browsers).

## New options (all in `js/config.js`)
| Feature | Setting |
|---|---|
| Live stats | `statsEndpoint`: URL returning JSON like `{"servers":10,"users":500,"commands":9000,"uptime":99.9}`. Empty = use the numbers in `stats`. Your server must allow cross-origin requests (`Access-Control-Allow-Origin`). If the request fails, only the numbers set in `stats` are shown. |
| Pricing | `plans`, `showPricing`, `pricingAreExamples` (no payments are processed) |
| What's new | `changelog`, `changelogAreExamples` |
| FAQ | `faq` (empty list hides the section) |
| Terms / Privacy | Edit `terms.html` and `privacy.html` so they match your bot, then set `legalIsTemplate: false`. Optional `legalLastUpdated`. Not legal advice. |
| Hero terminal | `terminalDemo` |

Other notes:
- Press Ctrl+K (or Cmd+K), or `/`, to open command search. The sun icon toggles light/dark and is remembered.
- Link previews: edit the `og:` tags in `index.html` and replace `assets/images/og.png`. Most platforms need `og:image` to be a full `https://` address once the site is hosted.

## Commands and content
- The command list, features and FAQ in `js/config.js` were written from the bot's own help text (`CATEGORIES` in `main.py`). When you add or change a bot command, edit the matching entry in `commands`.
- Default prefix is `!` (server admins can change it). Currency commands start with `c`, and `/embed` and `/set` are slash commands.
- The command list shows 12 at a time with a "Show more" button. Categories scroll sideways.
- The Pricing section is hidden (`showPricing: false`) and the What's new section is hidden until you add entries to `changelog`.
- Slash commands only appear in servers where the bot was invited with the `applications.commands` scope. Use `&scope=bot%20applications.commands` at the end of your invite link.

## Documentation page (`docs.html`)
The site has a built-in documentation page at `docs.html`, linked from the menu, footer and Support section. Open it in a browser the same way as `index.html`.

It is built from `js/config.js`, so there is nothing else to edit:
| Section | Source in `js/config.js` |
|---|---|
| Getting started | `docs.start` (`title`, `intro`, `steps`) |
| One section per command category, with a guide and every command | `docs.guides["Category name"]` (`intro`, `steps`) plus the `commands` list |
| Troubleshooting | `docs.troubleshooting` (`q`, `a`) |

- The guide key must match the command's `category` exactly (for example `"Moderation"`). A category without a guide still shows its commands.
- Guide text supports `` `code` `` and `**bold**`. Nothing else is interpreted.
- When you add a command, add it to `commands` and it appears in the docs automatically, including in search.
- The search box filters commands; the contents list jumps between sections.
- Set `docsUrl` to an `http(s)` address only if you host your documentation elsewhere.

## Copy buttons, examples and permissions
- Every command has a copy button. Tapping the command text copies it too, and a small "Copied" toast confirms it. In the Ctrl+K search, press Shift+Enter to copy the selected command.
- The docs page shows an **Example** line (with its own copy button) and a **permission badge** for each command. Examples are built automatically from `usage`; permissions come from defaults in `js/meta.js`. Override either per command in `js/config.js`:
  `{ name: "!ban", ..., perm: "Ban Members", example: "!ban @Sam spamming" }`
- The default permissions are best guesses from the command names. Check them against the bot.
- On the homepage, the star on a command card pins it to the top (saved in the visitor's browser).

## More new options (`js/config.js`)
| Feature | Setting |
|---|---|
| Status link | `statusUrl` adds a "Status" link in the footer |
| Analytics | `analytics: { plausibleDomain: "yourdomain.com" }` turns on Plausible (no cookies, respects Do Not Track). The Privacy page updates its wording automatically. Empty = off. |

## Other files
- `404.html`: custom not-found page (most hosts, including GitHub Pages, use it automatically).
- `manifest.webmanifest` + `assets/icons/icon-*.png`: lets phones add the site to the home screen.
- `robots.txt` and `sitemap.xml`: already set to `centrex.vercel.app`; change them if your domain changes.
- The theme follows the visitor's system setting until they pick one with the sun icon.
- Each page has a Content-Security-Policy tag. If you add a new external script or image host, allow it there.
