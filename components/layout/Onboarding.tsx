"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Volume2, VolumeX } from "lucide-react";
import { gsap } from "gsap";
import { scene, type SceneTarget } from "@/lib/scene";
import { sound } from "@/lib/sound";
import { LogoMark } from "@/components/ui/Logo";
import { divisions } from "@/lib/content";
import { detectWebGL } from "@/lib/hooks";

type Stage = "loading" | "sound" | "path";

const STATUS = ["Calibrating the field", "Connecting systems", "Shaping the mark", "Ready"];

const PATHS: { key: string; href: string | null; title: string; sub: string; tone: string; scene: SceneTarget }[] = [
  {
    key: "studio",
    href: "/studio",
    title: divisions.studio.name,
    sub: "Brand, websites & digital products",
    tone: "#ff6a3d",
    scene: { shape: "connect", palette: "studio" },
  },
  {
    key: "intel",
    href: "/intelligence",
    title: divisions.intelligence.name,
    sub: "AI, data & automation for automotive",
    tone: "#5cc8ff",
    scene: { shape: "network", palette: "intel" },
  },
  {
    key: "all",
    href: null,
    title: "Explore everything",
    sub: "Start with the whole VandLabs picture",
    tone: "#edeae4",
    scene: { shape: "approach", palette: "split" },
  },
];

const ease = [0.16, 1, 0.3, 1] as const;

export function Onboarding() {
  const [active, setActive] = useState(false);
  const [stage, setStage] = useState<Stage>("loading");
  const [pct, setPct] = useState(0);
  const [noGL, setNoGL] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- decided by the inline head script
    setActive(document.documentElement.classList.contains("intro-active"));
    setNoGL(!detectWebGL());
  }, []);

  const finish = useCallback(
    (href: string | null) => {
      try {
        localStorage.setItem("vl-intro", "seen");
      } catch {}
      const done = () => {
        document.documentElement.classList.remove("intro-active");
        window.dispatchEvent(new Event("vl:intro-done"));
        setActive(false);
        (window as unknown as { __lenis?: { start(): void } }).__lenis?.start();
      };
      if (href && href !== pathname) router.push(href);
      if (root.current) gsap.to(root.current, { opacity: 0, duration: 0.7, ease: "power2.inOut", onComplete: done });
      else done();
    },
    [pathname, router],
  );

  // Loading: count up while the particles gather into the mark.
  useEffect(() => {
    if (!active) return;
    (window as unknown as { __lenis?: { stop(): void } }).__lenis?.stop();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scene.set({ shape: "connect", palette: "brand", alpha: 1 }, 0);
    const t1 = window.setTimeout(() => scene.set({ shape: "signature", palette: "brand", alpha: 1, scale: 1.05 }, reduce ? 0 : 2.8), 250);
    const counter = { v: 0 };
    const fonts = document.fonts?.ready ?? Promise.resolve();
    const tween = gsap.to(counter, {
      v: 100,
      duration: reduce ? 0.4 : 3.1,
      ease: "power2.inOut",
      onUpdate: () => setPct(Math.round(counter.v)),
      onComplete: () => {
        void fonts.then(() => setStage("sound"));
      },
    });
    return () => {
      window.clearTimeout(t1);
      tween.kill();
    };
  }, [active]);

  // Escape skips at any point.
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, finish]);

  // Move focus into each new step.
  useEffect(() => {
    if (stage === "loading") return;
    const id = window.setTimeout(() => root.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus(), 450);
    return () => window.clearTimeout(id);
  }, [stage]);

  // Lift the mark so the text below has room.
  useEffect(() => {
    if (stage !== "loading") scene.set({ shape: "signature", palette: "brand", alpha: 1, y: 1.5, scale: 0.72 }, 1.4);
  }, [stage]);

  const chooseSound = (on: boolean) => {
    sound.set(on);
    if (on) window.setTimeout(() => sound.play("arrive"), 120);
    setStage("path");
  };

  if (!active) return null;

  return (
    <div ref={root} className="onboarding" role="dialog" aria-modal="true" aria-label="Welcome to VandLabs">
      {/* top bar */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-[var(--pad)] py-6">
        <span className="flex items-center gap-2.5 text-fg">
          <LogoMark className="h-[18px] w-auto" />
          <span className="text-[15px] tracking-[0.34em]">VANDLABS</span>
        </span>
        <button type="button" onClick={() => finish(null)} className="label inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 transition-colors hover:border-line-2 hover:text-fg">
          Skip intro <ArrowRight className="size-3.5" aria-hidden />
        </button>
      </div>

      {/* the mark itself, for devices without WebGL */}
      {noGL && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1, transition: { duration: 1.6, ease } }} className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
          <LogoMark className="h-24 w-auto text-fg" />
        </motion.div>
      )}

      <div className="absolute inset-x-0 bottom-0 px-[var(--pad)] pb-8 md:pb-12">
        <AnimatePresence mode="wait">
          {stage === "loading" && (
            <motion.div key="loading" exit={{ opacity: 0, y: -16, transition: { duration: 0.4 } }} className="flex items-end justify-between gap-6">
              <div>
                <p className="label mb-3" aria-live="polite">
                  {STATUS[Math.min(STATUS.length - 1, Math.floor(pct / 26))]}
                </p>
                <div className="h-px w-48 bg-line md:w-72">
                  <div className="h-px bg-fg" style={{ width: `${pct}%` }} />
                </div>
              </div>
              <p className="font-mono text-[clamp(4rem,14vw,11rem)] leading-[0.8] tracking-[-0.06em] text-fg tabular-nums" aria-hidden>
                {String(pct).padStart(3, "0")}
              </p>
            </motion.div>
          )}

          {stage === "sound" && (
            <motion.div
              key="sound"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.9, ease } }}
              exit={{ opacity: 0, y: -16, transition: { duration: 0.35 } }}
              className="mx-auto max-w-3xl text-center"
            >
              <p className="text-[clamp(2.2rem,5.5vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.045em]">
                Building systems <em className="text-ember">that think.</em>
              </p>
              <p className="mx-auto mt-5 max-w-md text-[16px] leading-relaxed text-mute">
                VandLabs uses subtle interface sounds. Would you like them on?
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button type="button" data-autofocus onClick={() => chooseSound(true)} className="btn btn-primary w-full justify-center sm:w-auto">
                  <Volume2 className="size-4" aria-hidden /> Turn sound on
                </button>
                <button type="button" onClick={() => chooseSound(false)} className="btn btn-ghost w-full justify-center sm:w-auto">
                  <VolumeX className="size-4" aria-hidden /> Continue without sound
                </button>
              </div>
            </motion.div>
          )}

          {stage === "path" && (
            <motion.div key="path" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.6 } }} className="mx-auto max-w-6xl">
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.8, ease } }}
                className="mb-6 text-center text-[clamp(1.6rem,3.4vw,2.8rem)] font-medium tracking-[-0.04em]"
              >
                Where would you like to start?
              </motion.p>
              <div className="grid gap-3 md:grid-cols-3">
                {PATHS.map((p, i) => (
                  <motion.button
                    key={p.key}
                    type="button"
                    data-autofocus={i === 0 ? "" : undefined}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0, transition: { duration: 0.9, ease, delay: 0.1 + i * 0.08 } }}
                    onMouseEnter={() => scene.set({ ...p.scene, alpha: 1, y: 1.4, scale: 0.75 }, 1.4)}
                    onFocus={() => scene.set({ ...p.scene, alpha: 1, y: 1.4, scale: 0.75 }, 1.4)}
                    onClick={() => {
                      sound.play("select");
                      finish(p.href);
                    }}
                    className="panel group flex items-center justify-between gap-4 p-5 text-left transition-colors hover:border-line-2 md:min-h-40 md:flex-col md:items-start md:p-7"
                  >
                    <span className="flex items-center gap-3">
                      <span className="relative flex size-2.5">
                        <span className="pulse-ring absolute inset-0 rounded-full" style={{ background: p.tone }} />
                        <span className="relative size-2.5 rounded-full" style={{ background: p.tone }} />
                      </span>
                      <span className="label">{String(i + 1).padStart(2, "0")}</span>
                    </span>
                    <span className="flex w-full items-end justify-between gap-4 md:mt-auto">
                      <span>
                        <span className="block text-[clamp(1.15rem,1.6vw,1.45rem)] font-medium tracking-[-0.02em]">{p.title}</span>
                        <span className="mt-1 block text-[14px] text-mute">{p.sub}</span>
                      </span>
                      <ArrowUpRight className="size-5 shrink-0 text-mute transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden />
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
