// Small shared helpers for the analytics functions.
const crypto = require("crypto");

const sha256 = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");

// read a JSON body whether Vercel parsed it already or not (sendBeacon sends a text body)
async function readJson(req, limit = 16384) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  let raw = typeof req.body === "string" ? req.body : Buffer.isBuffer(req.body) ? req.body.toString("utf8") : null;
  if (raw == null) {
    raw = await new Promise((resolve) => {
      let data = "";
      req.on("data", (c) => { data += c; if (data.length > limit) { data = ""; req.destroy(); } });
      req.on("end", () => resolve(data));
      req.on("error", () => resolve(""));
    });
  }
  if (raw.length > limit) return null;
  try { return JSON.parse(raw || "{}"); } catch (e) { return null; }
}

function cookies(req) {
  const out = {};
  String(req.headers.cookie || "").split(";").forEach((p) => {
    const i = p.indexOf("=");
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

// device / OS / browser from the user-agent; only these words are stored, never the string itself
function parseUA(ua) {
  ua = String(ua || "");
  const device = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua) ? "tablet" : /Mobi|iPhone|iPod|Android|BlackBerry|Opera Mini|IEMobile/i.test(ua) ? "mobile" : "desktop";
  const os = /Windows/i.test(ua) ? "Windows" : /iPhone|iPad|iPod/i.test(ua) ? "iOS" : /Android/i.test(ua) ? "Android" : /CrOS/i.test(ua) ? "ChromeOS" : /Mac OS X|Macintosh/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "Other";
  const browser = /Edg\//i.test(ua) ? "Edge" : /OPR\/|Opera/i.test(ua) ? "Opera" : /SamsungBrowser/i.test(ua) ? "Samsung" : /Firefox|FxiOS/i.test(ua) ? "Firefox" : /CriOS|Chrome\//i.test(ua) ? "Chrome" : /Safari\//i.test(ua) ? "Safari" : "Other";
  return { device, os, browser };
}

const BOT_RE = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|discordbot|embedly|preview|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|curl|wget|python|axios|node-fetch|go-http|java\/|httpclient|postman|vercel-screenshot|vercel-favicon/i;
const isBot = (ua) => !ua || BOT_RE.test(String(ua));

// short text, no control characters
const clip = (v, n) => (v == null ? null : String(v).replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, n) || null);

module.exports = { sha256, readJson, cookies, parseUA, isBot, clip };
