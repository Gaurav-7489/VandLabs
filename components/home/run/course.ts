/**
 * The course of the ball run (RunScene): where everything is, as plain functions of a place along the way.
 * From top to bottom, round one upright axis: a peg board that sorts, a spiral drawn as a plan, a helix that
 * is built, and the floor on which many of them stand.
 */
import * as THREE from "three";
import { rng } from "@/lib/mark";

const TAU = Math.PI * 2;
export const RED = 0.21;
export const BALL = 0.15;

/* ---- the peg board ---- */
export const ROWS = 10;
export const GAP = 0.62;
const DROP = 0.56;
const FIRST = 8.8;
export const PEGS: [number, number][] = [];
for (let r = 0; r < ROWS; r++) for (let j = -5; j <= 5 + (r % 2); j++) PEGS.push([(j - (r % 2) / 2) * GAP, FIRST - r * DROP]);

export type Drop = { from: THREE.Vector3; turns: number[]; bin: number; rank: number; release: number; red: boolean };

/** The balls, in the order in which they fall: together they always make the same clear shape. */
export function drops(count: number): Drop[] {
  const r = rng(5), list: Drop[] = [];
  const share = [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1].map((n) => Math.round((n / 1024) * count));
  share.forEach((n, bin) => {
    for (let i = 0; i < n; i++) {
      const turns = Array.from({ length: ROWS }, (_, k) => (k < bin ? 1 : 0)).map((v) => ({ v, o: r() })).sort((a, b) => a.o - b.o).map((x) => x.v);
      const a = r() * TAU, d = 2.4 + r() * 3.8;
      list.push({ from: new THREE.Vector3(Math.cos(a) * d * 1.05, 5.6 + Math.sin(a) * d * 0.95, 1 + r() * 4.2), turns, bin, rank: 0, release: 0, red: false });
    }
  });
  list.sort(() => r() - 0.5);
  // the one that matters falls early and is the first in the middle
  const red = list.findIndex((b) => b.bin === 5);
  const [one] = list.splice(red, 1);
  one.red = true;
  one.from.set(-2.2, 7.4, 4.2);
  list.splice(5, 0, one);
  const filled = new Array(11).fill(0);
  list.forEach((b, i) => {
    b.rank = filled[b.bin]++;
    b.release = 0.1 + (i / list.length) * 0.72;
  });
  return list;
}

/** Where a ball lies in its bin: two by two, each resting on the ones before. */
export function rest(b: Drop, out: THREE.Vector3) {
  const x = (b.bin - 5) * GAP;
  if (b.red) return out.set(x, RED, 0);
  return out.set(x + (b.rank % 2 ? 0.135 : -0.135), BALL + b.rank * 0.128 + (b.bin === 5 ? 0.17 : 0), 0);
}

const end = new THREE.Vector3();
/** A ball on its way, 0 in the air around the board, 1 in its bin. */
export function falling(b: Drop, v: number, out: THREE.Vector3) {
  const top = FIRST + 0.75;
  if (v < 0.3) {
    const t = v / 0.3, e = t * t * (3 - 2 * t);
    out.copy(b.from);
    out.x += -out.x * e;
    out.z += -out.z * Math.min(1, e * 1.25);
    out.y += (top - out.y) * e + Math.sin(e * Math.PI) * 0.7;
    return out;
  }
  const way = ((v - 0.3) / 0.7) * (ROWS + 1.6), n = Math.floor(way);
  let x = 0;
  for (let i = 0; i < Math.min(n, ROWS); i++) x += (b.turns[i] - 0.5) * GAP;
  if (n >= ROWS) {
    const t = Math.min(1, (way - ROWS) / 1.6);
    rest(b, end);
    const y0 = FIRST - (ROWS - 1) * DROP + 0.05;
    return out.set(x + (end.x - x) * Math.min(1, t * 1.6), y0 + (end.y - y0) * t * t, 0);
  }
  const t = way - n, y0 = n ? FIRST - (n - 1) * DROP + 0.2 : top, y1 = FIRST - n * DROP + 0.2;
  const by = n ? (b.turns[n - 1] - 0.5) * GAP : 0;
  // n counts the pegs already hit: off the last one in an arc, onto the next
  const x0 = n ? x - by : 0;
  return out.set(x0 + by * t, y0 + (y1 - y0) * t * t + (n ? 0.62 * t * (1 - t) * (1 - t) : 0), 0);
}

/** The outline of the full bins: the pattern in the noise. */
export function outline(count: number) {
  const h = (x: number) => 0.34 + Math.exp((-x * x) / (2 * (GAP * 1.6) ** 2)) * count * 0.246 * 0.128;
  return new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => { const x = -3.5 + (i / 40) * 7; return new THREE.Vector3(x, h(x) + 0.16, 0.36); }));
}

/* ---- the plan and the helix: the way of the red ball's middle ---- */
const TURNS_PLAN = 2.25;
const TURNS_BUILT = 2.75;
export const PLAN = -4;
export const FLOOR = -11.45;
export function plan(u: number, out: THREE.Vector3) {
  const a = u * TURNS_PLAN * TAU, r = 0.3 + 2.9 * u ** 0.86;
  return out.set(Math.cos(a) * r, PLAN - 0.4 * u, Math.sin(a) * r);
}
export function helix(u: number, out: THREE.Vector3) {
  const a = (TURNS_PLAN + u * TURNS_BUILT) * TAU, r = 3.2 - 0.9 * u;
  return out.set(Math.cos(a) * r, PLAN - 0.4 - 6.6 * u, Math.sin(a) * r);
}
/** Along the floor, away from the last block. */
export const lane = (u: number, out: THREE.Vector3) => out.set(2.3, PLAN - 7 - 0.12 * u, u * 7);

const ahead = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), basis = new THREE.Matrix4();
/** How a piece of track lies at a place on the way: along it, and leaning into the turn. */
export function lie(way: typeof helix, u: number, at: THREE.Vector3, turn: THREE.Quaternion, lean = 0.16) {
  const e = 0.002, a = Math.max(0, u - e), b = Math.min(1, u + e);
  way(b, ahead);
  way(a, at);
  ahead.sub(at).normalize();
  way(u, at);
  side.set(0, 1, 0).cross(ahead).normalize();
  up.copy(ahead).cross(side).normalize();
  basis.makeBasis(side, up, ahead);
  turn.setFromRotationMatrix(basis);
  if (lean) turn.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), lean));
}

/** A piece of track: a block with a groove, one unit long, its surface a little under the ball's middle. */
export function groove(low: boolean) {
  const s = new THREE.Shape(), w = 0.33, h = 0.27, half = 0.216;
  s.moveTo(-w, -h);
  s.lineTo(w, -h);
  s.lineTo(w, 0);
  s.lineTo(half, 0);
  const steps = low ? 6 : 12, a0 = Math.atan2(-0.08, half), a1 = -Math.PI - a0;
  for (let i = 1; i <= steps; i++) { const a = a0 + ((a1 - a0) * i) / steps; s.lineTo(Math.cos(a) * 0.23, 0.08 + Math.sin(a) * 0.23); }
  s.lineTo(-w, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: !low, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, steps: 1 });
  g.translate(0, -0.05, -0.5);
  return g;
}

/** The whole helix with its posts in one piece, for the many that stand further off. */
export function tower(low: boolean, posts: string) {
  const parts: number[] = [], w = 0.33, n = low ? 34 : 56;
  let track = 0;
  const prof = [[-w, -0.3], [w, -0.3], [w, -0.05], [0.2, -0.05], [0.11, -0.17], [-0.11, -0.17], [-0.2, -0.05], [-w, -0.05]];
  const at = new THREE.Vector3(), q = new THREE.Quaternion(), ring = (u: number) => { lie(helix, u, at, q); return prof.map(([x, y]) => new THREE.Vector3(x, y, 0).applyQuaternion(q).add(at)); };
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => parts.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  let was = ring(0);
  for (let i = 1; i <= n; i++) {
    const now = ring(i / n);
    prof.forEach((_, k) => { const m = (k + 1) % prof.length; tri(was[k], was[m], now[k]); tri(was[m], now[m], now[k]); });
    was = now;
  }
  track = parts.length / 3;
  for (let i = 0; i < 12; i++) {
    helix((i + 0.5) / 12, at);
    const s = 0.045, x = at.x, z = at.z, y = at.y - 0.2, c = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => [x + a, z + b]);
    c.forEach(([ax, az], k) => {
      const [bx, bz] = c[(k + 1) % 4];
      const p = [new THREE.Vector3(ax, FLOOR, az), new THREE.Vector3(bx, FLOOR, bz), new THREE.Vector3(bx, y, bz), new THREE.Vector3(ax, y, az)];
      tri(p[0], p[2], p[1]);
      tri(p[0], p[3], p[2]);
    });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(parts, 3));
  g.computeVertexNormals();
  // the posts are a tone darker than the track
  const tones = new Float32Array(parts.length).fill(1), post = new THREE.Color(posts);
  for (let i = track; i < parts.length / 3; i++) post.toArray(tones, i * 3);
  g.setAttribute("color", new THREE.BufferAttribute(tones, 3));
  // stands on the floor, so that it can grow out of it
  g.translate(0, -FLOOR, 0);
  return g;
}

/** Where the others stand: rows round the first, nearest first. */
export function field(low: boolean) {
  const out: { x: number; z: number; d: number }[] = [], step = 8.6, n = low ? 2 : 3;
  for (let i = -n; i <= n; i++) for (let j = -n - 1; j <= n - 1; j++) {
    const x = (i + (Math.abs(j) % 2) * 0.5) * step, z = j * step * 0.92, d = Math.hypot(x, z);
    if (d > 1 && d < step * (n + 0.9)) out.push({ x, z, d });
  }
  return out.sort((a, b) => a.d - b.d);
}

/* ---- the camera: where it is and what it looks at, along the way ---- */
const VIEWS: [at: number, x: number, y: number, z: number, tx: number, ty: number, tz: number][] = [
  [0, 3.4, 6.2, 21, 0, 5, 0],
  [0.55, 1, 5.2, 20, 0, 4.7, 0],
  [0.92, -1.6, 4.2, 17.5, 0, 3.1, 0],
  [1.12, -2.6, 0.6, 14.5, 0, -2.2, 0],
  [1.45, -3.6, 1.4, 11.6, 0, -4.4, 0],
  [1.9, 2.6, 0, 12.6, 0.3, -5, 0],
  [2.35, 6, -3.6, 13.6, 0, -6.9, 0],
  [2.8, 0.4, -6.2, 14.6, 0.2, -9, 0],
  [3.12, -3.6, -6.4, 17, 0.8, -9.8, 1],
  [3.5, 1.8, 0.6, 28, 0, -9.4, -1],
  [4, 8.6, 6.4, 38, 0, -9.6, -3],
];
export function view(p: number, eye: THREE.Vector3, target: THREE.Vector3) {
  let i = 0;
  while (i < VIEWS.length - 2 && VIEWS[i + 1][0] < p) i++;
  const a = VIEWS[i], b = VIEWS[i + 1], gap = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / gap));
  const value = (k: number) => {
    // a smooth way through all the places
    const slope = (j: number) => (j <= 0 || j >= VIEWS.length - 1 ? 0 : (VIEWS[j + 1][k] - VIEWS[j - 1][k]) / (VIEWS[j + 1][0] - VIEWS[j - 1][0]));
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * gap * slope(i) + (-2 * t3 + 3 * t2) * b[k] + (t3 - t2) * gap * slope(i + 1);
  };
  eye.set(value(1), value(2), value(3));
  target.set(value(4), value(5), value(6));
}
