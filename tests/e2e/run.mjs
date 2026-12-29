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
import { mkdirSync, readFileSync } from "node:fs";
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
  "/products",
  "/products/automotive-intelligence",
  "/products/organizational-intelligence",
  "/products/sales-buddy",
  "/services/custom-software",
  "/contact",
  "/privacy",
  "/cookies",
  "/terms",
  "/accessibility",
];

/** Pages that open with a scene: every one has to work without WebGL, and to be readable without motion. */
const SCENES = ROUTES.filter((r) => r !== "/").concat("/a-page-that-is-not-there");

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844, isMobile: true, hasTouch: true },
];

const GL_ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
// Messages from headless software rendering that are not application errors.
const IGNORED = [/GPU stall due to ReadPixels/, /THREE\.Clock: This module has been deprecated/, /WebGL.*Driver Message/];

/** ONLY="routes,contact" runs just the parts whose names begin like that, so that slow ones can run side by side. */
const ONLY = (process.env.ONLY ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
const part = (name) => {
  const on = !ONLY.length || ONLY.some((o) => name.toLowerCase().startsWith(o));
  if (on) console.log(`\n${name}`);
  return on;
};

/** Does the same with every item of a list, a few at a time. */
const side = async (list, n, run) => {
  const left = [...list];
  await Promise.all(Array.from({ length: n }, async () => { while (left.length) await run(left.shift()); }));
};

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

/** A visitor who has answered the question about cookies already, so that it doesn't lie over what is looked at. */
async function visit(browser, url, options) {
  const ctx = await browser.newContext(options);
  await ctx.addCookies([{ name: "vl_choice", value: "1.0.0", url }]);
  return ctx;
}

/** Puts `selector` at the top of the window, plus `screens` further down, without the glide. */
const jump = (page, selector, screens = 0) =>
  page.evaluate(([s, n]) => {
    const y = document.querySelector(s).getBoundingClientRect().top + window.scrollY + n * window.innerHeight;
    if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  }, [selector, screens]);

/** The opening: Studio, whose letters stand for services, and Intelligence, which waits for a yes. */
async function checkOpening(browser, url) {
  const ctx = await visit(browser, url, { viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => { sessionStorage.setItem("vandlabs-welcome-v1", "1"); localStorage.setItem("vl-intro", "1"); });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url + "/", { waitUntil: "load" });
  await page.waitForFunction(() => document.documentElement.dataset.frontReady === "true", null, { timeout: 60_000 });
  const at = (part) => page.waitForFunction((p) => document.querySelector("[data-turn]").dataset.at === p, part, { timeout: 60_000 });
  const lit = (part) => page.waitForFunction((n) => [...document.querySelectorAll("[data-face] p")].some((p) => p.textContent.includes(n) && Number(getComputedStyle(p).opacity) > 0.9), part, { timeout: 30_000 });

  await jump(page, "[data-intro]", 0.9);
  await at("studio");
  const apps = page.locator("[data-face=studio]").getByRole("link", { name: "Mobile applications" });
  await apps.focus();
  await page.waitForFunction(() => document.querySelector("[data-turn]").dataset.turn === "4", null, { timeout: 30_000 });
  await lit("Apps for customers or field teams");
  if ((await apps.getAttribute("href")) === "/services/custom-software#mobile-apps") pass("each letter of Studio stands for a service, from the keyboard too");
  else fail(`the name leads to ${await apps.getAttribute("href")}`);
  await page.evaluate(() => document.activeElement?.blur());

  await jump(page, "[data-intro]", 3.6);
  await page.waitForFunction(() => document.querySelector("[data-turn]").dataset.asks === "yes", null, { timeout: 60_000 });
  await page.waitForTimeout(2500);
  const waits = await page.evaluate(() => [document.querySelector("[data-turn]").dataset.at, document.querySelector("[data-caption]").dataset.caption].join());
  await page.locator("[data-turn]").getByRole("button", { name: "Approve", exact: true }).last().click();
  await at("gone");
  await page.waitForFunction(() => document.querySelector("[data-caption]").dataset.caption === "sky", null, { timeout: 30_000 });
  if (waits === "approve,none") pass("Intelligence waits for a yes, and then becomes the city");
  else fail(`before the yes: ${waits}`);

  await jump(page, "[data-intro]", 2.7);
  await at("connect");
  pass("scrolling back up plays the opening backward");

  // the globe: the studio and Dubai are both in sight, and it can be turned by hand
  await jump(page, "[data-intro]", 6.9);
  const place = (name) => page.evaluate((n) => [...document.querySelectorAll("[data-intro] p")].find((p) => p.textContent === n)?.getBoundingClientRect().x, name);
  await page.waitForFunction(() => [...document.querySelectorAll("[data-intro] p")].filter((p) => ["Newark", "Dubai"].includes(p.textContent) && Number(p.parentElement.style.opacity) > 0.9).length === 2, null, { timeout: 60_000 });
  const { width, height } = page.viewportSize(), dubai = await place("Dubai");
  // the ball takes a press only once the globe has come up: move over it until the hand shows
  for (let i = 0; i < 100; i++) {
    await page.mouse.move(width * 0.5, height * 0.45);
    if (await page.evaluate(() => document.querySelector("[data-intro] canvas")?.style.cursor === "grab")) break;
    await page.waitForTimeout(100);
  }
  await page.mouse.down();
  await page.mouse.move(width * 0.36, height * 0.45, { steps: 8 });
  await page.waitForTimeout(400);
  const turned = dubai - (await place("Dubai"));
  await page.mouse.up();
  if (turned > 70) pass("the globe shows the studio and Dubai, and turns under the hand");
  else fail(`dragging the globe moved Dubai by ${turned} pixels`);

  await page.getByRole("button", { name: "Skip to what we do" }).click();
  await page.waitForFunction(() => Math.abs(document.querySelector("[data-stop=hero]").getBoundingClientRect().top) < 4, null, { timeout: 30_000 });
  pass("the opening can be skipped");
  if (errors.length) fail(`opening: ${[...new Set(errors)].join("; ")}`);
  await ctx.close();
}

/** The home page, used the way a visitor would. */
async function checkHome(browser, url) {
  const ctx = await visit(browser, url, { viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => { sessionStorage.setItem("vandlabs-welcome-v1", "1"); localStorage.setItem("vl-intro", "1"); });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url + "/", { waitUntil: "load" });

  // from the keyboard the headline's links are reached before anyone has scrolled to them
  await page.waitForTimeout(1500);
  const work = page.locator("[aria-labelledby=hero-title]").getByRole("link").first();
  await work.focus();
  await page.waitForFunction(() => { const r = document.activeElement?.getBoundingClientRect(); return r && r.top > 0 && r.bottom < window.innerHeight && Number(getComputedStyle(document.activeElement).opacity) > 0.9; }, null, { timeout: 15000 });
  pass("the keyboard brings the headline into view");

  await jump(page, "[aria-labelledby=divisions-title]", 0.4);
  await page.locator('[data-landed="true"]').waitFor({ timeout: 25000 });
  pass("the paper plane lands in the tree and lights it");

  // the five services: each link brings its own moment, and the words before it are gone
  const steps = page.locator("[aria-labelledby=statement-title] li[data-word]");
  const third = steps.filter({ hasText: "Custom Software" });
  await third.getByRole("link").focus();
  await page.waitForFunction(() => "on" in (document.activeElement?.closest("li")?.dataset ?? {}), null, { timeout: 25000 });
  if ((await steps.locator("xpath=self::*[@data-on]").count()) === 1) pass("one service at a time, and each can be reached with the keyboard");
  else fail("more than one text of the evening is shown at once");

  // the clients: the next card comes to the middle, and a pull brings the one before back
  await jump(page, "[aria-labelledby=clients-title]", 0.2);
  const row = page.getByRole("region", { name: "Clients and their projects" }), current = row.locator("[data-now]");
  const first = await current.getByRole("link").getAttribute("href");
  await row.getByRole("button", { name: "Next slide" }).click();
  const inMiddle = () => page.waitForFunction(() => {
    const card = document.querySelector("[data-slide][data-now]"), r = card.getBoundingClientRect(), stage = card.parentElement.getBoundingClientRect();
    return Math.abs(r.x + r.width / 2 - stage.x - stage.width / 2) < 2 && r.width > 280;
  }, null, { timeout: 25000 });
  await inMiddle();
  const second = await current.getByRole("link").getAttribute("href"), card = await current.boundingBox();
  await page.mouse.move(card.x + card.width * 0.4, card.y + card.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(card.x + card.width * 0.4 + 420, card.y + card.height * 0.5, { steps: 10 });
  await page.mouse.up();
  await page.waitForFunction((href) => document.querySelector("[data-slide][data-now] a").getAttribute("href") === href, first, { timeout: 25000 });
  await inMiddle();
  if (first !== second) pass("the client slides move on with a button and back with a pull");
  else fail("the client slides stayed where they were");

  // where to start: one side opens, the other steps back, and only the open one can be used
  await jump(page, "[aria-labelledby=start-title]", 0.2);
  const doors = page.locator("[aria-labelledby=start-title] article");
  await page.getByRole("button", { name: /^Open Studio/ }).click();
  await page.waitForFunction(() => { const [a, b] = [...document.querySelectorAll("[aria-labelledby=start-title] article")].map((d) => d.offsetWidth); return a > b * 2.8; }, null, { timeout: 25000 });
  const reach = async () => page.locator("[aria-labelledby=start-title] ul:not([inert]) a").evaluateAll((all) => all.map((a) => a.getAttribute("href")).join());
  const studio = await reach();
  await page.getByRole("button", { name: /^Open Intelligence/ }).click();
  await page.waitForFunction(() => { const [a, b] = [...document.querySelectorAll("[aria-labelledby=start-title] article")].map((d) => d.offsetWidth); return b > a * 2.8; }, null, { timeout: 25000 });
  if (studio === "/services/visual-branding,/services/web-design-development" && (await reach()) === "/services/ai-automation,/services/data-intelligence" && (await doors.count()) === 2) pass("each side opens with its two services, and the other steps back");
  else fail(`where to start showed ${studio}, then ${await reach()}`);

  await jump(page, "[data-stop=product]", 0.5);
  const parts = page.getByRole("list", { name: "Product screens" });
  await parts.getByRole("button", { name: "Money" }).click();
  await parts.locator('[aria-current="step"]').filter({ hasText: "Money" }).waitFor();
  const front = await page.locator("[data-stop=product] [data-at='0'] img").first().getAttribute("alt");
  if (/Money/.test(front ?? "")) pass("choosing a part of the product brings its screen to the front");
  else fail(`the front screen is ${front}`);

  await jump(page, "[aria-labelledby=org-intelligence-title]");
  const life = page.locator("[aria-labelledby=org-intelligence-title] figure");
  await life.locator("button:enabled").first().waitFor({ timeout: 25000 });
  await life.getByRole("button", { name: "Send back" }).click();
  await life.getByText("Sent back for more evidence.").waitFor();
  await jump(page, "[aria-labelledby=org-intelligence-title]");
  await life.locator("button:enabled").first().waitFor({ timeout: 25000 });
  await life.getByRole("button", { name: "Approve" }).click();
  await life.getByText("Approved, so it carries on.").waitFor();
  pass("the decision waits for a person, who can send it back or approve it");

  await jump(page, "[aria-labelledby=presence-title]", 0.4);
  // the day comes to rest at its own pace, so wait until the clocks stand still
  const times = async () => {
    for (let last = "", i = 0; i < 40; i++) {
      const all = await page.locator("[aria-labelledby=presence-title] time").allTextContents();
      if (all.join() === last && /\d/.test(last)) return all;
      last = all.join();
      await page.waitForTimeout(700);
    }
    throw new Error("the clocks never came to rest");
  };
  const slider = page.getByRole("slider", { name: "Move the time in both places" });
  const now = await times();
  await slider.focus();
  await page.keyboard.press("PageUp");
  const back = page.getByRole("button", { name: "Back to now" });
  await back.waitFor({ timeout: 15000 });
  const later = await times();
  await back.click();
  await back.waitFor({ state: "hidden", timeout: 15000 });
  const again = await times(), minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  if (later.every((t, i) => t !== now[i]) && again.every((t, i) => (minutes(t) - minutes(now[i]) + 1440) % 1440 < 10)) pass("both clocks move through the day together, and come back to now");
  else fail(`the clocks went from ${now} to ${later} and back to ${again}`);

  // what each client said is written on the picture beside it, and it is all there to read
  let written = 0;
  for (const thing of ["house", "check"]) {
    await jump(page, `[data-voice=${thing}]`, thing === "house" ? 0 : 0.05);
    await page.locator(`[data-voice=${thing}][data-read=all] [data-state=drawn]`).waitFor({ timeout: 25000 });
    written += await page.locator(`[data-voice=${thing}] [data-w]`).evaluateAll((all) => (all.every((w) => Number(getComputedStyle(w).opacity) > 0.95) ? 1 : 0));
  }
  if (written === 2) pass("what the clients said is read to the end, and written on what they do");
  else fail("a client's words are not fully shown");

  if (errors.length) fail(`home page: ${[...new Set(errors)].join("; ")}`);
  await ctx.close();
}

/** The three product pages and their overview, used the way a visitor would. */
async function checkProducts(browser, url) {
  const ctx = await visit(browser, url, { viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const settled = (f, arg) => page.waitForFunction(f, arg, { timeout: 20_000 });

  await page.goto(url + "/products", { waitUntil: "load" });
  const names = page.getByRole("navigation", { name: "Our products" }).getByRole("link");
  const hrefs = await names.evaluateAll((a) => a.map((e) => e.getAttribute("href")));
  if (hrefs.join() === "/products/automotive-intelligence,/products/organizational-intelligence,/products/sales-buddy") pass("the overview leads to all three products");
  else fail(`overview links: ${hrefs.join()}`);
  await settled(() => [...document.querySelectorAll('nav[aria-label="Our products"] a')].every((a) => Number(getComputedStyle(a).opacity) > 0.95));
  await jump(page, "main", 1.6);
  await settled(() => document.querySelector("section[data-at]")?.dataset.at === "0");
  pass("scrolling comes up close to the first product");

  await page.goto(url + "/products/automotive-intelligence", { waitUntil: "load" });
  await jump(page, "#ageing");
  const days = page.getByRole("slider", { name: "Days in stock" });
  await days.fill("20");
  await page.locator("#ageing").getByRole("heading", { name: "Nothing to do" }).waitFor();
  await days.fill("45");
  await page.locator("#ageing").getByRole("heading", { name: "Review price" }).waitFor();
  pass("the car ages by the product's rules");
  await jump(page, "#rooms", 0.75);
  await page.locator('button:has([data-room="cars"])').click();
  const room = page.getByRole("dialog");
  await room.waitFor({ state: "visible" });
  const first = await room.getByRole("heading").textContent();
  await page.keyboard.press("ArrowRight");
  await settled((n) => document.querySelector("#walk-name")?.textContent !== n, first);
  await page.keyboard.press("Escape");
  await room.waitFor({ state: "hidden" });
  pass("a screen opens, turns to the next one and closes");

  await page.goto(url + "/products/organizational-intelligence", { waitUntil: "load" });
  await jump(page, 'button[aria-label="Approve, as Noah"]', -0.6);
  await page.getByRole("button", { name: "Approve, as Noah" }).click();
  await page.getByText("Noah said yes").waitFor();
  pass("nothing goes on before it is approved");

  await page.goto(url + "/products/sales-buddy", { waitUntil: "load" });
  await jump(page, "#talk");
  const log = page.getByRole("log");
  const say = async (text, answer) => {
    await page.getByLabel("Say something to Aria").fill(text);
    await page.keyboard.press("Enter");
    await log.getByText(answer).first().waitFor();
    await settled(() => !document.querySelector('[role="log"]').textContent.includes("Aria is listening"));
  };
  await say("How much is it?", /starts from Rs/);
  await say("The first one works", /Booked: /);
  pass("Aria answers and books a meeting");
  await page.getByRole("button", { name: "Start again" }).click();
  await say("Please don't call me again", /won’t call this number again/);
  pass("Aria stops when she is asked to");
  if (errors.length) fail(`product pages: ${[...new Set(errors)].join("; ")}`);

  await page.goto(url + "/works", { waitUntil: "load" });
  await page.locator("#everything").getByRole("link", { name: /Sales Buddy/ }).first().click();
  await page.waitForURL(url + "/products/sales-buddy");
  pass("a product in the list of work opens its page");
  await ctx.close();
}

/** The parts of the service pages a visitor can try, and the way from there into the first message. */
async function checkServices(browser, url) {
  const ctx = await visit(browser, url, { viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const open = async (slug) => {
    await page.goto(`${url}/services/${slug}`, { waitUntil: "load" });
    // a visitor's change made before the page has loaded its scripts is lost; wait as a visitor would
    await page.waitForLoadState("networkidle");
    await jump(page, "#try", 0.3);
    return page.locator("#try");
  };

  let part = await open("web-design-development");
  // the page shows by itself that it can be pulled, but never against somebody who already has
  await part.getByRole("slider", { name: "Width" }).fill("400");
  await part.getByRole("img", { name: /400 pixels wide/ }).waitFor();
  await part.getByRole("textbox").first().fill("We fix it by Friday");
  await page.waitForTimeout(1500);
  await part.getByRole("img", { name: /400 pixels wide.*We fix it by Friday/s }).waitFor({ timeout: 2000 });
  await part.getByRole("radio", { name: "As it was" }).check();
  await part.getByRole("img", { name: /old website/ }).waitFor();
  pass("the sample page can be pulled, rewritten and compared with the old one");

  part = await open("custom-software");
  for (const step of ["Put it in work", "The boxes are ready", "Send them"]) await part.getByRole("button", { name: step }).click();
  await part.getByText("Nobody typed anything.").waitFor();
  pass("moving one card does the rest");

  part = await open("ai-automation");
  for (let i = 0; i < 4; i++) await part.locator("article:not([aria-hidden=true]) button").first().click();
  await part.getByText(/That is how long you just took/).waitFor();
  pass("four prepared answers wait for a yes");

  part = await open("data-intelligence");
  const answer = part.locator("p[aria-live]");
  const before = await answer.textContent();
  const paid = part.getByRole("checkbox", { name: "are paid" });
  await paid.setChecked(!(await paid.isChecked()));
  await page.waitForFunction((t) => document.querySelector("#try p[aria-live]").textContent !== t, before);
  pass("a changed question changes the answer");

  part = await open("visual-branding");
  await part.getByLabel("Your business").fill("Lantern");
  await part.getByText(/is easy to read: a contrast of/).waitFor();
  await part.locator('[role="img"][aria-label*="Lantern"], [role="img"][aria-label*="one mark"]').first().waitFor();
  pass("a name is put on every piece");

  await jump(page, "#familiar", -0.1);
  const marks = page.locator("#familiar label");
  await marks.nth(0).click();
  await marks.nth(2).click();
  await page.locator("#familiar").getByRole("link", { name: "Tell us about it" }).click();
  await page.waitForURL(/\/contact\?service=visual-branding&said=0\.2/);
  await page.waitForFunction(() => document.querySelector('[name="message"]')?.value.startsWith("This sounds like us:"));
  const begun = await page.evaluate(() => [document.querySelector('[name="service"]').value, document.querySelector('[name="message"]').value.split("\n– ").length - 1]);
  if (begun[0] && begun[1] === 2) pass("what was marked becomes the start of the message");
  else fail(`the message begins with ${JSON.stringify(begun)}`);
  if (errors.length) fail(`service pages: ${[...new Set(errors)].join("; ")}`);
  await ctx.close();
}

/** The search, from the button to the page it leads to, and what stands behind it. */
async function checkSearch(browser, url) {
  const ctx = await visit(browser, url, { viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url + "/about", { waitUntil: "load" });
  await page.waitForLoadState("networkidle");
  const sheet = page.getByRole("dialog", { name: "Search" }), rows = sheet.getByRole("listitem").getByRole("link");
  const look = async (text) => {
    await sheet.waitFor({ state: "visible" });
    await sheet.getByRole("textbox").fill(text);
    await rows.first().waitFor();
  };
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await look("design");
  const first = await rows.allTextContents();
  await sheet.getByRole("button", { name: /^Show \d+ more/ }).click();
  await page.waitForFunction((n) => document.querySelectorAll("dialog[open] ol li").length > n, first.length);
  const all = await rows.allTextContents();
  if (first.length === 8 && all.length === 16 && new Set(all).size === 16 && (await rows.nth(8).evaluate((e) => e === document.activeElement))) pass("results come a page at a time, and reading goes on where the new ones begin");
  else fail(`search pages: ${first.length} then ${all.length}`);
  await page.keyboard.press("Escape");
  await sheet.waitFor({ state: "hidden" });
  await page.keyboard.press("/");
  await look("brand strategy");
  await page.keyboard.press("Enter");
  await page.waitForURL(url + "/services/visual-branding#brand-strategy");
  await page.waitForFunction(() => { const r = document.getElementById("brand-strategy")?.getBoundingClientRect(); return r && r.top > -5 && r.top < innerHeight * 0.75; });
  if (await sheet.count()) fail("the search stays open over the page it led to");
  else pass("from the keyboard straight to the part of the page that was meant");
  await page.waitForLoadState("networkidle");
  for (const from of ["another page", "the page itself"]) {
    await page.keyboard.press("Control+k");
    await look("seatlock");
    await rows.first().click();
    await page.getByRole("dialog", { name: "SeatLock" }).waitFor({ state: "visible" });
    await page.keyboard.press("Escape");
    await page.getByRole("dialog", { name: "SeatLock" }).waitFor({ state: "hidden" });
    await page.waitForFunction(() => window.location.hash === "", null, { timeout: 3000 });
    pass(`a project opens from ${from}`);
  }
  await page.keyboard.press("/");
  await sheet.waitFor({ state: "visible" });
  await page.route("**/api/search**", (r) => r.abort());
  await sheet.getByRole("textbox").fill("data");
  await sheet.getByRole("alert").getByText(/check your connection/).waitFor();
  await page.unroute("**/api/search**");
  await sheet.getByRole("button", { name: "Try again" }).click();
  await rows.first().waitFor();
  pass("a search that could not be answered says so, and can be tried again");
  if (errors.length) fail(`search: ${[...new Set(errors)].join("; ")}`);
  await ctx.close();

  // the API behind it
  const from = (ip) => ({ headers: { "x-forwarded-for": ip } }), me = `10.1.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;
  const get = async (q, ip = me) => { const r = await fetch(`${url}/api/search?${q}`, from(ip)); return { status: r.status, headers: r.headers, json: await r.json() }; };
  const one = await get("q=design"), two = await get("q=design&page=2"), beyond = await get("q=design&page=99"), three = await get("q=Design%20&size=3");
  const pages = one.json.items.length === 8 && two.json.items.length === 8 && one.json.total === two.json.total && one.json.pages === Math.ceil(one.json.total / 8) && !two.json.items.some((i) => one.json.items.some((j) => j.href === i.href && j.title === i.title)) && beyond.json.items.length === 0 && three.json.items.length === 3 && three.json.items[0].href === one.json.items[0].href;
  if (pages && /s-maxage=21600/.test(one.headers.get("cache-control") ?? "")) pass("the API answers in pages, and lets the CDN keep them");
  else fail(`API pages: ${JSON.stringify([one.json.total, one.json.pages, one.json.items.length, two.json.items.length, one.headers.get("cache-control")])}`);
  const wrong = await Promise.all(["", "q=a", `q=${"x".repeat(81)}`, "q=design&page=0", "q=design&size=900"].map((q) => get(q)));
  if (wrong.every((r) => r.status === 400 && r.json.error && r.headers.get("cache-control") === "no-store")) pass("a question that makes no sense is refused (400)");
  else fail(`API refusals: ${wrong.map((r) => r.status)}`);
  const busy = `10.2.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`, many = await Promise.all(Array.from({ length: 61 }, () => get("q=logo", busy)));
  if (many.filter((r) => r.status === 200).length === 60 && Number(many.find((r) => r.status === 429)?.headers.get("retry-after")) > 0 && (await get("q=logo")).status === 200) pass("whoever asks more than 60 times a minute waits (429), nobody else does");
  else fail(`API limit: ${many.filter((r) => r.status === 200).length} of 61 answered`);
}

/** An enquiry from the first word to the finished brief, and everything that can be done with it. */
async function checkConnect(browser, url) {
  const source = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
  const words = "We want to understand how automation could help our operations team.";
  const make = (page) => page.getByRole("button", { name: "Make my project brief" }).click();
  const drawn = (page) => page.locator("[data-brief] [data-state=ready]").waitFor({ timeout: 20000 });
  /** a page that notes every request that is not for a file of this site, and every error */
  const open = async (options, mock) => {
    const ctx = await visit(browser, url, { viewport: { width: 1440, height: 900 }, ...options });
    await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: url });
    if (mock) await ctx.addInitScript(mock);
    const page = await ctx.newPage(), wrong = [];
    page.on("pageerror", (e) => wrong.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !IGNORED.some((re) => re.test(m.text()))) wrong.push(m.text()); });
    page.on("request", (r) => { if (r.method() !== "GET" || r.url().includes("/api/") || (!r.url().startsWith(url) && !/^(blob|data):/.test(r.url()))) wrong.push(`${r.method()} ${r.url()}`); });
    return { ctx, page, wrong };
  };
  const quick = async (page) => {
    await page.fill('[name="name"]', "Test Person");
    await page.fill('[name="phone"]', "+44 20 7946 0000");
    await page.fill('[name="message"]', words);
  };
  const axe = async (page, what) => {
    await page.evaluate(source);
    const found = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] })).violations.map((v) => `${v.id}: ${v.nodes[0].target.join(" ")}`));
    if (found.length) fail(`${what}: ${found.join("; ")}`); else pass(`${what} has no findings (axe)`);
  };

  await Promise.all([
    (async () => { // with motion: the letter flies, and nothing claims to be sent
      const { ctx, page, wrong } = await open();
      await page.goto(url + "/contact?service=ai-automation", { waitUntil: "load" });
      await page.waitForFunction(() => document.querySelector("form[data-post]")?.dataset.post === "", null, { timeout: 15000 });
      if ((await page.locator('[name="service"]').inputValue()) === "AI Engineering and Automation") pass("the service comes along from its page"); else fail("the service is not chosen");
      await make(page);
      await page.getByText("Please enter your name.").waitFor();
      if (await page.evaluate(() => document.activeElement.id === "letter-name")) pass("what is missing is said, and has the focus"); else fail("the focus is not on the first error");
      await quick(page);
      await make(page);
      await page.locator("body > canvas[aria-hidden]").waitFor({ state: "attached" });
      pass("the letter folds and flies");
      await drawn(page);
      const said = await page.locator("[data-brief]").innerText();
      if (/Nothing has been sent/.test(said) && !/delivered|was sent|on its way|submitted|received/i.test(said)) pass("nothing claims that the brief was sent"); else fail(`the brief says: ${said.slice(0, 200)}`);
      if (await page.evaluate(() => document.activeElement.id === "brief-ready")) pass("the focus is on the finished brief"); else fail("the focus is lost after the flight");
      const wa = new URL(await page.getByRole("link", { name: "Continue to WhatsApp" }).getAttribute("href")), mail = await page.getByRole("link", { name: "Email enquiry" }).getAttribute("href");
      if (wa.host === "wa.me" && wa.searchParams.get("text").includes(words) && mail.startsWith("mailto:hello@vandlabs.com?subject=") && decodeURIComponent(mail).includes(words)) pass("WhatsApp and email carry the message"); else fail(`links: ${wa} ${mail}`);
      if ((await page.locator('[data-brief] a[href^="tel:"]').getAttribute("href")) === "tel:+917907380419") pass("the phone link is right"); else fail("phone link");
      await page.getByRole("button", { name: "Copy WhatsApp message" }).click();
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      if (copied === wa.searchParams.get("text")) pass("the copied message is the one in the link"); else fail("copy differs");
      const [png] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download PNG" }).click()]), bytes = readFileSync(await png.path());
      if (/^VandLabs-Project-Brief-VL-INT-\w{5}\.png$/.test(png.suggestedFilename()) && bytes.readUInt32BE(16) === 1080 && bytes.readUInt32BE(20) > 1400) pass(`the picture is a PNG, 1080 by ${bytes.readUInt32BE(20)}`); else fail(`picture ${png.suggestedFilename()}`);
      const [pdf] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download PDF" }).click()]);
      if (readFileSync(await pdf.path()).subarray(0, 5).toString() === "%PDF-") pass("the PDF is a PDF"); else fail("PDF");
      const ref = /VL-INT-\w{5}/.exec(copied)[0];
      await page.getByRole("button", { name: "Edit details" }).click();
      if ((await page.locator('[name="message"]').inputValue()) === words) pass("editing brings everything back"); else fail("editing lost the letter");
      await page.fill('[name="message"]', "Something else entirely, after a second thought.");
      await make(page);
      await drawn(page);
      const text = await page.locator("[data-brief] pre").textContent();
      if (text.includes("second thought") && !text.includes(words) && text.includes(ref)) pass("the brief is made again, under the same reference"); else fail("the edited brief is wrong");
      await page.getByRole("button", { name: "Start a new enquiry" }).click();
      if ((await page.locator('[name="message"]').inputValue()) === "") pass("a new enquiry starts empty"); else fail("the old words stay");
      if (wrong.length) fail(`requests or errors: ${wrong.join("; ")}`); else pass("no server is asked, and there are no errors");
      await ctx.close();
    })(),
    (async () => { // the pages, on a phone that can share, without a connection at the end
      const { ctx, page, wrong } = await open({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" }, () => {
        window.shared = [];
        Object.defineProperty(navigator, "canShare", { value: (d) => !!d?.files?.length });
        Object.defineProperty(navigator, "share", { value: (d) => { window.shared.push({ name: d.files[0].name, type: d.files[0].type, size: d.files[0].size, active: navigator.userActivation.isActive }); return window.shared.length === 1 ? Promise.reject(new DOMException("", "AbortError")) : Promise.resolve(); } });
      });
      await page.goto(url + "/contact?like=simplyes", { waitUntil: "load" });
      await page.getByText("Inspired by our work for SimplYes.").waitFor();
      await page.getByRole("button", { name: "Add more detail" }).click();
      const next = () => page.getByRole("button", { name: "Next page" }).click();
      await page.locator("#d-name").waitFor();
      await axe(page, "the first page of the detailed brief");
      await next();
      await page.getByText("Please leave an email address or a phone number.").waitFor();
      await page.fill("#d-name", "Test Person"); await page.fill("#d-email", "test@example.com"); await next();
      await page.getByLabel("Website Design and Development", { exact: true }).check();
      await axe(page, "the page of services"); await next();
      await page.fill("#d-message", words);
      const shop = page.getByRole("group", { name: "What does the shop need?" }), before = await shop.count();
      await page.getByLabel("Online shop", { exact: true }).check();
      if (!before && (await shop.count())) pass("questions follow the answers"); else fail("the question about the shop");
      await axe(page, "the page of questions");
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (wide > 1) fail(`the pages are ${wide}px too wide on a phone`); else pass("the pages fit a small phone");
      await next(); await axe(page, "the page of preferences");
      await make(page); await drawn(page); await axe(page, "the finished brief");
      const share = page.getByRole("button", { name: "Share project brief" });
      await share.click(); await page.getByText("Sharing was closed. Your brief is still here.").waitFor();
      await share.click(); await page.getByText("Handed over to the app you chose.").waitFor();
      const [one] = await page.evaluate(() => window.shared);
      if (one.type === "image/png" && one.size > 50000 && one.active && /VL-WEB/.test(one.name)) pass("the picture is shared straight from the click, and a cancelled share is not a success"); else fail(`shared: ${JSON.stringify(one)}`);
      await page.getByRole("button", { name: "Enlarge your project brief" }).click();
      await page.getByRole("dialog", { name: "Your project brief" }).waitFor();
      await page.keyboard.press("Escape");
      if (await page.evaluate(() => !document.querySelector("dialog[open]") && document.activeElement.getAttribute("aria-label") === "Enlarge your project brief")) pass("Escape closes the large picture and gives the focus back"); else fail("the large picture");
      const text = await page.locator("[data-brief] pre").textContent();
      if (text.includes("SimplYes (VandLabs case study)") && text.includes("Online shop")) pass("the case study and the answers are in the brief"); else fail("the brief lacks answers");
      if (await page.evaluate(() => !Object.keys(localStorage).length)) pass("nothing is kept on the device without a yes"); else fail("something is kept");
      if (wrong.length) fail(`requests or errors: ${wrong.join("; ")}`);
      await ctx.close();
    })(),
    (async () => { // where a brief can't be opened, the visitor is not left alone
      const { ctx, page } = await open({ reducedMotion: "reduce" });
      await page.goto(url + "/contact", { waitUntil: "load" });
      await page.waitForTimeout(600);
      await ctx.setOffline(true);
      await page.selectOption('[name="service"]', { label: "Not sure yet" });
      await quick(page); await make(page);
      await page.getByText("This part of the page did not load.").waitFor();
      pass("without a connection the page says so and offers the email address");
      await ctx.close();
      for (const [route, to] of [["/services/ai-automation", "service=ai-automation"], ["/products/sales-buddy", "service=sales-buddy"], ["/works/bhoomi-builders", "like=bhoomi-builders"], ["/studio", "division=studio"], ["/intelligence", "division=intelligence"]]) {
        if ((await (await fetch(url + route)).text()).includes(`href="/contact?${to}"`)) pass(`${route} says where the visitor comes from`); else fail(`${route} has no link with ${to}`);
      }
    })(),
  ]);
}

/** The question about cookies: what is kept before, after a yes, and after it has been taken back. */
async function checkCookies(browser, url) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const kept = async () => ({ cookies: (await ctx.cookies()).map((c) => `${c.name}=${c.value}`).join(), letter: await page.evaluate(() => localStorage.getItem("vl-letter")), other: await page.evaluate(() => Object.keys(localStorage).filter((k) => k !== "vl-letter").join()) });
  const ask = page.getByRole("dialog", { name: "Cookies" }), message = page.locator('[name="message"]');
  await page.goto(url + "/contact", { waitUntil: "load" });
  await ask.waitFor();
  const look = (name) => ask.getByRole("button", { name }).evaluate((e) => { const c = getComputedStyle(e), r = e.getBoundingClientRect(); return [c.backgroundColor, c.color, c.fontSize, c.fontWeight, Math.round(r.height)].join(); });
  if ((await look("Accept all")) === (await look("Only necessary"))) pass("yes and no take one click each, and look the same");
  else fail(`yes and no differ: ${await look("Accept all")} and ${await look("Only necessary")}`);
  await message.fill("Orders come in by phone, and every week something gets lost.");
  const before = await kept();
  if (!before.cookies && !before.letter && !before.other) pass("nothing is kept before there is an answer");
  else fail(`kept without a yes: ${JSON.stringify(before)}`);

  await ask.getByRole("button", { name: "Accept all" }).click();
  await ask.waitFor({ state: "hidden" });
  await page.getByText("Thank you. You can change this").waitFor();
  await page.goto(url + "/contact?service=ai-automation", { waitUntil: "load" });
  await page.getByText("Your letter from last time.").waitFor();
  await page.waitForTimeout(3500);
  const back = [await message.inputValue(), await page.locator('[name="service"]').inputValue()];
  if (back[0].startsWith("Orders come in") && back[1] === "AI Engineering and Automation" && !(await ask.count())) pass("with a yes, a letter that was begun is there again, and nobody is asked twice");
  else fail(`after a yes: ${JSON.stringify(back)}, asked again: ${await ask.count()}`);
  await page.getByRole("button", { name: "Start with a blank sheet" }).click();
  if ((await message.inputValue()) === "" && !(await kept()).letter) pass("a blank sheet forgets the old letter");
  else fail("the old letter stays");

  await message.fill("Something else that is kept for now.");
  await page.getByRole("button", { name: "Cookie settings" }).click();
  await ask.getByRole("switch", { name: /Preferences/ }).uncheck();
  await ask.getByRole("button", { name: "Save my choice" }).click();
  await ask.waitFor({ state: "hidden" });
  const after = await kept();
  if (/vl_choice=1\.0\.\d/.test(after.cookies) && !after.letter) pass("what is taken back at the foot of the page is deleted at once");
  else fail(`after taking it back: ${JSON.stringify(after)}`);
  await page.goto(url + "/cookies", { waitUntil: "load" });
  await page.getByText(/^On this device you accepted/).waitFor();
  await ctx.close();

  const quiet = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await quiet.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
  const calm = await quiet.newPage();
  await calm.goto(url + "/terms", { waitUntil: "load" });
  await calm.waitForTimeout(4500);
  if (await calm.getByRole("dialog", { name: "Cookies" }).count()) fail("a browser that says no is asked all the same");
  else pass("a browser that already says no (Global Privacy Control) is not asked");
  await quiet.close();
  if (errors.length) fail(`cookies: ${[...new Set(errors)].join("; ")}`);
}

/** Automatic checks (axe, WCAG 2.2 A and AA) on every page. */
async function checkAxe(browser, url) {
  const source = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
  await side(ROUTES.concat("/a-page-that-is-not-there"), 3, async (route) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
    // on one page with the question about cookies over it
    if (route !== "/terms") await ctx.addCookies([{ name: "vl_choice", value: "1.0.0", url }]);
    const page = await ctx.newPage();
    await page.goto(url + route, { waitUntil: "load" });
    if (route === "/terms") await page.getByRole("dialog", { name: "Cookies" }).waitFor();
    await page.waitForTimeout(700);
    await page.evaluate(source);
    const found = await page.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] })).violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].target.join(" ")}`));
    if (found.length) fail(`${route}: ${found.join("; ")}`);
    else pass(`${route} has no findings`);
    await ctx.close();
  });
}

/** Walks through every page with the Tab key: whatever has the focus has to be in sight, on top, and look different for it. */
async function checkKeyboard(url) {
  const flat = await chromium.launch({ args: ["--disable-webgl", "--disable-3d-apis"] });
  await side(ROUTES.concat("/a-page-that-is-not-there"), 4, async (route) => {
    const ctx = await visit(flat, url, { viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript(() => sessionStorage.setItem("vandlabs-welcome-v1", "1"));
    const page = await ctx.newPage();
    await page.goto(url + route, { waitUntil: "load" });
    await page.waitForTimeout(1200);
    // the bar and the foot are the same everywhere: once is enough
    const whole = route === "/about";
    if (!whole) await page.evaluate(() => document.querySelector("main").focus({ preventScroll: true }));
    const lost = [];
    let n = 0;
    for (; n < 250; n++) {
      await page.keyboard.press("Tab");
      const at = await page.evaluate(async (all) => {
        const e = document.activeElement;
        if (!e || e === document.body || e.dataset.walked || (!all && !e.closest("main"))) return null;
        e.dataset.walked = "1";
        // a field that is drawn by hand lies unseen over its drawing, or beside it
        const field = e.matches("input, select, textarea"), drawn = () => {
          const own = getComputedStyle(e);
          return field && (Number(own.opacity) < 0.1 || e.offsetWidth < 4 || own.appearance === "none") ? (e.closest("label") ?? document.querySelector(`label[for="${e.id}"]`) ?? e.parentElement) : e;
        };
        const look = () => {
          const box = drawn(), r = box.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 200);
          let faint = 1;
          for (let p = box; p; p = p.parentElement) faint *= Number(getComputedStyle(p).opacity);
          if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return "out of sight";
          if (faint < 0.5 || getComputedStyle(box).visibility !== "visible") return "invisible";
          const top = document.elementFromPoint(x, y);
          if (!top || !(box.contains(top) || top.contains(box) || box.parentElement.contains(top))) return `under ${top?.tagName} ${String(top?.className).slice(0, 40)}`;
          return "";
        };
        let why = look();
        for (let t = 0; why && t < 3000; t += 60) { await new Promise((r) => setTimeout(r, 60)); why = look(); }
        const c = getComputedStyle(e), r = drawn().getBoundingClientRect();
        return {
          name: (e.getAttribute("aria-label") || e.textContent || e.getAttribute("name") || e.closest("label")?.textContent || e.tagName).trim().slice(0, 34),
          why,
          marked: (c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0) || c.boxShadow !== "none",
          clip: { x: Math.max(0, r.left - 24), y: Math.max(0, r.top - 12), width: Math.max(24, Math.min(1280 - Math.max(0, r.left - 24), r.width + 48)), height: Math.max(24, Math.min(800 - Math.max(0, r.top - 12), r.height + 24)) },
        };
      }, whole);
      if (at === null) break;
      if (!at.why && !at.marked) {
        // no outline: then it has to look different in some other way
        const shot = () => page.screenshot({ clip: at.clip, animations: "disabled" }), on = await shot();
        await page.evaluate(() => { window.walked = document.activeElement; window.walked.blur(); });
        await page.waitForTimeout(350);
        if (on.equals(await shot())) at.why = "looks the same with and without the focus";
        await page.evaluate(() => window.walked.focus({ preventScroll: true }));
      }
      if (at.why) lost.push(`${at.name}: ${at.why}`);
    }
    if (lost.length) fail(`${route}: ${lost.length} of ${n}: ${lost.slice(0, 8).join("; ")}`);
    else pass(`${route}: all ${n} places can be reached and seen`);
    await ctx.close();
  });
  await flat.close();
}

/** Scenes whose code never arrives (a bad connection, or an update of the site while a page was open) must not take the page along. */
async function checkMissing(browser, url) {
  await side(["/", "/studio", "/intelligence", "/products", "/products/sales-buddy", "/contact"], 3, async (route) => {
    const ctx = await visit(browser, url, { viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript(() => sessionStorage.setItem("vandlabs-welcome-v1", "1"));
    const page = await ctx.newPage(), first = new Set([...(await (await fetch(url + route)).text()).matchAll(/\/_next\/static\/[^"'\\]+\.js/g)].map((m) => m[0]));
    let missing = 0;
    await page.route("**/_next/static/**/*.js", (r) => { if (first.has(new URL(r.request().url()).pathname)) return r.continue(); missing++; return r.abort(); });
    await page.goto(url + route, { waitUntil: "load" });
    await page.waitForTimeout(2500);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let i = 1; i <= 12; i++) { await page.evaluate((y) => window.scrollTo(0, y), (height * i) / 12); await page.waitForTimeout(150); }
    if (missing && (await page.locator("h1").count()) === 1 && !(await page.getByText("Something broke").count())) pass(`${route} stands without the ${missing} files that did not arrive`);
    else fail(`${route} without its scenes: ${missing} files held back, ${await page.locator("h1").first().textContent()}`);
    await ctx.close();
  });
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
      if (!part(`Routes — ${vp.name}`)) continue;
      const ctx = await visit(browser, url, { viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
      const page = await ctx.newPage();
      for (const r of ROUTES) await checkPage(page, url, r, vp);
      await ctx.close();
    }

    if (part("Links, redirects, SEO")) {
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
      if (nf.status === 404 && (await nf.text()).includes("This page isn’t here")) pass("custom 404");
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
    }

    if (part("Navigation menu")) {
      const ctx = await visit(browser, url, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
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

      const wide = await visit(browser, url, { viewport: { width: 1280, height: 800 } });
      const desk = await wide.newPage();
      await desk.goto(url + "/terms", { waitUntil: "load" });
      const button = desk.getByRole("button", { name: "Expertise", exact: true });
      const open = () => button.getAttribute("aria-expanded");
      await button.click();
      await desk.waitForTimeout(900);
      const kept = await open();
      await button.click();
      const closed = await open();
      await desk.keyboard.press("Enter");
      if ([kept, closed, await open()].join() === "true,false,true") pass("the panel of expertise opens at once for a mouse that points and clicks, and for the keyboard");
      else fail(`expertise: ${[kept, closed, await open()].join()}`);
      await wide.close();
    }

    if (part("Work page")) {
      const ctx = await visit(browser, url, { viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(url + "/works#sck-aviation", { waitUntil: "load" });
      const sheet = page.getByRole("dialog", { name: "SCK Aviation" });
      await sheet.waitFor({ state: "visible" });
      pass("a project link opens its sheet");
      await page.keyboard.press("Escape");
      await sheet.waitFor({ state: "hidden" });
      // the dialog's close event follows a moment after it is hidden
      await page.waitForFunction(() => window.location.hash === "", null, { timeout: 3000 });
      pass("Escape closes the sheet and clears the link");
      await page.getByRole("button", { name: "Lab", exact: true }).click();
      const rows = page.locator("#everything li");
      const names = await rows.allInnerTexts();
      if (names.length && names.some((n) => n.startsWith("SeatLock")) && !names.some((n) => n.startsWith("SCK Aviation"))) pass("index filters by kind");
      else fail(`index filter: ${names.length} rows`);
      await ctx.close();
    }

    if (part("Opening")) {
      await checkOpening(browser, url);
    }

    if (part("Home page")) {
      await checkHome(browser, url);
    }

    if (part("Product pages")) {
      await checkProducts(browser, url);
    }

    if (part("Service pages")) {
      await checkServices(browser, url);
    }

    if (part("Search")) {
      await checkSearch(browser, url);
    }

    if (part("Contact form")) {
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
      }
    }

    if (part("Client Connect")) {
      await checkConnect(browser, url);
    }

    if (part("Cookies")) {
      await checkCookies(browser, url);
    }

    if (part("Axe")) {
      await checkAxe(browser, url);
    }

    if (part("Keyboard")) {
      await checkKeyboard(url);
    }

    if (part("Missing scenes")) {
      await checkMissing(browser, url);
    }

    if (part("Without WebGL")) {
      const b2 = await chromium.launch({ args: ["--disable-webgl", "--disable-3d-apis"] });
      const page = await (await visit(b2, url, { viewport: { width: 1440, height: 900 } })).newPage();
      const errs = [];
      page.on("pageerror", (e) => errs.push(e.message));
      await page.goto(url + "/", { waitUntil: "load" });
      await page.waitForTimeout(1500);
      // a scene that has not come near yet may still be waiting with its canvas
      const drawn = () => page.locator("canvas:not(.section-scene canvas):not([data-flat] canvas):not([data-flat]):not([data-state=waiting] canvas)").count();
      const canvases = await drawn();
      const text = await page.getByRole("heading", { level: 1 }).textContent();
      await page.locator("#work").evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
      // the picture, not the canvas it takes the place of: that one's name goes on after the roofs
      const house = await page.getByRole("img", { name: /two-story house.*roofs$/ }).first().waitFor({ timeout: 5000 }).then(() => page.locator("#work canvas").count(), () => -1);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      if (canvases === 0 && house === 0 && text?.includes("Building systems") && !errs.length) pass("home renders fully with vector fallback");
      else fail(`no-WebGL: canvases=${canvases}, house=${house}, errors=${errs.join("; ")}`);
      await page.screenshot({ path: path.join(SHOTS, "desktop-home-nowebgl.png") });
      for (const route of SCENES) {
        errs.length = 0;
        await page.goto(url + route, { waitUntil: "load" });
        await page.waitForTimeout(1500);
        if ((await page.locator("h1").isVisible()) && !errs.length) pass(`${route} opens without WebGL`);
        else fail(`${route} without WebGL: ${errs.join("; ")}`);
      }
      await b2.close();
    }

    if (part("Reduced motion")) {
      const ctx = await visit(browser, url, { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
      const page = await ctx.newPage();
      const errs = [];
      page.on("pageerror", (e) => errs.push(e.message));
      await page.goto(url + "/", { waitUntil: "load" });
      await page.waitForTimeout(1500);
      const lenis = await page.evaluate(() => document.documentElement.classList.contains("lenis"));
      if (!lenis && !errs.length) pass("smooth scrolling disabled, no errors");
      else fail(`reduced motion: lenis=${lenis} errors=${errs.join("; ")}`);
      // every heading and paragraph can be read without a scene playing (answers that are still closed have no height)
      for (const route of ["/", ...SCENES]) {
        errs.length = 0;
        await page.goto(url + route, { waitUntil: "load" });
        await page.waitForTimeout(800);
        const faint = await page.evaluate(async () => {
          const wait = (ms) => new Promise((r) => setTimeout(r, ms));
          const seen = (e) => {
            let o = 1;
            for (let n = e; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
            return o >= 0.45;
          };
          const come = async (e, ms) => {
            e.scrollIntoView({ block: "center", behavior: "instant" });
            for (let t = 0; t < ms && !seen(e); t += 50) await wait(50);
            return seen(e);
          };
          const texts = [...document.querySelectorAll("main h1, main h2, main h3, main p")].filter((e) => e.checkVisibility() && e.offsetHeight > 1 && !e.closest("[aria-hidden=true], [inert], dialog, .sr-only"));
          // a first walk starts the short fades, a second one gives whatever is still faint its time
          const late = [];
          for (const e of texts) if (!(await come(e, 50))) late.push(e);
          const out = [];
          for (const e of late) if (e.isConnected && !(await come(e, 2500)) && e.isConnected) out.push(e.textContent.trim().slice(0, 40));
          return texts.length > 1 ? out : [`only ${texts.length} texts found`];
        });
        if (!faint.length && !errs.length) pass(`${route} can be read with reduced motion`);
        else fail(`${route} with reduced motion: ${[...faint, ...errs].join("; ")}`);
      }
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
