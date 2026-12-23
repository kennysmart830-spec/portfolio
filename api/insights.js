// GET /api/insights?range=today|7d|30d|90d|all|custom[&from=YYYY-MM-DD&to=YYYY-MM-DD][&format=csv]
// Owner-only analytics for the /insights dashboard. Days follow Nigeria time (Africa/Lagos).
const db = require("./_lib/db");
const { isOwner } = require("./auth");

const TZ = "Africa/Lagos";
const DAY = 864e5;
const RANGES = { today: 1, "7d": 7, "30d": 30, "90d": 90 };
const isoDay = (d) => d.toISOString().slice(0, 10);
const lagosToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
const addDays = (iso, n) => isoDay(new Date(Date.parse(iso + "T00:00:00Z") + n * DAY));
const daysBetween = (a, b) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / DAY);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// only this deployment's rows ($3 = production on the live site, preview on previews), in [from, to)
// where from/to are Lagos calendar days ($1, $2)
const ENV = () => process.env.VERCEL_ENV || "development";
const F = `env = $3 and ts >= ($1::date::timestamp at time zone '${TZ}') and ts < ($2::date::timestamp at time zone '${TZ}')`;

async function kpis(from, to) {
  const r = await db.query(`
    with pv as (select visitor, session from events where type = 'pv' and ${F}),
         s as (select session, count(*) as n from pv group by session),
         clicked as (select distinct session from events where type = 'click' and ${F})
    select (select count(*) from pv)::int as views,
           (select count(distinct visitor) from pv)::int as visitors,
           (select count(*) from s)::int as sessions,
           (select count(*) from s where n = 1 and session not in (select session from clicked))::int as bounces,
           (select coalesce(sum(value), 0) from events where type = 'time' and ${F})::int as secs,
           (select count(*) from events where type = 'inquiry' and ${F})::int as inquiries`, [from, to, ENV()]);
  const k = r[0];
  return {
    views: k.views, visitors: k.visitors, sessions: k.sessions, inquiries: k.inquiries,
    avgTime: k.sessions ? Math.round(k.secs / k.sessions) : 0,
    bounce: k.sessions ? Math.round((k.bounces / k.sessions) * 100) : 0,
  };
}

async function dashboard(from, to, prev) {
  const p = [from, to, ENV()];
  const hourly = daysBetween(from, to) <= 1;
  const q = (text) => db.query(text, p);
  const [now, before, trend, homeSec, pageSec, pViews, pDemo, pTime, clicks, sources, utm, countries, cities, devices, oses, browsers, fresh, funnel, heat, scroll, journeys, live, first] = await Promise.all([
    kpis(from, to),
    prev ? kpis(prev[0], prev[1]) : null,
    q(hourly
      ? `select extract(hour from ts at time zone '${TZ}')::int as k, count(*)::int as views, count(distinct visitor)::int as visitors from events where type = 'pv' and ${F} group by 1 order by 1`
      : `select to_char(ts at time zone '${TZ}', 'YYYY-MM-DD') as k, count(*)::int as views, count(distinct visitor)::int as visitors from events where type = 'pv' and ${F} group by 1 order by 1`),
    // section interest on the home page: how many sessions reached it, and seconds on screen
    q(`with base as (select count(distinct session)::int as n from events where type = 'pv' and path = '/' and ${F}),
            r as (select name, count(distinct session)::int as sessions from events where type = 'reach' and path = '/' and ${F} group by name),
            d as (select name, sum(value)::int as secs from events where type = 'dwell' and path = '/' and ${F} group by name)
       select r.name, r.sessions, coalesce(d.secs, 0)::int as secs, (select n from base) as base from r left join d using (name)`),
    // the same for the parts of project pages, all projects together
    q(`with base as (select count(distinct session || path)::int as n from events where type = 'pv' and path like '/work/%' and ${F}),
            r as (select name, count(distinct session || path)::int as sessions from events where type = 'reach' and path like '/work/%' and ${F} group by name),
            d as (select name, sum(value)::int as secs from events where type = 'dwell' and path like '/work/%' and ${F} group by name)
       select r.name, r.sessions, coalesce(d.secs, 0)::int as secs, (select n from base) as base from r left join d using (name)`),
    q(`select substring(path from 7) as slug, count(*)::int as views, count(distinct visitor)::int as visitors from events where type = 'pv' and path like '/work/%' and ${F} group by 1`),
    q(`select substring(path from 7) as slug, count(distinct session)::int as n from events where type = 'reach' and name = 'demo' and path like '/work/%' and ${F} group by 1`),
    q(`select substring(path from 7) as slug, sum(value)::int as secs, count(distinct session)::int as sessions from events where type = 'time' and path like '/work/%' and ${F} group by 1`),
    q(`select name, count(*)::int as n from events where type = 'click' and ${F} group by name order by 2 desc`),
    q(`select coalesce(ref_host, '') as src, count(*)::int as views, count(distinct visitor)::int as visitors from events where type = 'pv' and ${F} group by 1 order by 3 desc, 2 desc limit 15`),
    q(`select utm_source as s, coalesce(utm_medium, '') as m, coalesce(utm_campaign, '') as c, count(*)::int as views from events where type = 'pv' and utm_source is not null and ${F} group by 1, 2, 3 order by 4 desc limit 10`),
    q(`select country as k, count(distinct visitor)::int as n from events where type = 'pv' and country is not null and ${F} group by 1 order by 2 desc limit 12`),
    q(`select city as k, max(country) as country, count(distinct visitor)::int as n from events where type = 'pv' and city is not null and ${F} group by 1 order by 3 desc limit 12`),
    q(`select coalesce(device, 'unknown') as k, count(distinct visitor)::int as n from events where type = 'pv' and ${F} group by 1 order by 2 desc`),
    q(`select coalesce(os, 'Other') as k, count(distinct visitor)::int as n from events where type = 'pv' and ${F} group by 1 order by 2 desc`),
    q(`select coalesce(browser, 'Other') as k, count(distinct visitor)::int as n from events where type = 'pv' and ${F} group by 1 order by 2 desc`),
    q(`select count(distinct visitor) filter (where is_new)::int as fresh, count(distinct visitor) filter (where not is_new)::int as back from events where type = 'pv' and ${F}`),
    q(`with s as (select distinct session from events where type = 'pv' and ${F}),
            w as (select distinct session from events where ${F} and ((type = 'pv' and path = '/works') or (type = 'reach' and name in ('works', 'list')))),
            pr as (select distinct session from events where ${F} and type = 'pv' and path like '/work/%'),
            c as (select distinct session from events where ${F} and ((type = 'reach' and name in ('contact', 'cta')) or (type = 'click' and (name like 'email%' or name in ('inquiry-open', 'call-open', 'whatsapp'))))),
            i as (select distinct session from events where ${F} and type = 'inquiry')
       select (select count(*) from s)::int as landed, (select count(*) from w)::int as works, (select count(*) from pr)::int as project,
              (select count(*) from c)::int as contact, (select count(*) from i)::int as sent`),
    q(`select extract(isodow from ts at time zone '${TZ}')::int as d, extract(hour from ts at time zone '${TZ}')::int as h, count(*)::int as n from events where type = 'pv' and ${F} group by 1, 2`),
    q(`select value as k, count(distinct session || path)::int as n, (select count(*) from events where type = 'pv' and ${F})::int as base from events where type = 'scroll' and ${F} group by 1 order by 1`),
    // the latest 12 visits, step by step
    q(`with s as (select session, max(ts) as last from events where ${F} group by session order by 2 desc limit 12)
       select e.session, e.visitor, e.ts, e.type, e.path, e.name, e.value, e.country, e.city, e.device, e.os, e.browser, e.ref_host, s.last
       from events e join s using (session) where e.type in ('pv', 'time', 'click', 'inquiry') and ${F.replace(/ts/g, "e.ts")} order by s.last desc, e.ts`),
    db.query(`select visitor, max(ts) as last, (array_agg(path order by ts desc))[1] as path, max(city) as city, max(country) as country, max(device) as device
              from events where env = $1 and ts > now() - interval '5 minutes' group by visitor order by 2 desc limit 20`, [ENV()]),
    db.query(`select min(ts) as first, count(*)::int as total from events where env = $1 and type = 'pv'`, [ENV()]),
  ]);

  // journeys: one line per session
  const bySession = new Map();
  for (const e of journeys) {
    let j = bySession.get(e.session);
    if (!j) { j = { visitor: String(e.visitor).slice(0, 4), last: e.last, city: e.city, country: e.country, device: e.device, os: e.os, browser: e.browser, from: null, steps: [], inquiry: false }; bySession.set(e.session, j); }
    if (e.type === "pv") {
      if (!j.steps.length) { j.city = e.city; j.country = e.country; j.device = e.device; j.os = e.os; j.browser = e.browser; j.from = e.ref_host || null; }
      j.steps.push({ path: e.path, secs: 0, at: e.ts });
    } else if (e.type === "time") {
      const st = [...j.steps].reverse().find((x) => x.path === e.path);
      if (st) st.secs += e.value || 0;
    } else if (e.type === "inquiry") j.inquiry = true;
  }

  return {
    range: { from, to, hourly, prev: prev || null },
    tracking: { since: first[0] && first[0].first, totalViews: first[0] ? first[0].total : 0 },
    kpis: now, previous: before,
    trend, sections: { home: homeSec, project: pageSec },
    projects: { views: pViews, demo: pDemo, time: pTime },
    clicks, sources, utm, countries, cities,
    tech: { devices, oses, browsers }, visitors: fresh[0],
    funnel: funnel[0], heatmap: heat, scroll,
    journeys: [...bySession.values()].slice(0, 12),
    live: live.map((l) => ({ visitor: String(l.visitor).slice(0, 4), last: l.last, path: l.path, city: l.city, country: l.country, device: l.device })),
  };
}

const csvCell = (v) => {
  if (v == null) return "";
  let s = v instanceof Date ? v.toISOString() : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // keep spreadsheet formulas from running
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return res.status(405).json({ ok: false }); }
  if (!db.configured()) return res.status(503).json({ ok: false, error: "no_database" });
  try {
    if (!(await isOwner(req))) return res.status(401).json({ ok: false, error: "sign_in" });

    const qs = req.query || {};
    const today = lagosToday(), end = addDays(today, 1);
    let from, to = end, prev = null;
    if (qs.range === "custom" && DATE_RE.test(qs.from || "") && DATE_RE.test(qs.to || "") && qs.from <= qs.to) {
      from = qs.from; to = addDays(qs.to < today ? qs.to : today, 1);
    } else if (qs.range === "all") {
      const f = await db.query("select min(ts) as first from events where env = $1", [ENV()]);
      from = f[0] && f[0].first ? new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(f[0].first)) : today;
    } else {
      const n = RANGES[qs.range] || 7;
      from = addDays(today, 1 - n);
    }
    if (qs.range !== "all") { const len = daysBetween(from, to); prev = [addDays(from, -len), from]; }

    if (qs.format === "csv") {
      const rows = await db.query(`select ts, visitor, session, type, path, name, value, is_new, ref_host, utm_source, utm_medium, utm_campaign,
        country, region, city, device, os, browser, screen, lang from events where ${F} order by ts limit 100000`, [from, to, ENV()]);
      const cols = ["ts", "visitor", "session", "type", "path", "name", "value", "is_new", "ref_host", "utm_source", "utm_medium", "utm_campaign", "country", "region", "city", "device", "os", "browser", "screen", "lang"];
      const out = [cols.join(",")].concat(rows.map((r) => cols.map((c) => csvCell(r[c])).join(","))).join("\n");
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="portfolio-analytics-${from}-to-${addDays(to, -1)}.csv"`);
      return res.status(200).send(out);
    }
    return res.status(200).json({ ok: true, ...(await dashboard(from, to, prev)) });
  } catch (e) {
    console.error("insights failed", e && e.message);
    return res.status(500).json({ ok: false, error: "server" });
  }
}

module.exports = handler;
