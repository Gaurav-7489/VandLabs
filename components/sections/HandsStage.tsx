"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { useIsLight, useScrollProgress } from "@/lib/hooks";
import { usePointer, useSceneGate } from "@/components/three/gate";

const HandsScene = dynamic(() => import("@/components/three/HandsScene"), { ssr: false });

/** Holds the closing scene. Until WebGL is confirmed near the section, or without it, shows the fallback. */
export function HandsStage({ fallback, className = "" }: { fallback: ReactNode; className?: string }) {
  const [trackRef, progress] = useScrollProgress<HTMLDivElement>("through");
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("300px");
  const pointer = usePointer();
  const light = useIsLight();
  return (
    <div
      ref={(el) => {
        trackRef.current = el;
        gateRef.current = el;
      }}
      className={className}
    >
      {gate.mount ? <HandsScene progress={progress} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} light={light} /> : fallback}
    </div>
  );
}
