"use client";

/**
 * Hero: an interlocking architectural structure.
 *
 * Three square steel frames nest inside each other like a gimbal, each turning on its own axis,
 * held together by a single luminous axis beam. It stands for the studio's work: separate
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

/** Cool softboxes reflected in the bevels. */
function FrameEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#263b78"]} />
      <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 6, -2]} scale={[12, 2, 1]} />
      <Lightformer form="rect" intensity={2.6} color="#79daff" position={[-7, 1, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
      <Lightformer form="rect" intensity={4} color="#75efff" position={[7, -1, 2]} rotation-y={-Math.PI / 2} scale={[3, 6, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#867aff" position={[0, -6, 0]} rotation-x={-Math.PI / 2} scale={[12, 12, 1]} />
    </Environment>
  );
}

/** Three machined layers share the same hollow profile. */
function Frame({ size, beam, material, rail }: { size: number; beam: number; material: THREE.Material; rail: THREE.Material }) {
  const profile = useMemo(() => {
    function contour(path: THREE.Path, h: number, r: number) {
      path.moveTo(-h+r,-h);
      path.lineTo(h-r,-h);
      path.quadraticCurveTo(h,-h,h,-h+r);
      path.lineTo(h,h-r);
      path.quadraticCurveTo(h,h,h-r,h);
      path.lineTo(-h+r,h);
      path.quadraticCurveTo(-h,h,-h,h-r);
      path.lineTo(-h,-h+r);
      path.quadraticCurveTo(-h,-h,-h+r,-h);
    }
    const shape = new THREE.Shape();
    const hole = new THREE.Path();
    contour(shape, size/2, beam*1.5);
    contour(hole, size/2-beam, beam*.5);
    shape.holes.push(hole);
    return shape;
  }, [size, beam]);
  return (
    <group>
      {[-1,0,1].map(i => (
        <mesh key={i} position-z={i*beam*.66 - beam*.17} material={i ? material : rail}>
          <extrudeGeometry args={[profile, { depth: beam*.34, bevelThickness: .03, bevelSize: .03, bevelSegments: 3 }]} />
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
        <lineBasicMaterial color="#867aff" transparent opacity={0.14} />
      </lineSegments>
      <lineSegments geometry={cross}>
        <lineBasicMaterial color="#867aff" transparent opacity={0.22} />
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
    () => new THREE.MeshStandardMaterial({ color: "#618aff", metalness: 0.92, roughness: 0.16, envMapIntensity: 1.15 }),
    [],
  );
  const brushed = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#cdeaff", metalness: 0.95, roughness: 0.22, envMapIntensity: 1.2 }),
    [],
  );
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9675ff", metalness: 0.6, roughness: 0.45 }), []);
  const signal = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#75efff", metalness: 0.25, roughness: 0.35, emissive: "#75efff", emissiveIntensity: 0.25 }),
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
      outer.current.rotation.y = damp(outer.current.rotation.y, (Math.sin(t * 0.32) * .58 - .15) * align, k, dt);
    }
    if (middle.current) {
      middle.current.rotation.x = damp(middle.current.rotation.x, (Math.cos(t * .38) * .72 + .5) * align, k, dt);
    }
    if (inner.current) {
      inner.current.rotation.y = damp(inner.current.rotation.y, (Math.sin(t * .5) - .65) * align, k, dt);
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
    <group ref={root} rotation={[-0.32, 0.62, -0.36]}>
      <group ref={outer}>
        <Frame size={4.2} beam={0.26} material={steel} rail={brushed} />
        <group ref={middle}>
          <Frame size={3.05} beam={0.2} material={brushed} rail={dark} />
          <group ref={inner}>
            <Frame size={1.95} beam={0.16} material={steel} rail={brushed} />
            {/* the core block */}
            <mesh material={signal}>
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
      camera={{ position: [0, 0.2, 12.4], fov: 34 }}
      label="An interlocking steel structure: three square frames turning around one luminous axis, which stands for separate disciplines engineered around a shared core."
    >
      <FrameEnvironment />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 6, 5]} intensity={2.6} />
      <directionalLight position={[-5, -2, -3]} intensity={0.4} color="#75efff" />
      <Structure progress={progress} pointer={pointer} reduced={reduced} />
    </SceneCanvas>
  );
}
