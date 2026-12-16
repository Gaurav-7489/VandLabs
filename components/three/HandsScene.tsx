"use client";

/**
 * Contact: two hands made of light reach toward each other as the visitor scrolls. When the
 * fingertips meet, the particles near the contact point brighten and a wave of light passes from
 * one hand to the other: the studio and the client working together.
 *
 * Geometry comes from lib/hands.ts (procedural, shared with the SVG fallback). Each hand is one
 * THREE.Points with a small custom shader. Scroll and time drive uniforms only, never React state.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas, damp, smooth, type PointerRef, type ProgressRef } from "./shared";
import { buildHand, mirror, HAND_POSE, type HandCloud } from "@/lib/hands";

const vert = /* glsl */ `
uniform float uTime;
uniform float uSize;
uniform float uPR;
uniform float uClose;   // 0..1, how close the fingertips are
uniform float uWave;    // world x of the travelling light
uniform float uWaveOn;  // 0..1
attribute float aFade;
attribute float aReach;
attribute float aSeed;
varying float vAlpha;
varying float vGlow;
void main() {
  vec3 p = position;
  // a slow breathing shimmer so the hands feel alive, strongest at the fingers
  p += normalize(p + 0.001) * sin(uTime * 1.3 + aSeed * 40.0) * 0.012 * (0.4 + aReach);
  vec4 world = modelMatrix * vec4(p, 1.0);
  // proximity: particles near the meeting point gather light as the hands close in
  float near = smoothstep(0.9, 0.0, abs(world.x)) * uClose;
  // the travelling wave
  float wave = exp(-pow((world.x - uWave) * 2.2, 2.0)) * uWaveOn;
  vGlow = clamp(near * 0.9 + wave, 0.0, 1.6);
  vAlpha = aFade * (0.55 + 0.45 * aReach) * (0.6 + 0.4 * fract(aSeed * 7.0));
  vec4 mv = viewMatrix * world;
  gl_PointSize = uSize * uPR * (1.0 + vGlow * 0.9) * (6.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;

const frag = /* glsl */ `
uniform vec3 uBlue;
uniform vec3 uCyan;
varying float vAlpha;
varying float vGlow;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.0, d);
  vec3 col = mix(uBlue, uCyan, clamp(vGlow, 0.0, 1.0));
  col = mix(col, vec3(1.0), clamp(vGlow - 0.6, 0.0, 1.0));
  gl_FragColor = vec4(col * soft * 1.3, soft * vAlpha * (0.9 + vGlow));
}`;

function makeGeometry(h: HandCloud) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(h.positions, 3));
  g.setAttribute("aFade", new THREE.BufferAttribute(h.fade, 1));
  g.setAttribute("aReach", new THREE.BufferAttribute(h.reach, 1));
  g.setAttribute("aSeed", new THREE.BufferAttribute(h.seed, 1));
  return g;
}

function Hands({ progress, pointer, reduced, low }: { progress: ProgressRef; pointer: PointerRef; reduced: boolean; low: boolean }) {
  const { left, right } = useMemo(() => {
    const l = buildHand(low ? 3600 : 9000, 3);
    return { left: makeGeometry(l), right: makeGeometry(mirror(l)) };
  }, [low]);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uSize: { value: low ? 5.2 : 4.4 },
          uPR: { value: 1 },
          uClose: { value: 0 },
          uWave: { value: -10 },
          uWaveOn: { value: 0 },
          uBlue: { value: new THREE.Color("#397bff") },
          uCyan: { value: new THREE.Color("#8bd7ff") },
        },
      }),
    [low],
  );

  const leftHand = useRef<THREE.Group>(null);
  const rightHand = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const p = useRef(0);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    p.current = reduced ? 1 : damp(p.current, progress.current ?? 0, 3, dt);
    // approach across the first half of the section, then hold the near-touch
    const approach = smooth(0.04, 0.4, p.current);
    const gap = THREE.MathUtils.lerp(2.6, 0.14, approach);
    const close = smooth(0.3, 0.46, p.current);

    if (leftHand.current) leftHand.current.position.x = -gap;
    if (rightHand.current) rightHand.current.position.x = gap;
    if (root.current) {
      // narrow screens: shrink the pair so the meeting point and both hands stay in frame
      root.current.scale.setScalar(Math.min(1, Math.max(0.38, state.size.width / state.size.height / 2.1)));
      root.current.rotation.y = damp(root.current.rotation.y, (pointer.current?.x ?? 0) * 0.18, 2, dt);
      root.current.rotation.x = damp(root.current.rotation.x, -(pointer.current?.y ?? 0) * 0.1, 2, dt);
    }

    const u = mat.uniforms;
    u.uTime.value = reduced ? 0 : t;
    u.uPR.value = state.viewport.dpr;
    u.uClose.value = close;
    // once connected, a wave crosses from the left wrist to the right one every few seconds
    const cycle = reduced ? 0.5 : (t * 0.22) % 1;
    u.uWave.value = THREE.MathUtils.lerp(-4.2, 4.2, cycle);
    u.uWaveOn.value = close;
  });

  const { scale, tilt, yaw, lift } = HAND_POSE;
  return (
    <group ref={root}>
      <group ref={leftHand}>
        <group rotation={[tilt, -yaw * -1, 0]} position-y={-lift * 0.4} scale={scale}>
          <points geometry={left} material={mat} frustumCulled={false} />
        </group>
      </group>
      <group ref={rightHand}>
        <group rotation={[tilt, -yaw, 0]} position-y={lift * 0.4} scale={scale}>
          <points geometry={right} material={mat} frustumCulled={false} />
        </group>
      </group>
    </group>
  );
}

type Props = { progress: ProgressRef; pointer: PointerRef; active: boolean; reduced: boolean; low: boolean };

export default function HandsScene({ progress, pointer, active, reduced, low }: Props) {
  return (
    <SceneCanvas
      active={active}
      reduced={reduced}
      low={low}
      className="absolute inset-0"
      camera={{ position: [0, 0, 6.4], fov: 38 }}
      label="Two hands formed from points of blue light reach toward each other; when their fingertips meet, light passes between them."
    >
      <Hands progress={progress} pointer={pointer} reduced={reduced} low={low} />
    </SceneCanvas>
  );
}
