/**
 * How a letter-size sheet becomes a paper plane. The sheet is cut along every crease into flat faces, and
 * each face remembers the turns it takes: around which line, by which fold, and to which side. Folding is
 * then only a matter of turning the faces, so nothing stretches and nothing tears.
 */
export const W = 8.5, H = 11;
export type Fold = "corners" | "sides" | "keel" | "wings";
/** How far each fold has come, 0 to 1. */
export type Folds = Record<Fold, number>;
export const FLAT: Folds = { corners: 0, sides: 0, keel: 0, wings: 0 };
export const FULL: Record<Fold, number> = { corners: Math.PI * 0.995, sides: Math.PI * 0.97, keel: 1.4, wings: 1.29 };

type P = [number, number];
export type Turn = { by: Fold; a: P; d: P; sign: number };
export type Face = { points: P[]; turns: Turn[] };
type Work = Face & { flat: (p: P) => P };

export function creases(): Face[] {
  let faces: Work[] = [{ points: [[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]], turns: [], flat: (p) => p }];
  /* folds everything beyond the line a-b, on the side where `out` lies, up (1) or down (-1) */
  const fold = (by: Fold, a: P, b: P, out: P, up: 1 | -1, over: boolean) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const cross = (p: P) => d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0]);
    const side = Math.sign(cross(out));
    faces = faces.flatMap((f) => {
      const near: P[] = [], far: P[] = [];
      f.points.forEach((p, i) => {
        const q = f.points[(i + 1) % f.points.length], s = cross(f.flat(p)) * side, t = cross(f.flat(q)) * side;
        if (s <= 1e-6) near.push(p);
        if (s >= -1e-6) far.push(p);
        if ((s > 1e-6 && t < -1e-6) || (s < -1e-6 && t > 1e-6)) {
          const k = s / (s - t), m: P = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
          near.push(m);
          far.push(m);
        }
      });
      const mirror = (p: P): P => {
        const q = f.flat(p), c = cross(q);
        return over ? [q[0] + 2 * c * d[1], q[1] - 2 * c * d[0]] : q;
      };
      const out: Work[] = [];
      if (near.length > 2 && area(near) > 1e-4) out.push({ ...f, points: near });
      if (far.length > 2 && area(far) > 1e-4) out.push({ points: far, turns: [...f.turns, { by, a, d, sign: side * up }], flat: mirror });
      return out;
    });
  };
  const nose: P = [0, H / 2], slope = Math.tan(Math.PI / 8) * H;
  for (const s of [1, -1]) fold("corners", nose, [s * (W / 2), H / 2 - W / 2], [s * W, H], 1, true);
  for (const s of [1, -1]) fold("sides", nose, [s * slope, -H / 2], [s * W * 2, 0], 1, true);
  for (const s of [1, -1]) fold("wings", [s * 0.26, H / 2 - 0.63], [s * 1.3, -H / 2], [s * W, 0], -1, false);
  for (const s of [1, -1]) fold("keel", [0, H / 2], [0, -H / 2], [s * W, 0], 1, false);
  return faces.map(({ points, turns }) => ({ points, turns }));
}
const area = (p: P[]) => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;

/** Cuts a face into small triangles, so that a sheet that isn't folded yet can bend. */
export function triangles(face: P[], cell = 0.55): P[] {
  const clip = (poly: P[], axis: 0 | 1, at: number, keep: 1 | -1) => {
    const out: P[] = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length], s = (p[axis] - at) * keep, t = (q[axis] - at) * keep;
      if (s >= 0) out.push(p);
      if (s * t < 0) { const k = s / (s - t); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); }
    });
    return out;
  };
  const xs = face.map((p) => p[0]), ys = face.map((p) => p[1]), out: P[] = [];
  for (let i = Math.floor(Math.min(...xs) / cell); i * cell < Math.max(...xs); i++) {
    const column = clip(clip(face, 0, i * cell, 1), 0, (i + 1) * cell, -1);
    if (column.length < 3) continue;
    for (let j = Math.floor(Math.min(...ys) / cell); j * cell < Math.max(...ys); j++) {
      const c = clip(clip(column, 1, j * cell, 1), 1, (j + 1) * cell, -1);
      for (let k = 1; k < c.length - 1; k++) out.push(c[0], c[k], c[k + 1]);
    }
  }
  return out;
}
