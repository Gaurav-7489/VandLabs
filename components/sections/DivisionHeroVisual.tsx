"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useRef, type PointerEvent } from "react";
import { EASE } from "@/components/motion";
import { usePointer, useSceneGate } from "@/components/three/gate";
import { useIsLight } from "@/lib/hooks";

const StudioScene = dynamic(() => import("@/components/three/StudioScene"), { ssr: false });

type Division = "studio" | "intelligence";

const ART: Record<Division, { src: string; alt: string }> = {
  intelligence: {
    src: "/images/divisions/intelligence-tree.webp",
    alt: "Intelligence render: a tree of glowing circuit traces growing out of a processor, its nodes lit in blue and white",
  },
  studio: {
    src: "/images/divisions/studio-plane.webp",
    alt: "Studio render: a folded white paper plane rising out of a laptop screen, a red seam along its crease",
  },
};

/**
 * Lit nodes on the tree's crown, as percentages of the 4:3 render. Measured from the image, so
 * each glow sits on a node that is already there and the picture appears to breathe.
 */
const NODES: [number, number][] = [
  [65.8, 35.5], [47.8, 25.5], [32.3, 46.3], [59.1, 25.1], [62.6, 57.0], [66.4, 49.8], [62.6, 43.3],
  [59.9, 40.7], [52.6, 20.9], [59.9, 35.1], [36.4, 37.3], [32.3, 39.1], [31.8, 32.8], [39.8, 39.6],
  [30.3, 56.3], [55.5, 27.0], [44.9, 29.3], [27.6, 53.4], [59.3, 19.5], [51.9, 36.6], [67.9, 45.8],
  [60.8, 49.5], [50.8, 41.8], [31.9, 50.8], [56.1, 51.9], [44.6, 53.8], [38.3, 57.7], [54.3, 41.2],
];

/** Intelligence: nodes twinkle and signals climb the trunk from the chip into the crown. */
function IntelligenceLayer() {
  return (
    <div className="dv-layer" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="dv-signal" style={{ ["--d" as string]: `${i * 1.3}s` }} />
      ))}
      {NODES.map(([x, y], i) => (
        <span
          key={i}
          className={i % 3 === 0 ? "dv-node dv-node-white" : "dv-node"}
          style={{
            left: `${x}%`,
            top: `${y}%`,
            ["--d" as string]: `${((i * 0.37) % 3.2).toFixed(2)}s`,
            ["--t" as string]: `${(2.4 + (i % 5) * 0.45).toFixed(2)}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Studio: the plane's red crease breathes and a glint of light sweeps across the paper. */
function StudioLayer() {
  return (
    <div className="dv-layer" aria-hidden>
      <span className="dv-glint" />
      <span className="dv-seam" />
    </div>
  );
}

/**
 * The hero picture on the Studio and Intelligence pages. It settles in from a slight zoom, drifts
 * against the scroll, tilts toward the pointer, and carries a light effect drawn from its own
 * render. Reduced motion keeps the still picture: MotionConfig drops the transforms and the
 * stylesheet stops the CSS loops.
 */
export function DivisionHeroVisual({ division }: { division: Division }) {
  const frame = useRef<HTMLDivElement>(null);
  // Studio is a live 3D scene; the still render stands in until WebGL is confirmed, or without it.
  const [gateRef, gate] = useSceneGate<HTMLDivElement>("0px");
  const pointer = usePointer();
  const light = useIsLight();
  const live3d = division === "studio" && gate.mount && !light;
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [0, 24]);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 140, damping: 18, mass: 0.6 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-5, 5]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [4, -4]), spring);
  const shiftX = useSpring(useTransform(px, [-0.5, 0.5], [-10, 10]), spring);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  const art = ART[division];
  return (
    <div
      ref={(el) => {
        frame.current = el;
        gateRef.current = el;
      }}
      className="dv-room [perspective:1200px]"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <motion.div style={{ rotateX, rotateY }} className="dv-day relative aspect-[4/3] lg:-mr-[4vw]">
        <Image src={art.src.replace(".webp", "-day.webp")} alt={art.alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      </motion.div>
      <motion.div
        style={{ rotateX, rotateY }}
        className={`dv-frame dv-${division} relative aspect-[4/3] overflow-hidden bg-[#020203] lg:-mr-[4vw]`}
      >
        <motion.div
          className="absolute -inset-[6%]"
          style={{ y: drift, x: shiftX }}
          initial={{ scale: 1.14, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.8, ease: EASE, opacity: { duration: 0.9 } }}
        >
          {/* oversized by 6% a side so drift and tilt never show an edge; the effects share the
              image's box, so their coordinates are the render's own */}
          <div className="absolute inset-0">
            {live3d ? (
              <StudioScene pointer={pointer} active={gate.active} reduced={gate.reduced} low={gate.low} />
            ) : (
              <>
                <div className={`absolute inset-0 ${division === "intelligence" ? "sapphire-light !absolute" : ""}`}>
                  <Image src={art.src} alt={art.alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
                </div>
                {division === "intelligence" ? <IntelligenceLayer /> : <StudioLayer />}
              </>
            )}
          </div>
        </motion.div>
        <span className="dv-scan" aria-hidden />
      </motion.div>
    </div>
  );
}
