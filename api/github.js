// GET /api/github?user=<name>: the past year of GitHub contributions as JSON,
// read from GitHub's public contributions page and cached for a few hours.
const ALLOWED = new Set(["kennysmart830-spec"]); // only this profile, so the function can't be used for others

module.exports = async (req, res) => {
  const user = String((req.query && req.query.user) || "kennysmart830-spec");
  if (!ALLOWED.has(user)) return res.status(400).json({ error: "unknown_user" });
  try {
    const r = await fetch(`https://github.com/users/${user}/contributions`, {
      headers: { "User-Agent": "portfolio-contributions", Accept: "text/html" },
    });
    if (!r.ok) return res.status(502).json({ error: "github_" + r.status });
    const days = parse(await r.text());
    if (!days.length) return res.status(502).json({ error: "parse_failed" });
    const total = days.reduce((a, d) => a + d.count, 0);
    res.setHeader("Cache-Control", "public, s-maxage=21600, stale-while-revalidate=86400");
    return res.status(200).json({ user, total, days });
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
