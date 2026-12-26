"use client";

import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { AdaptiveDpr, Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";

export type ProgressRef = RefObject<number>;
export type PointerRef = RefObject<{ x: number; y: number }>;

export const COLORS = {
  ink: new THREE.Color("#000000"),
  blue: new THREE.Color("#f63131"),
  cyan: new THREE.Color("#ff7a6e"),
  silver: new THREE.Color("#c9ced6"),
};

/** Studio lighting built from local Lightformers: real reflections, no remote HDR files. */
export function StudioEnvironment() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#000000"]} />
      <Lightformer form="rect" intensity={2.2} color="#e8eef8" position={[0, 5, -4]} scale={[10, 1.2, 1]} />
      <Lightformer form="rect" intensity={1.2} color="#f63131" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
      <Lightformer form="rect" intensity={1.0} color="#ff7a6e" position={[6, -1, 1]} rotation-y={-Math.PI / 2} scale={[5, 1.5, 1]} />
      <Lightformer form="ring" intensity={0.8} color="#ffffff" position={[0, -4, 3]} scale={3} />
    </Environment>
  );
}

/** Pauses rendering when not visible and keeps the renderer in sync with the requested loop. */
function LoopController({ active, reduced }: { active: boolean; reduced: boolean }) {
  const { setFrameloop, invalidate } = useThree();
  useEffect(() => {
    setFrameloop(reduced ? "demand" : active ? "always" : "never");
    if (!reduced) return;
    // a handful of frames so environment maps and damped values settle into the still frame
    let n = 0;
    const id = window.setInterval(() => {
      invalidate();
      if (++n > 6) window.clearInterval(id);
    }, 60);
    return () => window.clearInterval(id);
  }, [active, reduced, setFrameloop, invalidate]);
  return null;
}

export type SceneCanvasProps = {
  active: boolean;
  reduced: boolean;
  low: boolean;
  camera?: { position: [number, number, number]; fov: number };
  children: ReactNode;
  className?: string;
  label: string;
  /** The canvas itself is moved and scaled by its page: measure its own size, not the scaled one. */
  carried?: boolean;
  /** How bright colours are brought to the screen. The default is filmic. */
  tone?: THREE.ToneMapping;
};

/**
 * Shared canvas: adaptive DPR, performance-based degradation, paused off-screen.
 * The canvas is decorative; the meaning of each scene is described in surrounding text.
 */
export function SceneCanvas({ active, reduced, low, camera, children, className, label, carried, tone = THREE.ACESFilmicToneMapping }: SceneCanvasProps) {
  const [dpr, setDpr] = useState<[number, number]>(low ? [1, 1.25] : [1, 1.75]);
  return (
    <div className={className} role="img" aria-label={label}>
      <Canvas
        dpr={dpr}
        gl={{ antialias: !low, alpha: true, powerPreference: "high-performance", stencil: false }}
        camera={{ position: camera?.position ?? [0, 0, 9], fov: camera?.fov ?? 35, near: 0.1, far: 100 }}
        onCreated={({ gl }) => {
          gl.toneMapping = tone;
          gl.toneMappingExposure = 1.05;
          gl.setClearColor(0x000000, 0);
        }}
        frameloop={reduced ? "demand" : "always"}
        resize={carried ? { offsetSize: true, scroll: false } : undefined}
      >
        <LoopController active={active} reduced={reduced} />
        <PerformanceMonitor onDecline={() => setDpr([0.75, 1])} onIncline={() => setDpr(low ? [1, 1.25] : [1, 1.75])} />
        <AdaptiveDpr pixelated={false} />
        {children}
      </Canvas>
    </div>
  );
}

/** GLSL simplex-ish noise helpers shared by shaders. */
export const NOISE_GLSL = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

export const damp = THREE.MathUtils.damp;
export const smooth = (a: number, b: number, t: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
