"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";

/** The ten disciplines from the Expertise menu, each with one or two images. */
export const tunnelTopics = [
  { label: "Visual Branding", images: ["visual-branding-a", "visual-branding-b"] },
  { label: "UI/UX Design", images: ["ui-ux-design-a", "ui-ux-design-b"] },
  { label: "Website Development", images: ["website-development-a", "website-development-b"] },
  { label: "Digital Products", images: ["digital-products-a", "digital-products-b"] },
  { label: "Custom Software", images: ["custom-software-a", "custom-software-b"] },
  { label: "AI Engineering", images: ["ai-engineering-a"] },
  { label: "AI Agents", images: ["ai-agents-a"] },
  { label: "Business Automation", images: ["business-automation-a", "business-automation-b"] },
  { label: "Data and Analytics", images: ["data-analytics-a", "data-analytics-b"] },
  { label: "Business Intelligence", images: ["business-intelligence-a", "business-intelligence-b"] },
] as const;

const tiles = tunnelTopics.flatMap((t) => t.images.map((src) => ({ label: t.label, src: `/images/tunnel/${src}.webp` })));

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

type Geometry = { radius: number; perspective: number; sides: number; rings: number; width: number; depth: number; step: number };

function measure(low: boolean): Geometry {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  // even the nearest ring a whole step away still covers the screen corners, so rings recycle unseen
  const radius = Math.max(600, Math.hypot(vw, vh) * 0.85);
  const sides = 14;
  const rings = low ? 10 : 12;
  const width = 2 * radius * Math.tan(Math.PI / sides) + 1;
  const depth = width * 0.75;
  return { radius, perspective: radius * 0.78, sides, rings, width, depth, step: depth + radius * 0.025 };
}

/**
 * The zoom-through intro: a tunnel walled with the studio's discipline images. Scrolling flies the
 * camera down it; the rings recycle to the far end, so the tunnel never runs out, and at the end of
 * the scroll it opens into the dusk sky of the globe flight. Plain CSS 3D, no WebGL.
 */
export function ZoomTunnel({ progress, active, low }: { progress: RefObject<number>; active: boolean; low: boolean }) {
  const [geo, setGeo] = useState<Geometry | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const rings = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const update = () => setGeo(measure(low));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [low]);

  // which image sits where: a fixed shuffle, so neighbours rarely share a topic
  const layout = useMemo(() => {
    if (!geo) return [];
    return Array.from({ length: geo.rings }, (_, r) =>
      Array.from({ length: geo.sides }, (_, s) => tiles[(r * 7 + s * 3 + ((r * s) % 5)) % tiles.length]),
    );
  }, [geo]);

  useEffect(() => {
    if (!geo || !active) return;
    let raf = 0;
    let topic = -1;
    const start = performance.now();
    const length = geo.rings * geo.step;
    const loop = (now: number) => {
      const p = progress.current ?? 0;
      // scroll does the flying; a slow drift keeps the tunnel alive while the visitor reads
      const cam = p * length * 1.6 + ((now - start) / 1000) * geo.step * 0.12;
      for (let i = 0; i < geo.rings; i++) {
        const ring = rings.current[i];
        if (!ring) continue;
        const d = (((i * geo.step - cam) % length) + length) % length; // 0 = nearest
        ring.style.transform = `translate3d(0,0,${-(d + geo.depth * 0.5)}px)`;
      }
      const exit = smooth(0.72, 1, p);
      if (world.current) world.current.style.transform = `scale(${1 + exit * 0.9}) rotateZ(${p * 40}deg)`;
      if (root.current) root.current.style.opacity = String(1 - smooth(0.82, 1, p));
      if (glow.current) {
        glow.current.style.opacity = String(0.25 + exit * 0.75);
        glow.current.style.transform = `scale(${0.6 + exit * 3.4})`;
      }
      const next = Math.min(tunnelTopics.length - 1, Math.floor(smooth(0, 0.78, p) * tunnelTopics.length));
      if (next !== topic) {
        topic = next;
        if (word.current) word.current.textContent = tunnelTopics[next].label;
        if (count.current) count.current.textContent = `${String(next + 1).padStart(2, "0")} / ${tunnelTopics.length}`;
      }
      if (caption.current) caption.current.style.opacity = String(1 - smooth(0.7, 0.85, p));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [geo, active, progress]);

  return (
    <div ref={root} className="pointer-events-none absolute inset-0 z-[4] overflow-hidden bg-black" aria-hidden>
      {geo && (
        <div className="absolute inset-0" style={{ perspective: `${geo.perspective}px` }}>
          <div ref={world} className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]">
            {layout.map((ring, r) => (
              <div
                key={r}
                ref={(el) => { rings.current[r] = el; }}
                className="absolute [transform-style:preserve-3d]"
                style={{ transform: `translate3d(0,0,${-(r * geo.step)}px)` }}
              >
                {ring.map((tile, s) => {
                  const angle = (s + (r % 2) * 0.5) * (360 / geo.sides);
                  return (
                    <div
                      key={s}
                      className="absolute overflow-hidden bg-[#111] [backface-visibility:visible]"
                      style={{
                        width: geo.width,
                        height: geo.depth,
                        marginLeft: -geo.width / 2,
                        marginTop: -geo.depth / 2,
                        transform: `rotateZ(${angle}deg) translateY(${geo.radius}px) rotateX(90deg)`,
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- tiny pre-sized thumbnails in a 3D transform */}
                      <img src={tile.src} alt="" width={480} height={360} decoding="async" draggable={false} className="size-full object-cover" />
                      <span className="absolute bottom-[6%] left-[5%] bg-black/70 px-[0.6em] py-[0.3em] font-mono text-[clamp(12px,1.4vw,22px)] uppercase tracking-[0.08em] text-white">
                        {tile.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* the far end: darkness that becomes the warm sky as the flight leaves the tunnel */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#000_0,rgba(0,0,0,0.85)_9%,rgba(0,0,0,0.35)_22%,transparent_42%)]" />
      <div
        ref={glow}
        className="absolute left-1/2 top-1/2 -ml-[30vmax] -mt-[30vmax] size-[60vmax] rounded-full bg-[radial-gradient(circle,#f6c7a1_0,#f18e50_25%,rgba(159,119,121,0.6)_50%,transparent_70%)] opacity-25 will-change-transform"
      />

      <div ref={caption} className="absolute inset-0 flex flex-col items-center justify-center text-center text-white">
        <p className="t-eyebrow !text-white/70">What we do</p>
        <p className="t-display mt-4 max-w-[14ch] px-6 [text-shadow:0_2px_30px_rgba(0,0,0,0.9)]">
          <span ref={word}>{tunnelTopics[0].label}</span><span className="text-signal">.</span>
        </p>
        <p className="mt-5 font-mono text-[13px] tracking-[0.12em] text-white/60">
          <span ref={count}>01 / {tunnelTopics.length}</span>
        </p>
        <p className="mt-10 text-[12px] font-semibold uppercase tracking-[0.18em] text-white/50">Scroll to zoom through</p>
      </div>
    </div>
  );
}
