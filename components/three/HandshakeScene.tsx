"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas, StudioEnvironment, type PointerRef } from "./shared";

type Vec = [number, number, number];
// Each hand is an original articulated sculpture: wrist, broad palm, four curled fingers,
// opposing thumb and cuff. The two meshes meet in 3D space, rather than a billboard or image.
function Finger({ points, radius, color }: { points: Vec[]; radius: number; color: string }) {
  const geometry = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 22, radius, 9, false), [points,radius]);
  const tip = points[points.length-1];
  return <group>
    <mesh geometry={geometry}><meshStandardMaterial color={color} metalness={0.65} roughness={0.34}/></mesh>
    <mesh position={tip}><sphereGeometry args={[radius,12,8]}/><meshStandardMaterial color={color} metalness={0.65} roughness={0.34}/></mesh>
  </group>;
}
const FINGERS: {points: Vec[]; radius:number}[] = [
  {points:[[.26,.25,0],[.53,.25,.03],[.78,.23,.15],[.84,.2,.38],[.67,.17,.48]],radius:.108},
  {points:[[.29,.08,0],[.62,.08,.02],[.89,.06,.16],[.91,.04,.42],[.7,.02,.52]],radius:.112},
  {points:[[.27,-.11,0],[.57,-.12,.02],[.83,-.12,.16],[.85,-.12,.39],[.66,-.12,.48]],radius:.104},
  {points:[[.19,-.28,0],[.43,-.28,.02],[.67,-.27,.14],[.68,-.25,.34],[.53,-.23,.42]],radius:.093}
];
const THUMB: Vec[] = [[-.24,.27,.03],[-.05,.47,.04],[.22,.48,.13],[.44,.37,.29],[.42,.26,.38]];
function Hand({color, cuff}: {color:string;cuff:string}) {
  return <group>
    <mesh position={[-.08,0,0]} scale={[.58,.39,.205]}><sphereGeometry args={[1,32,20]}/><meshStandardMaterial color={color} metalness={.65} roughness={.32}/></mesh>
    <mesh position={[-.56,-.015,0]} scale={[.54,.255,.185]}><sphereGeometry args={[1,28,16]}/><meshStandardMaterial color={color} metalness={.65} roughness={.32}/></mesh>
    {FINGERS.map((f,i)=><Finger key={i} {...f} color={color}/>)}
    <Finger points={THUMB} radius={.127} color={color}/>
    <mesh position={[-1.18,0,0]} rotation-z={Math.PI/2}><cylinderGeometry args={[.30,.385,.8,32,1]}/><meshStandardMaterial color={cuff} metalness={.48} roughness={.35}/></mesh>
    <mesh position={[-.8,0,0]} rotation-z={Math.PI/2}><cylinderGeometry args={[.295,.295,.12,32]}/><meshStandardMaterial color="#c5dcea" metalness={.8} roughness={.25}/></mesh>
    <mesh position={[-1.55,0,0]} rotation-z={Math.PI/2}><cylinderGeometry args={[.38,.42,.3,32]}/><meshStandardMaterial color={cuff} metalness={.48} roughness={.35}/></mesh>
  </group>;
}
function Sculpture({pointer,reduced}: {pointer:PointerRef;reduced:boolean}) {
  const assembly=useRef<THREE.Group>(null);
  const left=useRef<THREE.Group>(null);
  const right=useRef<THREE.Group>(null);
  const elapsed=useRef(0);
  useFrame((_,dt)=>{
    if (!assembly.current || !left.current || !right.current) return;
    elapsed.current += Math.min(dt,.05);
    const t=elapsed.current;
    const p=reduced ? 1 : THREE.MathUtils.smoothstep(t,.25,2.15);
    const shake=reduced ? 0 : Math.sin(Math.max(0,t-2.1)*5.5)*.075*Math.exp(-Math.max(0,t-2.1)*.65)*p;
    left.current.position.set(-.44-(1-p)*.9,shake,-.18);
    right.current.position.set(.44+(1-p)*.9,shake,.18);
    left.current.rotation.z= -.07+shake*.7;
    right.current.rotation.z= -.07+shake*.7;
    assembly.current.rotation.y = reduced ? -.18 : THREE.MathUtils.damp(assembly.current.rotation.y,-.18+pointer.current.x*.23,5,dt);
    assembly.current.rotation.x = reduced ? .08 : THREE.MathUtils.damp(assembly.current.rotation.x,.08-pointer.current.y*.13,5,dt);
  });
  return <group ref={assembly} rotation={[.08,-.18,-.12]}>
    <group ref={left} position={[-.44,0,-.18]}><Hand color="#a8cce4" cuff="#25364d"/></group>
    <group ref={right} position={[.44,0,.18]} rotation-y={Math.PI}><Hand color="#d2d9e2" cuff="#49596e"/></group>
    {[2.25,2.65].map((r,i)=><mesh key={r} position={[0,-.68-i*.02,0]} rotation-x={-Math.PI/2}><torusGeometry args={[r,.006,6,96]}/><meshBasicMaterial color="#789ab9" transparent opacity={.24-i*.07}/></mesh>)}
  </group>;
}
export default function HandshakeScene({active,reduced,low,pointer}: {active:boolean;reduced:boolean;low:boolean;pointer:PointerRef}) {
  return <SceneCanvas className="absolute inset-0" active={active} reduced={reduced} low={low} camera={{position:[0,1.05,6.9],fov:43}} label="Three-dimensional metallic hands joining in a handshake">
    <ambientLight intensity={.65}/>
    <directionalLight position={[2,4,5]} intensity={2.4} color="#d7ebff"/>
    <directionalLight position={[-2,1,-4]} intensity={2.2} color="#70aeec"/>
    <StudioEnvironment/>
    <Sculpture pointer={pointer} reduced={reduced}/>
  </SceneCanvas>;
}
