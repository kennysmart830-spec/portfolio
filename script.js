/* =========================================================
   SETTINGS — what shows in "The Work"
   ========================================================= */
const SETTINGS = {
  // Repos to never show (exact repo names).
  exclude: ["portfolio"],

  // Repo to always show first as the big card (exact name), or "" to use the most recently updated.
  featured: "",

  // Only show repos with this GitHub topic (e.g. "portfolio"), or "" to show every public repo.
  onlyTopic: "",

  // Most cards to show.
  max: 9,

  // A screenshot with this name in a repo's main folder becomes that project's card image.
  previewFile: "preview.png",

  // Work that isn't a public repo (private projects, client sites). Shown after the GitHub repos.
  // Example:
  // { name: "CashDey", description: "Find cash near you and pay by QR.", url: "https://cashdey.app",
  //   image: "images/cashdey.jpg", language: "TypeScript", tags: ["Fintech"] },
  extraProjects: [],

  // How long a visitor's browser reuses the GitHub data before asking again (minutes).
  cacheMinutes: 10,
};

(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Loader → hero intro ---------- */
  const reveal = () => root.classList.add("is-loaded");
  if (reduceMotion) reveal();
  else {
    const minTime = new Promise((r) => setTimeout(r, 1300));
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.race([Promise.all([minTime, fonts]), new Promise((r) => setTimeout(r, 2600))]).then(reveal);
  }

  /* ---------- Smooth scrolling (Lenis) ---------- */
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.25, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const scrollToHash = (hash) => {
    const target = hash === "#top" ? 0 : $(hash);
    if (target === null) return;
    if (lenis) lenis.scrollTo(target, { duration: 1.6 });
    else if (target === 0) window.scrollTo({ top: 0, behavior: "smooth" });
    else target.scrollIntoView({ behavior: "smooth" });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href").length < 2) return;
    e.preventDefault();
    setMenu(false);
    scrollToHash(a.getAttribute("href"));
  });

  /* ---------- Nav ---------- */
  const nav = $(".nav");
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    nav.classList.toggle("is-hidden", y > lastY && y > window.innerHeight * 0.8 && !menu.classList.contains("is-open"));
    lastY = y;
    updateStatement();
  };

  const toggle = $(".nav__toggle");
  const menu = $("#menu");
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("is-locked", open);
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  // highlight the section on screen
  const navLinks = $$(".nav__links a");
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${en.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main > section").forEach((s) => sectionObserver.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-visible");
      obs.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
  const observeReveals = (scope = document) => {
    $$(".reveal:not(.is-visible)", scope).forEach((el) => {
      const group = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
      el.style.transitionDelay = `${Math.min(group.indexOf(el), 6) * 90}ms`;
      revealObserver.observe(el);
    });
  };
  observeReveals();

  /* ---------- Statement: words light up while scrolling ---------- */
  const statement = $("[data-words]");
  const words = [];
  if (statement) {
    statement.innerHTML = statement.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
    words.push(...$$(".w", statement));
  }
  function updateStatement() {
    if (!statement || reduceMotion) return;
    const r = statement.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const lit = Math.round(progress * words.length);
    words.forEach((w, i) => w.classList.toggle("is-on", i < lit));
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Counting stats ---------- */
  const countObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      obs.unobserve(en.target);
      const end = Number(en.target.dataset.count);
      if (reduceMotion) { en.target.textContent = end; return; }
      const start = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - start) / 1800);
        en.target.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countObserver.observe(el));

  /* ---------- Pointer effects: magnetic buttons, tile glow ---------- */
  if (finePointer && !reduceMotion) {
    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });
    $$(".tile--intro").forEach((tile) => {
      tile.addEventListener("mousemove", (e) => {
        const r = tile.getBoundingClientRect();
        tile.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        tile.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      });
    });
  }

  /* ---------- Ambient canvas: drifting constellation ---------- */
  function field(canvas, { count = 70, link = 130, speed = 0.18 } = {}) {
    const ctx = canvas.getContext("2d");
    let w, h, dpr, pts = [], running = false, mouse = { x: -9999, y: -9999 };
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(count * Math.min(1, (w * h) / (1400 * 800)) + 20);
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * speed, vy: (Math.random() - 0.5) * speed,
        r: Math.random() * 1.3 + 0.3,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 160) { p.x += (dx / d) * 0.6; p.y += (dy / d) * 0.6; }
        if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20; if (p.y > h + 20) p.y = -20;
      }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < link) {
            ctx.strokeStyle = `rgba(255,255,255,${(1 - d / link) * 0.13})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        ctx.fillStyle = "rgba(255,255,255,.55)";
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running) requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener("resize", resize);
    canvas.parentElement.addEventListener("mousemove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    canvas.parentElement.addEventListener("mouseleave", () => { mouse = { x: -9999, y: -9999 }; });
    if (reduceMotion) { draw(); return; }
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !running) { running = true; draw(); }
      else if (!en.isIntersecting) running = false;
    }).observe(canvas);
  }
  const heroCanvas = $(".hero__canvas");
  if (heroCanvas) field(heroCanvas);
  const ctaCanvas = $(".cta__canvas");
  if (ctaCanvas) field(ctaCanvas, { count: 45, link: 120, speed: 0.12 });

  /* =========================================================
     THE WORK — live from GitHub
     ========================================================= */
  const grid = $("#work-grid");
  const sync = $(".sync");
  const syncText = $(".sync__text");
  const params = new URLSearchParams(location.search);
  const user = params.get("github") || document.body.dataset.githubUser;
  $("#github-link").href = `https://github.com/${user}`;

  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const prettyName = (n) => /[-_]/.test(n) ? n.split(/[-_]+/).map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(" ") : n;
  const ago = (date) => {
    const s = (Date.now() - new Date(date)) / 1000;
    const units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
    for (const [u, sec] of units) if (s >= sec) { const v = Math.floor(s / sec); return `${v} ${u}${v > 1 ? "s" : ""} ago`; }
    return "just now";
  };
  const hash = (str) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

  // generative artwork used when a project has no image
  const art = (name) => {
    const h = hash(name);
    const letter = esc((name.replace(/[^a-z0-9]/gi, "")[0] || "•").toUpperCase());
    return `<div class="card__art" style="--hue:${h % 360};--x:${55 + (h % 35)}%;--y:${10 + ((h >> 4) % 35)}%"><span>${letter}</span></div>`;
  };

  const cardHTML = (p, i) => {
    const wide = i % 5 === 0;
    const recent = Date.now() - new Date(p.updated || 0) < 7 * 86400000;
    const meta = [p.language, ...(p.tags || []).slice(0, 2), p.updated ? `Updated ${ago(p.updated)}` : ""].filter(Boolean);
    const media = p.image
      ? `<img src="${esc(p.image)}" alt="" loading="lazy" decoding="async" data-fallback="${esc(p.name)}">`
      : art(p.name);
    const mainUrl = p.url || p.code;
    return `
      <article class="card reveal${wide ? " card--wide" : ""}">
        <div class="card__media">${media}</div>
        ${mainUrl ? `<a class="card__cover" href="${esc(mainUrl)}" target="_blank" rel="noopener" aria-label="Open ${esc(p.title)}"></a>` : ""}
        <div class="card__top">
          <span class="badge${recent ? " badge--new" : ""}">${recent ? "Recently updated" : esc(p.kicker || "Project")}</span>
          ${p.stars ? `<span class="card__stars">★ ${p.stars}</span>` : ""}
        </div>
        <div class="card__body">
          <p class="card__meta">${meta.map((m) => `<span>${esc(m)}</span>`).join("")}</p>
          <h3>${esc(p.title)}</h3>
          ${p.description ? `<p class="card__desc">${esc(p.description)}</p>` : ""}
          <div class="card__links">
            ${p.url ? `<a class="text-link" href="${esc(p.url)}" target="_blank" rel="noopener">Live Site <span aria-hidden="true">↗</span></a>` : ""}
            ${p.code ? `<a class="text-link" href="${esc(p.code)}" target="_blank" rel="noopener">Code <span aria-hidden="true">↗</span></a>` : ""}
          </div>
        </div>
      </article>`;
  };

  const fromRepo = (r) => ({
    name: r.name,
    title: prettyName(r.name),
    description: r.description,
    language: r.language,
    tags: (r.topics || []).filter((t) => t !== SETTINGS.onlyTopic),
    updated: r.pushed_at,
    stars: r.stargazers_count,
    url: r.homepage || "",
    code: r.html_url,
    kicker: "Open Source",
    // Put a screenshot named preview.png (or preview.jpg, see previewFile) in the repo's main folder
    // and it becomes this card's image. Without one, the card gets generated artwork.
    image: `https://raw.githubusercontent.com/${r.full_name}/${r.default_branch}/${SETTINGS.previewFile}?v=${encodeURIComponent(r.pushed_at)}`,
  });

  const fromExtra = (p) => ({ ...p, title: p.title || p.name, kicker: p.kicker || "Selected Work", code: p.code || "" });

  async function fetchRepos() {
    const key = `gh-repos:${user}`;
    const cached = JSON.parse(localStorage.getItem(key) || "null");
    if (cached && Date.now() - cached.time < SETTINGS.cacheMinutes * 60000) return { repos: cached.repos, time: cached.time };
    try {
      const res = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
      const repos = await res.json();
      const time = Date.now();
      try { localStorage.setItem(key, JSON.stringify({ time, repos })); } catch {}
      return { repos, time };
    } catch (err) {
      if (cached) return { repos: cached.repos, time: cached.time, stale: true };
      throw err;
    }
  }

  function render(projects) {
    if (!projects.length) {
      grid.innerHTML = `
        <div class="empty reveal">
          <p class="eyebrow">In the studio</p>
          <h3>New work is <em>on the way.</em></h3>
          <p>Projects appear here automatically as they're published on GitHub. Check back soon — or say hello below.</p>
        </div>`;
    } else {
      grid.innerHTML = projects.map(cardHTML).join("");
      $$("img[data-fallback]", grid).forEach((img) => {
        img.addEventListener("error", () => { img.outerHTML = art(img.dataset.fallback); }, { once: true });
      });
    }
    observeReveals(grid);
  }

  async function loadWork() {
    const extras = SETTINGS.extraProjects.map(fromExtra);
    try {
      const { repos, time, stale } = await fetchRepos();
      let list = repos.filter((r) => !r.fork && !r.archived && !r.private && !SETTINGS.exclude.includes(r.name));
      if (SETTINGS.onlyTopic) list = list.filter((r) => (r.topics || []).includes(SETTINGS.onlyTopic));
      list.sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
      if (SETTINGS.featured) {
        const i = list.findIndex((r) => r.name === SETTINGS.featured);
        if (i > 0) list.unshift(list.splice(i, 1)[0]);
      }
      const projects = [...list.map(fromRepo), ...extras].slice(0, SETTINGS.max);
      render(projects);

      const latest = list[0]?.pushed_at;
      sync.classList.add(stale ? "is-error" : "is-live");
      syncText.textContent = stale
        ? `Showing saved copy · synced ${ago(time)}`
        : `Synced with GitHub${latest ? ` · last push ${ago(latest)}` : ""}`;
    } catch (err) {
      console.warn("Could not load GitHub projects:", err);
      render(extras);
      sync.classList.add("is-error");
      syncText.textContent = "GitHub is unreachable right now";
    }
  }
  loadWork();

  /* =========================================================
     Contact form
     ========================================================= */
  const form = $("#contact-form");
  const status = $(".form__status", form);
  const setStatus = (msg, type = "") => { status.textContent = msg; status.className = `form__status${type ? ` is-${type}` : ""}`; };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let ok = true;
    $$("input, textarea", form).forEach((f) => {
      const valid = f.value.trim() !== "" && f.checkValidity();
      f.closest(".field").classList.toggle("has-error", !valid);
      if (!valid) ok = false;
    });
    if (!ok) return setStatus("Please fill in every field with a valid email.", "error");

    const data = new FormData(form);
    if (form.getAttribute("action")) {
      setStatus("Sending…");
      try {
        const res = await fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error();
        form.reset();
        return setStatus("Thank you — your message is on its way.", "ok");
      } catch {
        return setStatus("Something went wrong. Please try again.", "error");
      }
    }
    const subject = encodeURIComponent(`New project enquiry from ${data.get("name")}`);
    const body = encodeURIComponent(`${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`);
    window.location.href = `mailto:${form.dataset.email}?subject=${subject}&body=${body}`;
    setStatus("Opening your email app…", "ok");
  });
})();
