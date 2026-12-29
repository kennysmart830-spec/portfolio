// GET /api/github?user=<name>[&since=YYYY-MM-DD]: GitHub contributions as JSON, cached for a few hours.
//   days       the past year, day by day (GitHub's default contributions page), for the chart grid
//   total      sum of `days`
//   sinceTotal (only with ?since) every contribution from `since` up to today, even when that is more
//              than a year back: each calendar year's page is fetched and merged by date.
//              null when a year page couldn't be read, so a wrong number is never shown.
const ALLOWED = new Set(["kennysmart830-spec"]); // only this profile, so the function can't be used for others
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_YEARS = 6; // a safety limit on how many year pages one request fetches

const page = async (user, qs = "") => {
  const r = await fetch(`https://github.com/users/${user}/contributions${qs}`, { headers: { "User-Agent": "portfolio-contributions", Accept: "text/html" } });
  if (!r.ok) throw new Error("github_" + r.status);
  return parse(await r.text());
};

// every contribution from `since` to today, merging the year pages by date (no double counting)
async function sinceTotal(user, since, days) {
  if (days.length && since >= days[0].date) return sum(days, since); // the past-year page already covers it
  const first = Number(since.slice(0, 4)), last = Number(days[days.length - 1].date.slice(0, 4)); // the year GitHub's data reaches
  if (last - first + 1 > MAX_YEARS) return null;
  const byDate = new Map();
  for (const d of days) byDate.set(d.date, d.count);
  for (let y = first; y <= last; y++) {
    const yearDays = await page(user, `?from=${y}-01-01&to=${y}-12-31`);
    for (const d of yearDays) byDate.set(d.date, d.count);
  }
  return sum([...byDate].map(([date, count]) => ({ date, count })), since);
}
const sum = (days, since) => days.reduce((a, d) => a + (d.date >= since ? d.count : 0), 0);

module.exports = async (req, res) => {
  const q = req.query || {};
  const user = String(q.user || "kennysmart830-spec");
  if (!ALLOWED.has(user)) return res.status(400).json({ error: "unknown_user" });
  const since = q.since == null ? null : String(q.since);
  if (since != null && (!DATE_RE.test(since) || isNaN(Date.parse(since + "T00:00:00Z")))) return res.status(400).json({ error: "bad_since" });
  try {
    const days = await page(user);
    if (!days.length) return res.status(502).json({ error: "parse_failed" });
    const total = days.reduce((a, d) => a + d.count, 0);
    const out = { user, total, days };
    if (since) {
      out.since = since;
      try { out.sinceTotal = await sinceTotal(user, since, days); } catch (e) { out.sinceTotal = null; }
    }
    res.setHeader("Cache-Control", "public, s-maxage=21600, stale-while-revalidate=86400");
    return res.status(200).json(out);
  } catch (e) {
    return res.status(502).json({ error: "fetch_failed" });
  }
};

// GitHub marks each day as <td ... data-date="YYYY-MM-DD" id="contribution-day-component-x-y" data-level="0-4">
// and puts the count in a <tool-tip for="contribution-day-component-x-y">N contributions on …</tool-tip>.
function parse(html) {
  const counts = {};
  const tipRe = /<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g;
  let m;
  while ((m = tipRe.exec(html))) {
    const n = /^(\d[\d,]*) contribution/.exec(m[2].trim());
    counts[m[1]] = n ? parseInt(n[1].replace(/,/g, ""), 10) : 0;
  }
  const days = [];
  const tdRe = /<td\b[^>]*ContributionCalendar-day[^>]*>/g;
  while ((m = tdRe.exec(html))) {
    const tag = m[0];
    const date = (/data-date="([^"]+)"/.exec(tag) || [])[1];
    if (!date) continue;
    const level = parseInt((/data-level="(\d)"/.exec(tag) || [])[1] || "0", 10);
    const id = (/\bid="([^"]+)"/.exec(tag) || [])[1];
    days.push({ date, level, count: id && id in counts ? counts[id] : level ? 1 : 0 });
  }
  days.sort((a, b) => (a.date < b.date ? -1 : 1));
  return days;
}
module.exports.parse = parse;
module.exports.sinceTotal = sinceTotal;
