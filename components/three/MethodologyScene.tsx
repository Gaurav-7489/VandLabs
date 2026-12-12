"use client";

/**
 * Chapter 06: one system evolving through the four stages of the method.
 * Understand: scattered signals drift and begin to cluster.
 * Architect:  signals settle into a wireframe blueprint.
 * Build:      the blueprint is filled with solid, engineered modules.
 * Scale:      the finished unit replicates into a larger system.
 */

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas, StudioEnvironment, damp, smooth, type PointerRef, type ProgressRef } from "./shared";

type Props = {
  /** Continuous stage value 0..3 */
  stage: ProgressRef;
  pointer: PointerRef;
  active: boolean;
  reduced: boolean;
  low: boolean;
  className?: string;
};

const G = 4; // modules per side
const SP = 0.46; // spacing

function rand(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function gridPositions() {
  const out: THREE.Vector3[] = [];
  for (let x = 0; x < G; x++)
    for (let y = 0; y < G; y++)
      for (let z = 0; z < G; z++) out.push(new THREE.Vector3(x, y, z).subScalar((G - 1) / 2).multiplyScalar(SP));
  return out;
}

function System({ stage, pointer, reduced, low }: Omit<Props, "active" | "className">) {
  const cells = useMemo(() => gridPositions(), []);
  const copies = useMemo(() => {
    const ring = low
      ? [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ]
      : [
          [-1, -1],
          [-1, 0],
          [-1, 1],
          [0, -1],
          [0, 1],
          [1, -1],
          [1, 0],
          [1, 1],
        ];
    return [[0, 0], ...ring].map(([x, z]) => new THREE.Vector3(x * 2.3, 0, z * 2.3));
  }, [low]);

  const scatter = useMemo(
    () => cells.map((_, i) => new THREE.Vector3(rand(i) - 0.5, rand(i + 50) - 0.5, rand(i + 100) - 0.5).multiplyScalar(6)),
    [cells],
  );

  // signals (points)
  const pointPos = useMemo(() => new Float32Array(cells.length * 3), [cells.length]);
  // blueprint edges, built once
  const edges = useMemo(() => {
    const box = new THREE.BoxGeometry(SP * 0.86, SP * 0.86, SP * 0.86);
    const e = new THREE.EdgesGeometry(box);
    box.dispose();
    const base = e.getAttribute("position").array as Float32Array;
    const out = new Float32Array(base.length * cells.length);
    cells.forEach((c, i) => {
      for (let k = 0; k < base.length; k += 3) {
        out[i * base.length + k] = base[k] + c.x;
        out[i * base.length + k + 1] = base[k + 1] + c.y;
        out[i * base.length + k + 2] = base[k + 2] + c.z;
      }
    });
    e.dispose();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(out, 3));
    return g;
  }, [cells]);
  useEffect(() => () => edges.dispose(), [edges]);

  const points = useRef<THREE.Points>(null);
  const wire = useRef<THREE.LineSegments>(null);
  const solid = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const { camera } = useThree();

  useFrame((state, dt) => {
    const s = stage.current ?? 0;
    const t = reduced ? 0 : state.clock.elapsedTime;
    const k = reduced ? 1e3 : 3;

    // Understand → Architect: signals converge onto the grid
    const converge = smooth(0.15, 1.1, s);
    if (points.current) {
      cells.forEach((c, i) => {
        const sc = scatter[i];
        const drift = (1 - converge) * 0.15;
        pointPos[i * 3] = THREE.MathUtils.lerp(sc.x, c.x, converge) + Math.sin(t * 0.7 + i) * drift;
        pointPos[i * 3 + 1] = THREE.MathUtils.lerp(sc.y, c.y, converge) + Math.cos(t * 0.6 + i) * drift;
        pointPos[i * 3 + 2] = THREE.MathUtils.lerp(sc.z, c.z, converge);
      });
      (points.current.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
      (points.current.material as THREE.PointsMaterial).opacity = 1 - smooth(1.6, 2.2, s) * 0.85;
    }
    if (wire.current) {
      (wire.current.material as THREE.LineBasicMaterial).opacity = smooth(0.8, 1.3, s) * (1 - smooth(2.1, 2.6, s) * 0.7) * 0.85;
    }

    // Build: modules fill in, staggered bottom-up. Scale: copies grow outward.
    if (solid.current) {
      let n = 0;
      copies.forEach((offset, ci) => {
        const copyGrow = ci === 0 ? 1 : smooth(2.2 + ci * 0.05, 2.85 + ci * 0.02, s);
        cells.forEach((c) => {
          const stagger = (c.y / SP + (G - 1) / 2) / G;
          const build = smooth(1.5 + stagger * 0.5, 1.95 + stagger * 0.5, s);
          const sc = SP * 0.8 * build * copyGrow;
          dummy.position.set(c.x + offset.x * copyGrow, c.y, c.z + offset.z * copyGrow);
          dummy.scale.setScalar(Math.max(sc, 0.0001));
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          solid.current!.setMatrixAt(n++, dummy.matrix);
        });
      });
      solid.current.instanceMatrix.needsUpdate = true;
    }

    if (group.current) {
      group.current.rotation.y = damp(group.current.rotation.y, 0.6 + t * 0.05 + (pointer.current?.x ?? 0) * 0.3, k, dt || 1);
      group.current.rotation.x = damp(group.current.rotation.x, 0.42 - (pointer.current?.y ?? 0) * 0.12, k, dt || 1);
    }
    // pull the camera back as the system replicates
    const dist = THREE.MathUtils.lerp(6.2, 13.5, smooth(2.1, 3, s));
    camera.position.z = damp(camera.position.z, dist, k, dt || 1);
    camera.position.y = damp(camera.position.y, THREE.MathUtils.lerp(0.4, 4.5, smooth(2.1, 3, s)), k, dt || 1);
    camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={group}>
      <points ref={points} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pointPos, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#54ddf5" size={0.07} sizeAttenuation transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <lineSegments ref={wire} geometry={edges}>
        <lineBasicMaterial color="#4285ff" transparent opacity={0} depthWrite={false} />
      </lineSegments>
      <instancedMesh ref={solid} args={[undefined, undefined, cells.length * copies.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshPhysicalMaterial color="#d4d9e0" metalness={0.8} roughness={0.32} clearcoat={0.4} envMapIntensity={1.9} />
      </instancedMesh>
      <gridHelper args={[14, 28, "#232c38", "#141a22"]} position={[0, -1.2, 0]} />
    </group>
  );
}

export default function MethodologyScene({ stage, pointer, active, reduced, low, className }: Props) {
  return (
    <SceneCanvas
      active={active}
      reduced={reduced}
      low={low}
      camera={{ position: [0, 0.4, 6.2], fov: 36 }}
      className={className ?? "absolute inset-0"}
      label="A system of modules evolving from scattered signals to a blueprint, a built structure and a replicated network"
    >
      <StudioEnvironment />
      <ambientLight intensity={0.2} />
      <directionalLight position={[4, 6, 3]} intensity={1.5} />
      <pointLight position={[-3, 2, 3]} intensity={6} distance={10} color="#4285ff" />
      <System stage={stage} pointer={pointer} reduced={reduced} low={low} />
    </SceneCanvas>
  );
}
