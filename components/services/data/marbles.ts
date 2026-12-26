import { mix } from "@/lib/scene";

/*
 * Marbles on a canvas: one for every record. Each is told where to lie, how large it is and whether it counts,
 * and rolls there on a spring. Drawn from four small prepared pictures, so it costs next to nothing on any device.
 */
type Marble = { x: number; y: number; r: number; on: number; a: number; vx: number; vy: number; to: { x: number; y: number; r: number; on: number; a: number }; lift: number };

const TONES = {
  dark: { on: ["#ffb3a6", "#f4403c", "#6d0a10"], off: ["#8b94a5", "#444a56", "#14161b"], shade: "0,0,0", dark: 0.62 },
  light: { on: ["#ff9c8d", "#d3121a", "#75030d"], off: ["#ffffff", "#b4c5ef", "#7288c6"], shade: "24,52,130", dark: 0.34 },
};
const S = 160; // the prepared picture; the ball fills 96 of it, the rest is room for its shadow
const BALL = 48;

function picture([light, body, deep]: string[], shade: string, dark: number) {
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!, m = S / 2;
  const drop = g.createRadialGradient(m + 9, m + 20, BALL * 0.4, m + 9, m + 20, BALL * 1.32);
  drop.addColorStop(0, `rgba(${shade},${dark})`);
  drop.addColorStop(1, `rgba(${shade},0)`);
  g.fillStyle = drop;
  g.fillRect(0, 0, S, S);
  g.beginPath();
  g.arc(m, m, BALL, 0, Math.PI * 2);
  const ball = g.createRadialGradient(m - 17, m - 20, 3, m - 4, m - 4, BALL * 1.16);
  ball.addColorStop(0, light);
  ball.addColorStop(0.34, body);
  ball.addColorStop(1, deep);
  g.fillStyle = ball;
  g.fill();
  g.clip();
  const back = g.createRadialGradient(m + 14, m + 30, 2, m + 14, m + 30, 30); // light that comes back from the table
  back.addColorStop(0, "rgba(255,255,255,0.2)");
  back.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = back;
  g.fillRect(0, 0, S, S);
  g.translate(m - 17, m - 21);
  g.rotate(-0.7);
  g.scale(1, 0.6);
  const spark = g.createRadialGradient(0, 0, 0, 0, 0, 13);
  spark.addColorStop(0, "rgba(255,255,255,0.95)");
  spark.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = spark;
  g.fillRect(-14, -14, 28, 28);
  return c;
}

export function makeMarbles(canvas: HTMLCanvasElement, n: number) {
  const g = canvas.getContext("2d")!;
  let light = false, on = picture(TONES.dark.on, TONES.dark.shade, TONES.dark.dark), off = picture(TONES.dark.off, TONES.dark.shade, TONES.dark.dark), dpr = 1;
  const all: Marble[] = Array.from({ length: n }, () => ({ x: 0, y: 0, r: 1, on: 0, a: 1, vx: 0, vy: 0, lift: 0, to: { x: 0, y: 0, r: 1, on: 0, a: 1 } }));
  const tone = () => {
    const now = document.documentElement.classList.contains("light");
    if (now === light) return;
    light = now;
    const t = light ? TONES.light : TONES.dark;
    on = picture(t.on, t.shade, t.dark);
    off = picture(t.off, t.shade, t.dark);
  };
  return {
    all,
    ctx: g,
    size(w: number, h: number) {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    },
    aim(i: number, x: number, y: number, r: number, lit = 1, a = 1) {
      const t = all[i].to;
      t.x = x; t.y = y; t.r = r; t.on = lit; t.a = a;
    },
    /** dt 0 puts every marble where it belongs at once. */
    move(dt: number, stiff = 90) {
      for (const m of all) {
        const t = m.to;
        if (!dt) { m.x = t.x; m.y = t.y; m.r = t.r; m.on = t.on; m.a = t.a; m.vx = m.vy = 0; continue; }
        const damp = 2 * Math.sqrt(stiff) * 0.82;
        for (let k = 0; k < 2; k++) {
          const h = dt / 2;
          m.vx += ((t.x - m.x) * stiff - m.vx * damp) * h;
          m.vy += ((t.y - m.y) * stiff - m.vy * damp) * h;
          m.x += m.vx * h;
          m.y += m.vy * h;
        }
        const e = 1 - Math.exp(-dt * 8);
        m.r = mix(m.r, t.r, e);
        m.on = mix(m.on, t.on, e);
        m.a = mix(m.a, t.a, e);
      }
    },
    still: () => all.every((m) => Math.abs(m.vx) + Math.abs(m.vy) < 0.6 && Math.abs(m.to.x - m.x) + Math.abs(m.to.y - m.y) < 0.3 && Math.abs(m.to.on - m.on) < 0.01 && Math.abs(m.to.a - m.a) < 0.01),
    clear() {
      tone();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    },
    paint() {
      for (const m of all) {
        if (m.a < 0.01) continue;
        const s = (m.r / BALL) * S * (1 + m.lift * 0.24), x = m.x - s / 2, y = m.y - s / 2 - m.lift * m.r * 0.3;
        g.globalAlpha = m.a;
        if (m.on < 0.99) g.drawImage(off, x, y, s, s);
        if (m.on > 0.01) {
          g.globalAlpha = m.a * m.on;
          g.drawImage(on, x, y, s, s);
        }
      }
      g.globalAlpha = 1;
    },
  };
}
