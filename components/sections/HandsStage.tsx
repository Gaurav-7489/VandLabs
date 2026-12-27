"use client";

import dynamic from "next/dynamic";
import { useEffect, type ReactNode } from "react";
import { useScrollProgress } from "@/lib/hooks";
import { Guarded } from "@/components/three/Guarded";
import { usePointer, useSceneGate } from "@/components/three/gate";

const HandsScene = dynamic(() => import("@/components/three/HandsScene"), { ssr: false });

/** Holds the closing scene. Until WebGL is confirmed near the section, or without it, shows the fallback. */
export function HandsStage({ fallback, className = "" }: { fallback: ReactNode; className?: string }) {
  const [trackRef, progress] = useScrollProgress<HTMLDivElement>("through");
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("700px", "3600px");
  // the scene's code comes down once the page is quiet, long before the end of it is in sight
  useEffect(() => {
    const id = window.setTimeout(() => { import("@/components/three/HandsScene").catch(() => {}); }, 4000);
    return () => window.clearTimeout(id);
  }, []);
  const pointer = usePointer();
  return (
    <div
      ref={(el) => {
        trackRef.current = el;
        gateRef.current = el;
      }}
      className={className}
    >
      {gate.mount ? (
        <Guarded instead={fallback}>
          <HandsScene progress={progress} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} />
        </Guarded>
      ) : fallback}
    </div>
  );
}
