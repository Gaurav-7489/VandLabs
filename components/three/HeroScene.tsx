"use client";

/**
 * Chapter 01–02: the intelligence core.
 *
 * Meaning: a central core (the organization's intelligence) surrounded by modules
 * (capabilities, systems, touchpoints) wired back to it. Scrolling separates the modules to
 * reveal the connections between them, then the camera travels into the core, through the
 * lattice of infrastructure that normally stays invisible.
 */

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { NOISE_GLSL, SceneCanvas, StudioEnvironment, damp, smooth, type PointerRef, type ProgressRef } from "./shared";

type Props = {
  progress: ProgressRef;
  pointer: PointerRef;
  active: boolean;
  reduced: boolean;
  low: boolean;
  /** Rendered inside a framed panel: keep the core centred. */
  framed?: boolean;
};

const coreVertex = /* glsl */ `
uniform float uTime;
uniform float uOpen;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vPos;
${NOISE_GLSL}
void main(){
  vec3 p = position;
  float n = snoise(p * 1.6 + vec3(0.0, uTime * 0.18, 0.0));
  p += normal * n * (0.06 + uOpen * 0.05);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vView = normalize(-mv.xyz);
  vPos = p;
  gl_Position = projectionMatrix * mv;
}`;

const coreFragment = /* glsl */ `
uniform float uTime;
uniform float uOpen;
uniform vec3 uBlue;
uniform vec3 uCyan;
varying vec3 vNormal;
varying vec3 vView;
varying vec3 vPos;
void main(){
  float f = 1.0 - abs(dot(normalize(vNormal), normalize(vView)));
  float fres = pow(f, 2.6);
  // horizontal scan bands: the core is "reading" the system
  float scan = smoothstep(0.92, 1.0, sin(vPos.y * 38.0 - uTime * 1.6) * 0.5 + 0.5);
  float sweep = smoothstep(0.08, 0.0, abs(fract(vPos.y * 0.22 - uTime * 0.07) - 0.5));
  // latitude / longitude survey lines
  float lon = smoothstep(0.985, 1.0, abs(sin(atan(vPos.z, vPos.x) * 9.0)));
  vec3 col = mix(uBlue, uCyan, fres) * (fres * 1.25 + scan * 0.22 + lon * 0.25 + sweep * 0.5);
  col += vec3(0.012, 0.016, 0.024);
  float alpha = clamp(fres * 1.1 + scan * 0.25 + lon * 0.2 + sweep * 0.35 + 0.08, 0.0, 1.0) * (1.0 - uOpen * 0.55);
  gl_FragColor = vec4(col, alpha);
}`;

function fibonacciSphere(n: number, radius: number) {
  const pts: THREE.Vector3[] = [];
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = phi * i;
    pts.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(radius));
  }
  return pts;
}

/** Deterministic pseudo-random so server/client and reloads look identical. */
function rand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function Core({ progress, reduced }: { progress: ProgressRef; reduced: boolean }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const wire = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);
  const heart = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpen: { value: 0 },
      uBlue: { value: new THREE.Color("#ff6a13") },
      uCyan: { value: new THREE.Color("#ffb48a") },
    }),
    [],
  );
  useFrame((_, dt) => {
    const p = progress.current ?? 0;
    if (!mat.current || !group.current || !wire.current) return;
    if (!reduced) mat.current.uniforms.uTime.value += dt;
    mat.current.uniforms.uOpen.value = smooth(0.35, 0.9, p);
    group.current.rotation.y += reduced ? 0 : dt * 0.06;
    wire.current.rotation.x -= reduced ? 0 : dt * 0.04;
    const s = 1 + smooth(0.4, 1, p) * 0.35;
    group.current.scale.setScalar(s);
    if (heart.current) heart.current.scale.setScalar(Math.max(0.0001, 1 - smooth(0.4, 0.75, p)));
  });
  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1.15, 24]} />
        <shaderMaterial
          ref={mat}
          vertexShader={coreVertex}
          fragmentShader={coreFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh ref={wire}>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshBasicMaterial color="#9fb4d6" wireframe transparent opacity={0.28} />
      </mesh>
      <mesh ref={heart}>
        <sphereGeometry args={[0.18, 32, 32]} />
        <meshBasicMaterial color="#fff1e6" toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Brushed-metal modules on a shell around the core, wired back to it. */
function Modules({ progress, pointer, low, reduced }: { progress: ProgressRef; pointer: PointerRef; low: boolean; reduced: boolean }) {
  const count = low ? 64 : 132;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const lines = useRef<THREE.LineSegments>(null);
  const group = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const data = useMemo(() => {
    const base = fibonacciSphere(count, 2.35);
    return base.map((v, i) => ({
      dir: v.clone().normalize(),
      radius: 2.1 + rand(i) * 0.55,
      spread: 0.6 + rand(i + 99) * 2.2,
      scale: new THREE.Vector3(0.22 + rand(i + 7) * 0.26, 0.12 + rand(i + 13) * 0.2, 0.035),
      spin: (rand(i + 31) - 0.5) * 0.6,
      wired: rand(i + 57) > 0.45,
    }));
  }, [count]);

  const linePositions = useMemo(() => new Float32Array(count * 6), [count]);

  useFrame((state, dt) => {
    if (!mesh.current || !group.current || !lines.current) return;
    const p = progress.current ?? 0;
    const t = state.clock.elapsedTime;
    const separate = smooth(0.02, 0.45, p);
    const attr = lines.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    data.forEach((d, i) => {
      const breathe = reduced ? 0 : Math.sin(t * 0.6 + i) * 0.03;
      const r = d.radius + separate * d.spread + breathe;
      const pos = d.dir.clone().multiplyScalar(r);
      dummy.position.copy(pos);
      dummy.lookAt(0, 0, 0);
      dummy.rotateZ(d.spin * (1 + separate * 2));
      dummy.scale.copy(d.scale);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
      const j = i * 6;
      if (d.wired) {
        const from = d.dir.clone().multiplyScalar(1.2);
        linePositions[j] = from.x;
        linePositions[j + 1] = from.y;
        linePositions[j + 2] = from.z;
        linePositions[j + 3] = pos.x;
        linePositions[j + 4] = pos.y;
        linePositions[j + 5] = pos.z;
      } else {
        linePositions.fill(0, j, j + 6);
      }
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    attr.needsUpdate = true;
    const lm = lines.current.material as THREE.LineBasicMaterial;
    lm.opacity = 0.08 + separate * 0.32 - smooth(0.6, 1, p) * 0.3;

    // pointer parallax + slow orbit
    const px = pointer.current?.x ?? 0;
    const py = pointer.current?.y ?? 0;
    const k = reduced ? 1e3 : 3;
    group.current.rotation.y = damp(group.current.rotation.y, px * 0.35 + (reduced ? 0.4 : t * 0.05), k, dt);
    group.current.rotation.x = damp(group.current.rotation.x, -py * 0.22 + 0.15, k, dt);
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshPhysicalMaterial color="#c4cad3" metalness={1} roughness={0.32} clearcoat={0.4} clearcoatRoughness={0.4} envMapIntensity={1.1} />
      </instancedMesh>
      <lineSegments ref={lines} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#ff6a13" transparent opacity={0.1} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
    </group>
  );
}

/** Interior lattice: the structure that only becomes visible from inside the core. */
function Lattice({ progress, low }: { progress: ProgressRef; low: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const n = low ? 9 : 13;
    const arr: number[] = [];
    for (let x = 0; x < n; x++)
      for (let y = 0; y < n; y++)
        for (let z = 0; z < n; z++) {
          const v = new THREE.Vector3(x, y, z).subScalar((n - 1) / 2).multiplyScalar(2.4 / (n - 1));
          if (v.length() < 1.15) arr.push(v.x, v.y, v.z);
        }
    return new Float32Array(arr);
  }, [low]);
  useFrame((_, dt) => {
    if (!ref.current) return;
    const p = progress.current ?? 0;
    const m = ref.current.material as THREE.PointsMaterial;
    m.opacity = smooth(0.3, 0.7, p) * 0.9;
    ref.current.rotation.y += dt * 0.03;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffb48a" size={0.022} sizeAttenuation transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function Particles({ low }: { low: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const n = low ? 450 : 1400;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 4 + rand(i + 0.5) * 10;
      const th = rand(i + 1.5) * Math.PI * 2;
      const ph = Math.acos(2 * rand(i + 2.5) - 1);
      arr[i * 3] = r * Math.sin(ph) * Math.cos(th);
      arr[i * 3 + 1] = r * Math.cos(ph) * 0.6;
      arr[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    return arr;
  }, [low]);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y -= dt * 0.012;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#9fb0c8" size={0.018} sizeAttenuation transparent opacity={0.55} depthWrite={false} />
    </points>
  );
}

function CameraRig({ progress, pointer, reduced, framed }: { progress: ProgressRef; pointer: PointerRef; reduced: boolean; framed: boolean }) {
  const { camera, size } = useThree();
  const target = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const p = progress.current ?? 0;
    const portrait = size.width < size.height;
    const start = framed ? (portrait ? 13 : 9.5) : portrait ? 16.5 : 9;
    const dive = smooth(0.38, 1, p);
    // travel from orbit into the core
    const z = THREE.MathUtils.lerp(start, 0.35, Math.pow(dive, 1.35));
    const px = (pointer.current?.x ?? 0) * (1 - dive) * 0.6;
    const py = (pointer.current?.y ?? 0) * (1 - dive) * 0.4;
    // on wide screens the core sits right of centre, then drifts to centre as we dive in
    const offsetX = portrait || framed ? 0 : THREE.MathUtils.lerp(-2.5, 0, smooth(0.15, 0.6, p));
    const offsetY = portrait && !framed ? -2.4 * (1 - dive) : 0;
    const k = reduced ? 1e3 : 4;
    camera.position.x = damp(camera.position.x, px + offsetX, k, dt || 1);
    camera.position.y = damp(camera.position.y, py + offsetY, k, dt || 1);
    camera.position.z = damp(camera.position.z, z, k * 1.25, dt || 1);
    target.set(offsetX, offsetY, 0);
    camera.lookAt(target);
  });
  return null;
}

export default function HeroScene({ progress, pointer, active, reduced, low, framed = false }: Props) {
  return (
    <SceneCanvas
      active={active}
      reduced={reduced}
      low={low}
      camera={{ position: [0, 0, 9], fov: 34 }}
      className="absolute inset-0"
      label="An illuminated intelligence core surrounded by metallic modules connected to it by lines of light"
    >
      <StudioEnvironment />
      <ambientLight intensity={0.15} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} color="#e9f0ff" />
      <pointLight position={[0, 0, 0]} intensity={6} distance={6} color="#ff6a13" />
      <CameraRig progress={progress} pointer={pointer} reduced={reduced} framed={framed} />
      <Core progress={progress} reduced={reduced} />
      <Modules progress={progress} pointer={pointer} low={low} reduced={reduced} />
      <Lattice progress={progress} low={low} />
      <Particles low={low} />
      {!low && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.55} luminanceSmoothing={0.2} intensity={0.55} radius={0.7} />
          <Vignette offset={0.25} darkness={0.75} />
        </EffectComposer>
      )}
    </SceneCanvas>
  );
}
