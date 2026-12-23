/* Keno portfolio analytics: tiny, cookie-free, anonymous. Sends to /api/collect.
   Off for Do Not Track / Global Privacy Control, automated browsers, and the owner's
   "Don't count my visits" switch (localStorage kn-optout). No form contents are ever sent. */
(function () { try { // one safety net: nothing the tracker does can ever show an error on the site
  var N = navigator, L = localStorage, W = window, D = document;
  try {
    if (N.doNotTrack == "1" || W.doNotTrack == "1" || N.globalPrivacyControl || N.webdriver || L.getItem("kn-optout") == "1") return;
  } catch (e) { return; }
  var rid = function () { return (Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 16); };
  var now = Date.now(), isNew = false, v = L.getItem("kn-v"), s;
  if (!v) { v = rid(); isNew = true; L.setItem("kn-v", v); L.setItem("kn-new", String(now)); }
  else if (+L.getItem("kn-new") > now - 18e5) isNew = true; // still the first session
  try { s = JSON.parse(L.getItem("kn-s") || "null"); } catch (e) { s = null; }
  if (!s || now - s.t > 18e5) s = { id: rid(), t: now }; // a new session after 30 min idle
  var touch = function () { s.t = Date.now(); try { L.setItem("kn-s", JSON.stringify(s)); } catch (e) {} };
  touch();

  var P = location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/") || "/";
  var q = [];
  var add = function (t, n, x, more) { var e = { t: t, p: P }; if (n) e.n = n; if (x != null) e.x = x; for (var k in more) e[k] = more[k]; q.push(e); touch(); };
  var send = function (beacon) {
    if (!q.length) return;
    var body = JSON.stringify({ v: v, s: s.id, n: isNew, e: q.splice(0, 40) });
    if (beacon && N.sendBeacon && N.sendBeacon("/api/collect", new Blob([body], { type: "application/json" }))) return;
    fetch("/api/collect", { method: "POST", headers: { "Content-Type": "application/json" }, body: body, keepalive: true }).catch(function () {});
  };

  // pageview: where from (host only), utm tags, screen size class, language
  var ref = "";
  try { var r = D.referrer && new URL(D.referrer); if (r && r.host !== location.host) ref = r.host; } catch (e) {}
  var sp = new URLSearchParams(location.search), w = innerWidth;
  add("pv", null, null, { r: ref, u: { s: sp.get("utm_source"), m: sp.get("utm_medium"), c: sp.get("utm_campaign") }, sc: w < 640 ? "s" : w < 1100 ? "m" : "l", l: N.language });
  send();

  // section interest: reached + seconds visible
  var SEC = { "#works": "works", "#how": "how", "#experience": "experience", "#education": "education", "#stack": "stack", "#writing": "writing", "#contact": "contact",
    '[data-c="demo"]': "demo", '[data-c="shots-wrap"]': "shots", ".case-text": "about", ".case-cta": "cta", ".article": "article", "[data-works=\"all\"]": "list" };
  // inView: sections on screen now; vis: when we last counted them (0 while the tab is hidden)
  var seen = {}, inView = {}, vis = {}, dwell = {};
  var tick = function () {
    var t = Date.now();
    for (var k in vis) if (vis[k]) { dwell[k] = (dwell[k] || 0) + (t - vis[k]); vis[k] = t; }
  };
  if ("IntersectionObserver" in W) {
    var io = new IntersectionObserver(function (es) {
      tick();
      es.forEach(function (e) {
        var k = names.get(e.target);
        // "seen" = 30% of the section on screen, or it fills 40% of the screen (tall sections never reach 30%)
        var on = e.isIntersecting && (e.intersectionRatio >= 0.3 || e.intersectionRect.height >= innerHeight * 0.4);
        if (inView[k] === on) return;
        inView[k] = on;
        if (on) { vis[k] = D.hidden ? 0 : Date.now(); if (!seen[k]) { seen[k] = 1; add("reach", k); } }
        else vis[k] = 0;
      });
    }, { threshold: [0, 0.05, 0.1, 0.2, 0.3, 0.5] });
    // sections are found by the page's existing ids and classes; the page itself is never changed
    var names = new Map();
    setTimeout(function () {
      for (var sel in SEC) { var el = D.querySelector(sel); if (el && !el.hidden && !names.has(el)) { names.set(el, SEC[sel]); io.observe(el); } }
    }, 400);
  }

  // scroll depth milestones
  var depth = 0;
  addEventListener("scroll", function () { try {
    var h = D.documentElement, pct = Math.round(((scrollY + innerHeight) / h.scrollHeight) * 100);
    [25, 50, 75, 100].forEach(function (m) { if (pct >= m - 1 && depth < m) { depth = m; add("scroll", null, m); } });
  } catch (e) {} }, { passive: true });

  // clicks on things that matter (links and buttons only, never form contents)
  D.addEventListener("click", function (e) { try {
    var a = e.target.closest && e.target.closest("a,button"); if (!a) return;
    var h = a.getAttribute("href") || "", n = null, m;
    if (a.closest(".mail-menu") && a.dataset.k) n = "email:" + a.dataset.k;
    else if (a.hasAttribute("data-mailto")) n = "email-menu";
    else if (a.closest("[data-socials]")) n = "social:" + (a.getAttribute("aria-label") || "link").toLowerCase();
    else if ((m = h.match(/^\/work\/([a-z0-9-]+)/))) n = (a.closest(".next-project") ? "next:" : "project:") + m[1];
    else if (/github\.com/.test(h)) n = P.indexOf("/work/") === 0 ? "repo:" + P.slice(6) : "github";
    else if (/\.pdf$/i.test(h)) n = /certificate/i.test(h) ? "certificate" : "resume";
    else if (/wa\.me|whatsapp/i.test(h)) n = "whatsapp";
    else if (a.dataset.open) n = a.dataset.open + "-open";
    else if (a.hasAttribute("data-theme-toggle")) n = "theme";
    else if ((m = h.match(/^\/writing\/([a-z0-9-]+)/))) n = "read:" + m[1];
    if (n) { add("click", n); send(); }
  } catch (x) {} }, true);
  // a sent inquiry or call request: noticed when /api/inquiry answers ok, so the site's own code needs no change.
  // Only the form type ("inquiry" or "call") is read; nothing the visitor typed is sent.
  var F = W.fetch;
  if (F) W.fetch = function (u, o) {
    var p = F.apply(this, arguments);
    try {
      if (String(u && u.url || u).indexOf("/api/inquiry") > -1 && o && o.method === "POST") {
        var kind = /"type"\s*:\s*"call"/.test(String(o.body || "")) ? "call" : "inquiry";
        p.then(function (r) { if (r.ok) r.clone().json().then(function (j) { if (j && j.ok) { add("inquiry", kind); send(); } }).catch(function () {}); }).catch(function () {});
      }
    } catch (e) {}
    return p;
  };

  // on leaving or hiding: time on page and section dwell since the last send
  var active = 0, since = D.hidden ? 0 : Date.now();
  var flush = function () { try {
    tick();
    if (since) active += Date.now() - since;
    since = D.hidden ? 0 : Date.now();
    if (D.hidden) for (var j in vis) vis[j] = 0;
    var secs = Math.round(active / 1000); active = 0;
    if (secs > 0) add("time", null, Math.min(secs, 1800));
    for (var k in dwell) { var d = Math.round(dwell[k] / 1000); if (d > 0) add("dwell", k, Math.min(d, 1800)); dwell[k] = 0; }
    send(true);
  } catch (e) {} };
  D.addEventListener("visibilitychange", function () { if (D.hidden) flush(); else { since = Date.now(); for (var k in inView) if (inView[k]) vis[k] = Date.now(); } });
  addEventListener("pagehide", flush);
  setInterval(function () { if (!D.hidden) send(); }, 15000);
} catch (e) { /* stay silent */ } })();
