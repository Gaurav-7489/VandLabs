"use client";

import { useEffect, useRef } from "react";
import { scene, type Palette } from "@/lib/scene";

const LIGHT: Record<Palette, [string, string]> = {
  brand: ["rgba(146, 188, 221, 0.10)", "rgba(42, 52, 70, 0.40)"],
  studio: ["rgba(146, 188, 221, 0.12)", "rgba(186, 214, 239, 0.06)"],
  intel: ["rgba(186, 214, 239, 0.10)", "rgba(42, 52, 70, 0.45)"],
  split: ["rgba(146, 188, 221, 0.10)", "rgba(186, 214, 239, 0.08)"],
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
