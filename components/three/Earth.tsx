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
import { BEAT, Dots, toVec3 } from "./Dots";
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
  // it glows blue from its middle, and a thin light lies on its rim
  vec3 col = mix(vec3(0.0036, 0.0060, 0.0180), vec3(0.0085, 0.0260, 0.1500), pow(1.0 - rim, 2.6));
  col += mix(vec3(0.008, 0.016, 0.050), vec3(0.060, 0.150, 0.560), smoothstep(-0.7, 0.7, d)) * pow(rim, 5.0) * 0.42;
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
  float i = pow(clamp(-vN.z * 1.4, 0.0, 1.0), 3.0) * (0.55 + 0.45 * smoothstep(-0.6, 0.7, dot(normalize(vOut), uSun)));
  gl_FragColor = vec4(vec3(0.017, 0.042, 0.190) * i * (1.0 - uGone), 1.0);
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

/** the white tag above a place: how far over its point it stands, and how near to the edge of the window it may come */
const OVER = 17, EDGE = 12;

/** One place: a point on the ground, a ring that runs out from it, and a white tag above it that points at it. */
function Marker({ place, show }: { place: Place; show: RefObject<number> }) {
  const pos = useMemo(() => toVec3(place.lat, place.lon, R), [place.lat, place.lon]);
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize()), [pos]);
  const ring = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);
  const label = useRef<HTMLDivElement>(null);
  /** how well the tag is seen, and its width (for this width of the window) */
  const tag = useRef({ seen: 0, wide: 0, for: 0 });
  const [world, middle, toCam, out] = useMemo(() => Array.from({ length: 4 }, () => new THREE.Vector3()), []);
  const ringMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f63131", transparent: true, side: THREE.DoubleSide, depthWrite: false }), []);

  useFrame((state, dt) => {
    const s = show.current, g = group.current, el = label.current, n = tag.current, { width } = state.size;
    if (!g) return;
    g.scale.setScalar(Math.max(0.0001, s));
    if (ring.current) {
      const t = (state.clock.elapsedTime * BEAT) % 1;
      ring.current.scale.setScalar(1 + t * 3.2);
      ringMat.opacity = (1 - t) * (1 - t) * 0.5 * s;
    }
    if (!el || (s < 0.01 && n.seen < 0.01)) return;
    // the tag goes when its point turns to the far side of the globe
    g.getWorldPosition(world);
    g.parent!.getWorldPosition(middle);
    toCam.copy(state.camera.position).sub(world).normalize();
    n.seen = damp(n.seen, smooth(0, 0.12, toCam.dot(out.copy(world).sub(middle).normalize())) * s, 12, dt);
    if (n.for !== width) Object.assign(n, { for: width, wide: el.offsetWidth });
    // near the edge of the window it moves over, and its tip stays at the point
    const x = ((world.project(state.camera).x + 1) / 2) * width, half = n.wide / 2;
    const over = Math.max(EDGE + half, Math.min(width - EDGE - half, x)) - x, tip = THREE.MathUtils.clamp(-over, 16 - half, half - 16);
    el.style.setProperty("--tip", `${tip.toFixed(1)}px`);
    el.style.transform = `translate(calc(-50% + ${over.toFixed(1)}px), calc(-100% - ${(OVER - (1 - n.seen) * 7).toFixed(1)}px)) scale(${(0.86 + n.seen * 0.14).toFixed(3)})`;
    el.style.opacity = n.seen.toFixed(3);
  });

  return (
    <group ref={group} position={pos} quaternion={quat}>
      {/* a red ball in a white rim: the rim is the inside of a larger one */}
      <mesh position-z={0.03} renderOrder={-4}>
        <sphereGeometry args={[0.05, 20, 20]} />
        <meshBasicMaterial color="#ffffff" side={THREE.BackSide} transparent />
      </mesh>
      <mesh position-z={0.03} renderOrder={-3}>
        <sphereGeometry args={[0.034, 20, 20]} />
        <meshBasicMaterial color="#f63131" transparent />
      </mesh>
      <mesh ref={ring} material={ringMat} renderOrder={-5}>
        <circleGeometry args={[0.052, 48]} />
      </mesh>
      <Words position={[0, 0, 0.02]}>
        <div ref={label} className="globe-tag" style={{ opacity: 0 }}>
          <p>{place.name}</p>
          <p>{place.detail}</p>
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
            {places.map((p) => <Marker key={p.name} place={p} show={show} />)}
          </group>
        </group>
        <mesh material={glowMat} scale={1.3} renderOrder={-8}>
          <sphereGeometry args={[R, 64, 64]} />
        </mesh>
      </group>
      <Dots think={think} wave={wave} show={show} globe={spin} places={places} sun={SUN} radius={R} pointer={pointer} touch={touch} low={low} />
    </>
  );
}
