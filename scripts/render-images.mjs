#!/usr/bin/env node
/**
 * Renders the discipline imagery (camera reel + zero-gravity cards) from scripts/render/studio.html
 * with headless Chromium, then encodes WebP into public/images/disciplines/.
 *
 *   node scripts/render-images.mjs            # all scenes
 *   node scripts/render-images.mjs ai-a data-b
 *
 * To use AI-generated photography instead, save files with the same names into
 * public/images/disciplines/ (prompts in scripts/render/PROMPTS.md); nothing else changes.
 */
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { extname, join, normalize, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import sharp from "sharp";

// playwright is a tool, not a site dependency: resolve it the CommonJS way so a global install works
const { chromium } = createRequire(import.meta.url)("playwright");

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public/images/disciplines");
const ALL = ["strategy", "branding-a", "branding-b", "web-a", "web-b", "engineering", "ai-a", "ai-b", "automation", "data-a", "data-b"];
const scenes = process.argv.slice(2).length ? process.argv.slice(2) : ALL;

const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^(\.\.[/\\])+/, "");
  const allowed = path.startsWith("/scripts/render/") || path.startsWith("/node_modules/three/");
  if (!allowed) return res.writeHead(404).end();
  try {
    const body = await readFile(join(root, path));
    res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
try {
  for (const name of scenes) {
    const page = await browser.newPage({ viewport: { width: 400, height: 300 } });
    page.on("pageerror", (e) => console.error(`[${name}]`, e.message));
    const t = Date.now();
    await page.goto(`http://127.0.0.1:${port}/scripts/render/studio.html?scene=${name}&w=2000&h=1500`);
    await page.waitForFunction(() => window.__done === true, null, { timeout: 240_000 });
    const png = Buffer.from((await page.evaluate(() => window.__png)).split(",")[1], "base64");
    await sharp(png).resize(1600, 1200).webp({ quality: 84, effort: 6 }).toFile(join(outDir, `${name}.webp`));
    console.log(`✓ ${name}.webp (${((Date.now() - t) / 1000).toFixed(1)}s)`);
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
