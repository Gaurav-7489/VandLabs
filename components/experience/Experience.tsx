"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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

function SceneDirector() {
  const pathname = usePathname();
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    let triggers: ScrollTrigger[] = [];
    const setup = () => {
      triggers.forEach((t) => t.kill());
      triggers = [];
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
      if (!els.length) {
        scene.set({ shape: "cloud", alpha: 0.6 });
        return;
      }
      els.forEach((el) => {
        const target = parseScene(el.dataset.scene || "cloud");
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: "top 60%",
            end: "bottom 40%",
            onToggle: (self) => {
              if (self.isActive && !document.documentElement.classList.contains("intro-active")) scene.set(target);
            },
          }),
        );
      });
      // Pick the shape for wherever the page currently is.
      const mid = window.innerHeight * 0.5;
      const active =
        els.find((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= mid && r.bottom >= mid;
        }) ?? els[0];
      if (!document.documentElement.classList.contains("intro-active")) scene.set(parseScene(active.dataset.scene || "cloud"));
    };
    // let the new page lay out first
    const id = window.setTimeout(setup, 60);
    window.addEventListener("vl:intro-done", setup);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("vl:intro-done", setup);
      triggers.forEach((t) => t.kill());
    };
  }, [pathname]);
  return null;
}
