"use client";

/**
 * The Earth as dots, and what becomes of them. Each one is a piece of land, brighter where more lights burn at
 * night. They come up around the studio's city, ring by ring, rise under the hand, and pass on what a route brings.
 * At the end of the flight they leave the ground, the west first, and gather into the VandLabs mark. Then thoughts
 * run through it: a pulse goes down the V, and at its foot it goes on both ways.
 */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { room } from "@/components/home/room";
import type { Place } from "@/lib/content";
import { land, onGlobe } from "@/lib/earth";
import { rng, sampleMark, toScene } from "@/lib/mark";
import { damp, smooth, type PointerRef, type ProgressRef } from "./shared";

export const toVec3 = (lat: number, lon: number, r: number) => new THREE.Vector3(...onGlobe(lat, lon, r));

/** Where the name of a place stands on the screen (its middle and half its size, in pixels), and how well it is seen. */
export type Name = { box: THREE.Vector4; seen: number };

/** How often in a second a message leaves the studio, and a ring runs over the ground where the last one arrived. */
export const BEAT = 0.28;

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

const pointVert = (places: number) => /* glsl */ `${move}
uniform vec4 uAt[${places}]; // the places, seen from the middle of the globe, and 1 for the studio (the first)
uniform float uShow;
uniform float uWave;  // how far around the studio the land has come up, as an angle
uniform vec3 uRed;
uniform vec4 uTouch;  // where the pointer is on the ground, and how strongly it is felt
uniform vec4 uName[${places}]; // the names on the screen, and how well each is seen
uniform float uSeen[${places}];
uniform vec2 uView;
uniform vec3 uSun;
uniform float uDot;
attribute float aLand;
varying vec3 vFlat;
varying vec2 vEdge;
varying vec3 vGround;
float angle(vec3 a, vec3 b) { return acos(clamp(dot(a, b), -1.0, 1.0)); }
void main() {
  vec3 p = place(), up = normalize(mat3(uGlobe) * aHome), dir = normalize(aHome);
  float ground = 1.0 - smoothstep(0.0, 0.1, vSet), scale = length(uGlobe[0].xyz);
  // the ground rises under the hand
  float hand = angle(dir, uTouch.xyz) / 0.15;
  hand = exp(-hand * hand) * uTouch.w * ground;
  p += up * hand * 0.075 * scale;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float face = dot(up, normalize(cameraPosition - p));
  // the land comes up around the studio, and its edge is bright
  float way = uWave - angle(dir, uAt[0].xyz), born = smoothstep(0.0, 0.16, way);
  float edge = (way - 0.1) / 0.1;
  edge = exp(-edge * edge) * (1.0 - smoothstep(3.0, 3.3, uWave));
  // what a route brings runs on over the dots, as a ring
  vec2 ring = vec2(0.0);
  float beat = fract(uTime * ${BEAT.toFixed(3)});
  for (int i = 0; i < ${places}; i++) {
    float w = (angle(dir, uAt[i].xyz) - 0.03 - beat * 0.46) / 0.05;
    ring += exp(-w * w) * (1.0 - beat) * (1.0 - beat) * uShow * vec2(uAt[i].w, 1.0 - uAt[i].w);
  }
  float light = 0.36 + 0.64 * max(dot(up, uSun), 0.0), still = 0.93 + 0.07 * sin(uTime * 1.4 + aMeta.w * 44.0);
  float bright = min(1.0, (0.26 + 0.74 * aLand) * light * 1.2 * still + edge * 0.7 + hand * 0.55 + ring.x);
  vGround = mix(vec3(0.115, 0.175, 0.42), vec3(0.93, 0.96, 1.0), bright) * (0.62 + 0.38 * light);
  vGround = mix(vGround, uRed * 1.1, min(1.0, ring.y * 1.3));
  // a dot lies on the ground, so toward the edge of the globe it is seen flat; the other side shines through a little
  vFlat = vec3(normalize((viewMatrix * vec4(up, 0.0)).xy + 1e-5), mix(1.0, max(abs(face), 0.14), ground));
  float own = uDot * scale * (0.86 + 0.42 * aLand + 0.3 * hand + 0.35 * (ring.x + ring.y)) * (0.4 + 0.6 * born);
  gl_PointSize = mix(aMeta.y, own, ground) * uPx * (1.0 + vPulse * 1.5) / -mv.z + 1.0;
  vEdge = vec2(2.4 / gl_PointSize, ground);
  vAlpha = mix(1.0, born * mix(0.1, 1.0, smoothstep(-0.02, 0.1, face)), ground);
  // under a name the land goes dim
  vec2 at = (gl_Position.xy / gl_Position.w * vec2(0.5, -0.5) + 0.5) * uView;
  for (int i = 0; i < ${places}; i++) {
    float far = length(max(abs(at - uName[i].xy) - uName[i].zw, 0.0));
    vAlpha *= 1.0 - 0.86 * uSeen[i] * ground * (1.0 - smoothstep(2.0, 20.0, far));
  }
  vColor = aColor;
}`;

const pointFrag = /* glsl */ `
uniform vec3 uRed;
varying vec3 vColor;
varying float vAlpha;
varying float vPulse;
varying float vSet;
varying vec3 vFlat;
varying vec2 vEdge;
varying vec3 vGround;
void main() {
  vec2 q = vec2(gl_PointCoord.x - 0.5, 0.5 - gl_PointCoord.y) * 2.0;
  float r = length(vec2(dot(q, vFlat.xy) / vFlat.z, q.x * vFlat.y - q.y * vFlat.x));
  // a clean dot on the ground, a point of light in the air
  float a = mix(smoothstep(1.0, 0.32, r), smoothstep(1.0, max(0.0, 1.0 - vEdge.x / vFlat.z), r), vEdge.y) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(mix(mix(vGround, vColor, smoothstep(0.05, 0.7, vSet)), uRed, min(1.0, vPulse * 1.2)), a);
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
varying vec3 vColor;
varying float vAlpha;
varying float vPulse;
void main() {
  gl_FragColor = vec4(mix(vColor, uRed, min(1.0, vPulse * 1.4)), vAlpha * (0.2 + vPulse * 0.75));
  #include <colorspace_fragment>
}`;

const MARK = ["#ffffff", "#dfe5f2", "#a9b3c9", "#ffffff"], RING = "#9fb2dc", RED = "#ff4036";

/** The way of a thought: from the head of the V to its foot is 0 to 1, from there to both ends 1 to 2. */
function along(x: number, y: number) {
  const on = (ax: number, ay: number, bx: number, by: number) => {
    const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
    return [t, Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t)];
  };
  const [a, da] = on(383, 340, 590, 700), [b, db] = on(600, 731, 792, 450), [c, dc] = on(600, 731, 918, 731);
  return da < db && da < dc ? a : db < dc ? 1 + b : 1 + c;
}

function build(low: boolean, radius: number) {
  const r = rng(11), { dots: ground, rows } = land(low), have = ground.length / 4, count = Math.max(have, low ? 4200 : 9500);
  // the mark needs a few more than there are: the brightest towns are given a second one
  const towns = Array.from({ length: have }, (_, i) => i).sort((a, b) => ground[b * 4 + 3] - ground[a * 4 + 3]);
  const inMark = Math.round(count * 0.93), mark = sampleMark(inMark, 7, 0.3), c = new THREE.Color();
  const home = new Float32Array(count * 3), shine = new Float32Array(count);
  const to = new Float32Array(count * 3), col = new Float32Array(count * 3), meta = new Float32Array(count * 4);
  // whoever is next to each other on the ground goes to different places
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  for (let n = 0; n < count; n++) {
    const i = order[n], dot = i < have ? i : towns[i - have], inside = n < inMark;
    const x = ground[dot * 4], y = ground[dot * 4 + 1], z = ground[dot * 4 + 2];
    home.set([x * radius * 1.003, y * radius * 1.003, z * radius * 1.003], n * 3);
    shine[n] = ground[dot * 4 + 3];
    if (inside) {
      const [mx, my] = toScene(mark[n][0], mark[n][1], 1 / 118);
      // two faces and a thin body, so that it turns as an object
      to.set([mx, my, r() < 0.72 ? (r() < 0.5 ? -0.3 : 0.3) : (r() - 0.5) * 0.6], n * 3);
    }
    c.set(inside ? (r() < 0.035 ? RED : MARK[Math.floor(r() * 4)]) : RING);
    col.set([c.r, c.g, c.b], n * 3);
    // the west leaves first
    const east = 0.5 - Math.atan2(z, x) / (Math.PI * 2);
    meta.set([Math.min(1, east * 0.55 + r() * 0.45), inside ? 0.62 + r() * r() * 1.35 : 0.8 + r() * 0.7, inside ? along(mark[n][0], mark[n][1]) : -1, r()], n * 4);
  }
  const points = new THREE.BufferGeometry();
  const set = (g: THREE.BufferGeometry, name: string, a: Float32Array, n: number) => g.setAttribute(name, new THREE.BufferAttribute(a, n));
  set(points, "position", to, 3); set(points, "aHome", home, 3); set(points, "aColor", col, 3); set(points, "aMeta", meta, 4); set(points, "aLand", shine, 1);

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
  return { points, lines, rows };
}

export function Dots({ think, wave, show, globe, places, sun, radius, pointer, touch, names, low }: {
  /** 0 the Earth, 1 the mark */
  think: ProgressRef;
  /** how much of the land has come up around the studio, 0 to 1 */
  wave: ProgressRef;
  /** the places and the routes between them are there: 0 to 1 */
  show: ProgressRef;
  /** the turning globe the dots lie on */
  globe: RefObject<THREE.Object3D | null>;
  places: Place[];
  sun: THREE.Vector3;
  radius: number;
  pointer: PointerRef;
  /** where the pointer is on the ground, and how strongly it is felt */
  touch: RefObject<{ at: THREE.Vector3; felt: number }>;
  names: RefObject<Name[]>;
  low: boolean;
}) {
  const built = useMemo(() => build(low, radius), [low, radius]);
  const [pointMat, lineMat] = useMemo(() => {
    const at = [...places].sort((a, b) => Number(!!b.hq) - Number(!!a.hq)).map((p, i) => new THREE.Vector4(...onGlobe(p.lat, p.lon), i ? 0 : 1));
    const uniforms = {
      uGlobe: { value: new THREE.Matrix4() }, uK: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 }, uMark: { value: new THREE.Vector4(0, 0, 1, 0) }, uTilt: { value: 0 }, uHand: { value: new THREE.Vector3(9, 9, 0) }, uRing: { value: 3.3 },
      uRed: { value: new THREE.Color(RED) }, uAt: { value: at }, uShow: { value: 0 }, uWave: { value: 0 }, uTouch: { value: new THREE.Vector4(0, 0, 1, 0) }, uName: { value: at.map(() => new THREE.Vector4()) }, uSeen: { value: at.map(() => 0) }, uView: { value: new THREE.Vector2(1, 1) }, uSun: { value: sun }, uDot: { value: 1 },
    };
    const common = { transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms };
    return [new THREE.ShaderMaterial({ vertexShader: pointVert(at.length), fragmentShader: pointFrag, ...common }), new THREE.ShaderMaterial({ vertexShader: lineVert, fragmentShader: lineFrag, ...common })];
  }, [places, sun]);
  useEffect(() => () => { built.points.dispose(); built.lines.dispose(); }, [built]);
  useEffect(() => () => { pointMat.dispose(); lineMat.dispose(); }, [pointMat, lineMat]);
  const threads = useRef<THREE.LineSegments>(null);
  const hand = useRef(0);
  const last = useRef({ x: 0, y: 0 });
  /** where the mark stands, for this size of the window */
  const spot = useRef({ width: 0, height: 0, x: 0, y: 0, size: 1 });
  useEffect(() => { document.fonts.ready.then(() => { spot.current.width = 0; }); }, []);

  useFrame((state, dt) => {
    const k = think.current ?? 0, u = pointMat.uniforms;
    const { width, height } = state.size, cam = state.camera as THREE.PerspectiveCamera, half = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    if (globe.current) u.uGlobe.value.copy(globe.current.matrixWorld);
    u.uK.value = k;
    u.uWave.value = (wave.current ?? 0) * 3.4;
    u.uShow.value = show.current ?? 0;
    names.current.forEach((n, i) => { u.uName.value[i].copy(n.box); u.uSeen.value[i] = n.seen; });
    u.uView.value.set(width, height);
    u.uTouch.value.set(touch.current.at.x, touch.current.at.y, touch.current.at.z, touch.current.felt);
    u.uTime.value = state.clock.elapsedTime;
    u.uPx.value = state.gl.getPixelRatio() * height * 0.029;
    // on the ground a dot takes up two thirds of the way to the next one
    u.uDot.value = (0.66 * Math.PI * radius) / built.rows / (2 * half) / 0.029;
    if (threads.current) threads.current.visible = k > 0.6;
    if (k <= 0.002) return;
    const high = 2 * cam.position.z * half, wide = (high * width) / height;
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
    <>
      <points geometry={built.points} material={pointMat} frustumCulled={false} renderOrder={-6} />
      <lineSegments ref={threads} geometry={built.lines} material={lineMat} visible={false} frustumCulled={false} renderOrder={-6} />
    </>
  );
}
