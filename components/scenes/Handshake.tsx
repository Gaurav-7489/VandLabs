"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Handshake as HandshakeIcon, RotateCcw } from "lucide-react";
import { usePointer, useSceneGate } from "@/components/three/gate";
const HandshakeScene = dynamic(() => import("@/components/three/HandshakeScene"), {ssr:false});
export function Handshake() {
  const [ref,gate]=useSceneGate<HTMLDivElement>("0px");
  const pointer=usePointer();
  const [replay,setReplay]=useState(0);
  const renderScene = gate.mount && gate.active;
  return <div ref={ref} className="vl-handshake" data-rendering={renderScene} data-reveal>
    <div className="vl-handshake-grid" aria-hidden/>
    <div className="vl-handshake-fallback"><HandshakeIcon size={78} strokeWidth={.75} aria-hidden/><span>Built through collaboration.</span></div>
    {renderScene && <HandshakeScene key={replay} active={gate.active} reduced={gate.reduced} low={gate.low} pointer={pointer}/>}
    <div className="vl-handshake-caption"><span>VandLabs × your vision</span>{renderScene && !gate.reduced && <button aria-label="Replay handshake animation" onClick={()=>setReplay(x=>x+1)} type="button"><RotateCcw size={16} aria-hidden/></button>}</div>
  </div>;
}
