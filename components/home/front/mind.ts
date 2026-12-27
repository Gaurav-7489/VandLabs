import * as THREE from "three";
import { rng } from "@/lib/mark";
import { MIND } from "./letters";
import { drawn } from "./shape";

/**
 * "Intelligence" as thousands of loose records: messages, invoices, rows. They drift, stream together, become the
 * word, are read (each turns over, all of them sorted from light to blue, a few of them flagged in red), and in
 * the end fall and become the buildings of the city.
 * One draw call; every tile finds its own way in the vertex shader.
 */

const WORD = "Intelligence";
/** On a phone the word stands in three rows. */
const ROWS = ["Inte", "llig", "ence"];
const LEAD = 0.93;
/** a record's height to its width */
const FORM = 0.68;

type Layout = {
  /** for each tile: x and y in ems from the middle of the word, and how much of a full record's width and height it has */
  spots: Float32Array;
  /** place in the word, 0 to 1, and depth in ems */
  order: Float32Array;
  /** the foot of its line, in ems from the middle of the word */
  lines: Float32Array;
  count: number;
  /** a tile's width, in ems */
  cell: number;
  /** the whole word, in ems */
  width: number;
  height: number;
  /** where the red one belongs: the dot of the i, in ems, with its width and height */
  dot: { x: number; y: number; w: number; h: number };
};

/** Where every record belongs: a grid over the word, each cell as large as the part of it that is ink. */
function layout(tall: boolean, want: number): Layout {
  const rows = tall ? ROWS : [WORD], wide = rows.map((r) => [...r].reduce((s, c) => s + MIND[c].w, 0) / 1000);
  const width = Math.max(...wide), height = (rows.length - 1) * LEAD + 0.72, dotOf = MIND.i.d.split("Z").filter(Boolean);
  const nums = (dotOf.find((c) => Math.min(...ys(c)) > 540) ?? "").match(/-?\d+/g)!.map(Number), xs = nums.filter((_, i) => !(i % 2)), yy = nums.filter((_, i) => i % 2);
  const stem = `${dotOf.find((c) => Math.min(...ys(c)) < 540)}Z`;
  let dot = { x: 0, y: 0, w: (Math.max(...xs) - Math.min(...xs)) / 1000, h: (Math.max(...yy) - Math.min(...yy)) / 1000 };
  // the ink of the word is about 0.19 square ems a letter
  const cell = Math.sqrt((0.19 * 12) / (want * FORM)), px = 9, k = px / cell, pad = 0.1;
  const c = document.createElement("canvas"), W = Math.ceil((width + pad * 2) * k), H = Math.ceil((height + 0.45) * k);
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  rows.forEach((row, r) => {
    let x = pad + (width - wide[r]) / 2;
    const base = 0.74 + r * LEAD;
    for (const letter of row) {
      g.setTransform(k / 1000, 0, 0, -k / 1000, x * k, base * k);
      g.fill(new Path2D(letter === "i" ? stem : MIND[letter].d));
      if (letter === "i") dot = { ...dot, x: x - pad + (Math.max(...xs) + Math.min(...xs)) / 2000, y: base - (Math.max(...yy) + Math.min(...yy)) / 2000 };
      x += MIND[letter].w / 1000;
    }
  });
  const ink = g.getImageData(0, 0, W, H).data, cw = px, ch = px * FORM, out: number[] = [], order: number[] = [], feet: number[] = [], r = rng(5);
  for (let row = 0; (row + 1) * ch < H; row++) for (let col = 0; (col + 1) * cw < W; col++) {
    // at an edge a record is cut to what is inside the letter
    let sum = 0, all = 0;
    const cols = new Float32Array(cw), lines: number[] = [], top = Math.floor(row * ch);
    for (let y = top; y < (row + 1) * ch; y++) {
      let line = 0;
      for (let x = 0; x < cw; x++) { const a = ink[(y * W + col * cw + x) * 4 + 3] / 255; cols[x] += a; line += a; }
      lines.push(line);
      sum += line;
      all += cw;
    }
    if (sum / all < 0.14) continue;
    const part = (v: ArrayLike<number>) => { const most = Math.max(...Array.from(v)); let a = 0, b = v.length; while (v[a] < most * 0.5) a++; while (v[b - 1] < most * 0.5) b--; return [a, b]; };
    const [x0, x1] = part(cols), [y0, y1] = part(lines), wide_ = (x1 - x0) / cw, high = (y1 - y0) / lines.length, less = Math.min(1, Math.sqrt(sum / all / (wide_ * high)));
    const x = (col * cw + (x0 + x1) / 2) / k - pad - width / 2, y = height / 2 - ((top + (y0 + y1) / 2) / k - 0.02);
    out.push(x, y, wide_ * less, high * less);
    order.push(tall ? (Math.floor((height / 2 - y) / LEAD) + (x + width / 2) / width) / rows.length : (x + width / 2) / width, 0);
    const foot = height / 2 - (0.74 - 0.02 + (tall ? Math.min(rows.length - 1, Math.floor((height / 2 - y) / LEAD)) : 0) * LEAD);
    feet.push(foot);
    // a second record behind some, so that the word has a body
    if (r() < 0.3) { out.push(x, y, wide_ * less * 0.92, high * less * 0.92); order.push(order[order.length - 2], -0.05 - r() * 0.12); feet.push(foot); }
  }
  return { spots: new Float32Array(out), order: new Float32Array(order), lines: new Float32Array(feet), count: order.length / 2, cell, width, height, dot: { ...dot, x: dot.x - width / 2, y: height / 2 - (dot.y - 0.02) } };
}
const ys = (d: string) => d.match(/-?\d+/g)!.map(Number).filter((_, i) => i % 2);

/** Eight kinds of record, small enough to be only just legible when one passes by. */
function records() {
  const W = 256, H = 174, grey = "#aab1bf", ink = "#4b5468", blue = "#2f66ea";
  return drawn(W * 4, H * 2, (g) => {
    const line = (x: number, y: number, w: number, h = 9, c = grey) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill(); };
    const kinds: (() => void)[] = [
      () => { line(70, 34, 90, 13, ink); line(70, 60, 150); line(70, 82, 128); line(70, 104, 142); g.fillStyle = blue; g.beginPath(); g.arc(40, 46, 17, 0, 7); g.fill(); },
      () => { line(22, 22, 74, 14, ink); line(182, 22, 52, 10); [62, 86, 110].forEach((y) => { line(22, y, 96); line(190, y, 44); }); line(22, 142, 60, 11, ink); line(174, 140, 60, 14, blue); },
      () => { g.fillStyle = "#dfe5f2"; g.fillRect(0, 0, W, 34); for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) line(18 + x * 60, 12 + y * 34, x ? 34 : 44, 9, y ? grey : ink); },
      () => { g.strokeStyle = "#c3cad8"; g.lineWidth = 6; g.beginPath(); g.moveTo(4, 8); g.lineTo(128, 96); g.lineTo(252, 8); g.stroke(); line(82, 126, 92, 11); },
      () => { g.fillStyle = blue; g.fillRect(0, 0, W, 36); for (let i = 0; i < 21; i++) { g.fillStyle = i === 9 ? blue : "#d5dbe8"; g.fillRect(20 + (i % 7) * 32, 52 + Math.floor(i / 7) * 38, 24, 26); } },
      () => { g.strokeStyle = ink; g.lineWidth = 6; g.lineCap = "round"; for (let y = 0; y < 4; y++) { g.beginPath(); for (let x = 0; x < 200 - (y % 3) * 40; x += 8) g.lineTo(26 + x, 36 + y * 34 + Math.sin(x * 0.55 + y) * 7); g.stroke(); } },
      () => { [30, 66, 102, 138].forEach((y, i) => { g.strokeStyle = blue; g.lineWidth = 5; g.strokeRect(24, y - 10, 20, 20); if (i < 3) { g.beginPath(); g.moveTo(28, y); g.lineTo(33, y + 6); g.lineTo(42, y - 6); g.stroke(); } line(62, y - 5, 150 - i * 18); }); },
      () => { line(22, 22, 90, 12, ink); [150, 96, 122, 60, 84, 34].forEach((h, i) => { g.fillStyle = i === 2 ? blue : "#c6cfe2"; g.fillRect(24 + i * 36, 160 - h * 0.66, 24, h * 0.66); }); },
    ];
    kinds.forEach((draw, i) => {
      g.save();
      g.translate((i % 4) * W, Math.floor(i / 4) * H);
      g.beginPath();
      g.rect(0, 0, W, H);
      g.clip();
      g.fillStyle = "#f6f7fa";
      g.fillRect(0, 0, W, H);
      draw();
      g.restore();
    });
  });
}

const vert = /* glsl */ `
uniform float uTime;
uniform float uForm;  // 0 adrift, 1 the word
uniform float uLit;   // 0 unread, 1 all read
uniform float uNod;   // seconds since a person said yes
uniform float uFall;  // 0 the word, 1 the city
uniform float uShow;
uniform float uScale; // an em, in the scene
uniform float uLift;  // how far above the middle the word stands
uniform vec2 uTile;   // a record, in ems
uniform vec3 uHand;   // the hand, in the plane of the word, and how much it moves
uniform vec3 uDot;
uniform mat4 uCity;   // meters of the map to the scene
attribute vec4 aSpot;
attribute vec4 aRand;
attribute vec4 aLand; // meters east and north, height, and how far from the middle (0 to 1)
attribute vec2 aOrder;
attribute float aLine; // where its line of the word stands
varying vec2 vUv;
varying vec3 vN;
varying float vDeep;
varying float vHot;
varying float vRead;
varying float vTone;
varying float vLand;
varying float vRank;
varying float vShine;
flat varying float vFlag;
flat varying float vKind;

mat3 about(vec3 a, float q) {
  float s = sin(q), c = cos(q), o = 1.0 - c;
  return mat3(o * a.x * a.x + c, o * a.x * a.y + a.z * s, o * a.z * a.x - a.y * s, o * a.x * a.y - a.z * s, o * a.y * a.y + c, o * a.y * a.z + a.x * s, o * a.z * a.x + a.y * s, o * a.y * a.z - a.x * s, o * a.z * a.z + c);
}
float smoother(float x) { x = clamp(x, 0.0, 1.0); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }
vec3 bend(vec3 a, vec3 b, vec3 c, vec3 d, float k) { float q = 1.0 - k; return q * q * q * a + 3.0 * q * q * k * b + 3.0 * q * k * k * c + k * k * k * d; }

void main() {
  vec4 r = aRand;
  vec3 spot = vec3(aSpot.xy, aOrder.y) * uScale + vec3(0.0, uLift, 0.0);
  float t = uTime;

  // adrift, in a wide slow turn around the way in; the way itself stays free
  float round_ = r.x * 6.2832 + t * (0.02 + 0.03 * r.y), far = 0.85 + 5.4 * sqrt(r.y);
  bool late = aOrder.y < 0.0 && r.w < 0.42;
  vec3 loose = vec3(cos(round_) * far * 1.35, sin(round_) * far * 0.8, late ? mix(-11.0, -3.0, r.z) : mix(-10.0, 10.4, r.z));
  loose += 0.22 * vec3(sin(t * 0.31 + r.w * 40.0), cos(t * 0.27 + r.x * 50.0), sin(t * 0.23 + r.y * 60.0));

  // together: one long river that bends behind the word and runs into it from the left
  float o = aOrder.x, k = smoother(uForm * 2.0 - o * 0.78 - r.w * 0.22);
  // the word is never finished: behind it, new ones keep arriving
  float turnOf = fract(t * 0.04 + r.x), arrives = smoothstep(0.96, 1.0, uForm) * step(uFall, 0.0);
  if (late) k = min(k, smoother(1.0 - arrives * (1.0 - 1.5 * turnOf)));
  vec3 jit = (r.xyz - 0.5);
  vec3 b1 = vec3(-5.6 + 2.4 * o, 1.7 * sin(o * 7.0 + 0.6), 1.6 + 1.7 * cos(o * 7.0)) + jit * vec3(1.1, 0.6, 0.9);
  vec3 b2 = spot + (late ? vec3(-0.6, 0.5, -2.2) : vec3(-1.5, 0.5 * sin(o * 11.0), 0.95)) + jit * vec3(0.5, 0.34, 0.4);
  if (late) b1 = mix(loose, b2, 0.5);
  vec3 p = bend(loose, b1, b2, spot, k);

  // read: a front of light goes over the word and turns each record
  float read = smoother((uLit * 1.32 - o - r.w * 0.05) / 0.27), mid = sin(read * 3.14159);
  p.z += mid * 0.2 * step(0.999, k);
  // what matters is flagged, and stands a little in front of the rest
  vFlag = aOrder.y == 0.0 && fract(r.x * 53.0 + r.z * 17.0) < 0.0065 ? smoothstep(0.7, 1.0, read) : 0.0;
  p.z += vFlag * 0.06;
  // a yes runs out from the red one
  vec2 fromDot = p.xy - uDot.xy;
  float ring = length(fromDot) - uNod * 5.2, nod = exp(-ring * ring * 3.4) * exp(-uNod * 0.5) * step(0.0, uNod);
  p.z += nod * 0.42;
  // the hand parts them
  vec2 off = p.xy - uHand.xy;
  float push = exp(-dot(off, off) * 5.5) * uHand.z * k;
  p += vec3(normalize(off + 1e-4) * push * 0.34, push * 0.95);

  // down into the city, the middle first
  float g = clamp(uFall * 1.75 - aLand.w * 0.55 - r.y * 0.2, 0.0, 1.0);
  vec3 land = (uCity * vec4(aLand.xyz, 1.0)).xyz, up = normalize(mat3(uCity) * vec3(0.0, 0.0, 1.0));
  float q = g * g * (1.6 - 0.6 * g);
  vec3 high = p + vec3(jit.x * 1.5, 0.35 + r.y * 0.9, 0.4 + r.z * 1.5);
  vec3 way = bend(p, high, land + up * (1.6 + r.x), land, q);
  p = mix(p, way, step(1e-5, g));

  // how it lies
  float turn = (1.0 - k) * (r.w * 6.2832 + t * (0.25 + 0.5 * r.x)) + push * 2.2;
  mat3 m = about(normalize(r.zxy - 0.5 + 1e-3), turn) * about(vec3(0.0, 1.0, 0.0), 3.14159 * read);
  if (g > 0.0) {
    mat3 flat_ = mat3(normalize(uCity[0].xyz), normalize(uCity[1].xyz), up);
    float tumble = (1.0 - q) * q * 9.0;
    m = about(normalize(r.yzx - 0.5 + 1e-3), tumble * (0.5 + r.w)) * m;
    float lie = smoothstep(0.72, 1.0, q);
    m = mat3(normalize(mix(m[0], flat_[0], lie)), normalize(mix(m[1], flat_[1], lie)), normalize(mix(m[2], flat_[2], lie)));
  }
  float size = uScale * uShow;
  // loose ones are larger than in the word, so that they can be recognized as they pass
  vec2 form = mix(vec2(3.1 + 2.2 * r.w * r.w), aSpot.zw, k);
  vec4 eye0 = viewMatrix * modelMatrix * vec4(p, 1.0);
  // nothing ever fills the lens, and what has landed goes out
  if (late) size *= 1.0 - arrives * (1.0 - smoothstep(0.0, 0.12, turnOf) * (1.0 - smoothstep(0.5, 0.62, turnOf)));
  size *= smoothstep(0.35, 1.5, -eye0.z) * (1.0 - smoothstep(0.94, 1.0, g));
  vec3 v = p + m * vec3(position.xy * uTile * form * size, 0.0);
  vec4 eye = viewMatrix * modelMatrix * vec4(v, 1.0);
  gl_Position = projectionMatrix * eye;
  vUv = uv;
  vN = normalize(mat3(viewMatrix) * mat3(modelMatrix) * m[2]);
  vDeep = -eye.z;
  vHot = max(mid * step(0.999, k), nod * 0.9);
  vRead = read;
  vTone = r.x;
  // sorted: the lightest at the top of each line, the bluest at its foot
  vRank = aOrder.y < 0.0 ? -0.2 : aSpot.y - aLine + (r.w - 0.5) * 0.3;
  // light that wanders over the word, and follows the hand
  float sweep = p.x * 0.42 + p.y * 0.5 - mod(t * 1.5, 16.0) + 8.0;
  vShine = exp(-sweep * sweep * 1.3) + 0.8 * uHand.z * exp(-dot(off, off) * 0.9);
  vLand = smoothstep(0.5, 1.0, g);
  vKind = floor(r.y * 7.999);
}`;

const frag = /* glsl */ `
uniform sampler2D uSheet;
uniform float uDim;
varying vec2 vUv;
varying vec3 vN;
varying float vDeep;
varying float vHot;
varying float vRead;
varying float vTone;
varying float vLand;
varying float vRank;
varying float vShine;
flat varying float vFlag;
flat varying float vKind;
float band(float x, float a, float b, float soft) { return smoothstep(a - soft, a + soft, x) * (1.0 - smoothstep(b - soft, b + soft, x)); }
void main() {
  bool front = gl_FrontFacing;
  vec3 n = front ? vN : -vN;
  float light = 0.36 + 0.64 * max(0.0, dot(n, normalize(vec3(-0.25, 0.45, 0.86))));
  vec2 cell = vec2(mod(vKind, 4.0), 1.0 - floor(vKind / 4.0));
  vec3 paper = texture2D(uSheet, (cell + clamp(vUv, 0.01, 0.99)) / vec2(4.0, 2.0)).rgb;
  // unread they are uneven, each in its own gray; once read they are all of one kind, and in order
  vec3 raw = paper * light * mix(0.30, 0.86, vTone) * vec3(0.90, 0.95, 1.08);
  vec2 px = fwidth(vUv);
  vec3 read = mix(vec3(0.075, 0.21, 0.78), vec3(1.10, 1.13, 1.17), smoothstep(0.02, 0.5, vRank)) * mix(0.90, 1.08, vTone);
  float rows = max(band(vUv.y, 0.60, 0.76, px.y) * band(vUv.x, 0.12, 0.46, px.x), 0.7 * band(vUv.y, 0.28, 0.42, px.y) * band(vUv.x, 0.12, 0.84, px.x));
  read *= 1.0 - 0.34 * rows * (1.0 - smoothstep(0.10, 0.24, px.y));
  // each is a small plate: lit along its upper edge, in shade along the lower one
  read *= 1.0 + 0.22 * smoothstep(1.0 - 2.0 * px.y, 1.0 - px.y, vUv.y) - 0.36 * (1.0 - smoothstep(px.y, 2.2 * px.y, vUv.y));
  read = mix(read, vec3(0.86, 0.032, 0.022), vFlag);
  read *= 0.88 + 0.42 * vShine;
  vec3 c = front ? raw : read;
  c = mix(c, vec3(0.16, 0.42, 1.0) * 1.7, clamp(vHot, 0.0, 1.0) * 0.72);
  c = mix(c, vec3(0.42, 0.62, 1.0), vLand);
  c *= mix(1.0, 0.24, uDim);
  c = mix(c, vec3(0.0024, 0.0070, 0.026), 1.0 - exp(-max(0.0, vDeep - 5.5) * 0.12));
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const deepVert = /* glsl */ `varying vec3 vDir; void main() { vDir = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; }`;
const deepFrag = /* glsl */ `
uniform float uAlpha;
varying vec3 vDir;
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 d = normalize(vDir);
  vec2 p = d.xy / max(0.05, -d.z);
  vec3 c = mix(vec3(0.0006, 0.0012, 0.0036), vec3(0.0030, 0.0105, 0.041), exp(-dot(p * vec2(1.35, 2.5), p * vec2(1.35, 2.5))));
  gl_FragColor = vec4(c + (grain(gl_FragCoord.xy) - 0.5) * 0.0016, uAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export type Thought = { time: number; form: number; lit: number; nod: number; fall: number; dim: number; show: number; hand: { x: number; y: number; force: number } };

export function buildMind({ low, tall }: { low: boolean; tall: boolean }) {
  const plan = layout(tall, low ? 2600 : 5200), { count } = plan, r = rng(17);
  const root = new THREE.Group(), geo = new THREE.InstancedBufferGeometry(), quad = new THREE.PlaneGeometry(1, 1);
  geo.index = quad.index;
  geo.setAttribute("position", quad.getAttribute("position"));
  geo.setAttribute("uv", quad.getAttribute("uv"));
  const rand = new Float32Array(count * 4).map(() => r()), land = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) { const a = rand[i * 4] * 6.2832, d = Math.sqrt(rand[i * 4 + 1]); land.set([Math.cos(a) * d * 2100, Math.sin(a) * d * 2100, 16, d], i * 4); }
  geo.setAttribute("aSpot", new THREE.InstancedBufferAttribute(plan.spots, 4));
  geo.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 4));
  geo.setAttribute("aLand", new THREE.InstancedBufferAttribute(land, 4));
  geo.setAttribute("aOrder", new THREE.InstancedBufferAttribute(plan.order, 2));
  geo.setAttribute("aLine", new THREE.InstancedBufferAttribute(plan.lines, 1));
  geo.instanceCount = count;
  const sheet = records();
  const uniforms = {
    uTime: { value: 0 }, uForm: { value: 0 }, uLit: { value: 0 }, uNod: { value: -1 }, uFall: { value: 0 }, uShow: { value: 0 }, uDim: { value: 0 }, uScale: { value: 1 }, uLift: { value: 0 },
    uTile: { value: new THREE.Vector2(plan.cell * 0.9, plan.cell * FORM * 0.86) }, uHand: { value: new THREE.Vector3(99, 99, 0) }, uDot: { value: new THREE.Vector3() }, uCity: { value: new THREE.Matrix4() }, uSheet: { value: sheet },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms, side: THREE.DoubleSide });
  const tiles = new THREE.Mesh(geo, mat);
  tiles.frustumCulled = false;
  const deepGeo = new THREE.SphereGeometry(1, 24, 16), deepMat = new THREE.ShaderMaterial({ vertexShader: deepVert, fragmentShader: deepFrag, uniforms: { uAlpha: { value: 1 } }, side: THREE.BackSide, depthWrite: false, transparent: true });
  const deep = new THREE.Mesh(deepGeo, deepMat);
  deep.frustumCulled = false;
  deep.renderOrder = -10;
  // the stage before does not mirror what lies behind it
  [tiles, deep].forEach((o) => o.layers.set(1));
  root.add(deep, tiles);
  let em = 1, lift = 0;

  return {
    root, plan, count,
    city: uniforms.uCity.value as THREE.Matrix4,
    /** an em, so that the word fits a view this wide and high */
    fit(width: number, height: number) {
      em = Math.min((width * (tall ? 0.9 : 0.88)) / plan.width, (height * (tall ? 0.62 : 0.5)) / plan.height);
      lift = height * (tall ? 0.13 : 0.09);
      uniforms.uScale.value = em;
      uniforms.uLift.value = lift;
      uniforms.uDot.value.set(plan.dot.x * em, plan.dot.y * em + lift, 0);
    },
    /** the middle of the red one's place, and its size */
    dot: (v: THREE.Vector3) => v.copy(uniforms.uDot.value),
    dotSize: () => [plan.dot.w * em, plan.dot.h * em] as const,
    /** real buildings to fall on: x and y in meters, height */
    settle(at: Float32Array) {
      const n = at.length / 3;
      for (let i = 0; i < count; i++) {
        const j = (i * 7919) % n, x = at[j * 3], y = at[j * 3 + 1];
        land.set([x, y, at[j * 3 + 2], Math.min(1, Math.hypot(x, y) / 2300)], i * 4);
      }
      geo.getAttribute("aLand").needsUpdate = true;
    },
    update({ time, form, lit, nod, fall, dim, show, hand }: Thought, alpha: number) {
      uniforms.uTime.value = time;
      uniforms.uForm.value = form;
      uniforms.uLit.value = lit;
      uniforms.uNod.value = nod;
      uniforms.uFall.value = fall;
      uniforms.uDim.value = dim;
      uniforms.uShow.value = show;
      uniforms.uHand.value.set(hand.x, hand.y, hand.force);
      deepMat.uniforms.uAlpha.value = alpha;
      deep.visible = alpha > 0.001;
      root.visible = show > 0.001;
    },
    dispose() { geo.dispose(); quad.dispose(); mat.dispose(); sheet.dispose(); deepGeo.dispose(); deepMat.dispose(); },
  };
}
export type Mind = ReturnType<typeof buildMind>;
