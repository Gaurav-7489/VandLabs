"use client";

/**
 * Worldwide: a scroll-driven flight from a dawn sky, up through the clouds, into space, where
 * the Earth turns with routes from the studio to each client location.
 *
 *   progress 0.00–0.20  inside the sky, clouds drifting at eye level
 *   progress 0.15–0.70  the camera climbs: clouds fall away, the sky fades to space
 *   progress 0.45–0.85  the Earth comes down into frame
 *   progress 0.70–0.95  markers light up and routes draw
 *
 * Everything moves through refs in useFrame: scrolling never re-renders React.
 */

import { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Cloud, Clouds, Html, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { Gather } from "./Gather";
import { NewarkMap } from "./NewarkMap";
import { SceneCanvas, damp, smooth, type PointerRef, type ProgressRef } from "./shared";
import type { Place } from "@/lib/content";

const R = 2; // globe radius
const SUN = new THREE.Vector3(1, 0.35, 0.75).normalize();

function toVec3(lat: number, lon: number, r: number) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

/* ---------------------------------------------------------------- sky */

const skyVert = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const skyFrag = /* glsl */ `
uniform float uSpace;
uniform float uDay;
uniform vec3 uSun;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 horizon = vec3(0.70, 0.80, 0.96);
  vec3 low = vec3(0.36, 0.53, 0.88);
  vec3 mid = vec3(0.10, 0.22, 0.56);
  vec3 zenith = vec3(0.015, 0.045, 0.17);
  vec3 col = mix(horizon, low, smoothstep(-0.02, 0.12, h));
  col = mix(col, mid, smoothstep(0.08, 0.35, h));
  col = mix(col, zenith, smoothstep(0.35, 0.95, h));
  // haze below the horizon
  col = mix(col, vec3(0.20, 0.31, 0.56), (1.0 - smoothstep(-0.4, 0.0, h)));
  float s = max(dot(d, normalize(uSun)), 0.0);
  col += vec3(1.0, 0.93, 0.82) * pow(s, 220.0) * 2.0;
  col += vec3(0.85, 0.88, 1.0) * pow(s, 8.0) * 0.22;
  col = mix(col, vec3(0.0020, 0.0024, 0.0040), uSpace);
  // the day version of the climb: a pale sky over the city, clear blue, then space
  vec3 pale = mix(vec3(0.82, 0.90, 1.0), vec3(0.52, 0.72, 1.0), smoothstep(-0.1, 0.6, h));
  vec3 blue = mix(vec3(0.42, 0.64, 1.0), vec3(0.16, 0.38, 0.95), smoothstep(-0.3, 0.6, h));
  col = mix(mix(col, blue, smoothstep(0.0, 0.5, uDay)), pale, smoothstep(0.4, 1.0, uDay));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

function SkyDome({ space, day }: { space: { current: number }; day: { current: number } }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVert,
        fragmentShader: skyFrag,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: { uSpace: { value: 0 }, uDay: { value: 0 }, uSun: { value: new THREE.Vector3(0.35, 0.04, -1) } },
      }),
    [],
  );
  useFrame(() => {
    mat.uniforms.uSpace.value = space.current;
    mat.uniforms.uDay.value = day.current;
  });
  return (
    <mesh material={mat} renderOrder={-1}>
      <sphereGeometry args={[80, 32, 32]} />
    </mesh>
  );
}

/** Small seeded generator so the star field is the same on every render. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Stars({ space, day }: { space: { current: number }; day: { current: number } }) {
  const geo = useMemo(() => {
    const n = 1800;
    const pos = new Float32Array(n * 3);
    const rand = seeded(7);
    for (let i = 0; i < n; i++) {
      const z = rand() * 2 - 1;
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(1 - z * z);
      const v = new THREE.Vector3(r * Math.cos(a), z, r * Math.sin(a)).multiplyScalar(45 + rand() * 20);
      pos.set([v.x, v.y, v.z], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const mat = useMemo(
    () => new THREE.PointsMaterial({ color: "#f2f0ea", size: 0.14, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false }),
    [],
  );
  useFrame(() => {
    mat.opacity = space.current * 0.85 * (1 - Math.min(1, day.current * 2.2));
  });
  return <points geometry={geo} material={mat} />;
}

/* ---------------------------------------------------------------- earth */

const earthVert = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorld;
void main() {
  vUv = uv;
  vNormal = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const earthFrag = /* glsl */ `
uniform sampler2D uDay;
uniform sampler2D uNight;
uniform sampler2D uSpec;
uniform float uLight;
uniform float uGone;
uniform vec3 uSun;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorld;
void main() {
  // when its lights have left, the ground goes out in small tiles, the west first
  float left = 1.0;
  if (uGone > 0.0) {
    vec2 tile = floor(vUv * vec2(300.0, 150.0));
    left = fract(sin(dot(tile, vec2(12.9898, 78.233))) * 43758.5453) - (uGone * 1.62 - vUv.x * 0.6);
    if (left < 0.0) discard;
  }
  vec3 n = normalize(vNormal);
  vec3 v = normalize(cameraPosition - vWorld);
  float d = dot(n, uSun);
  float dayMix = smoothstep(-0.18, 0.22, d);
  vec3 day = texture2D(uDay, vUv).rgb * (0.08 + 1.15 * max(d, 0.0));
  float lights = texture2D(uNight, vUv).r;
  vec3 night = vec3(1.0, 0.55, 0.22) * pow(lights, 1.6) * 2.2;
  vec3 col = mix(night, day, dayMix);
  // sun glint on the oceans
  vec3 h = normalize(uSun + v);
  col += vec3(1.0, 0.88, 0.75) * pow(max(dot(n, h), 0.0), 140.0) * texture2D(uSpec, vUv).r * dayMix * 0.1;
  // thin atmosphere at the limb
  float f = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  col += mix(vec3(0.02, 0.04, 0.1), vec3(0.35, 0.6, 1.0), dayMix) * f * 0.9;
  if (uLight > 0.5) {
    // full daylight: no night side, softer oceans, and the air at the edge melts into the pale sky
    vec3 land = pow(texture2D(uDay, vUv).rgb, vec3(0.66));
    land = max(mix(vec3(dot(land, vec3(0.2126, 0.7152, 0.0722))), land, 1.75), 0.0) * vec3(0.94, 1.0, 0.82);
    land = mix(land, vec3(0.05, 0.19, 0.60), texture2D(uSpec, vUv).r * 0.86);
    col = land * (1.05 + 0.85 * smoothstep(-0.5, 0.9, d)) + vec3(0.015, 0.03, 0.06);
    col += vec3(1.0) * pow(max(dot(n, h), 0.0), 60.0) * texture2D(uSpec, vUv).r * 0.16;
    col = mix(col, vec3(0.62, 0.78, 1.0), clamp(pow(1.0 - max(dot(n, v), 0.0), 2.4) * 0.95, 0.0, 1.0));
  }
  col += (1.0 - smoothstep(0.0, 0.09, left)) * step(0.001, uGone) * (uLight > 0.5 ? vec3(0.1, 0.22, 0.5) : vec3(0.75, 0.36, 0.12));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

const cloudFrag = /* glsl */ `
uniform sampler2D uClouds;
uniform float uLight;
uniform float uGone;
uniform vec3 uSun;
varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorld;
void main() {
  vec3 n = normalize(vNormal);
  float d = dot(n, uSun);
  float a = texture2D(uClouds, vUv).r;
  float lit = 0.06 + max(d, 0.0) * 1.05;
  vec3 col = vec3(1.0, 0.97, 0.94) * lit;
  float seen = smoothstep(0.08, 0.6, a) * (0.15 + 0.8 * smoothstep(-0.25, 0.2, d));
  if (uLight > 0.5) { col = vec3(1.0) * (0.86 + 0.2 * max(d, 0.0)); seen = smoothstep(0.08, 0.6, a) * 0.88; }
  gl_FragColor = vec4(col, seen * (1.0 - uGone));
  #include <colorspace_fragment>
}`;

const glowVert = /* glsl */ `
varying vec3 vN;
void main() {
  vN = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const glowFrag = /* glsl */ `
uniform float uLight;
uniform float uGone;
varying vec3 vN;
void main() {
  float i = pow(max(0.0, 0.62 - dot(vN, vec3(0.0, 0.0, 1.0))), 5.0) * (1.0 - uGone);
  // only outside the disc: once the ground opens, its inside is dark
  if (uGone > 0.0) i = min(i, 0.55) * smoothstep(0.84, 0.93, length(vN.xy));
  gl_FragColor = uLight > 0.5 ? vec4(0.42, 0.65, 1.0, min(0.5, i * 2.6)) : vec4(vec3(0.3, 0.58, 1.0) * i * 2.2, 1.0);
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
uniform float uLight;
varying float vT;
void main() {
  if (vT > uDraw) discard;
  float head = fract(uTime * 0.28);
  float pulse = (1.0 - smoothstep(0.0, 0.12, abs(vT - head)));
  vec3 col = vec3(1.0, 0.22, 0.17) * (0.55 + pulse * 2.5);
  gl_FragColor = vec4(uLight > 0.5 ? mix(vec3(0.80, 0.12, 0.11), vec3(1.0, 0.36, 0.30), pulse) : col, uLight > 0.5 ? 0.95 : 0.5 + pulse * 0.5);
}`;

function Marker({ place, show, light }: { place: Place; show: { current: number }; light: boolean }) {
  const pos = useMemo(() => toVec3(place.lat, place.lon, R), [place.lat, place.lon]);
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize()), [pos]);
  const ring = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);
  const label = useRef<HTMLDivElement>(null);
  const world = useMemo(() => new THREE.Vector3(), []);
  const normal = useMemo(() => new THREE.Vector3(), []);
  const toCam = useMemo(() => new THREE.Vector3(), []);
  const ringMat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f63131", transparent: true, side: THREE.DoubleSide, depthWrite: false }), []);

  useFrame((state) => {
    const s = show.current;
    if (group.current) group.current.scale.setScalar(Math.max(0.0001, s));
    if (ring.current) {
      const t = (state.clock.elapsedTime * 0.7 + (place.hq ? 0 : 0.5)) % 1;
      ring.current.scale.setScalar(1 + t * (place.hq ? 4 : 3));
      ringMat.opacity = (1 - t) * 0.9 * s;
    }
    // fade the label when its point turns to the far side of the globe
    if (label.current && group.current) {
      group.current.getWorldPosition(world);
      normal.copy(world).sub(group.current.parent!.getWorldPosition(toCam)).normalize();
      toCam.copy(state.camera.position).sub(world).normalize();
      const facing = THREE.MathUtils.smoothstep(normal.dot(toCam), 0.05, 0.35);
      label.current.style.opacity = String(facing * s);
      // near the right edge of a narrow screen the label hangs to the left of its point instead
      if (state.size.width < 768) {
        const x = ((world.project(state.camera).x + 1) / 2) * state.size.width;
        const flip = x > state.size.width * 0.55;
        label.current.style.transform = flip ? "translateX(calc(-100% - 2rem))" : "";
        label.current.style.textAlign = flip ? "right" : "";
      }
    }
  });

  return (
    <group ref={group} position={pos} quaternion={quat}>
      <mesh>
        <sphereGeometry args={[place.hq ? 0.045 : 0.035, 16, 16]} />
        <meshBasicMaterial color={place.hq ? "#ffffff" : "#f63131"} />
      </mesh>
      <mesh ref={ring} material={ringMat}>
        <ringGeometry args={[0.05, 0.062, 48]} />
      </mesh>
      <Html position={[0, 0, 0.02]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
        <div ref={label} className={`ml-7 -mt-3 whitespace-nowrap ${light ? "bg-[#f1f5ff]/90 px-3 py-2 text-[#0c1230]" : "text-white"}`} style={{ opacity: 0, transition: "opacity .2s" }}>
          <p className="text-[15px] font-semibold leading-none tracking-[-0.01em]">{place.name}</p>
          <p className="mt-1.5 text-[13px] font-medium leading-[1.25] opacity-75 max-md:w-[8.5rem] max-md:whitespace-normal">{place.detail}</p>
        </div>
      </Html>
    </group>
  );
}

function Routes({ places, draw, light }: { places: Place[]; draw: { current: number }; light: boolean }) {
  const hq = places.find((p) => p.hq) ?? places[0];
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: arcVert,
        fragmentShader: arcFrag,
        transparent: true,
        depthWrite: false,
        blending: light ? THREE.NormalBlending : THREE.AdditiveBlending,
        uniforms: { uDraw: { value: 0 }, uTime: { value: 0 }, uLight: { value: light ? 1 : 0 } },
      }),
    [light],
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
          return new THREE.TubeGeometry(new THREE.CubicBezierCurve3(a, c1, c2, b), 160, 0.009, 8, false);
        }),
    [places, hq],
  );
  useFrame((state) => {
    mat.uniforms.uDraw.value = draw.current;
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return (
    <>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} material={mat} />
      ))}
    </>
  );
}

function Earth({ places, show, draw, think, pointer, reduced, low, light }: { light: boolean; places: Place[]; show: { current: number }; draw: { current: number }; think: ProgressRef; pointer: PointerRef; reduced: boolean; low: boolean }) {
  const [day, night, spec, clouds] = useTexture([
    "/textures/earth-day.webp",
    "/textures/earth-night.webp",
    "/textures/earth-specular.webp",
    "/textures/earth-clouds.webp",
  ]);
  day.colorSpace = THREE.SRGBColorSpace;
  day.anisotropy = 8;

  const earthMat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: earthVert, fragmentShader: earthFrag, uniforms: { uDay: { value: day }, uNight: { value: night }, uSpec: { value: spec }, uLight: { value: light ? 1 : 0 }, uGone: { value: 0 }, uSun: { value: SUN } } }),
    [day, night, spec, light],
  );
  const cloudMat = useMemo(
    () =>
      new THREE.ShaderMaterial({ vertexShader: earthVert, fragmentShader: cloudFrag, transparent: true, depthWrite: false, uniforms: { uClouds: { value: clouds }, uLight: { value: light ? 1 : 0 }, uGone: { value: 0 }, uSun: { value: SUN } } }),
    [clouds, light],
  );
  const glowMat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: glowVert, fragmentShader: glowFrag, side: THREE.BackSide, transparent: true, blending: light ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, uniforms: { uLight: { value: light ? 1 : 0 }, uGone: { value: 0 } } }),
    [light],
  );

  const ready = useRef(false);
  const spin = useRef<THREE.Group>(null);
  const turned = useRef(0);
  const home = useMemo(() => {
    const hq = places.find((p) => p.hq) ?? places[0];
    const v = toVec3(hq.lat, hq.lon, R);
    return -Math.atan2(v.x, v.z) - 0.55;
  }, [places]);
  const cloudShell = useRef<THREE.Mesh>(null);
  const body = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    // The Earth textures have resolved and the scene is rendering. The splash can reveal.
    if (!ready.current) {
      ready.current = true;
      document.documentElement.dataset.globeReady = "true";
      window.dispatchEvent(new Event("vl:globe-ready"));
    }
    if (reduced) return;
    if (spin.current) {
      // the climb leaves Newark facing the camera; once the Earth is in frame it turns on to the client
      turned.current += dt * 0.085 * show.current;
      if (show.current < 0.02) turned.current = 0;
      spin.current.rotation.y = home + turned.current;
    }
    if (cloudShell.current) cloudShell.current.rotation.y += dt * 0.012;
    const k = think.current ?? 0;
    earthMat.uniforms.uGone.value = smooth(0.05, 0.4, k);
    cloudMat.uniforms.uGone.value = smooth(0, 0.14, k);
    glowMat.uniforms.uGone.value = smooth(0.04, 0.3, k);
    if (body.current) body.current.visible = k < 0.42;
  });

  return (
    <>
    <group rotation={[0.38, 0, -0.12]}>
      {/* starts with the studio facing the camera, so the route sweeps over as it turns */}
      <group ref={spin} rotation-y={home}>
        <group ref={body}>
        <mesh material={earthMat}>
          <sphereGeometry args={[R, low ? 48 : 96, low ? 32 : 64]} />
        </mesh>
        <mesh ref={cloudShell} material={cloudMat} scale={1.012}>
          <sphereGeometry args={[R, low ? 32 : 64, low ? 24 : 48]} />
        </mesh>
        <Routes places={places} draw={draw} light={light} />
        {places.map((p) => (
          <Marker key={p.name} place={p} show={show} light={light} />
        ))}
        </group>
      </group>
      <mesh material={glowMat} scale={1.1}>
        <sphereGeometry args={[R, 64, 64]} />
      </mesh>
    </group>
    {!reduced && <Gather think={think} globe={spin} radius={R} pointer={pointer} low={low} light={light} night={night} sea={spec} />}
    </>
  );
}

/* ---------------------------------------------------------------- choreography */

function Flight({ progress, end, near, pointer, places, reduced, low, compact, light }: { progress: ProgressRef; end?: ProgressRef; near: ProgressRef; pointer: PointerRef; places: Place[]; reduced: boolean; low: boolean; compact: boolean; light: boolean }) {
  const space = useRef(1);
  const leave = useRef(compact || reduced ? 1 : 0);
  // by day the sky is pale (1), deepens to blue on the climb, and is pale again around the Earth; 0 at night
  const day = useRef(0);
  const show = useRef(0);
  const draw = useRef(0);
  // the compact globe starts where the flight ends: already in space, with the Earth in frame
  const p = useRef(compact ? 1 : 0);
  const think = useRef(0);
  const cloudLayer = useRef<THREE.Group>(null);
  const globe = useRef<THREE.Group>(null);

  useFrame((state, dt) => {
    // ease toward the scroll position so the flight glides rather than steps
    const target = reduced || compact ? 1 : (progress.current ?? 0);
    p.current = reduced || compact ? 1 : damp(p.current, target, 2.6, dt);
    const k = p.current;

    // hold over the city, then climb: the map falls away as the edge of the Earth comes up from below
    leave.current = smooth(0.27, 0.54, k);
    day.current = light && !compact && !reduced ? 1 - 0.42 * smooth(0.3, 0.46, k) * (1 - smooth(0.5, 0.72, k)) : 0;
    // at the end its lights leave it (Gather), and with them the places and the route
    think.current = reduced || compact ? 0 : damp(think.current, end?.current ?? 0, 3.4, dt);
    const stay = 1 - smooth(0, 0.09, think.current);
    show.current = smooth(0.6, 0.7, k) * stay;
    draw.current = smooth(0.62, 0.84, k) * stay;

    if (cloudLayer.current) {
      const climb = smooth(0.29, 0.58, k);
      cloudLayer.current.position.y = THREE.MathUtils.lerp(13, -17, climb);
      cloudLayer.current.visible = climb > 0.01 && climb < 0.99;
    }
    if (globe.current) {
      const arrive = smooth(0.34, 0.66, k);
      const e = 1 - Math.pow(1 - arrive, 2);
      globe.current.position.y = THREE.MathUtils.lerp(-8.6, state.size.width < state.size.height ? 1.4 : 0, e);
      globe.current.scale.setScalar(THREE.MathUtils.lerp(2.3, state.size.width > state.size.height ? 1.14 : 1, e));
      // nothing shares the screen with it now, so it has the middle
      globe.current.position.x = 0;
      globe.current.visible = arrive > 0;
      globe.current.rotation.x = damp(globe.current.rotation.x, -(pointer.current?.y ?? 0) * 0.12, 2, dt);
      globe.current.rotation.y = damp(globe.current.rotation.y, (pointer.current?.x ?? 0) * 0.2, 2, dt);
    }
    const cam = state.camera;
    // narrow screens: step back far enough that the whole globe fits the width
    const aspect = state.size.width / state.size.height;
    const fit = Math.max(8.6, 2.55 / (Math.tan(THREE.MathUtils.degToRad(20)) * aspect));
    cam.position.z = THREE.MathUtils.lerp(7.6, fit, smooth(0.36, 0.7, k));
    cam.position.x = damp(cam.position.x, (pointer.current?.x ?? 0) * 0.25, 2, dt);
    cam.lookAt(0, 0, 0);
  });

  const cloud = light ? "#ffffff" : "#6f8ad0";
  return (
    <>
      <SkyDome space={space} day={day} />
      <Stars space={space} day={day} />

      {/* fallback for any pixel the sky dome does not cover */}
      <color attach="background" args={["#03060f"]} />

      {/* moonlight for the cloud layer, from behind the viewer so the faces we see are lit */}
      <ambientLight intensity={light ? 2.1 : 0.5} color={light ? "#dbe6ff" : "#5f7fd0"} />
      <directionalLight position={[5, 4, 8]} intensity={0.9} color="#8fa9ea" />
      <directionalLight position={[-6, 2, 4]} intensity={0.7} color="#8fb0ff" />

      {/* a sea of cloud below the horizon, puffs in the distance and a ceiling above that the camera climbs through */}
      {!compact && (
      <group ref={cloudLayer}>
        <Suspense fallback={null}>
        <Clouds material={THREE.MeshLambertMaterial} texture="/textures/cloud.webp" limit={low ? 160 : 300}>
          {/* the sea of cloud, horizon to foreground */}
          <Cloud seed={1} segments={low ? 26 : 50} bounds={[40, 1.2, 12]} volume={10} position={[0, -4.2, -10]} color={cloud} fade={80} speed={0.05} />
          <Cloud seed={4} segments={low ? 10 : 18} bounds={[16, 0.8, 4]} volume={6} position={[0, -3.6, 1]} color={cloud} fade={40} speed={0.07} />
          {/* towers on the horizon, lit by the low sun */}
          <Cloud seed={2} segments={low ? 8 : 14} bounds={[6, 2.4, 2]} volume={7} position={[-12, -1.6, -24]} color={cloud} fade={80} speed={0.04} />
          <Cloud seed={3} segments={low ? 8 : 14} bounds={[8, 2.6, 2]} volume={8} position={[14, -1.4, -26]} color={cloud} fade={80} speed={0.04} />
          {/* a thin ceiling the camera climbs through */}
          <Cloud seed={5} segments={low ? 10 : 18} bounds={[24, 0.5, 10]} volume={6} position={[0, 5.4, -2]} color={cloud} fade={40} speed={0.06} opacity={0.7} />
          <Cloud seed={6} segments={low ? 5 : 8} bounds={[4, 0.6, 1.5]} volume={3} position={[-5.5, 2.4, 2]} color={cloud} fade={20} speed={0.1} opacity={0.6} />
        </Clouds>
        </Suspense>
      </group>
      )}

      {!compact && !reduced && <NewarkMap near={near} leave={leave} pointer={pointer} low={low} light={light} />}

      <group ref={globe} position-y={-8.6}>
        <Suspense fallback={null}>
          <Earth places={places} show={show} draw={draw} think={think} pointer={pointer} reduced={reduced} low={low} light={light} />
        </Suspense>
      </group>
    </>
  );
}

type Props = {
  progress: ProgressRef;
  /** 0 to 1: the lights of the Earth gather into the mark */
  end?: ProgressRef;
  /** 1 once the opening has reached the map of the city */
  near: ProgressRef;
  pointer: PointerRef;
  places: Place[];
  active: boolean;
  reduced: boolean;
  low: boolean;
  /** the day version of the city and the climb */
  light?: boolean;
  /** a framed globe already in space (no sky, no clouds, no flight) */
  compact?: boolean;
};

export default function GlobeScene({ progress, end, near, pointer, places, active, reduced, low, compact = false, light = false }: Props) {
  return (
    <SceneCanvas
      active={active}
      reduced={reduced}
      low={low}
      className="absolute inset-0"
      camera={{ position: [0, 0, 7.6], fov: 40 }}
      label={compact ? "The Earth turning, with a route from the VandLabs studio in Newark, Delaware, to each client location." : "A map of Newark, Delaware, drawn street by street. The view climbs from the city up into space, where the Earth turns with a route from the VandLabs studio in Newark, Delaware, to each client location. At last the lights of its cities gather into the VandLabs mark."}
    >
      <Suspense fallback={null}>
        <Flight progress={progress} end={end} near={near} pointer={pointer} places={places} reduced={reduced} low={low} compact={compact} light={light} />
      </Suspense>
    </SceneCanvas>
  );
}
