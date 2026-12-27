"use client";

/**
 * Newark, Delaware, from real data: streets, rail, water, building footprints and the city limits.
 * public/map/newark.json is packed from Overture Maps / OpenStreetMap (ODbL; credited on screen).
 * Distances are metres from the city centre, stored as delta-encoded pairs of 2 m steps.
 *
 * The city marks its real boundary rather than a pin: the studio's street address is not published.
 */

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { MAP_DATA } from "@/lib/map";
import { CITY } from "./city";
import { damp, smooth } from "./shared";

export { MAP_DATA };
type Data = { roads: number[][][]; water: number[][]; creeks: number[][]; limits: number[]; buildings: number[][] };

const STEP = 2;
/** motorway, main road, collector, local street, rail, creek, city limits: drawn width in metres */
const WIDTH = [38, 26, 17, 10, 7, 14, 24];
const LABELS: { text: string; at: [number, number]; city?: boolean; wide?: boolean }[] = [
  { text: "Main Street", at: [395, -3] },
  { text: "University of Delaware", at: [-176, -620] },
  { text: "White Clay Creek", at: [1312, 963], wide: true },
  { text: "Newark Reservoir", at: [484, 1312], wide: true },
  { text: "Interstate 95", at: [900, -3900], wide: true },
  { text: "Newark city limits", at: [1062, 3322], city: true, wide: true },
];

function decode(d: number[], from = 0): [number, number][] {
  const out: [number, number][] = [];
  let x = 0;
  let y = 0;
  for (let i = from; i < d.length; i += 2) {
    x += d[i];
    y += d[i + 1];
    out.push([x * STEP, y * STEP]);
  }
  return out;
}

/** Every line as a flat ribbon with soft edges, so roads keep their real relative widths. */
function buildLines(data: Data) {
  const pos: number[] = [];
  const meta: number[] = []; // side, class, distance along, total length
  const index: number[] = [];
  const add = (raw: number[], cls: number) => {
    const p = decode(raw);
    if (p.length < 2) return;
    const along = [0];
    for (let i = 1; i < p.length; i++) along.push(along[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const total = along[along.length - 1];
    const half = WIDTH[cls] / 2;
    for (let i = 0; i < p.length; i++) {
      const a = p[Math.max(0, i - 1)];
      const b = p[Math.min(p.length - 1, i + 1)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = (-(b[1] - a[1]) / l) * half;
      const ny = ((b[0] - a[0]) / l) * half;
      const v = pos.length / 3;
      pos.push(p[i][0] + nx, p[i][1] + ny, cls === 6 ? 6 : cls === 5 ? 1 : 3, p[i][0] - nx, p[i][1] - ny, cls === 6 ? 6 : cls === 5 ? 1 : 3);
      meta.push(1, cls, along[i], total, -1, cls, along[i], total);
      if (i) index.push(v - 2, v - 1, v, v - 1, v + 1, v);
    }
  };
  data.creeks.forEach((l) => add(l, 5));
  [4, 3, 2, 1, 0].forEach((cls) => data.roads[cls].forEach((l) => add(l, cls)));
  add(data.limits, 6);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aMeta", new THREE.Float32BufferAttribute(meta, 4));
  g.setIndex(index);
  return g;
}

function buildWater(data: Data) {
  const pos: number[] = [];
  const index: number[] = [];
  for (const raw of data.water) {
    const ring = decode(raw).map(([x, y]) => new THREE.Vector2(x, y));
    ring.pop();
    const base = pos.length / 3;
    ring.forEach((v) => pos.push(v.x, v.y, 0));
    for (const f of THREE.ShapeUtils.triangulateShape(ring, [])) index.push(base + f[0], base + f[1], base + f[2]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  return g;
}

/** Footprints raised to their surveyed heights (exaggerated, or a low town would read as flat). */
function buildBuildings(data: Data) {
  const pos: number[] = [];
  const meta: number[] = []; // light on the face, distance of the building from the centre
  const index: number[] = [];
  for (const raw of data.buildings) {
    const h = raw[0] * 3.2;
    const ring = decode(raw, 1);
    const c = Math.hypot(ring[0][0], ring[0][1]);
    const roof = pos.length / 3;
    ring.forEach(([x, y]) => { pos.push(x, y, h); meta.push(1, c); });
    for (const f of THREE.ShapeUtils.triangulateShape(ring.map(([x, y]) => new THREE.Vector2(x, y)), [])) index.push(roof + f[0], roof + f[1], roof + f[2]);
    for (let i = 0; i < ring.length; i++) {
      const [x1, y1] = ring[i];
      const [x2, y2] = ring[(i + 1) % ring.length];
      const l = Math.hypot(x2 - x1, y2 - y1) || 1;
      const lit = 0.12 + 0.5 * Math.max(0, ((y2 - y1) / l) * 0.8 - ((x2 - x1) / l) * -0.6);
      const v = pos.length / 3;
      pos.push(x1, y1, 0, x2, y2, 0, x2, y2, h, x1, y1, h);
      meta.push(0, c, 0, c, lit, c, lit, c);
      index.push(v, v + 1, v + 2, v, v + 2, v + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aMeta", new THREE.Float32BufferAttribute(meta, 2));
  g.setIndex(index);
  return g;
}

const lineVert = /* glsl */ `
attribute vec4 aMeta;
varying vec4 vMeta;
varying float vR;
void main() { vMeta = aMeta; vR = length(position.xy); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

const lineFrag = /* glsl */ `
uniform float uGrow;
uniform float uTime;
uniform float uFade;
uniform float uLight;
varying vec4 vMeta;
varying float vR;
void main() {
  float cls = floor(vMeta.y + 0.5);
  float edge = 1.0 - smoothstep(0.35, 1.0, abs(vMeta.x));
  // the city draws itself outward from its centre
  float front = uGrow * 10500.0;
  float shown = smoothstep(front, front - 900.0, vR);
  float lead = exp(-pow((vR - front + 500.0) / 420.0, 2.0)) * step(uGrow, 0.995);
  vec3 col; float a;
  if (cls < 0.5) { col = vec3(0.80, 0.88, 1.0); a = 0.95; }
  else if (cls < 1.5) { col = vec3(0.50, 0.67, 1.0); a = 0.9; }
  else if (cls < 2.5) { col = vec3(0.27, 0.44, 0.92); a = 0.8; }
  else if (cls < 3.5) { col = vec3(0.20, 0.33, 0.72); a = 0.62; }
  else if (cls < 4.5) { col = vec3(0.30, 0.34, 0.48); a = 0.5; }
  else if (cls < 5.5) { col = vec3(0.07, 0.20, 0.62); a = 0.8; }
  else {
    col = vec3(0.96, 0.19, 0.17);
    // the boundary is traced once, all the way round, after the streets are down
    shown = smoothstep(0.0, 0.01, smoothstep(0.55, 1.0, uGrow) - vMeta.z / vMeta.w);
    lead = 0.0; a = 1.0;
  }
  if (uLight > 0.5) {
    if (cls < 0.5) col = vec3(0.09, 0.20, 0.58);
    else if (cls < 1.5) col = vec3(0.17, 0.36, 0.84);
    else if (cls < 2.5) col = vec3(0.42, 0.58, 0.93);
    else if (cls < 3.5) { col = vec3(0.55, 0.66, 0.88); a = 0.85; }
    else if (cls < 4.5) { col = vec3(0.52, 0.55, 0.64); a = 0.7; }
    else if (cls < 5.5) col = vec3(0.48, 0.71, 0.97);
    else col = vec3(0.80, 0.14, 0.12);
  }
  // traffic: light moving along the main roads
  if (cls < 2.5) {
    float lane = fract(vMeta.z / 1500.0 - uTime * (0.075 - 0.016 * cls) + vMeta.w * 0.013);
    float car = exp(-pow((lane - 0.5) * 17.0, 2.0)) * 0.95;
    col = uLight > 0.5 ? mix(col, vec3(0.03, 0.08, 0.30), car) : col + vec3(0.75, 0.86, 1.0) * car;
  }
  col += vec3(0.5, 0.7, 1.0) * lead * (1.0 - uLight);
  float far = 1.0 - smoothstep(4600.0, 8600.0, vR);
  gl_FragColor = vec4(col, a * edge * shown * far * uFade);
  if (gl_FragColor.a < 0.004) discard;
}`;

const flatVert = /* glsl */ `varying float vR; void main() { vR = length(position.xy); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const flatFrag = /* glsl */ `
uniform float uGrow; uniform float uFade; uniform float uLight; varying float vR;
void main() { gl_FragColor = vec4(mix(vec3(0.035, 0.11, 0.36), vec3(0.60, 0.78, 0.98), uLight), 0.85 * smoothstep(uGrow * 10500.0, uGrow * 10500.0 - 1500.0, vR) * (1.0 - smoothstep(4600.0, 8600.0, vR)) * uFade); }`;

const blockVert = /* glsl */ `
uniform float uGrow;
attribute vec2 aMeta;
varying float vLit;
varying float vC;
void main() {
  vLit = aMeta.x; vC = aMeta.y;
  float up = smoothstep(aMeta.y, aMeta.y + 1600.0, uGrow * 10500.0 - 700.0);
  vec3 p = position;
  p.z *= up * (2.0 - up) ;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const blockFrag = /* glsl */ `
uniform float uGrow; uniform float uFade; uniform float uLight; varying float vLit; varying float vC;
void main() {
  float shown = smoothstep(uGrow * 10500.0 - 500.0, uGrow * 10500.0 - 1500.0, vC);
  vec3 col = mix(vec3(0.016, 0.034, 0.100), vec3(0.120, 0.200, 0.430), vLit);
  col = mix(col, mix(vec3(0.66, 0.74, 0.90), vec3(0.985, 0.99, 1.0), vLit), uLight);
  gl_FragColor = vec4(col, 0.94 * shown * uFade * (1.0 - smoothstep(1800.0, 2350.0, vC)));
  if (gl_FragColor.a < 0.01) discard;
}`;

/**
 * near: 1 once the opening has reached the map (it then draws itself, on time, once), 0 while it leaves, and -1
 * while the opening covers it (then there is nothing to be seen and it starts afresh).
 * leave: 0 over the city, 1 gone: the camera has climbed away.
 */
export function NewarkMap({ near, leave, pointer, low, light }: { near: RefObject<number>; leave: RefObject<number>; pointer: RefObject<{ x: number; y: number }>; low: boolean; light: boolean }) {
  const [data, setData] = useState<Data | null>(null);
  const root = useRef<THREE.Group>(null);
  const turn = useRef<THREE.Group>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const grow = useRef(0);

  useEffect(() => {
    let live = true;
    fetch(MAP_DATA)
      .then((r) => (r.ok ? (r.json() as Promise<Data>) : null))
      .then((d) => live && setData(d))
      .catch(() => {});
    return () => { live = false; };
  }, []);

  const uniforms = useMemo(() => ({ uGrow: { value: 0 }, uTime: { value: 0 }, uFade: { value: 1 }, uLight: { value: 0 } }), []);
  const parts = useMemo(() => {
    if (!data) return null;
    const make = (vertexShader: string, fragmentShader: string, depth = false) =>
      new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: depth, side: THREE.DoubleSide });
    return {
      lines: buildLines(data),
      water: buildWater(data),
      blocks: low ? null : buildBuildings(data),
      line: make(lineVert, lineFrag),
      flat: make(flatVert, flatFrag),
      block: make(blockVert, blockFrag, true),
    };
  }, [data, low, uniforms]);
  useEffect(() => () => { if (parts) Object.values(parts).forEach((p) => p?.dispose()); }, [parts]);

  useFrame((state, dt) => {
    const g = root.current;
    if (!g || !turn.current) return;
    const out = leave.current ?? 0;
    g.visible = out < 0.995 && !!parts;
    if (!g.visible) { labels.current.forEach((l) => l && (l.style.opacity = "0")); return; }
    const step = Math.min(dt, 0.1);
    const arrived = (near.current ?? 0) > 0.5;
    grow.current = arrived ? Math.min(1, grow.current + step / 3.4) : (near.current ?? 0) < 0 ? 0 : Math.max(0, grow.current - step / 0.9);
    const e = 1 - Math.pow(1 - grow.current, 2);
     
    uniforms.uLight.value = light ? 1 : 0;
    uniforms.uGrow.value = e;
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uFade.value = 1 - smooth(0.7, 1, out);

    const wide = state.size.width / state.size.height > 1.25;
    const climb = out * out * (3 - 2 * out);
    const s = (wide ? 1.12 : 0.78) * Math.pow(0.075, climb) * (0.92 + 0.08 * e);
    g.scale.setScalar(s / 1000);
    g.position.set(wide ? 1.7 * (1 - climb) : 0.1, (wide ? 0.05 : 1.0) * (1 - climb) - 2.3 * climb, 0);
    g.rotation.x = damp(g.rotation.x, -0.98 + 0.42 * climb - (pointer.current?.y ?? 0) * 0.05, 3, dt);
    // a slow drift round the city while the visitor reads
    turn.current.rotation.z = -0.32 + state.clock.elapsedTime * 0.006 + (pointer.current?.x ?? 0) * 0.04;
    if (climb < 0.01) { turn.current.updateWorldMatrix(true, false); CITY.copy(turn.current.matrixWorld); }
    const show = smooth(0.62, 0.95, grow.current) * (1 - smooth(0.02, 0.2, out));
    labels.current.forEach((l) => l && (l.style.opacity = String(show)));
  });

  return (
    <group ref={root} rotation-x={-0.98} visible={false}>
      <group ref={turn}>
        {parts ? (
          <>
            <mesh geometry={parts.water} material={parts.flat} renderOrder={1} />
            <mesh geometry={parts.lines} material={parts.line} renderOrder={2} />
            {parts.blocks ? <mesh geometry={parts.blocks} material={parts.block} renderOrder={3} /> : null}
          </>
        ) : null}
        {/* mounted with the data, once the scene around them has finished loading */}
        {parts && LABELS.map((l, i) => (
          <Html key={l.text} position={[l.at[0], l.at[1], l.city ? 10 : 120]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
            <span
              ref={(el) => { labels.current[i] = el; }}
              className={`absolute bottom-0 left-0 items-center gap-2 whitespace-nowrap text-[13px] font-medium leading-none tracking-[-0.01em] ${light ? "text-[#0c1230] [text-shadow:0_0_8px_#eef2fa,0_0_3px_#eef2fa,0_0_2px_#eef2fa]" : "text-white [text-shadow:0_0_8px_#03060f,0_0_3px_#03060f]"} ${l.wide ? "hidden lg:flex" : "flex"}`}
              style={{ opacity: 0, transition: "opacity .25s" }}
            >
              <span className={`size-1.5 shrink-0 rounded-full ${l.city ? "bg-signal" : light ? "bg-[#0c1230]" : "bg-white"}`} />
              {l.text}
            </span>
          </Html>
        ))}
      </group>
    </group>
  );
}
