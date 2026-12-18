/**
 * The VandLabs "VL" mark as polygons (same artwork as components/ui/Logo.tsx), with a seeded
 * sampler so the hero's 3D point cloud and its SVG fallback draw the same structure.
 */
export const MARK_POLYS: [number, number][][] = [
  [
    [325, 340],
    [442, 340],
    [612, 620],
    [556, 722],
  ],
  [
    [762, 450],
    [822, 450],
    [652, 697],
    [937, 697],
    [898, 765],
    [548, 765],
  ],
];
export const MARK_BOX = { x: 300, y: 320, w: 660, h: 470 };
const CX = 631;
const CY = 552;

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function inside(x: number, y: number, poly: [number, number][]) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** Points inside the mark (artwork units), a share of them placed on the outline so edges read crisply. */
export function sampleMark(n: number, seed = 7, edgeShare = 0.35): [number, number][] {
  const r = rng(seed);
  const out: [number, number][] = [];
  const edges: [number, number, number, number][] = [];
  let perim = 0;
  for (const p of MARK_POLYS)
    for (let i = 0; i < p.length; i++) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      edges.push([a[0], a[1], b[0], b[1]]);
      perim += len;
    }
  const nEdge = Math.round(n * edgeShare);
  for (let k = 0; k < nEdge; k++) {
    let d = r() * perim;
    for (const [x1, y1, x2, y2] of edges) {
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (d <= len) {
        const t = d / len;
        out.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
        break;
      }
      d -= len;
    }
  }
  while (out.length < n) {
    const x = MARK_BOX.x + r() * MARK_BOX.w;
    const y = MARK_BOX.y + r() * MARK_BOX.h;
    if (MARK_POLYS.some((p) => inside(x, y, p))) out.push([x, y]);
  }
  return out;
}

/** Artwork units to scene units, centred, y up. */
export const toScene = (x: number, y: number, scale = 1 / 120): [number, number] => [(x - CX) * scale, -(y - CY) * scale];
