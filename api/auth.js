// /api/auth?a=request|verify|me|logout: owner sign-in for /insights, by a 6-digit code
// emailed to INQUIRY_TO through the existing RESEND_API_KEY. No password.
// Codes and session tokens are only stored as hashes. Code: 10 minutes, 5 tries.
// Session: random token in an HttpOnly, Secure, SameSite=Strict cookie for 30 days.
const crypto = require("crypto");
const db = require("./_lib/db");
const { readJson, cookies, sha256 } = require("./_lib/util");

const COOKIE = "kn_insights";
const SESSION_DAYS = 30;
const CODE_MINUTES = 10;
const MAX_TRIES = 5;          // per code
const MAX_CODES_DAY = 10;     // codes per 24 hours
const MAX_FAILS_DAY = 20;     // wrong tries per 24 hours, then sign-in pauses

// over the last 24 hours: how many codes were sent and how many wrong tries were made
async function dayUse() {
  const r = await db.query(`select count(*)::int as codes, coalesce(sum(attempts), 0)::int - count(*) filter (where ok)::int as fails
                            from auth_codes where created_at > now() - interval '24 hours'`);
  return r[0];
}

const json = (res, code, body) => { res.setHeader("Cache-Control", "no-store"); res.setHeader("X-Robots-Tag", "noindex"); return res.status(code).json(body); };
const setCookie = (res, token, maxAge) =>
  res.setHeader("Set-Cookie", `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`);
const safeEqual = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };

// shared by the data API: is this request from a signed-in owner?
async function isOwner(req) {
  const t = cookies(req)[COOKIE];
  if (!t || !/^[a-f0-9]{64}$/.test(t)) return false;
  const r = await db.query("select 1 from auth_sessions where token_hash = $1 and expires_at > now()", [sha256(t)]);
  return !!(r && r.length);
}

async function sendCode(code) {
  const key = process.env.RESEND_API_KEY, to = process.env.INQUIRY_TO;
  if (!key || !to) return false;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.INQUIRY_FROM || "Portfolio <onboarding@resend.dev>",
      to: [to],
      subject: `Your Insights sign-in code: ${code}`,
      text: `Your sign-in code for the portfolio Insights dashboard is ${code}.\n\nIt works once and expires in ${CODE_MINUTES} minutes. If you didn't ask for it, you can ignore this email.`,
      html: `<div style="font-family:system-ui,sans-serif;color:#16151a"><p>Your sign-in code for the portfolio Insights dashboard:</p>
        <p style="font:600 30px/1 ui-monospace,monospace;letter-spacing:6px;margin:16px 0">${code}</p>
        <p style="color:#777;font-size:13px">It works once and expires in ${CODE_MINUTES} minutes. If you didn't ask for it, ignore this email.</p></div>`,
    }),
  });
  if (!r.ok) console.error("Resend error", r.status, await r.text().catch(() => ""));
  return r.ok;
}

async function handler(req, res) {
  const a = String((req.query && req.query.a) || "");
  if (!db.configured()) return json(res, 503, { ok: false, error: "no_database" });

  try {
    if (a === "me" && req.method === "GET") return json(res, 200, { ok: await isOwner(req) });

    if (a === "request" && req.method === "POST") {
      if (!process.env.RESEND_API_KEY || !process.env.INQUIRY_TO) return json(res, 503, { ok: false, error: "no_email" });
      // at most 3 codes in 10 minutes, so the inbox can't be flooded
      const day = await dayUse();
      if (day.codes >= MAX_CODES_DAY || day.fails >= MAX_FAILS_DAY) return json(res, 429, { ok: false, error: "paused" });
      const recent = await db.query("select count(*)::int as n from auth_codes where created_at > now() - interval '10 minutes'");
      if (recent && recent[0].n >= 3) return json(res, 429, { ok: false, error: "too_many" });
      const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
      const salt = crypto.randomBytes(8).toString("hex");
      await db.query("update auth_codes set used = true where used = false"); // only the newest code works
      await db.query(`insert into auth_codes (code_hash, expires_at) values ($1, now() + interval '${CODE_MINUTES} minutes')`, [salt + ":" + sha256(salt + code)]);
      const sent = await sendCode(code);
      return json(res, sent ? 200 : 502, { ok: sent, error: sent ? undefined : "send_failed" });
    }

    if (a === "verify" && req.method === "POST") {
      const body = (await readJson(req, 1024)) || {};
      const code = String(body.code || "").replace(/\D/g, "");
      if (code.length !== 6) return json(res, 400, { ok: false, error: "bad_code" });
      if ((await dayUse()).fails >= MAX_FAILS_DAY) return json(res, 429, { ok: false, error: "paused" });
      const rows = await db.query("select id, code_hash from auth_codes where used = false and expires_at > now() order by id desc limit 1");
      const row = rows && rows[0];
      if (!row) return json(res, 400, { ok: false, error: "expired" });
      // count the try first, in one step, so parallel guesses can't get past the limit
      const tried = await db.query("update auth_codes set attempts = attempts + 1 where id = $1 and attempts < $2 returning attempts", [row.id, MAX_TRIES]);
      if (!tried || !tried.length) { await db.query("update auth_codes set used = true where id = $1", [row.id]); return json(res, 400, { ok: false, error: "too_many_tries" }); }
      const attempts = tried[0].attempts;
      const [salt, hash] = String(row.code_hash).split(":");
      if (!safeEqual(sha256(salt + code), hash || "")) {
        const left = MAX_TRIES - attempts;
        if (left <= 0) await db.query("update auth_codes set used = true where id = $1", [row.id]);
        return json(res, 400, { ok: false, error: "wrong_code", left: Math.max(0, left) });
      }
      await db.query("update auth_codes set used = true, ok = true where id = $1", [row.id]);
      const token = crypto.randomBytes(32).toString("hex");
      await db.query(`insert into auth_sessions (token_hash, expires_at) values ($1, now() + interval '${SESSION_DAYS} days')`, [sha256(token)]);
      await db.query("delete from auth_sessions where expires_at < now()");
      setCookie(res, token, SESSION_DAYS * 86400);
      return json(res, 200, { ok: true });
    }

    if (a === "logout" && req.method === "POST") {
      const t = cookies(req)[COOKIE];
      if (t) await db.query("delete from auth_sessions where token_hash = $1", [sha256(t)]);
      setCookie(res, "", 0);
      return json(res, 200, { ok: true });
    }

    return json(res, 404, { ok: false, error: "unknown" });
  } catch (e) {
    console.error("auth failed", e && e.message);
    return json(res, 500, { ok: false, error: "server" });
  }
}

module.exports = handler;
module.exports.isOwner = isOwner;
