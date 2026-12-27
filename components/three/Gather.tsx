"use client";

/**
 * The end of the flight: the lights of the Earth's cities rise from its surface and gather into the VandLabs mark.
 * Then thoughts run through it: a pulse goes down the V, and at its foot it goes on both ways.
 * The points know their place on the globe (where it is dark, towns are bright; elsewhere, land) and in the mark.
 */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { room } from "@/components/home/room";
import { damp, smooth, type PointerRef, type ProgressRef } from "./shared";
import { rng, sampleMark, toScene } from "@/lib/mark";

const move = /* glsl */ `
uniform mat4 uGlobe;
uniform float uK;
uniform float uTime;
uniform float uPx;
uniform vec4 uMark;  // x, y, size, turn
uniform float uTilt;
uniform vec3 uHand;  // the pointer, in the plane of the mark, and how strongly it is felt
uniform float uRing;
attribute vec3 aHome;
attribute vec3 aColor;
attribute vec4 aMeta; // when it leaves, size, place along the strokes (-1: on the orbit), its own number
varying vec3 vColor;
varying float vAlpha;
varying float vPulse;
varying float vSet;
vec3 place() {
  float k = clamp(uK * 1.5 - aMeta.x * 0.5, 0.0, 1.0);
  k = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
  vSet = k;
  float seed = aMeta.w;
  vec3 from = (uGlobe * vec4(aHome, 1.0)).xyz;
  vec3 up = normalize(mat3(uGlobe) * aHome);
  vec3 to = position;
  if (aMeta.z < 0.0) {
    float a = seed * 6.28318 + uTime * 0.16;
    to = vec3(cos(a) * uRing, -sin(a) * uRing * 0.43, sin(a) * uRing * 0.9);
  } else {
    to += vec3(sin(uTime * 0.7 + seed * 43.0), cos(uTime * 0.6 + seed * 31.0), sin(uTime * 0.5 + seed * 17.0)) * 0.012;
  }
  float c = cos(uMark.w), s = sin(uMark.w), ct = cos(uTilt), st = sin(uTilt);
  to = vec3(to.x * c + to.z * s, to.y, -to.x * s + to.z * c);
  to = vec3(to.x, to.y * ct - to.z * st, to.y * st + to.z * ct);
  to = to * uMark.z + vec3(uMark.xy, 0.0);
  // the hand parts the points as it passes
  vec2 off = to.xy - uHand.xy;
  float near = exp(-dot(off, off) * 5.0) * uHand.z;
  to += vec3(normalize(off + 1e-4) * near * 0.26, near * 0.7);
  // up from the ground, a turn through space, and in
  vec3 a1 = from + up * (0.5 + 1.3 * seed);
  vec3 b1 = to + vec3((fract(seed * 7.31) - 0.5) * 3.2, (fract(seed * 3.17) - 0.5) * 2.4, 1.0 + fract(seed * 5.77) * 2.2);
  float q = 1.0 - k;
  vec3 p = q * q * q * from + 3.0 * q * q * k * a1 + 3.0 * q * k * k * b1 + k * k * k * to;
  // thoughts: down the first stroke (0 to 1), then along both others (1 to 2)
  float run = mod(uTime * 0.62, 3.1);
  float d = aMeta.z - run;
  vPulse = aMeta.z < 0.0 ? 0.0 : exp(-d * d * (d > 0.0 ? 90.0 : 9.0)) * smoothstep(0.96, 1.0, k);
  return p;
}`;

const pointVert = /* glsl */ `${move}
void main() {
  vec4 mv = viewMatrix * vec4(place(), 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aMeta.y * uPx * (1.0 + vPulse * 1.5) / -mv.z;
  vColor = aColor;
  // on the ground they come on one after the other, like windows
  vAlpha = smoothstep(aMeta.x * 0.1, aMeta.x * 0.1 + 0.05, uK);
}`;

const pointFrag = /* glsl */ `
uniform vec3 uRed;
uniform vec3 uTown;
varying vec3 vColor;
varying float vAlpha;
varying float vPulse;
varying float vSet;
void main() {
  float a = smoothstep(0.5, 0.16, length(gl_PointCoord - 0.5)) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(mix(mix(uTown, vColor, smoothstep(0.1, 0.75, vSet)), uRed, min(1.0, vPulse * 1.2)), a);
  #include <colorspace_fragment>
}`;

const lineVert = /* glsl */ `${move}
void main() {
  gl_Position = projectionMatrix * viewMatrix * vec4(place(), 1.0);
  vColor = aColor;
  vAlpha = smoothstep(0.94, 1.0, vSet);
}`;

const lineFrag = /* glsl */ `
uniform vec3 uRed;
uniform float uLine;
varying vec3 vColor;
varying float vAlpha;
varying float vPulse;
varying float vSet;
void main() {
  gl_FragColor = vec4(mix(vColor, uRed, min(1.0, vPulse * 1.4)), vAlpha * (uLine + vPulse * 0.75));
  #include <colorspace_fragment>
}`;

const NIGHT = { mark: ["#ffffff", "#dfe5f2", "#a9b3c9", "#ffffff"], ring: "#9fb2dc", town: "#ffb46b", red: "#ff4036" };
const DAY = { mark: ["#0c1230", "#1a4fe0", "#12297d", "#0c1230"], ring: "#3f74f2", town: "#1a4fe0", red: "#e0141c" };

/** Where the lights are: the bright towns of the night picture, and a thin cover of the land. */
function towns(count: number, night: CanvasImageSource, sea: CanvasImageSource) {
  const w = 720, h = 360, c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(night, 0, 0, w, h);
  const lit = g.getImageData(0, 0, w, h).data;
  g.drawImage(sea, 0, 0, w, h);
  const wet = g.getImageData(0, 0, w, h).data;
  const sum = new Float32Array(w * h);
  let all = 0;
  for (let y = 0; y < h; y++) {
    const wide = Math.sin(((y + 0.5) / h) * Math.PI); // the map is stretched toward the poles
    for (let x = 0; x < w; x++) {
      const i = y * w + x, land = wet[i * 4] < 90 && y > 20 && y < h - 62 ? 1 : 0;
      sum[i] = all += wide * land * (0.05 + Math.pow(lit[i * 4] / 255, 1.2) * 2.4);
    }
  }
  const r = rng(29), out = new Float32Array(count * 3);
  for (let n = 0; n < count; n++) {
    const want = r() * all;
    let a = 0, b = sum.length - 1;
    while (a < b) { const m = (a + b) >> 1; if (sum[m] < want) a = m + 1; else b = m; }
    const u = ((a % w) + r()) / w, v = (Math.floor(a / w) + r()) / h, phi = v * Math.PI, th = u * Math.PI * 2;
    out.set([-Math.cos(th) * Math.sin(phi), Math.cos(phi), Math.sin(th) * Math.sin(phi)], n * 3);
  }
  return out;
}

/** The way of a thought: from the head of the V to its foot is 0 to 1, from there to both ends 1 to 2. */
function along(x: number, y: number) {
  const on = (ax: number, ay: number, bx: number, by: number) => {
    const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    return [t, Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t)];
  };
  const [a, da] = on(383, 340, 590, 700), [b, db] = on(600, 731, 792, 450), [c, dc] = on(600, 731, 918, 731);
  return da < db && da < dc ? a : db < dc ? 1 + b : 1 + c;
}

function build(count: number, radius: number, light: boolean, night: CanvasImageSource, sea: CanvasImageSource) {
  const r = rng(11), pal = light ? DAY : NIGHT, inMark = Math.round(count * 0.93), c = new THREE.Color();
  const mark = sampleMark(inMark, 7, 0.3), home = towns(count, night, sea);
  const to = new Float32Array(count * 3), col = new Float32Array(count * 3), meta = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const inside = i < inMark;
    if (inside) {
      const [x, y] = toScene(mark[i][0], mark[i][1], 1 / 118);
      // two faces and a thin body, so that it turns as an object
      const z = r() < 0.72 ? (r() < 0.5 ? -0.3 : 0.3) : (r() - 0.5) * 0.6;
      to.set([x, y, z], i * 3);
    }
    c.set(inside ? (r() < 0.035 ? pal.red : pal.mark[Math.floor(r() * 4)]) : pal.ring);
    col.set([c.r, c.g, c.b], i * 3);
    // the west leaves first
    const east = 0.5 - Math.atan2(home[i * 3 + 2], home[i * 3]) / (Math.PI * 2);
    meta.set([Math.min(1, east * 0.55 + r() * 0.45), (inside ? 0.62 + r() * r() * 1.35 : 0.8 + r() * 0.7) * (light ? 1.12 : 1), inside ? along(mark[i][0], mark[i][1]) : -1, r()], i * 4);
  }
  for (let i = 0; i < home.length; i++) home[i] *= radius * 1.004;
  const points = new THREE.BufferGeometry();
  const set = (g: THREE.BufferGeometry, name: string, a: Float32Array, n: number) => g.setAttribute(name, new THREE.BufferAttribute(a, n));
  set(points, "position", to, 3); set(points, "aHome", home, 3); set(points, "aColor", col, 3); set(points, "aMeta", meta, 4);

  // threads between neighbors
  const cells = new Map<string, number[]>(), pairs: number[] = [], near = 0.17;
  const key = (i: number, dx = 0, dy = 0) => `${Math.floor(to[i * 3] / near) + dx} ${Math.floor(to[i * 3 + 1] / near) + dy}`;
  for (let i = 0; i < inMark; i++) { const k = key(i); const v = cells.get(k); if (v) v.push(i); else cells.set(k, [i]); }
  const most = Math.round(count * 0.42);
  for (let i = 0; i < inMark && pairs.length < most * 2; i += 2) {
    let made = 0;
    for (let q = 0; q < 9 && made < 2; q++) for (const j of cells.get(key(i, (q % 3) - 1, Math.floor(q / 3) - 1)) ?? []) {
      const d = Math.hypot(to[i * 3] - to[j * 3], to[i * 3 + 1] - to[j * 3 + 1], to[i * 3 + 2] - to[j * 3 + 2]);
      if (j <= i || d > near || d < 0.07) continue;
      pairs.push(i, j);
      if (++made > 1) break;
    }
  }
  const lines = new THREE.BufferGeometry();
  for (const [name, src, n] of [["position", to, 3], ["aHome", home, 3], ["aColor", col, 3], ["aMeta", meta, 4]] as const) {
    const a = new Float32Array(pairs.length * n);
    pairs.forEach((i, k) => a.set(src.subarray(i * n, i * n + n), k * n));
    set(lines, name, a, n);
  }
  return { points, lines };
}

export function Gather({ think, globe, radius, pointer, low, light, night, sea }: {
  /** 0 the Earth, 1 the mark */
  think: ProgressRef;
  /** the turning globe the points start from */
  globe: RefObject<THREE.Object3D | null>;
  radius: number;
  pointer: PointerRef;
  low: boolean;
  light: boolean;
  night: THREE.Texture;
  sea: THREE.Texture;
}) {
  const built = useMemo(() => build(low ? 4200 : 9500, radius, light, night.image as CanvasImageSource, sea.image as CanvasImageSource), [low, radius, light, night, sea]);
  const [pointMat, lineMat] = useMemo(() => {
    const pal = light ? DAY : NIGHT;
    const uniforms = {
      uGlobe: { value: new THREE.Matrix4() }, uK: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 }, uMark: { value: new THREE.Vector4(0, 0, 1, 0) }, uTilt: { value: 0 }, uHand: { value: new THREE.Vector3(9, 9, 0) }, uRing: { value: 3.3 },
      uRed: { value: new THREE.Color(pal.red) }, uTown: { value: new THREE.Color(pal.town) }, uLine: { value: light ? 0.34 : 0.2 },
    };
    const common = { transparent: true, depthWrite: false, blending: light ? THREE.NormalBlending : THREE.AdditiveBlending, uniforms };
    return [new THREE.ShaderMaterial({ vertexShader: pointVert, fragmentShader: pointFrag, ...common }), new THREE.ShaderMaterial({ vertexShader: lineVert, fragmentShader: lineFrag, ...common })];
  }, [light]);
  useEffect(() => () => { built.points.dispose(); built.lines.dispose(); }, [built]);
  useEffect(() => () => { pointMat.dispose(); lineMat.dispose(); }, [pointMat, lineMat]);
  const group = useRef<THREE.Group>(null);
  const hand = useRef(0);
  const last = useRef({ x: 0, y: 0 });
  /** where the mark stands, for this size of the window */
  const spot = useRef({ width: 0, height: 0, x: 0, y: 0, size: 1 });
  useEffect(() => { document.fonts.ready.then(() => { spot.current.width = 0; }); }, []);

  useFrame((state, dt) => {
    const k = think.current ?? 0, u = pointMat.uniforms;
    if (group.current) group.current.visible = k > 0.002;
    if (k <= 0.002) return;
    const { width, height } = state.size, cam = state.camera as THREE.PerspectiveCamera;
    const high = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), wide = (high * width) / height;
    if (globe.current) u.uGlobe.value.copy(globe.current.matrixWorld);
    u.uK.value = k;
    u.uTime.value = state.clock.elapsedTime;
    u.uPx.value = state.gl.getPixelRatio() * height * 0.029;
    const px = pointer.current?.x ?? 0, py = pointer.current?.y ?? 0, m = u.uMark.value as THREE.Vector4;
    const at = spot.current, unit = high / height;
    if (at.width !== width || at.height !== height) Object.assign(at, { width, height }, room(width, height));
    m.set((at.x - width / 2) * unit, (height / 2 - at.y) * unit, (at.size * unit) / 5.6, damp(m.w, -0.3 + Math.sin(state.clock.elapsedTime * 0.24) * 0.24 + px * 0.42, 1.8, dt));
    u.uTilt.value = damp(u.uTilt.value, 0.06 - py * 0.22, 1.8, dt);
    // the hand is felt while it moves over the mark
    const moved = Math.hypot(px - last.current.x, py - last.current.y);
    last.current = { x: px, y: py };
    hand.current = damp(hand.current, moved > 0.0005 ? 1 : 0, moved > 0.0005 ? 9 : 1.1, dt);
    const h = u.uHand.value as THREE.Vector3;
    h.set(damp(h.x, (px * wide) / 2, 9, dt), damp(h.y, (py * high) / 2, 9, dt), hand.current * smooth(0.85, 1, k));
  });

  return (
    <group ref={group} visible={false}>
      <points geometry={built.points} material={pointMat} frustumCulled={false} renderOrder={4} />
      <lineSegments geometry={built.lines} material={lineMat} frustumCulled={false} renderOrder={3} />
    </group>
  );
}
