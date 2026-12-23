"use client";

import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { services } from "@/lib/content";
import { LogoMark } from "@/components/ui/Logo";
import { AnimatePresence, motion } from "motion/react";
import { EASE, SplitHeading, Reveal } from "@/components/motion";

/* ---------------------------------------------------------------- demos (all illustrative) */

function BrandDemo() {
  const swatches = ["#000000", "#1f1f1f", "#8c8c8c", "#ffffff", "#f63131"];
  return (
    <div className="demo-grid grid h-full grid-cols-6 grid-rows-4 gap-2">
      <div className="demo-piece col-span-3 row-span-2 flex items-center justify-center bg-ink" style={{ ["--d" as string]: 0 }}>
        <LogoMark className="h-14 w-auto text-fg" />
      </div>
      <div className="demo-piece col-span-3 row-span-1 flex items-center px-4 bg-ink-3" style={{ ["--d" as string]: 1 }}>
        <span className="text-[18px] tracking-[0.34em]">VANDLABS</span>
      </div>
      <div className="demo-piece col-span-3 row-span-1 grid grid-cols-5" style={{ ["--d" as string]: 2 }}>
        {swatches.map((c) => (
          <span key={c} style={{ background: c }} className="border border-line" />
        ))}
      </div>
      <div className="demo-piece col-span-2 row-span-2 flex flex-col justify-between bg-ink-3 p-3" style={{ ["--d" as string]: 3 }}>
        <span className="text-[44px] font-semibold leading-none tracking-[-0.04em]">Aa</span>
        <span className="text-[13px] text-mute">Display · 600</span>
      </div>
      <div className="demo-piece col-span-2 row-span-2 bg-ink p-3" style={{ ["--d" as string]: 4 }}>
        <div className="grid h-full grid-cols-4 gap-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i} className="border-x border-accent/30" />
          ))}
        </div>
      </div>
      <div className="demo-piece col-span-2 row-span-2 flex flex-col justify-end gap-2 bg-accent p-3 text-accent-ink" style={{ ["--d" as string]: 5 }}>
        <span className="text-[13px] font-medium">Business card</span>
        <span className="h-1 w-10 bg-accent-ink" />
      </div>
    </div>
  );
}

function WebDemo() {
  return (
    <div className="flex h-full flex-col items-center justify-center">
      <div className="web-frame border border-line-2 bg-ink">
        <div className="flex h-6 items-center gap-1.5 border-b border-line px-2">
          <span className="size-1.5 rounded-full bg-line-2" />
          <span className="size-1.5 rounded-full bg-line-2" />
          <span className="size-1.5 rounded-full bg-line-2" />
        </div>
        <div className="web-page p-3">
          <div className="web-hero">
            <span className="block h-3 w-3/4 bg-fg" />
            <span className="mt-1.5 block h-3 w-1/2 bg-fg" />
            <span className="mt-3 block h-2 w-2/3 bg-mute/40" />
            <span className="mt-3 block h-5 w-20 bg-accent" />
          </div>
          <div className="web-img bg-ink-3" />
          <div className="web-cards">
            {[0, 1, 2].map((i) => (
              <span key={i} className="block h-12 border border-line bg-ink-2" />
            ))}
          </div>
        </div>
      </div>
      <p className="mt-4 font-mono text-[13px] text-mute">
        <span className="web-size" aria-hidden />
      </p>
    </div>
  );
}

function SoftwareDemo() {
  const rows = [
    ["Order #1042", "Approved", "accent"],
    ["Order #1043", "Awaiting stock", "mute"],
    ["Order #1044", "Approved", "accent"],
    ["Order #1045", "Needs review", "signal"],
  ];
  return (
    <div className="grid h-full grid-cols-[auto_1fr] border border-line bg-ink">
      <div className="flex w-12 flex-col items-center gap-3 border-r border-line py-3 md:w-32 md:items-start md:px-3">
        {["Orders", "Stock", "Customers", "Reports"].map((x, i) => (
          <span key={x} className={`text-[13px] ${i === 0 ? "text-fg" : "text-mute"}`}>
            <span className="hidden md:inline">{x}</span>
            <span className="md:hidden">{x[0]}</span>
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-3 p-3">
        <div className="grid grid-cols-3 gap-2">
          {[
            ["Open orders", "24"],
            ["Due today", "7"],
            ["Exceptions", "1"],
          ].map(([k, v], i) => (
            <div key={k} className="demo-piece border border-line bg-ink-2 p-2" style={{ ["--d" as string]: i }}>
              <p className="text-[12px] text-mute">{k}</p>
              <p className="font-mono text-[18px]">{v}</p>
            </div>
          ))}
        </div>
        <ul className="border-t border-line">
          {rows.map(([a, b, c], i) => (
            <li key={a} className="demo-piece flex items-center justify-between border-b border-line py-1.5 text-[13px]" style={{ ["--d" as string]: i + 3 }}>
              <span>{a}</span>
              <span className={c === "accent" ? "text-accent" : c === "signal" ? "text-signal" : "text-mute"}>{b}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex h-14 items-end gap-1.5">
          {[38, 52, 44, 70, 58, 82, 64].map((h, i) => (
            <span key={i} className="demo-bar flex-1 bg-fg/60" style={{ height: `${h}%`, ["--d" as string]: i }} />
          ))}
        </div>
      </div>
    </div>
  );
}

function Pipeline({ steps }: { steps: { k: string; v: string }[] }) {
  return (
    <ol className="pipeline grid h-full content-center gap-2">
      {steps.map((s, i) => (
        <li key={s.k} className="pipeline-step grid grid-cols-[1.75rem_1fr] items-start gap-3" style={{ ["--d" as string]: i }}>
          <span className="pipeline-node mt-0.5 flex size-7 items-center justify-center border border-line-2 font-mono text-[12px]">{i + 1}</span>
          <span className="border-b border-line pb-2">
            <span className="block text-[14px] font-medium">{s.k}</span>
            <span className="block text-[13.5px] leading-snug text-mute">{s.v}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

const AI_STEPS = [
  { k: "Customer enquiry", v: "“Is the 2021 hatchback still available? Could I see it on Saturday?”" },
  { k: "Intent classification", v: "Test drive request" },
  { k: "Data extraction", v: "Vehicle: 2021 hatchback · Preferred day: Saturday" },
  { k: "Business rules", v: "Vehicle in stock → route to sales, offer Saturday slots" },
  { k: "CRM update", v: "Lead created and linked to the vehicle record" },
  { k: "Human follow-up", v: "A salesperson confirms the time and replies" },
];
const DATA_STEPS = [
  { k: "Raw", v: "Invoices, spreadsheets and form entries in different formats" },
  { k: "Structured", v: "One table: date, product, region, value" },
  { k: "Analysis", v: "Region B sales down 12% month on month" },
  { k: "Dashboard", v: "Weekly view by region, refreshed automatically" },
  { k: "Decision", v: "Review pricing and stock in Region B" },
];

const DEMOS: Record<string, { node: ReactNode; caption: string }> = {
  "visual-branding": { node: <BrandDemo />, caption: "A brand system assembling: mark, wordmark, color, type, grid, application." },
  "web-design-development": { node: <WebDemo />, caption: "One layout adapting from desktop to tablet to phone." },
  "custom-software": { node: <SoftwareDemo />, caption: "An internal operations tool: orders, exceptions and throughput in one view." },
  "ai-automation": { node: <Pipeline steps={AI_STEPS} />, caption: "How an enquiry moves through an AI-assisted workflow, with a person in the loop." },
  "data-intelligence": { node: <Pipeline steps={DATA_STEPS} />, caption: "From scattered records to a decision." },
};

function Viewfinder({ index, total, children }: { index: number; total: number; children: ReactNode }) {
  return (
    <div className="viewfinder relative border border-line bg-ink-2 p-5 pt-12 md:p-8 md:pt-14">
      <span className="vf-corner tl" aria-hidden />
      <span className="vf-corner tr" aria-hidden />
      <span className="vf-corner bl" aria-hidden />
      <span className="vf-corner br" aria-hidden />
      <span className="absolute left-5 top-4 flex items-center gap-2 md:left-8 md:top-5" aria-hidden>
        <i className="vf-rec" />
        <span className="font-mono text-[12px] font-medium uppercase tracking-[0.06em] text-mute">Demo</span>
      </span>
      <span className="absolute right-5 top-4 font-mono text-[12px] font-medium text-mute md:right-8 md:top-5" aria-hidden>
        {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </span>
      {children}
    </div>
  );
}

/**
 * Screen 4. Five services, one stage. Tabs on wide screens (arrow keys move between them),
 * an accordion on small screens. Each demo is illustrative and labelled as such.
 */
export function Expertise() {
  const [active, setActive] = useState(0);
  const [openIdx, setOpenIdx] = useState(0);
  const base = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const s = services[active];

  const onKey = (e: KeyboardEvent) => {
    const n = services.length;
    let next = active;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (active + 1) % n;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (active - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section data-theme="night" data-ambient="0.45" aria-labelledby="expertise-title" className="py-20 md:py-28">
      <div className="container-x">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Reveal as="p" y={12} className="t-eyebrow">What we build</Reveal>
            <SplitHeading as="h2" id="expertise-title" className="t-section mt-4" text="Five ways we help a business grow." />
          </div>
          <div className="lg:col-span-5 lg:col-start-8 lg:self-end">
            <Link href="/services" className="text-link">
              All services <span className="arrow" aria-hidden>↗</span>
            </Link>
          </div>
        </div>

        {/* wide screens: tabs and one stage */}
        <div className="mt-12 hidden gap-10 lg:grid lg:grid-cols-12">
          <div role="tablist" aria-label="Services" aria-orientation="vertical" className="border-t border-line lg:col-span-4" onKeyDown={onKey}>
            {services.map((x, i) => (
              <button
                key={x.slug}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`${base}-tab-${i}`}
                aria-selected={i === active}
                aria-controls={`${base}-panel`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                data-tone={x.division === "studio" ? "studio" : x.slug === "data-intelligence" ? "data" : "intelligence"}
                className={`expertise-tab group relative grid w-full grid-cols-[2.5rem_1fr] items-baseline border-b border-line py-5 text-left transition-colors duration-200 ${
                  i === active ? "text-fg" : "text-mute hover:text-fg"
                }`}
              >
                {/* the active marker slides between tabs */}
                {i === active ? (
                  <motion.span layoutId={`${base}-tab-marker`} className="absolute -bottom-px left-0 h-[2px] w-full bg-accent" transition={{ type: "spring", stiffness: 380, damping: 34 }} aria-hidden />
                ) : null}
                <span className={`font-mono text-[13px] ${i === active ? "text-accent" : ""}`}>{x.index}</span>
                <span>
                  <span className="block text-[clamp(1.125rem,1rem+0.5vw,1.5rem)] font-extrabold uppercase leading-none [font-stretch:88%]">{x.title}</span>
                  <span className={`expertise-tab-body block text-[15px] leading-snug text-mute ${i === active ? "is-open" : ""}`}>
                    <span className="block overflow-hidden">
                      <span className="block pt-2">{x.proposition}</span>
                    </span>
                  </span>
                </span>
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            id={`${base}-panel`}
            aria-labelledby={`${base}-tab-${active}`}
            className="lg:col-span-8"
            data-tone={s.division === "studio" ? "studio" : s.slug === "data-intelligence" ? "data" : "intelligence"}
          >
            <Viewfinder index={active} total={services.length}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={s.slug}
                  className="demo-stage h-[min(52svh,460px)]"
                  initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -12, filter: "blur(4px)" }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  {DEMOS[s.slug]?.node}
                </motion.div>
              </AnimatePresence>
            </Viewfinder>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-[56ch] text-[15px] text-mute">
                <span className="demo-label mr-2">Illustrative</span>
                {DEMOS[s.slug]?.caption}
              </p>
              <Link href={`/services/${s.slug}`} className="btn btn-ghost">
                Explore {s.short.toLowerCase()}
              </Link>
            </div>
          </div>
        </div>

        {/* small screens: accordion */}
        <div className="mt-10 border-t border-line lg:hidden">
          {services.map((x, i) => {
            const open = i === openIdx;
            return (
              <div
                key={x.slug}
                className="border-b border-line"
                data-tone={x.division === "studio" ? "studio" : x.slug === "data-intelligence" ? "data" : "intelligence"}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`${base}-acc-${i}`}
                    onClick={() => setOpenIdx(open ? -1 : i)}
                    className="grid min-h-16 w-full grid-cols-[2.25rem_1fr_auto] items-center py-4 text-left"
                  >
                    <span className={`font-mono text-[13px] ${open ? "text-accent" : "text-mute"}`}>{x.index}</span>
                    <span className="text-[19px] font-medium tracking-[-0.02em]">{x.title}</span>
                    <span className={`text-[20px] transition-transform duration-300 ${open ? "rotate-45" : ""}`} aria-hidden>
                      +
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                {open ? (
                  <motion.div
                    key="body"
                    id={`${base}-acc-${i}`}
                    className="overflow-hidden"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                  >
                  <div className="pb-6">
                    <p className="t-body text-mute">{x.proposition}</p>
                    <div className="mt-5">
                      <Viewfinder index={i} total={services.length}>
                        <div className="demo-stage min-h-[300px]">{DEMOS[x.slug]?.node}</div>
                      </Viewfinder>
                    </div>
                    <p className="mt-3 text-[14px] text-mute">
                      <span className="demo-label mr-2">Illustrative</span>
                      {DEMOS[x.slug]?.caption}
                    </p>
                    <Link href={`/services/${x.slug}`} className="text-link mt-2">
                      Explore {x.short.toLowerCase()} <span className="arrow" aria-hidden>↗</span>
                    </Link>
                  </div>
                  </motion.div>
                ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
