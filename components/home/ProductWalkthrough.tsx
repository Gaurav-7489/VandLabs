"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import { automotive } from "@/lib/content";
import { follow } from "@/lib/follow";
import { useReducedMotion } from "@/lib/hooks";
import { AnimatePresence, motion } from "motion/react";
import { EASE, SplitHeading } from "@/components/motion";
import { Shot, type Piece } from "@/components/products/Shot";
import styles from "./ProductWalkthrough.module.css";

/* `focus` is the part of each real screen the copy talks about: left, top, width, height in percent. */
const STEPS = [
  { k: "The desk", body: "What needs someone today, and what is already being taken care of.", image: "desk", focus: [9.6, 66.4, 80.8, 12.6] },
  { k: "Cars", body: "Every car from the day it is bought to the day it is sold: price, cost and days in stock.", image: "cars", focus: [11.7, 54, 76.4, 40.8] },
  { k: "Customers", body: "Every enquiry, who is following it up, and what happens next.", image: "customers", focus: [11.7, 54.2, 76.4, 45] },
  { k: "Money", body: "What the stock cost, what it could still earn, and what completed sales really earned.", image: "money", focus: [11.7, 38.6, 76.4, 15.8] },
  { k: "Waiting too long", body: "How long each car has stood there, and how much money it ties up.", image: "waiting", focus: [11.7, 41.5, 76.4, 15.6] },
  { k: "Follow-ups", body: "Rules that turn a new enquiry into a task for someone. Nothing is sent to a customer.", image: "follow", focus: [14.6, 82.6, 62, 17] },
];

const screen = (s: (typeof STEPS)[number]): Piece => [`automotive/screen-${s.image}`, 1600, 1000, `VandLabs Automotive Intelligence, ${s.k}, with sample data`];

/** Where a screen stands in the deck: 0 at the front, then one behind the other, the last just gone past us. */
const place = (i: number, step: number) => (i - step + STEPS.length) % STEPS.length;

/**
 * Turns the deck: it stands up out of the depth of the room as the section arrives, leans a little as it
 * passes, and follows the pointer. Everything is written to variables the styles use.
 */
function useTurn(stage: RefObject<HTMLDivElement | null>, still: boolean) {
  useEffect(() => {
    const el = stage.current;
    if (!el || still) return;
    let raf = 0, last = 0, hx = 0, hy = 0, x = 0, y = 0, at = -1;
    const aim = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      hx = (e.clientX / window.innerWidth) * 2 - 1;
      hy = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const r = el.getBoundingClientRect(), h = window.innerHeight;
      // 0 as its top comes in at the bottom of the window, 1 when it has the window to itself, 2 as it leaves
      const want = Math.min(1, Math.max(0, (h - r.top) / Math.min(h, r.height) / 0.92)) + Math.min(1, Math.max(0, -r.top / r.height));
      at = at < 0 ? want : follow(at, want, dt, 7, 1.4);
      x += (hx - x) * (1 - Math.exp(-dt * 4));
      y += (hy - y) * (1 - Math.exp(-dt * 4));
      const up = Math.min(1, at), e = 1 - (1 - up) ** 3;
      el.style.setProperty("--come", e.toFixed(4));
      el.style.setProperty("--go", Math.max(0, at - 1).toFixed(4));
      el.style.setProperty("--hx", x.toFixed(4));
      el.style.setProperty("--hy", y.toFixed(4));
      raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(draw); }
    }, { rootMargin: "120px" });
    io.observe(el);
    window.addEventListener("pointermove", aim, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", aim);
    };
  }, [stage, still]);
}

/**
 * The product: its six real screens stand one behind the other in a room. The one at the front leans toward
 * the reader, and the part the words are about is lifted out of it, still tied to its place by four threads.
 * Choosing a part sends the front screen past us and brings its own forward.
 */
export function ProductWalkthrough() {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const base = useId();
  useTurn(stage, reduced);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !visible || reduced) return;
    const id = window.setTimeout(() => setStep((s) => (s + 1) % STEPS.length), 6200);
    return () => window.clearTimeout(id);
  }, [auto, visible, reduced, step]);

  return (
    <section ref={ref} data-theme="night" data-scene="data" data-ambient="0.4" data-stop="product" aria-labelledby={`${base}-title`} className="overflow-hidden py-24 md:py-36">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12">
          <SplitHeading as="h2" id={`${base}-title`} className="t-section lg:col-span-8" text="Intelligence built for real operations." />
          <div className="lg:col-span-4 lg:self-end">
            <p className="flex items-baseline gap-2.5 text-[17px] text-mute">
              <span className="size-2 flex-none -translate-y-px rounded-full bg-signal" aria-hidden />
              {automotive.name}. {automotive.status}.
            </p>
            <p className="t-lead mt-3">{automotive.summary}</p>
          </div>
        </div>
      </div>

      <div ref={stage} className={styles.stage} data-running={auto && visible && !reduced ? "" : undefined}>
        <div className={styles.place}>
          <Image src="/images/automotive/cinema.webp" alt="" fill loading="eager" sizes="100vw" className={styles.scenery} data-zoom />
          <div className={styles.dusk} aria-hidden />
        </div>
        <div className={`container-x ${styles.layout}`}>
          <div id={`${base}-screen`} className={styles.room}>
            <div className={styles.deck}>
              {STEPS.map((s, i) => {
                const [left, top, width, height] = s.focus;
                const at = place(i, step);
                const lifted = { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` };
                return (
                  <div key={s.k} className={styles.sheet} data-at={at} aria-hidden={at ? true : undefined}>
                    <div className={styles.glass}>
                      <Shot piece={screen(s)} sizes="(min-width: 1024px) 62vw, 94vw" className="h-auto w-full" />
                      <span className={styles.dim} aria-hidden />
                      <span className={styles.hole} style={lifted} aria-hidden />
                    </div>
                    <div className={styles.piece} style={lifted} aria-hidden>
                      <div className={styles.crop}>
                        <div style={{ position: "absolute", left: `${(-left / width) * 100}%`, top: `${(-top / height) * 100}%`, width: `${10000 / width}%` }}>
                          <Shot piece={[screen(s)[0], 1600, 1000, ""]} sizes="(min-width: 1024px) 62vw, 94vw" className="h-auto w-full max-w-none" />
                        </div>
                      </div>
                    </div>
                    {[[left, top], [left + width, top], [left, top + height], [left + width, top + height]].map(([x, y]) => (
                      <span key={`${x} ${y}`} className={styles.thread} style={{ left: `${x}%`, top: `${y}%` }} aria-hidden />
                    ))}
                  </div>
                );
              })}
            </div>
          </div>

          <div className={styles.steps}>
            <ol aria-label="Product screens">
              {STEPS.map((s, i) => (
                <li key={s.k}>
                  <button
                    type="button"
                    aria-current={i === step ? "step" : undefined}
                    aria-controls={`${base}-screen`}
                    onClick={() => { setAuto(false); setStep(i); }}
                    className={`relative block w-full py-2.5 text-left transition-colors duration-200 ${i === step ? "text-fg" : "text-soft hover:text-fg"}`}
                  >
                    {i === step && <span key={step} className={styles.time} aria-hidden />}
                    <span className="block text-[clamp(1.25rem,1rem+0.7vw,1.625rem)] font-[560] leading-tight tracking-[-0.035em]">{s.k}</span>{" "}
                    <AnimatePresence initial={false}>
                      {i === step && (
                        <motion.span key="body" className="block overflow-hidden" initial={reduced ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : 0.35, ease: EASE }}>
                          <span className="block max-w-[46ch] pt-1.5 text-[16px] leading-snug text-mute">{s.body}</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-[14px] text-mute">
              The real interface, with sample data.
              {!reduced && (
                <button type="button" onClick={() => setAuto((v) => !v)} className="ml-3 min-h-11 text-fg underline underline-offset-4">
                  {auto ? "Pause preview" : "Play preview"}
                </button>
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="container-x mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Link href={`/products/${automotive.slug}`} className="btn btn-primary">Explore Automotive Intelligence</Link>
        <a href="https://vandlabs-automobile-intelligence.vercel.app/showroom" target="_blank" rel="noopener noreferrer" className="btn btn-ghost">View live showroom <ArrowUpRight size={16} aria-hidden /></a>
        <a href={automotive.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Open dealership app <ArrowUpRight size={16} aria-hidden /></a>
      </div>
    </section>
  );
}
