import { classic, script, soft } from "./fonts";

/** The things on the table that carry a print, in the order the picture numbers them (from 1). */
export const FACES = ["sign", "poster", "bag", "bagside", "boxtop", "boxfront", "boxside", "phone", "letter", "carda", "cardb"] as const;
export type Face = (typeof FACES)[number];
/** Where each print lies on the sheet: x, y, width, height. */
export const SHEET = 2048;
export const PLACE: Record<Face, [number, number, number, number]> = {
  sign: [0, 0, 640, 640],
  poster: [640, 0, 640, 908],
  letter: [1280, 0, 640, 905],
  bag: [0, 640, 560, 672],
  boxtop: [640, 912, 640, 496],
  phone: [1280, 912, 300, 654],
  bagside: [1600, 912, 224, 672],
  boxfront: [0, 1320, 640, 378],
  boxside: [640, 1416, 492, 378],
  carda: [0, 1704, 480, 296],
  cardb: [1140, 1590, 480, 296],
};

export const COLORS = [
  { id: "red", name: "Red", hex: "#d8151d" },
  { id: "blue", name: "Blue", hex: "#1f4bd0" },
  { id: "green", name: "Green", hex: "#0c6a4d" },
  { id: "yellow", name: "Yellow", hex: "#f5b41c" },
  { id: "plum", name: "Plum", hex: "#74296a" },
  { id: "black", name: "Black", hex: "#16181d" },
] as const;
export const MARKS = [
  { id: "seed", name: "Seed", d: "M50-50H0A50 50 0 1 0 50 0ZM0-17A17 17 0 1 1 0 17A17 17 0 1 1 0-17Z" },
  { id: "flower", name: "Flower", d: "M0 0C-17 -16 -17 -44 0 -50C17 -44 17 -16 0 0ZM0 0C5.4 -22.7 29.6 -36.7 43.3 -25C46.6 -7.3 22.4 6.7 0 0ZM0 0C22.4 -6.7 46.6 7.3 43.3 25C29.6 36.7 5.4 22.7 0 0ZM0 0C17 16 17 44 0 50C-17 44 -17 16 0 0ZM0 0C-5.4 22.7 -29.6 36.7 -43.3 25C-46.6 7.3 -22.4 -6.7 0 0ZM0 0C-22.4 6.7 -46.6 -7.3 -43.3 -25C-29.6 -36.7 -5.4 -22.7 0 0Z" },
  { id: "sun", name: "Sun", d: "M-38 4A38 38 0 0 1 38 4ZM-50 15H50V26H-50ZM-32 37H32V48H-32Z" },
  { id: "letter", name: "Initial", d: "" },
] as const;
export const TYPES = [
  { id: "plain", name: "Plain", weight: 640, spacing: -0.05 },
  { id: "classic", name: "Classic", weight: 600, spacing: -0.035 },
  { id: "soft", name: "Soft", weight: 900, spacing: -0.04 },
  { id: "precise", name: "Precise", weight: 500, spacing: -0.07 },
] as const;
export type Look = { name: string; color: string; mark: (typeof MARKS)[number]["id"]; type: (typeof TYPES)[number]["id"] };
export const PIP: Look = { name: "Pip", color: COLORS[0].hex, mark: "seed", type: "plain" };

const channel = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
const luminance = (hex: string) => rgb(hex).map(channel).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const INK = "#16181d", WHITE = "#ffffff";
/** What can be read on a color: white if that works, ink if not. With the contrast, as the accessibility rules count it. */
export function readable(hex: string) {
  const against = (other: string) => { const [a, b] = [luminance(hex), luminance(other)].sort((x, y) => y - x); return (a + 0.05) / (b + 0.05); };
  const white = against(WHITE);
  return white >= 4.5 ? { hex: WHITE, name: "White", ratio: white } : { hex: INK, name: "Black", ratio: against(INK) };
}

export const families = () => {
  const css = getComputedStyle(document.documentElement), body = getComputedStyle(document.body).fontFamily;
  return { plain: body, classic: classic.style.fontFamily, soft: soft.style.fontFamily, precise: css.getPropertyValue("--font-code") || "monospace", script: script.style.fontFamily };
};
type Families = ReturnType<typeof families>;
/** A canvas can only write with a font that has arrived. */
export const ready = (of: (keyof Families)[]) => {
  const f = families();
  return Promise.all(of.map((k) => document.fonts.load(`${TYPES.find((t) => t.id === k)?.weight ?? 400} 40px ${f[k]}`).catch(() => [])));
};

type Pen = CanvasRenderingContext2D;
const sheet = () => { const c = document.createElement("canvas"); c.width = c.height = SHEET; return c; };
const on = (c: Pen, face: Face, art: (w: number, h: number) => void) => {
  const [x, y, w, h] = PLACE[face];
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.translate(x, y);
  art(w, h);
  c.restore();
};

/** The shape of the mark alone, drawn once and then stamped wherever it is needed. */
function stamp(look: Look, f: Families, tint: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 640;
  const g = c.getContext("2d")!;
  g.translate(320, 320);
  g.scale(6.2, 6.2);
  g.fillStyle = tint;
  const mark = MARKS.find((m) => m.id === look.mark)!;
  if (mark.d) g.fill(new Path2D(mark.d), "evenodd");
  else {
    const t = TYPES.find((k) => k.id === look.type)!;
    g.beginPath();
    g.arc(0, 0, 50, 0, 7);
    g.fill();
    g.globalCompositeOperation = "destination-out";
    g.font = `${t.weight} 66px ${f[look.type]}`;
    g.textAlign = "center";
    const a = (look.name.trim()[0] ?? "P").toUpperCase(), m = g.measureText(a);
    g.fillText(a, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  }
  return c;
}

/** The middle of the mark on each print, from 0 to 1: it is stamped from there. */
export const CENTRE: Record<Face, [number, number]> = {
  sign: [0.5, 0.5], poster: [0.62, 0.74], bag: [0.5, 0.42], bagside: [0.5, 0.5], boxtop: [0.5, 0.5], boxfront: [0.5, 0.6],
  boxside: [0.5, 0.64], phone: [0.5, 0.27], letter: [0.17, 0.12], carda: [0.16, 0.26], cardb: [0.5, 0.5],
};

/**
 * One look on every print. Red says where the brand's color lies, green is the mark and blue is type:
 * the picture mixes the real colors in, so a new color needs no new drawing.
 */
export function system(look: Look) {
  const c = sheet(), g = c.getContext("2d")!, f = families(), t = TYPES.find((k) => k.id === look.type)!;
  const name = look.name.trim() || "Pip", mark = stamp(look, f, "#0f0");
  g.fillStyle = "#000";
  g.fillRect(0, 0, SHEET, SHEET);
  g.globalCompositeOperation = "lighter";
  const field = (x: number, y: number, w: number, h: number) => { g.fillStyle = "#f00"; g.fillRect(x, y, w, h); };
  const put = (cx: number, cy: number, size: number, turn = 0) => {
    const s = size * (640 / 620);
    g.save();
    g.translate(cx, cy);
    g.rotate(turn);
    g.drawImage(mark, -s / 2, -s / 2, s, s);
    g.restore();
  };
  const write = (text: string, x: number, y: number, size: number, room = 1e4, align: CanvasTextAlign = "left") => {
    const set = (s: number) => { g.font = `${t.weight} ${s}px ${f[look.type]}`; if ("letterSpacing" in g) g.letterSpacing = `${(t.spacing * s).toFixed(2)}px`; };
    g.fillStyle = "#00f";
    g.textAlign = align;
    set(size);
    const wide = g.measureText(text).width;
    if (wide > room) set((size * room) / wide);
    g.fillText(text, x, y);
  };
  // "We are Pip." on one line, or with a line for the name when it is long
  const hello = (x: number, y: number, size: number, room: number, align: CanvasTextAlign = "left") => {
    g.font = `${t.weight} ${size}px ${f[look.type]}`;
    write("Hello.", x, y, size, room, align);
    if (g.measureText(`We are ${name}.`).width < room * 1.25) return write(`We are ${name}.`, x, y + size, size, room, align);
    write("We are", x, y + size, size, room, align);
    write(`${name}.`, x, y + size * 2, size, room, align);
  };
  on(g, "sign", (w, h) => { field(0, 0, w, h); put(w / 2, h / 2, w * 0.52); });
  on(g, "poster", (w, h) => { put(w * CENTRE.poster[0], h * CENTRE.poster[1], w * 0.98); hello(44, 128, 104, w - 88); });
  on(g, "bag", (w, h) => { field(0, 0, w, h); put(w / 2, h * CENTRE.bag[1], w * 0.42); write(name, w / 2, h * 0.86, 92, w * 0.78, "center"); });
  on(g, "bagside", (w, h) => field(0, 0, w, h));
  on(g, "boxtop", (w, h) => { field(0, 0, w, h); put(w / 2, h / 2, h * 0.58); });
  on(g, "boxfront", (w, h) => { field(0, 0, w, h * 0.29); write(name, 40, h * 0.84, 92, w * 0.62); });
  on(g, "boxside", (w, h) => { field(0, 0, w, h * 0.29); put(w * 0.5, h * 0.64, h * 0.36); });
  on(g, "phone", (w, h) => {
    field(0, 0, w, h);
    put(w / 2, h * CENTRE.phone[1], w * 0.46);
    hello(w / 2, h * 0.54, 52, w * 0.84, "center");
    g.fillStyle = "#0f0";
    g.beginPath();
    g.roundRect(w * 0.14, h * 0.78, w * 0.72, 66, 33);
    g.fill();
  });
  on(g, "letter", (w, h) => {
    put(w * 0.17, h * 0.12, 104);
    write(name, w * 0.29, h * 0.12 + 22, 68, w * 0.6);
    const y0 = h * 0.33;
    ["Dear Sam,", "", "Thank you for stopping by. What you liked", "is in the box, and the rest can follow", "whenever it suits you.", "", "Until soon,", name].forEach((line, i) => write(line, w * 0.09, y0 + i * 44, 29, w * 0.82));
  });
  on(g, "carda", (w, h) => { put(w * 0.16, h * 0.26, 82); write(name, w * 0.075, h * 0.84, 84, w * 0.84); });
  on(g, "cardb", (w, h) => { field(0, 0, w, h); put(w / 2, h / 2, h * 0.52); });
  return c;
}

/** The colors of the cup, the handles and the pencil before anyone looked at them together. */
export const LOOSE = { cup: "#7a4a2b", handles: "#b98a58", pencil: "#f0b01e", sign: "#f3e3bd", phone: "#e9eef4" };

/** The same shop, printed in a hurry eight times by eight people. */
export function hurried() {
  const c = sheet(), g = c.getContext("2d")!, f = families();
  const paint = (hex: string, w: number, h: number) => { g.fillStyle = hex; g.fillRect(0, 0, w, h); };
  const write = (font: string, text: string, x: number, y: number, hex: string, align: CanvasTextAlign = "center") => { g.font = font; g.fillStyle = hex; g.textAlign = align; g.fillText(text, x, y); };
  const line = (hex: string, width: number, ...p: number[]) => { g.strokeStyle = hex; g.lineWidth = width; g.lineCap = "round"; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  paint(WHITE, SHEET, SHEET);
  on(g, "sign", (w, h) => {
    paint(LOOSE.sign, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(-0.09);
    write(`250px ${f.script}`, "Pip", 6, 76, "#d9b36c");
    write(`250px ${f.script}`, "Pip", -4, 66, "#7a1f2b");
    g.strokeStyle = "#7a1f2b";
    g.lineWidth = 12;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-190, 168);
    g.bezierCurveTo(-60, 120, 60, 214, 196, 142);
    g.stroke();
    g.restore();
  });
  on(g, "poster", (w, h) => {
    paint("#5b3aa6", w, h);
    g.save();
    g.translate(w / 2, h * 0.4);
    g.rotate(-0.16);
    g.fillStyle = "#f6e63c";
    g.beginPath();
    for (let i = 0; i < 36; i++) { const r = i % 2 ? 218 : 292, a = (i / 36) * Math.PI * 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.fill();
    g.font = `900 260px ${f.plain}`;
    g.textAlign = "center";
    g.lineJoin = "round";
    g.lineWidth = 26;
    g.strokeStyle = "#1b1140";
    g.strokeText("PIP!", 0, 92);
    g.fillStyle = "#ff5a1f";
    g.fillText("PIP!", 0, 92);
    g.restore();
    write(`800 92px ${f.plain}`, "COME ON IN", w / 2, h * 0.86, "#f6e63c");
  });
  on(g, "bag", (w, h) => {
    paint("#c79a62", w, h);
    g.strokeStyle = "#2c5a35";
    g.lineWidth = 9;
    g.beginPath();
    g.arc(w / 2, h * 0.46, 176, 0, 7);
    g.stroke();
    g.lineWidth = 3;
    g.beginPath();
    g.arc(w / 2, h * 0.46, 158, 0, 7);
    g.stroke();
    write(`600 128px ${f.classic}`, "pip’s", w / 2, h * 0.46 + 34, "#2c5a35");
  });
  on(g, "bagside", (w, h) => paint("#c79a62", w, h));
  on(g, "boxtop", (w, h) => { paint("#b88a55", w, h); g.fillStyle = "#fbfbf8"; g.fillRect(90, 96, w - 180, h - 190); write(`500 104px ${f.precise}`, "PIP", 128, 232, "#16181d", "left"); write(`500 40px ${f.precise}`, "THIS WAY UP", 128, 318, "#16181d", "left"); line("#16181d", 12, 470, 330, 470, 190, 440, 226, 470, 190, 500, 226); });
  on(g, "boxfront", (w, h) => { paint("#b88a55", w, h); g.fillStyle = "#e4cf9f"; g.fillRect(w * 0.42, 0, 96, h); });
  on(g, "boxside", (w, h) => paint("#b88a55", w, h));
  on(g, "phone", (w, h) => {
    paint(LOOSE.phone, w, h);
    g.fillStyle = "#1687d9";
    g.fillRect(0, 0, w, 170);
    write(`900 62px ${f.soft}`, "PipShop", w / 2, 118, WHITE);
    for (let i = 0; i < 3; i++) { g.fillStyle = "#cdd6e0"; g.fillRect(24, 204 + i * 112, 90, 86); g.fillRect(134, 216 + i * 112, 140, 20); g.fillRect(134, 252 + i * 112, 92, 16); }
    g.fillStyle = "#ff8a00";
    g.fillRect(24, 556, w - 48, 70);
  });
  on(g, "letter", (w, h) => {
    paint("#fffdf6", w, h);
    write(`600 74px ${f.classic}`, "PIP LTD.", w / 2, 128, "#1b2d63");
    line("#1b2d63", 5, 60, 168, w - 60, 168);
    line("#1b2d63", 2, 60, 180, w - 60, 180);
    ["To whom it may concern,", "", "Please find enclosed the enclosed items", "as per our conversation as discussed.", "", "Kind regards"].forEach((t, i) => write(`600 29px ${f.classic}`, t, 60, 270 + i * 46, "#3b3f4c", "left"));
  });
  on(g, "carda", (w, h) => { paint("#16181d", w, h); write(`italic 600 118px ${f.classic}`, "Pip", w / 2, h * 0.63, "#c9a45a"); });
  on(g, "cardb", (w, h) => { paint("#18a79a", w, h); write(`900 104px ${f.soft}`, "pip :)", w / 2, h * 0.62, WHITE); });
  return c;
}
