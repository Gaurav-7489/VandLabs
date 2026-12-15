"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/hooks";

/*
 * /intelligence: an illustrative automotive workflow. Vehicle records and customer enquiries enter
 * a connected system, are classified and routed, pass a human approval point, and leave as
 * follow-ups and reporting. The diagram is labelled as illustrative: it shows how such a workflow
 * can be structured and does not describe live product functionality.
 *
 * Desktop draws the branching diagram; small screens show the same steps as a sequence. Both use
 * the same buttons and the same explanation panel, so only one set of controls is in the
 * accessibility tree at a time.
 */

type Stage = "Input" | "Processing" | "Approval" | "Output";

type Node = {
  id: string;
  name: string;
  stage: Stage;
  cx: number;
  cy: number;
  role: string;
};

const W = 1100;
const H = 600;
const NW = 190;
const NH = 96;

const NODES: Node[] = [
  {
    id: "records",
    name: "Vehicle records",
    stage: "Input",
    cx: 150,
    cy: 170,
    role: "In this illustration, service histories and vehicle identifiers arrive from the workshop's existing records. The system reads them without changing the source.",
  },
  {
    id: "enquiries",
    name: "Customer enquiries",
    stage: "Input",
    cx: 150,
    cy: 430,
    role: "Enquiries from forms, email or messages are captured as they arrive, so none sits unread in a shared inbox.",
  },
  {
    id: "intake",
    name: "Intake & classification",
    stage: "Processing",
    cx: 440,
    cy: 300,
    role: "Each record and enquiry is labelled by type and urgency, so the next step receives a structured item rather than raw text.",
  },
  {
    id: "routing",
    name: "Analysis & routing",
    stage: "Processing",
    cx: 730,
    cy: 170,
    role: "The item is checked against rules the business sets and routed to the right outcome, for example a service follow-up or a sales conversation.",
  },
  {
    id: "approval",
    name: "Human approval",
    stage: "Approval",
    cx: 730,
    cy: 430,
    role: "A person reviews anything that will reach a customer or change a record. In this example, nothing moves past this point unreviewed.",
  },
  {
    id: "followup",
    name: "Follow-up messages",
    stage: "Output",
    cx: 1000,
    cy: 170,
    role: "Approved follow-ups, such as a service reminder or a reply to an enquiry, are prepared for sending.",
  },
  {
    id: "report",
    name: "Reporting summary",
    stage: "Output",
    cx: 1000,
    cy: 430,
    role: "Activity is summarised for the team: volumes, open items and outcomes over the period they choose.",
  },
];

const STAGES: Stage[] = ["Input", "Processing", "Approval", "Output"];

/** Right-angle conduits between nodes. `delay` is when each one starts to draw (seconds). */
const EDGES = [
  { id: "e1", from: "records", d: "M245 170 H295 V300 H345", delay: 0.6 },
  { id: "e2", from: "enquiries", d: "M245 430 H295 V300 H345", delay: 0.8 },
  { id: "e3", from: "intake", d: "M535 300 H585 V170 H635", delay: 1.6 },
  { id: "e4", from: "routing", d: "M730 218 V382", delay: 2.4 },
  { id: "e5", from: "approval", d: "M825 430 H865 V170 H905", delay: 3.2 },
  { id: "e6", from: "approval", d: "M825 430 H905", delay: 3.2 },
] as const;

/** When each node turns on, in order (seconds). */
const ON: Record<string, number> = {
  records: 0.2,
  enquiries: 0.4,
  intake: 1.2,
  routing: 2.0,
  approval: 2.8,
  followup: 3.6,
  report: 3.8,
};

const pct = (n: number, total: number) => `${(n / total) * 100}%`;

export function WorkflowDiagram() {
  const [selected, setSelected] = useState<string>("approval");
  const [run, setRun] = useState(false);
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const node = NODES.find((n) => n.id === selected) ?? NODES[4];

  // Start the drawing once the diagram scrolls into view; pause the signals while it is off screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setRun(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setRun(true);
          svgRef.current?.unpauseAnimations?.();
        } else {
          svgRef.current?.pauseAnimations?.();
        }
      },
      { rootMargin: "80px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const current = STAGES.indexOf(node.stage);

  return (
    <div className="grid gap-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <p className="label flex items-center gap-3">
          <span className="size-1.5 bg-accent" aria-hidden />
          Illustrative workflow
        </p>
        <p className="label">Automotive scope · example only</p>
      </div>

      <div ref={rootRef} className={`stage relative hidden w-full md:block ${run ? "flow-run" : ""}`} style={{ aspectRatio: `${W} / ${H}` }}>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
          <defs>
            <pattern id="flow-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M40 0H0V40" fill="none" stroke="rgba(236,237,238,0.05)" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill="url(#flow-grid)" />

          {EDGES.map((e) => (
            <path
              key={e.id}
              d={e.d}
              pathLength={1}
              fill="none"
              stroke={e.id === "e4" || e.id === "e5" || e.id === "e6" ? "rgba(146,188,221,0.85)" : "rgba(236,237,238,0.42)"}
              strokeWidth="1.6"
              className="flow-edge"
              style={{ ["--d" as string]: `${e.delay * 1000}ms` }}
            />
          ))}

          {!reduced &&
            EDGES.map((e, i) => (
              <circle key={`sig-${e.id}`} className="flow-signal" r="4" fill="#BAD6EF">
                <animateMotion dur={`${3.6 + (i % 3) * 0.5}s`} begin={`${3 + i * 0.55}s`} repeatCount="indefinite" path={e.d} />
              </circle>
            ))}
        </svg>

        {NODES.map((n) => {
          const on = n.id === selected;
          return (
            <button
              key={n.id}
              type="button"
              aria-pressed={on}
              onClick={() => setSelected(n.id)}
              className={`flow-node absolute flex flex-col justify-between border px-4 py-3 text-left transition-[border-color,background-color] duration-300 focus-visible:outline-offset-4 ${
                on ? "border-accent bg-[#131A27]" : n.stage === "Approval" ? "border-accent/70 bg-[#0D111A]" : "border-[rgba(236,237,238,0.3)] bg-[#0D111A] hover:border-[rgba(236,237,238,0.7)]"
              }`}
              style={{
                left: pct(n.cx - NW / 2, W),
                top: pct(n.cy - NH / 2, H),
                width: pct(NW, W),
                height: pct(NH, H),
                ["--d" as string]: `${(ON[n.id] ?? 0) * 1000}ms`,
              }}
            >
              <span className={`font-mono text-[10px] uppercase tracking-[0.08em] ${n.stage === "Approval" ? "text-accent" : "text-[#8290A0]"}`}>
                {String(NODES.indexOf(n) + 1).padStart(2, "0")} · {n.stage}
              </span>
              <span className="text-[clamp(0.8rem,1.15vw,1.05rem)] font-medium leading-tight tracking-[-0.02em] text-[#ECEDEE]">{n.name}</span>
            </button>
          );
        })}

        <span className="fig absolute bottom-3 left-3 text-[#8290A0]">Illustrative — not a live product</span>
        <span className="absolute bottom-3 right-3 size-2 bg-accent" aria-hidden />
      </div>

      {/* small screens: the same steps as a sequence */}
      <ol className="border-t border-line md:hidden">
        {NODES.map((n, i) => {
          const on = n.id === selected;
          return (
            <li key={n.id} className="border-b border-line">
              <button type="button" aria-pressed={on} onClick={() => setSelected(n.id)} className="grid w-full grid-cols-[2.75rem_1fr] items-baseline py-5 text-left">
                <span className="font-mono text-[12px] text-dim">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className={`block font-mono text-[10px] uppercase tracking-[0.08em] ${n.stage === "Approval" ? "text-accent" : "text-mute"}`}>{n.stage}</span>
                  <span className={`mt-1 block text-[1.15rem] font-medium tracking-[-0.02em] ${on ? "text-fg" : "text-soft"}`}>{n.name}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="grid gap-8 border border-line bg-ink-2 p-6 md:grid-cols-12 md:gap-6 md:p-8" aria-live="polite">
        <div className="md:col-span-7">
          <p className="label mb-3">
            {String(NODES.indexOf(node) + 1).padStart(2, "0")} · {node.stage}
          </p>
          <h3 className="text-[clamp(1.35rem,2.2vw,1.9rem)] font-medium leading-tight tracking-[-0.03em]">{node.name}</h3>
          <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-mute">{node.role}</p>
        </div>
        <dl className="md:col-span-5 md:border-l md:border-line md:pl-6">
          <div className="grid grid-cols-[7rem_1fr] border-b border-line py-3">
            <dt className="label">Position</dt>
            <dd className="mono-copy">
              {STAGES.map((s, i) => (
                <span key={s} className={i === current ? "text-accent" : "text-dim"}>
                  {i > 0 ? " → " : ""}
                  {s}
                </span>
              ))}
            </dd>
          </div>
          <div className="grid grid-cols-[7rem_1fr] border-b border-line py-3">
            <dt className="label">Human step</dt>
            <dd className="mono-copy">{node.stage === "Approval" ? "Yes — approval point" : "Not required here"}</dd>
          </div>
          <div className="grid grid-cols-[7rem_1fr] border-b border-line py-3">
            <dt className="label">Status</dt>
            <dd className="mono-copy">Illustrative step</dd>
          </div>
        </dl>
      </div>

      <p className="max-w-[70ch] text-[14px] leading-relaxed text-mute">
        This is an illustrative example of how an automotive workflow could be structured. It does not describe a live VandLabs product,
        and not every step shown is live functionality.
      </p>
    </div>
  );
}
