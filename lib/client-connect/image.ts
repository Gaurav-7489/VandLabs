import { DISCLAIMER } from "./brief.ts";
import { MARK, MARK_HEIGHT, MOTIFS, sign } from "./motifs.ts";
import { fileName, TEMPLATES } from "./templates.ts";
import type { Block, Brief } from "./types.ts";

/**
 * Draws a brief as a PNG, 1080 pixels wide and as high as it has to be. Everything is drawn on a canvas by the browser, with
 * the fonts and files of this site: nothing is uploaded, and the same brief always gives the same picture.
 * Colors are the site's own (app/globals.css): the deep water of its scenes, white, and one signal red.
 */
const WIDTH = 1080, PAD = 72, INNER = WIDTH - PAD * 2;
/** WhatsApp makes a picture smaller until its longer side fits; higher than this, the text could not be read there. */
const HIGHEST = 4000;
const ABYSS = "#03060f", MIDNIGHT = "#08122e", SAPPHIRE = "#2b5fdc", CREST = "#9dbdff", WHITE = "#eef0f3", QUIET = "#b3bdd4", RED = "#f4403c", LINE = "rgb(157 189 255 / 0.2)";

type Pen = CanvasRenderingContext2D;
type Type = { size: number; weight?: number; mono?: boolean; color?: string; track?: number; high?: number };
type Fonts = { sans: string; mono: string };

const LABEL: Type = { size: 25, mono: true, color: CREST, track: 0.02, high: 1.35 };
const SMALL: Type = { size: 27, color: QUIET, track: -0.005, high: 1.35 };
const VALUE: Type = { size: 34, weight: 520, track: -0.018, high: 1.3 };
const BODY: Type = { size: 34, weight: 430, track: -0.014, high: 1.42 };

function set(c: Pen, t: Type, f: Fonts) {
  c.font = `${t.weight ?? 400} ${t.size}px ${t.mono ? f.mono : f.sans}`;
  if ("letterSpacing" in c) c.letterSpacing = `${((t.track ?? 0) * t.size).toFixed(2)}px`;
  c.fillStyle = t.color ?? WHITE;
}

/** Breaks a text into lines. A word that is wider than the column is broken as well, so nothing ever runs out of the picture. */
export function wrap(text: string, room: number, wide: (t: string) => number): string[] {
  const lines: string[] = [];
  for (const part of text.split("\n")) {
    let now = "";
    for (const word of part.split(/ +/)) {
      const next = now ? `${now} ${word}` : word;
      if (wide(next) <= room) { now = next; continue; }
      if (now) lines.push(now);
      now = word;
      while (wide(now) > room) {
        const signs = Array.from(now);
        let n = signs.length - 1;
        while (n > 1 && wide(signs.slice(0, n).join("")) > room) n = n > 40 ? Math.floor(n * 0.8) : n - 1;
        while (n < signs.length - 1 && wide(signs.slice(0, n + 1).join("")) <= room) n++;
        lines.push(signs.slice(0, Math.max(1, n)).join(""));
        now = signs.slice(Math.max(1, n)).join("");
        if (!now) break;
      }
    }
    lines.push(now);
  }
  return lines;
}

type Limits = { lines: number; details: boolean };
/** Measures and collects what has to be drawn; `paint` then draws it on a canvas of the right height. */
function compose(c: Pen, b: Brief, f: Fonts, flag: HTMLImageElement | null, limit: Limits) {
  const { kicker, head, motif } = TEMPLATES[b.template], ink: ((p: Pen) => void)[] = [];
  let y = 0, cut = false;

  const measure = (t: Type) => { set(c, t, f); return (s: string) => c.measureText(s).width; };
  /** Writes a text with its top at y, and moves y below it. */
  const write = (text: string, t: Type, { x = PAD, room = INNER, most = Infinity, at = y }: { x?: number; room?: number; most?: number; at?: number } = {}) => {
    let lines = wrap(text, room, measure(t));
    if (lines.length > most) {
      cut = true;
      lines = lines.slice(0, most);
      let last = lines[most - 1].trimEnd();
      while (last && c.measureText(`${last} …`).width > room) last = last.slice(0, -1).trimEnd();
      lines[most - 1] = `${last} …`;
    }
    const high = t.size * (t.high ?? 1.3);
    ink.push((p) => { set(p, t, f); lines.forEach((l, i) => p.fillText(l, x, at + i * high + (high - t.size) / 2 + t.size * 0.8)); });
    return lines.length * high;
  };
  const box = (x: number, top: number, w: number, h: number, stroke: string, fill?: string) => ink.push((p) => {
    if (fill) { p.fillStyle = fill; p.fillRect(x, top, w, h); }
    p.strokeStyle = stroke; p.lineWidth = 2; p.strokeRect(x + 1, top + 1, w - 2, h - 2);
  });

  const facts = (items: [string, string][]) => {
    const half = (INNER - 40) / 2;
    for (let i = 0; i < items.length;) {
      const short = (n: number) => { const it = items[n]; return !!it && measure(VALUE)(it[1]) <= half && !it[1].includes("\n"); }, two = short(i) && short(i + 1);
      const row = two ? [items[i], items[i + 1]] : [items[i]];
      const heights = row.map(([k, v], n) => {
        const x = PAD + n * (half + 40), room = two ? half : INNER, a = write(k, SMALL, { x, room });
        return a + 4 + write(v, VALUE, { x, room, at: y + a + 4, most: limit.lines });
      });
      y += Math.max(...heights) + 22;
      i += row.length;
    }
    y -= 22;
  };

  const tags = (items: string[]) => {
    const t: Type = { size: 29, weight: 500, track: -0.012 }, high = 62;
    let x = PAD;
    for (const item of items) {
      const wide = measure(t), words = wrap(item, INNER - 48, wide)[0], w = Math.ceil(wide(words)) + 48;
      if (x + w > WIDTH - PAD) { x = PAD; y += high + 14; }
      const at = x, top = y;
      box(at, top, w, high, "rgb(157 189 255 / 0.42)", "rgb(43 95 220 / 0.2)");
      ink.push((p) => { set(p, t, f); p.fillText(words, at + 24, top + 41); });
      x += w + 14;
    }
    y += high;
  };

  const draw = (k: Block) => {
    switch (k.is) {
      case "facts": facts(k.items); break;
      case "text":
        if (k.label) y += write(k.label, SMALL) + 6;
        y += write(k.value, BODY, { most: limit.lines });
        break;
      case "tags":
        if (k.label) y += write(k.label, SMALL) + 12;
        tags(k.items);
        break;
      case "topics":
        for (const t of k.items) {
          const top = y;
          ink.push((p) => { p.save(); p.translate(PAD, top + 3); p.strokeStyle = p.fillStyle = CREST; p.lineWidth = 2.6; sign(p, t.id); p.restore(); });
          y += write(t.title, { ...VALUE, size: 38, weight: 560 }, { x: PAD + 66, room: INNER - 66 }) + 14;
        }
        y -= 14;
        break;
      case "cards": {
        const w = (INNER - 20 * (k.items.length - 1)) / k.items.length, type: Type = { size: 42, weight: 580, track: -0.03, high: 1.16 }, top = y;
        const heights = k.items.map(([, v]) => wrap(v, w - 60, measure(type)).length * type.size * 1.16), h = 34 + 34 + 12 + Math.max(...heights) + 32;
        k.items.forEach(([label, v], i) => {
          const x = PAD + i * (w + 20);
          box(x, top, w, h, i ? "rgb(157 189 255 / 0.42)" : SAPPHIRE, i ? "rgb(157 189 255 / 0.05)" : "rgb(43 95 220 / 0.32)");
          write(label.toUpperCase(), { ...LABEL, size: 23 }, { x: x + 30, room: w - 60, at: top + 32 });
          write(v, type, { x: x + 30, room: w - 60, at: top + 78 });
        });
        y += h;
        break;
      }
      case "flow":
        k.steps.forEach((s, i) => {
          const top = y, a = write(s.label, SMALL, { x: PAD + 58, room: INNER - 58 });
          y += a + 2;
          y += write(s.value, VALUE, { x: PAD + 58, room: INNER - 58, most: 3 });
          const end = y + 26, last = i === k.steps.length - 1;
          ink.push((p) => {
            p.strokeStyle = CREST; p.lineWidth = 2;
            if (!last) { p.beginPath(); p.moveTo(PAD + 14, top + 30); p.lineTo(PAD + 14, end + 6); p.stroke(); }
            p.fillStyle = last ? RED : CREST; p.fillRect(PAD + 6, top + 11, 16, 16);
          });
          y = last ? y : end;
        });
        y += 20;
        y += write(k.note, { ...SMALL, size: 24 });
    }
  };

  // ---- the head: who we are, what this is, and what it is about
  ink.push((p) => {
    p.save(); p.translate(PAD, 66); p.scale(36 / MARK_HEIGHT, 36 / MARK_HEIGHT); p.fillStyle = WHITE;
    MARK.forEach((m) => { p.beginPath(); for (let i = 0; i < m.length; i += 2) p.lineTo(m[i], m[i + 1]); p.closePath(); p.fill(); });
    p.restore();
    set(p, { size: 32, weight: 400, track: 0.32 }, f); p.fillText("VANDLABS", PAD + 72, 96);
    p.save(); p.translate(WIDTH - PAD - 336, 40); p.scale(0.73, 0.73); p.globalAlpha = 0.6; p.strokeStyle = CREST; p.lineWidth = 2.2; MOTIFS[motif](p, RED); p.restore();
  });
  y = 176;
  y += write("Client Connect / Project discovery".toUpperCase(), { ...LABEL, size: 23, color: QUIET }, { room: 560 }) + 96;
  ink.push(((top) => (p: Pen) => { p.fillStyle = RED; p.fillRect(PAD, top + 9, 14, 14); })(y));
  y += write(kicker, { size: 31, weight: 560, track: -0.012, high: 1.05 }, { x: PAD + 30 }) + 22;
  let size = head === "editorial" ? 108 : 94;
  const big = (s: number): Type => ({ size: s, weight: 580, track: -0.052, high: 0.98 });
  // smaller until it fits in four lines without breaking a word
  while (size > 50 && (wrap(b.title, INNER, measure(big(size))).length > 4 || b.title.split(" ").some((w) => measure(big(size))(w) > INNER))) size -= 6;
  y += write(b.title, big(size)) + 34;
  y += write(`Client-generated project brief\n${b.reference}, ${b.date}`, { ...SMALL, size: 28 }) + 46;

  // ---- the numbered parts
  let n = 0;
  const part = (title: string) => {
    ink.push(((top) => (p: Pen) => { p.fillStyle = LINE; p.fillRect(PAD, top, INNER, 2); if (head === "technical") { p.fillStyle = CREST; p.fillRect(PAD, top - 2, 44, 6); } })(y));
    y += 32;
    const no = String(++n).padStart(2, "0");
    if (head === "technical") y += write(`${no} / ${title}`.toUpperCase(), LABEL) + 18;
    else {
      const top = y;
      y += write(title, { size: 46, weight: 580, track: -0.038, high: 1.1 }, { room: INNER - 80 }) + 16;
      ink.push((p) => { set(p, LABEL, f); p.textAlign = "right"; p.fillText(no, WIDTH - PAD, top + 34); p.textAlign = "left"; });
    }
  };

  const { client } = b;
  part("Client profile");
  {
    const top = y, x = PAD + 150, room = INNER - 150;
    box(PAD, top, 116, 116, "rgb(157 189 255 / 0.5)", "rgb(43 95 220 / 0.38)");
    ink.push((p) => { set(p, { size: 48, weight: 580, track: -0.03 }, f); p.textAlign = "center"; p.fillText(client.initials, PAD + 58, top + 75); p.textAlign = "left"; });
    y += write(client.name, { size: 52, weight: 580, track: -0.042, high: 1.1 }, { x, room, most: 3 }) + 6;
    const under = [client.role, client.company].filter(Boolean).join(", ");
    if (under) y += write(under, { ...VALUE, weight: 430 }, { x, room, most: 3 }) + 6;
    if (client.country) {
      const at = y;
      if (flag) ink.push((p) => { p.drawImage(flag, x, at + 7, 48, 32); });
      y += write(client.country, { ...VALUE, weight: 430, color: QUIET }, { x: flag ? x + 64 : x, room: room - 64 });
    }
    y = Math.max(y, top + 116) + 26;
    facts(client.contacts);
    y += 40;
  }
  const main = ["topics", "message", "outcome", "wants", "commercial", "flow", "meeting"], shown = b.sections.filter((s) => limit.details || main.includes(s.id));
  if (shown.length < b.sections.length) cut = true;
  for (const s of shown) {
    part(s.title);
    s.blocks.forEach((k, i) => { if (i) y += 26; draw(k); });
    y += 40;
  }

  // ---- the foot
  const foot = y;
  ink.push((p) => { p.fillStyle = ABYSS; p.fillRect(0, foot, WIDTH, 4000); p.fillStyle = SAPPHIRE; p.fillRect(0, foot, WIDTH, 4); });
  y += 46;
  if (cut) y += write("Shortened to stay readable. All of it is in the PDF and the text.", { ...SMALL, color: WHITE }) + 26;
  facts([["Project reference", b.reference], ["Status", "Discovery requested"]]);
  y += 26;
  facts([["Source", b.source]]);
  y += 34;
  y += write(DISCLAIMER, { ...SMALL, size: 25 }) + 18;
  y += write("Confidential client enquiry".toUpperCase(), { ...LABEL, size: 22 }) + 54;
  return { height: Math.ceil(y), cut, paint: (p: Pen) => ink.forEach((d) => d(p)) };
}

function ground(p: Pen, height: number) {
  // one flat color, and light only behind the title: a gradient over the whole height makes the file four times as large
  p.fillStyle = MIDNIGHT; p.fillRect(0, 0, WIDTH, height);
  const light = p.createRadialGradient(860, 240, 0, 860, 240, 620);
  light.addColorStop(0, "rgb(43 95 220 / 0.5)"); light.addColorStop(0.5, "rgb(43 95 220 / 0.17)"); light.addColorStop(1, "rgb(43 95 220 / 0)");
  p.fillStyle = light; p.fillRect(240, 0, WIDTH - 240, 860);
  p.fillStyle = "rgb(157 189 255 / 0.045)";
  for (let x = PAD; x <= WIDTH - PAD; x += INNER / 12) p.fillRect(Math.round(x), 0, 1, height);
  for (let y = 132; y < height; y += 78) p.fillRect(0, y, WIDTH, 1);
}

const load = (src: string) => new Promise<HTMLImageElement | null>((done) => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; });

/** The fonts of the site under the names Next.js gave them, loaded with every letter that is needed. */
async function fonts(text: string): Promise<Fonts> {
  const own = getComputedStyle(document.documentElement), f = { sans: own.getPropertyValue("--font-display").trim() || "sans-serif", mono: own.getPropertyValue("--font-code").trim() || "monospace" };
  await Promise.race([
    Promise.all([400, 580].map((w) => document.fonts.load(`${w} 40px ${f.sans}`, text)).concat(document.fonts.load(`400 24px ${f.mono}`, text))).catch(() => {}),
    new Promise((r) => setTimeout(r, 4000)), // a font that doesn't come must not keep anybody from their brief
  ]);
  return { sans: `${f.sans}, system-ui, sans-serif`, mono: `${f.mono}, monospace` };
}

export type Picture = { file: File; width: number; height: number; /** whether something had to be shortened */ cut: boolean };

export async function drawBrief(b: Brief): Promise<Picture> {
  const canvas = document.createElement("canvas"), c = canvas.getContext("2d");
  if (!c) throw new Error("no canvas");
  const [f, flag] = await Promise.all([fonts(JSON.stringify(b) + DISCLAIMER), b.client.countryCode ? load(`/flags/${b.client.countryCode}.svg`) : null]);
  const tries: Limits[] = [{ lines: Infinity, details: true }, { lines: 14, details: true }, { lines: 8, details: true }, { lines: 5, details: true }, { lines: 3, details: true }, { lines: 8, details: false }, { lines: 4, details: false }];
  let sheet = compose(c, b, f, flag, tries[0]);
  for (const t of tries.slice(1)) { if (sheet.height <= HIGHEST) break; sheet = compose(c, b, f, flag, t); }
  canvas.width = WIDTH;
  canvas.height = sheet.height;
  ground(c, sheet.height);
  sheet.paint(c);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  canvas.width = canvas.height = 0; // gives the memory back at once
  if (!blob) throw new Error("no picture");
  return { file: new File([blob], fileName(b.template, b.reference, "png"), { type: "image/png" }), width: WIDTH, height: sheet.height, cut: sheet.cut };
}
