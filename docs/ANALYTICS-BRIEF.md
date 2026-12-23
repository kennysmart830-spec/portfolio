# Analytics dashboard brief (from Duet, 2026-12-23)

Keno's ask (their words): "create an analytics dashboard that is linked to my main portfolio website. So, I can be able to see who viewed my site completely since it was created, how many people had browsed through it and what section caught their interest the most. Amongst other things... Just be thorough and creative about it... Its design style should mirror that of the original website. Let Claude Code do all the building, while you do the reviews and cross-checks... Ensure they are mobile friendly also."

Claude Code builds; Duet (review session `session_01B3J5sGTeMdThZR6XNvW9uB`) reviews. Loop until clean, then Duet merges and deploys.

## Setup
- Work on this branch, `analytics-dashboard` (cut from main c613016). Leave main-mwkcyn's unmerged chart-sizing commit (01181e5) out.
- Keep the no-build static site + `/api` functions. Add a package.json only for what the functions need (e.g. `@neondatabase/serverless`).
- Storage: Neon Postgres via env var `DATABASE_URL`. Don't create or touch .env files or any secret; Duet arranges `DATABASE_URL` on Vercel (production + preview). Everything must no-op safely if it's missing. Schema in `db/schema.sql`; Duet runs it on Neon.
- History: Vercel Web Analytics was never enabled on this project, so no past visit data exists. The dashboard says honestly "Tracking since <first event date>".

## 1. Tracker on every public page (index, works, work, writing, demos)
- Small deferred script (aim < 4 KB), cookie-free, no IP stored. Off for Do Not Track / Global Privacy Control, bots, and Keno ("Don't count my visits" toggle on the dashboard sets a localStorage flag).
- Anonymous random visitor id in localStorage (new vs returning); session = 30 min idle.
- Pageview: path, referrer host, utm_* tags, screen size class, language. Country/region/city from `x-vercel-ip-*` headers server-side; device/OS/browser parsed server-side.
- Section interest: IntersectionObserver on works, how, experience, education, stack, writing, contact (and project pages' parts): reached + visible dwell seconds.
- Scroll depth 25/50/75/100; time on page (visibilitychange + sendBeacon).
- Clicks: project cards, demos, repo links, résumé/certificate, Email me menu choices, Book a call, inquiry sent (success only, no form contents), socials (X, YouTube, Telegram, GitHub), theme toggle.
- `api/collect.js`: POST only, whitelist event types, cap payload sizes, light rate limit per visitor, never store raw IP or the user-agent string.

## 2. Dashboard at `/insights`, owner-only
- noindex + `X-Robots-Tag`.
- Sign-in: 6-digit code emailed to `INQUIRY_TO` with the existing `RESEND_API_KEY` (no new password). Code stored hashed, 10-min expiry, 5 tries. Session = random token stored hashed in DB; HttpOnly, Secure, SameSite=Strict cookie; sign-out. Every data API checks the session.
- Content:
  - KPI tiles with change vs previous period: views, unique visitors, sessions, avg time on site, bounce rate, inquiries sent
  - trend chart; ranges today / 7d / 30d / 90d / all time / custom
  - section interest leaderboard (reach % + avg dwell) and an "attention strip" in page order
  - project interest (card clicks, page views, demo opens, repo clicks)
  - sources + UTM; countries and cities; devices / OS / browsers; new vs returning
  - live now (last 5 min) + recent visitor journeys ("Visitor a3f2 · Benin City · iPhone · from X: Works 40s → Kinora → Contact")
  - funnel: landing → Works → a project → contact intent → inquiry sent
  - day × hour heatmap; a few plain-language insight lines; CSV export
- Design: Keno Darkroom. Reuse styles.css tokens, light/dark, safelight accent only for highlights; hand-drawn SVG charts, no heavy chart libraries; reduced motion respected.
- Phones first: check 360px, 390px and desktop, no sideways scroll.

## 3. Hand back
- No console errors; tests where they fit; update NOTES.md (owner-only items under "Needs the owner").
- Push this branch, open a pull request into main, don't merge.
- Message the review session `session_01B3J5sGTeMdThZR6XNvW9uB` with: pull request link, preview link, schema, env vars needed.
- Delete this brief file in your final commit.
