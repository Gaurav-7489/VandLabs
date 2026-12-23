"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { automotive } from "@/lib/content";
import { useReducedMotion } from "@/lib/hooks";
import { AnimatePresence, motion } from "motion/react";
import { EASE, SplitHeading } from "@/components/motion";

const STEPS = [
  { k: "Command Centre", title: "See the dealership at a glance", body: "Track available inventory, capital tied up in stock, ageing vehicles, prospective profit and priority actions from the same workspace.", image: "command-centre" },
  { k: "Inventory", title: "Know every vehicle in stock", body: "Search and filter inventory, view availability and valuations, and manage vehicle records in one place.", image: "inventory" },
  { k: "Leads & customers", title: "Move enquiries through the pipeline", body: "Review the vehicle, source, stage, assigned owner, last contact and next action. Filter overdue enquiries so follow-ups stay visible.", image: "leads" },
  { k: "Stock intelligence", title: "Understand how stock is moving", body: "See ageing and inventory cohorts, examine vehicle-level records and identify where stock needs attention.", image: "stock-intelligence" },
  { k: "Automations", title: "Make repetitive work manageable", body: "Create rules for recurring workflows and review recent runs in the automation workspace.", image: "automations" },
];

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

  return (
    <section ref={ref} data-theme="graphite" data-ambient="0.45" aria-labelledby={`${base}-title`} className="py-20 md:py-28">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="t-eyebrow">Product · {automotive.name}</p>
            <SplitHeading as="h2" id={`${base}-title`} className="t-section mt-4" text="Intelligence built for real operations." />
          </div>
          <p className="t-lead text-mute lg:col-span-4 lg:col-start-9 lg:self-end">An inside look at the actual dealership workspace — from stock and sales to operational intelligence.</p>
        </div>

        <div className="relative mt-12 overflow-hidden border border-[#665b42] bg-[#151318] lg:mt-16">
          <Image src="/images/automotive/cinema.webp" alt="" fill loading="eager" sizes="100vw" className="object-cover object-[center_66%] opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/45 to-black/15" aria-hidden />
          <div className="relative grid gap-7 p-4 text-white sm:p-7 lg:grid-cols-12 lg:gap-9 lg:p-9">
            <ol className="border-t border-white/20 lg:col-span-4" aria-label="Product screens">
              {STEPS.map((s, i) => (
                <li key={s.k} className="border-b border-white/20">
                  <button type="button" aria-current={i === step ? "step" : undefined} aria-controls={`${base}-screen`} onClick={() => { setAuto(false); setStep(i); }} className={`relative grid w-full grid-cols-[2.5rem_1fr] py-4 text-left transition-colors ${i === step ? "text-white" : "text-white/65 hover:text-white"}`}>
                    {i === step && <motion.span layoutId={`${base}-step-marker`} className="absolute left-0 top-0 h-full w-[2px] bg-[#eed398]" transition={{ type: "spring", stiffness: 380, damping: 34 }} aria-hidden />}
                    <span className={`pl-3 font-mono text-[13px] ${i === step ? "text-[#eed398]" : ""}`}>{String(i+1).padStart(2,"0")}</span>
                    <span>
                      <span className="block text-[17px] font-semibold">{s.k}</span>
                      <AnimatePresence initial={false}>
                        {i === step && <motion.span key="body" className="block overflow-hidden" initial={reduced ? false : {height:0,opacity:0}} animate={{height:"auto",opacity:1}} exit={{height:0,opacity:0}} transition={{duration:reduced?0:0.3,ease:EASE}}>
                          <span className="block pt-2 text-[15px] leading-snug text-white/80">{s.title}. {s.body}</span>
                        </motion.span>}
                      </AnimatePresence>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="self-center lg:col-span-8">
              <div id={`${base}-screen`} className="overflow-hidden rounded-lg border border-[#c7bda6] bg-[#efeee9] shadow-[0_18px_70px_#0008] text-[#24221d]">
                <div className="flex items-center justify-between gap-3 border-b border-[#d4d0c7] px-3 py-3 sm:px-5">
                  <span className="flex items-center gap-2 text-[12px] font-semibold sm:text-[14px]"><span className="size-2 rounded-full bg-[#907342]" aria-hidden />{STEPS[step].k}</span>
                  <span className="text-[10px] font-medium uppercase tracking-[.09em] text-[#6f624a] sm:text-[11px]">Actual UI · Synthetic test data</span>
                </div>
                <div className="relative aspect-[16/10] overflow-hidden bg-[#e8ebe8]">
                  <AnimatePresence initial={false} mode="wait">
                    <motion.div key={step} className="absolute inset-0" initial={reduced?false:{opacity:0,x:10}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-10}} transition={{duration:reduced?0:.22,ease:EASE}}>
                      <Image src={`/images/automotive/${STEPS[step].image}.webp`} alt={`Actual VandLabs Automotive Intelligence ${STEPS[step].k} screen with synthetic demo data`} fill loading="eager" sizes="(min-width: 1024px) 58vw, 94vw" className="object-contain" />
                    </motion.div>
                  </AnimatePresence>
                  {/* every screen is fetched up front, so a step shows its image the moment it is chosen */}
                  <div className="hidden" aria-hidden>
                    {STEPS.map((s) => (
                      <Image key={s.image} loading="eager" src={`/images/automotive/${s.image}.webp`} alt="" width={1440} height={900} sizes="(min-width: 1024px) 58vw, 94vw" />
                    ))}
                  </div>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[13px]">
                <span className="text-white/65">Screenshots from the product repository.</span>
                {auto && !reduced && <button type="button" onClick={()=>setAuto(false)} className="text-[#f1da9b] underline underline-offset-4">Pause preview</button>}
                {!auto && !reduced && <button type="button" onClick={()=>setAuto(true)} className="text-[#f1da9b] underline underline-offset-4">Play preview</button>}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link href={`/products/${automotive.slug}`} className="btn btn-primary">Explore Automotive Intelligence</Link>
          <a href="https://vandlabs-automobile-intelligence.vercel.app/showroom" target="_blank" rel="noopener noreferrer" className="btn btn-ghost">View live showroom <ArrowUpRight size={16} aria-hidden /></a>
          <a href={automotive.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Open dealership app <ArrowUpRight size={16} aria-hidden /></a>
        </div>
      </div>
    </section>
  );
}
