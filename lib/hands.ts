/**
 * Procedural point-cloud hands for the contact scene. Plain TypeScript (no three.js) so the same
 * geometry feeds the WebGL particles and the static SVG fallback.
 *
 * A hand is modelled as a rounded palm, five fingers of three tapered capsules each, and a forearm
 * that fades out. Points are spread over the surfaces in proportion to their area, with a seeded
 * generator so every render is identical. The model is a left hand reaching along +x with its
 * fingertips ending at x = 0; the right hand is its mirror image.
 */

export type HandCloud = {
  /** xyz per point */
  positions: Float32Array;
  /** 0..1, how visible the point is (the forearm fades out toward the elbow) */
  fade: Float32Array;
  /** 0..1, how far along the reach the point is (0 elbow, 1 fingertip) */
  reach: Float32Array;
  /** 0..1 random value per point, for shimmer */
  seed: Float32Array;
  count: number;
};

type V = [number, number, number];

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: V, s: number): V => [a[0] * s, a[1] * s, a[2] * s];
const len = (a: V) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V): V => scale(a, 1 / (len(a) || 1));
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Rotate v around a unit axis by angle (Rodrigues). */
function rotate(v: V, axis: V, angle: number): V {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const d = v[0] * axis[0] + v[1] * axis[1] + v[2] * axis[2];
  const k = cross(axis, v);
  return [v[0] * c + k[0] * s + axis[0] * d * (1 - c), v[1] * c + k[1] * s + axis[1] * d * (1 - c), v[2] * c + k[2] * s + axis[2] * d * (1 - c)];
}

type Capsule = { a: V; b: V; ra: number; rb: number };

/** A finger as a chain of capsules: each joint bends the direction toward the palm side (-z). */
function chain(base: V, dir: V, lengths: number[], radii: number[], curls: number[], bendAxis: V): Capsule[] {
  const out: Capsule[] = [];
  let p = base;
  let d = norm(dir);
  lengths.forEach((l, i) => {
    d = norm(rotate(d, bendAxis, curls[i]));
    const q = add(p, scale(d, l));
    out.push({ a: p, b: q, ra: radii[i], rb: radii[i + 1] ?? radii[i] * 0.82 });
    p = q;
  });
  return out;
}

/** The capsules that make up one left hand (palm excluded), in hand units (~cm). */
function skeleton(): { fingers: Capsule[]; forearm: Capsule } {
  // bending toward the palm (palm faces -z) is a rotation about -y for a finger pointing +x
  const bend: V = [0, -1, 0];
  const fingers: Capsule[] = [];
  const spec = [
    // y at the knuckle, spread angle, phalanx lengths, radii, curl per joint
    { y: 2.85, spread: 0.1, l: [4.1, 2.5, 1.9], r: [0.86, 0.76, 0.66, 0.56], c: [0.04, 0.1, 0.08] }, // index, leading
    { y: 0.95, spread: 0.02, l: [4.5, 2.8, 2.0], r: [0.88, 0.78, 0.67, 0.56], c: [0.16, 0.26, 0.2] }, // middle
    { y: -0.95, spread: -0.06, l: [4.2, 2.6, 1.9], r: [0.84, 0.74, 0.63, 0.53], c: [0.26, 0.36, 0.26] }, // ring
    { y: -2.7, spread: -0.16, l: [3.3, 2.0, 1.7], r: [0.74, 0.65, 0.56, 0.47], c: [0.34, 0.42, 0.3] }, // little
  ];
  for (const f of spec) {
    const dir = rotate([1, 0, 0], [0, 0, 1], f.spread);
    fingers.push(...chain([0, f.y, 0], dir, f.l, f.r, f.c, bend));
  }
  // thumb: from the wrist side of the palm, angled out and slightly under
  fingers.push(...chain([-6.6, 3.0, -0.9], [0.86, 0.22, -0.46], [3.4, 2.8, 2.2], [1.2, 1.0, 0.86, 0.7], [0, 0.16, 0.12], [0, 0, -1]));
  const forearm: Capsule = { a: [-9.4, 0.15, 0], b: [-19.5, 0.6, 0.15], ra: 2.25, rb: 2.6 };
  return { fingers, forearm };
}

function capsuleArea(c: Capsule) {
  return Math.PI * (c.ra + c.rb) * len(add(c.b, scale(c.a, -1)));
}

/**
 * Build one hand's cloud. `count` is the approximate total number of points.
 * The returned cloud is a left hand with fingertips near x = 0.
 */
export function buildHand(count: number, seed = 1): HandCloud {
  const r = rng(seed);
  const { fingers, forearm } = skeleton();

  // palm: a rounded box from the wrist (x = -9.2) to the knuckles (x = 0)
  const palm = { min: [-9.2, -3.6, -1.35] as V, max: [0, 3.9, 1.35] as V };
  const palmArea = 2 * (9.2 * 7.5 + 9.2 * 2.7 + 7.5 * 2.7);
  const fingerAreas = fingers.map(capsuleArea);
  const forearmArea = capsuleArea(forearm) * 0.6; // fewer points: it fades out anyway
  const total = palmArea + fingerAreas.reduce((a, b) => a + b, 0) + forearmArea;

  const pos: number[] = [];
  const fade: number[] = [];
  const reach: number[] = [];
  const seeds: number[] = [];
  const tipX = 8.6; // roughly where the index fingertip ends, for the reach value
  const push = (p: V, f: number) => {
    // shift so the index fingertip sits at the origin: the two hands meet at x = 0
    pos.push(p[0] - tipX, p[1], p[2]);
    fade.push(f);
    reach.push(Math.min(1, Math.max(0, (p[0] + 21) / (21 + tipX))));
    seeds.push(r());
  };

  const sampleCapsule = (c: Capsule, n: number, fadeOf: (t: number) => number) => {
    const axis = add(c.b, scale(c.a, -1));
    const d = norm(axis);
    const u = norm(Math.abs(d[2]) < 0.9 ? cross(d, [0, 0, 1]) : cross(d, [1, 0, 0]));
    const v = cross(d, u);
    for (let i = 0; i < n; i++) {
      const t = r();
      const th = r() * Math.PI * 2;
      const rad = c.ra + (c.rb - c.ra) * t;
      const ring = add(scale(u, Math.cos(th) * rad), scale(v, Math.sin(th) * rad));
      // round the far end of the capsule so fingertips read as tips, not cut tubes
      const cap = t > 0.92 ? (t - 0.92) / 0.08 : 0;
      const p = add(add(c.a, scale(axis, t)), scale(ring, Math.sqrt(1 - cap * cap * 0.85)));
      push(add(p, scale(d, cap * rad * 0.6)), fadeOf(t));
    }
  };

  // palm surface: points on the box, pulled toward an ellipsoid to soften the edges
  const nPalm = Math.round((palmArea / total) * count);
  const size: V = [palm.max[0] - palm.min[0], palm.max[1] - palm.min[1], palm.max[2] - palm.min[2]];
  const centre: V = scale(add(palm.min, palm.max), 0.5);
  for (let i = 0; i < nPalm; i++) {
    const face = r() * palmArea;
    let p: V;
    const a = r();
    const b = r();
    if (face < 2 * size[0] * size[1]) p = [palm.min[0] + a * size[0], palm.min[1] + b * size[1], r() < 0.5 ? palm.min[2] : palm.max[2]];
    else if (face < 2 * size[0] * size[1] + 2 * size[0] * size[2]) p = [palm.min[0] + a * size[0], r() < 0.5 ? palm.min[1] : palm.max[1], palm.min[2] + b * size[2]];
    else p = [r() < 0.5 ? palm.min[0] : palm.max[0], palm.min[1] + a * size[1], palm.min[2] + b * size[2]];
    const rel = add(p, scale(centre, -1));
    const ell: V = [rel[0] / (size[0] / 2), rel[1] / (size[1] / 2), rel[2] / (size[2] / 2)];
    const k = 1 / (len(ell) || 1);
    const rounded = add(centre, [rel[0] * k, rel[1] * k, rel[2] * k]);
    // mostly ellipsoid so the palm reads as flesh, and narrower toward the wrist
    const q = add(scale(p, 0.3), scale(rounded, 0.7));
    const w = 0.74 + 0.26 * ((q[0] - palm.min[0]) / size[0]);
    push([q[0], centre[1] + (q[1] - centre[1]) * w, q[2]], 1);
  }

  fingers.forEach((c, i) => sampleCapsule(c, Math.round((fingerAreas[i] / total) * count), () => 1));
  sampleCapsule(forearm, Math.round((forearmArea / total) * count), (t) => Math.max(0, 1 - t * 1.4));

  return {
    positions: new Float32Array(pos),
    fade: new Float32Array(fade),
    reach: new Float32Array(reach),
    seed: new Float32Array(seeds),
    count: pos.length / 3,
  };
}

/** Mirror a left hand into a right hand (x -> -x). */
export function mirror(h: HandCloud): HandCloud {
  const p = new Float32Array(h.positions);
  for (let i = 0; i < p.length; i += 3) p[i] = -p[i];
  return { ...h, positions: p };
}

/** Pose shared by the scene and the fallback: tilt so the fingers fan toward the viewer. */
export const HAND_POSE = { scale: 0.17, tilt: 0.55, yaw: 0.28, lift: 0.35 };

/**
 * 2D projection of both hands, for the SVG fallback. Returns [x, y, opacity] triples in a
 * 1000 x 420 viewBox, with the hands nearly touching at the centre.
 */
export function handsSilhouette(count = 1400, gap = 0.12): [number, number, number][] {
  const out: [number, number, number][] = [];
  const left = buildHand(count, 3);
  const { scale: s, tilt, yaw, lift } = HAND_POSE;
  const place = (h: HandCloud, side: -1 | 1) => {
    for (let i = 0; i < h.count; i++) {
      let p: V = [h.positions[i * 3] * (side < 0 ? 1 : -1), h.positions[i * 3 + 1], h.positions[i * 3 + 2]];
      p = rotate(p, [1, 0, 0], tilt);
      p = rotate(p, [0, 1, 0], yaw * -side);
      const x = p[0] * s + side * gap;
      const y = p[1] * s + (side < 0 ? -lift : lift) * 0.4;
      out.push([500 + x * 120, 210 - y * 120, h.fade[i]]);
    }
  };
  place(left, -1);
  place(left, 1);
  return out;
}
