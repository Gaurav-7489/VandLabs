"use client";
/* eslint-disable react-hooks/immutability -- three.js uniforms and cameras are mutated every frame by design */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { gsap } from "gsap";
import { scene, SHAPES, type Palette, type Shape } from "@/lib/scene";
import { cloudShape, coreShape, markShape, mulberry32, ringsShape, splitShape, terrainShape } from "./shapes";

const vertex = /* glsl */ `
attribute vec3 aCloud;
attribute vec3 aMark;
attribute vec3 aCore;
attribute vec3 aSplit;
attribute vec3 aTerrain;
attribute vec3 aRings;
attribute vec4 aRand;

uniform float uW[6];
uniform float uTime;
uniform float uChaos;
uniform float uSize;
uniform float uScale;
uniform float uAlpha;
uniform vec3 uMouse;
uniform float uMouseStrength;
uniform vec3 uColA;
uniform vec3 uColB;
uniform float uSplit;
uniform float uAccentShare;

varying vec3 vColor;
varying float vAlpha;

// Ashima simplex noise (MIT)
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}

void main(){
  float t = uTime;

  vec3 terrain = aTerrain;
  terrain.y += sin(terrain.x * 0.45 + t * 0.7) * 0.45 + cos(terrain.z * 0.38 + t * 0.5) * 0.45
             + snoise(vec3(terrain.xz * 0.12, t * 0.08)) * 0.6;

  // The logo holds still: no wobble, only the slow shared drift below.
  vec3 pos = aCloud * uW[0] + aMark * uW[1] + aCore * uW[2] + aSplit * uW[3]
           + terrain * uW[4] + aRings * uW[5];

  // gentle turbulence, a little stronger while morphing; almost none on the logo
  vec3 q = pos * 0.32 + vec3(0.0, 0.0, t * 0.08);
  vec3 n = vec3(snoise(q), snoise(q + 17.1), snoise(q + 41.7));
  float amp = (0.04 + uChaos * 0.9 + uW[0] * 0.3) * (1.0 - uW[1] * 0.85);
  pos += n * amp;

  // pointer repulsion
  vec3 d = pos - uMouse;
  float dist = length(d.xy);
  float push = smoothstep(1.4, 0.0, dist) * uMouseStrength * 0.6 * (1.0 - uW[1]);
  pos.xy += normalize(d.xy + 0.0001) * push * 0.75;
  pos.z += push * 0.6;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  // particles shrink with the shape, so a small shape looks like a scaled copy, not a brighter blob
  float size = uSize * uScale * (0.55 + aRand.y * 1.05) * (1.0 + push * 0.6);
  gl_PointSize = size / -mv.z;

  float accent = step(1.0 - uAccentShare, aRand.z);
  float pick = mix(accent, aRand.w, uSplit);
  vColor = mix(uColA, uColB, pick);
  // slow shimmer, switched off on the logo so it stays crisp
  float twinkle = mix(0.75 + 0.25 * sin(t * (0.6 + aRand.x * 1.2) + aRand.y * 40.0), 1.0, uW[1]);
  float fog = smoothstep(-48.0, -10.0, mv.z);
  vAlpha = uAlpha * twinkle * fog;
}
`;

const fragment = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a = pow(a, 1.7);
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a * vAlpha);
}
`;

const PALETTES: Record<Palette, { a: string; b: string; split: number; share: number }> = {
  brand: { a: "#B4BDC9", b: "#92BCDD", split: 0, share: 0.16 },
  studio: { a: "#ECEDEE", b: "#92BCDD", split: 0, share: 0.38 },
  intel: { a: "#BAD6EF", b: "#92BCDD", split: 0, share: 0.42 },
  split: { a: "#92BCDD", b: "#BAD6EF", split: 1, share: 0 },
};

/** Overall brightness of the field relative to a section's requested alpha. */
const INTENSITY = 0.55;

/** How much each shape spins idly and how strongly it follows the pointer. */
const MOTION: Record<Shape, { spin: number; tilt: number }> = {
  cloud: { spin: 0.6, tilt: 0.6 },
  mark: { spin: 0, tilt: 0.25 },
  core: { spin: 0.5, tilt: 0.6 },
  split: { spin: 0.2, tilt: 0.8 },
  terrain: { spin: 0, tilt: 0.25 },
  rings: { spin: 0.2, tilt: 0.5 },
};

function Particles({ count, reduced }: { count: number; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { camera, size, invalidate } = useThree();
  const mouse = useRef({ x: 0, y: 0, active: 0 });
  const motion = useRef({ spin: 1, tilt: 1 });

  const geometry = useMemo(() => {
    const r = mulberry32(7);
    const g = new THREE.BufferGeometry();
    const rand = new Float32Array(count * 4);
    const side = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      rand[i * 4] = r();
      rand[i * 4 + 1] = r();
      rand[i * 4 + 2] = r();
      rand[i * 4 + 3] = i % 2;
      side[i] = i % 2;
    }
    const cloud = cloudShape(count, r);
    g.setAttribute("position", new THREE.BufferAttribute(cloud, 3));
    g.setAttribute("aCloud", new THREE.BufferAttribute(cloud, 3));
    g.setAttribute("aMark", new THREE.BufferAttribute(markShape(count, r), 3));
    g.setAttribute("aCore", new THREE.BufferAttribute(coreShape(count, r), 3));
    g.setAttribute("aSplit", new THREE.BufferAttribute(splitShape(count, r, side), 3));
    g.setAttribute("aTerrain", new THREE.BufferAttribute(terrainShape(count, r), 3));
    g.setAttribute("aRings", new THREE.BufferAttribute(ringsShape(count, r), 3));
    g.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 60);
    return g;
  }, [count]);

  const material = useMemo(() => {
    const start = scene.get();
    const w = SHAPES.map((s) => (s === start.shape ? 1 : 0));
    const p = PALETTES[start.palette];
    return new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uW: { value: w },
        uTime: { value: 0 },
        uChaos: { value: 0 },
        uSize: { value: 60 },
        uScale: { value: 1 },
        uAlpha: { value: start.alpha * INTENSITY },
        uMouse: { value: new THREE.Vector3(99, 99, 0) },
        uMouseStrength: { value: 0 },
        uColA: { value: new THREE.Color(p.a) },
        uColB: { value: new THREE.Color(p.b) },
        uSplit: { value: p.split },
        uAccentShare: { value: p.share },
      },
    });
  }, []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  // React to scene changes.
  useEffect(() => {
    const u = material.uniforms;
    const weights: Record<string, number> = {};
    (u.uW.value as number[]).forEach((v, i) => (weights[`w${i}`] = v));
    const apply = (target: ReturnType<typeof scene.get>, { duration }: { duration: number }) => {
      const d = reduced ? 0 : duration;
      const idx = SHAPES.indexOf(target.shape);
      const to: Record<string, number> = {};
      SHAPES.forEach((_, i) => (to[`w${i}`] = i === idx ? 1 : 0));
      gsap.killTweensOf(weights);
      gsap.to(weights, {
        ...to,
        duration: d,
        ease: "power3.inOut",
        onUpdate: () => {
          const arr = u.uW.value as number[];
          for (let i = 0; i < SHAPES.length; i++) arr[i] = weights[`w${i}`];
          invalidate();
        },
      });
      if (d > 0) {
        gsap.killTweensOf(u.uChaos);
        gsap.timeline().to(u.uChaos, { value: 0.3, duration: d * 0.4, ease: "power2.out" }).to(u.uChaos, { value: 0, duration: d * 0.7, ease: "power2.inOut" });
      }
      const p = PALETTES[target.palette];
      const ca = new THREE.Color(p.a);
      const cb = new THREE.Color(p.b);
      gsap.to(u.uColA.value, { r: ca.r, g: ca.g, b: ca.b, duration: d * 0.8 });
      gsap.to(u.uColB.value, { r: cb.r, g: cb.g, b: cb.b, duration: d * 0.8 });
      gsap.to(u.uSplit, { value: p.split, duration: d * 0.8 });
      gsap.to(u.uAccentShare, { value: p.share, duration: d * 0.8 });
      // The field is background: overall brightness is capped well below the text, and it
      // dims while morphing so particles travelling between shapes never cross text brightly.
      const wide = size.width >= 1024;
      const s = wide ? target.scale : Number.isNaN(target.ms) ? target.scale * (size.width < 768 ? 0.68 : 0.85) : target.ms;
      const alpha = target.alpha * INTENSITY * (size.width < 768 ? 0.8 : 1);
      gsap.killTweensOf(u.uAlpha);
      if (d > 0) gsap.timeline().to(u.uAlpha, { value: alpha * 0.25, duration: d * 0.3, ease: "power2.out" }).to(u.uAlpha, { value: alpha, duration: d * 0.7, ease: "power2.inOut" });
      else u.uAlpha.value = alpha;
      if (group.current) {
        // On narrow screens shapes that sit beside text on desktop move above it instead.
        const y = wide ? target.y : Number.isNaN(target.my) ? target.y * 0.6 + (target.x !== 0 ? 3.2 : 0) : target.my;
        gsap.to(group.current.position, { x: wide ? target.x : 0, y, duration: d, ease: "power3.inOut" });
        gsap.to(group.current.scale, { x: s, y: s, z: s, duration: d, ease: "power3.inOut" });
      }
      gsap.to(motion.current, { ...MOTION[target.shape], duration: d });
    };
    apply(scene.get(), { duration: 0 });
    return scene.subscribe(apply);
  }, [material, reduced, size.width, invalidate]);

  // Pointer, in normalised device coordinates.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
      mouse.current.active = e.pointerType === "mouse" ? 1 : 0.6;
    };
    const onLeave = () => (mouse.current.active = 0);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);
  const tilt = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    const u = material.uniforms;
    const g = group.current;
    if (!g) return;
    if (!reduced) u.uTime.value += Math.min(delta, 0.05);
    const m = mouse.current;
    // ease the tilt
    tilt.current.x = THREE.MathUtils.damp(tilt.current.x, m.y * 0.12 * motion.current.tilt, 2.5, delta);
    tilt.current.y = THREE.MathUtils.damp(tilt.current.y, m.x * 0.22 * motion.current.tilt, 2.5, delta);
    const lenis = (window as unknown as { __lenis?: { velocity: number } }).__lenis;
    const v = lenis ? Math.max(-40, Math.min(40, lenis.velocity)) : 0;
    g.rotation.x = tilt.current.x + v * 0.0008;
    g.rotation.y = tilt.current.y + (reduced ? 0 : Math.sin(u.uTime.value * 0.08) * 0.25 * motion.current.spin);

    // pointer in the group's local space
    ndc.set(m.x, m.y);
    ray.setFromCamera(ndc, state.camera);
    if (ray.ray.intersectPlane(plane, hit)) {
      g.worldToLocal(hit);
      (u.uMouse.value as THREE.Vector3).lerp(hit, 0.2);
    }
    u.uMouseStrength.value += (m.active - u.uMouseStrength.value) * 0.06;
    u.uScale.value = g.scale.x;
  });

  // Fit the camera so the main shapes always fit the width of the screen.
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    const needWidth = 8.2;
    const z = Math.max(12, needWidth / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * aspect));
    cam.position.set(0, 0, z);
    cam.updateProjectionMatrix();
    const dpr = Math.min(window.devicePixelRatio, 1.5);
    material.uniforms.uSize.value = (size.width < 768 ? 64 : 78) * dpr * (z / 12);
    invalidate();
  }, [camera, size.width, size.height, material, invalidate]);

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}

export default function Field({ low, reduced }: { low: boolean; reduced: boolean }) {
  const count = low ? 6000 : 16000;
  return (
    <Canvas
      camera={{ fov: 40, near: 0.1, far: 120, position: [0, 0, 12] }}
      dpr={[1, low ? 1.1 : 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance", stencil: false }}
      frameloop={reduced ? "demand" : "always"}
      eventSource={undefined}
      style={{ pointerEvents: "none" }}
    >
      <Particles count={count} reduced={reduced} />
      {!low && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.32} luminanceThreshold={0.25} luminanceSmoothing={0.4} radius={0.6} />
        </EffectComposer>
      )}
    </Canvas>
  );
}

