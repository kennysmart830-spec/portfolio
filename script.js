/* =========================================================
   Keno · portfolio v3 behaviour
   Everything the pages show comes from assets/data.js (window.SITE).
   No scroll hijacking, no loader: the page scrolls natively.
   ========================================================= */
(() => {
  "use strict";

  const SITE = window.SITE || {};
  const P = SITE.person || {};
  const PROJECTS = SITE.projects || [];
  const WRITING = SITE.writing || [];
  const FLAGS = SITE.flags || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;

  /* ---------- icons (inline SVG, so they follow the text colour) ---------- */
  const s = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const f = (d) => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    sun: s('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    moon: s('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
    menu: s('<path d="M4 7h16M4 12h16M4 17h10"/>'),
    close: s('<path d="M6 6l12 12M18 6L6 18"/>'),
    pin: s('<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/>'),
    check: s('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="2.6"'),
    phone: s('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
    email: s('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
    lock: s('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    mobile: s('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>'),
    arrow: s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    chev: s('<path d="M7 10l5 5 5-5"/>'),
    calendar: s('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    read: s('<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>'),
    cert: s('<circle cx="12" cy="9" r="5"/><path d="M9 13.5L8 21l4-2 4 2-1-7.5"/>'),
    github: f('<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>'),
    whatsapp: f('<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/>'),
    x: f('<path d="M17.8 3h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.4L1.9 3h6.4l4.4 5.9zm-1.1 16.2h1.7L7.3 4.7H5.5z"/>'),
    youtube: f('<path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.8 3z"/>'),
    telegram: f('<path d="M21.9 4.3 18.6 20c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1L18 6.6c.4-.4-.1-.6-.6-.2L5.9 13.5 1 12c-1.1-.3-1.1-1 .2-1.5L20.5 3c.9-.3 1.7.2 1.4 1.3z"/>'),
    facebook: f('<path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z"/>'),
    discord: f('<path d="M20.3 4.4A19 19 0 0 0 15.6 3l-.6 1.2a17.6 17.6 0 0 0-5.9 0L8.4 3a19 19 0 0 0-4.7 1.4A19.5 19.5 0 0 0 .3 17.6a19 19 0 0 0 5.8 2.9l1.2-2a12.4 12.4 0 0 1-1.9-.9l.5-.4a13.6 13.6 0 0 0 12.2 0l.5.4-1.9.9 1.2 2a19 19 0 0 0 5.8-2.9 19.4 19.4 0 0 0-3.4-13.2zM8.5 15c-1.1 0-2.1-1-2.1-2.3s.9-2.3 2.1-2.3 2.1 1 2.1 2.3-.9 2.3-2.1 2.3zm7 0c-1.1 0-2.1-1-2.1-2.3s.9-2.3 2.1-2.3 2.1 1 2.1 2.3-.9 2.3-2.1 2.3z"/>'),
  };
  const icon = (name) => ICONS[name] || "";
  const fillIcons = (root = document) => $$("[data-icon]", root).forEach((el) => { if (!el.firstChild) el.innerHTML = icon(el.dataset.icon); });

  /* ---------- theme: system by default, the toggle remembers a choice ---------- */
  const root = document.documentElement;
  const sysDark = window.matchMedia("(prefers-color-scheme: dark)");
  const currentTheme = () => root.dataset.theme || (sysDark.matches ? "dark" : "light");
  const setThemeColor = () => { const m = $('meta[name="theme-color"]'); if (m) m.content = currentTheme() === "dark" ? "#0a0a0b" : "#f6f3ec"; };
  $$("[data-theme-toggle]").forEach((b) => b.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
    setThemeColor();
  }));
  sysDark.addEventListener?.("change", setThemeColor);
  setThemeColor();

  /* ---------- mobile menu ---------- */
  const menuBtn = $("[data-menu-toggle]");
  const menu = $("#menu");
  if (menuBtn && menu) {
    const close = () => { menu.classList.remove("is-open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.innerHTML = icon("menu"); };
    menuBtn.addEventListener("click", () => {
      const open = !menu.classList.contains("is-open");
      menu.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.innerHTML = icon(open ? "close" : "menu");
    });
    $$("a", menu).forEach((a) => a.addEventListener("click", close));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  /* ---------- simple text fields from data ---------- */
  $$("[data-p]").forEach((el) => { const v = P[el.dataset.p]; if (v) el.textContent = v; });
  $$("[data-mailto]").forEach((a) => { if (P.email) a.href = "mailto:" + P.email; });
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- live Nigeria clock ---------- */
  const tz = P.timezone || "Africa/Lagos";
  const clockFmt = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const shortFmt = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false });
  const tick = () => {
    const now = new Date();
    $$("[data-clock]").forEach((el) => (el.textContent = clockFmt.format(now) + " WAT"));
    $$("[data-clock-short]").forEach((el) => (el.textContent = shortFmt.format(now)));
  };
  tick();
  setInterval(tick, 1000);

  /* ---------- résumé links appear only if the file exists ---------- */
  const resumeLinks = $$("[data-resume]");
  if (resumeLinks.length && P.resume) {
    fetch(P.resume, { method: "HEAD" }).then((r) => {
      if (r.ok && (r.headers.get("content-type") || "").includes("pdf")) resumeLinks.forEach((a) => { a.href = P.resume; a.hidden = false; });
    }).catch(() => {});
  }

  /* ---------- helpers for projects ---------- */
  const projectUrl = (p) => "/work/" + p.slug;
  const accent = (p) => (p && p.brand && p.brand.accent) || (p && p.accent) || "var(--safelight)"; // each project's real brand colour
  const postUrl = (w) => "/writing/" + w.slug;
  const isPrivateRepo = (p) => p.repo && p.repoPublic === false;
  // the project's real brand colours (from data.js brand), used for the colour bar and swatches
  const brandColours = (p) => {
    const b = p.brand || {};
    return [b.accent, b.gold, b.clay, b.amber, b.pink, b.success, b.sage, b.forest, b.bg].filter((c) => c && c.startsWith("#")).slice(0, 5);
  };
  const brandBar = (p) => `<div class="brand-bar" style="background:${esc(accent(p))}"></div>`; // one thin line in the project's own colour
  const brandMark = (p, big) => p.brand && p.brand.logo
    ? `<img class="brand-logo" src="${esc(p.brand.logo)}" alt="" style="--bl-bg:${esc(p.brand.bg || "#fff")}" width="${big ? 52 : 28}" height="${big ? 52 : 28}" loading="lazy" />`
    : "";
  const labels = (p) => `
    <span class="chip chip--kind" style="--c:${esc(accent(p))}">${esc((p.kind || "").replace(" project", ""))}</span>
    <span class="chip">${esc(p.team === "Team project" ? "Team" : p.team || "Solo")}</span>
    ${p.mobileFirst ? `<span class="chip chip--mobile">${icon("mobile")}Mobile first</span>` : ""}`;
  const media = (p, cls = "") => {
    if (!p.clip || saveData) return `<img class="${cls}" src="${esc(p.poster)}" alt="" loading="lazy" decoding="async" />`;
    return `<img class="poster ${cls}" src="${esc(p.poster)}" alt="" loading="lazy" decoding="async" /><video class="${cls}" data-src="${esc(p.clip)}" poster="${esc(p.poster)}" muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true"></video>`;
  };

  /* clips play only while on screen (saves data and battery) */
  const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.addEventListener("playing", () => v.classList.add("is-playing"), { once: true }); }
        if (!reduceMotion) v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    });
  }, { rootMargin: "120px 0px" }) : null;
  const watchVideos = (rootEl) => $$("video[data-src]", rootEl).forEach((v) => {
    v.controls = false;
    if (io) io.observe(v); else { v.src = v.dataset.src; v.classList.add("is-playing"); v.play().catch(() => {}); }
  });

  /* ---------- Lately (hero) ---------- */
  const lately = $("[data-lately]");
  if (lately) {
    lately.innerHTML = PROJECTS.filter((p) => p.featured).slice(0, 2).map((p) => `
      <a class="mini" href="${projectUrl(p)}">
        <div class="mini__media">${media(p)}</div>
        <div><h3>${esc(p.name)}</h3><p>${esc(p.tagline)}</p></div>
      </a>`).join("");
    watchVideos(lately);
  }

  /* ---------- works grid ---------- */
  const workCard = (p) => `
    <article class="work" data-kind="${esc(p.kind)}" style="--c:${esc(accent(p))}">
      <div class="work__media">${media(p)}</div>
      <div class="work__body">
        ${brandBar(p)}
        <div class="work__top"><div class="work__name">${brandMark(p)}<h3${p.brand && !p.brand.logo ? ' style="font-family:Georgia,serif"' : ""}><a class="work__stretch" href="${projectUrl(p)}">${esc(p.name)}</a></h3></div><span class="work__year">${esc(p.year)}</span></div>
        <p>${esc(p.tagline)}</p>
        <div class="chips">${labels(p)}</div>
      </div>
    </article>`;
  $$("[data-works]").forEach((grid) => {
    grid.innerHTML = PROJECTS.map(workCard).join("");
    watchVideos(grid);
  });
  const wtabs = $$("[data-wfilter]");
  wtabs.forEach((b) => b.addEventListener("click", () => {
    wtabs.forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    const k = b.dataset.wfilter;
    $$("[data-works] .work").forEach((c) => (c.hidden = k !== "all" && c.dataset.kind !== k));
  }));

  /* ---------- How I work: a looping stick-figure story, synced to steps 01/02/03 ----------
     01 a client is stuck with a broken site, Keno arrives and they talk;
     02 Keno builds it piece by piece; 03 it works, they smile and shake hands.
     Graphite lines plus the one safelight red. Pauses off screen; a still frame for reduced motion. */
  const story = $("[data-story]");
  if (story) {
    story.innerHTML = `
      <svg viewBox="0 0 420 300" role="img" aria-label="A client stuck with a broken website, Keno listening, building it piece by piece, then both shaking hands">
        <line x1="10" y1="262" x2="410" y2="262" stroke="var(--line-2)" stroke-width="2"/>
        <!-- desk and monitor -->
        <g stroke="var(--muted)" stroke-width="2.5" fill="none" stroke-linecap="round">
          <line x1="30" y1="200" x2="190" y2="200"/><line x1="42" y1="200" x2="42" y2="262"/><line x1="178" y1="200" x2="178" y2="262"/>
          <line x1="110" y1="182" x2="110" y2="200"/><line x1="92" y1="200" x2="128" y2="200"/>
        </g>
        <rect x="52" y="104" width="116" height="78" rx="7" fill="var(--card)" stroke="var(--muted)" stroke-width="2.5"/>
        <g data-s="broken">
          <path d="M62 120l22 14-10 10 24 18" fill="none" stroke="var(--dim)" stroke-width="2" stroke-linecap="round"/>
          <g data-s="warn"><path d="M128 124l16 28h-32z" fill="none" stroke="var(--safelight)" stroke-width="2.5" stroke-linejoin="round"/><line x1="128" y1="134" x2="128" y2="142" stroke="var(--safelight)" stroke-width="2.5" stroke-linecap="round"/><circle cx="128" cy="147" r="1.6" fill="var(--safelight)"/></g>
        </g>
        <g data-s="slots">
          <rect x="60" y="112" width="48" height="14" rx="3" fill="var(--card-2)" stroke="var(--line-2)" stroke-dasharray="3 3"/>
          <rect x="112" y="112" width="48" height="30" rx="3" fill="var(--card-2)" stroke="var(--line-2)" stroke-dasharray="3 3"/>
          <rect x="60" y="130" width="48" height="12" rx="3" fill="var(--card-2)" stroke="var(--line-2)" stroke-dasharray="3 3"/>
          <rect x="60" y="148" width="100" height="24" rx="3" fill="var(--card-2)" stroke="var(--line-2)" stroke-dasharray="3 3"/>
        </g>
        <g data-s="blocks" fill="var(--muted)">
          <rect data-b="0" x="60" y="112" width="48" height="14" rx="3"/>
          <rect data-b="1" x="112" y="112" width="48" height="30" rx="3"/>
          <rect data-b="2" x="60" y="130" width="48" height="12" rx="3"/>
          <rect data-b="3" x="60" y="148" width="100" height="24" rx="3" fill="var(--safelight)"/>
        </g>
        <g data-s="ok"><circle cx="110" cy="160" r="9" fill="var(--safelight)"/><path d="M105 160l3.5 3.5 6.5-7" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>
        <!-- frustration scribble over the client's head -->
        <path data-s="scribble" d="M222 96q6-10 12 0t12 0 12 0" fill="none" stroke="var(--safelight)" stroke-width="2.5" stroke-linecap="round"/>
        <!-- speech bubbles -->
        <g data-s="say1"><rect x="196" y="78" width="44" height="30" rx="10" fill="var(--card)" stroke="var(--line-2)" stroke-width="1.5"/><path d="M212 108l-4 9 12-9" fill="var(--card)" stroke="var(--line-2)" stroke-width="1.5"/>
          <path d="M207 88h22M207 96h14" stroke="var(--muted)" stroke-width="2.5" stroke-linecap="round"/></g>
        <g data-s="say2"><rect x="300" y="76" width="44" height="32" rx="10" fill="var(--card)" stroke="var(--line-2)" stroke-width="1.5"/><path d="M326 108l6 9-14-9" fill="var(--card)" stroke="var(--line-2)" stroke-width="1.5"/>
          <circle cx="322" cy="89" r="6" fill="none" stroke="var(--safelight)" stroke-width="2"/><path d="M319 97h6M322 72v-4M310 80l-3-3M334 80l3-3" stroke="var(--safelight)" stroke-width="2" stroke-linecap="round"/></g>
        <g data-s="spark" stroke="var(--safelight)" stroke-width="2.5" stroke-linecap="round"><path d="M281 184v-11M270 190l-8-5M292 190l8-5"/></g>
        <!-- the two people -->
        <g data-fig="client"></g>
        <g data-fig="keno"></g>
        <!-- a block in flight, from Keno's hand to the screen -->
        <rect data-s="fly" width="16" height="10" rx="2" fill="var(--muted)"/>
      </svg>`;
    const NS = "http://www.w3.org/2000/svg";
    const q = (k) => story.querySelector(`[data-s="${k}"]`);
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const seg = (t, a, b) => clamp((t - a) / (b - a));
    const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
    const inout = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    const op = (el, v) => el && el.setAttribute("opacity", v.toFixed(3));

    // a stick figure: head, body, two arms (2 segments), two legs; Keno also wears a headset mic
    const makeFig = (g, mic) => {
      const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); g.appendChild(e); return e; };
      const st = { stroke: "var(--text)", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" };
      const f = {
        legL: mk("polyline", st), legR: mk("polyline", st), body: mk("line", st),
        head: mk("circle", { r: 13, fill: "var(--bg)", stroke: "var(--text)", "stroke-width": 3 }),
        armL: mk("polyline", st), armR: mk("polyline", st),
        eyeL: mk("circle", { r: 1.8, fill: "var(--text)" }), eyeR: mk("circle", { r: 1.8, fill: "var(--text)" }),
        mouth: mk("path", { ...st, "stroke-width": 2 }),
      };
      if (mic) { f.mic = mk("path", { ...st, "stroke-width": 2 }); f.micDot = mk("circle", { r: 2.4, fill: "var(--safelight)" }); }
      return f;
    };
    const P = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
    // pose: x, facing (1 right / -1 left), arm angles [upper, fore] in degrees from hanging down (+ = forward), step (walk phase), smile (-1..1), tilt
    const drawFig = (f, o) => {
      const { x, face } = o, ground = 262, hipY = 212, neckY = 168, headY = 150 + (o.bob || 0);
      // legs: a small stance when standing, a swing when walking
      const leg = (side, ph) => { const sw = o.step ? Math.sin(ph) * 11 * face : side * 7; return `${P(x, hipY)} ${P(x + sw * 0.5, hipY + 25)} ${P(x + sw, ground)}`; };
      f.legL.setAttribute("points", leg(-1, o.step || 0));
      f.legR.setAttribute("points", leg(1, (o.step || 0) + Math.PI));
      f.body.setAttribute("x1", x); f.body.setAttribute("y1", neckY); f.body.setAttribute("x2", x); f.body.setAttribute("y2", hipY);
      // arms: [upper, fore] angles from hanging down; the left arm swings out to screen-left, the right to screen-right
      const arm = (a1, a2, dir) => {
        const r1 = (a1 * Math.PI) / 180, r2 = ((a1 + a2) * Math.PI) / 180;
        const sx = x, sy = neckY + 6, ex = sx + Math.sin(r1) * 22 * dir, ey = sy + Math.cos(r1) * 22;
        return `${P(sx, sy)} ${P(ex, ey)} ${P(ex + Math.sin(r2) * 20 * dir, ey + Math.cos(r2) * 20)}`;
      };
      f.armL.setAttribute("points", arm(o.armL[0], o.armL[1], -1));
      f.armR.setAttribute("points", arm(o.armR[0], o.armR[1], 1));
      const hx = x + (o.tilt || 0);
      f.head.setAttribute("cx", hx); f.head.setAttribute("cy", headY);
      f.eyeL.setAttribute("cx", hx + face * 2); f.eyeL.setAttribute("cy", headY - 3);
      f.eyeR.setAttribute("cx", hx + face * 8); f.eyeR.setAttribute("cy", headY - 3);
      const s = o.smile || 0, mx = hx + face * 5;
      f.mouth.setAttribute("d", `M${mx - 5} ${headY + 5 - s * 1.5} Q${mx} ${headY + 5 + s * 4} ${mx + 5} ${headY + 5 - s * 1.5}`);
      if (f.mic) {
        f.mic.setAttribute("d", `M${hx - face * 12} ${headY - 2} Q${hx - face * 10} ${headY + 12} ${hx + face * 4} ${headY + 11}`);
        f.micDot.setAttribute("cx", hx + face * 5); f.micDot.setAttribute("cy", headY + 11);
      }
    };
    const client = makeFig(story.querySelector('[data-fig="client"]'));
    const keno = makeFig(story.querySelector('[data-fig="keno"]'), true);
    const steps = $$(".how__step");
    const DUR = 16;
    const slots = [[60, 112], [112, 112], [60, 130], [60, 148]];
    let lastStep = -1;

    const render = (t) => {
      // which step is on screen
      const step = t < 5.5 ? 0 : t < 10.5 ? 1 : 2;
      if (step !== lastStep) { steps.forEach((s, i) => s.classList.toggle("is-active", i === step)); lastStep = step; }
      const fadeAll = 1 - seg(t, 15.4, 16);
      story.querySelector("svg").style.opacity = Math.min(ease(seg(t, 0, 0.5)), fadeAll);

      // screen: broken -> slots -> blocks -> ok
      op(q("broken"), 1 - seg(t, 5.6, 6.1));
      op(q("warn"), t < 5.6 ? (Math.floor(t * 2.5) % 2 ? 0.35 : 1) : 0);
      op(q("slots"), seg(t, 5.8, 6.2) * (1 - seg(t, 10.2, 10.6)));
      const fly = q("fly");
      let flying = false;
      story.querySelectorAll("[data-b]").forEach((b, i) => {
        const t0 = 6.2 + i * 0.95, p = seg(t, t0, t0 + 0.7);
        op(b, p >= 1 && t < 15.4 ? 1 : 0);
        if (p > 0 && p < 1) {
          flying = true;
          const sx = 278, sy = 160, [ex, ey] = slots[i], e = inout(p);
          fly.setAttribute("x", sx + (ex + 10 - sx) * e);
          fly.setAttribute("y", sy + (ey + 2 - sy) * e - Math.sin(Math.PI * e) * 40);
          fly.setAttribute("fill", i === 3 ? "var(--safelight)" : "var(--muted)");
        }
      });
      op(fly, flying ? 1 : 0);
      op(q("ok"), ease(seg(t, 10.6, 11)));
      op(q("scribble"), t < 3.6 ? 1 : 1 - seg(t, 3.6, 4));
      q("scribble").setAttribute("transform", `translate(${Math.sin(t * 9) * 2} 0)`);
      op(q("say1"), seg(t, 3.7, 3.9) * (1 - seg(t, 4.6, 4.8)));
      op(q("say2"), seg(t, 4.7, 4.9) * (1 - seg(t, 5.6, 5.8)));
      op(q("spark"), seg(t, 12.7, 12.9) * (1 - seg(t, 14.2, 14.6)));

      // the client: frustrated at the desk, then turns to talk, watches, then walks over and shakes hands
      const cWalk = inout(seg(t, 11.2, 12.4));
      const cx = 222 + cWalk * 30;
      const frustrated = t < 3.6;
      const handshake = seg(t, 12.4, 12.8) * (1 - seg(t, 14.6, 15));
      const shake = Math.sin(t * 14) * 5 * handshake;
      drawFig(client, {
        x: cx, face: t < 3.6 || (t > 5.5 && t < 10.8) ? -1 : 1,
        armL: frustrated ? [125, 85] : [14, 6], armR: frustrated ? [125, 85] : handshake ? [52 + shake, -4] : [14, 6],
        step: cWalk > 0 && cWalk < 1 ? t * 9 : 0,
        smile: t < 10.6 ? -0.8 : ease(seg(t, 10.6, 11.2)) * 1.6 - 0.8,
        tilt: frustrated ? Math.sin(t * 6) * 2.5 : 0,
        bob: t > 6 && t < 10.5 ? Math.sin(t * 3) * 1 : 0,
      });

      // Keno: walks in, talks, builds (arm out toward the screen), walks over, shakes hands
      const kIn = inout(seg(t, 2.2, 3.6)), kWalk = inout(seg(t, 11.2, 12.4));
      const kx = 440 - kIn * 120 - kWalk * 12;
      const walking = (kIn > 0 && kIn < 1) || (kWalk > 0 && kWalk < 1);
      const building = t > 6 && t < 10.2;
      const toss = building ? Math.max(0, Math.sin(((t - 6.2) / 0.95) * Math.PI * 2)) * 25 : 0;
      drawFig(keno, {
        x: kx, face: -1,
        armL: building ? [62 + toss, 8] : handshake ? [52 - shake, -4] : t > 4.7 && t < 5.6 ? [40, 95] : [14, 6], armR: [14, 6],
        step: walking ? t * 9 : 0,
        smile: t > 10.6 ? 0.9 : 0.4,
      });
    };

    const reduce = reduceMotion;
    if (reduce) { render(13.4); }
    else {
      let running = false, start = performance.now(), pausedAt = 0;
      const loop = (now) => { if (!running) return; render(((now - start) / 1000) % DUR); requestAnimationFrame(loop); };
      const play = () => { if (running) return; running = true; start = performance.now() - pausedAt * 1000; requestAnimationFrame(loop); };
      const pause = () => { if (!running) return; running = false; pausedAt = ((performance.now() - start) / 1000) % DUR; };
      render(0.6);
      if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => (e.isIntersecting ? play() : pause()), { threshold: 0.15 }).observe(story);
      else play();
      window.renderStory = (t) => { pause(); render(t); }; // for checking frames
    }
  }

  /* ---------- experience / education rows ---------- */
  $$("[data-rows]").forEach((box) => {
    const items = SITE[box.dataset.rows] || [];
    box.innerHTML = items.map((it, i) => {
      const title = it.role || it.title;
      const sub = [it.org, it.type || it.place].filter(Boolean).join(" · ");
      const more = (it.summary || "") + (it.bullets && it.bullets.length ? "<ul>" + it.bullets.map((b) => `<li>${esc(b)}</li>`).join("") + "</ul>" : "");
      const head = `<span class="mark">${esc(it.mark)}</span>
        <span><span class="row__title">${esc(title)}</span><br><span class="row__sub">${esc(sub)}</span></span>
        <span class="row__dates">${esc(it.dates)}${more ? '<i class="plus" aria-hidden="true"></i>' : ""}</span>`;
      if (!more) return `<div class="row"><div class="row__head">${head}</div></div>`;
      return `<details class="row"${i === 0 && box.dataset.rows === "experience" ? " open" : ""}><summary>${head}</summary><div class="row__body">${it.bullets && it.bullets.length ? esc(it.summary) + "<ul>" + it.bullets.map((b) => `<li>${esc(b)}</li>`).join("") + "</ul>" : esc(it.summary)}</div></details>`;
    }).join("");
  });

  /* ---------- achievements ---------- */
  const awards = $("[data-awards]");
  if (awards) {
    awards.innerHTML = (SITE.achievements || []).map((a, i) => {
      const cap = a.capstone && PROJECTS.find((p) => p.slug === a.capstone);
      return `<article class="award">
        <div class="award__top"><span class="mark">${esc(a.mark)}</span>
          <div><h3>${esc(a.title)}</h3><p>${esc([a.org, a.date].filter(Boolean).join(" · "))}</p></div></div>
        <p>${esc(a.summary)}</p>
        ${cap ? `<p class="award__capstone">Capstone project: <a href="${projectUrl(cap)}">${esc(cap.name)}</a></p>` : ""}
        <div class="award__actions">
          ${a.certificate ? `<a class="btn btn--sm" href="${esc(a.certificate)}" target="_blank" rel="noopener">${icon("cert")}Certificate</a>` : ""}
          ${a.link ? `<a class="link" href="${esc(a.link)}" target="_blank" rel="noopener">${esc(a.linkLabel || "More")} ↗</a>` : ""}
        </div>
      </article>`;
    }).join("");
  }

  /* ---------- stack ---------- */
  const tagList = $("[data-tags]");
  if (tagList) {
    tagList.innerHTML = (SITE.stack || []).map((t) => `<li class="tag" data-group="${esc(t.group)}">${esc(t.name)}</li>`).join("");
    const tabs = $$("[data-filter]");
    tabs.forEach((b) => b.addEventListener("click", () => {
      tabs.forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      $$(".tag", tagList).forEach((t) => (t.hidden = b.dataset.filter !== "all" && t.dataset.group !== b.dataset.filter));
    }));
  }

  /* ---------- GitHub activity calendar (from /api/github, refreshed every few hours) ---------- */
  const gh = $("[data-gh]");
  if (gh && P.githubUser) {
    $("[data-gh-link]", gh).href = "https://github.com/" + P.githubUser;
    fetch("/api/github?user=" + encodeURIComponent(P.githubUser)).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((data) => {
      if (!data || !Array.isArray(data.days) || !data.days.length) return;
      const days = data.days;
      // pad the first week so rows line up with weekdays (Sunday first, like GitHub)
      const first = new Date(days[0].date + "T00:00:00Z").getUTCDay();
      const cells = Array(first).fill('<i style="visibility:hidden"></i>');
      days.forEach((d) => cells.push(`<i data-l="${d.level}" title="${d.count} contribution${d.count === 1 ? "" : "s"} on ${esc(d.date)}"></i>`));
      $("[data-gh-grid]", gh).innerHTML = cells.join("");
      $("[data-gh-grid]", gh).setAttribute("aria-label", `${data.total} contributions in the past year`);
      // month labels above the first week of each month
      const months = [];
      let last = -1;
      for (let w = 0; w * 7 < cells.length; w++) {
        const idx = Math.max(0, w * 7 - first);
        const d = days[idx]; if (!d) break;
        const m = new Date(d.date + "T00:00:00Z").getUTCMonth();
        months.push(m !== last && w > 0 ? `<span>${new Date(d.date + "T00:00:00Z").toLocaleString("en", { month: "short", timeZone: "UTC" })}</span>` : "<span></span>");
        last = m;
      }
      $("[data-gh-months]", gh).innerHTML = months.join("");
      $("[data-gh-total]", gh).innerHTML = `<b>${Number(data.total).toLocaleString()}</b> contributions in the past year`;
      gh.hidden = false;
      const sc = $("[data-gh-scroll]", gh);
      sc.scrollLeft = sc.scrollWidth; // show the most recent weeks first on small screens
    }).catch(() => { /* calendar stays hidden if GitHub can't be reached */ });
  }

  /* ---------- writing cards ---------- */
  const posts = $("[data-posts]");
  if (posts) {
    if (!WRITING.length) $("#writing")?.setAttribute("hidden", "");
    posts.innerHTML = WRITING.map((w) => {
      const p = PROJECTS.find((x) => x.slug === w.project);
      return `<a class="post" href="${postUrl(w)}" style="--c:${esc(accent(p))}">
        <span class="post__meta">${esc(p ? p.name : "Note")} · ${esc(w.minutes)} min read</span>
        <h3>${esc(w.title)}</h3>
        <p>${esc((w.body[0] || "").slice(0, 150))}…</p>
        <span class="link" style="justify-self:start">Read <span aria-hidden="true">→</span></span>
      </a>`;
    }).join("");
  }

  /* ---------- socials (empty links stay hidden) ---------- */
  const socials = $("[data-socials]");
  if (socials) {
    const order = [["github", "GitHub"], ["whatsapp", "WhatsApp"], ["email", "Email"], ["x", "X"], ["youtube", "YouTube"], ["telegram", "Telegram"], ["facebook", "Facebook"], ["discord", "Discord"]];
    socials.innerHTML = order.filter(([k]) => P.socials && P.socials[k]).map(([k, label]) => {
      const href = P.socials[k];
      const ext = !href.startsWith("mailto:");
      return `<li><a href="${esc(href)}" aria-label="${label}" title="${label}"${ext ? ' target="_blank" rel="noopener"' : ""}>${icon(k)}</a></li>`;
    }).join("");
  }

  /* ---------- project page (/work/<slug>) ---------- */
  if ($("[data-case]")) {
    const slug = (location.pathname.match(/\/work\/([^/?#]+)/) || [])[1] || new URLSearchParams(location.search).get("p");
    const i = Math.max(0, PROJECTS.findIndex((p) => p.slug === slug));
    const p = PROJECTS[i];
    if (p) {
      document.title = `${p.name} · Oghenekeno Amratefa (Keno)`;
      const c = (k) => $(`[data-c="${k}"]`);
      document.body.style.setProperty("--c", accent(p));
      c("chips").innerHTML = labels(p);
      c("name").innerHTML = `<span class="case-title">${brandMark(p, true)}<span${p.brand && !p.brand.logo ? ' style="font-family:Georgia,serif"' : ""}>${esc(p.name)}</span></span>`;
      const sw = brandColours(p);
      if (sw.length) c("tagline").insertAdjacentHTML("afterend", `<div class="swatches" title="${esc(p.name)} brand colours">${sw.map((x) => `<i style="background:${esc(x)}"></i>`).join("")}</div>`);
      c("tagline").textContent = p.tagline;
      c("meta").innerHTML = [["Status", p.status], ["Built", p.team], ["Year", p.year], ["Made for", p.mobileFirst ? "Phone first, then desktop" : "Desktop and phone"]]
        .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
      const post = WRITING.find((w) => w.project === p.slug);
      c("links").innerHTML = [
        p.repo ? `<a class="btn btn--ghost btn--sm" href="${esc(p.repo)}" target="_blank" rel="noopener">${icon("github")}GitHub repo</a>` : "",
        p.repo && isPrivateRepo(p) ? `<span class="chip private-note">${icon("lock").replace("<svg", '<svg style="width:12px;height:12px"')}Private repository</span>` : "",
        post ? `<a class="link" href="${postUrl(post)}">${icon("read").replace("<svg", '<svg style="width:15px;height:15px"')}Read the story</a>` : "",
      ].join("");
      c("demo").style.setProperty("--c", accent(p));
      c("demo").innerHTML = media(p);
      watchVideos(c("demo"));
      c("what").textContent = p.what;
      c("problem").textContent = p.problem;
      c("tools").innerHTML = (p.tools || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("");
      const shots = p.shots || [];
      if (shots.length) {
        const desk = shots.filter((x) => x.kind === "desktop");
        const phone = shots.filter((x) => x.kind === "mobile");
        c("shots").innerHTML = `
          ${desk.length ? `<div class="shots__desk">${desk.map((x) => `<figure class="shot"><div class="frame-desk"><div class="frame-desk__bar"><i></i><i></i><i></i></div><img src="${esc(x.src)}" alt="${esc(x.caption)}" loading="lazy" decoding="async" /></div><figcaption>${esc(x.caption)}</figcaption></figure>`).join("")}</div>` : ""}
          ${phone.length ? `<div class="shots__phones">${phone.map((x) => `<figure class="shot"><div class="frame-phone" style="--c:${esc(accent(p))}"><img src="${esc(x.src)}" alt="${esc(x.caption)}" loading="lazy" decoding="async" /></div><figcaption>${esc(x.caption)}</figcaption></figure>`).join("")}</div>` : ""}`;
        c("shots-wrap").hidden = false;
      }
      const next = PROJECTS[(i + 1) % PROJECTS.length];
      c("next").innerHTML = `<span class="eyebrow">Next project</span><a href="${projectUrl(next)}">${esc(next.name)} <span aria-hidden="true">→</span></a>`;
    }
  }

  /* ---------- writing page (/writing/<slug>) ---------- */
  if ($("[data-post]")) {
    const slug = (location.pathname.match(/\/writing\/([^/?#]+)/) || [])[1] || new URLSearchParams(location.search).get("w");
    const i = Math.max(0, WRITING.findIndex((w) => w.slug === slug));
    const w = WRITING[i];
    if (w) {
      const p = PROJECTS.find((x) => x.slug === w.project);
      document.title = `${w.title} · Keno`;
      const c = (k) => $(`[data-w="${k}"]`);
      c("meta").textContent = `${p ? p.name + " · " : ""}${w.minutes} min read`;
      c("title").textContent = w.title;
      c("body").innerHTML = w.body.map((para) => `<p>${esc(para)}</p>`).join("");
      c("links").innerHTML = p ? `<a class="btn btn--sm" href="${projectUrl(p)}">See ${esc(p.name)} <span aria-hidden="true">→</span></a>` : "";
      if (WRITING.length > 1) {
        const n = WRITING[(i + 1) % WRITING.length];
        c("next").innerHTML = `<span class="eyebrow">Next read</span><a href="${postUrl(n)}">${esc(n.title.split(":")[0])} <span aria-hidden="true">→</span></a>`;
      }
    }
  }

  /* ---------- Inquiry and Book a call dialogs ---------- */
  const openDialog = (id) => {
    const d = document.getElementById(id);
    if (!d) return;
    $("[data-form-view]", d).hidden = false;
    $("[data-thanks-view]", d).hidden = true;
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
    $("input[autofocus]", d)?.focus();
  };
  $$("[data-open]").forEach((b) => b.addEventListener("click", () => openDialog(b.dataset.open)));
  $$("dialog").forEach((d) => {
    $$("[data-close]", d).forEach((b) => b.addEventListener("click", () => d.close()));
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); // click outside closes
  });
  if (location.hash === "#inquiry" || location.hash === "#book-a-call") openDialog(location.hash === "#inquiry" ? "inquiry" : "call");

  /* ---------- site-styled form controls: currency select, amount with commas, date picker ---------- */
  // a popover positioned against its trigger (fixed, so a scrolling dialog never clips it)
  const placePop = (pop, anchor, minW) => {
    const r = anchor.getBoundingClientRect();
    pop.style.position = "fixed";
    pop.style.minWidth = Math.max(minW || 0, r.width) + "px";
    pop.style.left = Math.min(r.left, window.innerWidth - Math.max(minW || 0, r.width) - 8) + "px";
    const h = pop.offsetHeight, below = window.innerHeight - r.bottom;
    pop.style.top = (below < h + 12 && r.top > h + 12 ? r.top - h - 6 : r.bottom + 6) + "px";
  };
  // open popovers: close function -> reposition function (they follow their field when the page or dialog scrolls)
  const openPops = new Map();
  const closeAllPops = (except) => [...openPops.keys()].forEach((fn) => fn !== except && fn());
  const followPops = () => openPops.forEach((reposition) => reposition());
  window.addEventListener("resize", followPops);
  document.addEventListener("scroll", followPops, true);

  // currency select (a listbox styled like the site; arrow keys, Enter and Escape work)
  $$("[data-select]").forEach((box) => {
    const btn = $(".select__btn", box), list = $(".select__list", box), hidden = $("input[type=hidden]", box), label = $("[data-select-label]", box);
    const opts = $$("[role=option]", list);
    let active = Math.max(0, opts.findIndex((o) => o.getAttribute("aria-selected") === "true"));
    const mark = () => opts.forEach((o, i) => o.classList.toggle("is-active", i === active));
    const close = () => { if (list.hidden) return; list.hidden = true; btn.setAttribute("aria-expanded", "false"); openPops.delete(close); };
    const open = () => {
      closeAllPops(close);
      list.hidden = false; btn.setAttribute("aria-expanded", "true"); mark(); placePop(list, btn, 230); list.focus({ preventScroll: true }); openPops.set(close, () => placePop(list, btn, 230));
      opts[active].scrollIntoView({ block: "nearest" });
    };
    const choose = (i) => {
      active = i;
      opts.forEach((o, k) => o.setAttribute("aria-selected", String(k === i)));
      hidden.value = opts[i].dataset.value;
      box.dataset.symbol = opts[i].dataset.symbol;
      label.textContent = `${opts[i].dataset.symbol} ${opts[i].dataset.value}`;
      btn.setAttribute("aria-label", "Currency: " + opts[i].dataset.name);
      close(); btn.focus();
    };
    box.dataset.symbol = opts[active].dataset.symbol;
    btn.addEventListener("click", () => (list.hidden ? open() : close()));
    opts.forEach((o, i) => { o.addEventListener("click", () => choose(i)); o.addEventListener("mousemove", () => { active = i; mark(); }); });
    list.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { active = Math.min(opts.length - 1, active + 1); mark(); opts[active].scrollIntoView({ block: "nearest" }); e.preventDefault(); }
      else if (e.key === "ArrowUp") { active = Math.max(0, active - 1); mark(); opts[active].scrollIntoView({ block: "nearest" }); e.preventDefault(); }
      else if (e.key === "Enter" || e.key === " ") { choose(active); e.preventDefault(); }
      else if (e.key === "Escape" || e.key === "Tab") { close(); btn.focus(); e.preventDefault(); e.stopPropagation(); }
    });
    btn.addEventListener("keydown", (e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { open(); e.preventDefault(); } });
    document.addEventListener("pointerdown", (e) => { if (!box.contains(e.target)) close(); });
    box.closest("form")?.addEventListener("reset", () => setTimeout(() => choose(0)));
  });

  // amount: digits only, commas added as you type (2000000 -> 2,000,000), caret kept in place
  $$("[data-amount]").forEach((inp) => {
    inp.addEventListener("input", () => {
      const caret = inp.selectionStart || 0;
      const digitsBefore = inp.value.slice(0, caret).replace(/\D/g, "").length;
      const digits = inp.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 15);
      const out = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      inp.value = out;
      let pos = 0, seen = 0;
      while (pos < out.length && seen < digitsBefore) { if (/\d/.test(out[pos])) seen++; pos++; }
      inp.setSelectionRange(pos, pos);
    });
  });

  // date picker: only dates after today (Lagos time) can be chosen; fills "12 Jan 2027"
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const todayLagos = () => { const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date()).split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const iso = (d) => d.toISOString().slice(0, 10);
  $$("[data-datepick]").forEach((box) => {
    const field = $("input[name=timeline]", box), hidden = $("input[name=timelineDate]", box), cal = $(".cal", box);
    let view, focusDay;
    const minDay = () => new Date(todayLagos().getTime() + 864e5); // tomorrow
    const render = () => {
      const y = view.getUTCFullYear(), m = view.getUTCMonth();
      const first = new Date(Date.UTC(y, m, 1)), startDow = (first.getUTCDay() + 6) % 7; // Monday first
      const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      const min = minDay(), sel = hidden.value;
      const prevDisabled = Date.UTC(y, m, 1) <= Date.UTC(min.getUTCFullYear(), min.getUTCMonth(), 1);
      let cells = "";
      for (let i = 0; i < startDow; i++) cells += "<span></span>";
      for (let d = 1; d <= days; d++) {
        const date = new Date(Date.UTC(y, m, d)), v = iso(date), off = date < min;
        cells += `<button type="button" data-day="${v}" ${off ? 'disabled aria-disabled="true"' : ""} ${v === sel ? 'aria-pressed="true"' : ""} tabindex="${v === iso(focusDay) ? 0 : -1}" aria-label="${d} ${MONTHS_LONG[m]} ${y}${off ? ", not available" : ""}">${d}</button>`;
      }
      cal.innerHTML = `
        <div class="cal__head"><button type="button" class="cal__nav" data-nav="-1" aria-label="Previous month" ${prevDisabled ? "disabled" : ""}>‹</button>
          <b>${MONTHS_LONG[m]} ${y}</b><button type="button" class="cal__nav" data-nav="1" aria-label="Next month">›</button></div>
        <div class="cal__dow"><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span></div>
        <div class="cal__grid">${cells}</div>
        <div class="cal__foot"><span class="muted">From tomorrow on</span>${hidden.value ? '<button type="button" class="link" data-clear>Clear</button>' : ""}</div>`;
    };
    const close = () => { if (cal.hidden) return; cal.hidden = true; field.setAttribute("aria-expanded", "false"); openPops.delete(close); };
    const open = () => {
      closeAllPops(close);
      const min = minDay();
      focusDay = hidden.value ? new Date(hidden.value + "T00:00:00Z") : min;
      view = new Date(Date.UTC(focusDay.getUTCFullYear(), focusDay.getUTCMonth(), 1));
      render(); cal.hidden = false; field.setAttribute("aria-expanded", "true"); placePop(cal, field, 280); openPops.set(close, () => placePop(cal, field, 280));
      $("[tabindex='0']", cal)?.focus({ preventScroll: true });
    };
    const pick = (v) => {
      const d = new Date(v + "T00:00:00Z");
      hidden.value = v;
      field.value = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
      close(); field.focus();
    };
    field.addEventListener("click", () => (cal.hidden ? open() : close()));
    field.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") { open(); e.preventDefault(); } });
    cal.addEventListener("click", (e) => {
      const nav = e.target.closest("[data-nav]"), day = e.target.closest("[data-day]");
      if (nav && !nav.disabled) { view = new Date(Date.UTC(view.getUTCFullYear(), view.getUTCMonth() + Number(nav.dataset.nav), 1)); focusDay = view < minDay() ? minDay() : view; render(); placePop(cal, field, 280); }
      else if (day && !day.disabled) pick(day.dataset.day);
      else if (e.target.closest("[data-clear]")) { hidden.value = ""; field.value = ""; close(); field.focus(); }
    });
    cal.addEventListener("keydown", (e) => {
      const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (e.key in steps) {
        const next = new Date(focusDay.getTime() + steps[e.key] * 864e5);
        if (next >= minDay()) { focusDay = next; if (next.getUTCMonth() !== view.getUTCMonth() || next.getUTCFullYear() !== view.getUTCFullYear()) view = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth(), 1)); render(); $(`[data-day="${iso(focusDay)}"]`, cal)?.focus({ preventScroll: true }); }
        e.preventDefault();
      } else if (e.key === "Escape") { close(); field.focus(); e.preventDefault(); e.stopPropagation(); }
    });
    document.addEventListener("pointerdown", (e) => { if (!box.contains(e.target)) close(); });
    box.closest("form")?.addEventListener("reset", () => { hidden.value = ""; });
  });
  // Escape inside a dialog closes an open popover first, not the whole dialog
  $$("dialog").forEach((d) => d.addEventListener("cancel", (e) => { if (openPops.size) { e.preventDefault(); closeAllPops(); } }));

  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  $$("form[data-form]").forEach((form) => {
    const status = $(".form__status", form);
    const btn = $("button[type=submit]", form);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      if ("amount" in data) {
        const sym = form.querySelector("[data-select]")?.dataset.symbol || "";
        data.budget = data.amount ? sym + data.amount : "";
        delete data.amount; delete data.currency;
      }
      const type = form.dataset.form;
      const required = $$("[required]", form);
      const missing = required.find((el) => !String(data[el.name] || "").trim());
      status.classList.remove("is-error");
      if (missing) { status.textContent = "Please fill in every field marked above."; status.classList.add("is-error"); missing.focus(); return; }
      if (!emailOk(data.email)) { status.textContent = "That email doesn't look right."; status.classList.add("is-error"); $("[name=email]", form).focus(); return; }

      // Book a call: open WhatsApp straight away (inside the click, so phones allow it)
      if (type === "call" && P.phone) {
        const text = `Hi Keno, I'd like to book a call.\nName: ${data.name}\nEmail: ${data.email}\nAbout: ${data.topic}\nTimes that suit me: ${data.times}`;
        window.open(`https://wa.me/${P.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
      }

      btn.disabled = true;
      status.textContent = "Sending…";
      try {
        const r = await fetch("/api/inquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, ...data }) });
        const out = await r.json().catch(() => ({}));
        if (!r.ok || !out.ok) throw new Error(out.error || "send_failed");
        form.reset();
        status.textContent = "";
        const d = form.closest("dialog");
        $("[data-form-view]", d).hidden = true;
        $("[data-thanks-view]", d).hidden = false;
      } catch (err) {
        if (type === "call") {
          // WhatsApp already has the request; still show the thank-you
          const d = form.closest("dialog");
          $("[data-form-view]", d).hidden = true;
          $("[data-thanks-view]", d).hidden = false;
        } else {
          const body = `Name: ${data.name}\nEmail: ${data.email}\n\nWhat I need:\n${data.need}\n\nBudget: ${data.budget || "-"}\nTimeline: ${data.timeline || "-"}`;
          const mail = `mailto:${P.email}?subject=${encodeURIComponent("Inquiry from " + data.name)}&body=${encodeURIComponent(body)}`;
          status.innerHTML = `Couldn't send right now. <a class="link" href="${esc(mail)}">Email it to me instead</a>.`;
          status.classList.add("is-error");
        }
      } finally {
        btn.disabled = false;
      }
    });
  });

  fillIcons();

  /* ---------- Stack, the mascot (turn off with flags.mascot = false) ----------
     Three stacked blocks: front end (head, with a headset mic), back end, data.
     Every 40-120 s he peeks in from an edge, does one small developer action, then leaves.
     Never while someone is typing or a form is open; never with reduced motion; × hides him for good. */
  if (FLAGS.mascot && !reduceMotion) {
    let hidden = false;
    try { hidden = localStorage.getItem("stack-hidden") === "1"; } catch (e) { /* ignore */ }
    if (!hidden) {
      const ACTS = [
        { id: "cables", line: "Connecting two tools. That's automation." },
        { id: "bug", line: "Found a tiny bug. Fixed before you'd notice." },
        { id: "blueprint", line: "Big picture first, then the details." },
        { id: "block", line: "One more block, snapped in place." },
        { id: "mic", line: `Hi! Need something built? <a href="#inquiry" data-stack-inquiry>Tell Keno</a>.` },
      ];
      const EDGES = ["bl", "br", "l", "r"];
      const m = document.createElement("div");
      m.className = "stack";
      m.setAttribute("aria-live", "polite");
      m.innerHTML = `
        <div class="stack__bubble" hidden><span data-line></span></div>
        <button class="stack__close" type="button" aria-label="Hide the mascot">×</button>
        <svg class="stack__svg" viewBox="0 0 80 96" role="img" aria-label="Stack, the site's mascot">
          <ellipse cx="40" cy="92" rx="22" ry="3" fill="#000" opacity=".18"/>
          <!-- data block (feet) -->
          <g class="s-data"><rect x="20" y="66" width="40" height="22" rx="7" fill="#24242a" stroke="#0c0c0e" stroke-width="2.4"/>
            <ellipse cx="40" cy="73" rx="9" ry="2.6" fill="none" stroke="#d8d6d0" stroke-width="1.6" opacity=".6"/><path d="M31 73v6q9 4 18 0v-6" fill="none" stroke="#d8d6d0" stroke-width="1.6" opacity=".6"/></g>
          <!-- back end block (body + arms) -->
          <g class="s-body"><rect x="17" y="44" width="46" height="24" rx="7" fill="#303037" stroke="#0c0c0e" stroke-width="2.4"/>
            <path d="M28 52l-4 4 4 4M52 52l4 4-4 4" fill="none" stroke="#d8d6d0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>
          <rect class="s-arm s-arm-l" x="8" y="48" width="11" height="7" rx="3.5" fill="#303037" stroke="#0c0c0e" stroke-width="2"/>
          <rect class="s-arm s-arm-r" x="61" y="48" width="11" height="7" rx="3.5" fill="#303037" stroke="#0c0c0e" stroke-width="2"/>
          <!-- front end block (head) with dot eyes and headset mic -->
          <g class="s-head"><rect x="14" y="12" width="52" height="34" rx="9" fill="#3c3c44" stroke="#0c0c0e" stroke-width="2.4"/>
            <rect x="20" y="17" width="40" height="4" rx="2" fill="#fff" opacity=".12"/>
            <circle class="s-eye" cx="32" cy="31" r="3.2" fill="#f4f1ea"/><circle class="s-eye" cx="48" cy="31" r="3.2" fill="#f4f1ea"/>
            <path d="M35 38q5 3 10 0" fill="none" stroke="#f4f1ea" stroke-width="2" stroke-linecap="round"/>
            <path d="M14 24q-5 0-5 7v3" fill="none" stroke="#111" stroke-width="2.4"/><rect x="5" y="25" width="7" height="11" rx="3" fill="#111"/>
            <path class="s-mic" d="M8 36q0 7 16 6" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"/><circle class="s-mic s-light" cx="25" cy="42" r="2.8" fill="var(--safelight)" stroke="#0c0c0e" stroke-width="1.2"/></g>
          <!-- props, one per action -->
          <g class="p p-cables"><path d="M-14 60q10-14 22-8" fill="none" stroke="var(--safelight)" stroke-width="3" stroke-linecap="round"/><path d="M94 60q-10-14-22-8" fill="none" stroke="#8a8a93" stroke-width="3" stroke-linecap="round"/>
            <rect class="plug-l" x="2" y="48" width="9" height="7" rx="2" fill="#111"/><rect class="plug-r" x="69" y="48" width="9" height="7" rx="2" fill="#111"/>
            <path class="spark" d="M40 2l3 6 6-2-4 5 5 4-7-1-2 6-2-6-7 1 5-4-4-5 6 2z" fill="var(--safelight)" stroke="#0c0c0e" stroke-width="1"/></g>
          <g class="p p-bug"><g class="bug"><ellipse cx="86" cy="34" rx="4" ry="3" fill="#111"/><path d="M82 32l-3-2M82 36l-3 2M90 32l3-2M90 36l3 2" stroke="#111" stroke-width="1.2"/></g>
            <g class="glass"><circle cx="76" cy="28" r="7" fill="rgba(255,255,255,.35)" stroke="#111" stroke-width="2.2"/><path d="M71 33l-5 9" stroke="#111" stroke-width="3" stroke-linecap="round"/></g></g>
          <g class="p p-blueprint"><g class="roll"><rect x="-26" y="44" width="34" height="22" rx="2" fill="#3c3c44" stroke="#0c0c0e" stroke-width="1.8"/>
            <path d="M-22 50h26M-22 55h18M-22 60h22M-12 46v18" stroke="#d8d6d0" stroke-width="1" opacity=".7"/></g></g>
          <g class="p p-block"><g class="brick"><rect x="30" y="1" width="20" height="11" rx="3" fill="#55555e" stroke="#0c0c0e" stroke-width="2"/><circle cx="36" cy="1" r="2.2" fill="#55555e" stroke="#0c0c0e" stroke-width="1.4"/><circle cx="44" cy="1" r="2.2" fill="#55555e" stroke="#0c0c0e" stroke-width="1.4"/></g></g>
          <g class="p p-mic"><path class="wave1" d="M2 30q-4 6 0 12" fill="none" stroke="var(--safelight)" stroke-width="2" stroke-linecap="round"/><path class="wave2" d="M-4 26q-6 10 0 20" fill="none" stroke="var(--safelight)" stroke-width="2" stroke-linecap="round"/></g>
        </svg>`;
      document.body.appendChild(m);
      const bubble = m.querySelector(".stack__bubble");
      let timer, leaveT, count = 0;

      const busy = () => {
        const a = document.activeElement;
        return (a && (a.matches("input, textarea, select") || a.isContentEditable)) || !!document.querySelector("dialog[open]") || document.hidden;
      };
      const schedule = (min = 40, max = 120) => { clearTimeout(timer); timer = setTimeout(appear, (min + Math.random() * (max - min)) * 1000); };
      const leave = () => { m.classList.remove("is-in"); bubble.hidden = true; setTimeout(() => (m.className = "stack"), 600); schedule(); };
      function appear() {
        if (busy()) return schedule(10, 25); // try again a little later
        const act = ACTS[count % ACTS.length];
        // side peeks only on wide screens; on phones he stays in the bottom corners, clear of the text
        const edges = window.innerWidth < 760 ? ["bl", "br"] : EDGES;
        const edge = count === 0 ? "bl" : edges[Math.floor(Math.random() * edges.length)];
        count++;
        m.className = `stack stack--${edge} act-${act.id}`;
        // a speech bubble only now and then (first visit, then about one in three)
        const talk = count === 1 || Math.random() < 0.34;
        bubble.hidden = !talk;
        if (talk) {
          bubble.querySelector("[data-line]").innerHTML = act.line;
          bubble.querySelector("[data-stack-inquiry]")?.addEventListener("click", (e) => { e.preventDefault(); openDialog("inquiry"); leave(); });
        }
        requestAnimationFrame(() => requestAnimationFrame(() => m.classList.add("is-in")));
        clearTimeout(leaveT);
        leaveT = setTimeout(leave, talk ? 6500 : 4200);
      }
      m.querySelector(".stack__close").addEventListener("click", () => {
        clearTimeout(timer); clearTimeout(leaveT);
        m.classList.remove("is-in");
        try { localStorage.setItem("stack-hidden", "1"); } catch (e) { /* ignore */ }
        setTimeout(() => m.remove(), 600);
      });
      // hide at once if someone starts typing while he's out
      document.addEventListener("focusin", (e) => { if (e.target.matches("input, textarea, select") && m.classList.contains("is-in")) { clearTimeout(leaveT); leave(); } });
      schedule(12, 20); // first visit soon after the page settles
      // for checking the actions: showStack(0..4) in the browser console
      window.showStack = (i = 0) => { count = i; clearTimeout(timer); appear(); };
    }
  }
})();
