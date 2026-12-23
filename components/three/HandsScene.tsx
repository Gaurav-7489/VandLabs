"use client";

/**
 * The closing scene: a handshake made of points of light. Two people arrive as two loose streams, one
 * from each side of the page, and take the shape of two hands as they meet. Where they hold, the light
 * gathers, and it passes from one to the other.
 *
 * Every point is taken from the studio's own handshake picture (public/images/handshake.webp): bright
 * skin gives many points, black gives none. Scroll and time only drive uniforms, never React state.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas, damp, type PointerRef, type ProgressRef } from "./shared";
import { rng } from "@/lib/mark";

const SRC = "/images/handshake.webp";
const WIDE = 8.4; // scene units across the picture

const vert = /* glsl */ `
uniform float uTime;
uniform float uMeet;    // 0 two streams, 1 the hands
uniform float uSize;
uniform float uLight;   // 1 on a light page
uniform vec2 uPointer;
attribute vec3 aFrom;
attribute vec4 aMeta;   // brightness, delay, seed, side
varying vec3 vColor;
varying float vAlpha;
void main() {
  float k = clamp((uMeet * 1.5 - aMeta.y * 0.5) / 1.0, 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  // on the way, each stream runs along its own slow wave
  vec3 from = aFrom;
  from.y += 0.35 * sin(aFrom.x * 0.9 + uTime * 0.5 + aMeta.w);
  from.x += mod(uTime * 0.12 * (0.4 + aMeta.z), 1.2) * -aMeta.w * (1.0 - k);
  vec3 p = mix(from, position, k);
  p.y += sin(k * 3.14159) * 0.35 * (aMeta.z - 0.5);
  p += vec3(sin(uTime * 0.9 + aMeta.z * 40.0), cos(uTime * 0.8 + aMeta.z * 31.0), 0.0) * 0.007;
  // points lean away from the cursor
  vec2 d = p.xy - uPointer;
  p.xy += normalize(d + 0.0001) * 0.16 * exp(-dot(d, d) * 5.0);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  // the light crosses from one wrist to the other and back
  float x = sin(uTime * 0.45) * 3.4;
  float wave = exp(-pow((position.x - x) * 1.1, 2.0)) * k;
  float hold = exp(-dot(position.xy, position.xy) * 0.75) * k;
  float lum = aMeta.x;
  vec3 deep = vec3(0.10, 0.25, 0.86);
  vec3 lit = mix(vec3(0.42, 0.62, 1.0), vec3(0.94, 0.97, 1.0), clamp(lum * 0.7 + wave * 0.6 + hold * 0.25, 0.0, 1.0));
  vColor = mix(deep, lit, clamp(lum * 1.15 + wave * 0.5, 0.0, 1.0));
  vColor = mix(vColor, mix(vec3(0.03, 0.09, 0.36), vec3(0.14, 0.33, 0.85), clamp(wave + lum * 0.4, 0.0, 1.0)), uLight);
  vAlpha = (0.30 + 0.70 * lum + 0.35 * wave) * mix(0.45, 1.0, k);
  gl_PointSize = uSize * (0.62 + lum * 0.75 + wave * 0.45) * (7.0 / -mv.z);
}`;

const frag = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.28, d) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a);
}`;

/** Points placed in proportion to the picture's brightness, with a depth read from the same light. */
function sample(img: HTMLImageElement, count: number) {
  const w = 420;
  const h = Math.round((w * img.naturalHeight) / img.naturalWidth);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h);
  const px = ctx.getImageData(0, 0, w, h).data;
  const r = rng(23);
  const pos = new Float32Array(count * 3);
  const from = new Float32Array(count * 3);
  const meta = new Float32Array(count * 4);
  let i = 0;
  for (let guard = 0; i < count && guard < count * 60; guard++) {
    const x = r() * w;
    const y = r() * h;
    const at = ((y | 0) * w + (x | 0)) * 4;
    const l = Math.min(1, (px[at] * 0.5 + px[at + 1] * 0.38 + px[at + 2] * 0.12) / 150);
    if (l < 0.045 || r() > Math.pow(l, 0.8)) continue;
    const u = x / w - 0.5;
    const v = 0.5 - y / h;
    const side = u + (r() - 0.5) * 0.05 < 0 ? -1 : 1;
    pos.set([u * WIDE, (v + 0.02) * WIDE * (h / w), (l - 0.4) * 0.7], i * 3);
    from.set([side * (3.2 + r() * 5.5), (r() - 0.5) * 2.6, (r() - 0.5) * 3], i * 3);
    // the wrists take shape first and the fingers close last
    meta.set([l, 1 - Math.min(1, Math.abs(u) * 2.3) * 0.75 - r() * 0.25, r(), side], i * 4);
    i++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos.slice(0, i * 3), 3));
  g.setAttribute("aFrom", new THREE.BufferAttribute(from.slice(0, i * 3), 3));
  g.setAttribute("aMeta", new THREE.BufferAttribute(meta.slice(0, i * 4), 4));
  return g;
}

function Hands({ progress, pointer, reduced, low, light }: { progress: ProgressRef; pointer: PointerRef; reduced: boolean; low: boolean; light: boolean }) {
  const [geometry, setGeometry] = useState<THREE.BufferGeometry | null>(null);
  const root = useRef<THREE.Group>(null);
  const meet = useRef(0);
  const started = useRef(false);

  useEffect(() => {
    let made: THREE.BufferGeometry | null = null;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      made = sample(img, low ? 11000 : 30000);
      setGeometry(made);
    };
    img.src = SRC;
    return () => {
      img.onload = null;
      made?.dispose();
    };
  }, [low]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        blending: light ? THREE.NormalBlending : THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uMeet: { value: 0 }, uSize: { value: 2 }, uLight: { value: light ? 1 : 0 }, uPointer: { value: new THREE.Vector2(9, 9) } },
      }),
    [light],
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, dt) => {
    const u = material.uniforms;
    // two hands are already there as the scene comes into view, reaching; they have closed before it is
    // half on screen, and stay together from there on
    const target = reduced ? 1 : 0.62 + 0.38 * Math.min(1, Math.max(0, ((progress.current ?? 0) - 0.04) / 0.2));
    if (!started.current) { started.current = true; meet.current = target; }
    meet.current = reduced ? 1 : damp(meet.current, target, 3.2, dt);
    u.uMeet.value = meet.current;
    u.uTime.value = reduced ? 3 : state.clock.elapsedTime;
    u.uSize.value = state.viewport.dpr * (low ? 2.5 : 2.15) * Math.min(1.25, Math.max(0.8, state.size.height / 620));
    const g = root.current;
    if (!g) return;
    // the pair always fits the width; on tall phones it grows past the edges, sleeves first
    const s = Math.max(0.62, Math.min(1.2, state.viewport.width / WIDE));
    g.scale.setScalar(s);
    const px = pointer.current?.x ?? 0;
    const py = pointer.current?.y ?? 0;
    g.rotation.y = damp(g.rotation.y, px * 0.14, 2, dt);
    g.rotation.x = damp(g.rotation.x, -py * 0.08, 2, dt);
    const r = state.gl.domElement.getBoundingClientRect();
    const cx = (((px + 1) / 2) * window.innerWidth - r.left) / r.width - 0.5;
    const cy = 0.5 - (((1 - py) / 2) * window.innerHeight - r.top) / r.height;
    if (px || py) u.uPointer.value.set((cx * state.viewport.width) / s, (cy * state.viewport.height) / s);
  });

  return <group ref={root}>{geometry ? <points geometry={geometry} material={material} frustumCulled={false} /> : null}</group>;
}

type Props = { progress: ProgressRef; pointer: PointerRef; active: boolean; reduced: boolean; low: boolean; light: boolean };

export default function HandsScene({ progress, pointer, active, reduced, low, light }: Props) {
  return (
    <SceneCanvas
      active={active}
      reduced={reduced}
      low={low}
      className="absolute inset-0"
      camera={{ position: [0, 0, 7], fov: 36 }}
      label="Two streams of light meeting as a handshake"
    >
      <Hands progress={progress} pointer={pointer} reduced={reduced} low={low} light={light} />
    </SceneCanvas>
  );
}
