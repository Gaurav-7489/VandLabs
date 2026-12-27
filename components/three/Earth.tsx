"use client";

/**
 * The globe: a dark ball whose land is dots (Dots.tsx), the studio, its clients and the routes between them. It turns
 * by itself, slowly where all of them can be seen and quicker elsewhere, follows the hand that takes hold of it, and
 * runs on for a moment when it is let go.
 */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { Place } from "@/lib/content";
import { BEAT, Dots, toVec3, type Name } from "./Dots";
import { damp, smooth, type PointerRef, type ProgressRef } from "./shared";
import { Words } from "./Words";

/** its size in the scene */
export const R = 2;
const SUN = new THREE.Vector3(1, 0.35, 0.75).normalize();
/** how far the north leans toward the viewer, and how far a hand can tip it from there, as angles */
const LEAN = 0.5, TIP = 0.5;
/** how fast it turns by itself, in a second: where every place is in sight, and elsewhere */
const SLOW = 0.03, QUICK = 0.19;
/** the turn that brings a longitude to the front */
const facing = (lon: number) => -THREE.MathUtils.degToRad(90 + lon);
/** The longitude from which all the places can be seen best. */
function best(places: Place[]) {
  const at = places.map((p) => toVec3(p.lat, p.lon, 1)), lean = THREE.MathUtils.radToDeg(LEAN), seen = (lon: number) => Math.min(...at.map((v) => v.dot(toVec3(lean, lon, 1))));
  return Array.from({ length: 180 }, (_, i) => i * 2 - 180).reduce((a, b) => (seen(b) > seen(a) ? b : a));
}

const ballVert = /* glsl */ `
varying vec3 vNormal;
varying vec3 vWorld;
void main() {
  vNormal = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const ballFrag = /* glsl */ `
uniform vec3 uSun;
uniform float uGone;
varying vec3 vNormal;
varying vec3 vWorld;
void main() {
  vec3 n = normalize(vNormal), v = normalize(cameraPosition - vWorld);
  float d = dot(n, uSun), rim = 1.0 - max(dot(n, v), 0.0);
  vec3 col = mix(vec3(0.0020, 0.0025, 0.0050), vec3(0.0032, 0.0066, 0.0225), smoothstep(-0.55, 1.0, d));
  col += mix(vec3(0.010, 0.020, 0.070), vec3(0.110, 0.260, 0.900), smoothstep(-0.7, 0.7, d)) * (pow(rim, 3.0) * 0.62 + pow(rim, 9.0) * 0.5);
  gl_FragColor = vec4(col, 1.0 - uGone);
  #include <colorspace_fragment>
}`;

const glowVert = /* glsl */ `
varying vec3 vN;
varying vec3 vOut;
void main() {
  vN = normalize(normalMatrix * normal);
  vOut = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const glowFrag = /* glsl */ `
uniform vec3 uSun;
uniform float uGone;
varying vec3 vN;
varying vec3 vOut;
void main() {
  float i = pow(clamp(-vN.z * 1.55, 0.0, 1.0), 3.4) * (0.28 + 0.72 * smoothstep(-0.6, 0.7, dot(normalize(vOut), uSun)));
  gl_FragColor = vec4(vec3(0.10, 0.25, 0.86) * i * 0.85 * (1.0 - uGone), 1.0);
  #include <colorspace_fragment>
}`;

const arcVert = /* glsl */ `
varying float vT;
void main() {
  vT = uv.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const arcFrag = /* glsl */ `
uniform float uDraw;
uniform float uTime;
varying float vT;
void main() {
  if (vT > uDraw) discard;
  // a message on its way, with a tail
  float behind = fract(uTime * ${BEAT.toFixed(3)}) * 1.08 - vT;
  float pulse = behind < 0.0 ? exp(behind * 90.0) : exp(-behind * 9.0);
  gl_FragColor = vec4(vec3(1.0, 0.22, 0.17) * (0.55 + pulse * 2.4), 0.5 + pulse * 0.5);
}`;

/** One place: a point on the ground, rings that run out from it, and its name beside it, for which the dots go dim. */
function Marker({ place, show, names, i }: { place: Place; show: RefObject<number>; names: RefObject<Name[]>; i: number }) {
  const pos = useMemo(() => toVec3(place.lat, place.lon, R), [place.lat, place.lon]);
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize()), [pos]);
  const ring = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);
  const label = useRef<HTMLDivElement>(null);
  /** the side of the point the name stands on, how well it is seen, and its size (for this width of the window) */
  const name = useRef({ left: false, seen: 0, wide: 0, high: 0, for: 0 });
  const [world, middle, toCam, out] = useMemo(() => Array.from({ length: 4 }, () => new THREE.Vector3()), []);
  const ringMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f63131", transparent: true, side: THREE.DoubleSide, depthWrite: false }), []);

  useFrame((state, dt) => {
    const s = show.current, g = group.current, el = label.current, n = name.current, { width, height } = state.size;
    if (!g) return;
    g.scale.setScalar(Math.max(0.0001, s));
    if (ring.current) {
      const t = (state.clock.elapsedTime * BEAT) % 1;
      ring.current.scale.setScalar(1 + t * (place.hq ? 3.4 : 4.4));
      ringMat.opacity = (1 - t) * (1 - t) * 0.9 * s;
    }
    if (!el || (s < 0.01 && n.seen < 0.01)) return;
    // the name goes when its point turns to the far side of the globe
    g.getWorldPosition(world);
    g.parent!.getWorldPosition(middle);
    toCam.copy(state.camera.position).sub(world).normalize();
    const front = smooth(0, 0.12, toCam.dot(out.copy(world).sub(middle).normalize()));
    // it stands outside the globe if there is room, else inside, and changes sides unseen
    if (n.for !== width) Object.assign(n, { for: width, wide: el.offsetWidth, high: el.offsetHeight });
    world.project(state.camera);
    const x = ((world.x + 1) / 2) * width, y = ((1 - world.y) / 2) * height, off = x - ((middle.project(state.camera).x + 1) / 2) * width;
    let left = Math.abs(off) > 24 ? off < 0 : n.left;
    if (left && x - 28 - n.wide < 12) left = false;
    else if (!left && x + 28 + n.wide > width - 12) left = true;
    n.seen = damp(n.seen, left === n.left ? front * s : 0, 12, dt);
    if (left !== n.left && n.seen < 0.04) {
      n.left = left;
      el.style.transform = left ? "translateX(calc(-100% - 3.5rem))" : "";
      el.style.textAlign = left ? "right" : "";
    }
    el.style.opacity = n.seen.toFixed(3);
    names.current[i].box.set(n.left ? x - 28 - n.wide / 2 : x + 28 + n.wide / 2, y - 12 + n.high / 2, n.wide / 2, n.high / 2);
    names.current[i].seen = n.seen;
  });

  return (
    <group ref={group} position={pos} quaternion={quat}>
      <mesh renderOrder={-4}>
        <sphereGeometry args={[place.hq ? 0.045 : 0.04, 16, 16]} />
        <meshBasicMaterial color={place.hq ? "#ffffff" : "#f63131"} transparent />
      </mesh>
      <mesh ref={ring} material={ringMat} renderOrder={-4}>
        <ringGeometry args={[0.05, 0.062, 48]} />
      </mesh>
      <Words position={[0, 0, 0.02]}>
        <div ref={label} className="-mt-3 ml-7 w-max text-white [text-shadow:0_0_10px_#05070f,0_0_4px_#05070f]" style={{ opacity: 0 }}>
          <p className="text-[15px] font-semibold leading-none tracking-[-0.01em]">{place.name}</p>
          <p className="mt-1.5 text-[13px] font-medium leading-[1.25] opacity-75 max-md:w-[8.5rem]">{place.detail}</p>
        </div>
      </Words>
    </group>
  );
}

function Routes({ places, draw }: { places: Place[]; draw: RefObject<number> }) {
  const hq = places.find((p) => p.hq) ?? places[0];
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: arcVert, fragmentShader: arcFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uDraw: { value: 0 }, uTime: { value: 0 } } }),
    [],
  );
  const geos = useMemo(
    () =>
      places
        .filter((p) => p !== hq)
        .map((p) => {
          const a = toVec3(hq.lat, hq.lon, R);
          const b = toVec3(p.lat, p.lon, R);
          const lift = 1 + Math.min(0.45, a.distanceTo(b) * 0.12);
          const mid = a.clone().add(b);
          // antipodal points: lift over the north pole instead of through the core
          if (mid.lengthSq() < 0.01) mid.set(0, 1, 0);
          mid.normalize().multiplyScalar(R * lift);
          const c1 = a.clone().lerp(mid, 0.66).normalize().multiplyScalar(R * lift * 0.92);
          const c2 = b.clone().lerp(mid, 0.66).normalize().multiplyScalar(R * lift * 0.92);
          return new THREE.TubeGeometry(new THREE.CubicBezierCurve3(a, c1, c2, b), 160, 0.0105, 8, false);
        }),
    [places, hq],
  );
  useFrame((state) => {
    mat.uniforms.uDraw.value = draw.current;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return geos.map((g, i) => <mesh key={i} geometry={g} material={mat} renderOrder={-5} />);
}

export function Earth({ places, wave, turn, show, draw, think, pointer, low }: {
  places: Place[];
  /** 0 the studio is in front, 1 all the places are in sight and it turns by itself */
  turn: ProgressRef;
  /** 0 to 1: how much of the land has come up around the studio */
  wave: ProgressRef;
  show: ProgressRef;
  draw: ProgressRef;
  /** 0 to 1: the dots leave and become the mark */
  think: ProgressRef;
  pointer: PointerRef;
  low: boolean;
}) {
  const [ballMat, glowMat] = useMemo(() => {
    const uniforms = { uSun: { value: SUN }, uGone: { value: 0 } };
    return [
      new THREE.ShaderMaterial({ vertexShader: ballVert, fragmentShader: ballFrag, transparent: true, uniforms }),
      new THREE.ShaderMaterial({ vertexShader: glowVert, fragmentShader: glowFrag, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, uniforms }),
    ];
  }, []);
  const canvas = useThree((s) => s.gl.domElement);
  const tip = useRef<THREE.Group>(null), spin = useRef<THREE.Group>(null), body = useRef<THREE.Group>(null);
  /** how far it has turned from there, how fast it does, and the hand on it */
  const hold = useRef({ angle: 0, speed: 0, tip: 0, held: false, x: 0, y: 0, moved: 0 });
  const touch = useRef({ at: new THREE.Vector3(0, 0, 1), felt: 0, x: 0, y: 0 });
  const names = useRef<Name[]>(places.map(() => ({ box: new THREE.Vector4(), seen: 0 })));
  const [studio, all] = useMemo(() => [facing((places.find((p) => p.hq) ?? places[0]).lon + 32), facing(best(places))], [places]);
  const ray = useMemo(() => ({ cast: new THREE.Raycaster(), ball: new THREE.Sphere(), at: new THREE.Vector3(), scale: new THREE.Vector3(), xy: new THREE.Vector2() }), []);

  useEffect(() => {
    // a finger that moves up or down scrolls the page, one that moves sideways turns the globe
    canvas.style.touchAction = "pan-y";
    return () => { canvas.style.cursor = ""; };
  }, [canvas]);

  useFrame((state, dt) => {
    if (!spin.current || !tip.current) return;
    const h = hold.current, k = think.current ?? 0, come = turn.current ?? 0, round = Math.PI * 2;
    if (h.held) h.speed = damp(h.speed, 0, 14, dt);
    else {
      const off = h.angle - round * Math.round(h.angle / round), near = Math.exp(-((off / 0.42) ** 2));
      h.speed = damp(h.speed, -THREE.MathUtils.lerp(QUICK, SLOW, near) * smooth(0.7, 1, come), 1.1, dt);
      h.angle += h.speed * dt;
      h.tip = damp(h.tip, 0, 0.7, dt);
      // on the way back to the city the studio comes to the front again
      if (come < 0.6) h.angle -= off * (1 - Math.exp(-5 * dt));
    }
    spin.current.rotation.y = THREE.MathUtils.lerp(studio, all, come) + h.angle;
    tip.current.rotation.x = LEAN + h.tip;
    ballMat.uniforms.uGone.value = smooth(0.04, 0.34, k);
    if (body.current) body.current.visible = k < 0.36;

    // where the pointer touches the ground. It is felt while it moves
    const t = touch.current, px = pointer.current?.x ?? 0, py = pointer.current?.y ?? 0;
    const moving = Math.hypot(px - t.x, py - t.y) > 0.0005;
    t.x = px; t.y = py;
    let on = false;
    if (moving || t.felt > 0.01) {
      spin.current.getWorldPosition(ray.ball.center);
      ray.ball.radius = R * spin.current.getWorldScale(ray.scale).x;
      ray.cast.setFromCamera(ray.xy.set(px, py), state.camera);
      on = !!ray.cast.ray.intersectSphere(ray.ball, ray.at);
      if (on) t.at.lerp(spin.current.worldToLocal(ray.at).normalize(), 1 - Math.exp(-11 * dt)).normalize();
    }
    t.felt = damp(t.felt, on && (moving || h.held) ? 1 : 0, moving && on ? 7 : 1.3, dt);
  });

  const free = () => (show.current ?? 0) > 0.5;
  const take = (e: ThreeEvent<PointerEvent>) => {
    if (!free() || e.button) return;
    (e.target as Element).setPointerCapture(e.pointerId);
    Object.assign(hold.current, { held: true, x: e.clientX, y: e.clientY, speed: 0 });
    canvas.style.cursor = "grabbing";
  };
  const drag = (e: ThreeEvent<PointerEvent>) => {
    const h = hold.current;
    if (!h.held) { canvas.style.cursor = free() ? "grab" : ""; return; }
    // the ground stays under the hand: half the globe is about as wide as three quarters of the window's height
    const by = 2.7 / Math.min(canvas.clientHeight, canvas.clientWidth), dx = (e.clientX - h.x) * by, now = e.nativeEvent.timeStamp;
    h.angle += dx;
    const dt = Math.min(0.1, Math.max(0.004, (now - h.moved) / 1000));
    h.speed = THREE.MathUtils.clamp(h.speed * 0.6 + (dx / dt) * 0.4, -5, 5);
    if (e.pointerType === "mouse") h.tip = THREE.MathUtils.clamp(h.tip + (e.clientY - h.y) * by * 0.7, -TIP, TIP);
    Object.assign(h, { x: e.clientX, y: e.clientY, moved: now });
  };
  const drop = () => { hold.current.held = false; canvas.style.cursor = ""; };

  return (
    <>
      <group ref={tip} rotation={[LEAN, 0, -0.12]}>
        <group ref={spin} rotation-y={studio}>
          <group ref={body}>
            <mesh material={ballMat} renderOrder={-7} onPointerDown={take} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop} onLostPointerCapture={drop} onPointerOut={() => { if (!hold.current.held) canvas.style.cursor = ""; }}>
              <sphereGeometry args={[R * 0.998, low ? 64 : 96, low ? 40 : 64]} />
            </mesh>
            <Routes places={places} draw={draw} />
            {places.map((p, i) => <Marker key={p.name} place={p} show={show} names={names} i={i} />)}
          </group>
        </group>
        <mesh material={glowMat} scale={1.14} renderOrder={-8}>
          <sphereGeometry args={[R, 64, 64]} />
        </mesh>
      </group>
      <Dots think={think} wave={wave} show={show} globe={spin} places={places} sun={SUN} radius={R} pointer={pointer} touch={touch} names={names} low={low} />
    </>
  );
}
