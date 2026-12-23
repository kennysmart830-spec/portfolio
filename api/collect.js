// POST /api/collect: receives anonymous analytics events from assets/t.js.
// Never stores an IP address or the user-agent string: only country/region/city from Vercel's
// headers and a device/OS/browser word. Drops bots, unknown event types and oversized batches.
// Always answers 204 so it gives nothing away; does nothing when DATABASE_URL isn't set.
const db = require("./_lib/db");
const { readJson, parseUA, isBot, clip, cookies, sha256 } = require("./_lib/util");

const TYPES = new Set(["pv", "reach", "dwell", "scroll", "time", "click", "inquiry"]);
const ID_RE = /^[a-z0-9]{8,32}$/;
const NAME_RE = /^[a-z0-9:_\-./]{1,80}$/i;
const HOST_RE = /^[a-z0-9.-]{1,100}$/i;
const LANG_RE = /^[a-z]{2,3}(-[a-z0-9]{2,4})?$/i;
const MAX_EVENTS = 40;           // per request
const MAX_PER_MINUTE = 400;      // per visitor
const MAX_ALL_PER_MINUTE = 3000; // all visitors together, so made-up ids can't fill the database
const COLS = ["visitor", "session", "type", "path", "name", "value", "is_new", "ref_host", "utm_source", "utm_medium", "utm_campaign",
  "country", "region", "city", "device", "os", "browser", "screen", "lang", "env"];

// which deployment wrote the row: production, preview or development (local)
const ENV = () => process.env.VERCEL_ENV || "development";
const header = (req, k) => {
  const v = req.headers[k];
  if (!v) return null;
  try { return decodeURIComponent(String(v)); } catch (e) { return String(v); }
};
const cleanPath = (p) => {
  const s = clip(p, 200);
  if (!s || s[0] !== "/") return null;
  return s.split(/[?#]/)[0].slice(0, 120);
};
const intIn = (v, lo, hi) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= lo && n <= hi ? n : null;
};

// turn one raw event into a row (or null to drop it)
function toRow(e, base, geo, ua) {
  if (!e || typeof e !== "object" || !TYPES.has(e.t)) return null;
  const path = cleanPath(e.p);
  if (!path) return null;
  const name = e.n == null ? null : NAME_RE.test(String(e.n)) ? String(e.n) : null;
  let value = null;
  if (e.t === "scroll") { value = intIn(e.x, 0, 100); if (value == null) return null; }
  if (e.t === "dwell" || e.t === "time") { value = intIn(e.x, 1, 1800); if (value == null) return null; }
  if ((e.t === "reach" || e.t === "dwell" || e.t === "click") && !name) return null;
  const row = { ...base, type: e.t, path, name, value };
  if (e.t === "pv") {
    const u = e.u && typeof e.u === "object" ? e.u : {};
    Object.assign(row, {
      is_new: !!base.is_new,
      ref_host: e.r && HOST_RE.test(String(e.r)) ? String(e.r).toLowerCase().replace(/^www\./, "") : null,
      utm_source: clip(u.s, 60), utm_medium: clip(u.m, 60), utm_campaign: clip(u.c, 60),
      ...geo, ...ua,
      screen: ["s", "m", "l"].includes(e.sc) ? e.sc : null,
      lang: e.l && LANG_RE.test(String(e.l)) ? String(e.l).toLowerCase() : null,
    });
  } else row.is_new = null;
  return row;
}

async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).end(); }
  const done = () => res.status(204).end();
  if (!db.configured()) return done();

  const ua = req.headers["user-agent"];
  if (isBot(ua) || req.headers["dnt"] === "1" || req.headers["sec-gpc"] === "1") return done();

  const body = await readJson(req);
  if (!body || !ID_RE.test(String(body.v || "")) || !ID_RE.test(String(body.s || "")) || !Array.isArray(body.e)) return done();

  try {
    // the signed-in owner's own visits are never counted
    const owner = cookies(req).kn_insights;
    if (owner) {
      const r = await db.query("select 1 from auth_sessions where token_hash = $1 and expires_at > now()", [sha256(owner)]);
      if (r && r.length) return done();
    }
    // light rate limits: per visitor, and for everyone together
    const recent = await db.query("select count(*) filter (where visitor = $1)::int as mine, count(*)::int as everyone from events where ts > now() - interval '1 minute'", [body.v]);
    if (recent && recent[0] && (recent[0].mine > MAX_PER_MINUTE || recent[0].everyone > MAX_ALL_PER_MINUTE)) return done();

    const geo = { country: clip(header(req, "x-vercel-ip-country"), 3), region: clip(header(req, "x-vercel-ip-country-region"), 40), city: clip(header(req, "x-vercel-ip-city"), 60) };
    const base = { visitor: body.v, session: body.s, is_new: body.n === true, env: ENV() };
    const rows = body.e.slice(0, MAX_EVENTS).map((e) => toRow(e, base, geo, parseUA(ua))).filter(Boolean);
    if (!rows.length) return done();

    const params = [];
    const tuples = rows.map((r) => "(" + COLS.map((c) => { params.push(r[c] === undefined ? null : r[c]); return "$" + params.length; }).join(",") + ")");
    await db.query(`insert into events (${COLS.join(",")}) values ${tuples.join(",")}`, params);
  } catch (e) {
    console.error("collect failed", e && e.message);
  }
  return done();
}

module.exports = handler;
module.exports.toRow = toRow; // for tests
module.exports.ENV = ENV;
