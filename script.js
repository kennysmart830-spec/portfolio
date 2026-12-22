/* =========================================================
   Keno's portfolio — one script for every page.
   Content lives in /assets/data.js. Page type: <body data-page="home|works|case">.
   ========================================================= */
(() => {
  const S = window.SITE || { person: {}, projects: [], experience: [], achievements: [], education: [], stack: [], writing: [] };
  const root = document.documentElement;
  const page = document.body.dataset.page;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const label = (p) => p.name;
  const liveOf = (p) => p.live || "";
  const caseUrl = (p) => `/work/${p.slug}`;
  const catName = { featured: "Featured", client: "Client work", more: "More builds" };

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Loader → page intro ---------- */
  const reveal = () => root.classList.add("is-loaded");
  if (reduceMotion) reveal();
  else {
    const min = new Promise((r) => setTimeout(r, page === "home" ? 1100 : 500));
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.race([Promise.all([min, fonts]), new Promise((r) => setTimeout(r, 2400))]).then(reveal);
  }

  /* ---------- Smooth scrolling ---------- */
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const scrollToHash = (hash) => {
    const target = hash === "#top" ? 0 : $(hash);
    if (target === null) return false;
    if (lenis) lenis.scrollTo(target, { duration: 1.5, offset: target === 0 ? 0 : -70 });
    else if (target === 0) window.scrollTo({ top: 0, behavior: "smooth" });
    else target.scrollIntoView({ behavior: "smooth" });
    return true;
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !url.hash || url.pathname !== location.pathname) return;
    if (scrollToHash(url.hash)) { e.preventDefault(); setMenu(false); history.replaceState(null, "", url.hash); }
  });
  if (location.hash) setTimeout(() => scrollToHash(location.hash), 600);

  /* ---------- Nav + menu ---------- */
  const nav = $(".nav");
  const toggle = $(".nav__toggle");
  const menu = $("#menu");
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("is-locked", open);
    if (lenis) open ? lenis.stop() : lenis.start();
  }
  toggle?.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
  $$("#menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  if (page === "works" || page === "case") $$(".nav__links a").forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "/works"));
  if (page === "home") {
    const navLinks = $$(".nav__links a");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `/#${en.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section[id]").forEach((s) => io.observe(s));
  }

  /* ---------- Résumé: buttons appear once /resume.pdf exists ---------- */
  if (S.person.resume) {
    fetch(S.person.resume, { method: "HEAD" }).then((r) => {
      const type = r.headers.get("content-type") || "";
      if (r.ok && type.includes("pdf")) $$("[data-resume]").forEach((a) => { a.hidden = false; a.href = S.person.resume; a.setAttribute("download", ""); });
    }).catch(() => {});
  }

  /* ---------- Socials ---------- */
  const ICONS = {
    github: ["GitHub", '<path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0C17.6 4.4 18.6 4.7 18.6 4.7c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5Z"/>'],
    x: ["X", '<path d="M17.8 2h3.4l-7.4 8.5L22.5 22h-6.8l-5.3-7-6.1 7H.9l7.9-9L.5 2h7l4.8 6.4L17.8 2Zm-1.2 18h1.9L6.6 3.9H4.6L16.6 20Z"/>'],
    youtube: ["YouTube", '<path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z"/>'],
    discord: ["Discord", '<path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.5 0L8.6 3a19.7 19.7 0 0 0-4.9 1.5C.6 9.1-.3 13.7.1 18.2a19.9 19.9 0 0 0 6 3l1.3-2.1a12.9 12.9 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2.1a19.8 19.8 0 0 0 6-3c.5-5.2-.9-9.8-3.6-13.8ZM8 15.5c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.7 8 10.7s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Z"/>'],
    whatsapp: ["WhatsApp", '<path d="M12 .5A11.4 11.4 0 0 0 2.2 17.7L.6 23.5l6-1.6A11.4 11.4 0 1 0 12 .5Zm0 20.8a9.4 9.4 0 0 1-4.8-1.3l-.3-.2-3.6.9.9-3.5-.2-.4A9.4 9.4 0 1 1 12 21.3Zm5.2-7c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1l-.9 1.2c-.2.2-.3.2-.6.1a7.7 7.7 0 0 1-3.8-3.3c-.3-.5.3-.5.8-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.5 13.5 0 0 0 5.2 4.6c1.9.8 2.7.9 3.6.7.6-.1 1.7-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3Z"/>'],
    email: ["Email", '<path d="M2 4h20a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm10 8.2L3.3 6v12h17.4V6L12 12.2Zm0-2.4L19.6 6H4.4L12 9.8Z"/>'],
  };
  const socials = $("[data-socials]");
  if (socials) {
    socials.innerHTML = Object.entries(S.person.socials || {}).filter(([k, href]) => href && ICONS[k]).map(([k, href]) => {
      const [n, path] = ICONS[k];
      return `<li><a class="social" href="${esc(href)}" aria-label="${n}" title="${n}"${href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg></a></li>`;
    }).join("");
  }

  /* =========================================================
     Shared pieces
     ========================================================= */
  // A project's cover: its own photo/film still if it has one, otherwise a "print" in its accent colour.
  const film = (p, cls = "") => p.clip
    ? `<div class="cover ${cls}" style="--a:${p.accent}"><video src="${esc(p.clip)}" poster="${esc(p.poster)}" muted loop playsinline preload="none"></video><i class="cover__wash"></i></div>`
    : cover(p, cls);
  const cover = (p, cls = "") => p.poster
    ? `<div class="cover ${cls}" style="--a:${p.accent}"><img src="${esc(p.poster)}" alt="" loading="lazy" /><i class="cover__wash"></i></div>`
    : `<div class="cover cover--art ${cls}" style="--a:${p.accent}"><span class="cover__mark">${esc(p.mark || label(p)[0])}</span><i class="cover__wash"></i><i class="cover__ring"></i></div>`;

  const statusBadge = (p) => `<span class="status" style="--a:${p.accent}"><i></i>${esc(p.status)}</span>`;
  const playIn = (scope) => {
    if (reduceMotion) return;
    $$("video", scope).forEach((v) => new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
    }, { threshold: 0.35 }).observe(v));
  };

  const entryHTML = (e, kind) => `
    <article class="entry reveal">
      <span class="entry__mark" aria-hidden="true">${esc(e.mark)}</span>
      <div class="entry__main">
        <header class="entry__head">
          <h3>${esc(e.role || e.title)}</h3>
          ${e.org ? `<p class="entry__org">${esc(e.org)}</p>` : ""}
        </header>
        <p class="entry__meta">${[e.dates || e.date, e.type || e.place].filter(Boolean).map(esc).join(" · ")}</p>
        <p class="entry__summary">${esc(e.summary)}</p>
        ${e.bullets && e.bullets.length ? `<ul class="entry__bullets">${e.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : ""}
        ${e.link ? `<a class="text-link entry__link" href="${esc(e.link)}" target="_blank" rel="noopener">${esc(e.linkLabel || "Learn more")} <span aria-hidden="true">↗</span></a>` : ""}
      </div>
      ${kind === "award" ? `<span class="entry__type">${esc(e.type)}</span>` : ""}
    </article>`;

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
      el.style.transitionDelay = `${Math.min(group.indexOf(el), 6) * 80}ms`;
      revealObserver.observe(el);
    });
  };

  /* ---------- Safelight: the page's colour follows what's on screen ---------- */
  const setLight = (color) => root.style.setProperty("--light", color);
  const lightObserver = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting && en.target.dataset.light) setLight(en.target.dataset.light); });
  }, { rootMargin: "-40% 0px -55% 0px" });

  /* ---------- Cursor light (desktop) ---------- */
  const cursorLight = $(".cursor-light");
  if (cursorLight && finePointer && !reduceMotion) {
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; cursorLight.classList.add("is-on"); });
    const loop = () => { cx += (x - cx) * 0.12; cy += (y - cy) * 0.12; cursorLight.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); };
    loop();
  }

  /* =========================================================
     HOME
     ========================================================= */
  if (page === "home") {
    const featured = S.projects.filter((p) => p.category === "featured");

    const caps = $("[data-caps]");
    if (caps) caps.insertAdjacentHTML("beforeend", (S.capabilities || []).map((c) => `<li>${esc(c)}</li>`).join(""));

    // "Created": the two featured projects
    const lately = $("[data-lately]");
    if (lately) lately.innerHTML = featured.slice(0, 2).map((p) => `
      <a class="lately__item" href="${caseUrl(p)}" style="--a:${p.accent}">
        ${cover(p, "cover--thumb")}
        <span><b>${esc(label(p))}</b><small>${esc(p.status)}</small></span>
      </a>`).join("");

    // Story: three chapters develop one print
    const story = $(".story");
    if (story) {
      const steps = $$(".step", story);
      const num = $("[data-step-num]", story);
      const bar = $(".story__progress i", story);
      const lights = ["#ff3b2f", "#ff8a3d", "#f5efe6"];
      const stacked = window.matchMedia("(max-width: 980px)");
      const update = () => {
        if (stacked.matches || reduceMotion) { story.style.setProperty("--p", "1"); return; }
        const r = story.getBoundingClientRect();
        const total = r.height - innerHeight;
        const p = Math.min(1, Math.max(0, -r.top / Math.max(total, 1)));
        story.style.setProperty("--p", p.toFixed(3));
        const i = Math.min(2, Math.floor(p * 3));
        steps.forEach((s, k) => s.classList.toggle("is-active", k === i));
        if (num) num.textContent = pad(i + 1);
        if (bar) bar.style.transform = `scaleY(${p})`;
        if (r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5) setLight(lights[i]);
      };
      addEventListener("scroll", update, { passive: true });
      addEventListener("resize", update);
      update();
    }

    // Selected work carousel
    const track = $("[data-track]");
    const carousel = $("[data-carousel]");
    if (track && carousel) {
      const slides = S.projects.filter((p) => p.clip);
      track.innerHTML = slides.map((p, i) => `
        <article class="slide" style="--a:${p.accent}" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}">
          <a href="${caseUrl(p)}" class="slide__link" aria-label="${esc(label(p))}: view project"></a>
          ${film(p, "cover--slide")}
          <div class="slide__body">
            <div class="slide__top">${statusBadge(p)}<span class="slide__cat">${esc(p.team)}</span></div>
            <h3>${esc(label(p))}</h3>
            <p>${esc(p.tagline)}</p>
            <span class="text-link">View project <span aria-hidden="true">→</span></span>
          </div>
        </article>`).join("");
      $("[data-slide-total]").textContent = pad(slides.length);
      const items = $$(".slide", track);
      let index = 0;
      const go = (i) => {
        index = (i + items.length) % items.length;
        items[index].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest", inline: "start" });
      };
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.intersectionRatio > 0.6) {
            index = items.indexOf(en.target);
            $("[data-slide-num]").textContent = pad(index + 1);
            items.forEach((s) => {
              s.classList.toggle("is-current", s === en.target);
              const v = $("video", s);
              if (v && !reduceMotion) { if (s === en.target) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause(); }
            });
            setLight(en.target.style.getPropertyValue("--a"));
          }
        });
      }, { root: track, threshold: [0.6] });
      items.forEach((s) => io.observe(s));
      $("[data-prev]").addEventListener("click", () => go(index - 1));
      $("[data-next]").addEventListener("click", () => go(index + 1));
      carousel.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1); }
        if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
      });
      // drag to scroll with a mouse
      let down = false, startX = 0, startLeft = 0, moved = false;
      track.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = true; moved = false; startX = e.clientX; startLeft = track.scrollLeft; track.classList.add("is-dragging"); });
      addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - startX; if (Math.abs(dx) > 4) moved = true; track.scrollLeft = startLeft - dx; });
      addEventListener("pointerup", () => { if (!down) return; down = false; track.classList.remove("is-dragging"); if (moved) go(Math.round(track.scrollLeft / (items[0].offsetWidth + 18))); });
      track.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    }

    // Experience, achievements, education
    $$("[data-entries]").forEach((box) => { box.innerHTML = (S[box.dataset.entries] || []).map((e) => entryHTML(e)).join(""); });
    const awards = $("[data-awards]");
    if (awards) awards.innerHTML = S.achievements.map((a) => entryHTML(a, "award")).join("");

    // Stack tags + filter
    const tags = $("[data-tags]");
    if (tags) {
      const colors = { ai: "#ff5a3c", build: "#7aa2ff", design: "#ff7ac6", data: "#2ee59d", security: "#d4a85a", tools: "#4cc9f0" };
      tags.innerHTML = S.stack.map((t, i) => `<li class="tag" data-group="${t.group}" style="--a:${colors[t.group]};--i:${i}">${esc(t.name)}</li>`).join("");
      const tabs = $$("[data-filter]");
      tabs.forEach((b) => b.addEventListener("click", () => {
        tabs.forEach((x) => x.setAttribute("aria-selected", String(x === b)));
        const f = b.dataset.filter;
        $$(".tag", tags).forEach((t) => t.classList.toggle("is-dim", f !== "all" && t.dataset.group !== f));
        if (f !== "all") setLight(colors[f]);
      }));
    }

    // GitHub activity chart (shows only if it loads)
    const gh = $("[data-gh]");
    const ghImg = $("[data-gh-img]");
    if (gh && ghImg && S.person.githubUser) {
      ghImg.addEventListener("load", () => { gh.hidden = false; observeReveals(gh.parentElement); }, { once: true });
      ghImg.src = `https://ghchart.rshah.org/ff5a3c/${encodeURIComponent(S.person.githubUser)}`;
    }

    // Writing
    const writing = $("[data-writing]");
    if (writing) {
      writing.innerHTML = S.writing.length
        ? S.writing.map((w) => `<a class="post reveal" href="${esc(w.url)}" target="_blank" rel="noopener"><h3>${esc(w.title)}</h3><p>${esc(w.date)} · ${esc(w.read)} read</p></a>`).join("")
        : `<div class="post post--soon reveal">
             <p class="eyebrow">In the tray</p>
             <h3>First notes are <em>developing.</em></h3>
             <p>Short write-ups on building real products with AI, one phase at a time. Coming soon.</p>
           </div>`;
    }

    // Section colours for the safelight
    const sectionLights = { experience: "#d4a85a", achievements: "#ff8a3d", education: "#7aa2ff", stack: "#ff5a3c", writing: "#f5efe6", contact: "#ff3b2f" };
    Object.entries(sectionLights).forEach(([id, c]) => { const el = document.getElementById(id); if (el) { el.dataset.light = c; lightObserver.observe(el); } });
    const hero = $(".hero"); if (hero) { hero.dataset.light = "#ff3b2f"; lightObserver.observe(hero); }
  }

  /* =========================================================
     WORKS (contact sheet)
     ========================================================= */
  if (page === "works") {
    const list = $("[data-works-list]");
    const groups = [["featured", "Featured", "My two main products"], ["client", "Client work", "Built for businesses"], ["more", "More builds", "Products in progress, demos and ideas"]];
    let n = 0;
    list.innerHTML = groups.map(([cat, title, sub]) => {
      const items = S.projects.filter((p) => p.category === cat);
      return `<div class="wgroup" data-cat="${cat}">
        <header class="wgroup__head reveal"><h2>${title}</h2><p>${sub}</p></header>
        <ol class="wlist">${items.map((p) => {
          n += 1;
          const live = liveOf(p);
          return `<li class="wrow reveal" data-slug="${p.slug}" style="--a:${p.accent}">
            <a class="wrow__link" href="${caseUrl(p)}" aria-label="${esc(label(p))}: view project"></a>
            <span class="wrow__n">${pad(n)}</span>
            <div class="wrow__title"><h3>${esc(label(p))}</h3><p>${esc(p.tagline)}</p></div>
            <div class="wrow__meta">${statusBadge(p)}<span>${esc(p.team)} · ${esc(p.year)}</span></div>
            <ul class="wrow__tools">${p.tools.slice(0, 4).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
            <div class="wrow__links"><a class="text-link" href="${caseUrl(p)}">View project <span aria-hidden="true">→</span></a>${live ? `<a class="text-link" href="${esc(live)}" target="_blank" rel="noopener">Live <span aria-hidden="true">↗</span></a>` : ""}</div>
          </li>`;
        }).join("")}</ol>
      </div>`;
    }).join("");

    const tabs = $$("[data-wfilter]");
    tabs.forEach((b) => b.addEventListener("click", () => {
      tabs.forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      const f = b.dataset.wfilter;
      $$(".wgroup", list).forEach((g) => { g.hidden = f !== "all" && g.dataset.cat !== f; });
    }));

    // Floating preview that follows the cursor
    const peek = $(".peek");
    const inner = $(".peek__inner");
    if (peek && finePointer && !reduceMotion) {
      let x = 0, y = 0, px = 0, py = 0;
      const loop = () => { px += (x - px) * 0.15; py += (y - py) * 0.15; peek.style.transform = `translate(${px}px, ${py}px)`; requestAnimationFrame(loop); };
      loop();
      $$(".wrow", list).forEach((row) => {
        const p = S.projects.find((q) => q.slug === row.dataset.slug);
        row.addEventListener("mouseenter", () => {
          inner.innerHTML = film(p, "cover--peek"); peek.classList.add("is-on"); setLight(p.accent);
          const v = $("video", inner); if (v) { v.preload = "auto"; v.play().catch(() => {}); }
        });
        row.addEventListener("mouseleave", () => peek.classList.remove("is-on"));
        row.addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; });
      });
    }
  }

  /* =========================================================
     CASE STUDY
     ========================================================= */
  if (page === "case") {
    const slug = new URLSearchParams(location.search).get("p") || location.pathname.split("/").filter(Boolean).pop();
    const i = S.projects.findIndex((p) => p.slug === slug);
    const p = S.projects[i];
    const box = $("[data-case]");
    const c = (k) => $(`[data-c="${k}"]`, box);
    if (!p) {
      box.innerHTML = `<section class="section page__head"><p class="eyebrow">Not found</p><h1 class="display display--xl">This frame <em>didn't develop.</em></h1><p class="lead"><a class="text-link" href="/works">See all works →</a></p></section>`;
    } else {
      document.title = `${label(p)} · Oghenekeno Amratefa (Keno)`;
      root.style.setProperty("--a", p.accent);
      setLight(p.accent);
      c("kicker").textContent = `${catName[p.category]} · ${p.year}`;
      c("name").textContent = label(p);
      c("tagline").textContent = p.tagline;
      c("meta").innerHTML = [["Status", statusBadge(p)], ["Built", esc(p.team)], ["Year", esc(p.year)], ["Tools", p.tools.map(esc).join(", ")]]
        .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
      const live = liveOf(p);
      c("links").innerHTML = live ? `<a class="pill magnetic" href="${esc(live)}" target="_blank" rel="noopener">Open ${esc(label(p))} ↗</a>` : "";
      c("demo").innerHTML = p.clip
        ? `<div class="demo__frame"><video src="${esc(p.clip)}" poster="${esc(p.poster)}" muted loop playsinline controls preload="metadata"></video></div>`
        : `<div class="demo__frame demo__frame--soon">${cover(p, "cover--demo")}<p><span class="eyebrow">${esc(p.status)}</span><br/>${esc(p.tagline)}</p></div>`;
      playIn(c("demo"));
      c("what").textContent = p.what;
      c("problem").textContent = p.problem;
      const prev = S.projects[(i - 1 + S.projects.length) % S.projects.length];
      const next = S.projects[(i + 1) % S.projects.length];
      c("pager").innerHTML = `
        <a href="${caseUrl(prev)}" class="pager pager--prev" style="--a:${prev.accent}"><span class="eyebrow">← Previous</span><b>${esc(label(prev))}</b></a>
        <a href="${caseUrl(next)}" class="pager pager--next" style="--a:${next.accent}"><span class="eyebrow">Next →</span><b>${esc(label(next))}</b></a>`;
    }
  }

  /* ---------- Pointer: magnetic buttons + card tilt ---------- */
  if (finePointer && !reduceMotion) {
    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });
    $$(".entry, .feature, .slide").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
        el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      });
    });
  }

  /* ---------- Nav state on scroll ---------- */
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    nav.classList.toggle("is-hidden", y > lastY && y > innerHeight * 0.8 && !menu?.classList.contains("is-open"));
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  observeReveals();

  /* ---------- Ambient canvas: drifting constellation ---------- */
  function field(canvas, { count = 70, link = 130, speed = 0.18 } = {}) {
    const ctx = canvas.getContext("2d");
    let w, h, dpr, pts = [], running = false, mouse = { x: -9999, y: -9999 };
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(count * Math.min(1, (w * h) / (1400 * 800)) + 20);
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * speed, vy: (Math.random() - 0.5) * speed,
        r: Math.random() * 1.3 + 0.3, warm: Math.random() < 0.12,
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 160 && d > 0) { p.x += (dx / d) * 0.6; p.y += (dy / d) * 0.6; }
        if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20; if (p.y > h + 20) p.y = -20;
      }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < link) {
            ctx.strokeStyle = `rgba(255,255,255,${(1 - d / link) * 0.12})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        ctx.fillStyle = a.warm ? "rgba(255,110,70,.85)" : "rgba(255,255,255,.55)";
        ctx.beginPath(); ctx.arc(a.x, a.y, a.warm ? a.r + 0.5 : a.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running) requestAnimationFrame(draw);
    };
    resize();
    addEventListener("resize", resize);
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

  /* ---------- Contact form ---------- */
  const form = $("#contact-form");
  if (form) {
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
          return setStatus("Thank you. Your message is on its way.", "ok");
        } catch {
          return setStatus("Something went wrong. Please try again.", "error");
        }
      }
      const subject = encodeURIComponent(`Hello from ${data.get("name")}`);
      const body = encodeURIComponent(`${data.get("message")}\n\n${data.get("name")} (${data.get("email")})`);
      location.href = `mailto:${form.dataset.email}?subject=${subject}&body=${body}`;
      setStatus("Opening your email app…", "ok");
    });
  }
})();
