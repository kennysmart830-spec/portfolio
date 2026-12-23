# Portfolio

Keno's portfolio: darkroom look, light/dark toggle, six projects with looping demo clips, contact forms that really email.

## Where things live

- `assets/data.js`: everything the site says (person, projects, write-ups, experience, achievements, education, stack, switches). Change it there and every page updates.
- `index.html` home · `works.html` (/works) · `work.html` (/work/<slug>) · `writing.html` (/writing/<slug>)
- `styles.css`, `script.js`: the look and the behaviour (no build step)
- `api/inquiry.js`: emails the Inquiry and Book-a-call forms through Resend
- `api/github.js`: the GitHub activity calendar data
- `demos/`: sources for the demo clips and screenshots (not published)
- `assets/t.js` (served minified as `assets/t.min.js`): the cookie-free analytics tracker. **Not on the pages yet**: it starts counting once this one line is added before `</body>` in index, works, work and writing (waiting for the owner's OK):
  `<script src="/assets/t.min.js" defer></script>`
- `api/collect.js`: receives tracker events · `api/auth.js`: owner sign-in by emailed code · `api/insights.js`: dashboard data and CSV
- `insights.html` + `assets/insights.{js,css}`: the owner-only dashboard at /insights
- `db/schema.sql`: the analytics tables (run once on Neon) · `tests/`: `npm test`

## Settings in Vercel (Project → Settings → Environment Variables)

- `RESEND_API_KEY`: Resend API key (needed for the forms to send)
- `INQUIRY_TO`: the inbox that receives form messages
- `INQUIRY_FROM` (optional): a sender on a domain verified in Resend. Without it, Resend's test sender is used, which only delivers to the email on the Resend account.

Until the key is set, the Inquiry form offers "Email it to me instead", and Book a call still opens WhatsApp.

- `DATABASE_URL`: the Neon Postgres connection string for analytics (production and preview). Without it the tracker and dashboard do nothing.

## Analytics (/insights)

- Tracks page views, unique and returning visitors, sessions, time on page, scroll depth, which home-page sections were seen and for how long, clicks (projects, repos, email menu, socials, certificate…), sent inquiries, sources and UTM tags, and country/city.
- Privacy: no cookies for visitors, no IP address or user-agent stored, off for Do Not Track / Global Privacy Control and bots; the owner's browser is excluded after signing in.
- Sign in at `/insights` with a 6-digit code emailed to `INQUIRY_TO` (uses `RESEND_API_KEY`).
- After editing `assets/t.js`, run `npm run build:tracker` to refresh `assets/t.min.js`.
- Tests: `TEST_DATABASE_URL=postgres://… npm test` (without it, only the no-database checks run).

## Switches

`flags.mascot` in `assets/data.js` turns Dev, the little mascot, on or off.

## Remaking the demo clips

```
node demos/record.js            # all six (needs Playwright + ffmpeg)
node demos/record.js kinora     # one
```
Writes `assets/clips/*.mp4|jpg` and `assets/shots/<slug>/*.jpg`; the shot list is in `demos/shots.json` and in each project's `shots` in `assets/data.js`.

## Preview locally

```
npx vercel dev
```
(runs the page rewrites and the two functions). A plain static server also works; open `/work.html?p=kinora` and `/writing.html?w=cashdey-why-cash` for the inner pages.
