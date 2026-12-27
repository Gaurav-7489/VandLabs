#!/usr/bin/env node
/**
 * Takes the still picture of the globe (public/images/globe.webp) from the running site. It stands where nothing
 * moves (reduced motion), where 3D can't be drawn, and in a window of the welcome. Run it again when the places in
 * lib/content.ts or the look of the globe have changed:
 *
 *   npm run build && npx next start -p 3000
 *   node scripts/globe/still.mjs http://localhost:3000
 */
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const { chromium } = createRequire(import.meta.url)("playwright");
const SIZE = 1200, base = process.argv[2] ?? "http://localhost:3000";

const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
await page.addInitScript(() => {
  sessionStorage.setItem("vandlabs-welcome-v1", "1");
  // the finer globe, whatever this machine is
  Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 16 });
  Object.defineProperty(navigator, "deviceMemory", { get: () => 16 });
});
await page.goto(base, { waitUntil: "load" });
await page.waitForTimeout(3000);
// the end of the flight: 1.45 of the last two screens belong to the mark, the rest of them to the headline
await page.evaluate(() => {
  const track = document.querySelector("[data-intro]").firstElementChild, r = track.getBoundingClientRect(), all = +getComputedStyle(track).getPropertyValue("--screens");
  window.__lenis.scrollTo(r.top + scrollY + ((r.height - innerHeight) * (all - 2.02)) / all, { immediate: true, force: true });
});
await page.addStyleTag({ content: "* { visibility: hidden !important } canvas[data-engine] { visibility: visible !important }" });
await page.waitForTimeout(6000);
// for STILL in components/home/GlobeFlight.tsx; the names stand 28 pixels beside their places and 12 above them
console.log(await page.evaluate((size) => Array.from(document.querySelectorAll("[data-intro] div[style*=opacity] > p:first-child"), (p) => {
  const r = p.parentElement.getBoundingClientRect(), left = p.parentElement.style.textAlign === "right";
  return { name: p.textContent, x: (((left ? r.right + 28 : r.left - 28) / size) * 100).toFixed(1), y: (((r.top + 12) / size) * 100).toFixed(1) };
}), SIZE));
const shot = await page.screenshot();
await browser.close();

// space fades out toward the edge, so that the picture lies on any dark ground
const fade = `<svg width="${SIZE}" height="${SIZE}"><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="${SIZE / 2}" cy="${SIZE / 2}" r="${SIZE / 2}"><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
const to = fileURLToPath(new URL("../../public/images/globe.webp", import.meta.url));
console.log(to, (await sharp(shot).ensureAlpha().composite([{ input: Buffer.from(fade), blend: "dest-in" }]).webp({ quality: 74, alphaQuality: 80 }).toFile(to)).size);
