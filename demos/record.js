/* Records the demos into looping clips and feature screenshots.
   Needs Node, Playwright (with Chromium) and ffmpeg.
     node demos/record.js            all six
     node demos/record.js kinora     just one
   Output:
     assets/clips/<slug>.mp4 + .jpg   (the looping demo and its poster)
     assets/shots/<slug>/*.jpg        (desktop and phone screenshots)
   The shot list printed at the end goes into each project's `shots` in assets/data.js. */
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const ROOT = path.resolve(__dirname, "..");
const FPS = 24;
const SLUGS = ["cashdey", "oc-creatives", "kinora", "maketide", "melissa-branded", "aidra"];
const CLIP_NAME = { cashdey: "pos-cash-app", "oc-creatives": "gift-studio", maketide: "print-marketplace", "melissa-branded": "branding-studio", kinora: "kinora", aidra: "aidra" };

(async () => {
  const only = process.argv.slice(2);
  const slugs = only.length ? only : SLUGS;
  const browser = await chromium.launch();
  const report = {};

  for (const slug of slugs) {
    const file = "file://" + path.join(__dirname, slug + ".html");
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "demo-" + slug + "-"));

    // ---- the clip ----
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(file + "?capture=1");
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    const dur = await page.evaluate(() => window.demoDuration);
    const frames = Math.round(dur * FPS);
    for (let i = 0; i < frames; i++) {
      // start 0.6 s in, so frame one is the first feature fully visible, not black
      await page.evaluate((t) => window.renderAt(t), (i / FPS + 0.6) % dur);
      await page.screenshot({ path: path.join(tmp, String(i).padStart(4, "0") + ".jpg"), type: "jpeg", quality: 92 });
    }
    const name = CLIP_NAME[slug] || slug;
    const out = path.join(ROOT, "assets/clips", name + ".mp4");
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(tmp, "%04d.jpg"),
      "-vf", "scale=1120:700:flags=lanczos", "-c:v", "libx264", "-preset", "veryslow", "-crf", "30", "-tune", "animation",
      "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out]);
    // poster: a moment from the first feature
    const shots = await page.evaluate(() => window.demoShots);
    const posterT = (shots[0] && shots[0].t) || 2.5;
    await page.evaluate((t) => window.renderAt(t), posterT);
    await page.screenshot({ path: path.join(ROOT, "assets/clips", name + ".jpg"), type: "jpeg", quality: 72 });

    // ---- desktop screenshots (no caption or cursor) ----
    const dir = path.join(ROOT, "assets/shots", slug);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    await page.addStyleTag({ content: ".caption,.cursor{display:none!important}" });
    const list = [];
    let d = 0, m = 0;
    for (const s of shots.filter((x) => x.kind === "desktop")) {
      await page.evaluate((t) => window.renderAt(t), s.t);
      const f = `desktop-${++d}.jpg`;
      await page.screenshot({ path: path.join(dir, f), type: "jpeg", quality: 74 });
      list.push({ kind: "desktop", src: `/assets/shots/${slug}/${f}`, caption: s.caption });
    }
    await page.close();

    // ---- phone screenshots ----
    const ph = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    await ph.goto(file + "?capture=1&mobile=1");
    await ph.evaluate(() => document.fonts.ready);
    await ph.waitForTimeout(300);
    for (const s of shots.filter((x) => x.kind === "mobile")) {
      await ph.evaluate((t) => window.renderAt(t), s.t);
      const f = `mobile-${++m}.jpg`;
      await ph.screenshot({ path: path.join(dir, f), type: "jpeg", quality: 70 });
      list.push({ kind: "mobile", src: `/assets/shots/${slug}/${f}`, caption: s.caption });
    }
    await ph.close();
    fs.rmSync(tmp, { recursive: true, force: true });
    report[slug] = list;
    console.log(slug, "done:", (fs.statSync(out).size / 1024).toFixed(0) + " KB clip,", list.length, "shots");
  }
  await browser.close();
  fs.writeFileSync(path.join(__dirname, "shots.json"), JSON.stringify(report, null, 2));
})();
