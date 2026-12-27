"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { holdContext } from "@/lib/contexts";
import { useTurn } from "@/lib/hooks";
import { Canvas, useThree } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";

export type ProgressRef = RefObject<number>;
export type PointerRef = RefObject<{ x: number; y: number }>;

export const COLORS = {
  ink: new THREE.Color("#000000"),
  blue: new THREE.Color("#f63131"),
  cyan: new THREE.Color("#ff7a6e"),
  silver: new THREE.Color("#c9ced6"),
};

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
  /** Things in it throw shadows on each other. */
  shadows?: boolean;
  /** Thin lines and hard edges in a canvas that does not fill the screen: drawn more finely than the others. */
  fine?: boolean;
  /** Its picture is gone until it is near again: another canvas needed the place, or the browser took it away. */
  onGone?: () => void;
};

/** Pixels to a point. The finest comes first; the next ones are for a device that cannot keep up with it. */
const SHARP = { strong: [1.75, 1.25, 1, 0.75], touch: [1.5, 1.25, 1, 0.8], weak: [1.25, 1, 0.75], fineTouch: [2, 1.5, 1], fineWeak: [1.5, 1.25, 1] };
/** The next step down that makes a difference on this screen: one with 1.25 pixels to a point skips the finer steps. */
const coarser = (steps: number[], level: number) => {
  const now = Math.min(steps[level] ?? 1, window.devicePixelRatio || 1), next = steps.findIndex((s) => s < now);
  return next < 0 ? level : next;
};

/**
 * Shared canvas: as sharp as the device can move it, paused off-screen. Phones and tablets smooth edges almost
 * for free; an old computer does not, so there only the small scenes are smoothed.
 * The canvas is decorative; the meaning of each scene is described in surrounding text.
 */
export function SceneCanvas({ active, reduced, low, camera, children, className, label, carried, tone = THREE.ACESFilmicToneMapping, fine = false, shadows = false, onGone }: SceneCanvasProps) {
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const steps = SHARP[!low ? "strong" : touch ? (fine ? "fineTouch" : "touch") : fine ? "fineWeak" : "weak"];
  const [level, setLevel] = useState(0);
  const drops = useRef(0);
  // a turned tablet can get a shorter list than the one it has already gone down in
  const dpr = useMemo<[number, number]>(() => [1, steps[level] ?? 1], [steps, level]);
  // set up anew each time its place was given away
  const [turn, again] = useTurn();
  const [gone, setGone] = useState(false);
  if (gone && active) setGone(false);
  const letGo = useRef(() => {});
  useEffect(() => () => letGo.current(), [turn]);
  return (
    <div className={className} role="img" aria-label={label}>
      {!gone && <Canvas
        key={turn}
        dpr={dpr}
        shadows={shadows ? "percentage" : false}
        gl={{ antialias: !low || touch || fine, alpha: true, powerPreference: "high-performance", stencil: false }}
        camera={{ position: camera?.position ?? [0, 0, 9], fov: camera?.fov ?? 35, near: 0.1, far: 100 }}
        onCreated={({ gl }) => {
          gl.toneMapping = tone;
          gl.toneMappingExposure = 1.05;
          gl.setClearColor(0x000000, 0);
          letGo.current = holdContext(gl.domElement, () => { setGone(true); again(); onGone?.(); });
        }}
        frameloop={reduced ? "demand" : "always"}
        resize={carried ? { offsetSize: true, scroll: false } : undefined}
      >
        <LoopController active={active} reduced={reduced} />
        {/* one bad moment is forgiven; after a second one it stays where it runs smoothly, and does not go back and forth */}
        <PerformanceMonitor
          onDecline={() => { drops.current++; setLevel((l) => coarser(steps, l)); }}
          onIncline={() => { if (drops.current < 2) setLevel((l) => Math.max(l - 1, 0)); }}
        />
        <AdaptiveDpr pixelated={false} />
        {children}
      </Canvas>}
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
