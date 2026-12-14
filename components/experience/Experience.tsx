"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { parseScene, scene } from "@/lib/scene";
import { detectWebGL } from "@/lib/hooks";
import { Ambient } from "./Ambient";

const Field = dynamic(() => import("./Field"), { ssr: false });

/**
 * The fixed particle field behind every page, plus the director that maps
 * `data-scene` attributes in the page to shapes as they scroll into view.
 */
export function Experience() {
  const [mode, setMode] = useState<{ ok: boolean; low: boolean; reduced: boolean } | null>(null);

  useEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
    const small = window.matchMedia("(max-width: 1023px)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability probe runs on the client only
    setMode({
      ok: detectWebGL(),
      low: weak || small,
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
  }, []);

  return (
    <>
      <Ambient />
      <div id="experience" aria-hidden>
        {mode?.ok ? <Field low={mode.low} reduced={mode.reduced} /> : null}
      </div>
      <div className="vignette" aria-hidden />
      <div className="grain" aria-hidden />
      <SceneDirector />
    </>
  );
}

/**
 * Picks the shape for whichever section owns the screen. A section takes over once its top
 * passes a line on the screen: halfway down by default, or `data-scene-at` (0..1) for sections
 * whose shape sits above their text and must wait until the previous section has left.
 * Re-evaluated on scroll in both directions, so the shape always matches what is in view.
 */
function SceneDirector() {
  const pathname = usePathname();
  useEffect(() => {
    let els: HTMLElement[] = [];
    let raf = 0;
    let last: HTMLElement | null = null;
    const evaluate = () => {
      raf = 0;
      if (document.documentElement.classList.contains("intro-active")) return;
      if (!els.length) {
        scene.set({ shape: "cloud", alpha: 0.5 });
        return;
      }
      const vh = window.innerHeight;
      let active = els[0];
      for (const el of els) {
        const at = parseFloat(el.dataset.sceneAt ?? "0.5");
        if (el.getBoundingClientRect().top <= vh * at) active = el;
      }
      if (active !== last) {
        last = active;
        const target = parseScene(active.dataset.scene || "cloud");
        // On narrow screens shapes sit above the text instead of beside it, so after the
        // opening section they stay quieter.
        if (active !== els[0] && window.innerWidth < 1024) target.alpha = (target.alpha ?? 1) * 0.5;
        scene.set(target);
      }
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(evaluate);
    };
    const setup = () => {
      els = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
      last = null;
      evaluate();
    };
    // let the new page lay out first
    const id = window.setTimeout(setup, 60);
    window.addEventListener("vl:intro-done", setup);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.clearTimeout(id);
      cancelAnimationFrame(raf);
      window.removeEventListener("vl:intro-done", setup);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [pathname]);
  return null;
}
