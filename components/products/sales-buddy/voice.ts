import { clamp } from "@/lib/scene";

export type Voice = {
  /** 0 to 1: how loudly the line moves */
  level: number;
  /** 0 Aria, 1 the customer */
  who: number;
  /** 0 to 1: it rings */
  ring: number;
};

export const NIGHT = { aria: [[190, 211, 255], [72, 122, 255]], you: [[255, 138, 130], [244, 64, 60]] };
export const DAY = { aria: [[34, 84, 214], [92, 138, 255]], you: [[190, 14, 24], [236, 72, 76]] };
const blend = (a: number[], b: number[], t: number, alpha: number) => `rgba(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")},${alpha})`;
/** a smooth noise from 0 to 1 */
export const swell = (x: number) => clamp(0.5 + 0.36 * Math.sin(x * 1.7 + 0.6) + 0.3 * Math.sin(x * 2.9 - 1.1) + 0.2 * Math.sin(x * 5.3 + 2));

/**
 * The silent voice line: a few threads that swell where somebody is speaking. The swell runs along the
 * line, away from whoever speaks: out of Aria on the right, or towards her. `from` keeps the start of
 * the line clear, for words that stand in its way.
 */
export function drawVoice(c: CanvasRenderingContext2D, w: number, h: number, t: number, v: Voice, day: boolean, from = 0) {
  c.clearRect(0, 0, w, h);
  const tone = day ? DAY : NIGHT, dir = 1 - 2 * v.who, mid = h / 2, step = w < 700 ? 5 : 7;
  // two short pulls, a pause: a phone
  const beat = t % 2.7, pull = v.ring * (beat < 0.42 || (beat > 0.62 && beat < 1.04) ? 1 : 0.06);
  for (let i = 6; i >= 0; i--) {
    c.beginPath();
    const amp = h * 0.44 * (1 - i * 0.1), lag = i * 0.34;
    for (let x = -step; x <= w + step; x += step) {
      const u = x / Math.max(w, 700);
      const s = swell(u * 6.2 + dir * t * 2.1 + i * 0.09);
      const wave = Math.sin(u * 44 + dir * t * 11 + lag) * 0.6 + Math.sin(u * 21 + dir * t * 6.4 + lag * 1.7) * 0.4;
      const still = Math.sin(u * 5 + t * 0.9 + lag) * h * 0.018;
      const bell = Math.sin(u * 72 + i * 0.5) * Math.sin(t * 74 + i) * h * 0.075 * pull;
      const y = mid + still + wave * amp * v.level * (0.08 + 0.92 * s * s) + bell;
      if (x < 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.lineWidth = i ? 1.15 : 2.4;
    c.strokeStyle = blend(tone.aria[i ? 1 : 0], tone.you[i ? 1 : 0], v.who, i ? 0.62 - i * 0.07 : 1);
    c.stroke();
  }
  if (from <= 0) return;
  const g = c.createLinearGradient(from, 0, from + 140, 0);
  g.addColorStop(0, "#000");
  g.addColorStop(1, "transparent");
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = g;
  c.fillRect(0, 0, from + 140, h);
  c.globalCompositeOperation = "source-over";
}
