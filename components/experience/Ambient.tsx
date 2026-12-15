"use client";

import { useEffect, useRef } from "react";
import { scene, type Palette } from "@/lib/scene";

const LIGHT: Record<Palette, [string, string]> = {
  brand: ["rgba(75, 157, 255, 0.13)", "rgba(70, 92, 170, 0.16)"],
  studio: ["rgba(75, 157, 255, 0.22)", "rgba(169, 207, 255, 0.10)"],
  intel: ["rgba(169, 207, 255, 0.18)", "rgba(58, 88, 230, 0.20)"],
  split: ["rgba(75, 157, 255, 0.17)", "rgba(169, 207, 255, 0.17)"],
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
