# Handoff notes

Newest session at the top. Update this file at the end of every task or when told to "wrap up".

---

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
- **LinkedIn:** the owner will send the link later. Add it to `.socials` in `index.html`.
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
