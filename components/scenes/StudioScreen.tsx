"use client";

import Image from "next/image";
import { useState } from "react";
import { divisions, nav, works } from "@/lib/content";
import { LogoMark } from "@/components/ui/Logo";
import { useIsDesktop } from "@/lib/hooks";

/*
 * /studio: a responsive website screen. The visitor can switch between desktop, tablet and mobile
 * widths; the screen resizes and its layout reflows. The copy is the Studio copy from lib/content.ts,
 * and the imagery is the two published projects. This is a layout preview of the design system, not
 * a live site, and it says so.
 */

type Size = "desktop" | "tablet" | "mobile";

const SIZES: { id: Size; label: string }[] = [
  { id: "desktop", label: "Desktop" },
  { id: "tablet", label: "Tablet" },
  { id: "mobile", label: "Mobile" },
];

const bhoomi = works.find((w) => w.slug === "bhoomi-builders");
const simplyes = works.find((w) => w.slug === "simplyes");

export function StudioScreen() {
  // The preview starts at the width of the visitor's screen; the buttons choose any width.
  const desktop = useIsDesktop();
  const [choice, setChoice] = useState<Size | null>(null);
  const size = choice ?? (desktop ? "desktop" : "mobile");

  return (
    <section aria-labelledby="studio-screen" className="container-x py-20 md:py-28">
      <div className="grid gap-10 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-4">
          <p className="label mb-4">
            [ 01 ] <span id="studio-screen">Responsive screen</span>
          </p>
          <p className="max-w-[34ch] text-[clamp(1.25rem,2vw,1.6rem)] font-medium leading-snug tracking-tight">
            One structure, reflowed for every width.
          </p>
          <p className="mt-4 max-w-[40ch] text-[15px] leading-relaxed text-mute">
            Layout preview. The screen below uses the Studio copy and two published projects to show how the same system
            reorganises from desktop to mobile.
          </p>
        </div>

        <div className="min-w-0 md:col-span-8">
          <div role="group" aria-label="Preview width" className="mb-4 flex flex-wrap gap-2">
            {SIZES.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={size === s.id}
                onClick={() => setChoice(s.id)}
                className={`pill transition-colors ${size === s.id ? "bg-fg text-ink" : "bg-transparent text-fg hover:bg-ink-2"}`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="stage flex min-w-0 justify-center p-4 md:p-8" style={{ minHeight: 420 }}>
            <div className="studio-screen w-full" data-size={size}>
              <div className="studio-screen__bar">
                <span className="flex items-center gap-2 text-[#ECEDEE]">
                  <LogoMark className="h-3.5 w-auto" />
                  <span className="text-[11px] tracking-[0.3em]">VANDLABS</span>
                </span>
                <span className="studio-screen__menu flex gap-4 font-mono text-[10px] uppercase tracking-[0.08em] text-[#8290A0]">
                  {nav.slice(1, 5).map((n) => (
                    <span key={n.href}>{n.label}</span>
                  ))}
                </span>
                <span className="studio-screen__menu-mobile font-mono text-[10px] uppercase tracking-[0.08em] text-[#8290A0]">Menu</span>
              </div>

              <div className="studio-screen__body">
                <div className="studio-screen__hero">
                  <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-accent">VandLabs Studio</p>
                  <p className="studio-screen__headline mt-3 font-semibold leading-[0.95] tracking-[-0.05em] text-[#ECEDEE]">{divisions.studio.line}</p>
                  <p className="mt-4 max-w-[46ch] text-[12px] leading-relaxed text-[#8290A0]">{divisions.studio.body}</p>
                  <span className="studio-screen__cta mt-5 inline-flex h-8 items-center border border-accent bg-accent px-3 font-mono text-[10px] uppercase tracking-[0.08em] text-[#070710]">
                    Start a project
                  </span>
                  <ul className="mt-6 flex flex-wrap gap-1.5">
                    {divisions.studio.disciplines.map((d) => (
                      <li key={d} className="border border-[rgba(236,237,238,0.28)] px-2 py-1 font-mono text-[9px] uppercase tracking-[0.06em] text-[#B4BDC9]">
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="studio-screen__media">
                  {bhoomi?.cover && (
                    <div className="studio-screen__photo relative overflow-hidden">
                      <Image
                        src={bhoomi.cover.src}
                        alt={bhoomi.cover.alt}
                        width={bhoomi.cover.width}
                        height={bhoomi.cover.height}
                        sizes="(min-width: 1024px) 40vw, 90vw"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-2 left-2 bg-[#0D111A] px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-[#ECEDEE]">
                        {bhoomi.title}
                      </span>
                    </div>
                  )}
                  {simplyes?.cover && (
                    <div className="studio-screen__photo studio-screen__photo--small relative overflow-hidden">
                      <Image
                        src={simplyes.cover.src}
                        alt={simplyes.cover.alt}
                        width={simplyes.cover.width}
                        height={simplyes.cover.height}
                        sizes="(min-width: 1024px) 20vw, 45vw"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute bottom-2 left-2 bg-[#0D111A] px-2 py-1 font-mono text-[9px] uppercase tracking-[0.08em] text-[#ECEDEE]">
                        {simplyes.title}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-mute">
            <span>01 — Layout</span>
            <span className="text-center">02 — Content</span>
            <span className="text-right">03 — Brand geometry</span>
          </div>
        </div>
      </div>
    </section>
  );
}
