# Handoff notes

Newest session at the top. Update this file at the end of every task or when told to "wrap up".

---

## 2026-12-29 — branch `main-mwkcyn` (Claude Code, cloud) · GitHub chart from October 2026

- `assets/data.js`: `githubSince` "2026-07-01" → "2026-10-01". The heading and total now read "GitHub activity · since October 2026" and "N contributions since October 2026". The chart still switches to a rolling past year by itself once GitHub's data covers a full year.
- `script.js`: the two "July" comments say October.
- `script.js` fit: the square size is now `floor(width / weeks) - 3`. Before it was `floor((width + 3) / weeks) - 3`, which made the month-label row 3 px wider than the box, so the chart could slide sideways at 360 px. This was already the case on main.
- Checked with the live /api/github data from 29 Dec:
  - 80 contributions, all from 1 Oct onward; the shown total matches the sum
  - 4 hidden cells before Thu 1 Oct, and "Oct" over the first column; months Oct Nov Dec
  - squares 17 px at 360 px, 19 px at 390 px, 22 px (the cap) on desktop, light and dark
  - no sideways scroll, no errors
- **Widened, same day (owner):**
  - The grid starts 1 Oct 2026, grows, then shows only the latest 12 months and rolls forward (unchanged logic).
  - The count is always every contribution since 1 Oct 2026, even years later, and always reads "N contributions since October 2026". The heading always says "GitHub activity · since October 2026".
  - `api/github.js` takes `?since=YYYY-MM-DD` (format and real-date checked; still only the allowed user). It returns `sinceTotal`. When `since` is inside the past-year page, that page is used as is. Otherwise it fetches GitHub's year pages (`?from=YYYY-01-01&to=YYYY-12-31`, at most 6), merges them by date so no day counts twice, and sums the dates ≥ since. Same 6-hour cache.
  - If a year page fails, `sinceTotal` is null. The page then uses the grid's own sum only while the grid still covers every day since 1 Oct; otherwise the count line is hidden, so a wrong number is never shown.
  - `tests/github.test.js`: inside the past year; year pages that overlap the rolling page; days before since left out; a failed year page; bad input.
- npm test 20/20. Nothing else on the site changed: no /insights or tracker changes.
- Also carries the 2026-12-23 note that analytics went live, which never reached main.

## 2026-12-23 — analytics live (pull request #7 → main 9420e4b)

- Duet reviewed round 1 as clean, squash-merged pull request #7 into main (9420e4b) and deployed production itself (dpl_6tHHBz3WNJsQ1FXe7gm2mXykTP4S, oghenekeno.vercel.app). Nothing left to deploy.
- Duet ran the full `db/schema.sql` on Neon (env column, `auth_codes.ok`, all indexes). Preview rows are written with env=preview, production rows with env=production.
- Live checks by Duet:
  - /insights serves the sign-in page with noindex
  - /api/insights returns 401 when signed out
  - /api/auth?a=me returns 200
  - t.min.js is live
  - the portfolio diff is only the 4 script tags
- Still not on main: the GitHub chart-sizing commit 01181e5 (left out on purpose).
- Next round starts from main.

## 2026-12-23 — branch `main-mwkcyn` (Claude Code, cloud) · analytics dashboard

Built from Duet's brief (`docs/ANALYTICS-BRIEF.md`, removed in the final commit) on top of `analytics-dashboard` (main c613016). This session can only push `main-mwkcyn`, so the branch was put on `analytics-dashboard`; the unmerged chart-sizing commit 01181e5 is left out, as asked.

### Update: Duet review round 1 fixed
1. Preview and production share one database, so each event now stores `env` (VERCEL_ENV: production / preview / development). Every dashboard query, the CSV, "tracking since" and live now only show the current deployment's rows. Rows with no env (early tests) drop out.
2. Sign-in limits:
   - per 24 hours, at most 10 codes and 20 wrong tries; after that, sign-in pauses with a clear message
   - each try is counted in one step (`... where attempts < 5 returning attempts`) before the code is compared
   - `auth_codes.ok` marks codes that signed someone in
3. "Don't count my visits" now shows on right after sign-in.
4. Wording: no "Longest look … 0s"; plurals fixed (1 page view, 1 card click, 1 visitor…).
5. The whole tracker, and each of its event handlers, sits in try/catch: no error can show on the public site.
6. `api/collect.js` also stops above 3,000 events a minute from everyone together.
- Schema (run again; idempotent): `events.env` + three env indexes, `auth_codes.ok` + created_at index.
- `npm test`: 16/16 on a fresh and an upgraded Postgres 16.

### Update: tracker tag added (owner said yes)
- Keno said "Yes, add the tracker". Each of index, works, work and writing gets exactly one line before `</body>`: `<script src="/assets/t.min.js" defer></script>`. Nothing else in the portfolio differs from main (script.js, styles.css, data.js and demos/ are untouched).
- The tracker no longer writes anything to the page. It used to tag sections with `data-kn`; it now remembers them in a Map, found by their existing ids and classes.
- Checked: every page on laptop and phone, loaded with and without the tracker, gives identical page markup and identical screenshots, with no errors.

### Update: the portfolio itself is untouched (earlier)
- Keno: "The main portfolio website is already perfect. Do not change anything on there." So index, works, work, writing, script.js, styles.css, data.js and demos/ are now **identical to main**.
- The tracker is a separate file and is **not on the pages yet**. It starts counting once this one line goes before `</body>` on index, works, work and writing, after Keno's OK through Duet: `<script src="/assets/t.min.js" defer></script>`
- Sent inquiries are now noticed by the tracker itself, by watching for an ok reply from /api/inquiry. Only the form type is read, so script.js needs no change. The tracker is 4.1 KB minified (under 2 KB gzipped).

### What was done
- **Tracker** `assets/t.js` (served as `assets/t.min.js`, 4.1 KB minified, under 2 KB gzipped; one deferred tag per page, see above):
  - cookie-free; anonymous random visitor id in localStorage; 30-minute session
  - page views (referrer host, UTM tags, screen class, language)
  - section reach and seconds on screen; scroll depth 25/50/75/100; time on page (sendBeacon on hide)
  - clicks: project cards, next project, repo, certificate/résumé, Email menu choices, socials, WhatsApp, Inquiry/Book a call opens, theme
  - inquiry/call sent: noticed when /api/inquiry answers ok (the tracker watches fetch); no form contents
  - off for Do Not Track / GPC, automated browsers and `localStorage kn-optout`
- **`api/collect.js`:**
  - POST only, whitelisted event types, max 40 events per request, 400 per visitor per minute
  - drops bots, DNT and GPC; skips the signed-in owner (cookie)
  - stores country/region/city from `x-vercel-ip-*` and device/OS/browser words; never the IP or user-agent
- **`api/auth.js`:**
  - 6-digit code to `INQUIRY_TO` through Resend; salted hash only; 10 minutes; 5 tries; only the newest code works; max 3 codes per 10 minutes
  - session: 32-byte random token, stored as a hash, in an HttpOnly, Secure, SameSite=Strict cookie for 30 days; sign-out
- **`api/insights.js`:** owner-only; Nigeria-time days; today / 7d / 30d / 90d / all / custom, with the previous period for comparison; CSV export with spreadsheet-formula escaping.
- **`/insights`** (`insights.html`, `assets/insights.{js,css}`), noindex (meta and X-Robots-Tag), Darkroom style, light and dark, phones first:
  - KPI tiles with change vs before; "In short" insight lines
  - trend chart with hover readout; section interest (attention strip + leaderboard, plus project-page parts)
  - funnel to inquiry; project table (views, card clicks, demo seen, repo clicks, avg time)
  - sources + UTM; countries/cities; devices donut + OS/browser; new vs returning; scroll depth
  - day × hour heatmap; clicks; live now + recent visit journeys
  - CSV, "Don't count my visits" switch, sign-out
  - "Tracking since <first date>"
- `db/schema.sql` (events, auth_codes, auth_sessions; safe to re-run); `package.json` with `@neondatabase/serverless` (+ `pg` for tests); `tests/analytics.test.js`.

### Checked
- `npm test` against a local Postgres 16: 12/12 (collect validation and privacy, sign-in, lockout, owner exclusion, every dashboard number, CSV, sign-out, no-database no-ops).
- End to end with a local stand-in for Vercel: real browsing recorded correctly (geo, device, LinkedIn source and UTM, sections, scroll, email menu, repo click, inquiry sent); Do Not Track recorded nothing.
- Dashboard with a month of sample data at 360 px, 390 px and 1366 px, light and dark: no sideways scroll, no errors; every range, the custom range and CSV work.
- Public site re-checked on laptop and phone, light and dark: no problems.

### Needs the owner (or Duet)
- Vercel → Environment Variables (production and preview): `DATABASE_URL` (Neon). `RESEND_API_KEY` and `INQUIRY_TO` are already set for the forms and are reused for the sign-in code.
- Run `db/schema.sql` once on the Neon database.
- After the first sign-in on each browser or phone you use, that browser is excluded automatically ("Don't count my visits" switch on the dashboard).

### Not checked
- Real Neon over HTTP and the real Vercel geo headers (checked with local Postgres and simulated headers). Check on the preview once `DATABASE_URL` is set.

### Next step
- Duet reviews; fix findings; Duet merges and deploys.

## 2026-12-22 (review) — branch `main-mwkcyn` (Claude Code, cloud) · review of Duet's pull request #6

- Reviewed Duet's "GitHub activity since July 2026" change (duet/github-six-months, 44945af). The logic is right:
  - filters to `person.githubSince`
  - recounts the total from the shown days
  - labels the first month while growing
  - falls back to "past year" once GitHub's data starts after July 2026
- Fixed the layout: the chart squares now size themselves to the card (`--gh-cell`, 8–22px, refit on resize).
  - Laptop: the half-year chart is no longer a quarter-width strip.
  - Phone: July to December fits without sideways scrolling, so "Jul" is visible.
  - Full year later: fills the laptop card; on phones it scrolls with the newest weeks first, as before.
- `main-mwkcyn` was put on top of Duet's branch, plus this fix. Not merged; Duet merges and deploys on Keno's go-ahead.

## 2026-12-22 (afternoon) — branch `main-mwkcyn` (Claude Code, cloud) · v3.2, pull request #5

v3.1 is live from `main` (ec380d9); the branch was restarted from it.

### What was done
- **Email me menu:** every "Email me" (hero, contact, project pages) and the email icon under Contact open a site-styled menu instead of a bare mailto:
  - Gmail compose and Outlook compose, each in a new tab
  - Your email app (mailto)
  - Copy address, which shows "Copied ✓"

  On phones the email app is listed first. Arrow keys and Escape work. Links are built from `person.email` in data.js.
- **How I work, redrawn:** two soft-shaded characters in graphite and warm neutrals, with the safelight only for highlights:
  - the owner, in jacket, shirt and tie, at a wooden shop counter with a monitor
  - Keno, in a hoodie, at his desk with a laptop

  Story: the owner points at the broken screen (a warning), Keno offers a 1-2-3 plan, then builds it on his laptop (PHASE 1/3 → 3/3 with a progress bar). The shop screen turns into a working chart, both smile, walk over and shake hands. Synced to steps 01/02/03; still frame for reduced motion; `renderStory(t)` shows any moment.

### Links
- Pull request (not merged): https://github.com/kennysmart830-spec/portfolio/pull/5
- Preview: https://portfolio-git-main-mwkcyn-kennysmart830-3057.vercel.app

### Checked
- Laptop and iPhone-size, light and dark:
  - Works page and all six project pages
  - Certificate, Stack and the story sync
  - Inquiry (currency, amount, date, sent data) and Book a call
  - Email menu: all three triggers, link targets, copy to the clipboard
- No script errors.

### Next step
- Duet cross-checks; merge only when Keno says so.

## 2026-12-22 (later) — branch `main-mwkcyn` (Claude Code, cloud) · v3.1, pull request #4

v3 is live from `main` (2bccb41). The branch was restarted from that `main` for this round.

### What was done
- How I work:
  - `[data-story]` in script.js is a looping 16 s stick-figure story in graphite + safelight: frustrated client → Keno arrives, they talk → Keno builds block by block → it works, handshake.
  - Steps 01/02/03 get `.is-active` in sync.
  - Pauses off screen; still frame for reduced motion. `renderStory(t)` in the console shows any moment.
- Inquiry form:
  - Budget: currency select (`[data-select]`, 9 currencies) + amount with live commas (`[data-amount]`), sent as `budget: "₦2,000,000"`.
  - Timeline: calendar (`[data-datepick]`), dates after today in Africa/Lagos only, sends `timeline: "12 Jan 2027"` + `timelineDate: "2027-01-12"`.
  - Server: `api/inquiry.js` rejects a bad budget format or a date that isn't after today, and rebuilds the date text from `timelineDate`.
- All popovers are site-styled (`.pop`), fixed-positioned against their field, follow it on scroll, and flip upward when there's no room.
- Telegram link in data.js. Stack only uses the bottom corners on phones.

### Links
- Pull request (not merged): https://github.com/kennysmart830-spec/portfolio/pull/4
- Preview: https://portfolio-git-main-mwkcyn-kennysmart830-3057.vercel.app

### Checked
- Laptop and iPhone-size, light and dark: Works, all six project pages, certificate, Stack, How-I-work sync, Inquiry (currency, amount, date, sent data), Book a call. No script errors.

### Still open
- X, YouTube, Facebook links (later, per Keno). resume.pdf.

### Next step
- Duet cross-checks; fix anything found; merge only when Keno says so.

## 2026-12-22 — branch `main-mwkcyn` (Claude Code, cloud) · Portfolio v3, pull request #3

### What was done
- Built the v3 brief (`HANDOFF-v3.md`) on top of Duet's content branch `duet/portfolio-v3-content`. All four pages rewritten:
  - `index.html`, `works.html`, `work.html` and the new `writing.html` (/writing/<slug> rewrite added in `vercel.json`)
  - new `styles.css` and `script.js`; everything still comes from `assets/data.js`
- Speed: no loader, no Lenis, native scrolling, almost no reveal animations. Compact layout with playful block accents. Sun/moon toggle (system default, remembered).
- Hero: Scroll cue below the buttons, Email me is a mailto, Nigeria pin, live Lagos clock, "Open to remote work…".
- Works: the six projects in data order, with Personal/Client, Solo/Team and Mobile first labels. Repo links, with a "private repository" note for Keno's own repos. Melissa Branded repo set to jonathandestinec/melissa-branded (public team repo).
- Project pages: clip, text, tools, desktop and phone screenshots (`shots` in data.js), Book a call / Email, next project, "Read the story".
- Six new 18-second looping demo clips, about 200 KB each.
  - Sources are in `demos/` (not published); `node demos/record.js` rebuilds clips, posters and screenshots.
  - Demos are simulated app screens built from the project descriptions, not recordings of the real apps.
- How I work: phone take-apart/reassemble animation replaces the photo.
- Forms:
  - Inquiry → `api/inquiry.js` → Resend → thank-you + Back to home.
  - Book a call → same function + WhatsApp prefilled.
  - Without the key, Inquiry offers "Email it to me instead".
- GitHub calendar: `api/github.js` reads GitHub's public calendar and caches it for 6 h. Checked on the preview with live data.
- Writing section and pages, capstone line, certificate button (hidden until set), social icons (empty ones hidden), Dev the mascot behind `flags.mascot`.
- Removed unused `assets/media/pos-film.jpg`.

### Links
- Pull request (not merged): https://github.com/kennysmart830-spec/portfolio/pull/3
- Preview: https://portfolio-git-main-mwkcyn-kennysmart830-3057.vercel.app (Vercel login may be needed)

### Keno must provide
- Vercel → Settings → Environment Variables: `RESEND_API_KEY` and `INQUIRY_TO` (inbox for form messages); optional `INQUIRY_FROM` on a Resend-verified domain. Then redeploy.
- X, YouTube, Telegram, Facebook, Discord links; certificate file (`achievements[0].certificate`); `resume.pdf`.
- Optional: GitHub → Settings → Public profile → "Include private contributions on my profile", or the calendar stays nearly empty (29 public contributions now).
- Yes/no on Dev the mascot (Duet is asking).

### Not checked
- Real email sending (no key yet).
- Real phones (checked with an iPhone 13-sized browser).
- The demo clips are animations of the described features. Real screenshots can replace the `shots` images any time.

### Next step
- Duet reviews every page on desktop and mobile and sends findings; fix, repeat until clean. Merge into `main` only when Keno says so.

### Update after Duet's review (same pull request #3)
- `repoPublic` per project in data.js: true for aidra, maketide and melissa-branded; false for cashdey, kinora and oc-creatives. Private ones show a "Private repository" chip instead of a GitHub link, so visitors never hit a GitHub "not found" page.
- Headline back to Keno's wording, made wider: "Software, crafted *with intention.*"
- Dark mode: red/amber safelight glow behind the hero, section headers and contact. Cards are tinted with each project's colour. Only flat gradients, so phones stay fast.
- Clips start 0.6 s in, so the first frame is bright. The poster shows until the clip actually plays.
- The round floating button on the right of the preview is Vercel's preview toolbar, not part of the site. It doesn't appear on the live site. Keno can turn it off in Vercel → Project → Settings → Vercel Toolbar.
- Not changed: no repo's visibility. Make aidra and MakeTide public on GitHub before this goes live, or their "GitHub repo" links will show "not found".

### Update: certificate, Stack and brands (same pull request #3)
- Merged Duet's branch: the GIZ certificate (`assets/docs/certificate-giz-ai.pdf`, opens in a new tab from the Certificate button) and each project's `brand` (colours, fonts, logos in `assets/brands/`).
- Mascot is now **Stack**: three stacked blocks (front end, back end, data) with dot eyes and a headset mic.
  - Every 40–120 s he peeks in from an edge (bottom-left, bottom-right, left or right) and does one action: connect cables, inspect a bug, unroll a blueprint, snap a block in place, or tap the mic and wave.
  - Speech bubble on the first visit, then about one visit in three.
  - Never while typing or with a form open. Hidden when reduced motion is on. The × is remembered (localStorage `stack-hidden`).
  - SVG and CSS only, still behind `flags.mascot`. Run `showStack(0..4)` in the browser console to see each action.
- Demo clips and screenshots re-recorded in each project's real brand: colours, fonts, logo in the top bar and on the end card, pill buttons and rounded cards where the brand uses them. Maketide has no logo file, so it uses a Georgia "M" on forest green.
- Project cards and pages now take their colour from `brand.accent` (falling back to `accent`).

### Update: Keno's two must-fixes (same pull request #3)
- Header logo: the four coloured squares are gone (Keno said they looked like a well-known logo). The new mark is an original italic serif "K" on a dark rounded tile, with a small safelight-red dot. The favicon matches.
- Brands, checked against the recorded clips:
  - CashDey: navy #050e24, buttons #0b1d45→#1e4fd8, gold #ffc23d, Manrope and Plus Jakarta Sans, pin logo.
  - OC Creatives: paper #f2eee6, ink #0a1a3f, blue #0b3f86, clay #b4532f, Fraunces and Plus Jakarta Sans, Unbounded for prices and numbers, logo plus wordmark on the end card.
  - Kinora: #070708, tally red #ff453a, amber #e2b48a, Cormorant Garamond and Geist, logo.
  - Maketide: paper #fbfaf6, coral #ef7656, sage and forest, Georgia/Arial. No logo file, so the wordmark is drawn as "Maketide" in Georgia, forest green, with a coral dot.
  - Melissa Branded: paper, teal #0c4a5e, clay #a0522a, pink #f6a6d6, Source Serif 4 and Host Grotesk, Unbounded for prices, MB logo plus wordmark.
  - Aidra: paper #f6f4ef, ink #15171c, evergreen #1e5b4a, amber #8a5a00 for "needs you", Fraunces and Inter, logo.
- Works cards: each shows the project's real logo (Maketide's name in Georgia), a strip of its brand colours and its brand accent. Project pages show the logo next to the name and the brand swatches.

### Update: colour restraint and repo links (same pull request #3)
- The site is one neutral base (ink/paper) with the safelight red/amber as its only accent. Removed:
  - the multi-colour block tokens (`--b-*`), and the yellow second square in section labels
  - the coloured stack-tag underlines, the coloured experience/award marks and the coloured How-I-work numbers
  - the per-card colour tints
  - the green "available" dot (now safelight) and the green thank-you badge
- Project colours stay only inside each project's clip, screenshots and project page (swatches, demo frame). On cards they appear as one thin 2px line in the project's accent, plus its logo.
- How-I-work assembly animation: graphite parts, with the safelight bolt and screen bar as the only colour.
- Stack the mascot is graphite blocks with light eyes and details. The only colour is the red mic light, plus red cable and spark props.
- Private repos are linked again: every project has a "GitHub repo" button. cashdey, kinora and oc-creatives also show a small "Private repository" note (`repoPublic: false`).

### Update: header mark (same pull request #3)
- No logo mark: Keno says the portfolio doesn't need one. The header shows only the "Keno" wordmark (Geist 600). The favicon is a plain off-white sans-serif "K" on a neutral dark tile, with no red, so it doesn't read as Kinora's K. The earlier "K"-with-dot and "KA" marks are gone.

### Run / test
- `npx vercel dev` runs the pages, rewrites and functions locally. Or use any static server with `/work.html?p=kinora`.
- `node demos/record.js [slug]` remakes clips and screenshots (needs Playwright and ffmpeg).

## 2026-12-22 — branch `duet/portfolio-story` (Claude Duet, cloud)

### What was done
- Rebuilt the site as three pages in the same dark studio look, with content structured like destine.dev (owner's friend consented):
  - `index.html` home: hero with "Lately" (2 featured projects), a scroll story ("Notice → Develop → Reveal", a print that develops as you scroll), a Selected work carousel (drag, arrows, keyboard), Experience, Achievements, Education, Stack (filter tabs + GitHub chart), Writing, Contact.
  - `works.html` (/works): Featured / Client work / Experiments, filter tabs, a preview that follows the cursor.
  - `work.html` (/work/<slug>, via a rewrite in `vercel.json`): case study per project with demo video slot, problem, what I built, features, result, next, previous/next.
- All content now lives in `assets/data.js` (projects, experience, achievements, education, stack, writing). The GitHub repo feed is gone because every repo is private.
- Colour: a "safelight" glow that changes with what's on screen; each project has its own accent.
- Résumé buttons stay hidden until `resume.pdf` exists at the repo root.
- Added `assets/media/pos-film.mp4` and `.jpg` (from the POS app repo) for the story and the POS app case study.
- Checked: scripts run with no errors in a simulated browser (jsdom) on all three pages. Not checked in a real browser in the cloud.

### Update later the same day (owner's answers)
- All projects now named with live links; Kinora and CashDey featured; Melissa Branded marked Team project, the rest Solo (from git authors).
- Project pages are short: what it is, the problem it solves, status, built solo/team, tools, live link and a 10-second clip.
- Clips: `assets/clips/<slug>.mp4` + `.jpg` poster, made from screenshots of each live site, ending on the app's logo and name.
- Real jobs (durations, no dates), GIZ certificate (links to giz.de/nigeria), Uniben (results not out yet, no class stated).
- Social icons from `person.socials` in data.js; empty ones are hidden (X, YouTube, Discord still empty).

### Waiting on the owner
- X and YouTube handles, certificate file, resume.pdf (CV in progress). Writing section removed (owner has no articles yet).
- keno.vercel.app: rename the Vercel project or add the domain only after the owner says yes.
- GitHub chart counts private work only if "Include private contributions on my profile" is on in GitHub settings.

### Next step
- Fill the owner's details into `assets/data.js` and `index.html`, then merge into `main` when the owner approves.

## 2026-12-20 — branch `main-mwkcyn` (cloud session)

### What was done
- Replaced the placeholders in `index.html` with the owner's real details:
  - name and headline
  - the "Approach" statement and the bio
  - the tools marquee
  - four capability tiles: AI Automation, Web Development, Operations & Support, Teaching & Speaking
  - Journey rows, newest first
  - footer and page title/meta
- Contact: the form's `data-email` is set to the owner's Gmail. Under the form are GitHub, WhatsApp (`wa.me` link) and Email links.
- Removed the empty LinkedIn and X/Twitter links.
- Hid the "Download Résumé" button (commented out) because `resume.pdf` doesn't exist yet.
- Merged into `main` with the owner's approval (fast-forward to `c527fde`). Vercel production rebuilt, and the live page was fetched and checked.
- Live site: https://portfolio-omega-ten-ycq0a9iq1w.vercel.app

### Where it stopped / exact next step
- The owner chose "Change something" for the headline and bio but hasn't said what yet. **Next step:** ask what to change in the headline or bio, edit the hero (`data-hero` lines) and the `tile--intro` block in `index.html`, push, and merge to `main` once the owner approves.

### Still open / unverified
- **Guesses to confirm with the owner:**
  - "Projects built" stat (`data-count="5"`) is an estimate.
  - Accounting and customer-service Journey rows say "Earlier" because no dates are known.
- **LinkedIn:** done 2026-12-27. `person.socials.linkedin` in assets/data.js shows a LinkedIn icon after GitHub in the contact icons (opens in a new tab).
- **Résumé:** add `resume.pdf` at the repo root, then uncomment the button in the Journey section.
- **Work section:** it shows "New work is on the way" because every repo is private. Either make repos public, or add projects by hand to `extraProjects` at the top of `script.js`. Candidates are the client and personal sites on Vercel.
- **Optional:** a nicer Vercel project name, or a custom domain.
- **Not tested:** the contact form only opens the visitor's own email app (mailto), so nothing was sent.
- **Not tested:** smooth scroll (Lenis from unpkg.com) couldn't load in the cloud sandbox because that host is blocked. The page works without it. Untested in a real browser this session.

### 2026-12-21 update
- Added `.vercelignore` so NOTES.md stays in GitHub but is no longer published on the live site (it was readable at `/NOTES.md`).

### Run / test
- No build step: it's a static site.
- **Preview locally:** `python3 -m http.server 8000` in the repo root, then open http://localhost:8000. The GitHub repo fetch needs network.
- **Quick check:** headless Chromium via Playwright. Load `index.html` and confirm there are no `pageerror` events.
- **Deploy:** push to `main`. Files listed in `.vercelignore` are not published. Vercel rebuilds production in about a minute. Other branches get preview URLs only.

### Working rules
- Work on a branch.
- Claude Duet's pull requests get reviewed: read the changes and this file, check the site, and report problems.
- Merge into `main` only when the owner says so.
