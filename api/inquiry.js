// POST /api/inquiry: sends the Inquiry and Book-a-call forms to Keno by email through Resend.
// Set these in the Vercel project's environment variables (Keno adds them):
//   RESEND_API_KEY  the Resend API key
//   INQUIRY_TO      the inbox that should receive the messages
// Optional: INQUIRY_FROM, a sender on a domain verified in Resend (default: Resend's test sender).
const MAX = { name: 100, email: 150, need: 3000, budget: 40, timeline: 40, timelineDate: 10, topic: 200, times: 200 };

const clean = (v, n) => String(v == null ? "" : v).replace(/\r/g, "").trim().slice(0, n);
const esc = (v) => v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const emailOk = (v) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(v);
// budget: an optional currency sign or code, then a whole amount with thousands commas, e.g. "₦2,000,000" or "AED15,000"
const budgetOk = (v) => /^[^\d\s,]{0,4}\d{1,3}(,\d{3})*$/.test(v);
// timeline: a real calendar date that is after today in Nigeria (the form only offers those)
const lagosToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
const dateOk = (v) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().slice(0, 10) === v && v > lagosToday();
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const prettyDate = (v) => { const d = new Date(v + "T00:00:00Z"); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};

  // Bots fill the hidden "website" field; pretend it worked.
  if (body.website) return res.status(200).json({ ok: true });

  const type = body.type === "call" ? "call" : "inquiry";
  const f = {};
  for (const k of Object.keys(MAX)) f[k] = clean(body[k], MAX[k]);

  const required = type === "call" ? ["name", "email", "topic", "times"] : ["name", "email", "need"];
  if (required.some((k) => !f[k])) return res.status(400).json({ ok: false, error: "missing_fields" });
  if (!emailOk(f.email)) return res.status(400).json({ ok: false, error: "bad_email" });
  if (type === "inquiry") {
    if (f.budget && !budgetOk(f.budget)) return res.status(400).json({ ok: false, error: "bad_budget" });
    if (f.timelineDate || f.timeline) {
      if (!dateOk(f.timelineDate)) return res.status(400).json({ ok: false, error: "bad_date" });
      f.timeline = prettyDate(f.timelineDate); // rebuilt from the checked date, never taken as typed
    }
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_TO;
  if (!key || !to) return res.status(503).json({ ok: false, error: "not_configured" });

  const rows = type === "call"
    ? [["Name", f.name], ["Email", f.email], ["About", f.topic], ["Times that suit them", f.times]]
    : [["Name", f.name], ["Email", f.email], ["What they need", f.need], ["Budget", f.budget || "-"], ["Timeline", f.timeline || "-"]];
  const subject = (type === "call" ? "Call request from " : "New inquiry from ") + f.name.replace(/[\n\t]/g, " ");
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n\n") + "\n\nReply to this email to answer them directly.";
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5;color:#16151a">
    <h2 style="margin:0 0 12px">${esc(subject)}</h2>
    ${rows.map(([k, v]) => `<p style="margin:0 0 12px"><b>${esc(k)}</b><br>${esc(v).replace(/\n/g, "<br>")}</p>`).join("")}
    <p style="color:#777;font-size:13px">Sent from the portfolio's ${type === "call" ? "Book a call" : "Inquiry"} form. Reply to answer them directly.</p></div>`;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.INQUIRY_FROM || "Portfolio <onboarding@resend.dev>",
        to: [to],
        reply_to: f.email,
        subject,
        text,
        html,
      }),
    });
    if (!r.ok) {
      console.error("Resend error", r.status, await r.text().catch(() => ""));
      return res.status(502).json({ ok: false, error: "send_failed" });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("Resend request failed", e);
    return res.status(502).json({ ok: false, error: "send_failed" });
  }
};
