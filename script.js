(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Footer year ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Nav: background on scroll, hide when scrolling down ---------- */
  const nav = document.querySelector(".nav");
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 20);
    const menuOpen = links.classList.contains("is-open");
    nav.classList.toggle("is-hidden", !menuOpen && y > lastY && y > 300);
    lastY = y;
  };

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector(".nav__toggle");
  const links = document.getElementById("nav-links");
  const setMenu = (open) => {
    links.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Highlight the nav link of the section on screen ---------- */
  const navLinks = [...links.querySelectorAll('a[href^="#"]:not(.btn)')];
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => sectionObserver.observe(s));

  /* ---------- Reveal elements as they scroll into view ---------- */
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el, i) => {
    // small stagger for items in the same grid
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 5) * 80}ms`;
    revealObserver.observe(el);
  });

  /* ---------- Typing effect in the hero ---------- */
  const typed = document.querySelector(".typed");
  if (typed) {
    const words = typed.dataset.words.split(",").map((w) => w.trim());
    if (reduceMotion) {
      typed.textContent = words[0];
    } else {
      let w = 0, c = 0, deleting = false;
      const tick = () => {
        const word = words[w];
        c += deleting ? -1 : 1;
        typed.textContent = word.slice(0, c);
        let delay = deleting ? 45 : 90;
        if (!deleting && c === word.length) { deleting = true; delay = 1800; }
        else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
        setTimeout(tick, delay);
      };
      tick();
    }
  }

  /* ---------- Project filters ---------- */
  const filters = document.querySelectorAll(".filter");
  const projects = document.querySelectorAll(".project");
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => b.classList.toggle("is-active", b === btn));
      const f = btn.dataset.filter;
      projects.forEach((p) => {
        const tags = p.dataset.tags.split(/\s+/);
        const show = f === "all" || tags.includes(f);
        p.classList.toggle("is-filtered-out", !show);
        if (show) p.classList.add("is-visible");
      });
    });
  });

  /* ---------- Contact form ---------- */
  const form = document.getElementById("contact-form");
  const status = form.querySelector(".form-status");
  const setStatus = (msg, type) => {
    status.textContent = msg;
    status.className = `form-status ${type ? `is-${type}` : ""}`;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let valid = true;
    form.querySelectorAll("input, textarea").forEach((field) => {
      const ok = field.value.trim() !== "" && field.checkValidity();
      field.closest(".field").classList.toggle("has-error", !ok);
      if (!ok) valid = false;
    });
    if (!valid) return setStatus("Please fill in every field with a valid email.", "error");

    const data = new FormData(form);

    // If you set an action URL (e.g. a Formspree endpoint), send the form there.
    if (form.getAttribute("action")) {
      setStatus("Sending…");
      try {
        const res = await fetch(form.action, { method: "POST", body: data, headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error();
        form.reset();
        return setStatus("Thanks! Your message has been sent.", "ok");
      } catch {
        return setStatus("Something went wrong. Please try again or email me directly.", "error");
      }
    }

    // Otherwise, open the visitor's email app with the message filled in.
    const subject = encodeURIComponent(`Portfolio message from ${data.get("name")}`);
    const body = encodeURIComponent(`${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`);
    window.location.href = `mailto:${form.dataset.email}?subject=${subject}&body=${body}`;
    setStatus("Opening your email app…", "ok");
  });
})();
