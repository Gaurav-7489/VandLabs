"use client";

/**
 * Hero: a scattered field of points that organises itself into the VandLabs mark, held inside a
 * faint spherical lattice with one orbit of moving data points. Assembly runs once (about 2.6s,
 * staggered); afterwards the structure breathes slowly and turns toward the pointer with inertia.
 * Reduced motion renders the assembled structure as a still frame.
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas, damp, type PointerRef } from "./shared";
import { rng, sampleMark, toScene } from "@/lib/mark";

const vert = /* glsl */ `
uniform float uT;
uniform float uTime;
uniform float uPx;
attribute vec3 aFrom;
attribute vec3 aColor;
attribute vec4 aMeta; // x: delay, y: size, z: kind (0 mark, 1 lattice, 2 orbit), w: phase
varying vec3 vColor;
varying float vAlpha;
float ease(float x){ x = clamp(x, 0.0, 1.0); return x < 0.5 ? 4.0*x*x*x : 1.0 - pow(-2.0*x + 2.0, 3.0) / 2.0; }
void main() {
  float k = ease((uT - aMeta.x) / 0.55);
  vec3 to = position;
  if (aMeta.z > 1.5) {
    // the orbit: points travel round a tilted ring
    float a = aMeta.w + uTime * 0.18;
    vec3 ring = vec3(cos(a) * 3.15, 0.0, sin(a) * 3.15);
    float tilt = 0.42;
    to = vec3(ring.x, ring.y * cos(tilt) - ring.z * sin(tilt), ring.y * sin(tilt) + ring.z * cos(tilt));
  }
  // a slow breathing drift once assembled
  vec3 drift = vec3(sin(uTime * 0.7 + aMeta.w * 6.0), cos(uTime * 0.55 + aMeta.w * 4.0), sin(uTime * 0.5 + aMeta.w * 3.0)) * 0.025;
  vec3 p = mix(aFrom, to + drift, k);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aMeta.y * uPx * (15.0 / -mv.z);
  vColor = aColor;
  float lattice = step(0.5, aMeta.z) * (1.0 - step(1.5, aMeta.z));
  vAlpha = mix(0.4, 1.0, k) * (1.0 - lattice * 0.45);
}`;

const frag = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.18, d) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a);
  #include <colorspace_fragment>
}`;

const NIGHT = { mark: ["#d9d9d9", "#8c8c8c", "#ffffff"], lattice: "#595959", orbit: "#bfbfbf" };
const DAY = { mark: ["#14161b", "#1d3f9e", "#0b1230"], lattice: "#6f92dc", orbit: "#1d3f9e" };
const SIGNAL = "#f63131";

function build(count: number, light: boolean) {
  const r = rng(11);
  const pal = light ? DAY : NIGHT;
  const nMark = Math.round(count * 0.62);
  const nLattice = Math.round(count * 0.26);
  const nOrbit = count - nMark - nLattice;
  const to = new Float32Array(count * 3);
  const from = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const meta = new Float32Array(count * 4);
  const c = new THREE.Color();
  const mark = sampleMark(nMark, 7, 0.38);

  for (let i = 0; i < count; i++) {
    let kind = 0;
    if (i < nMark) {
      const [x, y] = toScene(mark[i][0], mark[i][1], 1 / 118);
      to.set([x, y, (r() - 0.5) * 0.55], i * 3);
      c.set(r() < 0.03 ? SIGNAL : pal.mark[Math.floor(r() * pal.mark.length)]);
    } else if (i < nMark + nLattice) {
      kind = 1;
      // Fibonacci sphere: an even lattice around the mark
      const j = i - nMark;
      const y = 1 - (j / (nLattice - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = j * 2.399963;
      const R = 3.55;
      to.set([Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R], i * 3);
      c.set(pal.lattice);
    } else {
      kind = 2;
      c.set(r() < 0.12 ? SIGNAL : pal.orbit);
    }
    // scattered start: a wide, shallow cloud
    const a = r() * Math.PI * 2;
    const d = 2.5 + r() * 5.5;
    from.set([Math.cos(a) * d * 1.4, (r() - 0.5) * 6, Math.sin(a) * d - 2], i * 3);
    col.set([c.r, c.g, c.b], i * 3);
    const size = (light ? 1.5 : 1) * (kind === 0 ? 0.9 + r() * 1.1 : kind === 1 ? 0.7 : 1.3 + r() * 0.8);
    meta.set([kind === 0 ? 0.15 + r() * 0.35 : r() * 0.45, size, kind, kind === 2 ? ((i - nMark - nLattice) / nOrbit) * Math.PI * 2 : r()], i * 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(to, 3));
  g.setAttribute("aFrom", new THREE.BufferAttribute(from, 3));
  g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
  g.setAttribute("aMeta", new THREE.BufferAttribute(meta, 4));
  return g;
}

function Structure({ pointer, reduced, low, light }: { pointer: PointerRef; reduced: boolean; low: boolean; light: boolean }) {
  const group = useRef<THREE.Group>(null);
  const start = useRef<number | null>(null);
  const geometry = useMemo(() => build(low ? 2600 : 5200, light), [low, light]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        blending: light ? THREE.NormalBlending : THREE.AdditiveBlending,
        uniforms: { uT: { value: reduced ? 2 : 0 }, uTime: { value: 0 }, uPx: { value: 1 } },
      }),
    [light, reduced],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (start.current === null) start.current = t;
    const u = material.uniforms;
    u.uPx.value = state.gl.getPixelRatio() * (state.size.height / 540);
    if (reduced) {
      u.uT.value = 2;
      u.uTime.value = 0;
    } else {
      u.uT.value = Math.min(2, (t - start.current) / 2.6);
      u.uTime.value = t;
    }
    const g = group.current;
    if (!g) return;
    const px = pointer.current?.x ?? 0;
    const py = pointer.current?.y ?? 0;
    const idle = reduced ? 0 : Math.sin(t * 0.22) * 0.22;
    g.rotation.y = damp(g.rotation.y, -0.32 + idle + px * 0.35, 1.6, dt);
    g.rotation.x = damp(g.rotation.x, 0.08 - py * 0.18, 1.6, dt);
  });

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}

export default function HeroScene({
  pointer,
  active,
  reduced,
  low,
  light,
}: {
  pointer: PointerRef;
  active: boolean;
  reduced: boolean;
  low: boolean;
  light: boolean;
}) {
  return (
    <SceneCanvas
      active={active}
      reduced={reduced}
      low={low}
      className="absolute inset-0"
      camera={{ position: [0, 0, 10.5], fov: 38 }}
      label="Scattered points organising into the VandLabs mark inside a spherical lattice, with an orbit of moving points around it."
    >
      <Structure pointer={pointer} reduced={reduced} low={low} light={light} />
    </SceneCanvas>
  );
}
