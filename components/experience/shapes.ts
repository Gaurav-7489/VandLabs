/**
 * Point-cloud targets for the particle field. Every generator returns `count` xyz triples,
 * so the field can blend any shape into any other on the GPU.
 */

type Rand = () => number;

/** Small deterministic PRNG so the server and every visit build the same field. */
export function mulberry32(seed: number): Rand {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The VandLabs mark, as polygons in the original artwork's coordinates (see components/ui/Logo.tsx).
const MARK_POLYS: [number, number][][] = [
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

function inPoly(x: number, y: number, poly: [number, number][]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function edgePoint(r: Rand): [number, number] {
  // pick an edge weighted by length
  const edges: [number, number, number, number, number][] = [];
  let total = 0;
  for (const p of MARK_POLYS) {
    for (let i = 0; i < p.length; i++) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      edges.push([a[0], a[1], b[0], b[1], len]);
      total += len;
    }
  }
  let k = r() * total;
  for (const e of edges) {
    if ((k -= e[4]) <= 0) {
      const t = r();
      return [e[0] + (e[2] - e[0]) * t, e[1] + (e[3] - e[1]) * t];
    }
  }
  return [edges[0][0], edges[0][1]];
}

export function markShape(count: number, r: Rand) {
  const out = new Float32Array(count * 3);
  const cx = 631;
  const cy = 552;
  const s = 6.2 / 612;
  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    if (r() < 0.3) {
      [x, y] = edgePoint(r);
    } else {
      for (let tries = 0; tries < 60; tries++) {
        x = 325 + r() * 612;
        y = 340 + r() * 425;
        if (inPoly(x, y, MARK_POLYS[0]) || inPoly(x, y, MARK_POLYS[1])) break;
      }
    }
    out[i * 3] = (x - cx) * s;
    out[i * 3 + 1] = -(y - cy) * s;
    out[i * 3 + 2] = (r() - 0.5) * 0.35;
  }
  return out;
}

export function cloudShape(count: number, r: Rand) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = r() * 2 - 1;
    const th = r() * Math.PI * 2;
    const rad = 3 + Math.pow(r(), 0.6) * 9;
    const s = Math.sqrt(1 - u * u);
    out[i * 3] = rad * s * Math.cos(th) * 1.4;
    out[i * 3 + 1] = rad * u * 0.75;
    out[i * 3 + 2] = rad * s * Math.sin(th) - 4;
  }
  return out;
}

export function coreShape(count: number, r: Rand) {
  const out = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const inner = r() < 0.22;
    const y = 1 - (i / (count - 1)) * 2;
    const rr = Math.sqrt(1 - y * y);
    const th = golden * i;
    const R = inner ? 0.6 + r() * 1.6 : 2.5 + (r() - 0.5) * 0.06;
    out[i * 3] = Math.cos(th) * rr * R;
    out[i * 3 + 1] = y * R;
    out[i * 3 + 2] = Math.sin(th) * rr * R;
  }
  return out;
}

/** Two halves: a torus for Studio (side 0) and a lattice cube for Intelligence (side 1). */
export function splitShape(count: number, r: Rand, side: Float32Array) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    if (side[i] < 0.5) {
      const u = r() * Math.PI * 2;
      const v = r() * Math.PI * 2;
      const R = 1.55;
      const tube = 0.55 + (r() - 0.5) * 0.04;
      const x = (R + tube * Math.cos(v)) * Math.cos(u);
      const y = (R + tube * Math.cos(v)) * Math.sin(u);
      const z = tube * Math.sin(v);
      // tilt the torus
      out[i * 3] = x - 3.4;
      out[i * 3 + 1] = y * 0.82 - z * 0.57;
      out[i * 3 + 2] = y * 0.57 + z * 0.82;
    } else {
      // lattice: points on the edges of a 3x3x3 grid of cubes
      const n = 3;
      const size = 3.4;
      const axis = Math.floor(r() * 3);
      const a = Math.floor(r() * (n + 1)) / n - 0.5;
      const b = Math.floor(r() * (n + 1)) / n - 0.5;
      const t = r() - 0.5;
      const p = axis === 0 ? [t, a, b] : axis === 1 ? [a, t, b] : [a, b, t];
      out[i * 3] = p[0] * size + 3.4;
      out[i * 3 + 1] = p[1] * size;
      out[i * 3 + 2] = p[2] * size;
    }
  }
  return out;
}

export function terrainShape(count: number, r: Rand) {
  const out = new Float32Array(count * 3);
  const cols = Math.ceil(Math.sqrt(count * 1.6));
  const rows = Math.ceil(count / cols);
  for (let i = 0; i < count; i++) {
    const cx = i % cols;
    const cz = Math.floor(i / cols);
    out[i * 3] = (cx / cols - 0.5) * 30 + (r() - 0.5) * 0.04;
    out[i * 3 + 1] = -2.2;
    out[i * 3 + 2] = (cz / rows) * -34 + 6;
  }
  return out;
}

/** Lanes of moving light running to the horizon. The shader moves them along z. */
export function roadShape(count: number, r: Rand) {
  const out = new Float32Array(count * 3);
  const lanes = [-7, -4.6, -2.3, 0, 2.3, 4.6, 7];
  for (let i = 0; i < count; i++) {
    const k = r();
    if (k < 0.78) {
      const lane = lanes[Math.floor(r() * lanes.length)];
      out[i * 3] = lane + (r() - 0.5) * 0.12;
      out[i * 3 + 1] = -2.1 + (r() - 0.5) * 0.04;
      out[i * 3 + 2] = -40 + r() * 46;
    } else {
      // scattered ground dust between the lanes
      out[i * 3] = (r() - 0.5) * 26;
      out[i * 3 + 1] = -2.2 + r() * 0.05;
      out[i * 3 + 2] = -40 + r() * 46;
    }
  }
  return out;
}

/** Construction geometry: concentric rings and guide lines, like a logo being drawn. */
export function ringsShape(count: number, r: Rand) {
  const out = new Float32Array(count * 3);
  const radii = [0.9, 1.6, 2.4, 3.2, 4.1];
  for (let i = 0; i < count; i++) {
    const k = r();
    if (k < 0.82) {
      const R = radii[Math.floor(r() * radii.length)];
      const th = r() * Math.PI * 2;
      out[i * 3] = Math.cos(th) * R;
      out[i * 3 + 1] = Math.sin(th) * R;
      out[i * 3 + 2] = (r() - 0.5) * 0.08;
    } else {
      // guide lines at 0, 60 and 120 degrees
      const ang = (Math.floor(r() * 3) * Math.PI) / 3;
      const t = (r() - 0.5) * 9;
      out[i * 3] = Math.cos(ang) * t;
      out[i * 3 + 1] = Math.sin(ang) * t;
      out[i * 3 + 2] = 0;
    }
  }
  return out;
}
