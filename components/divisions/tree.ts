import * as THREE from "three";

export { THREE };
type V = [number, number, number];

/** The same tree every time. */
function dice(a: number) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const roll = dice(77);
const between = (a: number, b: number) => a + (b - a) * roll();
const apart = (a: V, b: V) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
const toward = (a: V, b: V): V => { const l = Math.sqrt(apart(a, b)) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l]; };

/** Joints, each with the one it grew from, and how far it is from the foot of the tree. */
type Limbs = { p: V[]; up: number[]; far: number[]; ends: number[] };

/**
 * Grows limbs from a stem toward places in space: every place pulls at the joint next to it, until all of
 * them are reached. This is how the roots find each record, and how each twig comes to end in a leaf.
 */
function grow(stem: V[], places: V[], step: number, bias: V, from: number): Limbs {
  const p = [...stem], up = stem.map((_, i) => i - 1), far = [0], kids: number[][] = stem.map((_, i) => (i + 1 < stem.length ? [i + 1] : []));
  for (let i = 1; i < stem.length; i++) far[i] = far[i - 1] + Math.sqrt(apart(stem[i], stem[i - 1]));
  const near = places.map(() => ({ i: 0, d: Infinity })), ends = places.map(() => -1);
  const join = (q: V, i: number) => { p.push(q); up.push(i); far.push(far[i] + Math.sqrt(apart(q, p[i]))); kids.push([]); kids[i].push(p.length - 1); return p.length - 1; };
  const look = (first: number) => places.forEach((t, k) => {
    if (ends[k] >= 0) return;
    for (let i = first; i < p.length; i++) { const d = apart(t, p[i]); if (d < near[k].d) near[k] = { i, d }; }
  });
  look(from);
  for (let turn = 0; turn < 260; turn++) {
    const pull = new Map<number, V>(), size = p.length;
    places.forEach((t, k) => {
      if (ends[k] >= 0) return;
      const a = toward(p[near[k].i], t), s = pull.get(near[k].i);
      if (s) { s[0] += a[0]; s[1] += a[1]; s[2] += a[2]; } else pull.set(near[k].i, a);
    });
    if (!pull.size) break;
    pull.forEach((s, i) => {
      const l = Math.hypot(...s) || 1, wild = 0.22;
      const d: V = [s[0] / l + bias[0] + between(-wild, wild), s[1] / l + bias[1] + between(-wild, wild), s[2] / l + bias[2] + between(-wild, wild)], m = Math.hypot(...d) || 1;
      const q: V = [p[i][0] + (d[0] / m) * step, p[i][1] + (d[1] / m) * step, p[i][2] + (d[2] / m) * step];
      // pulled to and fro between two places: take the nearest one
      if (kids[i].some((c) => apart(p[c], q) < (step * 0.45) ** 2)) {
        const k = near.reduce((b, n, j) => (ends[j] < 0 && n.i === i && (b < 0 || n.d < near[b].d) ? j : b), -1);
        if (k >= 0) ends[k] = i;
      } else join(q, i);
    });
    look(size);
    places.forEach((_, k) => { if (ends[k] < 0 && near[k].d < (step * 1.15) ** 2) ends[k] = near[k].i; });
  }
  places.forEach((t, k) => { ends[k] = join(t, ends[k] < 0 ? near[k].i : ends[k]); });
  // take the corners off
  for (let round = 0; round < 2; round++) {
    const was = p.map((q) => [...q] as V);
    p.forEach((q, i) => {
      if (up[i] < 0 || !kids[i].length) return;
      const a = was[up[i]], b = was[kids[i][0]];
      for (let c = 0; c < 3; c++) q[c] = was[i][c] * 0.5 + (a[c] + b[c]) * 0.25;
    });
  }
  return { p, up, far, ends };
}

/**
 * Limbs as tubes that get thinner toward the ends, each a bundle of twisted strands. Every point knows how
 * far from the foot it is, where around the limb, and how many strands there are.
 */
function tubes({ p, up, far }: Limbs, tip: number, foot = 0) {
  const power = 2.25, r = p.map(() => 0), kids: number[][] = p.map(() => []), long = Math.max(...far);
  for (let i = p.length - 1; i >= 0; i--) {
    r[i] = kids[i].length ? kids[i].reduce((s, k) => s + r[k] ** power, 0) ** (1 / power) : tip;
    if (up[i] >= 0) kids[up[i]].push(i);
  }
  // it stands: wider where it enters the ground
  if (foot) p.forEach((q, i) => { const k = Math.exp(-Math.abs(q[1]) * 2.6) * Math.exp(-Math.hypot(q[0], q[2]) * 2); r[i] = r[i] * (1 - k) + Math.max(r[i], foot) * k; });
  const thickOf = [...r];
  const axis: number[] = [], off: number[] = [], tan: number[] = [], at: number[] = [], index: number[] = [];
  const t = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3();
  const chain = (list: number[]) => {
    const thick = thickOf[list[1] ?? list[0]], sides = thick > 0.09 ? 20 : thick > 0.035 ? 8 : 4, strands = Math.max(1, Math.min(9, Math.round(thick * 34)));
    n.set(0.31, 0.2, 0.93);
    list.forEach((i, k) => {
      const a = p[list[Math.max(0, k - 1)]], c = p[list[Math.min(list.length - 1, k + 1)]];
      t.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize();
      n.addScaledVector(t, -n.dot(t)).normalize();
      b.crossVectors(t, n);
      const base = axis.length / 3, w = k === 0 ? thick : r[i];
      for (let s = 0; s <= sides; s++) {
        const u = (s / sides) * Math.PI * 2, x = Math.cos(u), y = Math.sin(u);
        axis.push(...p[i]);
        off.push((n.x * x + b.x * y) * w, (n.y * x + b.y * y) * w, (n.z * x + b.z * y) * w);
        tan.push(b.x * x - n.x * y, b.y * x - n.y * y, b.z * x - n.z * y);
        at.push(far[i] / long, (s / sides) * strands, strands);
        if (k < list.length - 1 && s < sides) { const z = base + s, o = sides + 1; index.push(z, z + 1, z + o, z + 1, z + o + 1, z + o); }
      }
    });
  };
  const start: number[][] = [[0]];
  while (start.length) {
    const list = start.pop()!;
    for (let i = list[list.length - 1]; kids[i].length; ) {
      const [main, ...rest] = [...kids[i]].sort((x, y) => r[y] - r[x]);
      rest.forEach((k) => start.push([i, k]));
      list.push(main);
      i = main;
    }
    chain(list);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(axis, 3));
  g.setAttribute("off", new THREE.Float32BufferAttribute(off, 3));
  g.setAttribute("around", new THREE.Float32BufferAttribute(tan, 3));
  g.setAttribute("far", new THREE.Float32BufferAttribute(at, 3));
  g.setIndex(index);
  return g;
}

const WIND = `
uniform float uTime, uGust;
vec3 wind(vec3 p) {
  float h = max(0., p.y) * .1, a = h * h * (.09 + uGust * .5);
  p.x += a * (sin(uTime * .9 + p.y * .35 + p.z * .3) + .5 * sin(uTime * 2.1 + p.x * .8)) + h * h * uGust * .7;
  p.z += a * .6 * sin(uTime * .7 + p.x * .5);
  return p;
}`;
const LIMB = {
  vertex: `
attribute vec3 off, around, far;
uniform float uGrow; varying vec3 vN, vT; varying vec3 vFar; varying float vDeep;
${WIND}
void main() {
  float g = smoothstep(0., .14, uGrow * 1.14 - far.x) * mix(.62, 1., uGrow);
  vec4 m = modelViewMatrix * vec4(wind(position) + off * g, 1.);
  vN = normalMatrix * normalize(off); vT = normalMatrix * around;
  vFar = far; vDeep = (modelMatrix * vec4(position, 1.)).z;
  gl_Position = projectionMatrix * m;
}`,
  fragment: `
uniform vec3 uLow, uHigh, uSap, uAir; uniform float uFlow, uWay, uTime, uGrow, uRim; varying vec3 vN, vT; varying vec3 vFar; varying float vDeep;
float rnd(float n) { return fract(sin(n * 91.7) * 4371.3); }
void main() {
  if (vFar.x > uGrow * 1.14) discard;
  float s = vFar.y + vFar.x * vFar.z * 1.7, k = fract(s) - .5, id = floor(mod(s, vFar.z)), thick = smoothstep(1.5, 4., vFar.z);
  vec3 n = normalize(normalize(vN) + normalize(vT) * k * 1.5 * thick);
  float l = dot(n, normalize(vec3(-.55, .5, .62))) * .5 + .5, rim = pow(1. - abs(n.z), 2.4);
  vec3 c = mix(uLow, uHigh, l * l * l) * (1. - .55 * thick * smoothstep(.3, .5, abs(k))) + uHigh * rim * uRim;
  // light runs along each strand in its own time
  float w = fract(vFar.x * 1.6 - uWay * uTime * (.16 + .1 * rnd(id)) + rnd(id + 3.)), tail = uWay > 0. ? smoothstep(.55, .99, w) * smoothstep(1., .985, w) : smoothstep(.45, .01, w) * smoothstep(0., .015, w);
  c = mix(c, uSap, tail * tail * uFlow * mix(1., .4 + .6 * step(.35, rnd(id + 7.)), thick));
  c = mix(uAir, c, smoothstep(-6., 1.5, vDeep) * .62 + .38);
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`,
};
const LEAF = {
  vertex: `
attribute vec3 iPos, iDir; attribute vec4 iRand; attribute float iFar;
uniform float uOpen, uFull, uSize; varying vec3 vP; varying float vAo, vTint, vDeep;
${WIND}
void main() {
  float s = smoothstep(0., .1, uOpen * 1.1 - iFar) * smoothstep(-.12, .0, uFull - iRand.w) * uSize * (.7 + iRand.y * .6);
  vec3 up = normalize(iDir + vec3(0., -.15 + .2 * sin(uTime * 1.3 + iRand.x * 40.) * (.3 + uGust), 0.));
  float r = iRand.z * 6.283 + sin(uTime * (1.4 + iRand.y) + iRand.x * 30.) * (.16 + uGust * .9);
  vec3 a = normalize(cross(up, vec3(.13, .2, 1.))), b = cross(a, up), x = a * cos(r) + b * sin(r), z = cross(x, up);
  vec3 p = wind(iPos) + (x * position.x + up * position.y + z * position.z) * s;
  vec4 m = modelViewMatrix * vec4(p, 1.);
  vP = m.xyz; vTint = iRand.x;
  vAo = smoothstep(.5, 4.3, length((iPos - vec3(0., 6.6, 0.)) * vec3(.85, 1.15, 1.)));
  vDeep = (modelMatrix * vec4(iPos, 1.)).z;
  gl_Position = projectionMatrix * m;
}`,
  fragment: `
uniform vec3 uA, uB, uC, uAir; uniform float uLit, uShade, uDim; varying vec3 vP; varying float vAo, vTint, vDeep;
void main() {
  vec3 n = normalize(cross(dFdx(vP), dFdy(vP)));
  float l = abs(dot(n, normalize(vec3(-.45, .7, .55))));
  vec3 c = vTint < .56 ? uA : vTint < .9 ? uB : uC;
  c *= mix(uShade, 1.12, l) * mix(uDim, 1., vAo) * mix(.62, 1., uLit);
  c = mix(uAir, c, smoothstep(-6., 1.5, vDeep) * .5 + .5);
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`,
};
const CARD = {
  vertex: `
attribute vec3 iPos; attribute vec3 iTurn; attribute vec4 iRand; attribute float iFar;
uniform float uTime, uGrow; varying vec2 vUv; varying float vKind, vLit, vDeep;
void main() {
  vLit = smoothstep(0., .06, uGrow * 1.14 - iFar);
  float still = 1. - vLit * .75, a = iTurn.z * mix(1., .35, vLit) + sin(uTime * .5 + iRand.x * 20.) * .05 * still, s = iRand.y * (1. + .1 * vLit);
  vec3 p = vec3(position.x * cos(a) - position.y * sin(a), position.x * sin(a) + position.y * cos(a), 0.) * s;
  p = vec3(p.x * cos(iTurn.y), p.y, -p.x * sin(iTurn.y));
  p += iPos + vec3(sin(uTime * .4 + iRand.x * 9.), cos(uTime * .5 + iRand.x * 7.), 0.) * .07 * still;
  vUv = uv; vKind = iRand.z; vDeep = (modelMatrix * vec4(iPos, 1.)).z;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`,
  fragment: `
uniform sampler2D uAtlas; uniform vec3 uOff, uOn, uInk, uAir; varying vec2 vUv; varying float vKind, vLit, vDeep;
void main() {
  float kind = floor(vKind + .5), row = step(2.5, kind);
  vec2 cell = vec2(kind - row * 3., 1. - row);
  vec3 t = texture2D(uAtlas, (cell + vUv) / vec2(3., 2.)).rgb;
  if (t.g < .5) discard;
  vec3 c = mix(uOff, uOn, vLit);
  c = mix(c, mix(mix(uOff, uInk, .55), uInk, vLit), t.r);
  c = mix(uAir, c, smoothstep(-5., 1., vDeep) * .55 + .45);
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`,
};
const GROUND = {
  vertex: `varying vec3 vP; void main() { vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragment: `
uniform vec3 uSoil, uLine; uniform float uSoilA, uLineA; uniform vec2 uSpan; varying vec3 vP;
void main() {
  float side = smoothstep(uSpan.x, uSpan.x * .2, -vP.x) * smoothstep(uSpan.y, uSpan.y * .2, vP.x), below = smoothstep(0.02, -.02, vP.y);
  float line = smoothstep(fwidth(vP.y) * 1.3, 0., abs(vP.y)) * side * uLineA, soil = below * smoothstep(-9.5, 0., vP.y) * uSoilA * side;
  float a = max(line, soil);
  gl_FragColor = vec4(mix(uSoil, uLine, line / max(a, .001)), a);
  #include <colorspace_fragment>
}`,
};

const LOOK = {
  night: { air: "#0a0c12", low: "#080b15", high: "#7a92da", rim: 0.5, sap: "#ffffff", a: "#4f78ee", b: "#c6d6ff", c: "#ffffff", shade: 0.4, dim: 0.34, off: "#222838", on: "#eef2fc", ink: "#33415f", soil: "#141926", line: "#7d8fc4", soilA: 0.8, lineA: 0.9, red: "#f4403c" },
  day: { air: "#dbe5ff", low: "#0c1650", high: "#4a6fe0", rim: 0.2, sap: "#a9ccff", a: "#2355dc", b: "#7ea2f4", c: "#ffffff", shade: 0.7, dim: 0.62, off: "#c9d6f6", on: "#ffffff", ink: "#2a3a78", soil: "#cfdcfb", line: "#1c2c70", soilA: 0.62, lineA: 0.8, red: "#d3121a" },
};

/** What lies around in the ground: an envelope, a table, a note, a calendar, a folder, an invoice. Red: drawing, green: paper. */
function atlas() {
  const S = 256, c = document.createElement("canvas"), g = c.getContext("2d")!;
  c.width = S * 3;
  c.height = S * 2;
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  const cell = (i: number, w: number, h: number, draw: (x: number, y: number) => void) => {
    const x = (i % 3) * S + (S - w) / 2, y = Math.floor(i / 3) * S + (S - h) / 2;
    g.fillStyle = "#0f0";
    g.beginPath();
    g.roundRect(x, y, w, h, 12);
    g.fill();
    g.strokeStyle = g.fillStyle = "#ff0";
    g.lineWidth = 9;
    g.lineCap = g.lineJoin = "round";
    draw(x, y);
  };
  const line = (...p: number[]) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  cell(0, 236, 160, (x, y) => { line(x + 14, y + 16, x + 118, y + 96, x + 222, y + 16); });
  cell(1, 236, 184, (x, y) => { g.fillRect(x + 18, y + 18, 200, 24); g.lineWidth = 5; for (let i = 1; i < 5; i++) line(x + 18, y + 42 + i * 25, x + 218, y + 42 + i * 25); for (const k of [68, 118, 168]) line(x + k, y + 42, x + k, y + 164); });
  cell(2, 190, 190, (x, y) => { g.lineWidth = 7; [150, 128, 146, 84].forEach((w, i) => { g.beginPath(); for (let k = 0; k <= w; k += 3) g.lineTo(x + 22 + k, y + 40 + i * 36 + Math.sin(k * 0.5) * 6 * Math.cos(k * 0.13 + i)); g.stroke(); }); });
  cell(3, 208, 208, (x, y) => { g.fillRect(x, y + 18, 208, 30); for (let i = 0; i < 15; i++) { const a = x + 22 + (i % 5) * 36, b = y + 68 + Math.floor(i / 5) * 42; if (i === 8) g.fillRect(a - 4, b - 4, 30, 30); else { g.lineWidth = 4; g.strokeRect(a, b, 22, 22); } } });
  cell(4, 236, 172, (x, y) => { g.lineWidth = 7; line(x + 4, y + 44, x + 84, y + 44, x + 104, y + 20, x + 232, y + 20); line(x + 30, y + 136, x + 116, y + 136); });
  cell(5, 164, 232, (x, y) => { g.fillRect(x + 18, y + 20, 62, 22); g.lineWidth = 6; [128, 104, 128, 86].forEach((w, i) => line(x + 18, y + 76 + i * 24, x + 18 + w, y + 76 + i * 24)); g.lineWidth = 11; line(x + 92, y + 198, x + 146, y + 198); });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A place that carries a word: a leaf, or a record in the ground. */
export type Spot = { p: THREE.Vector3; far: number };
export type Words = { leaves: [x: number, y: number][]; records: [kind: number, x: number, y: number][] };

/** The tree, its roots, and what they reach. Null without WebGL. */
export function makeTree(canvas: HTMLCanvasElement, night: boolean, words: Words) {
  let gl: THREE.WebGLRenderer;
  try { gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 1, 200), tree = new THREE.Group();
  scene.add(tree);

  /* the crown: a few round clouds of leaves on top of the stem */
  const clouds: [V, V][] = [[[0, 7.7, 0], [2.7, 1.9, 2.3]], [[-2.7, 6.1, 0.3], [2.2, 1.45, 1.9]], [[2.8, 6.3, -0.3], [2.1, 1.5, 1.9]], [[-0.7, 6.0, 1.5], [2.2, 1.2, 1.4]], [[0.8, 5.6, -1.5], [2.4, 1.2, 1.4]], [[-3.9, 4.9, -0.2], [1.1, 0.7, 1]], [[4.1, 5.0, 0.2], [1.0, 0.7, 1]]];
  const leafAt: V[] = [];
  while (leafAt.length < 860) {
    const [c, r] = clouds[Math.min(clouds.length - 1, Math.floor(roll() ** 1.35 * clouds.length))], d: V = [between(-1, 1), between(-1, 1), between(-1, 1)], l = Math.hypot(...d);
    if (l > 1 || l < 0.45) continue;
    const q: V = [c[0] + d[0] * r[0], c[1] + d[1] * r[1], c[2] + d[2] * r[2]];
    if (q[1] > 3.9) leafAt.push(q);
  }
  const stem: V[] = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [Math.sin(t * 2.6) * 0.2 - t * 0.12, t * 3.3, Math.sin(t * 1.9 + 0.6) * 0.14 - 0.08]; });
  const crown = grow(stem, leafAt, 0.3, [0, 0.12, 0], 7), FOOT = 0.36;

  /* what lies in the ground, and the roots that find it */
  const cards: V[] = [], fine: V[] = [];
  while (cards.length < 24) {
    const q: V = [between(-4.7, 5.6), between(-6, -1.35), between(-2.4, 1.6)];
    if (Math.abs(q[0]) < 0.9 && q[1] > -2.2) continue;
    if (cards.every((c) => ((c[0] - q[0]) / 1.35) ** 2 + ((c[1] - q[1]) / 1.0) ** 2 > 1)) cards.push(q);
  }
  while (fine.length < 170) { const q: V = [between(-4.8, 5.6), between(-5.4, -0.7), between(-2.2, 1.8)]; if ((q[0] / 6.2) ** 2 + (q[1] / 6) ** 2 < 1) fine.push(q); }
  const down: V[] = Array.from({ length: 5 }, (_, i) => [Math.sin(i * 0.8) * 0.06, -i * 0.26, -0.02 * i]);
  const roots = grow(down, [...cards, ...fine], 0.3, [0, -0.05, 0], 1);

  const clock = { value: 0 }, gust = { value: 0 }, air = { value: new THREE.Color() };
  const color = () => ({ value: new THREE.Color() });
  const limb = { uLow: color(), uHigh: color(), uSap: color(), uAir: air, uTime: clock, uGust: gust, uRim: { value: 0 } };
  const make = (s: { vertex: string; fragment: string }, uniforms: Record<string, THREE.IUniform>, more = {}) => new THREE.ShaderMaterial({ vertexShader: s.vertex, fragmentShader: s.fragment, uniforms, ...more });
  const wood = make(LIMB, { ...limb, uGrow: { value: 0 }, uFlow: { value: 0 }, uWay: { value: 1 } }), root = make(LIMB, { ...limb, uGrow: { value: 0 }, uFlow: { value: 0 }, uWay: { value: -1 } });
  const add = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; tree.add(o); return o; };
  add(tubes(crown, 0.0115, FOOT), wood);
  add(tubes(roots, 0.013, FOOT), root);

  /* leaves: a small sheet with one fold */
  const petal = new Float32Array([0, 0, 0, -0.3, 0.52, 0.1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0.3, 0.52, 0.1]);
  const longest = Math.max(...crown.far), deepest = Math.max(...roots.far);
  const inst = (count: number, base: THREE.BufferGeometry, list: Record<string, [number, number[]]>) => {
    const g = new THREE.InstancedBufferGeometry();
    Object.entries(base.attributes).forEach(([k, a]) => g.setAttribute(k, a));
    g.setIndex(base.index);
    Object.entries(list).forEach(([k, [n, v]]) => g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(v), n)));
    g.instanceCount = count;
    return g;
  };
  const flat = new THREE.BufferGeometry();
  flat.setAttribute("position", new THREE.BufferAttribute(petal, 3));
  /* the one that is red hangs at the edge, toward the reader */
  const mine = leafAt.reduce((b, q, i) => { const s = (q: V) => -q[0] * 0.55 + q[2] * 0.9 - Math.abs(q[1] - 5.7) * 1.1; return s(q) > s(leafAt[b]) ? i : b; }, 0);
  const pos: number[] = [], dir: number[] = [], rand: number[] = [], far: number[] = [];
  leafAt.forEach((q, i) => {
    if (i === mine) return;
    const d = toward(crown.p[crown.up[crown.ends[i]]], q);
    pos.push(...q);
    dir.push(d[0] + between(-0.5, 0.5), d[1] + between(-0.35, 0.35), d[2] + between(-0.5, 0.5));
    rand.push(roll(), roll(), roll(), roll());
    far.push(crown.far[crown.ends[i]] / longest);
  });
  const leafy = make(LEAF, { uTime: clock, uGust: gust, uAir: air, uA: color(), uB: color(), uC: color(), uShade: { value: 1 }, uDim: { value: 1 }, uOpen: { value: 0 }, uFull: { value: 0.6 }, uLit: { value: 1 }, uSize: { value: 0.36 } }, { side: THREE.DoubleSide });
  add(inst(leafAt.length - 1, flat, { iPos: [3, pos], iDir: [3, dir], iRand: [4, rand], iFar: [1, far] }), leafy);

  const redMat = make({ vertex: "varying vec3 vP; void main() { vec4 m = modelViewMatrix * vec4(position, 1.); vP = m.xyz; gl_Position = projectionMatrix * m; }", fragment: "uniform vec3 uRed; varying vec3 vP; void main() { vec3 n = normalize(cross(dFdx(vP), dFdy(vP))); gl_FragColor = vec4(uRed * mix(.62, 1.12, abs(dot(n, normalize(vec3(-.45, .7, .55))))), 1.);\n#include <colorspace_fragment>\n}" }, { uRed: color() }, { side: THREE.DoubleSide });
  const red = new THREE.Mesh(flat, redMat);
  scene.add(red);

  /* records */
  const sheet = new THREE.PlaneGeometry(1, 1), art = atlas();
  const kinds = cards.map((_, i) => (i * 5) % 6), taken: number[] = [];
  const closest = (list: V[], x: number, y: number, not: number[]) => list.reduce((b, q, i) => { const d = (q: V) => Math.hypot(q[0] - x, q[1] - y) - q[2] * 0.35; return !not.includes(i) && (b < 0 || d(q) < d(list[b])) ? i : b; }, -1);
  const named = words.records.map(([kind, x, y]) => { const i = closest(cards, x, y, taken); taken.push(i); kinds[i] = kind; return i; });
  const cp: number[] = [], ct: number[] = [], cr: number[] = [], cf: number[] = [];
  cards.forEach((q, i) => { cp.push(...q); ct.push(0, between(-0.35, 0.35), between(-0.55, 0.55)); cr.push(roll(), between(0.98, 1.3), kinds[i], roll()); cf.push(roots.far[roots.ends[i]] / deepest); });
  const paper = make(CARD, { uAtlas: { value: art }, uTime: clock, uAir: air, uOff: color(), uOn: color(), uInk: color(), uGrow: { value: 0 } }, { side: THREE.DoubleSide });
  add(inst(cards.length, sheet, { iPos: [3, cp], iTurn: [3, ct], iRand: [4, cr], iFar: [1, cf] }), paper);

  const ground = make(GROUND, { uSoil: color(), uLine: color(), uSoilA: { value: 1 }, uLineA: { value: 1 }, uSpan: { value: new THREE.Vector2(9, 9) } }, { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, depthWrite: false, depthTest: false }); // under everything else, so not among the transparent things, which come last
  const field = new THREE.Mesh(new THREE.PlaneGeometry(120, 30), ground);
  field.position.set(0, -5, 0);
  field.renderOrder = -1;
  scene.add(field);

  let w = 1, h = 1;
  const v = new THREE.Vector3();
  const spot = (q: V, f: number): Spot => ({ p: new THREE.Vector3(...q), far: f });
  return {
    camera, tree, red,
    /** where the words belong: leaves first, then records */
    spots: [
      ...words.leaves.map(([x, y]) => { const i = closest(leafAt, x, y, [mine]); return spot(leafAt[i], crown.far[crown.ends[i]] / longest); }),
      ...named.map((i) => spot(cards[i], cf[i])),
    ],
    mine: new THREE.Vector3(...leafAt[mine]),
    theme(dark: boolean) {
      const c = dark ? LOOK.night : LOOK.day;
      air.value.set(c.air);
      [wood, root].forEach((m) => { m.uniforms.uLow.value.set(c.low); m.uniforms.uHigh.value.set(c.high); m.uniforms.uSap.value.set(c.sap); });
      leafy.uniforms.uA.value.set(c.a); leafy.uniforms.uB.value.set(c.b); leafy.uniforms.uC.value.set(c.c); leafy.uniforms.uShade.value = c.shade; leafy.uniforms.uDim.value = c.dim; limb.uRim.value = c.rim;
      paper.uniforms.uOff.value.set(c.off); paper.uniforms.uOn.value.set(c.on); paper.uniforms.uInk.value.set(c.ink);
      ground.uniforms.uSoil.value.set(c.soil); ground.uniforms.uLine.value.set(c.line); ground.uniforms.uSoilA.value = c.soilA; ground.uniforms.uLineA.value = c.lineA;
      redMat.uniforms.uRed.value.set(c.red);
    },
    size(width: number, height: number) {
      w = width;
      h = height;
      gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      gl.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    /** Looks at (x, y) so that `tall` units fit the height of the screen, turned by `yaw`. The ground reaches from -left to right. */
    look(x: number, y: number, tall: number, yaw: number, pitch: number, left: number, right: number) {
      const far = tall / 2 / Math.tan((14 * Math.PI) / 180);
      camera.position.set(x, y + Math.sin(pitch) * far, Math.cos(pitch) * far);
      camera.lookAt(x, y, 0);
      tree.rotation.y = yaw;
      ground.uniforms.uSpan.value.set(left, right);
      camera.updateMatrixWorld();
      tree.updateMatrixWorld();
    },
    /** All that changes: how far roots and branches have come, how open, how full and how lit the leaves are, and what flows. */
    live(s: { t: number; gust: number; trunk: number; leaves: number; full: number; lit: number; roots: number; pull: number; rise: number }) {
      clock.value = s.t;
      gust.value = s.gust;
      wood.uniforms.uGrow.value = s.trunk;
      wood.uniforms.uFlow.value = s.rise;
      leafy.uniforms.uOpen.value = s.leaves;
      leafy.uniforms.uFull.value = s.full;
      leafy.uniforms.uLit.value = s.lit;
      root.uniforms.uGrow.value = s.roots;
      root.uniforms.uFlow.value = s.pull;
      paper.uniforms.uGrow.value = s.roots;
    },
    /** Where a place on the tree is on the screen, in pixels. */
    at(p: THREE.Vector3) {
      v.copy(p).applyMatrix4(tree.matrixWorld).project(camera);
      return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h] as const;
    },
    draw() { gl.render(scene, camera); },
    free() {
      scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
      art.dispose();
      gl.dispose();
      window.setTimeout(() => { if (!canvas.isConnected) gl.forceContextLoss(); }, 1000);
    },
  };
}
export type Tree = NonNullable<ReturnType<typeof makeTree>>;
