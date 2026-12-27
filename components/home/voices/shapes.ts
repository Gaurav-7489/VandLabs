/**
 * The two things that are written with what their owners said: a house, and a check mark on finished papers.
 * One unit is one row of writing, so walls are a whole number of rows high and no line is cut.
 */
export type V = [number, number, number];
/** What a face is made of; the colors belong to the theme (written.ts). */
export const FRONT = 0, LEFT = 1, TOP = 2, RIGHT = 3, INSIDE = 4, GLASS = 5, DOOR = 6;

const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const less = (a: V, b: V): V => add(a, b, -1);
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const size = (a: V) => Math.hypot(...a);
const unit = (a: V): V => { const l = size(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

type Part = { pos: number[]; at: number[]; how: number[] };
type Face = {
  /** where the writing begins, the way it runs, and the way its rows follow each other */
  from?: V; along?: V; down?: V;
  /** how far along the text already is, so that it can go on around a corner */
  after?: number;
  written?: number;
  /** height of a row */
  row?: number;
  /** its turn when the windows light up */
  turn?: number;
  edge?: boolean;
};

export class Shape {
  /** faces that hide what is behind them, and writing that floats on nothing */
  solid: Part = { pos: [], at: [], how: [] };
  air: Part = { pos: [], at: [], how: [] };
  lines: number[] = [];
  /** the shadows it throws on the ground: x0, z0, x1, z1 */
  shade: [number, number, number, number][] = [];
  private spin = 0;
  private move: V = [0, 0, 0];

  constructor(readonly look: V, readonly wide: number, readonly tall: number) {}

  /** everything that follows is turned by this angle and then moved */
  place(spin = 0, move: V = [0, 0, 0]) { this.spin = spin; this.move = move; }
  private put([x, y, z]: V): V {
    const c = Math.cos(this.spin), s = Math.sin(this.spin);
    return add([x * c + z * s, y, z * c - x * s], this.move);
  }

  line(...points: V[]) {
    for (let i = 1; i < points.length; i++) this.lines.push(...this.put(points[i - 1]), ...this.put(points[i]));
  }

  face(points: V[], kind: number, { from = points[0], along = unit(less(points[1], points[0])), down = unit(less(points[points.length - 1], points[0])), after = 0, written = 1, row = 1, turn = 0, edge = true }: Face = {}) {
    for (let i = 1; i < points.length - 1; i++) {
      for (const p of [points[0], points[i], points[i + 1]]) {
        const d = less(p, from);
        this.solid.pos.push(...this.put(p));
        this.solid.at.push((dot(d, along) + after) / row, dot(d, down) / row);
        this.solid.how.push(kind, written, turn);
      }
    }
    if (edge) this.line(...points, points[0]);
  }

  /** An upright wall seen from the front, from its upper left corner, with an opening left out. */
  wall(x0: number, y0: number, x1: number, y1: number, z: number, hole?: [number, number, number, number]) {
    const from: V = [x0, y1, z], o = { from, along: [1, 0, 0] as V, down: [0, -1, 0] as V, edge: false };
    const part = (a: number, b: number, c: number, d: number) => { if (c > a && d > b) this.face([[a, d, z], [c, d, z], [c, b, z], [a, b, z]], FRONT, o); };
    if (hole) {
      const [a, b, c, d] = hole;
      part(x0, d, x1, y1); part(x0, y0, x1, b); part(x0, b, a, d); part(c, b, x1, d);
      this.line([a, b, z], [c, b, z], [c, d, z], [a, d, z], [a, b, z]);
    } else part(x0, y0, x1, y1);
    this.line([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]);
  }

  /** A box without its back and its floor; the text goes around its corners. */
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, { sides = "FLRT", written = 1, row = 1 }: { sides?: string; written?: number; row?: number } = {}) {
    const o = { written, row };
    if (sides.includes("F")) this.face([[x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1]], FRONT, o);
    if (sides.includes("L")) this.face([[x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x0, y0, z0]], LEFT, { ...o, after: z0 - z1 });
    if (sides.includes("R")) this.face([[x1, y1, z1], [x1, y1, z0], [x1, y0, z0], [x1, y0, z1]], RIGHT, { ...o, after: x1 - x0 });
    if (sides.includes("T")) this.face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], TOP, o);
  }

  /** A window: glass with its bars. */
  glass(points: [V, V, V, V], bars: number, turn: number, kind = GLASS) {
    this.face(points, kind, { written: 0, turn });
    for (let i = 1; i < bars; i++) {
      const t = i / bars, top = add(points[0], less(points[1], points[0]), t), low = add(points[3], less(points[2], points[3]), t);
      this.line(top, low);
    }
  }

  /** One line of writing along a curve, turned toward the reader. */
  ribbon(points: V[], row: number, written = 1, after = 0) {
    let gone = after;
    const side = points.map((p, i) => {
      const t = unit(less(points[Math.min(points.length - 1, i + 1)], points[Math.max(0, i - 1)]));
      return unit(cross([0, 0.18, 1], t));
    });
    // letters stand upright: a curve that runs to the left is read from its far end
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i], l = size(less(b, a)) / row;
      const q: [V, number, number][] = [[add(a, side[i - 1], row / 2), gone, 0], [add(b, side[i], row / 2), gone + l, 0], [add(b, side[i], -row / 2), gone + l, 1], [add(a, side[i - 1], -row / 2), gone, 1]];
      for (const k of [0, 1, 2, 0, 2, 3]) {
        this.air.pos.push(...this.put(q[k][0]));
        this.air.at.push(q[k][1], Math.min(0.999, Math.max(0.001, q[k][2])));
        this.air.how.push(0, written, 0);
      }
      gone += l;
    }
  }

  /** Writing on the ground, which thins out toward `far`. */
  ground(far: number, row: number, written: number) {
    const q: V[] = [[-far, 0, -far], [far, 0, -far], [far, 0, far], [-far, 0, far]];
    for (const k of [0, 2, 1, 0, 3, 2]) {
      const p = q[k];
      this.air.pos.push(...p);
      this.air.at.push((p[0] + far) / row, (p[2] + far) / row);
      this.air.how.push(1, written, far);
    }
  }
}

/** The house of a builder: a tower with a balcony, a wing under a wide roof, and a palm. */
export function house() {
  const s = new Shape([4, 10.5, 0], 62, 46);
  s.shade = [[-20, -12, -4, 8], [-4, -12, 22, 5]];
  s.ground(58, 2.6, 0.5);

  /* the tower: below a window, above a balcony cut into the wall */
  s.wall(-20, 0, -4, 12, 8);
  s.glass([[-18, 10, 8.04], [-6, 10, 8.04], [-6, 2, 8.04], [-18, 2, 8.04]], 3, 0.2);
  s.wall(-20, 12, -4, 23, 8, [-18, 13, -6, 21]);
  s.face([[-18, 21, 2], [-6, 21, 2], [-6, 13, 2], [-18, 13, 2]], INSIDE, { edge: false, written: 0 });
  s.glass([[-13.5, 20, 2.05], [-7, 20, 2.05], [-7, 13, 2.05], [-13.5, 13, 2.05]], 2, 0.45);
  s.face([[-18, 21, 8], [-18, 21, 2], [-18, 13, 2], [-18, 13, 8]], INSIDE, { written: 0 });
  s.face([[-6, 21, 2], [-6, 21, 8], [-6, 13, 8], [-6, 13, 2]], INSIDE, { written: 0 });
  s.box(-18.6, 13, 8.1, -5.4, 16, 8.9, { sides: "FLRT" });
  s.face([[-20, 23, -12], [-20, 23, 8], [-20, 0, 8], [-20, 0, -12]], LEFT, { after: -20 });
  s.glass([[-20.04, 20, -6], [-20.04, 20, -1], [-20.04, 4, -1], [-20.04, 4, -6]], 1, 0.6);
  s.face([[-4, 23, 8], [-4, 23, -12], [-4, 0, -12], [-4, 0, 8]], RIGHT, { after: 16 });
  s.box(-21.4, 23, -13.4, -2.6, 24, 9.4, { sides: "FLR" });
  s.box(-21.4, 23, -13.4, -2.6, 24, 9.4, { sides: "T", written: 0 });

  /* the wing: door, long window, and the roof, whose rows are its tiles */
  s.wall(-4, 0, 22, 12, 4);
  s.glass([[-2, 9, 4.05], [3, 9, 4.05], [3, 0, 4.05], [-2, 0, 4.05]], 1, 1, DOOR);
  s.box(-3, 10, 4.1, 4, 10.7, 9, { written: 0 });
  s.glass([[6, 9, 4.05], [20, 9, 4.05], [20, 2, 4.05], [6, 2, 4.05]], 4, 0.05);
  s.face([[22, 18.75, -5], [22, 9.75, -17], [22, 0, -17], [22, 0, 4], [22, 12, 4]], RIGHT, { from: [22, 19, 4], along: [0, 0, -1], down: [0, -1, 0], after: 26 });
  s.glass([[22.05, 9, 0], [22.05, 9, -9], [22.05, 2, -9], [22.05, 2, 0]], 2, 0.75);
  s.face([[-4, 18.75, -5], [24, 18.75, -5], [24, 9.75, 7], [-4, 9.75, 7]], TOP, { along: [1, 0, 0], down: [0, -0.6, 0.8] });
  s.face([[-4, 9.75, 7], [24, 9.75, 7], [24, 9, 7], [-4, 9, 7]], FRONT, { written: 0 });
  s.face([[24, 9.75, 7], [24, 18.75, -5], [24, 18, -5], [24, 9, 7]], RIGHT, { written: 0 });
  s.box(13, 13, -5, 16.5, 22, -1.5);

  /* steps, and the way to the door */
  s.box(-3.4, 0, 4.1, 4.4, 0.7, 8.4, { written: 0 });
  s.box(-4.4, 0, 8.4, 5.4, 0.35, 10.8, { written: 0 });

  /* the palm behind it: every leaf is a line of writing */
  const crown: V = [28.5, 27, -14], trunk: V[] = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16; trunk.push([25 + 3.5 * t * t + Math.sin(t * 2.6) * 0.5, 27 * t, -14]); }
  s.ribbon(trunk, 1.7, 1);
  for (let k = 0; k < 9; k++) {
    const a = -0.3 + (k / 8) * (Math.PI + 0.6), out = Math.cos(a), up = Math.sin(a), leaf: V[] = [];
    // out of the crown it rises, then it hangs
    const m: V = [crown[0] + out * 5.5, crown[1] + up * 4 + 2.6, crown[2] + (k % 2 ? 2 : -1)], e: V = [crown[0] + out * 10.5, crown[1] + up * 7 - 5.6, crown[2] + (k % 2 ? 4 : -2)];
    for (let i = 0; i <= 14; i++) { const t = i / 14, n = 1 - t; leaf.push([0, 1, 2].map((q) => crown[q] * n * n + 2 * m[q] * n * t + e[q] * t * t) as V); }
    s.ribbon(out < 0 ? leaf.reverse() : leaf, 1.35, 1, k * 23);
  }
  return s;
}

/** Papers that are done, and a check mark that stands on them. */
export function check() {
  const s = new Shape([0, 17.5, 0], 58, 53);
  s.shade = [[-24, -15, 24, 16]];
  s.ground(58, 2.6, 0.5);

  const turns = [-0.16, 0.1, -0.05, 0.2, -0.11, 0.04, 0.15, -0.08, 0.02], thick = 0.95;
  turns.forEach((a, i) => {
    s.place(a, [Math.sin(i * 2.4) * 1.3, i * thick, Math.cos(i * 1.7) * 0.9]);
    s.box(-21, 0, -14, 21, thick * 0.55, 15, { row: 1.6, sides: "T" });
    s.box(-21, 0, -14, 21, thick * 0.55, 15, { sides: "FLR", written: 0 });
  });

  /* two strokes that meet at an angle; the text runs along both of them */
  const base = turns.length * thick, half = 4, deep = 4;
  s.place(0.06, [-2, base - 0.35, 0]);
  const A: V = [-15.5, 17, 0], B: V = [-4, 5.6, 0], C: V = [20, 31.5, 0];
  const d1 = unit(less(B, A)), d2 = unit(less(C, B)), n1: V = [-d1[1], d1[0], 0], n2: V = [-d2[1], d2[0], 0], m = unit(add(n1, n2)), k = half / dot(m, n1);
  const a0 = add(A, n1, half), a1 = add(A, n1, -half), b0 = add(B, m, k), b1 = add(B, m, -k), c0 = add(C, n2, half), c1 = add(C, n2, -half);
  const at = (p: V, z: number): V => [p[0], p[1], z];
  s.face([at(a0, deep), at(b0, deep), at(b1, deep), at(a1, deep)], FRONT, { along: d1, down: [-n1[0], -n1[1], 0] });
  s.face([at(b0, deep), at(c0, deep), at(c1, deep), at(b1, deep)], FRONT, { from: at(add(B, n2, half), deep), along: d2, down: [-n2[0], -n2[1], 0], after: size(less(B, A)) });
  const side = (p: V, q: V, kind: number) => s.face([at(p, -deep), at(q, -deep), at(q, deep), at(p, deep)], kind);
  side(a0, b0, TOP);
  side(b0, c0, TOP);
  s.face([at(c0, deep), at(c0, -deep), at(c1, -deep), at(c1, deep)], RIGHT);
  s.face([at(b1, deep), at(c1, deep), at(c1, -deep), at(b1, -deep)], RIGHT);
  s.face([at(a0, -deep), at(a0, deep), at(a1, deep), at(a1, -deep)], LEFT);
  s.face([at(a1, deep), at(b1, deep), at(b1, -deep), at(a1, -deep)], LEFT);
  s.place();
  return s;
}
