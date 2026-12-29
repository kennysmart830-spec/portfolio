// /api/github: the all-time count since a start date, merged from GitHub's year pages.
const test = require("node:test");
const assert = require("node:assert/strict");
const github = require("../api/github");

// a GitHub-style contributions page for a list of [date, count]
const html = (days) => days.map(([d, c], i) =>
  `<td data-date="${d}" id="contribution-day-component-${i}" data-level="${c ? 1 : 0}" class="ContributionCalendar-day"></td>` +
  `<tool-tip for="contribution-day-component-${i}">${c ? c + " contributions" : "No contributions"} on ${d}.</tool-tip>`).join("");
const range = (from, to, countFor) => {
  const out = [];
  for (let t = Date.parse(from + "T00:00:00Z"); t <= Date.parse(to + "T00:00:00Z"); t += 864e5) { const d = new Date(t).toISOString().slice(0, 10); out.push([d, countFor(d)]); }
  return out;
};
const res = () => { const r = { code: 0, body: null, headers: {} }; r.status = (c) => { r.code = c; return r; }; r.json = (b) => { r.body = b; return r; }; r.setHeader = (k, v) => { r.headers[k] = v; }; return r; };
const run = async (query, pages) => {
  const asked = [];
  const real = global.fetch;
  global.fetch = async (url) => {
    const qs = String(url).split("?")[1] || "";
    asked.push(qs);
    if (!(qs in pages)) return { ok: false, status: 404, text: async () => "" };
    return { ok: true, status: 200, text: async () => html(pages[qs]) };
  };
  try { const r = res(); await github({ query }, r); return { r, asked }; } finally { global.fetch = real; }
};
// 5 contributions every 1st of the month; 1 on every other day
const COUNT = (d) => (d.endsWith("-01") ? 5 : 1);
const expectedSince = (since, to) => range(since, to, COUNT).reduce((a, [, c]) => a + c, 0);

test("count since a date inside the past year uses the default page only", async () => {
  const { r, asked } = await run({ user: "kennysmart830-spec", since: "2026-10-01" }, { "": range("2025-12-28", "2026-12-29", COUNT) });
  assert.equal(r.code, 200);
  assert.equal(r.body.sinceTotal, expectedSince("2026-10-01", "2026-12-29"));
  assert.deepEqual(asked, [""], "no year pages needed");
});

test("count since a date more than a year back merges year pages without double counting", async () => {
  const pages = {
    "": range("2027-03-01", "2028-03-01", COUNT),                         // the rolling past year (overlaps 2027 and 2028)
    "from=2026-01-01&to=2026-12-31": range("2026-01-01", "2026-12-31", COUNT),
    "from=2027-01-01&to=2027-12-31": range("2027-01-01", "2027-12-31", COUNT),
    "from=2028-01-01&to=2028-12-31": range("2028-01-01", "2028-03-01", COUNT),
  };
  const { r, asked } = await run({ user: "kennysmart830-spec", since: "2026-10-01" }, pages);
  assert.equal(r.code, 200);
  assert.equal(r.body.sinceTotal, expectedSince("2026-10-01", "2028-03-01"), "every day since Oct 1 2026 counted once; nothing before it");
  assert.equal(r.body.days.length, pages[""].length, "the grid still gets the rolling past year");
  assert.deepEqual(asked.slice(1), ["from=2026-01-01&to=2026-12-31", "from=2027-01-01&to=2027-12-31", "from=2028-01-01&to=2028-12-31"]);
});

test("a year page that fails gives no number rather than a wrong one", async () => {
  const pages = { "": range("2027-03-01", "2028-03-01", COUNT), "from=2026-01-01&to=2026-12-31": range("2026-01-01", "2026-12-31", COUNT) }; // 2027 page missing
  const { r } = await run({ user: "kennysmart830-spec", since: "2026-10-01" }, pages);
  assert.equal(r.code, 200);
  assert.equal(r.body.sinceTotal, null);
  assert.ok(r.body.days.length > 300, "the grid still works");
});

test("bad input is refused", async () => {
  assert.equal((await run({ user: "someone-else", since: "2026-10-01" }, {})).r.code, 400);
  assert.equal((await run({ user: "kennysmart830-spec", since: "2026-13-45" }, {})).r.code, 400);
  assert.equal((await run({ user: "kennysmart830-spec", since: "Oct 2026" }, {})).r.code, 400);
});
