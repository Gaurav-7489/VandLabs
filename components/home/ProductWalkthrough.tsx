"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { automotive } from "@/lib/content";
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

/**
 * Screen 5. The actual dealership workspace, large, standing up out of the page as it arrives. Choosing
 * a part of the product changes the screen and moves one highlight to what the copy is about.
 */
export function ProductWalkthrough() {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const base = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !visible || reduced) return;
    const id = window.setTimeout(() => setStep((s) => (s + 1) % STEPS.length), 5500);
    return () => window.clearTimeout(id);
  }, [auto, visible, reduced, step]);

  const [left, top, width, height] = STEPS[step].focus;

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

      <div className={`${styles.stage}`}>
        <Image src="/images/automotive/cinema.webp" alt="" fill loading="eager" sizes="100vw" className={styles.scenery} data-zoom />
        <div className={styles.dusk} aria-hidden />
        <div className={`container-x ${styles.layout}`}>
          <div id={`${base}-screen`} className={styles.screen} data-settle>
            <div className={styles.glass}>
              <AnimatePresence initial={false}>
                <motion.div
                  key={step}
                  className="absolute inset-0"
                  initial={reduced ? false : { clipPath: "inset(0 0 0 100%)" }}
                  animate={{ clipPath: "inset(0 0 0 0%)", zIndex: 1 }}
                  exit={{ opacity: 0.999, zIndex: 0 }}
                  transition={{ duration: reduced ? 0 : 0.6, ease: EASE }}
                >
                  <Shot piece={screen(STEPS[step])} sizes="(min-width: 1024px) 64vw, 94vw" className="h-auto w-full" />
                </motion.div>
              </AnimatePresence>
              <span className={styles.focus} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }} aria-hidden />
              {/* every screen is fetched up front, so a step shows its image the moment it is chosen */}
              <div className="hidden" aria-hidden>
                {STEPS.map((s) => (
                  <Shot key={s.image} piece={screen(s)} sizes="(min-width: 1024px) 64vw, 94vw" />
                ))}
              </div>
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
                    className={`block w-full py-2.5 text-left transition-colors duration-200 ${i === step ? "text-fg" : "text-soft hover:text-fg"}`}
                  >
                    <span className="block text-[clamp(1.25rem,1rem+0.7vw,1.625rem)] font-[560] leading-tight tracking-[-0.035em]">{s.k}</span>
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
