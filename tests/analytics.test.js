// Analytics tests: run with `npm test`.
// Uses a real Postgres when TEST_DATABASE_URL is set (e.g. postgres://postgres@localhost:5544/kn),
// otherwise only the no-database checks run.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");

const db = require(path.join(__dirname, "../api/_lib/db"));
const collect = require(path.join(__dirname, "../api/collect"));
const auth = require(path.join(__dirname, "../api/auth"));
const insights = require(path.join(__dirname, "../api/insights"));
const { parseUA, isBot } = require(path.join(__dirname, "../api/_lib/util"));

// minimal Vercel-style req/res
const req = (o = {}) => ({ method: o.method || "GET", headers: { "user-agent": UA_IPHONE, ...(o.headers || {}) }, query: o.query || {}, body: o.body, on() {} });
function res() {
  const r = { code: 0, headers: {}, body: undefined };
  r.setHeader = (k, v) => { r.headers[k.toLowerCase()] = v; return r; };
  r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  r.send = (b) => { r.body = b; return r; };
  r.end = () => r;
  return r;
}
const UA_IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1";
const UA_WIN = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";

test("user-agent is reduced to device / OS / browser words", () => {
  assert.deepEqual(parseUA(UA_IPHONE), { device: "mobile", os: "iOS", browser: "Safari" });
  assert.deepEqual(parseUA(UA_WIN), { device: "desktop", os: "Windows", browser: "Chrome" });
  assert.ok(isBot("Googlebot/2.1"));
  assert.ok(isBot(""));
  assert.ok(!isBot(UA_WIN));
});

test("everything no-ops safely without a database", async () => {
  const saved = process.env.DATABASE_URL; delete process.env.DATABASE_URL; db._setImpl(null);
  const r1 = res(); await collect(req({ method: "POST", body: { v: "abcdefgh12", s: "abcdefgh34", e: [{ t: "pv", p: "/" }] } }), r1);
  assert.equal(r1.code, 204);
  const r2 = res(); await auth(req({ query: { a: "me" } }), r2);
  assert.equal(r2.code, 503);
  const r3 = res(); await insights(req({ query: { range: "7d" } }), r3);
  assert.equal(r3.code, 503);
  if (saved) process.env.DATABASE_URL = saved;
});

const URL_ = process.env.TEST_DATABASE_URL;
test("with a database", { skip: !URL_ && "set TEST_DATABASE_URL to run" }, async (t) => {
  const { Pool } = require("pg");
  const pool = new Pool({ connectionString: URL_ });
  db._setImpl(async (text, params) => (await pool.query(text, params)).rows);
  await pool.query("truncate events, auth_codes, auth_sessions restart identity");
  t.after(() => pool.end());

  const V = "visitoraaaa1", S1 = "sessionaaaa1";
  const send = async (body, headers = {}) => { const r = res(); await collect(req({ method: "POST", body, headers }), r); assert.equal(r.code, 204); };

  await t.test("collect stores a clean pageview with geo and device, never the IP or user-agent", async () => {
    await send({ v: V, s: S1, n: true, e: [{ t: "pv", p: "/?utm_source=x", r: "www.LinkedIn.com", u: { s: "linkedin", m: "social", c: "launch" }, sc: "s", l: "en-NG" }] },
      { "x-vercel-ip-country": "NG", "x-vercel-ip-country-region": "ED", "x-vercel-ip-city": "Benin%20City", "x-forwarded-for": "1.2.3.4" });
    const rows = (await pool.query("select * from events")).rows;
    assert.equal(rows.length, 1);
    const e = rows[0];
    assert.equal(e.path, "/"); assert.equal(e.ref_host, "linkedin.com"); assert.equal(e.utm_source, "linkedin");
    assert.equal(e.city, "Benin City"); assert.equal(e.country, "NG"); assert.equal(e.device, "mobile"); assert.equal(e.os, "iOS"); assert.equal(e.is_new, true);
    assert.ok(!JSON.stringify(e).includes("1.2.3.4") && !JSON.stringify(e).includes("Mozilla"));
  });

  await t.test("collect drops bots, Do Not Track, bad ids, unknown types and bad values", async () => {
    await send({ v: V, s: S1, e: [{ t: "pv", p: "/" }] }, { "user-agent": "Googlebot/2.1" });
    await send({ v: V, s: S1, e: [{ t: "pv", p: "/" }] }, { dnt: "1" });
    await send({ v: "BAD ID!", s: S1, e: [{ t: "pv", p: "/" }] });
    await send({ v: V, s: S1, e: [{ t: "evil", p: "/" }, { t: "scroll", p: "/", x: 400 }, { t: "click", p: "/", n: "<script>" }, { t: "pv", p: "javascript:alert(1)" }] });
    assert.equal((await pool.query("select count(*)::int n from events")).rows[0].n, 1);
  });

  await t.test("collect caps a batch at 40 events", async () => {
    await send({ v: "visitorcap01", s: "sessioncap01", e: Array.from({ length: 100 }, () => ({ t: "click", p: "/", n: "theme" })) });
    assert.equal((await pool.query("select count(*)::int n from events where visitor = 'visitorcap01'")).rows[0].n, 40);
    await pool.query("delete from events where visitor = 'visitorcap01'");
  });

  // a small realistic visit, then the dashboard numbers
  await send({ v: V, s: S1, n: true, e: [
    { t: "reach", p: "/", n: "works" }, { t: "dwell", p: "/", n: "works", x: 40 }, { t: "reach", p: "/", n: "contact" },
    { t: "click", p: "/", n: "project:kinora" }, { t: "time", p: "/", x: 70 },
  ] });
  await send({ v: V, s: S1, n: true, e: [{ t: "pv", p: "/work/kinora" }, { t: "reach", p: "/work/kinora", n: "demo" }, { t: "click", p: "/work/kinora", n: "repo:kinora" }, { t: "time", p: "/work/kinora", x: 50 }] });
  await send({ v: V, s: S1, n: true, e: [{ t: "inquiry", p: "/work/kinora", n: "inquiry" }] });
  await send({ v: "visitorbbbb2", s: "sessionbbbb2", n: false, e: [{ t: "pv", p: "/" }, { t: "time", p: "/", x: 5 }] }, { "user-agent": UA_WIN, "x-vercel-ip-country": "GB", "x-vercel-ip-city": "London" });

  let cookie;
  await t.test("sign-in: code by email, wrong codes counted, right code gives a hashed session", async () => {
    process.env.RESEND_API_KEY = "test-key"; process.env.INQUIRY_TO = "owner@example.com";
    let mailed = null;
    const realFetch = global.fetch;
    global.fetch = async (u, o) => { mailed = JSON.parse(o.body); return { ok: true, text: async () => "" }; };
    const r1 = res(); await auth(req({ method: "POST", query: { a: "request" } }), r1);
    global.fetch = realFetch;
    assert.equal(r1.code, 200);
    const code = mailed.subject.match(/(\d{6})/)[1];
    assert.deepEqual(mailed.to, ["owner@example.com"]);
    const stored = (await pool.query("select code_hash from auth_codes")).rows[0].code_hash;
    assert.ok(!stored.includes(code), "the code itself is not stored");

    const wrong = String((Number(code) + 1) % 1000000).padStart(6, "0");
    const r2 = res(); await auth(req({ method: "POST", query: { a: "verify" }, body: { code: wrong } }), r2);
    assert.equal(r2.body.error, "wrong_code"); assert.equal(r2.body.left, 4);

    const r3 = res(); await auth(req({ method: "POST", query: { a: "verify" }, body: { code } }), r3);
    assert.equal(r3.code, 200);
    const sc = r3.headers["set-cookie"];
    assert.match(sc, /kn_insights=[a-f0-9]{64}; Path=\/; HttpOnly; Secure; SameSite=Strict/);
    cookie = sc.split(";")[0];
    const token = cookie.split("=")[1];
    assert.equal((await pool.query("select count(*)::int n from auth_sessions where token_hash = $1", [token])).rows[0].n, 0, "token stored only as a hash");

    const r4 = res(); await auth(req({ method: "POST", query: { a: "verify" }, body: { code } }), r4);
    assert.notEqual(r4.code, 200, "a code works once");
  });

  await t.test("five wrong tries lock a code", async () => {
    let mailed; const realFetch = global.fetch;
    global.fetch = async (u, o) => { mailed = JSON.parse(o.body); return { ok: true, text: async () => "" }; };
    await pool.query("delete from auth_codes");
    const r0 = res(); await auth(req({ method: "POST", query: { a: "request" } }), r0); global.fetch = realFetch;
    const code = mailed.subject.match(/(\d{6})/)[1];
    const wrong = String((Number(code) + 7) % 1000000).padStart(6, "0");
    for (let i = 0; i < 5; i++) { const r = res(); await auth(req({ method: "POST", query: { a: "verify" }, body: { code: wrong } }), r); }
    const r = res(); await auth(req({ method: "POST", query: { a: "verify" }, body: { code } }), r);
    assert.notEqual(r.code, 200);
  });

  await t.test("the owner's own visits are not counted", async () => {
    const before = (await pool.query("select count(*)::int n from events")).rows[0].n;
    await send({ v: "visitorown01", s: "sessionown01", e: [{ t: "pv", p: "/" }] }, { cookie });
    assert.equal((await pool.query("select count(*)::int n from events")).rows[0].n, before);
  });

  await t.test("insights needs the session, then returns the right numbers", async () => {
    const r0 = res(); await insights(req({ query: { range: "7d" } }), r0);
    assert.equal(r0.code, 401);
    const r = res(); await insights(req({ query: { range: "7d" }, headers: { cookie } }), r);
    assert.equal(r.code, 200, JSON.stringify(r.body));
    const d = r.body;
    assert.equal(d.kpis.views, 3); assert.equal(d.kpis.visitors, 2); assert.equal(d.kpis.sessions, 2); assert.equal(d.kpis.inquiries, 1);
    assert.equal(d.kpis.avgTime, Math.round((70 + 50 + 5) / 2));
    assert.equal(d.kpis.bounce, 50); // the second visitor saw one page and clicked nothing
    assert.deepEqual(d.funnel, { landed: 2, works: 1, project: 1, contact: 1, sent: 1 });
    const works = d.sections.home.find((s) => s.name === "works");
    assert.equal(works.sessions, 1); assert.equal(works.secs, 40); assert.equal(works.base, 2);
    assert.equal(d.projects.views[0].slug, "kinora");
    assert.ok(d.clicks.find((c) => c.name === "repo:kinora"));
    assert.equal(d.visitors.fresh, 1); assert.equal(d.visitors.back, 1);
    assert.ok(d.countries.find((c) => c.k === "NG") && d.cities.find((c) => c.k === "London"));
    assert.equal(d.journeys.length, 2);
    const j = d.journeys.find((x) => x.inquiry);
    assert.deepEqual(j.steps.map((s) => [s.path, s.secs]), [["/", 70], ["/work/kinora", 50]]);
    assert.equal(j.from, "linkedin.com");
    assert.ok(d.tracking.since);
  });

  await t.test("CSV export works and neutralises spreadsheet formulas", async () => {
    await pool.query("insert into events (visitor, session, type, path, name, env) values ('visitorcsv01', 'sessioncsv01', 'click', '/', '=HYPERLINK(1)', 'development')");
    const r = res(); await insights(req({ query: { range: "all", format: "csv" }, headers: { cookie } }), r);
    assert.equal(r.code, 200);
    assert.match(r.headers["content-type"], /text\/csv/);
    assert.ok(r.body.split("\n")[0].startsWith("ts,visitor,session,type"));
    assert.ok(r.body.includes("'=HYPERLINK(1)"));
  });

  await t.test("each deployment only sees its own rows (preview tests stay out of production numbers)", async () => {
    const before = (await pool.query("select count(*)::int n from events where env = 'development'")).rows[0].n;
    assert.ok(before > 0, "collect tags rows with the environment");
    await pool.query("insert into events (visitor, session, type, path, env) values ('visitorprev01', 'sessionprev01', 'pv', '/', 'preview'), ('visitornull01', 'sessionnull01', 'pv', '/', null)");
    const r = res(); await insights(req({ query: { range: "7d" }, headers: { cookie } }), r);
    assert.equal(r.body.kpis.views, 3, "the preview row and the row with no env are left out");
    process.env.VERCEL_ENV = "preview";
    const r2 = res(); await insights(req({ query: { range: "7d" }, headers: { cookie } }), r2);
    delete process.env.VERCEL_ENV;
    assert.equal(r2.body.kpis.views, 1, "a preview sees only preview rows");
  });

  await t.test("sign-in pauses after 20 wrong tries in 24 hours", async () => {
    await pool.query("delete from auth_codes");
    await pool.query("insert into auth_codes (code_hash, expires_at, attempts, used) select 'x:y', now() + interval '10 minutes', 5, true from generate_series(1, 4)");
    const r = res(); await auth(req({ method: "POST", query: { a: "request" } }), r);
    assert.equal(r.code, 429); assert.equal(r.body.error, "paused");
    const r2 = res(); await auth(req({ method: "POST", query: { a: "verify" }, body: { code: "123456" } }), r2);
    assert.equal(r2.body.error, "paused");
    await pool.query("delete from auth_codes");
  });

  await t.test("at most 10 sign-in codes in 24 hours", async () => {
    await pool.query("insert into auth_codes (code_hash, created_at, expires_at, used) select 'x:y', now() - interval '2 hours', now(), true from generate_series(1, 10)");
    const r = res(); await auth(req({ method: "POST", query: { a: "request" } }), r);
    assert.equal(r.body.error, "paused");
    await pool.query("delete from auth_codes");
  });

  await t.test("collect stops when everyone together sends more than 3,000 events a minute", async () => {
    await pool.query("insert into events (visitor, session, type, path, env) select 'flood' || g, 'floodses' || g, 'click', '/', 'development' from generate_series(1, 3001) g");
    const before = (await pool.query("select count(*)::int n from events")).rows[0].n;
    await send({ v: "visitorlate01", s: "sessionlate01", e: [{ t: "pv", p: "/" }] });
    assert.equal((await pool.query("select count(*)::int n from events")).rows[0].n, before);
    await pool.query("delete from events where visitor like 'flood%'");
  });

  await t.test("sign-out ends the session", async () => {
    const r = res(); await auth(req({ method: "POST", query: { a: "logout" }, headers: { cookie } }), r);
    assert.match(r.headers["set-cookie"], /Max-Age=0/);
    const r2 = res(); await insights(req({ query: { range: "7d" }, headers: { cookie } }), r2);
    assert.equal(r2.code, 401);
  });
});
