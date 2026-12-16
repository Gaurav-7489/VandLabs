"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { useScrollProgress } from "@/lib/hooks";
import { usePointer, useSceneGate } from "@/components/three/gate";

const HandsScene = dynamic(() => import("@/components/three/HandsScene"), { ssr: false });

/** Holds the particle hands. Until WebGL is confirmed (or without it), shows the vector fallback. */
export function HandsStage({ fallback, className = "" }: { fallback: ReactNode; className?: string }) {
  const [trackRef, progress] = useScrollProgress<HTMLDivElement>("through");
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("300px");
  const pointer = usePointer();
  return (
    <div
      ref={(el) => {
        trackRef.current = el;
        gateRef.current = el;
      }}
      className={`relative ${className}`}
    >
      {gate.mount ? (
        <HandsScene progress={progress} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} />
      ) : (
        fallback
      )}
    </div>
  );
}
