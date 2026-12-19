"use client";

import { useState } from "react";
import { ArrowUpRight, MoveHorizontal, Smartphone, Monitor, Tablet } from "lucide-react";

function Concept({custom}: {custom: boolean}) {
  return <div className={custom ? "vl-concept vl-concept--custom" : "vl-concept"} aria-hidden="true">
    <div className="vl-concept__nav"><b>{custom ? "FORMA." : "Company"}</b><div><span>Services</span><span>Work</span><span>Contact</span></div><span className="vl-concept__cta">Book a call</span></div>
    <div className="vl-concept__body">
      <div><p>{custom ? "DIGITAL EXPERIENCES / BUILT TO PERFORM" : "WELCOME TO OUR WEBSITE"}</p><h3>{custom ? "Make the first impression count." : "Quality services for your business."}</h3><p>{custom ? "A clear path from discovery to action." : "We offer a wide range of services."}</p><span className="vl-concept__cta">{custom ? "Explore our work" : "Learn more"} <ArrowUpRight size={12} /></span></div>
      <div className="vl-concept__art"><div/><div/><div/></div>
    </div>
    <div className="vl-concept__cards">{(custom ? ["Built around the customer","Clear, purposeful UX","Ready for every device"] : ["Service one","Service two","Service three"]).map(s=><span key={s}>{s}</span>)}</div>
  </div>;
}
export function DesignCompare() {
  const [position, setPosition] = useState(52);
  const [device, setDevice] = useState<"desktop"|"tablet"|"mobile">("desktop");
  return <section aria-labelledby="compare-title" className="container-x py-20 md:py-28" data-scene="split studio alpha=0.22">
    <div className="vl-lab-heading" data-reveal><div><p className="label mb-4">Experience engineering</p><h2 id="compare-title" className="display text-[clamp(2rem,4.5vw,4rem)]">From template to intentional design.</h2></div><p className="max-w-md text-mute leading-relaxed">Compare two illustrative layouts. Change the viewport to see how the same ideas adapt to the available space.</p></div>
    <div className="vl-compare-panel">
      <div className="vl-compare-controls" role="group" aria-label="Preview device">
        {([["desktop",Monitor],["tablet",Tablet],["mobile",Smartphone]] as const).map(([key, Icon])=><button type="button" key={key} aria-pressed={device===key} onClick={()=>setDevice(key)}><Icon size={16} aria-hidden />{key}</button>)}
      </div>
      <div className="vl-compare-stage">
        <div className="vl-compare-device" data-device={device} style={{"--split": `${position}%`} as React.CSSProperties}>
          <Concept custom />
          <div className="vl-compare-before"><Concept custom={false}/></div>
          <div className="vl-compare-divider" aria-hidden="true"><span><MoveHorizontal size={19}/></span></div>
          <input aria-label="Compare template and custom design" type="range" min={0} max={100} value={position} onChange={e=>setPosition(Number(e.target.value))}/>
        </div>
      </div>
      <div className="vl-compare-caption"><span>Generic template</span><span>Drag to compare</span><span>Custom concept</span></div>
    </div>
  </section>;
}
