"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { reach } from "@/lib/content";
import { useScrollProgress } from "@/lib/hooks";
import { smooth } from "@/components/three/shared";
import { usePointer, useSceneGate } from "@/components/three/gate";

type LenisLike = { options: { wheelMultiplier: number; duration?: number }; virtualScroll?: { options: { wheelMultiplier: number } } };

/** Halves wheel travel and lengthens the ease while the globe flight is on screen. */
function slowScroll(on: boolean) {
  const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
  if (!lenis) return;
  const mult = on ? 0.5 : 1;
  lenis.options.wheelMultiplier = mult;
  if (lenis.virtualScroll) lenis.virtualScroll.options.wheelMultiplier = mult;
  lenis.options.duration = on ? 1.6 : 1.15;
}

const GlobeScene = dynamic(() => import("@/components/three/GlobeScene"), { ssr: false });

/**
 * A tall section with a pinned full-screen canvas. Scrolling through it flies from a dusk sky,
 * up through the clouds, to the Earth with routes to each client location.
 */
export function Worldwide() {
  const [trackRef, progress] = useScrollProgress<HTMLDivElement>("pinned");
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("0px");
  const pointer = usePointer();
  const skyText = useRef<HTMLDivElement>(null);
  const globeText = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const sticky = useRef<HTMLDivElement>(null);

  // While the flight fills the screen, the nav drops its solid bar and sits on a soft scrim.
  useEffect(() => {
    const root = document.documentElement;
    const check = () => {
      const el = sticky.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const flying = r.top <= 0 && r.bottom > 160;
      if (flying) root.dataset.flight = "on";
      else delete root.dataset.flight;
      // The flight is meant to be savoured: inside the globe section each wheel step travels about
      // half as far and eases out more slowly. Everywhere else scrolling is unchanged.
      slowScroll(flying);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      window.removeEventListener("scroll", check);
      slowScroll(false);
      delete root.dataset.flight;
      delete root.dataset.phase;
    };
  }, []);

  // Captions cross-fade with the flight. Written straight to the DOM, only while on screen.
  useEffect(() => {
    if (gate.reduced) {
      document.documentElement.dataset.phase = "globe";
      if (skyText.current) skyText.current.style.opacity = "0";
      if (globeText.current) globeText.current.style.opacity = "1";
      return;
    }
    let raf = 0;
    const loop = () => {
      const p = progress.current ?? 0;
      const a = 1 - smooth(0.14, 0.3, p);
      const b = smooth(0.78, 0.92, p);
      if (skyText.current) {
        skyText.current.style.opacity = String(a);
        skyText.current.style.transform = `translate3d(0, ${(1 - a) * -40}px, 0)`;
        // hidden captions must not keep their buttons clickable
        skyText.current.style.visibility = a < 0.02 ? "hidden" : "visible";
      }
      if (globeText.current) {
        globeText.current.style.opacity = String(b);
        globeText.current.style.transform = `translate3d(0, ${(1 - b) * 40}px, 0)`;
      }
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      // the nav stays hidden through the sky and comes back once the globe appears
      document.documentElement.dataset.phase = p < 0.6 ? "sky" : "globe";
      raf = requestAnimationFrame(loop);
    };
    if (gate.active) raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [gate.active, gate.reduced, progress]);

  return (
    <section data-theme="night" aria-labelledby="world-title" className="relative">
      <div ref={trackRef} className="relative h-[320svh] motion-reduce:h-[100svh]">
        <div ref={(el) => { gateRef.current = el; sticky.current = el; }} className="sticky top-0 h-[100svh] overflow-hidden bg-[#6b4d4d]">
          {gate.mount ? (
            <GlobeScene progress={progress} pointer={pointer} places={reach} active={gate.active} reduced={gate.reduced} low={gate.low} />
          ) : (
            // without WebGL: a still dusk-to-space gradient behind the captions
            <div className="absolute inset-0 bg-[linear-gradient(to_top,#ff8f47_0%,#c77d7a_18%,#47538f_42%,#0b1230_70%,#000_100%)]" aria-hidden />
          )}

          {/* the flight dissolves into the black section below, so there is no hard edge between them */}
          {/* the fade follows an eased curve (no visible start line) and lands on the current page colour */}
          <div className="fade-down pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[38%]" aria-hidden />

          {/* soft vignette so captions stay readable over the sky */}
          <div className="vignette-eased pointer-events-none absolute inset-0" aria-hidden />

          <div className="container-x pointer-events-none relative z-[2] flex h-full flex-col justify-between pb-10 pt-24 text-[#f7f9ff] md:pb-14">
            <div className="relative flex-1">
              <div ref={skyText} className="absolute inset-x-0 top-[18%] will-change-transform">
                <h1 className="display text-center text-[clamp(3.5rem,11vw,11rem)] leading-[0.85] tracking-[-0.065em] text-[#060b18]">
                  VandLabs<span className="text-[#ff650f]">.</span>
                </h1>
                <p className="mt-5 text-center text-[clamp(1.4rem,2.6vw,2.4rem)] font-semibold tracking-[-0.03em] text-[#ff650f] drop-shadow-[0_1px_10px_rgba(0,0,0,0.35)]">
                  Innovate. Create. Solve.
                </p>
                <p className="mx-auto mt-8 max-w-[30ch] text-center text-[clamp(1.05rem,1.5vw,1.35rem)] leading-[1.4] text-[#060b18]">
                  <span className="font-semibold">Building systems that think.</span>{" "}
                  <span className="text-[#060b18]/75">Brands, websites and AI infrastructure, designed and engineered as one.</span>
                </p>
                <div className="btn-row pointer-events-auto mt-8 justify-center">
                  <Link href="/contact" className="btn btn-accent">
                    Start your project
                  </Link>
                  <Link
                    href="/works"
                    className="btn border-[#060b18]/45 text-[#060b18] hover:border-[#060b18] hover:text-[#f7f9ff]"
                    style={{ ["--btn-hover" as string]: "#060b18" }}
                  >
                    See our work
                  </Link>
                </div>
              </div>

              <div ref={globeText} className="absolute inset-x-0 bottom-0 opacity-0 will-change-transform">
                <h2 id="world-title" className="display max-w-[12ch] text-[clamp(2.4rem,5.6vw,5.5rem)] leading-[0.9] tracking-[-0.06em]">
                  Built in Wyoming. <span className="text-[#ff650f]">Working across borders.</span>
                </h2>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {reach.map((r) => (
                    <li key={r.name} className="flex h-8 items-center gap-2 border border-[#f7f9ff]/30 bg-black/30 px-3 font-mono text-[12px] font-medium uppercase tracking-[0.06em] backdrop-blur-sm">
                      <span className={`size-1.5 ${r.hq ? "bg-[#f7f9ff]" : "bg-[#ff650f]"}`} aria-hidden />
                      {r.name}, {r.detail.split(" · ")[0]}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* flight progress */}
          <span className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10" aria-hidden>
            <span ref={bar} className="block h-full origin-left scale-x-0 bg-[#ff650f]" />
          </span>
        </div>
      </div>
    </section>
  );
}
