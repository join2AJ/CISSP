// LearNtime smoke and accessibility tests.
// Serves the site locally, opens every page on a phone and a desktop with the real security policy,
// and fails if a page throws, scrolls sideways, misses its heading or breaks WCAG 2 A/AA (axe-core).
// Run: cd tests && npm ci && npx playwright install chromium && npm test
const { chromium, devices } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");

const ROOT = path.resolve(__dirname, ".."), PORT = 8199, BASE = `http://localhost:${PORT}`;
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const toml = fs.readFileSync(path.join(ROOT, "netlify.toml"), "utf8");
const CSP = (toml.match(/Content-Security-Policy = "([^"]+)"/) || [])[1];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };

const CISSP = ["home", "plan", "read", "domain/d1", "quiz", "flashcards", "revision", "mock", "glossary", "library", "notes", "insights", "tracker", "resources", "profile", "tactics"];
const GRC = ["", "insights", "notes", "log", "shelf", "favourites", "library", "briefings", "reading", "landscape", "visuals", "glossary", "controls", "map/iso", "calendar", "dataflow", "vendors", "risks", "exceptions", "soa", "testing", "testing/IAM-02", "role", "tech", "structure", "skills", "myjob", "system", "system/IAM-02", "docs", "program", "monitors", "monitors/ssh", "audits", "questionnaires", "trust", "vreviews", "pbc", "folders", "unpack", "convert", "pdfmeta", "budget", "spend", "rooms", "labs", "setup", "guide"];
const IGNORE = new Set(["heading-order"]);   // headings inside cards are styled, not structural

const server = http.createServer((req, res) => {
  const u = new URL(req.url, BASE); let f = path.join(ROOT, decodeURIComponent(u.pathname));
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (u.pathname === "/" ) f = path.join(ROOT, "index.html");
  if (u.pathname === "/assets/js/config.js") { res.writeHead(200, { "content-type": "text/javascript" }); return res.end('window.CISSP_CONFIG={supabaseUrl:"",supabaseKey:"",privacyVersion:"test",contactEmail:""};'); }
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404); return res.end("not found"); }
    const h = { "content-type": TYPES[path.extname(f)] || "application/octet-stream" };
    if (path.extname(f) === ".html" && CSP) h["content-security-policy"] = CSP;
    res.writeHead(200, h); res.end(buf);
  });
});

const fails = [];
const fail = (where, what) => { fails.push(`${where}: ${what}`); console.log(`  ✗ ${where}: ${what}`); };

async function sweep(browser, name, ctxOpts, theme) {
  const ctx = await browser.newContext({ ...ctxOpts, serviceWorkers: "block" });
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/fonts\.g|Service Worker|favicon/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  await page.goto(BASE + "/");
  await page.evaluate(t => {
    localStorage.setItem("cissp.local.profile", JSON.stringify({ id: "local", role: "admin", privileged: true, onboarded: true, full_name: "Test", self_assessment: {}, consent_analytics: false, consent_terms_at: "local" }));
    localStorage.setItem("cissp.settings", JSON.stringify({ theme: t }));
  }, theme);
  await page.goto(BASE + "/?t=home#/home"); await page.waitForTimeout(1200);
  await page.addScriptTag({ content: AXE });
  const routes = CISSP.map(r => "#/" + r).concat(GRC.map(r => "#/grc" + (r ? "/" + r : "")));
  for (const h of routes) {
    const before = errors.length;
    await page.evaluate(x => { location.hash = x; }, h); await page.waitForTimeout(700);
    const r = await page.evaluate(async ign => {
      const v = (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] })).violations.filter(x => !ign.includes(x.id));
      return { v: v.map(x => `${x.id} (${x.nodes.length}): ${x.nodes[0].target.join(" ")}`), hs: document.documentElement.scrollWidth - innerWidth, h1: !!document.querySelector("#view h1") };
    }, [...IGNORE]);
    const where = `${name}/${theme} ${h}`;
    r.v.forEach(x => fail(where, "axe " + x));
    if (r.hs > 1) fail(where, `scrolls sideways by ${r.hs}px`);
    if (!r.h1) fail(where, "no h1");
    errors.slice(before).forEach(e => fail(where, "script error " + e));
  }
  await ctx.close();
}

async function dataflow(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
  const page = await ctx.newPage(), errors = []; page.on("pageerror", e => errors.push(e.message));
  await page.goto(BASE + "/");
  await page.evaluate(() => localStorage.setItem("cissp.local.profile", JSON.stringify({ id: "local", role: "admin", privileged: true, onboarded: true, full_name: "Test", self_assessment: {}, consent_terms_at: "local" })));
  await page.goto(BASE + "/?t=df#/grc/dataflow/live"); await page.waitForSelector(".df-live .lv-svg", { timeout: 15000 }); await page.waitForTimeout(800);
  const n = await page.locator(".lv-n").count(), k = await page.locator(".nv-k").count();
  if (n < 20) fail("dataflow", `only ${n} systems drawn`); if (k < 15) fail("dataflow", `only ${k} controls drawn`);
  await page.evaluate(() => document.querySelector('.lv-e[data-dff="f7"] .lv-hit').dispatchEvent(new MouseEvent("click", { bubbles: true })));
  await page.waitForTimeout(200);
  const gates = (await page.locator('.nv-gates[data-gf="f7"] .nv-gate text').allTextContents()).join(",");
  if (!/^1 MFA/.test(gates)) fail("dataflow", `controls on a path should start with MFA, got "${gates}"`);
  const lanes = await page.locator(".nv-lane").count(); if (lanes !== 3) fail("dataflow", `expected 3 data-subject lanes, got ${lanes}`);
  for (const t of ["stat", "reg", "bp"]) if (!(await page.locator(`.nv-k.ob-${t}`).count())) fail("dataflow", `no ${t} controls coloured`);
  // Edit map: add a system and see it on the canvas
  await page.locator('[data-lvtab="edit"]').click();
  await page.fill("#lvAddN input[name=label]", "Test HRMS"); await page.click("#lvAddN button[type=submit]"); await page.waitForTimeout(600);
  if (!(await page.locator('.lv-n:has-text("Test HRMS")').count())) fail("dataflow", "a system added in Edit map does not appear");
  await page.locator("[data-rmn]").first().click(); await page.waitForTimeout(500);
  if (await page.locator('.lv-n:has-text("Test HRMS")').count()) fail("dataflow", "a removed system is still drawn");
  await page.addScriptTag({ content: AXE });
  const v = await page.evaluate(async () => (await axe.run(document.querySelector(".df-live"), { runOnly: ["wcag2a", "wcag2aa"] })).violations.map(x => x.id));
  v.forEach(x => fail("dataflow canvas", "axe " + x));
  errors.forEach(e => fail("dataflow", "script error " + e));
  await ctx.close();
}

function staticChecks() {
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  if (!/assets\\\/js\\\/grc-/.test(sw)) fail("sw.js", "GRC files must be excluded from the offline cache");
  const guard = fs.readFileSync(path.join(ROOT, "netlify/edge-functions/grc-guard.ts"), "utf8");
  for (const p of ["/assets/js/grc-*", "/assets/grc/*", "/grc.html"]) if (!guard.includes(`"${p}"`)) fail("grc-guard", `must protect ${p}`);
  const db = fs.readFileSync(path.join(ROOT, "assets/js/db.js"), "utf8");
  if (/email_for_login/.test(db)) fail("db.js", "must not look up emails from usernames in the browser");
  if (/[—–]/.test(fs.readFileSync(path.join(ROOT, "assets/js/grc-dataflow.js"), "utf8"))) fail("content", "no em or en dashes in grc-dataflow.js");
}

(async () => {
  await new Promise(ok => server.listen(PORT, ok));
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  try {
    console.log("Static checks"); staticChecks();
    console.log("Phone, dark theme"); await sweep(browser, "phone", devices["Pixel 7"], "night");
    console.log("Desktop, paper theme"); await sweep(browser, "desktop", { viewport: { width: 1366, height: 900 } }, "paper");
    console.log("Data flow canvas"); await dataflow(browser);
  } finally { await browser.close(); server.close(); }
  console.log(fails.length ? `\n${fails.length} problem(s) found.` : "\nAll checks passed.");
  process.exit(fails.length ? 1 : 0);
})();
