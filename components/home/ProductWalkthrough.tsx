"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { automotive } from "@/lib/content";
import { useReducedMotion } from "@/lib/hooks";
import { AnimatePresence, motion } from "motion/react";
import { EASE, SplitHeading, Reveal } from "@/components/motion";

/* One illustrative journey through the product, with the same demonstration record at every step. */
const STEPS = [
  { k: "Inventory", title: "The vehicle is in stock", body: "Every vehicle has one record: status, days in stock and where it is listed." },
  { k: "Enquiry", title: "A buyer asks about it", body: "Enquiries from the website, phone, marketplaces and messaging arrive in one queue, matched to the vehicle." },
  { k: "Pipeline", title: "It becomes a tracked lead", body: "The enquiry becomes an opportunity with an owner and a stage, from first contact to handover." },
  { k: "Follow-up", title: "Nobody forgets the next step", body: "The next action is scheduled and assigned, with a reminder if it slips." },
  { k: "Dashboard", title: "Managers see the whole picture", body: "Stock age, pipeline and team activity on one current view, without assembling a report." },
];

function Screen({ step }: { step: number }) {
  const row = "flex items-center justify-between gap-3 border-b border-line py-2.5 text-[14px]";
  return (
    <div key={step} className="demo-stage flex h-full flex-col">
      {step === 0 && (
        <div>
          <p className="t-eyebrow mb-3">Vehicle inventory</p>
          {[
            ["2021 Hatchback · Silver", "In stock · 12 days", true],
            ["2019 SUV · Black", "Reserved · 34 days", false],
            ["2022 Sedan · White", "In stock · 5 days", false],
            ["2020 SUV · Blue", "Test drive booked · 21 days", false],
          ].map(([a, b, hi]) => (
            <div key={a as string} className={`${row} ${hi ? "bg-accent/10 px-2 text-fg" : "text-mute"}`}>
              <span className={hi ? "font-medium text-fg" : ""}>{a}</span>
              <span className="font-mono text-[13px]">{b}</span>
            </div>
          ))}
        </div>
      )}
      {step === 1 && (
        <div className="grid gap-3">
          <Reveal as="p" y={12} className="t-eyebrow">Enquiry queue</Reveal>
          <div className="border border-accent/60 bg-ink p-4">
            <p className="flex justify-between text-[13px] text-mute">
              <span>Website form · 09:42</span>
              <span className="text-accent">Matched: 2021 Hatchback</span>
            </p>
            <p className="mt-2 text-[16px] leading-snug">“Is the 2021 hatchback still available? Could I see it on Saturday?”</p>
          </div>
          {["Marketplace · 09:15 · 2022 Sedan", "Phone · 08:50 · 2019 SUV"].map((x) => (
            <p key={x} className="border border-line bg-ink p-3 text-[14px] text-mute">
              {x}
            </p>
          ))}
        </div>
      )}
      {step === 2 && (
        <div>
          <p className="t-eyebrow mb-3">Sales pipeline</p>
          <div className="grid grid-cols-4 gap-2">
            {["New", "Contacted", "Test drive", "Handover"].map((col, i) => (
              <div key={col} className="min-h-40 border border-line bg-ink p-2">
                <p className="text-[13px] font-medium">{col}</p>
                {i === 2 ? (
                  <p className="demo-piece mt-2 border-l-2 border-accent bg-ink-3 p-2 text-[13px] leading-snug">
                    2021 Hatchback
                    <span className="block text-mute">Owner: Sales A</span>
                  </p>
                ) : i < 2 ? (
                  <p className="mt-2 bg-ink-3 p-2 text-[13px] text-mute">{i === 0 ? "2022 Sedan" : "2019 SUV"}</p>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      )}
      {step === 3 && (
        <div>
          <p className="t-eyebrow mb-3">Follow-ups due</p>
          {[
            ["Confirm Saturday test drive", "2021 Hatchback · Today 11:00", true],
            ["Send finance options", "2019 SUV · Today 15:00", false],
            ["Check in after viewing", "2022 Sedan · Tomorrow", false],
          ].map(([a, b, hi]) => (
            <div key={a as string} className={row}>
              <span className="flex items-center gap-3">
                <span className={`size-4 border ${hi ? "border-accent bg-accent" : "border-line-2"}`} aria-hidden />
                <span className={hi ? "font-medium" : "text-mute"}>{a}</span>
              </span>
              <span className="font-mono text-[13px] text-mute">{b}</span>
            </div>
          ))}
        </div>
      )}
      {step === 4 && (
        <div className="grid gap-3">
          <Reveal as="p" y={12} className="t-eyebrow">Dealership overview</Reveal>
          <div className="grid grid-cols-2 gap-px bg-line md:grid-cols-4">
            {[
              ["Vehicles in stock", "48"],
              ["Open enquiries", "17"],
              ["Follow-ups due", "6"],
              ["Avg. days in stock", "31"],
            ].map(([k, v]) => (
              <div key={k} className="bg-ink p-3">
                <p className="text-[13px] text-mute">{k}</p>
                <p className="mt-1 font-mono text-[22px]">{v}</p>
              </div>
            ))}
          </div>
          <div className="flex h-24 items-end gap-2 border border-line bg-ink p-3" aria-hidden>
            {[30, 45, 38, 60, 52, 74, 66, 80].map((h, i) => (
              <span key={i} className="demo-bar flex-1 bg-fg/60" style={{ height: `${h}%`, ["--d" as string]: i }} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Screen 5. Automotive Intelligence, step by step. The steps advance on their own while the
 * section is on screen (never with reduced motion) and stop as soon as the visitor picks one.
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
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !visible || reduced) return;
    const id = window.setTimeout(() => setStep((s) => (s + 1) % STEPS.length), 4200);
    return () => window.clearTimeout(id);
  }, [auto, visible, reduced, step]);

  return (
    <section ref={ref} data-theme="graphite" aria-labelledby="product-title" className="py-20 md:py-28">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="flex flex-wrap items-center gap-3">
              <span className="t-eyebrow">Product · {automotive.name}</span>
              <span className="inline-flex h-7 items-center gap-2 border border-line-2 px-2.5 font-mono text-[12px] font-medium uppercase tracking-[0.06em]">
                <span className="size-1.5 rounded-full bg-signal" aria-hidden />
                {automotive.status}
              </span>
            </p>
            <SplitHeading as="h2" id="product-title" className="t-section mt-4" text="Intelligence built for real operations." />
          </div>
          <p className="t-lead text-mute lg:col-span-4 lg:col-start-9 lg:self-end">{automotive.line} One enquiry, followed from the first message to the manager’s dashboard.</p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
          <ol className="border-t border-line lg:col-span-4" aria-label="Walkthrough steps">
            {STEPS.map((s, i) => (
              <li key={s.k} className="border-b border-line">
                <button
                  type="button"
                  aria-current={i === step ? "step" : undefined}
                  aria-controls={`${base}-screen`}
                  onClick={() => {
                    setAuto(false);
                    setStep(i);
                  }}
                  className={`relative grid w-full grid-cols-[2.75rem_1fr] py-4 text-left transition-colors duration-200 ${i === step ? "text-fg" : "text-mute hover:text-fg"}`}
                >
                  {i === step ? (
                    <motion.span layoutId={`${base}-step-marker`} className="absolute -left-px top-0 h-full w-[2px] bg-accent" transition={{ type: "spring", stiffness: 380, damping: 34 }} aria-hidden />
                  ) : null}
                  <span className={`pl-3 font-mono text-[13px] ${i === step ? "text-accent" : ""}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block text-[17px] font-medium tracking-[-0.015em]">
                      {s.k}: {s.title}
                    </span>
                    <AnimatePresence initial={false}>
                      {i === step ? (
                        <motion.span
                          key="body"
                          className="block overflow-hidden"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: EASE }}
                        >
                          <span className="block pt-1.5 text-[15px] leading-snug text-mute">{s.body}</span>
                        </motion.span>
                      ) : null}
                    </AnimatePresence>
                  </span>
                  {i === step && auto && visible && !reduced ? <span key={step} className="walk-timer absolute bottom-0 left-0 h-px bg-accent" aria-hidden /> : null}
                </button>
              </li>
            ))}
          </ol>

          <div className="lg:col-span-8">
            <div id={`${base}-screen`} aria-live="polite" className="relative border border-line bg-ink-2">
              <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3">
                <span className="flex items-center gap-2 text-[14px] font-medium">
                  <span className="size-2.5 bg-accent" aria-hidden />
                  Automotive Intelligence
                </span>
                <span className="demo-label">Illustrative interface · demo data</span>
              </div>
              <div className="min-h-[340px] p-4 md:p-6">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={step}
                    className="h-full"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.32, ease: EASE }}
                  >
                    <Screen step={step} />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-[60ch] text-[14px] text-mute">{automotive.statusNote}</p>
              <Link href={`/products/${automotive.slug}`} className="btn btn-primary">
                Explore Automotive Intelligence
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
