"use client";

/**
 * Chapter 03: one environment per capability, blended by the active capability index.
 * 0 Visual Branding: construction rings resolve into the brand mark (identity as structure).
 * 1 Web: interface layers separate into structure, content and interaction.
 * 2 AI & Automation: signals travel through a layered network without manual hand-offs.
 * 3 Data & Intelligence: a terrain of values rises and settles as data changes.
 */

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas, StudioEnvironment, damp, type PointerRef, type ProgressRef } from "./shared";

type Props = {
  /** Continuous capability index 0..3 */
  index: ProgressRef;
  pointer: PointerRef;
  active: boolean;
  reduced: boolean;
  low: boolean;
  className?: string;
};

function rand(seed: number) {
  const x = Math.sin(seed * 91.17 + 17.3) * 43758.5453;
  return x - Math.floor(x);
}

/** Fades and scales a group by how close the active index is to its slot. */
function Slot({ slot, index, children }: { slot: number; index: ProgressRef; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const mats = useRef<{ m: THREE.Material & { opacity: number }; base: number }[] | null>(null);
  useFrame(() => {
    const g = ref.current;
    if (!g) return;
    if (!mats.current) {
      const list: { m: THREE.Material & { opacity: number }; base: number }[] = [];
      g.traverse((o) => {
        const mat = (o as THREE.Mesh).material as (THREE.Material & { opacity: number }) | undefined;
        if (mat && !list.some((e) => e.m === mat)) {
          mat.transparent = true;
          list.push({ m: mat, base: mat.opacity });
        }
      });
      mats.current = list;
    }
    const w = Math.max(0, 1 - Math.abs((index.current ?? 0) - slot));
    const e = w * w * (3 - 2 * w);
    g.visible = e > 0.002;
    g.scale.setScalar(0.82 + e * 0.18);
    g.position.y = (1 - e) * ((index.current ?? 0) > slot ? 0.8 : -0.8);
    for (const { m, base } of mats.current) m.opacity = base * e;
  });
  return <group ref={ref}>{children}</group>;
}

/* 0: construction geometry → brand mark ------------------------------------------------ */

function markShapes() {
  const polys = [
    [
      [325, 340],
      [442, 340],
      [612, 620],
      [556, 722],
    ],
    [
      [762, 450],
      [822, 450],
      [652, 697],
      [937, 697],
      [898, 765],
      [548, 765],
    ],
  ];
  return polys.map((pts) => {
    const s = new THREE.Shape();
    pts.forEach(([x, y], i) => {
      const px = (x - 630) / 160;
      const py = -(y - 552) / 160;
      if (i === 0) s.moveTo(px, py);
      else s.lineTo(px, py);
    });
    s.closePath();
    return s;
  });
}

function Branding({ index, reduced }: { index: ProgressRef; reduced: boolean }) {
  const rings = useRef<THREE.Group>(null);
  const mark = useRef<THREE.Group>(null);
  const shapes = useMemo(() => markShapes(), []);
  useFrame((state, dt) => {
    const t = reduced ? 0 : state.clock.elapsedTime;
    const w = Math.max(0, 1 - Math.abs((index.current ?? 0) - 0));
    if (rings.current) {
      rings.current.children.forEach((c, i) => {
        c.rotation.x = t * (0.1 + i * 0.03) * (i % 2 ? 1 : -1) + (1 - w) * 1.2;
        c.rotation.y = t * 0.07 * (i + 1);
      });
    }
    if (mark.current) mark.current.rotation.y = damp(mark.current.rotation.y, Math.sin(t * 0.4) * 0.35, 2, dt);
  });
  return (
    <group scale={0.82}>
      <group ref={rings}>
        {[1.6, 2.05, 2.5, 2.95].map((r, i) => (
          <mesh key={r}>
            <torusGeometry args={[r, i === 1 ? 0.012 : 0.006, 8, 160]} />
            <meshBasicMaterial color={i === 1 ? "#92BCDD" : "#8290A0"} transparent opacity={i === 1 ? 0.9 : 0.5} />
          </mesh>
        ))}
      </group>
      <gridHelper args={[9, 18, "#2A3446", "#131A27"]} position={[0, -2.2, 0]} />
      <group ref={mark} scale={0.9}>
        {shapes.map((s, i) => (
          <mesh key={i} castShadow>
            <extrudeGeometry args={[s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 }]} />
            <meshPhysicalMaterial color="#B4BDC9" metalness={0.75} roughness={0.32} clearcoat={0.6} envMapIntensity={2.2} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* 1: layered interface planes -------------------------------------------------------- */

const LAYER_BLOCKS: [number, number, number, number][][] = [
  // structure (grid)
  [
    [-1.5, 0.9, 3.0, 0.04],
    [-1.5, 0.0, 3.0, 0.04],
    [-1.5, -0.9, 3.0, 0.04],
    [-0.5, 1.1, 0.04, 2.2],
    [0.5, 1.1, 0.04, 2.2],
  ],
  // content
  [
    [-1.4, 1.0, 1.7, 0.22],
    [-1.4, 0.6, 1.1, 0.1],
    [-1.4, 0.2, 2.8, 0.75],
    [-1.4, -0.75, 0.85, 0.32],
    [-0.45, -0.75, 0.85, 0.32],
    [0.5, -0.75, 0.85, 0.32],
  ],
  // interaction
  [
    [-1.4, -0.0, 0.9, 0.18],
    [0.9, 1.05, 0.5, 0.12],
  ],
];

function Web({ index, reduced }: { index: ProgressRef; reduced: boolean }) {
  const layers = useRef<THREE.Group>(null);
  const frame = useMemo(() => {
    const box = new THREE.BoxGeometry(3.3, 2.5, 0.02);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, []);
  useEffect(() => () => frame.dispose(), [frame]);
  useFrame((state, dt) => {
    const t = reduced ? 0 : state.clock.elapsedTime;
    const w = Math.max(0, 1 - Math.abs((index.current ?? 0) - 1));
    if (!layers.current) return;
    layers.current.rotation.y = damp(layers.current.rotation.y, -0.55 + Math.sin(t * 0.3) * 0.08, 2, dt);
    layers.current.rotation.x = 0.22;
    layers.current.children.forEach((c, i) => {
      c.position.z = damp(c.position.z, (i - 1.5) * (0.25 + w * 0.75), 3, dt);
    });
  });
  return (
    <group ref={layers}>
      {[0, 1, 2, 3].map((li) => (
        <group key={li}>
          <lineSegments geometry={frame}>
            <lineBasicMaterial color={li === 3 ? "#BAD6EF" : "#8290A0"} transparent opacity={li === 3 ? 0.9 : 0.55} />
          </lineSegments>
          {li === 0 && (
            <mesh>
              <boxGeometry args={[3.3, 2.5, 0.02]} />
              <meshPhysicalMaterial color="#131A27" metalness={0.9} roughness={0.45} transparent opacity={0.95} />
            </mesh>
          )}
          {li > 0 &&
            LAYER_BLOCKS[li - 1].map(([x, y, w, h], bi) => (
              <mesh key={bi} position={[x + w / 2, y - h / 2, 0.01]}>
                <planeGeometry args={[w, h]} />
                <meshBasicMaterial
                  color={li === 3 ? (bi === 0 ? "#92BCDD" : "#BAD6EF") : li === 2 ? "#B4BDC9" : "#2A3446"}
                  transparent
                  opacity={li === 2 ? 0.28 : 0.85}
                  side={THREE.DoubleSide}
                />
              </mesh>
            ))}
        </group>
      ))}
    </group>
  );
}

/* 2: neural signal network ----------------------------------------------------------- */

function Network({ reduced, low }: { reduced: boolean; low: boolean }) {
  const layout = useMemo(() => {
    const layers = [4, 7, 7, 5, 2];
    const nodes: THREE.Vector3[][] = layers.map((n, li) =>
      Array.from({ length: n }, (_, i) => new THREE.Vector3((li - 2) * 1.25, (i - (n - 1) / 2) * 0.62, (rand(li * 10 + i) - 0.5) * 0.8)),
    );
    const edges: [THREE.Vector3, THREE.Vector3][] = [];
    for (let l = 0; l < nodes.length - 1; l++)
      nodes[l].forEach((a, i) =>
        nodes[l + 1].forEach((b, j) => {
          if (rand(l * 100 + i * 10 + j) > 0.35) edges.push([a, b]);
        }),
      );
    const flat = nodes.flat();
    const linePos = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], i) => linePos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6));
    return { flat, edges, linePos };
  }, []);
  const nodesMesh = useRef<THREE.InstancedMesh>(null);
  const pulses = useRef<THREE.Points>(null);
  const group = useRef<THREE.Group>(null);
  const pulseCount = low ? 28 : 64;
  const pulseData = useMemo(
    () => Array.from({ length: pulseCount }, (_, i) => ({ edge: Math.floor(rand(i + 3) * layout.edges.length), offset: rand(i + 9), speed: 0.25 + rand(i + 4) * 0.35 })),
    [pulseCount, layout.edges.length],
  );
  const pulsePos = useMemo(() => new Float32Array(pulseCount * 3), [pulseCount]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state, dt) => {
    const t = reduced ? 1.3 : state.clock.elapsedTime;
    if (group.current) group.current.rotation.y = damp(group.current.rotation.y, -0.35 + Math.sin(t * 0.2) * 0.15, 2, dt);
    if (nodesMesh.current) {
      layout.flat.forEach((p, i) => {
        dummy.position.copy(p);
        dummy.scale.setScalar(0.07 + Math.max(0, Math.sin(t * 2 + i * 1.7)) * 0.03);
        dummy.updateMatrix();
        nodesMesh.current!.setMatrixAt(i, dummy.matrix);
      });
      nodesMesh.current.instanceMatrix.needsUpdate = true;
    }
    if (pulses.current) {
      pulseData.forEach((d, i) => {
        const [a, b] = layout.edges[d.edge];
        const k = (t * d.speed + d.offset) % 1;
        pulsePos[i * 3] = a.x + (b.x - a.x) * k;
        pulsePos[i * 3 + 1] = a.y + (b.y - a.y) * k;
        pulsePos[i * 3 + 2] = a.z + (b.z - a.z) * k;
        if (k + d.speed * 0.02 > 0.995) d.edge = Math.floor(rand(t + i) * layout.edges.length);
      });
      (pulses.current.geometry.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    }
  });

  return (
    <group ref={group}>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[layout.linePos, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#92BCDD" transparent opacity={0.22} blending={THREE.AdditiveBlending} depthWrite={false} />
      </lineSegments>
      <instancedMesh ref={nodesMesh} args={[undefined, undefined, layout.flat.length]} frustumCulled={false}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshPhysicalMaterial color="#B4BDC9" metalness={1} roughness={0.25} envMapIntensity={1.2} />
      </instancedMesh>
      <points ref={pulses} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pulsePos, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#BAD6EF" size={0.09} sizeAttenuation transparent opacity={1} depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}

/* 3: data terrain -------------------------------------------------------------------- */

function Terrain({ reduced, low }: { reduced: boolean; low: boolean }) {
  const n = low ? 12 : 18;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);
  const a = useMemo(() => new THREE.Color("#2A3446"), []);
  const b = useMemo(() => new THREE.Color("#92BCDD"), []);
  const c = useMemo(() => new THREE.Color("#BAD6EF"), []);
  useFrame((state) => {
    const t = reduced ? 2 : state.clock.elapsedTime;
    if (!mesh.current) return;
    const step = 4.4 / n;
    let i = 0;
    for (let x = 0; x < n; x++)
      for (let z = 0; z < n; z++) {
        const px = (x - (n - 1) / 2) * step;
        const pz = (z - (n - 1) / 2) * step;
        const h =
          0.08 +
          Math.max(0, Math.sin(px * 1.2 + t * 0.6) * Math.cos(pz * 1.1 - t * 0.4) * 0.7 + Math.sin((px + pz) * 0.7 + t * 0.3) * 0.45 + 0.45);
        dummy.position.set(px, h / 2 - 1, pz);
        dummy.scale.set(step * 0.72, h, step * 0.72);
        dummy.updateMatrix();
        mesh.current.setMatrixAt(i, dummy.matrix);
        const k = Math.min(1, h / 1.6);
        color.copy(a).lerp(k > 0.6 ? c : b, k);
        mesh.current.setColorAt(i, color);
        i++;
      }
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  });
  return (
    <group rotation={[0.55, -0.6, 0]} position={[0, 0.1, 0]} scale={0.82}>
      <instancedMesh ref={mesh} args={[undefined, undefined, n * n]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshPhysicalMaterial metalness={0.85} roughness={0.35} envMapIntensity={1} />
      </instancedMesh>
      <gridHelper args={[5, n, "#2A3446", "#131A27"]} position={[0, -1, 0]} />
    </group>
  );
}

export default function CapabilitiesScene({ index, pointer, active, reduced, low, className }: Props) {
  const root = useRef<THREE.Group>(null);
  return (
    <SceneCanvas
      active={active}
      reduced={reduced}
      low={low}
      camera={{ position: [0, 0.3, 7.6], fov: 38 }}
      className={className ?? "absolute inset-0"}
      label="A three-dimensional environment that changes for each capability"
    >
      <StudioEnvironment />
      <ambientLight intensity={0.2} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <pointLight position={[-3, -1, 3]} intensity={2.2} distance={10} color="#92BCDD" />
      <ParallaxGroup pointer={pointer} reduced={reduced} groupRef={root}>
        <Slot slot={0} index={index}>
          <Branding index={index} reduced={reduced} />
        </Slot>
        <Slot slot={1} index={index}>
          <Web index={index} reduced={reduced} />
        </Slot>
        <Slot slot={2} index={index}>
          <Network reduced={reduced} low={low} />
        </Slot>
        <Slot slot={3} index={index}>
          <Terrain reduced={reduced} low={low} />
        </Slot>
      </ParallaxGroup>
    </SceneCanvas>
  );
}

function ParallaxGroup({
  pointer,
  reduced,
  groupRef,
  children,
}: {
  pointer: PointerRef;
  reduced: boolean;
  groupRef: React.RefObject<THREE.Group | null>;
  children: ReactNode;
}) {
  useFrame((_, dt) => {
    const g = groupRef.current;
    if (!g || reduced) return;
    g.rotation.y = damp(g.rotation.y, (pointer.current?.x ?? 0) * 0.22, 3, dt);
    g.rotation.x = damp(g.rotation.x, -(pointer.current?.y ?? 0) * 0.1, 3, dt);
  });
  return <group ref={groupRef}>{children}</group>;
}
