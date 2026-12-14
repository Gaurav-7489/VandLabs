"use client";

import { useEffect, useRef } from "react";
import { scene, type Palette } from "@/lib/scene";

const LIGHT: Record<Palette, [string, string]> = {
  brand: ["rgba(255, 106, 61, 0.19)", "rgba(80, 110, 200, 0.24)"],
  studio: ["rgba(255, 106, 61, 0.28)", "rgba(255, 168, 96, 0.14)"],
  intel: ["rgba(92, 200, 255, 0.24)", "rgba(58, 88, 230, 0.26)"],
  split: ["rgba(255, 106, 61, 0.22)", "rgba(92, 200, 255, 0.22)"],
};

/** Coloured ambient light behind the particle field; it follows the active section. */
export function Ambient() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const apply = (t: ReturnType<typeof scene.get>) => {
      const el = ref.current;
      if (!el) return;
      const [a, b] = LIGHT[t.palette];
      el.style.setProperty("--amb-a", a);
      el.style.setProperty("--amb-b", b);
      el.style.setProperty("--amb-x", t.x > 0.5 ? "78%" : t.x < -0.5 ? "22%" : "50%");
    };
    apply(scene.get());
    return scene.subscribe((t) => apply(t));
  }, []);
  return <div ref={ref} className="ambient" aria-hidden />;
}
