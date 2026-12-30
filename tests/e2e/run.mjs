/**
 * End-to-end checks against a production build.
 *
 *   npm run build && npm run test:e2e
 *
 * Starts `next start` on a free port unless BASE_URL is set. Uses the Playwright that is
 * already installed in the environment (`npm i -D playwright` locally if needed).
 * Screenshots are written to tests/e2e/screenshots (gitignored).
 */
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const SHOTS = path.join(ROOT, "tests/e2e/screenshots");
mkdirSync(SHOTS, { recursive: true });

const ROUTES = [
  "/",
  "/about",
  "/services",
  "/services/visual-branding",
  "/services/web-design-development",
  "/services/ai-automation",
  "/services/data-intelligence",
  "/studio",
  "/intelligence",
  "/works",
  "/works/bhoomi-builders",
  "/works/simplyes",
  "/works/automotive-intelligence",
  "/works/aiswarya-food-products",
  "/contact",
  "/privacy",
  "/terms",
];

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844, isMobile: true, hasTouch: true },
];

const GL_ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
// Messages from headless software rendering that are not application errors.
const IGNORED = [/GPU stall due to ReadPixels/, /THREE\.Clock: This module has been deprecated/, /WebGL.*Driver Message/];

let failures = 0;
const fail = (msg) => {
  failures++;
  console.log(`  ✗ ${msg}`);
};
const pass = (msg) => console.log(`  ✓ ${msg}`);

async function startServer() {
  if (process.env.BASE_URL) return { url: process.env.BASE_URL.replace(/\/$/, ""), stop() {} };
  const port = 3200 + Math.floor(Math.random() * 500);
  const child = spawn(process.execPath, [path.join(ROOT, "node_modules/next/dist/bin/next"), "start", "-p", String(port)], {
    cwd: ROOT,
    // No email credentials: the contact API must refuse to report success.
    env: { ...process.env, RESEND_API_KEY: "", CONTACT_TO_EMAIL: "", CONTACT_FROM_EMAIL: "" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const url = `http://localhost:${port}`;
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(url + "/robots.txt");
      if (r.ok) return { url, stop: () => child.kill() };
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  child.kill();
  throw new Error("server did not start");
}

async function checkPage(page, url, route, vp) {
  const errors = [];
  const onConsole = (m) => {
    if (m.type() === "error" && !IGNORED.some((re) => re.test(m.text()))) errors.push(m.text());
  };
  const onError = (e) => errors.push(`pageerror: ${e.message}`);
  const onResponse = (r) => {
    if (r.status() >= 400 && r.url().startsWith(url)) errors.push(`${r.status()} ${r.url()}`);
  };
  page.on("console", onConsole);
  page.on("pageerror", onError);
  page.on("response", onResponse);

  const res = await page.goto(url + route, { waitUntil: "load" });
  if (res.status() !== 200) fail(`${route} [${vp.name}] status ${res.status()}`);
  await page.waitForTimeout(1200);

  // scroll through the page so lazy images and scenes load
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += vp.height * 0.8) {
    await page.evaluate((v) => window.scrollTo(0, v), y);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(600);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 1) fail(`${route} [${vp.name}] horizontal overflow ${overflow}px`);

  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.currentSrc || img.src),
  );
  if (broken.length) fail(`${route} [${vp.name}] broken images: ${broken.join(", ")}`);

  const h1 = await page.locator("h1").count();
  if (h1 !== 1) fail(`${route} [${vp.name}] expected one h1, found ${h1}`);

  const deadButtons = await page.evaluate(() =>
    Array.from(document.querySelectorAll("a"))
      .filter((a) => !a.getAttribute("href") || a.getAttribute("href") === "#")
      .map((a) => a.textContent?.trim()),
  );
  if (deadButtons.length) fail(`${route} [${vp.name}] links without destination: ${deadButtons.join(", ")}`);

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(SHOTS, `${vp.name}${route === "/" ? "-home" : route.replace(/\//g, "-")}.png`) });

  if (errors.length) fail(`${route} [${vp.name}] console/network errors:\n      ${[...new Set(errors)].join("\n      ")}`);
  else pass(`${route} [${vp.name}]`);

  page.off("console", onConsole);
  page.off("pageerror", onError);
  page.off("response", onResponse);
}

async function checkLinks(url) {
  const seen = new Set();
  const res = await fetch(url + "/");
  const html = await res.text();
  const all = [];
  for (const route of ROUTES) {
    const h = await (await fetch(url + route)).text();
    for (const m of h.matchAll(/href="(\/[^"#?]*)"/g)) all.push(m[1]);
  }
  void html;
  for (const href of all) {
    if (seen.has(href) || href.startsWith("/_next") || /\.(png|svg|webp|ico)$/.test(href)) continue;
    seen.add(href);
    const r = await fetch(url + href, { redirect: "follow" });
    if (r.status >= 400) fail(`internal link ${href} → ${r.status}`);
  }
  pass(`${seen.size} unique internal links resolve`);
}

async function main() {
  const server = await startServer();
  const { url } = server;
  console.log(`Testing ${url}`);
  const browser = await chromium.launch({ args: GL_ARGS });
  try {
    for (const vp of VIEWPORTS) {
      console.log(`\nRoutes — ${vp.name}`);
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
      const page = await ctx.newPage();
      for (const r of ROUTES) await checkPage(page, url, r, vp);
      await ctx.close();
    }

    console.log("\nLinks, redirects, SEO");
    await checkLinks(url);
    for (const [from, to] of [
      ["/works/bhoomi.builders", "/works/bhoomi-builders"],
      ["/works/simplyes.de", "/works/simplyes"],
      ["/thank-you", "/contact"],
    ]) {
      const r = await fetch(url + from, { redirect: "manual" });
      const loc = r.headers.get("location") || "";
      if (r.status >= 300 && r.status < 400 && loc.endsWith(to)) pass(`redirect ${from} → ${to}`);
      else fail(`redirect ${from} expected → ${to}, got ${r.status} ${loc}`);
    }
    const nf = await fetch(url + "/does-not-exist");
    if (nf.status === 404 && (await nf.text()).includes("isn&#x27;t part of the system")) pass("custom 404");
    else fail(`custom 404 status ${nf.status}`);
    for (const p of ["/sitemap.xml", "/robots.txt", "/opengraph-image"]) {
      const r = await fetch(url + p);
      if (r.ok) pass(`${p} 200 (${r.headers.get("content-type")})`);
      else fail(`${p} → ${r.status}`);
    }
    const home = await (await fetch(url + "/")).text();
    for (const needle of ['application/ld+json', 'property="og:image"', 'rel="canonical"', "Building systems"]) {
      if (home.includes(needle)) pass(`home HTML contains ${needle}`);
      else fail(`home HTML missing ${needle}`);
    }

    console.log("\nSecurity headers, discovery and metadata");
    {
      const r = await fetch(url + "/");
      const csp = r.headers.get("content-security-policy") || "";
      if (["default-src 'self'", "object-src 'none'", "frame-ancestors 'self'", "base-uri 'self'"].every((d) => csp.includes(d))) pass("Content-Security-Policy set");
      else fail(`Content-Security-Policy missing or incomplete: ${csp}`);
      if ((r.headers.get("strict-transport-security") || "").includes("max-age=")) pass("Strict-Transport-Security set");
      else fail("Strict-Transport-Security missing");
      const home = await r.text();
      if (/rel="canonical" href="[^"]*vandlabs\.com\/?"/.test(home) && home.includes("WebSite")) pass("home has canonical and WebSite schema");
      else fail("home missing canonical or WebSite schema");

      const llms = await fetch(url + "/llms.txt");
      const llmsText = await llms.text();
      if (llms.ok && llmsText.startsWith("# VandLabs") && llmsText.includes("/services/visual-branding")) pass("/llms.txt served");
      else fail(`/llms.txt ${llms.status}`);

      const robotsTxt = (await (await fetch(url + "/robots.txt")).text()).toLowerCase();
      const missing = ["gptbot", "claudebot", "perplexitybot", "oai-searchbot"].filter((b) => !robotsTxt.includes(`user-agent: ${b}`));
      if (!missing.length && robotsTxt.includes("disallow: /api/")) pass("robots.txt names AI crawlers and blocks /api/");
      else fail(`robots.txt missing: ${missing.join(", ")}`);

      const studio = await (await fetch(url + "/studio")).text();
      if (studio.includes('property="og:image"')) pass("/studio has og:image");
      else fail("/studio missing og:image");

      const svc = await (await fetch(url + "/services/ai-automation")).text();
      const desc = svc.match(/name="description" content="([^"]*)"/)?.[1] ?? "";
      if (desc && desc.length <= 160) pass(`service description within SERP length (${desc.length})`);
      else fail(`service description length ${desc.length}`);
      if (svc.includes('"BreadcrumbList"')) pass("service page has BreadcrumbList");
      else fail("service page missing BreadcrumbList");

      const nf = await (await fetch(url + "/does-not-exist")).text();
      if (nf.includes("noindex") && !nf.includes('rel="canonical"')) pass("404 is noindex with no inherited canonical");
      else fail("404 page has a canonical or is indexable");
    }

    console.log("\nTablet layout");
    {
      const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: "reduce" });
      await page.goto(url + "/contact");
      const controlsFit = await page.locator("header .btn, form button[type=submit]").evaluateAll((controls) =>
        controls.length >= 2 && controls.every((el) => {
          const box = el.getBoundingClientRect();
          return box.width > 0 && box.left >= 0 && box.right <= window.innerWidth && el.scrollWidth <= el.clientWidth + 1;
        }),
      );
      if (controlsFit) pass("navigation and contact actions fit at 1024px");
      else fail("clipped navigation or contact action at 1024px");
      await page.close();
    }

    console.log("\nNavigation menu");
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await page.goto(url + "/", { waitUntil: "load" });
      await page.getByRole("button", { name: /open menu/i }).click();
      const dialog = page.getByRole("dialog");
      await dialog.waitFor({ state: "visible" });
      pass("menu opens as a dialog");
      await page.screenshot({ path: path.join(SHOTS, "mobile-menu.png") });
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
      pass("Escape closes the menu");
      await page.getByRole("button", { name: /open menu/i }).click();
      await dialog.getByRole("link", { name: /Work$/ }).click();
      await page.waitForURL(url + "/works");
      await dialog.waitFor({ state: "hidden" });
      pass("menu link navigates and closes");
      await ctx.close();
    }

    console.log("\nContact form");
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(url + "/contact", { waitUntil: "load" });
      await page.waitForTimeout(500);
      await page.getByRole("button", { name: /send enquiry/i }).click();
      await page.getByText("Please enter your full name.").waitFor();
      pass("server validation errors shown inline");
      await page.fill('[name="name"]', "Test Person");
      await page.fill('[name="email"]', "test@example.com");
      await page.selectOption('[name="service"]', { index: 1 });
      await page.selectOption('[name="budget"]', { index: 1 });
      await page.fill('[name="message"]', "We want to understand how automation could help our operations team.");
      await page.waitForTimeout(2600);
      await page.getByRole("button", { name: /send enquiry/i }).click();
      await page.getByRole("alert").getByText(/temporarily unavailable|couldn.t deliver/i).waitFor();
      const success = await page.getByText("Your message was delivered").count();
      if (success) fail("success shown although delivery is not configured");
      else pass("no false success when email delivery is unavailable");
      await page.screenshot({ path: path.join(SHOTS, "contact-unavailable.png") });
      await ctx.close();
    }
    {
      const post = (body) => fetch(url + "/api/contact", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `10.0.0.${Math.floor(Math.random() * 250)}` }, body: JSON.stringify(body) });
      const valid = { name: "Test", email: "a@b.co", service: "Not sure yet", budget: "Prefer to discuss", message: "x".repeat(30), startedAt: Date.now() - 10_000 };
      const bot = await post({ ...valid, website: "spam.example" });
      if (bot.status === 400) pass("honeypot submission rejected (400)");
      else fail(`honeypot status ${bot.status}`);
      const fast = await post({ ...valid, startedAt: Date.now() });
      if (fast.status === 400) pass("instant submission rejected (400)");
      else fail(`fast submission status ${fast.status}`);
      const bad = await post({ ...valid, email: "nope" });
      if (bad.status === 422) pass("invalid email rejected (422)");
      else fail(`invalid email status ${bad.status}`);
      const get = await fetch(url + "/api/contact");
      if (get.status === 405) pass("GET /api/contact → 405");
      else fail(`GET status ${get.status}`);
      const ip = { "content-type": "application/json", "x-forwarded-for": "10.9.9.9" };
      let last = 0;
      for (let i = 0; i < 6; i++) last = (await fetch(url + "/api/contact", { method: "POST", headers: ip, body: "{}" })).status;
      if (last === 429) pass("rate limit returns 429");
      else fail(`rate limit status ${last}`);

      // A client that rotates the left-most X-Forwarded-For hop must not escape the limit.
      const edge = `203.0.113.${Math.floor(Math.random() * 250) + 1}`;
      let spoofed = 0;
      for (let i = 0; i < 6; i++) {
        spoofed = (await fetch(url + "/api/contact", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": `${i + 1}.${i}.${i}.1, ${edge}` }, body: "{}" })).status;
      }
      if (spoofed === 429) pass("rotating client-supplied X-Forwarded-For cannot bypass the rate limit");
      else fail(`spoofed X-Forwarded-For bypassed the rate limit (last status ${spoofed})`);

      const oversized = await fetch(url + "/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": `198.51.100.${Math.floor(Math.random() * 250) + 1}` },
        body: JSON.stringify({ message: "x".repeat(25_000) }),
      });
      if (oversized.status === 413) pass("oversized contact payload rejected (413)");
      else fail(`oversized payload status ${oversized.status}`);
    }

    console.log("\nWithout WebGL");
    {
      const b2 = await chromium.launch({ args: ["--disable-webgl", "--disable-3d-apis"] });
      const page = await b2.newPage({ viewport: { width: 1440, height: 900 } });
      const errs = [];
      page.on("pageerror", (e) => errs.push(e.message));
      await page.goto(url + "/", { waitUntil: "load" });
      await page.waitForTimeout(1500);
      const canvases = await page.locator("canvas").count();
      const text = await page.getByRole("heading", { level: 1 }).textContent();
      if (canvases === 0 && text?.includes("Building systems") && !errs.length) pass("home renders fully with vector fallback");
      else fail(`no-WebGL: canvases=${canvases} errors=${errs.join("; ")}`);
      await page.screenshot({ path: path.join(SHOTS, "desktop-home-nowebgl.png") });
      await b2.close();
    }

    console.log("\nReduced motion");
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
      const page = await ctx.newPage();
      const errs = [];
      page.on("pageerror", (e) => errs.push(e.message));
      await page.goto(url + "/", { waitUntil: "load" });
      await page.waitForTimeout(1500);
      const lenis = await page.evaluate(() => document.documentElement.classList.contains("lenis"));
      if (!lenis && !errs.length) pass("smooth scrolling disabled, no errors");
      else fail(`reduced motion: lenis=${lenis} errors=${errs.join("; ")}`);
      await ctx.close();
    }
  } finally {
    await browser.close();
    server.stop();
  }
  console.log(failures ? `\n${failures} check(s) failed` : "\nAll e2e checks passed");
  process.exit(failures ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
