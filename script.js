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
    ext: s('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    copy: s('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    chev: s('<path d="M7 10l5 5 5-5"/>'),
    calendar: s('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    read: s('<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>'),
    cert: s('<circle cx="12" cy="9" r="5"/><path d="M9 13.5L8 21l4-2 4 2-1-7.5"/>'),
    github: f('<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>'),
    whatsapp: f('<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/>'),
    linkedin: f('<path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/>'),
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

  /* ---------- How I work: a short illustrated story, synced to steps 01/02/03 ----------
     01 the owner shows the problem on the shop screen, Keno offers a fix;
     02 Keno builds it in phases on his laptop; 03 the owner's screen works, both smile and shake hands.
     Soft-shaded characters in graphite and warm neutrals; the safelight red only for highlights.
     Pauses off screen; a single still frame for reduced motion. */
  const story = $("[data-story]");
  if (story) {
    // one character, facing right, feet at (0,0). kind: "owner" (shirt, tie, jacket) or "dev" (hoodie)
    const person = (id, kind) => {
      const owner = kind === "owner";
      const skin = owner ? "url(#skinA)" : "url(#skinB)";
      const top = owner ? "url(#suit)" : "url(#hoodie)";
      const sleeve = owner ? "url(#suitArm)" : "url(#hoodieArm)";
      const arm = (cls, shade) => `
        <g class="${cls}" data-arm>
          <rect x="-6" y="0" width="12" height="44" rx="6" fill="${sleeve}" ${shade ? 'opacity=".82"' : ""}/>
          ${owner ? '<rect x="-5.5" y="38" width="11" height="5" rx="2" fill="#ece6db"/>' : '<rect x="-6" y="38" width="12" height="5" rx="2.5" fill="#2e2e34"/>'}
          <ellipse cx="0" cy="48" rx="6" ry="6.5" fill="${skin}"/>
        </g>`;
      return `
      <g id="${id}" data-person="${kind}">
        <ellipse cx="0" cy="2" rx="30" ry="5.5" fill="#000" opacity=".22"/>
        <g data-legs>
          <rect data-leg="back" x="-11" y="-64" width="11" height="62" rx="5" fill="${owner ? "#2c2b30" : "#303036"}"/>
          <rect data-leg="front" x="1" y="-64" width="11" height="62" rx="5" fill="${owner ? "#35343a" : "#3a3a41"}"/>
          <rect x="-13" y="-6" width="17" height="7" rx="3.5" fill="#121214"/><rect x="0" y="-6" width="18" height="7" rx="3.5" fill="#18181b"/>
        </g>
        <g transform="translate(-2 -110)">${arm("arm-back", true)}</g>
        ${owner ? "" : '<path d="M-16 -124 q16 -14 32 0 v10 h-32z" fill="#34343b"/>'}
        <path d="M-19 -112 q0 -10 10 -10 h18 q10 0 10 10 v52 q0 4 -4 4 h-30 q-4 0 -4 -4z" fill="${top}"/>
        ${owner
          ? `<path d="M-6 -122 l6 22 l6 -22z" fill="#ece6db"/><path d="M-1.6 -118 h3.2 l1.8 20 l-3.4 5 l-3.4 -5z" fill="#5b4a3a"/>
             <path d="M-9 -122 l9 26 l-12 -6z" fill="#3e3b37"/><path d="M9 -122 l-9 26 l12 -6z" fill="#46433e"/>
             <circle cx="0" cy="-80" r="1.4" fill="#2a2825"/><circle cx="0" cy="-70" r="1.4" fill="#2a2825"/>`
          : `<path d="M-3 -120 v14 M3 -120 v16" stroke="#d8d2c6" stroke-width="1.6" stroke-linecap="round"/>
             <rect x="-12" y="-84" width="24" height="14" rx="5" fill="#3a3a41"/>`}
        <rect x="-4.5" y="-130" width="9" height="10" rx="3" fill="${skin}"/>
        <g data-head transform="translate(1 -146)">
          <circle r="17" fill="${skin}"/>
          <ellipse cx="-11" cy="2" rx="3.5" ry="5" fill="${skin}"/>
          ${owner
            ? '<path d="M-17 -2 q-1 -17 17 -17 q15 0 17 13 q-7 -6 -18 -5 q-10 1 -13 9z" fill="#1b1714"/>'
            : '<path d="M-17 -1 q-2 -18 17 -18 q16 0 18 14 q-6 -3 -10 -2 q-12 -4 -22 4z" fill="#1b1714"/><path d="M-6 -15 q4 -2 8 0 M3 -16 q4 -1 7 1" stroke="#2c2622" stroke-width="1.4" fill="none"/>'}
          <ellipse cx="8.5" cy="-1" rx="1.9" ry="2.4" fill="#1a1512"/>
          <path data-brow d="M5.5 -7 q3 -1.5 6.5 0" stroke="#1a1512" stroke-width="1.6" fill="none" stroke-linecap="round"/>
          <path d="M15.5 2 q2.5 2 0 4" stroke="rgba(0,0,0,.25)" stroke-width="1.4" fill="none" stroke-linecap="round"/>
          <path data-mouth d="M6 9 q4 2 8 0" stroke="#3a2418" stroke-width="1.8" fill="none" stroke-linecap="round"/>
          <ellipse cx="-4" cy="-7" rx="6" ry="4" fill="#fff" opacity=".07"/>
        </g>
        <g transform="translate(-1 -110)">${arm("arm-front", false)}</g>
      </g>`;
    };

    story.innerHTML = `
      <svg viewBox="0 0 480 320" role="img" aria-label="A business owner shows Keno a problem on the shop screen, Keno builds a fix in phases on his laptop, the owner's screen works and they shake hands">
        <defs>
          <linearGradient id="skinA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a6644"/><stop offset="1" stop-color="#7a4f33"/></linearGradient>
          <linearGradient id="skinB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7d5137"/><stop offset="1" stop-color="#5f3c28"/></linearGradient>
          <linearGradient id="suit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5e5a54"/><stop offset="1" stop-color="#403d39"/></linearGradient>
          <linearGradient id="suitArm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#57534d"/><stop offset="1" stop-color="#46433e"/></linearGradient>
          <linearGradient id="hoodie" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#55555e"/><stop offset="1" stop-color="#3a3a42"/></linearGradient>
          <linearGradient id="hoodieArm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4e4e57"/><stop offset="1" stop-color="#3d3d45"/></linearGradient>
          <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8a68c"/><stop offset="1" stop-color="#9c8b73"/></linearGradient>
          <linearGradient id="woodFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8c7b64"/><stop offset="1" stop-color="#6f604d"/></linearGradient>
          <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4a52"/><stop offset="1" stop-color="#2a2a30"/></linearGradient>
          <radialGradient id="stageGlow" cx="50%" cy="85%" r="60%"><stop offset="0" stop-color="var(--safelight)" stop-opacity=".10"/><stop offset="1" stop-color="var(--safelight)" stop-opacity="0"/></radialGradient>
          <radialGradient id="pulse" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="var(--safelight)" stop-opacity=".45"/><stop offset="1" stop-color="var(--safelight)" stop-opacity="0"/></radialGradient>
        </defs>
        <!-- stage -->
        <rect x="4" y="8" width="472" height="304" rx="22" fill="var(--card)" stroke="var(--line)"/>
        <rect x="4" y="8" width="472" height="304" rx="22" fill="url(#stageGlow)"/>
        <path d="M4 262 H476" stroke="var(--line-2)" stroke-width="1.5"/>

        <!-- the owner's shop counter and screen -->
        <ellipse data-s="pulse" cx="98" cy="140" rx="70" ry="52" fill="url(#pulse)" opacity="0"/>
        <path d="M30 200 L44 188 H176 L162 200Z" fill="url(#wood)"/>
        <path d="M162 200 L176 188 V246 L162 258Z" fill="#6a5c4a"/>
        <rect x="30" y="200" width="132" height="58" fill="url(#woodFront)"/>
        <path d="M44 214 h104 M44 230 h104" stroke="#5f523f" stroke-width="1.2" opacity=".6"/>
        <rect x="90" y="172" width="14" height="18" fill="#2a2a30"/><path d="M78 190 h38 l-4 -4 h-30z" fill="#2a2a30"/>
        <rect x="54" y="108" width="86" height="66" rx="6" fill="url(#metal)"/>
        <path d="M140 110 l6 -4 v62 l-6 6z" fill="#1d1d22"/>
        <rect x="59" y="113" width="76" height="56" rx="3" fill="#141418"/>
        <g data-s="bad">
          <rect x="64" y="118" width="30" height="5" rx="2" fill="#3a3a42"/>
          <polyline points="66,160 78,146 88,152 100,140 112,156 126,162" fill="none" stroke="#6f6f78" stroke-width="2" stroke-linejoin="round"/>
          <rect x="64" y="128" width="20" height="4" rx="2" fill="#2e2e35"/>
          <g data-s="warn"><path d="M118 118 l10 17 h-20z" fill="none" stroke="var(--safelight)" stroke-width="2" stroke-linejoin="round"/><path d="M118 124 v5" stroke="var(--safelight)" stroke-width="2" stroke-linecap="round"/><circle cx="118" cy="132" r="1.2" fill="var(--safelight)"/></g>
        </g>
        <g data-s="good" opacity="0">
          <rect x="64" y="118" width="30" height="5" rx="2" fill="#d8d2c6"/>
          <rect x="64" y="128" width="20" height="10" rx="2" fill="#2e2e35"/><rect x="88" y="128" width="20" height="10" rx="2" fill="#2e2e35"/>
          <polyline points="66,162 80,156 92,150 104,146 116,138 128,128" fill="none" stroke="#e8e2d6" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="128" cy="128" r="3" fill="var(--safelight)"/>
          <circle cx="124" cy="146" r="7" fill="var(--safelight)"/><path d="M120.5 146 l2.6 2.6 4.6 -5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </g>

        <!-- Keno's desk and laptop -->
        <path d="M340 214 L354 202 H466 L452 214Z" fill="url(#wood)"/>
        <path d="M452 214 L466 202 V256 L452 268Z" fill="#6a5c4a"/>
        <rect x="340" y="214" width="112" height="10" fill="url(#woodFront)"/>
        <rect x="346" y="224" width="8" height="38" fill="#5f523f"/><rect x="440" y="224" width="8" height="38" fill="#5f523f"/>
        <path d="M362 210 L372 200 H440 L430 210Z" fill="#8e8e96"/>
        <path d="M372 200 L380 146 H446 L440 200Z" fill="#3c3c43"/>
        <path d="M376 197 L383 150 H442 L436 197Z" fill="#141418"/>
        <g data-s="laptop">
          <g data-phase="1"><path d="M387 156 h12 M387 162 h9" stroke="#55555e" stroke-width="2" stroke-dasharray="3 2"/><rect x="386" y="168" width="22" height="20" rx="2" fill="none" stroke="#55555e" stroke-dasharray="3 2"/><rect x="412" y="168" width="22" height="20" rx="2" fill="none" stroke="#55555e" stroke-dasharray="3 2"/></g>
          <g data-phase="2"><rect x="386" y="168" width="22" height="20" rx="2" fill="#4a4a52"/><rect x="412" y="168" width="22" height="20" rx="2" fill="#4a4a52"/><rect x="386" y="154" width="13" height="5" rx="2" fill="#d8d2c6"/></g>
          <g data-phase="3"><polyline points="414,184 420,180 426,176 432,171" fill="none" stroke="#e8e2d6" stroke-width="1.8" stroke-linecap="round"/><circle cx="397" cy="178" r="5" fill="var(--safelight)"/><path d="M394.6 178 l1.8 1.8 3.2 -3.4" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></g>
          <rect x="382" y="192" width="54" height="2.5" rx="1.2" fill="#2a2a30"/><rect data-s="progress" x="382" y="192" width="0" height="2.5" rx="1.2" fill="var(--safelight)"/>
          <text data-s="phaseLabel" x="434" y="159" text-anchor="end" font-family="Geist Mono, monospace" font-size="5.6" fill="#8a8a92"></text>
        </g>

        <!-- speech bubbles -->
        <g data-s="say1" opacity="0">
          <rect x="150" y="52" width="66" height="42" rx="12" fill="var(--bg)" stroke="var(--line-2)"/><path d="M178 94 l-6 10 l14 -10z" fill="var(--bg)" stroke="var(--line-2)"/>
          <polyline points="162,82 172,70 180,76 190,64 202,80" fill="none" stroke="var(--muted)" stroke-width="2" stroke-linejoin="round"/>
          <path d="M204 60 v8" stroke="var(--safelight)" stroke-width="2.5" stroke-linecap="round"/><circle cx="204" cy="73" r="1.5" fill="var(--safelight)"/>
        </g>
        <g data-s="say2" opacity="0">
          <rect x="262" y="48" width="78" height="44" rx="12" fill="var(--bg)" stroke="var(--line-2)"/><path d="M300 92 l8 10 l-2 -10z" fill="var(--bg)" stroke="var(--line-2)"/>
          <circle cx="278" cy="70" r="6" fill="none" stroke="var(--muted)" stroke-width="1.8"/><text x="278" y="72.5" text-anchor="middle" font-family="Geist Mono, monospace" font-size="7" fill="var(--muted)">1</text>
          <path d="M285 70 h6" stroke="var(--line-2)" stroke-width="1.8"/>
          <circle cx="299" cy="70" r="6" fill="none" stroke="var(--muted)" stroke-width="1.8"/><text x="299" y="72.5" text-anchor="middle" font-family="Geist Mono, monospace" font-size="7" fill="var(--muted)">2</text>
          <path d="M306 70 h6" stroke="var(--line-2)" stroke-width="1.8"/>
          <circle cx="320" cy="70" r="6.5" fill="var(--safelight)"/><path d="M317 70 l2 2 3.6 -4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
        </g>

        <g data-s="owner">${person("owner", "owner")}</g>
        <g data-s="dev">${person("dev", "dev")}</g>
        <g data-s="shine" opacity="0" stroke="var(--safelight)" stroke-width="2" stroke-linecap="round"><path d="M280 150 v-10 M268 156 l-7 -5 M292 156 l7 -5"/></g>
      </svg>`;

    const q = (k) => story.querySelector(`[data-s="${k}"]`);
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const seg = (t, a, b) => clamp((t - a) / (b - a));
    const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
    const inout = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    const op = (el, v) => el && el.setAttribute("opacity", clamp(v).toFixed(3));
    const parts = (root) => ({
      root, armF: root.querySelector(".arm-front"), armB: root.querySelector(".arm-back"),
      legF: root.querySelector('[data-leg="front"]'), legB: root.querySelector('[data-leg="back"]'),
      head: root.querySelector("[data-head]"), mouth: root.querySelector("[data-mouth]"), brow: root.querySelector("[data-brow]"),
    });
    const owner = parts(q("owner")), dev = parts(q("dev"));
    // mouth from -1 (worried) to 1 (big smile); brows lift with the smile
    const face = (p, m) => {
      p.mouth.setAttribute("d", `M6 ${9 - m * 0.6} q4 ${m * 3.4} 8 0`);
      p.brow.setAttribute("d", `M5.5 ${-7 - m * 0.8} q3 ${-1.5 - m * 0.4} 6.5 ${m < 0 ? 1.4 : 0}`);
    };
    const pose = (p, { x, flip, armF = 8, armB = -6, walk = 0, nod = 0 }) => {
      p.root.setAttribute("transform", `translate(${x.toFixed(1)} 262) scale(${flip ? -1 : 1} 1)`);
      p.armF.setAttribute("transform", `rotate(${armF.toFixed(1)})`);
      p.armB.setAttribute("transform", `rotate(${armB.toFixed(1)})`);
      const sw = Math.sin(walk) * 7;
      p.legF.setAttribute("transform", `rotate(${sw.toFixed(1)} 6 -64)`);
      p.legB.setAttribute("transform", `rotate(${(-sw).toFixed(1)} -5 -64)`);
      p.head.setAttribute("transform", `translate(1 ${(-146 + nod).toFixed(1)})`);
    };
    const steps = $$(".how__step");
    const DUR = 16;
    let lastStep = -1;

    const render = (t) => {
      const step = t < 5.5 ? 0 : t < 10.5 ? 1 : 2;
      if (step !== lastStep) { steps.forEach((s, i) => s.classList.toggle("is-active", i === step)); lastStep = step; }
      story.querySelector("svg").style.opacity = Math.min(ease(seg(t, 0, 0.5)), 1 - seg(t, 15.4, 16));

      // the shop screen: broken, then working after the reveal
      op(q("warn"), t < 10.6 ? (Math.floor(t * 2) % 2 ? 0.35 : 1) : 0);
      op(q("bad"), 1 - seg(t, 10.6, 11.1));
      op(q("good"), seg(t, 10.8, 11.3));
      op(q("pulse"), Math.sin(Math.PI * seg(t, 10.7, 12)) * 0.9);

      // Keno's laptop: three phases with a progress bar
      const ph = t < 5.8 ? 0 : t < 7.3 ? 1 : t < 8.8 ? 2 : 3;
      story.querySelectorAll("[data-phase]").forEach((g) => op(g, t > 5.6 && t < 15.4 ? (Number(g.dataset.phase) <= ph ? 1 : 0) : 0));
      q("progress").setAttribute("width", (54 * clamp((t - 5.8) / 4.4)).toFixed(1));
      q("phaseLabel").textContent = ph && t < 15.4 ? `PHASE ${ph}/3` : "";

      // bubbles: the owner shows the problem, Keno offers a plan
      op(q("say1"), seg(t, 1.0, 1.3) * (1 - seg(t, 3.0, 3.3)));
      op(q("say2"), seg(t, 3.3, 3.6) * (1 - seg(t, 5.3, 5.6)));
      op(q("shine"), seg(t, 13.1, 13.3) * (1 - seg(t, 14.6, 15)));

      // the owner: points back at the screen, listens, then walks over to shake hands
      const oWalk = inout(seg(t, 11.9, 12.9));
      const shake = Math.sin(t * 13) * 5 * seg(t, 13, 13.3) * (1 - seg(t, 14.7, 15));
      const shaking = t > 12.9 && t < 15;
      pose(owner, {
        x: 206 + oWalk * 26, flip: false,
        armB: t > 0.6 && t < 3.2 ? 118 + Math.sin(t * 3) * 4 : -6, // points back at the broken screen
        armF: shaking ? -76 + shake : t > 3.4 && t < 5.4 ? 14 : 8,
        walk: oWalk > 0 && oWalk < 1 ? t * 10 : 0,
        nod: t > 3.5 && t < 5.3 ? Math.sin(t * 6) * 1.2 : 0,
      });
      face(owner, t < 10.8 ? -0.8 : -0.8 + ease(seg(t, 10.8, 11.5)) * 1.8);

      // Keno: listens and offers the plan, turns to type in phases, turns back, walks over, shakes hands
      const typing = t > 5.7 && t < 10.3;
      const dWalk = inout(seg(t, 11.9, 12.9));
      pose(dev, {
        x: 316 + dWalk * 12, flip: !typing,
        armF: shaking ? -76 - shake : typing ? -72 + Math.sin(t * 16) * 5 : t > 3.4 && t < 5.4 ? -62 + Math.sin(t * 4) * 4 : 8,
        armB: typing ? -64 + Math.sin(t * 16 + 2) * 5 : -6,
        walk: dWalk > 0 && dWalk < 1 ? t * 10 : 0,
        nod: typing ? Math.sin(t * 4) * 0.8 : 0,
      });
      face(dev, t > 10.8 ? 1 : 0.35);
    };

    if (reduceMotion) render(13.6);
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
    const since = P.githubSince || "";
    fetch("/api/github?user=" + encodeURIComponent(P.githubUser) + (since ? "&since=" + encodeURIComponent(since) : "")).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((data) => {
      if (!data || !Array.isArray(data.days) || !data.days.length) return;
      // Grid: activity from P.githubSince (e.g. October 2026), growing until it covers a full year,
      // then the latest 12 months, rolling forward as GitHub's data grows.
      // Count: always every contribution since P.githubSince (the server adds up each year), and the
      // heading always says "since October 2026", even years later.
      const days = since ? data.days.filter((d) => d.date >= since) : data.days;
      if (!days.length) return;
      const growing = !!since && days.length < data.days.length;
      const sinceLabel = since ? "since " + new Date(since + "T00:00:00Z").toLocaleString("en", { month: "long", year: "numeric", timeZone: "UTC" }) : "in the past year";
      // If the server couldn't read every year, fall back to the grid's sum only while the grid still
      // covers every day since the start; otherwise show no number rather than a wrong one.
      let total = null;
      if (!since) total = data.total;
      else if (Number.isFinite(data.sinceTotal)) total = data.sinceTotal;
      else if (growing) total = days.reduce((a, d) => a + (d.count || 0), 0);
      const lbl = $("[data-gh-label]", gh);
      if (lbl) lbl.textContent = "GitHub activity · " + (since ? sinceLabel : "past year");
      // pad the first week so rows line up with weekdays (Sunday first, like GitHub)
      const first = new Date(days[0].date + "T00:00:00Z").getUTCDay();
      const cells = Array(first).fill('<i style="visibility:hidden"></i>');
      days.forEach((d) => cells.push(`<i data-l="${d.level}" title="${d.count} contribution${d.count === 1 ? "" : "s"} on ${esc(d.date)}"></i>`));
      $("[data-gh-grid]", gh).innerHTML = cells.join("");
      $("[data-gh-grid]", gh).setAttribute("aria-label", total == null ? `GitHub contributions ${sinceLabel}` : `${total} contribution${total === 1 ? "" : "s"} ${sinceLabel}`);
      // month labels above the first week of each month
      const months = [];
      let last = -1;
      for (let w = 0; w * 7 < cells.length; w++) {
        const idx = Math.max(0, w * 7 - first);
        const d = days[idx]; if (!d) break;
        const m = new Date(d.date + "T00:00:00Z").getUTCMonth();
        months.push(m !== last && (w > 0 || growing) ? `<span>${new Date(d.date + "T00:00:00Z").toLocaleString("en", { month: "short", timeZone: "UTC" })}</span>` : "<span></span>");
        last = m;
      }
      $("[data-gh-months]", gh).innerHTML = months.join("");
      const totalEl = $("[data-gh-total]", gh);
      if (total == null) totalEl.hidden = true;
      else totalEl.innerHTML = `<b>${Number(total).toLocaleString()}</b> contribution${total === 1 ? "" : "s"} ${sinceLabel}`;
      gh.hidden = false;
      const sc = $("[data-gh-scroll]", gh);
      // size the squares to fill the card: bigger when fewer weeks are shown (e.g. since October),
      // smaller on phones so the whole range fits; below 8px it scrolls instead, newest weeks first
      const weeks = Math.ceil(cells.length / 7);
      const fit = () => {
        const size = Math.floor(sc.clientWidth / weeks) - 3; // month labels take cell + 3px per week, so they fit too
        gh.style.setProperty("--gh-cell", Math.max(8, Math.min(22, size)) + "px");
        sc.scrollLeft = sc.scrollWidth;
      };
      fit();
      window.addEventListener("resize", fit);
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
    const order = [["github", "GitHub"], ["linkedin", "LinkedIn"], ["whatsapp", "WhatsApp"], ["email", "Email"], ["x", "X"], ["youtube", "YouTube"], ["telegram", "Telegram"], ["facebook", "Facebook"], ["discord", "Discord"]];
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

  /* ---------- "Email me": a small menu instead of a bare mailto ----------
     (a mailto does nothing on computers with no mail app set up) */
  if (P.email) {
    const addr = P.email, enc = encodeURIComponent(addr);
    const phoneLike = () => window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 760;
    const OPTIONS = {
      gmail: { label: "Gmail", sub: "Opens in a new tab", href: `https://mail.google.com/mail/?view=cm&fs=1&to=${enc}`, ext: true, icon: "ext" },
      outlook: { label: "Outlook", sub: "Opens in a new tab", href: `https://outlook.live.com/mail/0/deeplink/compose?to=${enc}`, ext: true, icon: "ext" },
      app: { label: "Your email app", sub: "Mail, Outlook app and others", href: `mailto:${addr}`, icon: "email" },
      copy: { label: "Copy address", sub: addr, icon: "copy" },
    };
    const menu = document.createElement("div");
    menu.className = "pop mail-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Email Keno");
    menu.hidden = true;
    document.body.appendChild(menu);
    let trigger = null;
    const items = () => $$("[role=menuitem]", menu);
    const close = (refocus) => {
      if (menu.hidden) return;
      menu.hidden = true; openPops.delete(close);
      if (trigger) trigger.setAttribute("aria-expanded", "false");
      if (refocus === true && trigger) trigger.focus();
    };
    // copy with the clipboard API, or a hidden text box as a fallback for older browsers
    const copy = async (btn) => {
      let ok = false;
      try { await navigator.clipboard.writeText(addr); ok = true; } catch (e) {
        const ta = document.createElement("textarea");
        ta.value = addr; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
        document.body.removeChild(ta);
      }
      $(".mail-menu__label", btn).textContent = ok ? "Copied ✓" : "Copy didn't work";
      $(".mail-menu__sub", btn).textContent = ok ? addr : "Select it: " + addr;
      btn.classList.toggle("is-done", ok);
      setTimeout(() => close(true), ok ? 1100 : 2600);
    };
    const open = (btn) => {
      closeAllPops(close);
      trigger = btn;
      const order = phoneLike() ? ["app", "gmail", "outlook", "copy"] : ["gmail", "outlook", "app", "copy"];
      menu.innerHTML = order.map((k) => {
        const o = OPTIONS[k];
        const inner = `<span class="mail-menu__icon">${icon(o.icon)}</span><span><span class="mail-menu__label">${esc(o.label)}</span><span class="mail-menu__sub">${esc(o.sub)}</span></span>`;
        return o.href
          ? `<a role="menuitem" tabindex="-1" href="${esc(o.href)}"${o.ext ? ' target="_blank" rel="noopener"' : ""} data-k="${k}">${inner}</a>`
          : `<button role="menuitem" tabindex="-1" type="button" data-k="${k}">${inner}</button>`;
      }).join("");
      menu.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      placePop(menu, btn, 250);
      openPops.set(close, () => placePop(menu, btn, 250));
      items()[0].focus({ preventScroll: true });
    };
    menu.addEventListener("click", (e) => {
      const it = e.target.closest("[role=menuitem]");
      if (!it) return;
      if (it.dataset.k === "copy") { e.preventDefault(); copy(it); }
      else setTimeout(() => close(), 0); // let the link open, then tidy up
    });
    menu.addEventListener("keydown", (e) => {
      const list = items(), i = list.indexOf(document.activeElement);
      if (e.key === "ArrowDown") { list[(i + 1) % list.length].focus(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { list[(i - 1 + list.length) % list.length].focus(); e.preventDefault(); }
      else if (e.key === "Home") { list[0].focus(); e.preventDefault(); }
      else if (e.key === "End") { list[list.length - 1].focus(); e.preventDefault(); }
      else if (e.key === "Escape" || e.key === "Tab") { close(true); e.preventDefault(); }
    });
    document.addEventListener("pointerdown", (e) => { if (!menu.hidden && !menu.contains(e.target) && !(trigger && trigger.contains(e.target))) close(); });
    // every "Email me" button and the email icon under Contact
    $$('[data-mailto], [data-socials] a[href^="mailto:"]').forEach((a) => {
      a.setAttribute("aria-haspopup", "menu");
      a.setAttribute("aria-expanded", "false");
      a.addEventListener("click", (e) => { e.preventDefault(); if (menu.hidden || trigger !== a) open(a); else close(true); });
    });
  }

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
