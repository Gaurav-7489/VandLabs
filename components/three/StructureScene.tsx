"use client";

/**
 * Hero: an interlocking architectural structure.
 *
 * Three square steel frames nest inside each other like a gimbal, each turning on its own axis,
 * held together by a single orange axis beam. It stands for the studio's work: separate
 * disciplines (frames) engineered around one shared core (the axis). The visitor's pointer tilts
 * the structure and scrolling turns the frames into alignment.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { SceneCanvas, damp, type PointerRef, type ProgressRef } from "./shared";

type Props = {
  progress: ProgressRef;
  pointer: PointerRef;
  active: boolean;
  reduced: boolean;
  low: boolean;
};

/** Light, architectural reflections for a paper-coloured page (no remote HDR files). */
function DaylightEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#d9d5cc"]} />
      <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 6, -2]} scale={[12, 2, 1]} />
      <Lightformer form="rect" intensity={1.4} color="#f4f2ed" position={[-7, 1, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
      <Lightformer form="rect" intensity={0.9} color="#ff650f" position={[7, -1, 2]} rotation-y={-Math.PI / 2} scale={[3, 6, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#141414" position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[12, 12, 1]} />
    </Environment>
  );
}

/** A square frame made of four box beams, with a slight inner chamfer feel via a second, thinner rail. */
function Frame({ size, beam, material, rail }: { size: number; beam: number; material: THREE.Material; rail: THREE.Material }) {
  const h = size / 2;
  const beams: { p: [number, number, number]; s: [number, number, number] }[] = [
    { p: [0, h, 0], s: [size + beam, beam, beam] },
    { p: [0, -h, 0], s: [size + beam, beam, beam] },
    { p: [h, 0, 0], s: [beam, size - beam, beam] },
    { p: [-h, 0, 0], s: [beam, size - beam, beam] },
  ];
  return (
    <group>
      {beams.map((b, i) => (
        <mesh key={i} position={b.p} material={material} castShadow>
          <boxGeometry args={b.s} />
        </mesh>
      ))}
      {/* recessed rail along the front face: reads as a fabricated I-section */}
      {beams.map((b, i) => (
        <mesh key={`r${i}`} position={[b.p[0], b.p[1], beam * 0.52]} material={rail}>
          <boxGeometry args={[b.s[0] === beam ? beam * 0.28 : b.s[0] - beam * 0.6, b.s[1] === beam ? beam * 0.28 : b.s[1] - beam * 0.6, beam * 0.04]} />
        </mesh>
      ))}
      {/* bolts at the corners */}
      {[
        [h, h],
        [-h, h],
        [h, -h],
        [-h, -h],
      ].map(([x, y], i) => (
        <mesh key={`b${i}`} position={[x, y, beam * 0.55]} rotation-x={Math.PI / 2} material={rail}>
          <cylinderGeometry args={[beam * 0.16, beam * 0.16, beam * 0.12, 16]} />
        </mesh>
      ))}
    </group>
  );
}

/** Drafting overlay: a thin wireframe cube and ground cross that frame the structure like a drawing. */
function Drafting() {
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(5.6, 5.6, 5.6)), []);
  const cross = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const L = 4.4;
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([-L, 0, 0, L, 0, 0, 0, -L, 0, 0, L, 0, 0, 0, -L, 0, 0, L], 3),
    );
    return g;
  }, []);
  return (
    <group>
      <lineSegments geometry={geo}>
        <lineBasicMaterial color="#141414" transparent opacity={0.14} />
      </lineSegments>
      <lineSegments geometry={cross}>
        <lineBasicMaterial color="#141414" transparent opacity={0.22} />
      </lineSegments>
    </group>
  );
}

function Structure({ progress, pointer, reduced }: { progress: ProgressRef; pointer: PointerRef; reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const outer = useRef<THREE.Group>(null);
  const middle = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const axis = useRef<THREE.Group>(null);

  const steel = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#2a2a2a", metalness: 0.92, roughness: 0.3, envMapIntensity: 1.15 }),
    [],
  );
  const brushed = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#b8b4ab", metalness: 0.95, roughness: 0.22, envMapIntensity: 1.2 }),
    [],
  );
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#111111", metalness: 0.6, roughness: 0.45 }), []);
  const signal = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#ff650f", metalness: 0.25, roughness: 0.35, emissive: "#ff650f", emissiveIntensity: 0.25 }),
    [],
  );

  useFrame((state, dt) => {
    const t = reduced ? 1.2 : state.clock.elapsedTime;
    const p = progress.current ?? 0;
    const px = pointer.current?.x ?? 0;
    const py = pointer.current?.y ?? 0;
    const k = 3.2;
    // scroll brings the three frames toward alignment; time keeps them slowly turning
    const align = 1 - Math.min(1, p * 1.6);
    if (outer.current) {
      outer.current.rotation.y = damp(outer.current.rotation.y, t * 0.12 * align + 0.55 * align, k, dt);
    }
    if (middle.current) {
      middle.current.rotation.x = damp(middle.current.rotation.x, (t * 0.18 + 0.9) * align, k, dt);
    }
    if (inner.current) {
      inner.current.rotation.y = damp(inner.current.rotation.y, (-t * 0.26 - 0.6) * align, k, dt);
      inner.current.rotation.z = damp(inner.current.rotation.z, Math.PI / 4 * (1 - align) + 0.35 * align, k, dt);
    }
    if (axis.current) {
      axis.current.rotation.y = t * 0.6;
    }
    if (root.current) {
      root.current.rotation.x = damp(root.current.rotation.x, -0.32 + py * 0.22 + p * 0.25, 2.5, dt);
      root.current.rotation.y = damp(root.current.rotation.y, 0.62 + px * 0.4 + p * 0.9, 2.5, dt);
      root.current.position.y = damp(root.current.position.y, reduced ? 0 : Math.sin(t * 0.6) * 0.06, 2, dt);
    }
  });

  return (
    <group ref={root}>
      <group ref={outer}>
        <Frame size={4.2} beam={0.26} material={steel} rail={brushed} />
        <group ref={middle}>
          <Frame size={3.05} beam={0.2} material={brushed} rail={dark} />
          <group ref={inner}>
            <Frame size={1.95} beam={0.16} material={steel} rail={brushed} />
            {/* the core block */}
            <mesh material={dark}>
              <boxGeometry args={[0.52, 0.52, 0.52]} />
            </mesh>
          </group>
        </group>
      </group>
      {/* the one element that holds it together */}
      <group ref={axis}>
        <mesh material={signal}>
          <boxGeometry args={[0.09, 6.4, 0.09]} />
        </mesh>
        <mesh position={[0, 3.25, 0]} material={signal}>
          <boxGeometry args={[0.24, 0.06, 0.24]} />
        </mesh>
        <mesh position={[0, -3.25, 0]} material={signal}>
          <boxGeometry args={[0.24, 0.06, 0.24]} />
        </mesh>
      </group>
      <Drafting />
    </group>
  );
}

export default function StructureScene({ progress, pointer, active, reduced, low }: Props) {
  return (
    <SceneCanvas
      active={active}
      reduced={reduced}
      low={low}
      className="absolute inset-0"
      camera={{ position: [0, 0.2, 13.5], fov: 34 }}
      label="An interlocking steel structure: three square frames turning around one orange axis, which stands for separate disciplines engineered around a shared core."
    >
      <DaylightEnvironment />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} />
      <directionalLight position={[-5, -2, -3]} intensity={0.4} color="#ff650f" />
      <Structure progress={progress} pointer={pointer} reduced={reduced} />
    </SceneCanvas>
  );
}
