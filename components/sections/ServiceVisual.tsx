"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { ServiceSchematic } from "@/components/ui/Schematics";

const CapabilitiesScene = dynamic(() => import("@/components/three/CapabilitiesScene"), { ssr: false });

/** The capability's own 3D environment, used on its detail page. */
export function ServiceVisual({ index, label }: { index: number; label: string }) {
  const [gateRef, gate] = useSceneGate<HTMLDivElement>();
  const [indexRef] = useState(() => ({ current: index }));
  const pointer = usePointer();
  return (
    <div ref={gateRef} className="corner relative aspect-[4/3] w-full overflow-hidden border border-line bg-ink-2 lg:aspect-[4/4.4]">
      <div className="grid-bg absolute inset-0 opacity-50" aria-hidden />
      {gate.mount ? (
        <CapabilitiesScene index={indexRef} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} />
      ) : (
        <ServiceSchematic index={index} className="absolute inset-0 m-auto w-4/5" />
      )}
      <p className="label absolute bottom-5 left-5">{label}</p>
    </div>
  );
}
