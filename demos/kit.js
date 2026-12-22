/* Demo kit engine. A demo is a list of scenes on one timeline.
   renderAt(t) draws the exact frame for time t (seconds), so record.js can
   capture frame by frame. Opened normally in a browser, it just plays in a loop. */
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);           // ease-out cubic
  const inout = (x) => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const params = new URLSearchParams(location.search);
  const mobile = params.get("mobile") === "1";
  if (mobile) document.documentElement.classList.add("m");

  /* helpers a scene's draw() can use; lt = time since the scene started */
  const H = {
    ease, inout, seg, clamp,
    // fade + rise in at `at`
    pop(el, lt, at, dur = 0.4, from = 14) {
      if (!el) return; const p = ease(seg(lt, at, at + dur));
      el.style.opacity = p; el.style.transform = `translateY(${(1 - p) * from}px) scale(${0.97 + 0.03 * p})`;
    },
    // each element pops in after the previous one
    stagger(els, lt, at, gap = 0.12, dur = 0.4) { els.forEach((el, i) => H.pop(el, lt, at + i * gap, dur)); },
    // typewriter; returns true when done
    type(el, text, lt, at, cps = 24) {
      if (!el) return; const n = Math.floor(clamp((lt - at) * cps, 0, text.length));
      el.textContent = text.slice(0, n); return n >= text.length;
    },
    count(el, a, b, lt, t0, t1, fmt = (v) => Math.round(v).toLocaleString()) {
      if (!el) return; el.textContent = fmt(a + (b - a) * inout(seg(lt, t0, t1)));
    },
    width(el, lt, t0, t1, pct) { if (el) el.style.width = pct * ease(seg(lt, t0, t1)) + "%"; },
    // a pop-up that appears at `at` and leaves after `hold` seconds
    toast(el, lt, at, hold = 2) {
      if (!el) return; const pin = ease(seg(lt, at, at + .35)), pout = ease(seg(lt, at + hold, at + hold + .3));
      const p = pin * (1 - pout);
      el.style.opacity = p; el.style.transform = `translateY(${(1 - pin) * -16 + pout * -10}px) scale(${.96 + .04 * pin})`;
    },
    show(el, on) { if (el) el.style.opacity = on ? 1 : 0; },
    cls(el, name, on) { if (el) el.classList.toggle(name, !!on); },
  };

  window.Demo = function (cfg) {
    const stage = $(".stage");
    const dur = cfg.dur || 18;
    const outroAt = cfg.outro ?? dur - 2.6;
    const scenes = cfg.scenes.map((s, i) => ({ ...s, node: $(s.el), index: i }));

    // caption pill
    const cap = document.createElement("div");
    cap.className = "caption";
    cap.innerHTML = '<span class="n"></span><span class="t"></span>';
    stage.appendChild(cap);

    // cursor
    const cur = document.createElement("div");
    cur.className = "cursor";
    cur.innerHTML = '<span class="ripple"></span><svg viewBox="0 0 24 24"><path d="M4 2l16 9.5-7 1.6-3.6 6.4z" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    stage.appendChild(cur);
    const ripple = $(".ripple", cur);

    const outro = $(".outro");
    const sr = () => stage.getBoundingClientRect();
    const centre = (sel, node) => {
      const el = typeof sel === "string" ? $(sel, node) || $(sel) : sel;
      if (!el) return { x: 640, y: 400 };
      const r = el.getBoundingClientRect(), s = sr();
      return { x: r.left - s.left + r.width * 0.55, y: r.top - s.top + r.height * 0.6 };
    };

    // all cursor keys on the global timeline
    const keys = [];
    scenes.forEach((s) => (s.cursor || []).forEach((k) => keys.push({ ...k, t: s.start + k.t, node: s.node })));
    keys.sort((a, b) => a.t - b.t);

    function renderAt(t) {
      t = ((t % dur) + dur) % dur;
      // scenes
      let active = null;
      scenes.forEach((s) => {
        const fin = ease(seg(t, s.start, s.start + 0.4));
        const fout = s.end >= outroAt ? 0 : ease(seg(t, s.end - 0.35, s.end));
        const vis = t >= s.start && t < s.end + 0.01 ? fin * (1 - fout) : 0;
        s.node.style.opacity = vis;
        s.node.style.transform = `translateY(${(1 - fin) * 18}px)`;
        s.node.style.visibility = vis > 0.001 ? "visible" : "hidden";
        if (t >= s.start && t < s.end) active = s;
        if (s.draw) s.draw(clamp(t - s.start, 0, s.end - s.start + 3), H, s.node);
      });

      // caption for the active scene
      if (active && active.caption && t < outroAt) {
        const lt = t - active.start, len = active.end - active.start;
        const p = ease(seg(lt, 0.35, 0.8)) * (1 - ease(seg(lt, len - 0.45, len - 0.1)));
        $(".n", cap).textContent = String(active.index + 1).padStart(2, "0");
        $(".t", cap).textContent = active.caption;
        cap.style.opacity = p;
        cap.style.transform = `translateY(${(1 - p) * 20}px)`;
      } else cap.style.opacity = 0;

      // cursor: glide between keys, click ripple on keys with click: true
      if (keys.length && t < outroAt - 0.1) {
        let a = keys[0], b = keys[0];
        for (let i = 0; i < keys.length; i++) { if (keys[i].t <= t) { a = keys[i]; b = keys[i + 1] || keys[i]; } }
        if (t < keys[0].t) { a = b = keys[0]; }
        const pa = a.x != null ? a : centre(a.to, a.node), pb = b.x != null ? b : centre(b.to, b.node);
        const travel = Math.min(0.9, Math.max(0.3, (b.t - a.t) * 0.7));
        const p = b === a ? 0 : inout(seg(t, b.t - travel, b.t));
        const x = pa.x + (pb.x - pa.x) * p, y = pa.y + (pb.y - pa.y) * p;
        cur.style.transform = `translate(${x}px, ${y}px)`;
        let op = ease(seg(t, keys[0].t - 0.8, keys[0].t - 0.4));
        // fade out while idle: after the last key, or during a long gap between keys
        if (b === a || b.t - a.t > 2.6) op *= 1 - seg(t, a.t + 1, a.t + 1.4) * (b === a ? 1 : 1 - seg(t, b.t - 1.3, b.t - 0.9));
        cur.style.opacity = op;
        const c = [...keys].reverse().find((k) => k.click && k.t <= t);
        const rp = c ? seg(t, c.t, c.t + 0.45) : 1;
        ripple.style.opacity = rp < 1 ? 1 - rp : 0;
        ripple.style.transform = `scale(${0.4 + rp * 1.3})`;
      } else cur.style.opacity = 0;

      // outro logo card, fading back to black at the loop point
      if (outro) {
        const pin = ease(seg(t, outroAt, outroAt + 0.45)), pout = seg(t, dur - 0.35, dur);
        outro.style.opacity = pin * (1 - pout);
        const logo = $(".logo", outro);
        if (logo) logo.style.transform = `scale(${0.6 + 0.4 * ease(seg(t, outroAt + 0.1, outroAt + 0.7))}) rotate(${(1 - ease(seg(t, outroAt + 0.1, outroAt + 0.8))) * -12}deg)`;
        $$("h2, p", outro).forEach((el, i) => H.pop(el, t, outroAt + 0.35 + i * 0.15, 0.45));
      }
    }

    window.renderAt = renderAt;
    window.demoDuration = dur;
    // screenshot moments for the phone/desktop shots (record.js reads these)
    window.demoShots = cfg.shots || [];
    if (!params.has("capture")) {
      const t0 = performance.now();
      const loop = (now) => { renderAt(((now - t0) / 1000) % dur); requestAnimationFrame(loop); };
      document.fonts.ready.then(() => requestAnimationFrame(loop));
    } else renderAt(0);
  };
})();
