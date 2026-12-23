"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { automotive } from "@/lib/content";
import { useReducedMotion } from "@/lib/hooks";
import { AnimatePresence, motion } from "motion/react";
import { EASE, SplitHeading } from "@/components/motion";
import styles from "./ProductWalkthrough.module.css";

/* `focus` is the part of each real screen the copy talks about: left, top, width, height in percent. */
const STEPS = [
  { k: "Command Centre", title: "See the dealership at a glance", body: "Track available inventory, capital tied up in stock, ageing vehicles, prospective profit and priority actions from the same workspace.", image: "command-centre", focus: [16.4, 19.6, 82.2, 17.2] },
  { k: "Inventory", title: "Know every vehicle in stock", body: "Search and filter inventory, view availability and valuations, and manage vehicle records in one place.", image: "inventory", focus: [16.4, 26.8, 82.2, 8.4] },
  { k: "Leads & customers", title: "Move enquiries through the pipeline", body: "Review the vehicle, source, stage, assigned owner, last contact and next action. Filter overdue enquiries so follow-ups stay visible.", image: "leads", focus: [52.6, 36.4, 45.8, 62] },
  { k: "Stock intelligence", title: "Understand how stock is moving", body: "See ageing and inventory cohorts, examine vehicle-level records and identify where stock needs attention.", image: "stock-intelligence", focus: [16.4, 19.6, 82.2, 16.4] },
  { k: "Automations", title: "Make repetitive work manageable", body: "Create rules for recurring workflows and review recent runs in the automation workspace.", image: "automations", focus: [16.4, 19.6, 82.2, 31] },
];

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
    <section ref={ref} data-theme="night" data-scene="data" data-ambient="0.4" aria-labelledby={`${base}-title`} className="overflow-hidden py-24 md:py-36">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12">
          <SplitHeading as="h2" id={`${base}-title`} className="t-section lg:col-span-8" text="Intelligence built for real operations." />
          <p className="t-lead text-mute lg:col-span-4 lg:self-end">An inside look at the actual dealership workspace — from stock and sales to operational intelligence.</p>
        </div>
      </div>

      <div className={`theme-dark ${styles.stage}`}>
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
                  <Image src={`/images/automotive/${STEPS[step].image}.webp`} alt={`Actual VandLabs Automotive Intelligence ${STEPS[step].k} screen with synthetic demo data`} fill loading="eager" sizes="(min-width: 1024px) 64vw, 94vw" className="object-cover object-left-top" />
                </motion.div>
              </AnimatePresence>
              <span className={styles.focus} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }} aria-hidden />
              {/* every screen is fetched up front, so a step shows its image the moment it is chosen */}
              <div className="hidden" aria-hidden>
                {STEPS.map((s) => (
                  <Image key={s.image} loading="eager" src={`/images/automotive/${s.image}.webp`} alt="" width={1440} height={900} sizes="(min-width: 1024px) 64vw, 94vw" />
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
                    className={`block w-full py-2.5 text-left transition-colors duration-200 ${i === step ? "text-white" : "text-white/60 hover:text-white"}`}
                  >
                    <span className="block text-[clamp(1.25rem,1rem+0.7vw,1.625rem)] font-[560] leading-tight tracking-[-0.035em]">{s.k}</span>
                    <AnimatePresence initial={false}>
                      {i === step && (
                        <motion.span key="body" className="block overflow-hidden" initial={reduced ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduced ? 0 : 0.35, ease: EASE }}>
                          <span className="block max-w-[46ch] pt-1.5 text-[16px] leading-snug text-white/80">{s.title}. {s.body}</span>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </button>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-[14px] text-white/65">
              Actual interface, synthetic test data.
              {!reduced && (
                <button type="button" onClick={() => setAuto((v) => !v)} className="ml-3 min-h-11 text-white underline underline-offset-4">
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
