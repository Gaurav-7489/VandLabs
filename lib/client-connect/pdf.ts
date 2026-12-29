import { jsPDF } from "jspdf";
import { DISCLAIMER } from "./brief.ts";
import { MARK, MARK_HEIGHT } from "./motifs.ts";
import { wrap } from "./image.ts";
import { fileName, TEMPLATES } from "./templates.ts";
import type { Block, Brief } from "./types.ts";

/**
 * The same brief as an A4 document: complete, however long it is, on white paper so that it can be printed, with text that can be
 * selected and searched. This file and jsPDF are only fetched when somebody asks for the PDF.
 */
const W = 595.28, H = 841.89, PAD = 48, INNER = W - PAD * 2, FLOOR = H - 62;
const NIGHT = "#08122e", INK = "#0c1230", QUIET = "#4d5677", BLUE = "#2b5fdc", CREST = "#9dbdff", RED = "#d3121a", LINE = "#d3d9e8";
type Face = "normal" | "bold";
type Type = { size: number; face?: Face; color?: string; high?: number };

const LABEL: Type = { size: 8.5, color: QUIET, high: 1.4 }, VALUE: Type = { size: 11, face: "bold", high: 1.35 }, BODY: Type = { size: 11, high: 1.5 };

async function face(url: string): Promise<string> {
  const r = await fetch(url);
  if (!r.ok) throw new Error("font missing");
  const bytes = new Uint8Array(await r.arrayBuffer());
  let raw = "";
  for (let i = 0; i < bytes.length; i += 0x8000) raw += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(raw);
}

/** What the two font files in public/fonts can write. Other scripts are set by the browser and placed as small pictures. */
const PLAIN = /^[\u0020-\u007e\u00a0-\u017f\u0218-\u021b\u1e80-\u1e85\u1ef2\u1ef3\u2010-\u2015\u2018-\u201e\u2020-\u2022\u2026\u2039\u203a\u20ac\u20b9\u2122\u2190-\u2193]*$/;

export async function makePdf(b: Brief): Promise<File> {
  const [regular, bold] = await Promise.all([face("/fonts/Archivo-Regular.ttf"), face("/fonts/Archivo-SemiBold.ttf")]);
  const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
  doc.addFileToVFS("a.ttf", regular); doc.addFont("a.ttf", "Archivo", "normal");
  doc.addFileToVFS("b.ttf", bold); doc.addFont("b.ttf", "Archivo", "bold");
  doc.setProperties({ title: `${b.title} (${b.reference})`, subject: "Client-generated project brief", author: b.client.name, creator: "VandLabs Client Connect" });

  const brush = document.createElement("canvas").getContext("2d")!;
  const css = (t: Type, k = 1) => `${t.face === "bold" ? 600 : 400} ${t.size * k}px ${getComputedStyle(document.body).fontFamily}, system-ui, sans-serif`;
  const wide = (t: Type) => (s: string) => {
    if (!PLAIN.test(s)) { brush.font = css(t); return brush.measureText(s).width; }
    doc.setFont("Archivo", t.face ?? "normal"); doc.setFontSize(t.size);
    return doc.getTextWidth(s);
  };
  const put = (s: string, x: number, base: number, t: Type) => {
    if (!s) return;
    if (PLAIN.test(s)) {
      doc.setFont("Archivo", t.face ?? "normal"); doc.setFontSize(t.size); doc.setTextColor(t.color ?? INK);
      doc.text(s, x, base);
      return;
    }
    const k = 4, w = wide(t)(s) + 2, h = t.size * 1.6, c = document.createElement("canvas"), g = c.getContext("2d")!;
    c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
    g.font = css(t, k); g.fillStyle = t.color ?? INK; g.fillText(s, 0, t.size * 1.15 * k);
    doc.addImage(c, "PNG", x, base - t.size * 1.15, w, h);
  };

  let y = 0;
  const page = () => { doc.addPage(); y = 58; };
  const need = (h: number) => { if (y + h > FLOOR) page(); };
  /** Writes line by line, so that a long text goes on on the next page. */
  const write = (text: string, t: Type, x = PAD, room = INNER) => {
    const high = t.size * (t.high ?? 1.3);
    for (const l of wrap(text, room, wide(t))) { need(high); put(l, x, y + high * 0.5 + t.size * 0.35, t); y += high; }
  };
  const mark = (x: number, top: number, h: number, color: string) => {
    const k = h / MARK_HEIGHT;
    doc.setFillColor(color);
    for (const m of MARK) {
      const by: number[][] = [];
      for (let i = 2; i < m.length; i += 2) by.push([(m[i] - m[i - 2]) * k, (m[i + 1] - m[i - 1]) * k]);
      doc.lines(by, x + m[0] * k, top + m[1] * k, [1, 1], "F", true);
    }
  };

  const facts = (items: [string, string][]) => {
    const half = (INNER - 24) / 2;
    for (let i = 0; i < items.length;) {
      const short = (n: number) => !!items[n] && wide(VALUE)(items[n][1]) <= half, two = short(i) && short(i + 1), row = two ? [items[i], items[i + 1]] : [items[i]];
      need(30);
      const top = y;
      let end = y;
      row.forEach(([k, v], n) => { y = top; const x = PAD + n * (half + 24); write(k, LABEL, x, two ? half : INNER); write(v, VALUE, x, two ? half : INNER); end = two ? Math.max(end, y) : y; });
      y = end + 9;
      i += row.length;
    }
    y -= 9;
  };
  const block = (k: Block) => {
    switch (k.is) {
      case "facts": facts(k.items); break;
      case "text": if (k.label) { need(34); write(k.label, LABEL); y += 1; } write(k.value, BODY); break;
      case "topics": k.items.forEach((t) => { need(20); doc.setFillColor(BLUE); doc.rect(PAD, y + 6, 5, 5, "F"); write(t.title, { size: 13, face: "bold", high: 1.4 }, PAD + 14, INNER - 14); }); break;
      case "tags": {
        const t: Type = { size: 10, face: "bold" };
        need(40);
        if (k.label) { write(k.label, LABEL); y += 4; }
        let x = PAD;
        for (const item of k.items) {
          const w = Math.min(INNER, wide(t)(item) + 18);
          if (x + w > W - PAD) { x = PAD; y += 27; }
          if (y + 22 > FLOOR) { page(); x = PAD; }
          doc.setDrawColor(BLUE); doc.setFillColor("#eef3ff"); doc.setLineWidth(0.6); doc.rect(x, y, w, 21, "FD");
          put(item, x + 9, y + 14.2, t);
          x += w + 6;
        }
        y += 21;
        break;
      }
      case "cards": {
        const gap = 10, w = (INNER - gap * (k.items.length - 1)) / k.items.length;
        need(56);
        k.items.forEach(([label, v], i) => {
          const x = PAD + i * (w + gap);
          doc.setFillColor(i ? "#eef1f8" : NIGHT); doc.rect(x, y, w, 52, "F");
          put(label, x + 13, y + 19, { ...LABEL, color: i ? QUIET : CREST });
          let size = 15;
          while (size > 8 && wide({ size, face: "bold" })(v) > w - 26) size--;
          put(v, x + 13, y + 38, { size, face: "bold", color: i ? INK : "#ffffff" });
        });
        y += 52;
        break;
      }
      case "flow":
        k.steps.forEach((s, i) => {
          need(36);
          doc.setFillColor(i === k.steps.length - 1 ? RED : BLUE); doc.rect(PAD, y + 4, 5, 5, "F");
          write(s.label, LABEL, PAD + 16, INNER - 16); write(s.value, VALUE, PAD + 16, INNER - 16); y += 6;
        });
        write(k.note, LABEL);
    }
  };

  // ---- the head
  const title: Type = { size: 34, face: "bold", color: "#ffffff", high: 1.04 };
  while (title.size > 18 && wrap(b.title, INNER, wide(title)).length > 3) title.size -= 2;
  const lines = wrap(b.title, INNER, wide(title)), band = 128 + lines.length * title.size * 1.04 + 40;
  doc.setFillColor(NIGHT); doc.rect(0, 0, W, band, "F");
  doc.setDrawColor("#1b2a57"); doc.setLineWidth(0.4);
  for (let i = 0; i <= 12; i++) doc.line(PAD + (i * INNER) / 12, 0, PAD + (i * INNER) / 12, band);
  doc.setFillColor(BLUE); doc.rect(0, band, W, 2.5, "F");
  mark(PAD, 42, 16, "#ffffff");
  doc.setCharSpace(4.4); put("VANDLABS", PAD + 34, 55, { size: 13, color: "#ffffff" }); doc.setCharSpace(0);
  put("Client Connect / Project discovery", W - PAD - wide(LABEL)("Client Connect / Project discovery"), 54, { ...LABEL, color: CREST });
  doc.setFillColor("#f4403c"); doc.rect(PAD, 102, 6, 6, "F");
  put(TEMPLATES[b.template].kicker, PAD + 13, 108.5, { size: 11.5, face: "bold", color: "#ffffff" });
  y = 120;
  write(b.title, title);
  put(`Client-generated project brief, ${b.reference}, ${b.date}`, PAD, y + 20, { ...LABEL, size: 9.5, color: CREST });
  y = band + 28;

  // ---- the parts
  const { client } = b, sections = [{ title: "Client profile", blocks: [{ is: "facts", items: ([["Name", client.name], ["Company", client.company], ["Role", client.role], ["Country", client.country], ...client.contacts] as [string, string][]).filter(([, v]) => v) }] as Block[] }, ...b.sections];
  sections.forEach((s, i) => {
    need(74);
    if (i) { doc.setDrawColor(LINE); doc.setLineWidth(0.7); doc.line(PAD, y, W - PAD, y); y += 14; }
    put(String(i + 1).padStart(2, "0"), W - PAD - 12, y + 13, { ...LABEL, color: BLUE });
    write(s.title, { size: 15, face: "bold", high: 1.25 }, PAD, INNER - 30);
    y += 6;
    s.blocks.forEach((k, n) => { if (n) y += 11; block(k); });
    y += 18;
  });

  // ---- the foot of every page
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    doc.setDrawColor(LINE); doc.setLineWidth(0.7); doc.line(PAD, H - 48, W - PAD, H - 48);
    put(DISCLAIMER, PAD, H - 34, { size: 7.5, color: QUIET });
    put(`Confidential client enquiry, ${b.reference}`, PAD, H - 23, { size: 7.5, color: QUIET });
    const no = `${p} / ${pages}`;
    put(no, W - PAD - wide({ size: 7.5 })(no), H - 23, { size: 7.5, color: QUIET });
  }
  return new File([doc.output("blob")], fileName(b.template, b.reference, "pdf"), { type: "application/pdf" });
}
