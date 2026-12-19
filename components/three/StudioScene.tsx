"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { SceneCanvas, StudioEnvironment, damp, smooth, type PointerRef } from "./shared";

/**
 * Studio hero: an origami paper plane flies out through a laptop screen and hangs in the air
 * above it, banking on a slow drift, its red crease lit and a fine trail of sparks behind it.
 *
 * Everything is built from primitives (no model files). The plane really passes through the
 * glass: a clipping plane that follows the screen hides whatever is still behind it, so the
 * paper appears to be pushed out of the display. The stage turns a little toward the pointer.
 */

const LID_TILT = -0.26; // lid leans back from vertical
const HINGE = new THREE.Vector3(0, 0.085, -1.1);
const EMERGE = 2.6; // seconds to come out of the screen
const HOVER = new THREE.Vector3(-0.05, 2.15, 0.45);
const TRAIL = 90;

/** A dart-fold paper plane, nose along +z, built as flat faces so every fold catches the light. */
function planeGeometry() {
  const N = [0, 0, 1.3]; // nose
  const T = [0, 0.04, -0.9]; // tail on the centre fold
  const K = [0, -0.55, -0.7]; // bottom of the keel
  const L = [-1.0, 0.18, -0.95]; // left wing tip
  const R = [1.0, 0.18, -0.95]; // right wing tip
  const Lm = [-0.38, 0.36, -0.2]; // left wing's raised inner fold
  const Rm = [0.38, 0.36, -0.2];
  const tris = [
    // left wing, folded once along its length
    N, Lm, T, Lm, L, T, N, L, Lm,
    // right wing
    N, T, Rm, Rm, T, R, N, Rm, R,
    // keel, both faces
    N, T, K, N, K, T,
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(tris.flat(), 3));
  g.computeVertexNormals();
  return g;
}

const SCREEN_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const SCREEN_FRAG = /* glsl */ `
uniform float uTime;
uniform float uGlow;
varying vec2 vUv;
void main(){
  vec2 p = vUv - 0.5;
  vec3 col = mix(vec3(0.012, 0.014, 0.024), vec3(0.03, 0.035, 0.06), smoothstep(0.7, -0.2, length(p * vec2(1.0, 1.5))));
  // faint layout grid, like a design file left open
  vec2 g = abs(fract(vUv * vec2(16.0, 10.0)) - 0.5);
  float grid = smoothstep(0.49, 0.5, max(g.x, g.y));
  col += grid * 0.018;
  // the opening the plane comes through
  float d = length((vUv - vec2(0.5, 0.42)) * vec2(1.6, 1.0));
  float glow = exp(-d * d * 22.0) * (0.18 + 0.6 * uGlow) + exp(-d * 6.0) * 0.04;
  col += vec3(0.96, 0.19, 0.19) * glow * (0.85 + 0.15 * sin(uTime * 2.3));
  // slow light passing over the glass
  float sweep = smoothstep(0.08, 0.0, abs(vUv.x + vUv.y * 0.4 - fract(uTime * 0.07) * 2.2 + 0.3));
  col += sweep * 0.025;
  gl_FragColor = vec4(col, 1.0);
}`;

function Laptop({ screenRef, screenMat }: { screenRef: React.RefObject<THREE.Mesh | null>; screenMat: THREE.ShaderMaterial }) {
  const shell = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#5c5e63", metalness: 0.85, roughness: 0.32, envMapIntensity: 1.1 }),
    [],
  );
  const black = useMemo(() => new THREE.MeshStandardMaterial({ color: "#060607", metalness: 0.2, roughness: 0.25 }), []);
  const keyMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#121214", metalness: 0.1, roughness: 0.6 }), []);
  const keys = useMemo(() => {
    const out: [number, number][] = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) out.push([-1.26 + c * 0.21, -0.92 + r * 0.19]);
    return out;
  }, []);
  return (
    <group>
      {/* base */}
      <RoundedBox args={[3.2, 0.085, 2.2]} radius={0.035} smoothness={3} position={[0, 0.0425, 0]} material={shell} />
      <mesh position={[0, 0.087, -0.5]} rotation-x={-Math.PI / 2} material={black}>
        <planeGeometry args={[2.85, 1.05]} />
      </mesh>
      {keys.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.096, z]} material={keyMat}>
          <boxGeometry args={[0.175, 0.016, 0.15]} />
        </mesh>
      ))}
      <mesh position={[0, 0.0862, 0.55]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.15, 0.72]} />
        <meshStandardMaterial color="#6a6c72" metalness={0.7} roughness={0.42} />
      </mesh>
      {/* lid, hinged at the back edge */}
      <group position={HINGE} rotation-x={LID_TILT}>
        <RoundedBox args={[3.2, 2.12, 0.05]} radius={0.025} smoothness={3} position={[0, 1.06, 0]} material={shell} />
        <mesh position={[0, 1.06, 0.0262]} material={black}>
          <planeGeometry args={[3.14, 2.06]} />
        </mesh>
        <mesh ref={screenRef} position={[0, 1.08, 0.0268]} material={screenMat}>
          <planeGeometry args={[2.94, 1.84]} />
        </mesh>
      </group>
    </group>
  );
}

function Pen() {
  return (
    <group position={[2.15, 0.035, -0.1]} rotation={[0, -0.25, Math.PI / 2]}>
      <mesh>
        <cylinderGeometry args={[0.032, 0.032, 1.05, 20]} />
        <meshStandardMaterial color="#08080a" metalness={0.6} roughness={0.18} />
      </mesh>
      <mesh position={[0, -0.6, 0]}>
        <coneGeometry args={[0.032, 0.16, 20]} />
        <meshStandardMaterial color="#c9ced6" metalness={1} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.034, 0.034, 0.05, 20]} />
        <meshStandardMaterial color="#c9ced6" metalness={1} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Stars({ count = 380 }: { count?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = (i * 2.399963) % (Math.PI * 2);
      const r = 9 + ((i * 7.31) % 6);
      p[i * 3] = Math.cos(a) * r;
      p[i * 3 + 1] = ((i * 0.618) % 1) * 12 - 2;
      p[i * 3 + 2] = -6 - ((i * 3.7) % 8);
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, [count]);
  const ref = useRef<THREE.Points>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * 0.004;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial color="#cfd6ff" size={0.035} sizeAttenuation transparent opacity={0.7} depthWrite={false} />
    </points>
  );
}

/** Ring buffer of sparks shed from the plane's tail; additive, so fading to black fades them out. */
function useTrail() {
  return useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(TRAIL * 3);
    const col = new Float32Array(TRAIL * 3);
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const life = new Float32Array(TRAIL);
    const vel = new Float32Array(TRAIL * 3);
    const tint = new Float32Array(TRAIL * 3);
    return { geo, pos, col, life, vel, tint, next: 0, acc: 0 };
  }, []);
}

const tmp = new THREE.Vector3();
const vel = new THREE.Vector3();
const look = new THREE.Object3D();
const red = new THREE.Color("#f63131");
const white = new THREE.Color("#ffffff");

/** Where the plane is at time t, in laptop space. Out of the screen, then a slow drift. */
function planePos(t: number, out: THREE.Vector3) {
  const start = new THREE.Vector3(0.05, 1.12, -1.75);
  const drift = (s: number, o: THREE.Vector3) =>
    o.set(
      HOVER.x + Math.sin(s * 0.42) * 0.42,
      HOVER.y + Math.sin(s * 0.71 + 1.0) * 0.16,
      HOVER.z + Math.sin(s * 0.31 + 2.0) * 0.28,
    );
  if (t >= EMERGE) return drift(t, out);
  const k = smooth(0, 1, t / EMERGE);
  // ease along a curve that leaves the glass head-on and lifts into the hover
  const end = drift(EMERGE, new THREE.Vector3());
  const mid = new THREE.Vector3(0.1, 1.25, -0.2);
  const a = start.clone().lerp(mid, k);
  const b = mid.clone().lerp(end, k);
  return out.copy(a.lerp(b, k));
}

function Stage({ pointer, reduced }: { pointer: PointerRef; reduced: boolean }) {
  const { gl } = useThree();
  useEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);

  const stage = useRef<THREE.Group>(null);
  const plane = useRef<THREE.Group>(null);
  const screen = useRef<THREE.Mesh>(null);
  const light = useRef<THREE.PointLight>(null);
  const clip = useMemo(() => new THREE.Plane(), []);
  const geometry = useMemo(() => planeGeometry(), []);
  const paper = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#f4f4f2",
        roughness: 0.62,
        metalness: 0,
        flatShading: true,
        side: THREE.DoubleSide,
        clippingPlanes: [clip],
      }),
    [clip],
  );
  const crease = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#ff3b3b", toneMapped: false, transparent: true, clippingPlanes: [clip] }),
    [clip],
  );
  const screenMat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: SCREEN_VERT, fragmentShader: SCREEN_FRAG, uniforms: { uTime: { value: 0 }, uGlow: { value: 1 } } }),
    [],
  );
  const trail = useTrail();
  // the floor fades out toward its edges, so it never draws a horizon line
  const floorFade = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.45, "#888");
    g.addColorStop(1, "#000");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  const clock = useRef(reduced ? 7 : 0);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    if (!reduced) clock.current += dt;
    const t = clock.current;
    const p = pointer.current ?? { x: 0, y: 0 };

    if (stage.current) {
      stage.current.rotation.y = damp(stage.current.rotation.y, -0.42 + p.x * 0.16, 3, dt);
      stage.current.rotation.x = damp(stage.current.rotation.x, -p.y * 0.05, 3, dt);
    }
    screenMat.uniforms.uTime.value = t;
    screenMat.uniforms.uGlow.value = 1 - smooth(EMERGE * 0.5, EMERGE * 1.6, t) * 0.6;

    // the glass is the clipping plane: anything still behind it stays hidden
    if (screen.current) {
      screen.current.updateWorldMatrix(true, false);
      const n = tmp.set(0, 0, 1).transformDirection(screen.current.matrixWorld);
      clip.setFromNormalAndCoplanarPoint(n, screen.current.getWorldPosition(new THREE.Vector3()));
    }

    const g = plane.current;
    if (!g) return;
    planePos(t, g.position);
    planePos(t + 0.06, vel).sub(g.position);
    // nose follows the flight path; once hovering it settles into a climbing, glancing pose
    const settle = smooth(EMERGE * 0.8, EMERGE * 1.5, t);
    const aim = tmp.copy(vel).normalize().lerp(new THREE.Vector3(-0.7, 0.55, -0.35).normalize(), settle * 0.8).normalize();
    look.position.copy(g.position);
    look.up.set(0, 1, 0);
    look.lookAt(g.position.clone().add(aim));
    look.rotateZ(-vel.x * 6 + settle * (0.55 + Math.sin(t * 0.9) * 0.14));
    g.quaternion.slerp(look.quaternion, reduced ? 1 : 1 - Math.exp(-dt * 6));
    g.scale.setScalar(1.32 + Math.sin(t * 1.3) * 0.015);
    if (light.current) light.current.intensity = 1.1 + Math.sin(t * 2.2) * 0.4;

    // sparks from the tail
    if (!reduced && t > 0.4) {
      trail.acc += dt * 38;
      while (trail.acc >= 1) {
        trail.acc -= 1;
        const i = trail.next;
        trail.next = (trail.next + 1) % TRAIL;
        const tail = new THREE.Vector3(0, 0, -0.8).applyMatrix4(g.matrix);
        trail.pos.set([tail.x + (Math.random() - 0.5) * 0.12, tail.y + (Math.random() - 0.5) * 0.12, tail.z], i * 3);
        trail.vel.set([(Math.random() - 0.5) * 0.12, -0.05 - Math.random() * 0.1, (Math.random() - 0.5) * 0.12], i * 3);
        const c = Math.random() < 0.6 ? red : white;
        trail.tint.set([c.r, c.g, c.b], i * 3);
        trail.life[i] = 1;
      }
    }
    for (let i = 0; i < TRAIL; i++) {
      const l = (trail.life[i] = Math.max(0, trail.life[i] - dt * 0.7));
      for (let a = 0; a < 3; a++) {
        trail.pos[i * 3 + a] += trail.vel[i * 3 + a] * dt;
        trail.col[i * 3 + a] = trail.tint[i * 3 + a] * l * l;
      }
    }
    trail.geo.attributes.position.needsUpdate = true;
    trail.geo.attributes.color.needsUpdate = true;
    void state;
  });

  return (
    <group ref={stage} position={[0.1, -1.5, 0]} rotation-y={-0.42}>
      <Laptop screenRef={screen} screenMat={screenMat} />
      <Pen />
      <group ref={plane} position={HOVER}>
        <mesh geometry={geometry} material={paper} />
        {/* the lit seam along the centre fold */}
        <mesh position={[0, 0.012, 0.2]} rotation-x={-0.02} material={crease}>
          <boxGeometry args={[0.018, 0.018, 2.0]} />
        </mesh>
        <pointLight ref={light} position={[0, -0.25, 0.2]} color="#f63131" intensity={1.2} distance={1.8} decay={2} />
      </group>
      <points geometry={trail.geo}>
        <pointsMaterial size={0.05} sizeAttenuation vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      {/* floor: dark and slightly glossy so the laptop and the seam's glow reflect softly */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, 0]}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color="#050506" metalness={0.55} roughness={0.38} transparent alphaMap={floorFade} depthWrite={false} />
      </mesh>
      <ContactShadows position={[0, 0.002, 0]} scale={9} blur={2.6} opacity={0.75} far={3} frames={reduced ? 1 : Infinity} />
    </group>
  );
}

export default function StudioScene({
  pointer,
  active,
  reduced,
  low,
}: {
  pointer: PointerRef;
  active: boolean;
  reduced: boolean;
  low: boolean;
}) {
  return (
    <SceneCanvas
      active={active}
      reduced={reduced}
      low={low}
      camera={{ position: [0, 2.6, 9.6], fov: 32 }}
      className="absolute inset-0"
      label="A folded white paper plane rising out of a laptop screen, a red seam glowing along its crease"
    >
      <StudioEnvironment />
      <ambientLight intensity={0.15} />
      <directionalLight position={[-4, 7, 2]} intensity={2.4} color="#ffffff" />
      <directionalLight position={[4, 2, -3]} intensity={0.6} color="#f63131" />
      <directionalLight position={[5, 1.5, 3]} intensity={0.9} color="#c9d2ff" />
      <Stars count={low ? 180 : 380} />
      <Stage pointer={pointer} reduced={reduced} />
    </SceneCanvas>
  );
}
