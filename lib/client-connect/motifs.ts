import type { Template } from "./templates.ts";

type Pen = CanvasRenderingContext2D;
const TAU = Math.PI * 2;

const line = (c: Pen, ...p: number[]) => { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const ring = (c: Pen, x: number, y: number, r: number, a = 0, b = TAU) => { c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); };
const dot = (c: Pen, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };

/**
 * The drawing in the upper right corner of a document, in a field of 460 by 420. They are the ideas the service pages stand for:
 * construction geometry, layers, modules, signals. Decoration only: none of them shows data. `spot` is the red point.
 */
export const MOTIFS: Record<Template["motif"], (c: Pen, spot: string) => void> = {
  rings(c, spot) {
    for (const r of [60, 112, 164, 216]) ring(c, 270, 200, r);
    line(c, 20, 200, 460, 200); line(c, 270, 0, 270, 420); line(c, 117, 47, 423, 353); line(c, 117, 353, 423, 47);
    c.save(); c.lineWidth *= 2.4; ring(c, 270, 200, 164, -1.9, -0.35); c.restore();
    c.fillStyle = spot; dot(c, 386, 84, 9);
  },
  planes(c, spot) {
    for (let i = 0; i < 4; i++) {
      const x = 60 + i * 52, y = 230 - i * 58;
      c.save(); c.globalAlpha *= 0.45 + i * 0.18;
      line(c, x, y, x + 200, y - 50, x + 200, y + 110, x, y + 160, x, y);
      line(c, x, y + 26, x + 200, y - 24);
      if (i === 3) { line(c, x + 24, y + 62, x + 130, y + 36); line(c, x + 24, y + 86, x + 96, y + 68); }
      c.restore();
    }
    c.fillStyle = spot; dot(c, 230, 68, 7);
  },
  modules(c, spot) {
    const s = 82, on = new Set(["1,0", "2,1", "3,1", "2,2", "4,0", "1,3", "3,3"]);
    for (let x = 0; x < 5; x++) for (let y = 0; y < 4; y++) {
      c.save(); c.globalAlpha *= on.has(`${x},${y}`) ? 1 : 0.35;
      c.strokeRect(50 + x * s, 40 + y * s, s - 12, s - 12);
      if (on.has(`${x},${y}`)) c.strokeRect(50 + x * s + 18, 40 + y * s + 18, s - 48, s - 48);
      c.restore();
    }
    line(c, 50 + 2.86 * s, 40 + 1.43 * s, 50 + 3 * s, 40 + 1.43 * s);
    c.fillStyle = spot; c.fillRect(50 + 3 * s + 26, 40 + s + 26, 18, 18);
  },
  nodes(c, spot) {
    const at = [[70, 90], [60, 210], [90, 330], [220, 60], [230, 170], [215, 290], [350, 120], [345, 240], [440, 180]];
    const to = [[0, 3], [0, 4], [1, 4], [1, 5], [2, 5], [3, 6], [4, 6], [4, 7], [5, 7], [6, 8], [7, 8]];
    to.forEach(([a, b]) => line(c, at[a][0], at[a][1], at[b][0], at[b][1]));
    at.forEach(([x, y], i) => { c.fillStyle = i === 8 ? spot : c.strokeStyle; dot(c, x, y, i === 8 ? 10 : 6); if (i > 2 && i < 8) ring(c, x, y, 16); });
  },
  frame(c, spot) {
    c.strokeRect(70, 60, 360, 250); line(c, 70, 100, 430, 100); line(c, 170, 100, 170, 310);
    [92, 110, 128].forEach((x) => ring(c, x, 80, 5));
    [130, 160, 190, 220].forEach((y) => line(c, 90, y, 150, y));
    [[200, 200], [240, 160], [280, 226], [320, 140], [360, 180], [400, 126]].forEach(([x, y]) => { line(c, x, 286, x, y); });
    line(c, 40, 340, 40, 360, 60, 360); line(c, 440, 360, 460, 360, 460, 340);
    c.fillStyle = spot; dot(c, 400, 126, 8);
  },
  links(c, spot) {
    for (const r of [96, 120]) { ring(c, 200, 200, r); ring(c, 330, 200, r); }
    line(c, 265, 60, 265, 340);
    c.fillStyle = spot; dot(c, 265, 200, 9);
  },
  days(c, spot) {
    for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { c.save(); c.globalAlpha *= (x + y) % 3 ? 0.45 : 0.9; c.strokeRect(80 + x * 62, 50 + y * 62, 50, 50); c.restore(); }
    c.fillStyle = spot; c.fillRect(80 + 4 * 62, 50 + 2 * 62, 50, 50);
  },
  columns(c, spot) {
    [90, 170, 120, 240, 190, 290, 230].forEach((h, i) => { c.strokeRect(60 + i * 56, 350 - h, 36, h); });
    line(c, 40, 350, 460, 350);
    c.fillStyle = spot; c.fillRect(60 + 5 * 56, 60, 36, 10);
  },
};

/** A small sign for each topic, 40 by 40. */
export function sign(c: Pen, topic: string) {
  switch (topic) {
    case "visual-branding": ring(c, 20, 20, 14); line(c, 20, 2, 20, 38); line(c, 2, 20, 38, 20); break;
    case "web-design-development": c.strokeRect(4, 7, 32, 26); line(c, 4, 15, 36, 15); break;
    case "custom-software": line(c, 13, 10, 3, 20, 13, 30); line(c, 27, 10, 37, 20, 27, 30); break;
    case "ai-automation": ring(c, 20, 20, 5); [[5, 7], [35, 7], [5, 33], [35, 33]].forEach(([x, y]) => { line(c, 20 + (x - 20) * 0.35, 20 + (y - 20) * 0.35, x, y); dot(c, x, y, 3); }); break;
    case "data-intelligence": line(c, 7, 34, 7, 22); line(c, 16, 34, 16, 12); line(c, 25, 34, 25, 18); line(c, 34, 34, 34, 5); break;
    default: c.strokeRect(5, 5, 30, 30); c.strokeRect(14, 14, 12, 12);
  }
}

/** The VL mark (components/ui/Logo.tsx), `h` high, its upper left corner at 0, 0. */
export const MARK = [[325, 340, 442, 340, 612, 620, 556, 722], [762, 450, 822, 450, 652, 697, 937, 697, 898, 765, 548, 765]].map((p) => p.map((v, i) => (i % 2 ? v - 340 : v - 325)));
export const MARK_HEIGHT = 425;
