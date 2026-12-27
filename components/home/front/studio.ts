import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { clamp, mix, span } from "@/lib/scene";
import { makeDot } from "./dot";
import { STUDIO } from "./letters";
import { drawn, lay, outline, rounded, solid } from "./shape";

/**
 * "Studio" as six things the studio makes, standing on the liquid of the opening: a lacquered sign, a stack of
 * paper, a website, a dial, a phone and a ring of running code. A red ball hops along them and wakes each one up;
 * it comes to rest as the dot of the i, and in the end it leads the way through the o.
 */

/** Everything is built in ems and stands this large in the scene. */
export const EM = 2.3;
const DEPTH = 0.25;
/** the ball's radius */
export const BALL = 0.088;
const RED = "#f0201c";
/** S t u d i o */
export const LETTERS = 6;
/** The ball ends its tour on the i. */
const TOUR = [0, 1, 2, 3, 5, 4];
/** how long it stays on S t u d i o */
const STAY = [1.7, 1.8, 1.9, 1.9, 5.2, 0];
const GRAVITY = 8.2;

const spring = (age: number, speed: number, fade: number) => (age < 0 ? 0 : Math.exp(-age * fade) * Math.sin(age * speed));
const ease = (v: number) => { const x = clamp(v); return x * x * x * (x * (x * 6 - 15) + 10); };
const over = (v: number) => { const x = clamp(v) - 1; return 1 + 2.1 * x * x * x + 1.1 * x * x; };
/** up, a while there, and down again */
const swell = (age: number, up: number, stay: number, down: number) => (age < 0 ? 0 : ease(age / up) * (1 - ease((age - up - stay) / down)));

type Letter = {
  /** stands on the ground at the letter's middle */
  root: THREE.Group;
  /** half its width and its height, and where the ball lies on it */
  half: number;
  high: number;
  seat: [number, number];
  /** age: seconds since the ball last woke it */
  play: (age: number, time: number, dt: number) => void;
};

/** A dark room with long soft lights, for lacquer and metal to mirror. */
function lightRoom(gl: THREE.WebGLRenderer) {
  const room = new THREE.Scene(), made: { dispose: () => void }[] = [];
  const panel = (w: number, h: number, color: string, power: number, x: number, y: number, z: number) => {
    const g = new THREE.PlaneGeometry(w, h), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }), p = new THREE.Mesh(g, m);
    p.position.set(x, y, z);
    p.lookAt(0, 0.6, 0);
    room.add(p);
    made.push(g, m);
  };
  const shell = new THREE.SphereGeometry(16, 24, 16), dark = new THREE.MeshBasicMaterial({ color: "#070b18", side: THREE.BackSide });
  room.add(new THREE.Mesh(shell, dark));
  made.push(shell, dark);
  panel(9, 3.4, "#ffffff", 5.2, 0, 8, 3);
  panel(1.3, 8, "#eef4ff", 15, -7.5, 3, 5.5);
  panel(0.7, 7, "#ffffff", 9, -4.6, 3.4, 8);
  panel(1.6, 8, "#2f6dff", 13, 8.5, 2.6, 1);
  panel(1, 6, "#dbe7ff", 7, 6.4, 3.6, 7);
  panel(16, 1.6, "#6f9dff", 6, 0, 4.4, -9);
  panel(14, 1.2, "#4d79e6", 0.8, 0, -3, 8);
  const pm = new THREE.PMREMGenerator(gl), map = pm.fromScene(room, 0.012);
  pm.dispose();
  made.forEach((d) => d.dispose());
  return map;
}

/** Things seen through the ring belong to what comes next: here the stage has a hole. */
const HOLE = /* glsl */ `
uniform vec4 uHole;   // the middle of the ring, and the radius of its opening
uniform vec3 uFacing; // where the ring looks
bool through(vec3 at) {
  if (uHole.w <= 0.0) return false;
  vec3 way = at - cameraPosition;
  float t = dot(uHole.xyz - cameraPosition, uFacing) / dot(way, uFacing);
  return t > 0.0 && t < 1.0 && length(cameraPosition + way * t - uHole.xyz) < uHole.w;
}`;

const wallVert = /* glsl */ `varying vec3 vAt; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const wallFrag = /* glsl */ `
${HOLE}
uniform float uGlow;
varying vec3 vAt;
float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  if (through(vAt)) discard;
  vec2 p = vec2(vAt.x / 11.0, (vAt.y - 1.0) / 4.4);
  float d = length(p);
  vec3 c = mix(vec3(0.0007, 0.0012, 0.0034), vec3(0.0036, 0.0125, 0.048), exp(-d * d * 3.0) * uGlow);
  c += vec3(0.010, 0.034, 0.125) * exp(-pow(vAt.y / 1.1, 2.0)) * exp(-p.x * p.x * 4.2) * 0.5 * uGlow;
  gl_FragColor = vec4(c + (grain(gl_FragCoord.xy) - 0.5) * 0.0016, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Still, dark liquid: a mirror that blurs with height, moved by a slow swell and by every landing. */
const pool = {
  name: "Pool",
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
  vertexShader: /* glsl */ `
uniform mat4 textureMatrix;
varying vec4 vUv;
varying vec3 vAt;
void main() { vUv = textureMatrix * vec4(position, 1.0); vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: /* glsl */ `
${HOLE}
uniform sampler2D tDiffuse;
uniform vec4 uRings[8]; // where, how long ago, how hard
uniform float uTime;
uniform float uGlow;
varying vec4 vUv;
varying vec3 vAt;
void main() {
  if (through(vAt)) discard;
  vec2 p = vAt.xz;
  vec2 slope = 0.05 * vec2(cos(p.x * 1.1 + p.y * 1.9 + uTime * 0.5) + 0.6 * cos(p.x * 2.7 - p.y * 1.3 - uTime * 0.7), sin(p.y * 1.7 - p.x * 0.8 + uTime * 0.45) + 0.6 * sin(p.y * 3.1 + p.x * 1.7 + uTime * 0.6));
  float crest = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 r = uRings[i];
    if (r.w <= 0.0) continue;
    vec2 d = p - r.xy;
    float far = length(d) + 1e-4, w = far - r.z * 1.9;
    float a = r.w * exp(-r.z * 1.5) * exp(-w * w * 7.0) * smoothstep(0.0, 0.12, r.z);
    slope += d / far * cos(w * 12.0) * a;
    crest += a * (0.5 + 0.5 * sin(w * 12.0));
  }
  vec3 way = vAt - cameraPosition;
  float graze = pow(1.0 - clamp(-way.y / length(way), 0.0, 1.0), 2.6);
  // how high up on the letters the mirrored ray arrives
  float up = max(0.0, (0.3 - vAt.z) / min(way.z, -1e-3) * -way.y);
  if (vAt.z < 0.3) up = 3.0;
  vec2 uv = vUv.xy / vUv.w + slope * vec2(0.05, 0.09) / max(1.0, length(way) * 0.14);
  float lod = 0.4 + 2.1 * clamp(up / 1.5, 0.0, 1.0);
  float s = exp2(lod) * 0.0011;
  vec3 m = textureLod(tDiffuse, uv, lod).rgb * 0.36
    + (textureLod(tDiffuse, uv + vec2(s, s * 0.6), lod).rgb + textureLod(tDiffuse, uv + vec2(-s, s), lod).rgb
    + textureLod(tDiffuse, uv + vec2(s * 0.4, -s), lod).rgb + textureLod(tDiffuse, uv + vec2(-s, -s * 0.7), lod).rgb) * 0.16;
  vec3 c = m * mix(0.16, 1.0, graze) * mix(1.0, 0.42, clamp(up / 1.7, 0.0, 1.0) * step(vAt.z, 90.0) * step(0.3, vAt.z));
  // what the slopes catch from the light above
  c += vec3(0.007, 0.026, 0.105) * (max(0.0, slope.y) * 1.1 + crest * 2.4) * uGlow * exp(-dot(p, p) * 0.012);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
};

/** Lines and circles over a letter on paper: how it was drawn, with its own real measures. */
function plan(x: number, y: number, w: number, h: number) {
  const k = 1100, blue = "rgb(24 74 214 / 0.85)";
  const map = drawn(Math.round(w * k), Math.round(h * k), (g) => {
    g.fillStyle = "#f4f1ea";
    g.fillRect(0, 0, w * k, h * k);
    g.setTransform(k, 0, 0, -k, -x * k, (y + h) * k);
    g.strokeStyle = "rgb(24 74 214 / 0.2)";
    g.lineWidth = 0.0022;
    g.beginPath();
    for (let v = -0.1; v < 0.9; v += 0.0333) { g.moveTo(-1, v); g.lineTo(2, v); g.moveTo(v, -1); g.lineTo(v, 2); }
    g.stroke();
    g.strokeStyle = blue;
    g.lineWidth = 0.0052;
    g.beginPath();
    for (const v of [0, 0.404, 0.527, 0.683]) { g.moveTo(-1, v); g.lineTo(2, v); }
    for (const v of [0.113, 0.289]) { g.moveTo(v, -1); g.lineTo(v, 2); }
    g.stroke();
    g.beginPath();
    for (const [cx, cy, r] of [[0.358, 0.181, 0.069], [0.296, 0.17, 0.182], [0.201, 0.465, 0.123]]) { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, 7); }
    g.stroke();
    g.fillStyle = "#e0201c";
    for (const [px, py] of [[0.113, 0.404], [0.289, 0.527], [0.289, 0.404], [0.358, 0.111]]) { g.beginPath(); g.arc(px, py, 0.012, 0, 7); g.fill(); }
  });
  lay(map, x, y, w, h);
  return map;
}

/** The code that runs around the ring. */
const CODE = [
  "const order = await shop.checkout(cart);  stock.reserve(order.items);  ",
  "if (order.total > limit) await owner.approve(order);  mail.confirm(order);  ",
];
function code() {
  const map = drawn(2048, 160, (g) => {
    g.fillStyle = "#061233";
    g.fillRect(0, 0, 2048, 160);
    g.font = "600 52px ui-monospace, Menlo, Consolas, monospace";
    g.textBaseline = "middle";
    CODE.forEach((line, i) => {
      const wide = g.measureText(line).width;
      g.save();
      g.scale(2048 / wide, 1);
      let x = 0;
      for (const word of line.split(/(\s+|[().;{}=>])/)) {
        g.fillStyle = /^(const|await|if|export|async|function|return)$/.test(word) ? "#79aaff" : /^[().;{}=>]$/.test(word) ? "#8ea4d8" : "#ffffff";
        g.fillText(word, x, 44 + i * 74);
        x += g.measureText(word).width;
      }
      g.restore();
    });
  });
  map.wrapS = THREE.RepeatWrapping;
  return map;
}

/** Turned metal: its light stays where it is while the thing turns. */
const turned = () => drawn(256, 256, (g) => {
  const c = g.createConicGradient(0.6, 128, 128);
  [["#d9dde5", 0], ["#5d636f", 0.1], ["#a9afba", 0.2], ["#f4f6fa", 0.28], ["#6a707c", 0.4], ["#b9bec8", 0.52], ["#eef1f6", 0.6], ["#5a606c", 0.72], ["#9fa5b0", 0.84], ["#d9dde5", 1]].forEach(([v, at]) => c.addColorStop(at as number, v as string));
  g.fillStyle = c;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgb(20 24 34 / 0.12)";
  for (let r = 6; r < 128; r += 3) { g.beginPath(); g.arc(128, 128, r, 0, 7); g.stroke(); }
});

export type Pictures = { site: THREE.Texture; phones: THREE.Texture };

export type Moment = {
  time: number;
  dt: number;
  /** seconds since the word began to rise; runs back down when the visitor goes back */
  here: number;
  /** 0 to 1: through the ring */
  out: number;
  /** the letter under the hand, or -1 */
  hand: number;
};

export function buildStudio(gl: THREE.WebGLRenderer, pictures: Pictures, { low, tall }: { low: boolean; tall: boolean }) {
  const root = new THREE.Group(), word = new THREE.Group(), trash = new Set<{ dispose: () => void }>();
  const env = lightRoom(gl);
  const keep = <T extends { dispose: () => void }>(d: T) => { trash.add(d); return d; };
  const physical = ({ clearcoat, clearcoatRoughness, specularIntensity, ...p }: THREE.MeshPhysicalMaterialParameters) => keep(low
    ? new THREE.MeshStandardMaterial({ ...p, roughness: Math.min(p.roughness ?? 1, clearcoat ? 0.16 : 1), envMap: env.texture })
    : new THREE.MeshPhysicalMaterial({ ...p, clearcoat: clearcoat ?? 0, clearcoatRoughness: clearcoatRoughness ?? 0, specularIntensity: specularIntensity ?? 1, envMap: env.texture }));
  const plain = (p: THREE.MeshBasicMaterialParameters) => keep(new THREE.MeshBasicMaterial(p));
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(keep(g), m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = !low;
    parent.add(o);
    return o;
  };
  const face = DEPTH / 2, curve = low ? 9 : 16, steps = low ? 3 : 5;
  const steel = physical({ color: "#cfd4dc", metalness: 1, roughness: 0.3, envMapIntensity: 1.05 });
  const ink = physical({ color: "#0b0d13", metalness: 0.2, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 });

  /* S: the sign. Red lacquer; it swings when it is touched. */
  const S = (): Letter => {
    const { d, box } = STUDIO.S, mid = (box[0] + box[2]) / 2000, at = new THREE.Group(), swing = new THREE.Group();
    at.add(swing);
    mesh(solid(outline(d, -mid, 0.012), { depth: DEPTH, bevel: 0.03, steps: steps + 1, curve: curve + 6 }), physical({ color: "#d8130f", roughness: 0.5, specularIntensity: 0.25, clearcoat: 1, clearcoatRoughness: 0.035, envMapIntensity: 0.95 }), swing);
    return { root: at, half: 0.355, high: 0.71, seat: [0.0, 0.705], play: (age, time) => { swing.rotation.y = spring(age, 6.2, 1.5) * 0.62 + Math.sin(time * 0.5) * 0.03; } };
  };

  /* t: paper. The sheets behind the front one fan out and fall back into line; the front one shows how it was drawn. */
  const t = (): Letter => {
    const { d, box } = STUDIO.t, mid = (box[0] + box[2]) / 2000, at = new THREE.Group(), n = low ? 13 : 19, thick = 0.0085;
    const cut = outline(d, -mid, 0.012), sheet = keep(new THREE.ExtrudeGeometry(cut, { depth: thick, bevelEnabled: false, curveSegments: 8 }));
    const paper = physical({ color: "#ffffff", roughness: 0.92, metalness: 0, envMapIntensity: 0.62 }), stack = new THREE.InstancedMesh(sheet, paper, n);
    stack.castShadow = stack.receiveShadow = !low;
    stack.frustumCulled = false;
    const tint = new THREE.Color();
    for (let i = 0; i < n; i++) stack.setColorAt(i, i === Math.round(n * 0.62) ? tint.set("#e8241f") : i === Math.round(n * 0.3) ? tint.set("#2a5fe6") : tint.set("#f1ede4").multiplyScalar(0.86 + 0.14 * ((i * 7) % 5) / 4));
    at.add(stack);
    const w = (box[2] - box[0]) / 1000, h = (box[3] - box[1]) / 1000;
    const top = mesh(new THREE.ShapeGeometry(cut, 10), physical({ color: "#ffffff", map: keep(plan(box[0] / 1000 - mid, box[1] / 1000 + 0.012, w, h)), roughness: 0.92, envMapIntensity: 0.62 }), at);
    const o = new THREE.Object3D(), pivot = 0.34;
    return {
      root: at, half: 0.2, high: 0.7, seat: [0.0, 0.7],
      play: (age, time) => {
        const fan = swell(age, 0.5, 0.35, 0.95), breath = 0.5 + 0.5 * Math.sin(time * 0.7);
        for (let i = 0; i < n; i++) {
          const u = i / (n - 1) - 0.5, turn = (u - 0.5) * fan * 1.15 + u * 0.012 * breath + (((i * 37) % 11) / 11 - 0.5) * 0.006;
          o.rotation.z = -turn;
          o.position.set(-Math.sin(turn) * pivot, pivot - Math.cos(turn) * pivot, u * (DEPTH - thick) * (1 + fan * 0.9));
          o.updateMatrix();
          stack.setMatrixAt(i, o.matrix);
        }
        stack.instanceMatrix.needsUpdate = true;
        top.position.copy(o.position).setZ(o.position.z + thick + 0.0012);
        top.rotation.z = o.rotation.z;
      },
    };
  };

  /* u: a website, seen through the letter. Each touch scrolls it to its next part. */
  const u = (): Letter => {
    const { d, box } = STUDIO.u, mid = (box[0] + box[2]) / 2000, w = (box[2] - box[0]) / 1000, at = new THREE.Group();
    const site = pictures.site, high = (w * 2250) / 720;
    site.wrapT = THREE.RepeatWrapping;
    lay(site, -w / 2, 0, w, high);
    const lit = physical({ color: "#05070c", roughness: 0.12, metalness: 0, emissive: "#ffffff", emissiveMap: site, emissiveIntensity: 0.86, envMapIntensity: 0.55 });
    mesh(solid(outline(d, -mid, 0.012), { depth: DEPTH, bevel: 0.016, steps, curve }), [lit, steel], at);
    let shown = 0, goal = 0, last = 99;
    return {
      root: at, half: 0.29, high: 0.54, seat: [0.0, 0.162],
      play: (age, _time, dt) => {
        if (age >= 0 && age < last) goal += 0.2; // one of its five parts
        last = age < 0 ? 99 : age;
        shown += (goal - shown) * (1 - Math.exp(-dt * 3.2)) + dt * 0.006;
        // the top of the page stands at the top of the letter
        site.offset.y = 1 - 0.54 / high - shown;
      },
    };
  };

  /* d: a dial, and a fader in its stem. */
  const dial = (): Letter => {
    const at = new THREE.Group(), R = 0.2755, cx = -0.0285, stem = 0.225, top = 0.736, body = new THREE.Shape();
    // the round of the d runs into its stem
    const a = Math.acos((stem - 0.079 - cx) / R);
    body.moveTo(stem + 0.079, 0).lineTo(stem + 0.079, top).lineTo(stem - 0.079, top).lineTo(stem - 0.079, R + Math.sin(a) * R);
    body.absarc(cx, R, R, a, Math.PI * 2 - a, false);
    body.lineTo(stem - 0.079, 0).closePath();
    mesh(solid(body, { depth: DEPTH, bevel: 0.018, steps, curve: low ? 32 : 56 }), steel, at);
    const flat = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => mesh(g, m, at, x, y, z);
    flat(new THREE.CircleGeometry(0.236, 56), ink, cx, R, face + 0.0012);
    const teeth = new THREE.Shape(), n = low ? 40 : 64;
    for (let i = 0; i < n * 2; i++) { const r = i % 2 ? 0.158 : 0.152, q = (i / (n * 2)) * Math.PI * 2; if (i) teeth.lineTo(Math.cos(q) * r, Math.sin(q) * r); else teeth.moveTo(r, 0); }
    const knob = new THREE.Group();
    knob.position.set(cx, R, face);
    at.add(knob);
    const grip = mesh(new THREE.ExtrudeGeometry(teeth, { depth: 0.07, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 }), physical({ color: "#20242e", metalness: 0.9, roughness: 0.34 }), knob, 0, 0, 0.002);
    mesh(new THREE.CircleGeometry(0.143, 56), plain({ map: keep(turned()), color: "#c4cad6" }), knob, 0, 0, 0.0815);
    const hand = new THREE.Group();
    knob.add(hand);
    mesh(new THREE.BoxGeometry(0.014, 0.066, 0.008), plain({ color: RED }), hand, 0, 0.099, 0.084);
    const marks = 33, lamp = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(0.0062, 0.02, 0.003)), plain({ color: "#ffffff" }), marks), o = new THREE.Object3D(), c = new THREE.Color();
    lamp.frustumCulled = false;
    const start = (225 / 180) * Math.PI, sweep = (270 / 180) * Math.PI;
    for (let i = 0; i < marks; i++) { const q = start - (i / (marks - 1)) * sweep; o.position.set(cx + Math.cos(q) * 0.205, R + Math.sin(q) * 0.205, face + 0.004); o.rotation.z = q - Math.PI / 2; o.updateMatrix(); lamp.setMatrixAt(i, o.matrix); }
    at.add(lamp);
    flat(new THREE.ShapeGeometry(rounded(0.024, 0.56, 0.012)), ink, stem, 0.375, face + 0.0012);
    const cap = new THREE.Group();
    at.add(cap);
    mesh(solid(rounded(0.1, 0.062, 0.012), { depth: 0.06, bevel: 0.008, steps: 2, curve: 5 }), physical({ color: "#1b1f28", metalness: 0.7, roughness: 0.36 }), cap, stem, 0, face + 0.034);
    mesh(new THREE.BoxGeometry(0.1, 0.008, 0.004), plain({ color: RED }), cap, stem, 0, face + 0.0645);
    grip.castShadow = !low;
    const goals = [0.78, 0.36, 0.92, 0.55];
    let shown = 0.12, speed = 0, goal = 0, last = 99, lit = -1;
    return {
      root: at, half: 0.304, high: 0.736, seat: [stem, 0.736],
      play: (age, _time, dt) => {
        if (age >= 0 && age < last) goal++;
        last = age < 0 ? 99 : age;
        // a heavy knob on a spring
        const want = goal ? goals[(goal - 1) % goals.length] : 0.12;
        for (let left = dt; left > 0; left -= 0.008) { const s = Math.min(left, 0.008); speed += ((want - shown) * 46 - speed * 8.4) * s; shown += speed * s; }
        hand.rotation.z = start - Math.PI / 2 - shown * sweep;
        cap.position.y = 0.14 + shown * 0.47;
        const now = Math.round(clamp(shown) * (marks - 1));
        if (now === lit) return;
        lit = now;
        for (let i = 0; i < marks; i++) lamp.setColorAt(i, i > now ? c.set("#27304a") : i === now ? c.set("#ff3a30") : c.set("#dfe9ff"));
        if (lamp.instanceColor) lamp.instanceColor.needsUpdate = true;
      },
    };
  };

  /* i: a phone. The ball is its dot. */
  const phone = (): Letter => {
    const at = new THREE.Group(), w = 0.2455, h = 0.53;
    mesh(solid(rounded(w, h, 0.04, 0, h / 2), { depth: 0.052, bevel: 0.011, steps, curve: 8 }), [ink, steel], at);
    const shots = pictures.phones, sw = w - 0.026, sh = h - 0.026, pane = keep(new THREE.ShapeGeometry(rounded(sw, sh, 0.03, 0, h / 2), 8));
    shots.wrapS = THREE.RepeatWrapping;
    shots.repeat.set(1 / 3 / sw, 1 / sh);
    const glass = mesh(pane, physical({ color: "#05070c", roughness: 0.1, emissive: "#ffffff", emissiveMap: shots, emissiveIntensity: 0.88, envMapIntensity: 0.5 }), at, 0, 0, 0.0268);
    glass.castShadow = false;
    mesh(new THREE.ShapeGeometry(rounded(0.05, 0.012, 0.006, 0, h - 0.028)), plain({ color: "#05060a" }), at, 0, 0, 0.0274);
    let page = 0, goal = 0, last = 99;
    return {
      root: at, half: 0.123, high: 0.53, seat: [0, 0.53],
      play: (age, time, dt) => {
        if (age >= 0 && age < last) goal += 0.999;
        last = age < 0 ? 99 : age;
        // from one of its pages to the next, once the ball lies still
        if (last > 2.4 && last < 90 && goal % 1 > 0.9) goal = Math.round(goal);
        page += (Math.round(goal) - page) * (1 - Math.exp(-dt * 5));
        shots.offset.set(0.5 / 3 + page / 3, 0.5 - h / 2 / sh);
        at.rotation.y = Math.sin(time * 0.6) * 0.09 + spring(age, 8, 2.6) * 0.2;
      },
    };
  };

  /* o: a ring of running code, and the way through. It holds still for whoever comes. */
  const opening = 0.166;
  let still = 0;
  const ring = (): Letter => {
    const at = new THREE.Group(), turn = new THREE.Group(), R = 0.2755, map = keep(code()), around = 1;
    turn.position.y = R;
    at.add(turn);
    const o = new THREE.Shape().absarc(0, 0, R, 0, Math.PI * 2, false);
    o.holes.push(new THREE.Path().absarc(0, 0, opening, 0, Math.PI * 2, true));
    mesh(solid(o, { depth: DEPTH, bevel: 0.016, steps, curve: low ? 40 : 72 }), ink, turn);
    const band = (rIn: number, rOut: number, z: number, wall: boolean) => {
      const n = 96, at_: number[] = [], uv: number[] = [], ix: number[] = [];
      for (let i = 0; i <= n; i++) {
        const q = (i / n) * Math.PI * 2, x = Math.cos(q), y = Math.sin(q), v = i * 2;
        if (wall) at_.push(x * rIn, y * rIn, z, x * rIn, y * rIn, -z);
        else at_.push(x * rIn, y * rIn, z, x * rOut, y * rOut, z);
        uv.push(-(i / n) * around, 0, -(i / n) * around, 1);
        if (i) ix.push(v - 2, v - 1, v, v - 1, v + 1, v);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(at_, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(ix);
      return g;
    };
    const run = map.clone(), lit = plain({ map, side: THREE.DoubleSide }), inner = plain({ map: keep(run), side: THREE.DoubleSide, color: "#9fb6e8" });
    for (const m of [mesh(band(opening + 0.017, R - 0.017, face + 0.0012, false), lit, turn), mesh(band(opening - 0.0008, 0, face - 0.016, true), inner, turn)]) m.castShadow = m.receiveShadow = false;
    let on = 0;
    return {
      root: at, half: R, high: 0.551, seat: [0, 0.551],
      play: (age, _time, dt) => {
        on += dt * (0.022 + 0.3 * swell(age, 0.3, 0.7, 1.4));
        map.offset.x = on;
        run.offset.x = -on * 1.4;
        turn.rotation.y = age < 0 || age > 2.2 ? 0 : Math.PI * 2 * ease(age / 2.1);
        if (still > 0) turn.rotation.y = (turn.rotation.y > Math.PI ? turn.rotation.y - Math.PI * 2 : turn.rotation.y) * (1 - still);
      },
    };
  };

  const letters = [S(), t(), u(), dial(), phone(), ring()];

  /* where they stand: one row, or on a phone two, the upper one on a step behind */
  const gap = [0, 0.092, 0.087, 0.108, 0.125, 0.125], step = 0.83;
  const rows = tall ? [[0, 1, 2], [3, 4, 5]] : [[0, 1, 2, 3, 4, 5]];
  rows.forEach((row, r) => {
    const wide = row.reduce((s, j, i) => s + letters[j].half * 2 + (i ? gap[j] : 0), 0);
    let x = -wide / 2;
    row.forEach((j, i) => {
      x += (i ? gap[j] : 0) + letters[j].half;
      letters[j].root.position.set(x, tall && !r ? step : 0, tall && !r ? -0.62 : 0);
      x += letters[j].half;
      word.add(letters[j].root);
    });
    if (tall && !r) mesh(solid(rounded(wide + 0.34, step, 0.02, 0, step / 2), { depth: 0.62, bevel: 0.012, steps: 2 }), physical({ color: "#070a12", roughness: 0.22, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.7 }), word, 0, 0, -0.68);
  });
  word.scale.setScalar(EM);
  root.add(word);

  const dot = mesh(makeDot(low), physical({ color: "#e4150f", roughness: 0.5, specularIntensity: 0.25, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.95 }), new THREE.Group());
  dot.removeFromParent();
  dot.morphTargetInfluences = [1];

  /* the stage */
  const holeOf = { uHole: { value: new THREE.Vector4() }, uFacing: { value: new THREE.Vector3(0, 0, 1) } }, glow = { value: 1 }, clock = { value: 0 };
  const rings = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 9, 0));
  const wall = new THREE.Mesh(keep(new THREE.PlaneGeometry(90, 50)), keep(new THREE.ShaderMaterial({ vertexShader: wallVert, fragmentShader: wallFrag, uniforms: { ...holeOf, uGlow: glow } })));
  wall.position.set(0, 10, -5.5);
  root.add(wall);
  const size = low ? 384 : 768;
  const floor = new Reflector(keep(new THREE.PlaneGeometry(90, 45)), { textureWidth: size, textureHeight: size, clipBias: 0.002, multisample: 0, shader: pool });
  const seen = floor.getRenderTarget().texture;
  seen.generateMipmaps = true;
  seen.minFilter = THREE.LinearMipmapLinearFilter;
  Object.assign((floor.material as THREE.ShaderMaterial).uniforms, holeOf, { uRings: { value: rings }, uTime: clock, uGlow: glow });
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 17;
  root.add(floor);

  /* light: the room does most of it; one lamp gives the shadows */
  const lamp = new THREE.DirectionalLight("#fff6ea", 1.5);
  lamp.position.set(-4.5, 8, 7);
  lamp.target.position.set(0, 0.6, 0);
  if (!low) {
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(1024, 1024);
    lamp.shadow.radius = 5;
    lamp.shadow.bias = -0.0006;
    lamp.shadow.normalBias = 0.012;
    Object.assign(lamp.shadow.camera, { left: -5.4, right: 5.4, top: 4.6, bottom: -3.4, near: 1, far: 24 });
  }

  /* the ball's way */
  const seat = letters.map((l) => new THREE.Vector3(l.root.position.x + l.seat[0], l.root.position.y + l.seat[1] + BALL, l.root.position.z));
  const from = new THREE.Vector3(), now = new THREE.Vector3(), tmp = new THREE.Vector3();
  const age = letters.map(() => -1);
  let stop = 0, to = -1, flown = 0, lies = 0, last = 0, give = 0, hop = { up: 0, all: 1 }, wave = 0, risen = 0;
  const ripple = (x: number, z: number, force: number) => { rings[wave].set(x * EM, z * EM, 0, force); wave = (wave + 1) % rings.length; };
  const leap = (j: number) => {
    from.copy(now);
    const high = Math.max(now.y, seat[j].y) + 0.2 + 0.06 * Math.abs(now.x - seat[j].x);
    const a = Math.sqrt((2 * (high - now.y)) / GRAVITY), b = Math.sqrt((2 * (high - seat[j].y)) / GRAVITY);
    hop = { up: a, all: a + b };
    to = j;
    flown = lies = 0;
  };
  const land = (j: number) => {
    age[j] = 0;
    last = j;
    const p = letters[j].root.position;
    ripple(p.x, p.z + 0.1, 0.7);
  };

  const center = new THREE.Vector3(), facing = new THREE.Vector3();
  const update = ({ time, dt, here, out, hand }: Moment) => {
    clock.value = time;
    still = span(out, 0, 0.22);
    for (const r of rings) r.z += dt;
    // out of the liquid, one after the other
    let up = 0;
    letters.forEach((l, j) => {
      const s = here - 0.1 - j * 0.12, k = over(s / 1.05), y = l.root.position;
      const ground = tall && j < 3 ? step : 0;
      y.y = ground + (k - 1) * (l.high + 0.12) - (age[j] >= 0 ? spring(age[j], 24, 7) * 0.016 : 0);
      l.root.visible = s > 0;
      if (s > 0) up++;
      if (age[j] >= 0) age[j] += dt;
      l.play(age[j], time, dt);
    });
    if (up > risen) for (let j = risen; j < up; j++) ripple(letters[j].root.position.x, letters[j].root.position.z, 1);
    risen = up;

    // the ball falls in once they stand, and begins its tour
    if (here < 1.5) {
      to = -1;
      stop = 0;
      age.fill(-1);
      now.set(seat[0].x - 0.5, 4, seat[0].z);
    } else if (to < 0) {
      now.set(seat[0].x - 0.5, 2.6, seat[0].z);
      from.copy(now);
      hop = { up: 0, all: Math.sqrt((2 * (now.y - seat[0].y)) / GRAVITY) };
      to = 0;
      flown = lies = 0;
    }
    if (to >= 0) {
      flown += dt;
      if (flown < hop.all) {
        const k = flown / hop.all, high = from.y + 0.5 * GRAVITY * hop.up * hop.up, fall = flown - hop.up;
        now.set(mix(from.x, seat[to].x, k), high - 0.5 * GRAVITY * fall * fall, mix(from.z, seat[to].z, k));
      } else {
        if (!lies) land(to);
        lies += dt;
        now.copy(seat[to]);
        // two small bounces, then rest
        let b = lies, v = 0.62;
        for (let i = 0; i < 3; i++) { const all = (2 * v) / GRAVITY; if (b < all) { now.y += v * b - 0.5 * GRAVITY * b * b; break; } b -= all; v *= 0.42; }
        const wanted = hand >= 0 && out < 0.01 ? hand : -1;
        if (wanted >= 0 && wanted !== to) { if (lies > 0.12) leap(wanted); }
        else if (wanted < 0 && lies > STAY[to] && out < 0.01) { stop = (TOUR.indexOf(to) + 1) % TOUR.length; leap(TOUR[stop]); }
        else if (wanted >= 0 && lies > 2.6) { land(to); lies = 0.6; }
      }
    }
    // it gives a little when it lands
    give = lies > 0 ? Math.exp(-lies * 13) * Math.cos(lies * 34) * 0.24 : 0;
    for (const r of rings) if (r.z > 5) r.w = 0;

    // the word turns to face the visitor before they go through
    const aside = 1 - span(out, 0, 0.4);
    word.rotation.y = (tall ? -0.1 : -0.14) * aside;
    // turned, its near end looks larger: this brings it back to the middle of the picture
    word.position.x = (tall ? -0.13 : -0.29) * aside;
    word.updateMatrixWorld(true);
    const o = letters[5].root;
    center.set(0, 0.2755, 0).applyMatrix4(o.matrixWorld);
    facing.set(0, 0, 1).transformDirection(o.children[0].matrixWorld);
    holeOf.uFacing.value.copy(facing);
    holeOf.uHole.value.set(center.x, center.y, center.z, here > 1.2 ? opening * EM * 0.99 : 0);
  };

  const box = new THREE.Box3(), ray = new THREE.Ray(), back = new THREE.Matrix4(), hit = new THREE.Vector3();
  /** which letter a ray meets, or -1 */
  const pick = (r: THREE.Ray) => {
    ray.copy(r).applyMatrix4(back.copy(word.matrixWorld).invert());
    let best = -1, near = 1e9;
    letters.forEach((l, j) => {
      const p = l.root.position;
      box.min.set(p.x - l.half - 0.03, p.y, p.z - face);
      box.max.set(p.x + l.half + 0.03, p.y + l.high + (j === 4 ? 0.2 : 0), p.z + face);
      if (!ray.intersectBox(box, hit)) return;
      const d = hit.distanceToSquared(ray.origin);
      if (d < near) { near = d; best = j; }
    });
    return best;
  };

  return {
    root, dot, lamp, pick, update,
    /** the middle of the ring once the word faces the visitor */
    way: new THREE.Vector3(letters[5].root.position.x, 0.2755, letters[5].root.position.z).multiplyScalar(EM),
    /** the letter that has just been woken */
    turn: () => last,
    /** where the ball is, in the scene; how much it is pressed flat; and whether it is there yet */
    ball: (v: THREE.Vector3) => { v.copy(tmp.copy(now).setY(now.y - give * BALL)).applyMatrix4(word.matrixWorld); return give; },
    /** the visitor is in the ring: nothing of the stage is left in the way */
    open: () => { holeOf.uHole.value.w = 1e3; },
    dispose: () => { trash.forEach((d) => d.dispose()); floor.dispose(); env.dispose(); },
  };
}
export type Studio = ReturnType<typeof buildStudio>;
