import { clamp, span } from "@/lib/scene";
import { DAY, NIGHT, swell } from "@/components/products/sales-buddy/voice";

/** Something said at x, at a time. It runs along the line both ways and lifts what stands on it. */
export type Ripple = { x: number; at: number; h: number };

/** How far the line is lifted at x, 0 to 1. */
export const hop = (ripples: Ripple[], x: number, t: number, reach: number, speed: number) =>
  ripples.reduce((sum, r) => {
    const far = Math.abs(x - r.x), age = t - r.at, q = (far - age * speed) / reach;
    return sum + r.h * Math.exp(-q * q) * Math.exp(-far / speed) * Math.min(1, age * 7);
  }, 0);

type Look = {
  t: number;
  /** 0 to 1: how loudly she speaks, and where her mouth is */
  talk: number;
  mouth: number;
  /** the height of her voice, in pixels */
  loud: number;
  day: boolean;
  lift: (x: number) => number;
  /** 0 to 1: how much of the line is there yet */
  drawn: number;
  lines: { y: number; alpha: number }[];
  /** lane marks near the car */
  road: { x: number; shift: number; alpha: number };
};

const rgba = (c: number[], a: number) => `rgba(${c.join(",")},${a})`;

/** The one line: a road under the car, the edge a row stands on, and a voice that runs out of Aria both ways. */
export function drawLine(c: CanvasRenderingContext2D, w: number, h: number, { t, talk, mouth, loud, day, lift, drawn, lines, road }: Look) {
  c.clearRect(0, 0, w, h);
  const [main, soft] = (day ? DAY : NIGHT).aria, step = w < 700 ? 5 : 7, end = w * drawn, wide = Math.max(w, 700);
  const say = (x: number, i: number) => {
    const d = Math.abs(x - mouth) / wide, s = swell(d * 6.2 - t * 2.1 + i * 0.09);
    return (Math.sin(d * 44 - t * 11 + i * 0.34) * 0.6 + Math.sin(d * 21 - t * 6.4 + i * 0.58) * 0.4) * loud * (1 - i * 0.12) * span(d, 0.05, 0.22) * (0.08 + 0.92 * s * s) * talk;
  };
  lines.forEach(({ y, alpha }, n) => {
    if (alpha <= 0.01) return;
    for (let i = n === 0 && talk > 0.01 ? 5 : 0; i >= 0; i--) {
      c.beginPath();
      for (let x = 0; x <= end + step; x += step) {
        const at = Math.min(x, end), up = n === 0 ? lift(at) + (talk > 0.01 ? say(at, i) : 0) : 0;
        if (x) c.lineTo(at, y - up);
        else c.moveTo(at, y - up);
      }
      if (!i) {
        c.lineWidth = 9;
        c.strokeStyle = rgba(soft, 0.13 * alpha);
        c.stroke();
      }
      c.lineWidth = i ? 1.15 : 2.2;
      c.strokeStyle = rgba(i ? soft : main, (i ? 0.6 - i * 0.08 : 1) * alpha);
      c.stroke();
    }
    // the bright end of it, while it is being drawn
    if (drawn < 1) {
      c.fillStyle = rgba(main, alpha * clamp((1 - drawn) * 30));
      c.beginPath();
      c.arc(end, y, 4, 0, 7);
      c.fill();
    }
  });
  if (road.alpha <= 0.01) return;
  // lane marks, brightest near the car
  const y = lines[0].y + Math.min(30, h * 0.1), GAP = 150, reach = Math.min(w * 0.5, 620);
  for (let x = -((road.shift % GAP) + GAP) % GAP; x < Math.min(w, end); x += GAP) {
    const near = 1 - clamp(Math.abs(x + 35 - road.x) / reach);
    if (near <= 0) continue;
    c.fillStyle = rgba(day ? soft : main, near * road.alpha * (day ? 0.5 : 0.34));
    c.fillRect(x, y, 70, 2);
  }
}
