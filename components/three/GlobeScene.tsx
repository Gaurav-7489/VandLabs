"use client";

/**
 * The flight: from the streets of the studio's city up through the clouds into space, where the Earth turns with
 * routes from the studio to each client.
 *
 *   progress 0.00–0.27  over the city, which draws itself
 *   progress 0.27–0.58  the climb: the city falls away, then the clouds
 *   progress 0.34–0.66  the Earth comes up from below
 *   progress 0.34–0.74  its land comes up around the studio, dot by dot
 *   progress 0.58–0.88  places light up, routes draw, and it turns until all of them are in sight
 *
 * At last (end) the dots leave the ground and gather into the VandLabs mark.
 * Everything moves through refs in useFrame: scrolling never re-renders React.
 */

import { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Cloud, Clouds } from "@react-three/drei";
import * as THREE from "three";
import type { Place } from "@/lib/content";
import { rng } from "@/lib/mark";
import { Earth } from "./Earth";
import { NewarkMap } from "./NewarkMap";
import { SceneCanvas, damp, smooth, type PointerRef, type ProgressRef } from "./shared";

const SPACE = "#07080d", CLOUD = "#6f8ad0";

function Stars() {
  const geo = useMemo(() => {
    const n = 1800, pos = new Float32Array(n * 3), rand = rng(7);
    for (let i = 0; i < n; i++) {
      const z = rand() * 2 - 1, a = rand() * Math.PI * 2, r = Math.sqrt(1 - z * z);
      const v = new THREE.Vector3(r * Math.cos(a), z, r * Math.sin(a)).multiplyScalar(45 + rand() * 20);
      pos.set([v.x, v.y, v.z], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const mat = useMemo(() => new THREE.PointsMaterial({ color: "#f2f0ea", size: 0.14, sizeAttenuation: true, transparent: true, opacity: 0.85, depthWrite: false }), []);
  return <points geometry={geo} material={mat} renderOrder={-9} />;
}

function Flight({ progress, end, near, pointer, places, low }: Omit<Props, "active" | "reduced">) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene), camera = useThree((s) => s.camera);
  /** where the flight is; it eases toward the scroll position, so that it glides rather than steps */
  const at = useRef(0);
  const leave = useRef(0), wave = useRef(0), turn = useRef(0), show = useRef(0), draw = useRef(0), think = useRef(0);
  const clouds = useRef<THREE.Group>(null), globe = useRef<THREE.Group>(null);
  const ready = useRef(false);

  // the graphics card reads up on what is still to come, before it is asked to show it
  useEffect(() => { gl.compile(scene, camera); }, [gl, scene, camera]);

  useFrame((state, dt) => {
    // the scene is being drawn: the welcome may open its window onto it
    if (!ready.current) {
      ready.current = true;
      document.documentElement.dataset.globeReady = "true";
      window.dispatchEvent(new Event("vl:globe-ready"));
    }
    const k = (at.current = damp(at.current, progress.current ?? 0, 2.6, dt)), { width, height } = state.size;

    // hold over the city, then climb: the map falls away as the edge of the Earth comes up from below
    leave.current = smooth(0.27, 0.54, k);
    think.current = damp(think.current, end.current ?? 0, 3.4, dt);
    // before the dots leave, the places and the routes go
    const stay = 1 - smooth(0, 0.09, think.current);
    wave.current = smooth(0.34, 0.74, k);
    turn.current = smooth(0.58, 0.88, k);
    show.current = smooth(0.6, 0.7, k) * stay;
    draw.current = smooth(0.62, 0.84, k) * stay;

    if (clouds.current) {
      const climb = smooth(0.29, 0.58, k);
      clouds.current.position.y = THREE.MathUtils.lerp(13, -17, climb);
      clouds.current.visible = climb > 0.01 && climb < 0.99;
    }
    if (globe.current) {
      const arrive = smooth(0.34, 0.66, k), e = 1 - Math.pow(1 - arrive, 2);
      globe.current.position.y = THREE.MathUtils.lerp(-8.6, width < height ? 0.9 : 0, e);
      globe.current.scale.setScalar(THREE.MathUtils.lerp(2.3, width > height ? 1.14 : 1, e));
      globe.current.visible = arrive > 0;
      globe.current.rotation.x = damp(globe.current.rotation.x, -(pointer.current?.y ?? 0) * 0.12, 2, dt);
      globe.current.rotation.y = damp(globe.current.rotation.y, (pointer.current?.x ?? 0) * 0.2, 2, dt);
    }
    // narrow screens: step back far enough that the whole globe fits the width
    const cam = state.camera, fit = Math.max(8.6, 2.55 / (Math.tan(THREE.MathUtils.degToRad(20)) * (width / height)));
    cam.position.z = THREE.MathUtils.lerp(7.6, fit, smooth(0.36, 0.7, k));
    cam.position.x = damp(cam.position.x, (pointer.current?.x ?? 0) * 0.25, 2, dt);
    cam.lookAt(0, 0, 0);
  });

  return (
    <>
      <color attach="background" args={[SPACE]} />
      <Stars />

      {/* moonlight for the clouds, from behind the viewer so that the faces we see are lit */}
      <ambientLight intensity={0.5} color="#5f7fd0" />
      <directionalLight position={[5, 4, 8]} intensity={0.9} color="#8fa9ea" />
      <directionalLight position={[-6, 2, 4]} intensity={0.7} color="#8fb0ff" />

      {/* a sea of cloud below the horizon, puffs in the distance and a ceiling above that the camera climbs through */}
      <group ref={clouds}>
        <Suspense fallback={null}>
          <Clouds material={THREE.MeshLambertMaterial} texture="/textures/cloud.webp" limit={low ? 160 : 300}>
            {/* the sea of cloud, horizon to foreground */}
            <Cloud seed={1} segments={low ? 26 : 50} bounds={[40, 1.2, 12]} volume={10} position={[0, -4.2, -10]} color={CLOUD} fade={80} speed={0.05} />
            <Cloud seed={4} segments={low ? 10 : 18} bounds={[16, 0.8, 4]} volume={6} position={[0, -3.6, 1]} color={CLOUD} fade={40} speed={0.07} />
            {/* towers on the horizon, lit by the low sun */}
            <Cloud seed={2} segments={low ? 8 : 14} bounds={[6, 2.4, 2]} volume={7} position={[-12, -1.6, -24]} color={CLOUD} fade={80} speed={0.04} />
            <Cloud seed={3} segments={low ? 8 : 14} bounds={[8, 2.6, 2]} volume={8} position={[14, -1.4, -26]} color={CLOUD} fade={80} speed={0.04} />
            {/* a thin ceiling the camera climbs through */}
            <Cloud seed={5} segments={low ? 10 : 18} bounds={[24, 0.5, 10]} volume={6} position={[0, 5.4, -2]} color={CLOUD} fade={40} speed={0.06} opacity={0.7} />
            <Cloud seed={6} segments={low ? 5 : 8} bounds={[4, 0.6, 1.5]} volume={3} position={[-5.5, 2.4, 2]} color={CLOUD} fade={20} speed={0.1} opacity={0.6} />
          </Clouds>
        </Suspense>
      </group>

      <NewarkMap near={near} leave={leave} pointer={pointer} low={low} />

      <group ref={globe} position-y={-8.6}>
        <Earth places={places} wave={wave} turn={turn} show={show} draw={draw} think={think} pointer={pointer} low={low} />
      </group>
    </>
  );
}

type Props = {
  progress: ProgressRef;
  /** 0 to 1: the dots of the Earth gather into the mark */
  end: ProgressRef;
  /** 1 once the opening has reached the map of the city */
  near: ProgressRef;
  pointer: PointerRef;
  places: Place[];
  active: boolean;
  reduced: boolean;
  low: boolean;
};

export default function GlobeScene({ active, reduced, ...flight }: Props) {
  return (
    <SceneCanvas
      active={active}
      reduced={reduced}
      low={flight.low}
      className="absolute inset-0"
      camera={{ position: [0, 0, 7.6], fov: 40 }}
      label="A map of Newark, Delaware, drawn street by street. The view climbs from the city up into space, where the Earth turns, its land drawn in dots, with a route from the VandLabs studio in Newark, Delaware, to each client location. At last the dots gather into the VandLabs mark."
    >
      <Flight {...flight} />
    </SceneCanvas>
  );
}
