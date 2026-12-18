"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { reach } from "@/lib/content";
import { usePointer, useSceneGate } from "@/components/three/gate";

const GlobeScene = dynamic(() => import("@/components/three/GlobeScene"), { ssr: false });

const ZONES = [
  { place: "Wyoming", zone: "America/Denver", note: "Studio" },
  { place: "Kerala", zone: "Asia/Kolkata", note: "Client" },
];

function Clock({ zone }: { zone: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clock only exists on the client
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  const t = now ? new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: zone }).format(now) : "--:--";
  return (
    <time className="font-mono text-[clamp(1.75rem,1.4rem+1.2vw,2.5rem)] font-medium tabular-nums" suppressHydrationWarning>
      {t}
    </time>
  );
}

/**
 * Screen 7. A compact globe (no scroll sequence) with the studio and client locations, and the
 * human side of working across time zones: the two local times, and who you actually talk to.
 */
export function GlobalPresence() {
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("200px");
  const pointer = usePointer();
  const progress = useRef(1);

  return (
    <section data-theme="warm" aria-labelledby="presence-title" className="py-20 md:py-28">
      <div className="container-x grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="t-eyebrow">Studio and clients</p>
          <h2 id="presence-title" className="t-section mt-4">
            Working across borders.
          </h2>
          <p className="t-lead mt-6 max-w-[42ch] text-mute">
            The studio is in Wyoming; our clients so far are in Kerala, India. Projects run on shared documents, regular calls and a working overlap
            each day.
          </p>

          <ul className="mt-8 grid grid-cols-2 gap-px border border-line bg-line">
            {ZONES.map((z) => (
              <li key={z.zone} className="bg-ink p-5">
                <p className="t-eyebrow">
                  {z.place} · {z.note}
                </p>
                <p className="mt-2">
                  <Clock zone={z.zone} />
                </p>
                <p className="mt-1 text-[13px] text-mute">Local time</p>
              </li>
            ))}
          </ul>

          <div className="mt-8 border-l-2 border-accent pl-5">
            <p className="text-[17px] font-medium leading-snug">You work directly with the people designing and building your project.</p>
            <p className="mt-2 text-[15px] leading-[1.55] text-mute">
              The team you speak to in the first conversation is the team that designs, builds and launches the work.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div ref={gateRef} className="theme-dark relative aspect-[4/3] overflow-hidden border border-line bg-[#02040a]">
            {gate.mount ? (
              <GlobeScene progress={progress} pointer={pointer} places={reach} active={gate.active} reduced={gate.reduced} low={gate.low} compact />
            ) : (
              <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden>
                <circle cx="200" cy="150" r="110" fill="#0b1b38" stroke="#438bff" strokeOpacity="0.5" />
                <ellipse cx="200" cy="150" rx="110" ry="40" fill="none" stroke="#438bff" strokeOpacity="0.25" />
                <ellipse cx="200" cy="150" rx="45" ry="110" fill="none" stroke="#438bff" strokeOpacity="0.25" />
                <path d="M150 105 Q 210 60 262 150" fill="none" stroke="#ffb25e" strokeWidth="1.5" />
                <circle cx="150" cy="105" r="4" fill="#f5f8ff" />
                <circle cx="262" cy="150" r="4" fill="#ffb25e" />
              </svg>
            )}
            <ul className="pointer-events-none absolute bottom-0 left-0 flex flex-wrap gap-2 p-4">
              {reach.map((r) => (
                <li key={r.name} className="flex h-8 items-center gap-2 border border-white/25 bg-black/40 px-3 font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-white backdrop-blur-sm">
                  <span className={`size-1.5 ${r.hq ? "bg-white" : "bg-[#ffb25e]"}`} aria-hidden />
                  {r.name} · {r.detail.split(" · ")[1] ?? r.detail}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
