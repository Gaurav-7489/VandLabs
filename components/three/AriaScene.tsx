"use client";

/**
 * Aria, the face of Sales Buddy, as a solid thing. The proportions are those of the drawing in the
 * product (a head of 88 by 80, a white face, yellow ears and an antenna); 40 of its units are one here.
 * What she does comes in through refs, so React never renders while she talks.
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { clamp } from "@/lib/scene";
import { SceneCanvas, damp } from "./shared";

/** 0 to 1 each; look: where she turns, -1 to 1 */
export type Mood = { talk: number; listen: number; glad: number; ring: number; x: number; y: number };

const BLUE = "#4c5bf0", YELLOW = "#ffc93c", DARK = "#17163a", PINK = "#ff8fbd";

/** a rounded rectangle, w by h */
function plate(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** Her face: a plate with a soft rim, bent around the head it sits on. */
function facePlate() {
  const N = 120, K = 22, rim = plate(1.7, 1.35, 0.54).getSpacedPoints(N).slice(0, N);
  const at = [0, 0, 0.22], tri: number[] = [];
  for (let k = 1; k <= K; k++) {
    const s = 1 - (1 - k / K) ** 2.4; // closer together towards the rim
    for (const p of rim) {
      const x = p.x * s, y = p.y * s;
      at.push(x, y, 0.22 * (1 - s ** 9) ** 0.46 - x * x * 0.13 - y * y * 0.1);
    }
  }
  for (let i = 0; i < N; i++) {
    const n = (i + 1) % N;
    tri.push(0, 1 + i, 1 + n);
    for (let k = 1; k < K; k++) {
      const a = 1 + (k - 1) * N, b = a + N;
      tri.push(a + i, b + i, b + n, a + i, b + n, a + n);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setIndex(tri);
  g.computeVertexNormals();
  return g;
}

/** A band of COLS columns whose two edges are written anew on every frame: her mouth, and her tongue. */
const COLS = 32;
function band() {
  const g = new THREE.BufferGeometry(), tri: number[] = [];
  g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(COLS * 6), 3));
  for (let i = 0; i < COLS - 1; i++) tri.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  g.setIndex(tri);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);
  return g;
}
function shape(g: THREE.BufferGeometry, wide: number, edge: (u: number) => [number, number]) {
  const p = g.attributes.position;
  for (let i = 0; i < COLS; i++) {
    const u = Math.sin((i / (COLS - 1) - 0.5) * Math.PI), [top, low] = edge(u);
    p.setXY(i * 2, u * wide, top);
    p.setXY(i * 2 + 1, u * wide, low);
  }
  p.needsUpdate = true;
}

function Figure({ mood, day, ready }: { mood: React.RefObject<Mood>; day: boolean; ready: () => void }) {
  const head = useRef<THREE.Group>(null);
  const rod = useRef<THREE.Group>(null);
  const eyes = useRef<(THREE.Group | null)[]>([]);
  const face = useRef<THREE.Group>(null);
  const ears = useRef<(THREE.MeshPhysicalMaterial | null)[]>([]);
  const bulb = useRef<THREE.MeshPhysicalMaterial>(null);
  const s = useRef({ x: 0, y: 0, lag: 0, lagV: 0, open: 0, listen: 0, glad: 0, ring: 0, blink: 2.2, was: 0 });
  const visor = useMemo(() => facePlate(), []);
  const mouth = useMemo(() => band(), []);
  const tongue = useMemo(() => band(), []);

  const frames = useRef(0);
  useFrame(({ clock }, raw) => {
    if (++frames.current === 3) ready();
    const dt = Math.min(raw, 0.05), t = clock.elapsedTime, m = mood.current, v = s.current;
    v.x = damp(v.x, m.x, 4.2, dt);
    v.y = damp(v.y, m.y, 4.2, dt);
    v.listen = damp(v.listen, m.listen, 7, dt);
    v.glad = damp(v.glad, m.glad, 5, dt);
    v.ring = damp(v.ring, m.ring, 14, dt);
    const nod = Math.sin(t * 5.2) * 0.03 * m.talk;
    head.current!.rotation.set(-v.y * 0.3 + nod - v.glad * 0.08, v.x * 0.55, Math.sin(t * 0.8) * 0.025 + v.listen * 0.09 + Math.sin(t * 46) * 0.035 * v.ring + Math.sin(t * 7) * 0.06 * v.glad);
    head.current!.position.y = Math.sin(t * 1.25) * 0.05 + Math.abs(Math.sin(t * 7)) * 0.1 * v.glad;
    // the antenna is on a spring: it comes after the head
    const turn = head.current!.rotation.y + head.current!.rotation.z * 2;
    v.lagV += ((v.was - turn) * 26 - v.lag * 120 - v.lagV * 7) * dt;
    v.lag += v.lagV * dt + (v.was - turn) * 0.35;
    v.was = turn;
    rod.current!.rotation.z = THREE.MathUtils.clamp(v.lag, -0.5, 0.5) + Math.sin(t * 2.6) * 0.05;
    // she looks a little further than she turns
    face.current!.position.x = v.x * 0.07;
    face.current!.position.y = v.y * 0.05;
    v.blink -= dt;
    if (v.blink < -0.16) v.blink = 2 + Math.random() * 3.4;
    const lid = v.blink < 0 ? Math.abs(v.blink + 0.08) / 0.08 : 1;
    eyes.current.forEach((e) => e!.scale.set(1, Math.max(0.07, lid) * (1 - v.glad * 0.25), 1));
    // speech: a few uneven rhythms on top of each other
    const syllable = m.talk * (0.55 + 0.45 * Math.sin(t * 21) * Math.sin(t * 7.3 + 1) + 0.35 * Math.sin(t * 33));
    v.open = damp(v.open, clamp(syllable), 26, dt);
    const gape = Math.max(v.open, v.glad * 0.62), wide = 0.265 + v.glad * 0.07 - v.open * (1 - v.glad) * 0.06;
    const curve = 0.1 + v.glad * 0.06 - v.open * 0.045;
    const lips = (u: number): [number, number] => {
      const mid = curve * (u * u - 0.4), full = Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 5));
      return [mid + (0.052 - v.glad * 0.02) * full, mid - (0.052 + gape * 0.2) * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** (5 - gape * 2.6)))];
    };
    shape(mouth, wide, lips);
    shape(tongue, wide * 0.56, (u) => {
      const [top, low] = lips(u * 0.56), foot = low + 0.02;
      return [foot + Math.max(0, Math.min(gape * 0.13, top - low - 0.05)) * Math.sqrt(1 - u * u), foot];
    });
    ears.current.forEach((e) => { e!.emissiveIntensity = v.listen * (0.75 + Math.sin(t * 9) * 0.25); });
    bulb.current!.emissiveIntensity = 0.12 + v.ring * 0.9 + m.talk * 0.25;
  });

  const shell = { clearcoat: 1, clearcoatRoughness: 0.16, roughness: 0.36, metalness: 0 };
  return (
    <group ref={head}>
      <RoundedBox args={[2.2, 2, 1.86]} radius={0.72} smoothness={10}>
        <meshPhysicalMaterial color={BLUE} {...shell} />
      </RoundedBox>
      <mesh geometry={visor} position={[0, 0.025, 0.8]}>
        <meshPhysicalMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={day ? 0.14 : 0.03} envMapIntensity={day ? 0.7 : 1} {...shell} roughness={0.28} />
      </mesh>
      <group ref={face}>
        <group position={[0, 0.01, 1.005]}>
          {[-0.35, 0.35].map((x, i) => (
            <group key={x} ref={(e) => { eyes.current[i] = e; }} position={[x, 0.15, -0.02]}>
              <mesh scale={[0.15, 0.2, 0.07]}>
                <sphereGeometry args={[1, 28, 20]} />
                <meshPhysicalMaterial color={DARK} clearcoat={1} clearcoatRoughness={0.05} roughness={0.2} />
              </mesh>
              <mesh position={[0.05, 0.08, 0.06]} scale={[0.038, 0.045, 0.02]}>
                <sphereGeometry args={[1, 12, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
          {[-0.58, 0.58].map((x) => (
            <mesh key={x} position={[x, -0.19, 0]} rotation-y={x * 0.3}>
              <circleGeometry args={[0.12, 28]} />
              <meshStandardMaterial color={PINK} roughness={0.7} transparent opacity={0.85} />
            </mesh>
          ))}
          <mesh geometry={mouth} position={[0, -0.24, 0.022]}>
            <meshBasicMaterial color={DARK} side={THREE.DoubleSide} />
          </mesh>
          <mesh geometry={tongue} position={[0, -0.24, 0.027]}>
            <meshBasicMaterial color="#ff6f8f" side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
      {[-1, 1].map((side, i) => (
        <group key={side} position={[side * 1.14, 0, 0]} rotation-z={Math.PI / 2}>
          <mesh>
            <cylinderGeometry args={[0.31, 0.36, 0.26, 40, 1]} />
            <meshPhysicalMaterial ref={(e) => { ears.current[i] = e; }} color={YELLOW} emissive="#ff7a1c" emissiveIntensity={0} {...shell} />
          </mesh>
          <mesh position={[0, -side * 0.13, 0]} scale={[1, 0.28, 1]}>
            <sphereGeometry args={[0.31, 32, 16]} />
            <meshPhysicalMaterial color={YELLOW} {...shell} />
          </mesh>
        </group>
      ))}
      <group ref={rod} position={[0, 0.93, 0]}>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.045, 0.06, 0.46, 16]} />
          <meshPhysicalMaterial color="#2d2a4a" {...shell} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <sphereGeometry args={[0.18, 32, 24]} />
          <meshPhysicalMaterial ref={bulb} color={YELLOW} emissive="#ffb000" emissiveIntensity={0.12} {...shell} />
        </mesh>
      </group>
    </group>
  );
}

function Light({ day }: { day: boolean }) {
  return (
    <>
      <ambientLight intensity={day ? 0.55 : 0.3} />
      <directionalLight position={[-3, 5, 5]} intensity={1.7} color="#ffffff" />
      <directionalLight position={[5, 1, -3]} intensity={day ? 2 : 2.6} color="#5f8dff" />
      <Environment key={String(day)} resolution={128} frames={1}>
        <color attach="background" args={[day ? "#1b2c68" : "#060b1c"]} />
        <Lightformer form="rect" intensity={2.6} color="#ffffff" position={[-1, 5, 3]} rotation-x={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color={day ? "#ffffff" : "#dfe9ff"} position={[-5, 1, 4]} rotation-y={Math.PI / 2.6} scale={[2, 5, 1]} />
        <Lightformer form="rect" intensity={day ? 2.2 : 3} color="#3f74ff" position={[6, 0, -1]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
      </Environment>
    </>
  );
}

export default function AriaScene({ mood, active, low, day, ready, className }: { mood: React.RefObject<Mood>; active: boolean; low: boolean; day: boolean; ready: () => void; className?: string }) {
  return (
    <SceneCanvas active={active} reduced={false} low={low} carried tone={THREE.NeutralToneMapping} camera={{ position: [0, 0, 7.4], fov: 28 }} className={className} label="Aria, the friendly robot face of Sales Buddy">
      <Light day={day} />
      <Figure mood={mood} day={day} ready={ready} />
    </SceneCanvas>
  );
}
