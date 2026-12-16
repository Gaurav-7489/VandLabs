"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePointer, useSceneGate } from "@/components/three/gate";

import { services } from "@/lib/content";
import { Split } from "@/components/ui/Split";

const StructureScene = dynamic(() => import("@/components/three/StructureScene"), { ssr: false, loading: StructureDrawing });

/** Static drawing shown before WebGL is confirmed, and instead of it when WebGL is unavailable. */
function StructureDrawing() {
  return (
    <svg viewBox="0 0 400 400" className="absolute inset-0 m-auto w-full" aria-hidden>
      <defs>
        <linearGradient id="steel" x2=".7" y2="1">
          <stop stopColor="#80ecff" />
          <stop offset=".22" stopColor="#4377ff" />
          <stop offset=".48" stopColor="#d5efff" />
          <stop offset=".65" stopColor="#3861d2" />
          <stop offset="1" stopColor="#ac85ff" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#steel)" strokeWidth="5">
        {[270, 194, 115].map((w, i) => (
          <g key={w} transform={`translate(200 200) rotate(${[32, -20, 46][i]}) scale(.84 1)`}>
            {[-8, 0, 8].map(x => <rect key={x} x={x-w/2} y={-w/2} width={w} height={w} rx="20" />)}
          </g>
        ))}
        <path stroke="#88eaff" strokeWidth="2" d="M156 24L244 376" />
        <rect x="186" y="186" width="28" height="28" fill="#c7faff" />
      </g>
    </svg>
  );
}

/** Chapter 01: the headline is the hero; the structure and the studio's disciplines frame it. */
export function HomeHero() {
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("0px");
  const pointer = usePointer();
  const progress = useRef(0);

  // How far the visitor has scrolled past the hero, 0..1, written to a ref (no re-renders).
  useEffect(() => {
    const onScroll = () => {
      progress.current = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [progress]);

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden pt-16 lg:pt-[66px]">
      <div className="container-x">
        <div className="hero-layout grid items-center lg:grid-cols-2">
          <div className="relative z-10">
            <p className="dot-label hero-rise mb-7">VandLabs Studio &amp; Intelligence</p>
            <h1 id="hero-title" className="display hero-type" data-reveal="split">
              <Split>Building systems</Split>{" "}
              <span className="block text-accent"><Split offset={2}>that think.</Split></span>
            </h1>
            <p className="hero-rise mt-7 max-w-[41ch] text-[clamp(1rem,1.3vw,1.25rem)] leading-relaxed text-mute">
              We build brands, websites and AI systems that help businesses reach customers and automate daily work.
            </p>
            <div className="hero-rise mt-8 flex flex-wrap gap-3">
              <Link href="/contact" className="btn btn-accent">Start a project</Link>
              <Link href="/works" className="btn btn-ghost">Explore our work</Link>
            </div>
          </div>
          <div ref={gateRef} className="sculpture relative aspect-square" aria-hidden>
            {gate.mount && !gate.reduced ? (
              <StructureScene progress={progress} pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} />
            ) : <StructureDrawing />}
          </div>
        </div>
        <ul className="grid grid-cols-2 border-t border-line md:grid-cols-4">
          {services.map((s, i) => (
            <li key={s.slug} className="border-b border-line">
              <Link href={`/services/${s.slug}`} className="group flex h-full items-baseline gap-3 py-5 pr-3 text-sm md:py-7 md:text-base">
                <span className="label text-accent">0{i+1}</span>
                <span className="transition-colors group-hover:text-accent">{s.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
