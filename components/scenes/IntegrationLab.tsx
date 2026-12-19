"use client";

import { useEffect, useRef, useState } from "react";
import { Mail, CalendarDays, Users, FileText, Database, BarChart3, ArrowRight, ShieldCheck, Check, Play, RotateCcw, Workflow } from "lucide-react";
import { useInView } from "@/lib/hooks";

const CHANNELS = [
  { name: "Email", Icon: Mail, detail: "New customer message" },
  { name: "CRM", Icon: Users, detail: "Customer record matched" },
  { name: "Calendar", Icon: CalendarDays, detail: "Availability checked" },
  { name: "Documents", Icon: FileText, detail: "Relevant documents indexed" },
  { name: "Operations", Icon: Database, detail: "Operational context retrieved" },
  { name: "Analytics", Icon: BarChart3, detail: "Reporting context loaded" },
];
type Phase = "idle" | "processing" | "review" | "complete" | "declined";
export function IntegrationLab() {
  const [ref, visible] = useInView<HTMLElement>("0px");
  const [selected, setSelected] = useState([0, 1, 2, 3]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [completed, setCompleted] = useState<number[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    if (phase !== "processing") return;
    timer.current = setTimeout(() => {
      if (completed.length < selected.length) setCompleted(selected.slice(0, completed.length + 1));
      else setPhase("review");
    }, 480);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [phase, completed, selected]);
  const reset = () => { setCompleted([]); setPhase("idle"); };
  const toggle = (i: number) => {
    if (phase !== "idle") return;
    setSelected((s) => s.includes(i) ? s.filter((n) => n !== i) : [...s, i].sort((a,b) => a-b));
  };
  const busy = phase === "processing";
  const status = { idle: "Choose connected tools and run the sample.", processing: "Collecting context from selected tools…", review: "Draft ready for human review. Nothing has been sent.", complete: "Approved. Sample reply and reporting record prepared.", declined: "Rejected. No output was released." }[phase];

  return (
    <section ref={ref} aria-labelledby="integration-lab" className="container-x py-20 md:py-28" data-scene="rings intel alpha=0.24">
      <div className="vl-lab-heading" data-reveal>
        <div><p className="label mb-4">Connected intelligence</p><h2 id="integration-lab" className="display text-[clamp(2.1rem,4.5vw,4rem)]">Your tools. One coordinated workflow.</h2></div>
        <p className="max-w-md text-mute leading-relaxed">Select the systems you use, trace their data into an orchestration layer, then decide whether the proposed action should be released.</p>
      </div>
      <div className="vl-circuit" data-running={visible && busy}>
        <div className="vl-circuit__head"><span><i /> Workflow simulator</span><span>Illustrative · no live connections</span></div>
        <div className="vl-circuit__tools" role="group" aria-label="Choose connected tools">
          {CHANNELS.map(({name, Icon, detail}, i) => <button className="vl-circuit__tool" type="button" key={name} disabled={phase !== "idle"} aria-pressed={selected.includes(i)} onClick={() => toggle(i)} data-connected={selected.includes(i)} data-complete={completed.includes(i)}>
            <Icon size={23} strokeWidth={1.4} aria-hidden /><span>{name}<small>{completed.includes(i) ? "Context received" : selected.includes(i) ? "Connected" : "Disconnected"}</small></span>{completed.includes(i) && <Check className="vl-circuit__check" size={15} aria-hidden />}
            <span className="sr-only">{detail}</span>
          </button>)}
        </div>
        <div className="vl-circuit__bus" aria-hidden="true">{CHANNELS.map((_, i) => <div key={i} data-on={selected.includes(i)} style={{"--delay": `${i*110}ms`} as React.CSSProperties}><i /></div>)}</div>
        <div className="vl-circuit__stem" aria-hidden="true" />
        <div className="vl-circuit__core" data-active={busy}>
          <div className="vl-circuit__core-icon"><Workflow size={28} strokeWidth={1.3} aria-hidden /></div>
          <div><strong>VandLabs orchestration</strong><small>{busy ? "Processing selected context" : phase === "idle" ? "Ready for input" : "Context assembled"}</small></div>
          <span className="vl-circuit__counter">{completed.length}/{selected.length}</span>
        </div>
        <div className="vl-circuit__stem" aria-hidden="true" />
        <div className="vl-circuit__approval" data-review={phase === "review"}>
          <ShieldCheck size={22} strokeWidth={1.4} aria-hidden /><div><strong>Human approval</strong><small>{phase === "review" ? "Decision required" : phase === "complete" ? "Approved" : phase === "declined" ? "Rejected" : "Waiting for draft"}</small></div>
        </div>
        <div className="vl-circuit__footer">
          <div role="status" aria-live="polite"><p>{status}</p>{phase === "review" && <small>Sample reply: “Thanks for your enquiry. We can schedule a follow-up after confirming the details.”</small>}</div>
          <div className="vl-circuit__actions">
            {phase === "idle" && <button type="button" disabled={!selected.length} onClick={() => {setCompleted([]);setPhase("processing");}}><Play size={14} aria-hidden /> Run sample</button>}
            {phase === "review" && <><button type="button" onClick={() => setPhase("declined")}>Reject</button><button type="button" onClick={() => setPhase("complete")}>Approve <ArrowRight size={15} aria-hidden /></button></>}
            {phase !== "idle" && <button type="button" onClick={reset}><RotateCcw size={14} aria-hidden /> Reset</button>}
          </div>
        </div>
      </div>
    </section>
  );
}
