/* /insights dashboard: sign-in by emailed code, then charts drawn as plain SVG/HTML.
   Data comes from /api/insights (owner session cookie). Project names come from assets/data.js. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const n = (v) => Number(v || 0).toLocaleString("en");
  // "1 page view", "3 page views"
  const many = (v, one, more) => `${n(v)} ${Number(v) === 1 ? one : more || one + "s"}`;
  const SITE = window.SITE || {};
  const PROJECTS = SITE.projects || [];
  const projectName = (slug) => (PROJECTS.find((p) => p.slug === slug) || {}).name || slug;
  const projectColour = (slug) => { const p = PROJECTS.find((x) => x.slug === slug) || {}; return (p.brand && p.brand.accent) || p.accent || "var(--muted)"; };
  const postTitle = (slug) => { const w = (SITE.writing || []).find((x) => x.slug === slug); return w ? w.title.split(":")[0] : slug; };
  const dur = (s) => { s = Math.round(s || 0); if (s < 60) return s + "s"; const m = Math.floor(s / 60); return m < 60 ? `${m}m ${String(s % 60).padStart(2, "0")}s` : `${Math.floor(m / 60)}h ${m % 60}m`; };
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const ago = (t) => { const s = (Date.now() - new Date(t).getTime()) / 1000; if (s < 90) return "just now"; if (s < 3600) return Math.round(s / 60) + " min ago"; if (s < 86400) return Math.round(s / 3600) + " h ago"; return Math.round(s / 86400) + " d ago"; };
  const dateFmt = (iso) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const countryName = (() => { let dn = null; try { dn = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) { /* old browser */ } return (c) => { try { return (dn && dn.of(c)) || c; } catch (e) { return c; } }; })();
  const flag = (c) => (c && /^[A-Z]{2}$/.test(c) ? String.fromCodePoint(...[...c].map((x) => 0x1f1a5 + x.charCodeAt(0))) : "🌐");

  const PAGE = (p) => {
    if (!p || p === "/") return "Home";
    if (p === "/works") return "Works";
    let m = p.match(/^\/work\/(.+)/); if (m) return projectName(m[1]);
    m = p.match(/^\/writing\/(.+)/); if (m) return "Read: " + postTitle(m[1]);
    return p;
  };
  const SECTIONS = [["works", "Selected work"], ["how", "How I work"], ["experience", "Experience"], ["education", "Achievements & education"], ["stack", "Stack & GitHub"], ["writing", "Writing"], ["contact", "Contact"]];
  const PARTS = { demo: "Demo clip", shots: "Screenshots", about: "What it is", cta: "Book a call box" };
  const SOURCE = (h) => {
    if (!h) return "Direct / unknown";
    const map = [[/google\./, "Google"], [/bing\./, "Bing"], [/duckduckgo/, "DuckDuckGo"], [/(^|\.)t\.co$|twitter|x\.com/, "X (Twitter)"], [/linkedin|lnkd\.in/, "LinkedIn"], [/facebook|fb\.com|fb\.me/, "Facebook"],
      [/instagram/, "Instagram"], [/whatsapp|wa\.me/, "WhatsApp"], [/t\.me|telegram/, "Telegram"], [/youtube|youtu\.be/, "YouTube"], [/github/, "GitHub"], [/vercel\.app$/, "Vercel preview"]];
    for (const [re, name] of map) if (re.test(h)) return name;
    return h;
  };

  /* ---------- theme toggle (same behaviour as the site) ---------- */
  const root = document.documentElement;
  const dark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  $$("[data-theme-toggle]").forEach((b) => b.addEventListener("click", () => { root.dataset.theme = dark() ? "light" : "dark"; try { localStorage.setItem("theme", root.dataset.theme); } catch (e) { /* ignore */ } }));

  /* ---------- views ---------- */
  const show = (v) => $$("[data-view]").forEach((s) => (s.hidden = s.dataset.view !== v));
  const notice = (title, text) => { $("[data-notice-title]").textContent = title; $("[data-notice-text]").textContent = text; show("notice"); };

  /* ---------- sign in ---------- */
  const askStatus = $("[data-ask-status]"), codeStatus = $("[data-code-status]");
  const sendCode = async () => {
    askStatus.textContent = "Sending…"; codeStatus.textContent = "";
    const r = await fetch("/api/auth?a=request", { method: "POST" }).catch(() => null);
    const out = r ? await r.json().catch(() => ({})) : {};
    if (r && r.ok) {
      $("[data-step=ask]").hidden = true; $("[data-step=code]").hidden = false; $("#ins-code").value = ""; $("#ins-code").focus();
      codeStatus.textContent = "Code sent. Check your inbox (and spam). It expires in 10 minutes.";
    } else {
      const msg = { too_many: "Too many codes asked for. Wait a few minutes and try again.", paused: "Sign-in is paused for 24 hours after too many codes or wrong tries. It unlocks by itself.", no_email: "Email isn't set up on the server yet (RESEND_API_KEY and INQUIRY_TO).", no_database: "The database isn't connected yet." }[out.error] || "Couldn't send a code. Try again in a moment.";
      (askStatus.offsetParent ? askStatus : codeStatus).textContent = msg;
    }
  };
  $$("[data-send-code]").forEach((b) => b.addEventListener("click", sendCode));
  $("#ins-code").addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6); if (e.target.value.length === 6) $("[data-step=code]").requestSubmit(); });
  $("[data-step=code]").addEventListener("submit", async (e) => {
    e.preventDefault();
    const code = $("#ins-code").value;
    if (code.length !== 6) { codeStatus.textContent = "Enter the 6 digits from the email."; return; }
    codeStatus.textContent = "Checking…";
    const r = await fetch("/api/auth?a=verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) }).catch(() => null);
    const out = r ? await r.json().catch(() => ({})) : {};
    if (r && r.ok) {
      try { localStorage.setItem("kn-optout", "1"); } catch (e2) { /* ignore */ } // your own browser stops being counted
      syncOptout();
      codeStatus.textContent = ""; load();
    } else {
      codeStatus.textContent = { wrong_code: `That code isn't right. ${out.left} ${out.left === 1 ? "try" : "tries"} left.`, too_many_tries: "Too many wrong tries. Send a new code.", expired: "That code has expired. Send a new one.", paused: "Sign-in is paused for 24 hours after too many wrong tries. It unlocks by itself." }[out.error] || "Couldn't sign in. Try again.";
      $("#ins-code").select();
    }
  });

  /* ---------- range ---------- */
  let range = "7d", custom = null, trackingSince = null, timer = null;
  const ranges = $$("[data-range]");
  ranges.forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.range === "custom") return openCal(b);
    range = b.dataset.range; custom = null;
    ranges.forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    load();
  }));
  const query = () => (range === "custom" && custom ? `range=custom&from=${custom[0]}&to=${custom[1]}` : `range=${range}`);

  /* ---------- custom range calendar (past dates only, back to the first tracked day) ---------- */
  const cal = $("[data-cal]");
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
  const iso = (d) => d.toISOString().slice(0, 10);
  let view, pickA = null, pickB = null;
  const drawCal = () => {
    const y = view.getUTCFullYear(), m = view.getUTCMonth(), max = today(), min = trackingSince || max;
    const startDow = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    let cells = "";
    for (let i = 0; i < startDow; i++) cells += "<span></span>";
    for (let d = 1; d <= days; d++) {
      const v = iso(new Date(Date.UTC(y, m, d))), off = v > max || v < min;
      const a = pickA, b = pickB || pickA, lo = a && b && a < b ? a : b, hi = a && b && a < b ? b : a;
      const cls = a && (v === lo || v === hi) ? "is-end" : a && v > lo && v < hi ? "is-in" : "";
      cells += `<button type="button" data-day="${v}" class="${cls}" ${off ? "disabled" : ""} aria-label="${d} ${MONTHS[m]} ${y}">${d}</button>`;
    }
    const prevOff = `${y}-${String(m + 1).padStart(2, "0")}` <= min.slice(0, 7), nextOff = `${y}-${String(m + 1).padStart(2, "0")}` >= max.slice(0, 7);
    cal.innerHTML = `<div class="cal__head"><button type="button" class="cal__nav" data-nav="-1" aria-label="Previous month" ${prevOff ? "disabled" : ""}>‹</button><b>${MONTHS[m]} ${y}</b><button type="button" class="cal__nav" data-nav="1" aria-label="Next month" ${nextOff ? "disabled" : ""}>›</button></div>
      <div class="cal__dow"><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span></div><div class="cal__grid">${cells}</div>
      <div class="cal__foot"><span class="muted">${pickA && !pickB ? "Now pick the last day" : "Pick the first day"}</span></div>`;
  };
  const placeCal = (btn) => {
    const r = btn.getBoundingClientRect(), w = 280;
    cal.style.position = "fixed"; cal.style.top = r.bottom + 6 + "px";
    cal.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + "px";
  };
  function openCal(btn) {
    const t = today(); view = new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, 1)); pickA = pickB = null;
    drawCal(); cal.hidden = false; placeCal(btn); $("button:not(:disabled)[data-day]", cal)?.focus();
  }
  cal.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-nav]"), day = e.target.closest("[data-day]");
    if (nav && !nav.disabled) { view = new Date(Date.UTC(view.getUTCFullYear(), view.getUTCMonth() + Number(nav.dataset.nav), 1)); drawCal(); }
    else if (day && !day.disabled) {
      if (!pickA || pickB) { pickA = day.dataset.day; pickB = null; drawCal(); }
      else {
        pickB = day.dataset.day; custom = [pickA, pickB].sort(); range = "custom"; cal.hidden = true;
        ranges.forEach((x) => x.setAttribute("aria-selected", String(x.dataset.range === "custom")));
        load();
      }
    }
  });
  document.addEventListener("pointerdown", (e) => { if (!cal.hidden && !cal.contains(e.target) && !e.target.closest('[data-range="custom"]')) cal.hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !cal.hidden) { cal.hidden = true; $('[data-range="custom"]').focus(); } });
  addEventListener("resize", () => { cal.hidden = true; });

  /* ---------- charts ---------- */
  const bars = (rows, opts = {}) => {
    if (!rows.length) return `<p class="ins-empty">${opts.empty || "Nothing yet."}</p>`;
    const max = Math.max(...rows.map((r) => r.v), 1);
    return `<div class="bars">${rows.map((r, i) => `<div class="bar${i === 0 && !opts.flat ? " is-top" : ""}"><span class="bar__name">${r.label}</span><span class="bar__val">${r.text ?? n(r.v)}</span>
      <span class="bar__track"><i style="width:${Math.max(2, (r.v / max) * 100)}%"></i></span></div>`).join("")}</div>`;
  };

  const trendChart = (el, d) => {
    const { from, to, hourly } = d.range;
    const keys = [];
    if (hourly) for (let h = 0; h < 24; h++) keys.push(h);
    else for (let t = Date.parse(from + "T00:00:00Z"); t < Date.parse(to + "T00:00:00Z"); t += 864e5) keys.push(new Date(t).toISOString().slice(0, 10));
    const by = new Map(d.trend.map((r) => [hourly ? Number(r.k) : r.k, r]));
    const pts = keys.map((k) => ({ k, views: (by.get(k) || {}).views || 0, visitors: (by.get(k) || {}).visitors || 0 }));
    const W = 600, H = 190, max = Math.max(...pts.map((p) => p.views), 1), step = pts.length > 1 ? W / (pts.length - 1) : W;
    const X = (i) => (pts.length > 1 ? i * step : W / 2), Y = (v) => H - 6 - (v / max) * (H - 18);
    const line = (key) => pts.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(p[key]).toFixed(1)}`).join(" ");
    const area = `${line("views")} L${X(pts.length - 1).toFixed(1)} ${H} L${X(0).toFixed(1)} ${H} Z`;
    const label = (k) => (hourly ? `${String(k).padStart(2, "0")}:00` : new Date(k + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }));
    el.innerHTML = `<div class="trend">
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Views and visitors over time">
        ${[0.25, 0.5, 0.75].map((f) => `<line x1="0" x2="${W}" y1="${(H * f).toFixed(0)}" y2="${(H * f).toFixed(0)}" stroke="var(--line)" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"/>`).join("")}
        <path d="${area}" fill="var(--safelight)" opacity=".14"/>
        <path d="${line("views")}" fill="none" stroke="var(--safelight)" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
        <path d="${line("visitors")}" fill="none" stroke="var(--muted)" stroke-width="1.6" stroke-dasharray="4 3" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
        <line data-cursor x1="0" x2="0" y1="0" y2="${H}" stroke="var(--line-2)" vector-effect="non-scaling-stroke" opacity="0"/>
      </svg>
      <div class="trend__tip" hidden></div>
      <div class="trend__x"><span>${label(pts[0].k)}</span>${pts.length > 2 ? `<span>${label(pts[Math.floor(pts.length / 2)].k)}</span>` : ""}<span>${label(pts[pts.length - 1].k)}</span></div>
      <p class="muted" style="font-size:.72rem;margin-top:.3rem">Peak ${n(max)} views ${hourly ? "in an hour" : "in a day"}</p></div>`;
    const svg = $("svg", el), tip = $(".trend__tip", el), cur = $("[data-cursor]", el);
    const move = (e) => {
      const r = svg.getBoundingClientRect(), x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      const i = Math.max(0, Math.min(pts.length - 1, Math.round((x / r.width) * (pts.length - 1))));
      const p = pts[i];
      tip.hidden = false; tip.style.left = Math.max(60, Math.min(r.width - 60, (X(i) / W) * r.width)) + "px";
      tip.innerHTML = `<b>${label(p.k)}</b> · ${n(p.views)} views · ${n(p.visitors)} visitors`;
      cur.setAttribute("x1", X(i)); cur.setAttribute("x2", X(i)); cur.setAttribute("opacity", "1");
    };
    svg.addEventListener("pointermove", move); svg.addEventListener("touchstart", move, { passive: true });
    svg.addEventListener("pointerleave", () => { tip.hidden = true; cur.setAttribute("opacity", "0"); });
  };

  const donut = (items) => {
    const total = items.reduce((a, b) => a + b.v, 0) || 1;
    const shades = ["var(--safelight)", "var(--muted)", "var(--dim)", "var(--line-2)"];
    let a = -Math.PI / 2;
    const arcs = items.map((it, i) => {
      const f = it.v / total, a2 = a + f * Math.PI * 2, large = f > 0.5 ? 1 : 0;
      const p = (ang, r) => `${(55 + r * Math.cos(ang)).toFixed(2)} ${(55 + r * Math.sin(ang)).toFixed(2)}`;
      const d = f >= 0.999 ? `M55 7 A48 48 0 1 1 54.99 7 Z` : `M${p(a, 48)} A48 48 0 ${large} 1 ${p(a2, 48)} L${p(a2, 30)} A30 30 0 ${large} 0 ${p(a, 30)} Z`;
      a = a2;
      return `<path d="${d}" fill="${shades[i % shades.length]}"/>`;
    }).join("");
    return `<div class="donut"><svg viewBox="0 0 110 110" role="img" aria-label="Devices">${arcs}<circle cx="55" cy="55" r="29" fill="var(--card)"/></svg>
      <div class="legend">${items.map((it, i) => `<span><i style="background:${shades[i % shades.length]}"></i>${esc(it.label)} · ${pct(it.v, total)}%</span>`).join("")}</div></div>`;
  };

  /* ---------- render ---------- */
  const KPIS = [["views", "Views"], ["visitors", "Unique visitors"], ["sessions", "Sessions"], ["avgTime", "Avg time on site", dur], ["bounce", "Bounce rate", (v) => v + "%", true], ["inquiries", "Inquiries sent"]];
  function render(d) {
    trackingSince = d.tracking.since ? new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date(d.tracking.since)) : null;
    $("[data-since]").textContent = trackingSince ? `Tracking since ${dateFmt(trackingSince)} · ${many(d.tracking.totalViews, "page view")} in total. Earlier visits weren't recorded.` : "Tracking is on. No visits have been recorded yet.";
    const lastDay = new Date(Date.parse(d.range.to + "T00:00:00Z") - 864e5).toISOString().slice(0, 10);
    $("[data-range-label]").textContent = (d.range.from === lastDay ? dateFmt(d.range.from) : `${dateFmt(d.range.from)} – ${dateFmt(lastDay)}`) + (d.range.prev ? " · compared with the period before" : "");

    // KPI tiles
    $("[data-kpis]").innerHTML = KPIS.map(([k, label, f, lowerIsBetter]) => {
      const v = d.kpis[k], pv = d.previous ? d.previous[k] : null;
      let delta = "&nbsp;";
      if (pv != null) {
        if (pv === 0 && v === 0) delta = "No change";
        else if (pv === 0) delta = `<b>New</b> this period`;
        else { const ch = Math.round(((v - pv) / pv) * 100), good = lowerIsBetter ? ch < 0 : ch > 0; delta = `<span class="${good ? "is-good" : ""}"><b>${ch > 0 ? "▲" : ch < 0 ? "▼" : "•"} ${Math.abs(ch)}%</b> vs before</span>`; }
      }
      return `<div class="kpi"><p class="kpi__label">${label}</p><p class="kpi__value">${f ? f(v) : n(v)}</p><p class="kpi__delta">${delta}</p></div>`;
    }).join("");

    trendChart($("[data-trend]"), d);

    // sections: attention strip in page order + leaderboard
    const home = new Map(d.sections.home.map((s) => [s.name, s]));
    const base = (d.sections.home[0] && d.sections.home[0].base) || 0;
    const secRows = SECTIONS.map(([k, label]) => { const s = home.get(k) || { sessions: 0, secs: 0 }; return { k, label, reach: pct(s.sessions, base), dwell: s.sessions ? s.secs / s.sessions : 0 }; });
    $("[data-strip]").innerHTML = base ? `<div class="strip" aria-label="How far down the home page visitors get">${secRows.map((s) => `<span title="${esc(s.label)}: ${s.reach}% reached, ${dur(s.dwell)} on screen" style="opacity:${(0.12 + 0.88 * s.reach / 100).toFixed(2)}"><em>${esc(s.label.split(" ")[0])}</em></span>`).join("")}</div>` : "";
    const ranked = [...secRows].sort((a, b) => b.reach - a.reach || b.dwell - a.dwell);
    const parts = d.sections.project.map((s) => ({ label: PARTS[s.name] || s.name, v: pct(s.sessions, s.base), text: `${pct(s.sessions, s.base)}% · ${dur(s.sessions ? s.secs / s.sessions : 0)}` })).sort((a, b) => b.v - a.v);
    $("[data-sections]").innerHTML = base ? bars(ranked.map((s) => ({ label: esc(s.label), v: s.reach, text: `${s.reach}% · ${dur(s.dwell)}` })))
      + (parts.length ? `<p class="kpi__label" style="margin:1rem 0 .5rem">On project pages</p>` + bars(parts, { flat: true }) : "")
      : `<p class="ins-empty">No home page visits in this range.</p>`;

    // funnel
    const f = d.funnel, fl = f.landed || 0;
    $("[data-funnel]").innerHTML = fl ? `<div class="funnel">${[["Landed on the site", f.landed], ["Looked at the work", f.works], ["Opened a project", f.project], ["Showed contact intent", f.contact], ["Sent an inquiry", f.sent]].map(([l, v]) =>
      `<div class="funnel__row"><span>${l}</span><b>${n(v)} · ${pct(v, fl)}%</b><div class="funnel__bar"><i style="width:${Math.max(1, pct(v, fl))}%"></i></div></div>`).join("")}</div>
      <p class="muted" style="font-size:.72rem;margin-top:.6rem">Contact intent: reached Contact, opened Inquiry, Book a call, the email menu or WhatsApp.</p>` : `<p class="ins-empty">No sessions in this range.</p>`;

    // projects
    const clicks = new Map(d.clicks.map((c) => [c.name, c.n]));
    const pv = new Map(d.projects.views.map((r) => [r.slug, r])), demo = new Map(d.projects.demo.map((r) => [r.slug, r.n])), pt = new Map(d.projects.time.map((r) => [r.slug, r]));
    const prows = PROJECTS.map((p) => ({ p, views: (pv.get(p.slug) || {}).views || 0, cards: clicks.get("project:" + p.slug) || 0, demo: demo.get(p.slug) || 0, repo: clicks.get("repo:" + p.slug) || 0,
      time: pt.get(p.slug) && pt.get(p.slug).sessions ? pt.get(p.slug).secs / pt.get(p.slug).sessions : 0 }));
    prows.sort((a, b) => b.views + b.cards - (a.views + a.cards));
    $("[data-projects]").innerHTML = `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Project</th><th>Page views</th><th>Card clicks</th><th class="hide-s">Demo seen</th><th class="hide-s">Repo clicks</th><th>Avg time</th></tr></thead><tbody>
      ${prows.map((r) => `<tr><td><i class="dot" style="background:${esc(projectColour(r.p.slug))}"></i>${esc(r.p.name)}</td><td>${n(r.views)}</td><td>${n(r.cards)}</td><td class="hide-s">${n(r.demo)}</td><td class="hide-s">${n(r.repo)}</td><td>${r.time ? dur(r.time) : "–"}</td></tr>`).join("")}
      </tbody></table></div>`;

    // sources and campaigns
    const src = new Map();
    d.sources.forEach((s) => { const k = SOURCE(s.src); const o = src.get(k) || { v: 0 }; o.v += s.visitors; src.set(k, o); });
    $("[data-sources]").innerHTML = bars([...src.entries()].sort((a, b) => b[1].v - a[1].v).map(([k, o]) => ({ label: esc(k), v: o.v, text: many(o.v, "visitor") })), { empty: "No visits in this range." });
    $("[data-utm]").innerHTML = d.utm.length ? `<p class="kpi__label" style="margin:1rem 0 .4rem">Campaign links (utm)</p><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Source</th><th>Medium</th><th>Campaign</th><th>Views</th></tr></thead><tbody>
      ${d.utm.map((u) => `<tr><td>${esc(u.s)}</td><td>${esc(u.m || "–")}</td><td>${esc(u.c || "–")}</td><td>${n(u.views)}</td></tr>`).join("")}</tbody></table></div>`
      : `<p class="muted" style="font-size:.72rem;margin-top:.7rem">Tip: share links like <span class="mono">?utm_source=linkedin</span> to see which posts bring visitors.</p>`;

    // locations
    $("[data-geo]").innerHTML = bars(d.countries.map((c) => ({ label: `${flag(c.k)} ${esc(countryName(c.k))}`, v: c.n, text: `${n(c.n)}` })), { empty: "No locations yet." })
      + (d.cities.length ? `<p class="kpi__label" style="margin:1rem 0 .5rem">Cities</p>` + bars(d.cities.map((c) => ({ label: `${esc(c.k)}${c.country ? `, ${esc(c.country)}` : ""}`, v: c.n })), { flat: true }) : "");

    // devices
    const dv = d.tech.devices.map((x) => ({ label: x.k[0].toUpperCase() + x.k.slice(1), v: x.n }));
    $("[data-devices]").innerHTML = (dv.length ? donut(dv) : `<p class="ins-empty">No visits yet.</p>`)
      + `<div class="ins-grid" style="gap:0 1rem">${[["Operating system", d.tech.oses], ["Browser", d.tech.browsers]].map(([t, list]) => `<div><p class="kpi__label" style="margin:.2rem 0 .5rem">${t}</p>${bars(list.slice(0, 5).map((x) => ({ label: esc(x.k), v: x.n })), { flat: true })}</div>`).join("")}</div>`;

    // new vs returning
    const fr = d.visitors.fresh || 0, bk = d.visitors.back || 0;
    $("[data-visitors]").innerHTML = fr + bk ? `<div class="split"><i style="width:${pct(fr, fr + bk)}%;background:var(--safelight)"></i><i style="width:${pct(bk, fr + bk)}%;background:var(--muted)"></i></div>
      <div class="split-legend"><span>New · ${n(fr)} (${pct(fr, fr + bk)}%)</span><span>Returning · ${n(bk)} (${pct(bk, fr + bk)}%)</span></div>` : `<p class="ins-empty">No visitors yet.</p>`;

    // scroll depth
    const sb = (d.scroll[0] && d.scroll[0].base) || 0, sm = new Map(d.scroll.map((s) => [s.k, s.n]));
    $("[data-scroll]").innerHTML = sb ? bars([25, 50, 75, 100].map((k) => ({ label: `${k}% of the page`, v: pct(sm.get(k) || 0, sb), text: `${pct(sm.get(k) || 0, sb)}%` })), { flat: true }) : `<p class="ins-empty">No scroll data yet.</p>`;

    // heatmap
    const hm = new Map(d.heatmap.map((h) => [h.d + ":" + h.h, h.n])), hmax = Math.max(1, ...d.heatmap.map((h) => h.n));
    const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    let heat = `<b></b>${Array.from({ length: 24 }, (_, h) => `<b class="hh">${h}</b>`).join("")}`;
    DAYS.forEach((dn, i) => {
      heat += `<b>${dn}</b>` + Array.from({ length: 24 }, (_, h) => { const v = hm.get(i + 1 + ":" + h) || 0; return `<span title="${dn} ${String(h).padStart(2, "0")}:00 · ${v} views" style="${v ? `background:color-mix(in srgb, var(--safelight) ${Math.round(15 + 85 * v / hmax)}%, var(--card-2))` : ""}"></span>`; }).join("");
    });
    $("[data-heat]").innerHTML = `<div class="heat" role="img" aria-label="Views by day and hour">${heat}</div>`;

    // clicks
    const CLICK = (k) => {
      if (k === "email-menu") return "Opened the email menu";
      let m;
      if ((m = k.match(/^email:(.+)/))) return "Email · " + ({ gmail: "Gmail", outlook: "Outlook", app: "email app", copy: "copied address" }[m[1]] || m[1]);
      if ((m = k.match(/^social:(.+)/))) return "Social · " + ({ github: "GitHub", linkedin: "LinkedIn", whatsapp: "WhatsApp", x: "X", youtube: "YouTube", telegram: "Telegram", facebook: "Facebook", email: "Email", discord: "Discord" }[m[1]] || m[1]);
      if ((m = k.match(/^next:(.+)/))) return "Next project → " + projectName(m[1]);
      if ((m = k.match(/^read:(.+)/))) return "Read · " + postTitle(m[1]);
      return { certificate: "Opened the certificate", resume: "Downloaded the résumé", whatsapp: "WhatsApp", "inquiry-open": "Opened Inquiry", "call-open": "Opened Book a call", theme: "Switched light/dark", github: "GitHub profile" }[k] || null;
    };
    const cl = d.clicks.map((c) => ({ label: CLICK(c.name), v: c.n })).filter((c) => c.label);
    $("[data-clicks]").innerHTML = bars(cl.map((c) => ({ label: esc(c.label), v: c.v })), { empty: "No clicks in this range.", flat: true });

    // live + journeys
    const live = d.live || [];
    $("[data-live]").hidden = !live.length; $("[data-live-n]").textContent = live.length;
    const liveHtml = live.length ? `<p class="kpi__label" style="margin-bottom:.5rem">On the site now</p><div class="bars" style="margin-bottom:1rem">${live.map((l) => `<div class="bar"><span class="bar__name">${esc(PAGE(l.path))}</span><span class="bar__val">${esc([l.city, l.country].filter(Boolean).join(", ") || "–")} · ${esc(l.device || "")}</span></div>`).join("")}</div>` : "";
    $("[data-journeys]").innerHTML = liveHtml + (d.journeys.length ? `<div class="journeys">${d.journeys.map((j) => {
      const where = [j.city, j.country].filter(Boolean).join(", ") || "Unknown place";
      const dev = [j.device, j.os].filter(Boolean).join(" · ");
      const path = j.steps.map((s) => `${esc(PAGE(s.path))}${s.secs ? ` <span class="secs">${dur(s.secs)}</span>` : ""}`).join(`<span class="arrow">→</span>`) + (j.inquiry ? `<span class="arrow">→</span><span class="sent">Inquiry sent</span>` : "");
      return `<div class="journey"><p class="journey__who"><b>Visitor ${esc(j.visitor)}</b> · ${esc(where)} · ${esc(dev)}${j.from ? ` · from ${esc(SOURCE(j.from))}` : ""} · ${ago(j.last)}</p><p class="journey__path">${path || "–"}</p></div>`;
    }).join("")}</div>` : `<p class="ins-empty">No visits in this range.</p>`);

    // plain-language insight lines
    const notes = [];
    const k = d.kpis, p = d.previous;
    if (!k.views) notes.push("No visits in this range yet. Share the site link, and they'll show up here within seconds.");
    else {
      if (p && p.visitors) { const ch = Math.round(((k.visitors - p.visitors) / p.visitors) * 100); notes.push(`${many(k.visitors, "person", "people")} visited, ${ch === 0 ? "the same as" : (ch > 0 ? "up " : "down ") + Math.abs(ch) + "% on"} the period before.`); }
      else notes.push(`${many(k.visitors, "person", "people")} visited, viewing ${many(k.views, "page")}.`);
      const topSec = ranked[0];
      if (base && topSec && topSec.reach) {
        const longest = [...secRows].sort((a, b) => b.dwell - a.dwell)[0];
        notes.push(`Most seen section: ${topSec.label} (${topSec.reach}% of home visits).` + (longest && longest.dwell >= 1 ? ` Longest look: ${longest.label}, ${dur(longest.dwell)} on average.` : ""));
      }
      const topP = prows[0];
      if (topP && topP.views + topP.cards) notes.push(`Most interesting project: ${topP.p.name}, with ${many(topP.views, "page view")} and ${many(topP.cards, "card click")}.`);
      const topSrc = [...src.entries()].filter(([s]) => s !== "Direct / unknown").sort((a, b) => b[1].v - a[1].v)[0];
      if (topSrc) notes.push(`Top referrer: ${topSrc[0]} (${many(topSrc[1].v, "visitor")}).`);
      if (d.countries[0]) notes.push(`Most visitors are in ${countryName(d.countries[0].k)}${d.cities[0] ? `, led by ${d.cities[0].k}` : ""}.`);
      const peak = [...d.heatmap].sort((a, b) => b.n - a.n)[0];
      if (peak && d.heatmap.length > 3) notes.push(`Busiest time: ${["Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays", "Sundays"][peak.d - 1]} around ${String(peak.h).padStart(2, "0")}:00 Nigeria time.`);
      if (fl) notes.push(`${pct(f.contact, fl)}% of visits showed contact intent, and ${f.sent === 1 ? "1 inquiry was" : n(f.sent) + " inquiries were"} sent.`);
    }
    $("[data-notes]").innerHTML = `<div class="ins-card__head"><h2>In short</h2></div><ul>${notes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;

    $("[data-csv]").href = "/api/insights?" + query() + "&format=csv";
  }

  /* ---------- load ---------- */
  async function load() {
    show("dash");
    $("[data-loading]").hidden = false; $("[data-body]").style.opacity = ".45";
    const r = await fetch("/api/insights?" + query(), { headers: { Accept: "application/json" } }).catch(() => null);
    if (!r) { $("[data-loading]").textContent = "Couldn't reach the server. Retrying shortly…"; return; }
    if (r.status === 401) return show("signin");
    if (r.status === 503) return notice("Not connected yet", "The analytics database isn't connected. Once DATABASE_URL is set on Vercel and the schema is loaded, visits start showing here.");
    const d = await r.json().catch(() => null);
    if (!d || !d.ok) { $("[data-loading]").textContent = "Something went wrong loading the numbers. Try again in a moment."; return; }
    $("[data-loading]").hidden = true; $("[data-body]").style.opacity = "";
    render(d);
    clearTimeout(timer);
    timer = setTimeout(() => { if (!document.hidden && $("[data-view=dash]").hidden === false) load(); }, 60000);
  }

  // owner settings
  const opt = $("[data-optout]");
  function syncOptout() { try { opt.checked = localStorage.getItem("kn-optout") === "1"; } catch (e) { /* ignore */ } }
  syncOptout();
  opt.addEventListener("change", () => { try { if (opt.checked) localStorage.setItem("kn-optout", "1"); else localStorage.removeItem("kn-optout"); } catch (e) { /* ignore */ } });
  $("[data-signout]").addEventListener("click", async () => { await fetch("/api/auth?a=logout", { method: "POST" }).catch(() => null); clearTimeout(timer); show("signin"); $("[data-step=ask]").hidden = false; $("[data-step=code]").hidden = true; askStatus.textContent = "Signed out."; });

  // start: signed in already?
  (async () => {
    const r = await fetch("/api/auth?a=me").catch(() => null);
    if (!r) return notice("Offline", "Couldn't reach the server.");
    if (r.status === 503) return notice("Not connected yet", "The analytics database isn't connected. Once DATABASE_URL is set on Vercel and the schema is loaded, visits start showing here.");
    const out = await r.json().catch(() => ({}));
    if (out.ok) load(); else show("signin");
  })();
})();
