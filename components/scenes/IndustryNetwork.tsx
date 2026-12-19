"use client";
import { useState } from "react";
import { Building2, Car, ShoppingBag, Stethoscope, Scale, GraduationCap } from "lucide-react";
const INDUSTRIES = [
  {title:"Automotive", Icon:Car, body:"Connected inventory, enquiries and operational intelligence."},
  {title:"Real estate", Icon:Building2, body:"Property discovery, lead qualification and enquiry management."},
  {title:"Commerce", Icon:ShoppingBag, body:"Customer journeys, product experiences and connected operations."},
  {title:"Healthcare", Icon:Stethoscope, body:"Accessible digital experiences and administrative workflows."},
  {title:"Professional services", Icon:Scale, body:"Client intake, document workflows and service delivery."},
  {title:"Education", Icon:GraduationCap, body:"Institutional administration, reporting and digital platforms."},
];
export function IndustryNetwork() {
  const [active, setActive] = useState(0);
  return <section className="container-x py-20 md:py-28" aria-labelledby="industry-title" data-scene="core intel alpha=0.2">
    <div className="vl-lab-heading" data-reveal><div><p className="label mb-4">Systems across industries</p><h2 id="industry-title" className="display text-[clamp(2rem,4.5vw,4rem)]">Different problems. Connected capabilities.</h2></div><p className="max-w-md text-mute leading-relaxed">Explore examples of how VandLabs disciplines can be applied to different businesses.</p></div>
    <div className="vl-industry-panel">
      <div className="vl-orbit" aria-hidden="true"><div className="vl-orbit__ring"/><div className="vl-orbit__ring"/><div className="vl-orbit__ring"/><div className="vl-orbit__core">VL</div>{INDUSTRIES.map(({Icon,title},i)=><div className="vl-orbit__node" data-highlight={active===i} key={title} style={{"--angle": `${i*60-90}deg`, "--anti-angle": `${90-i*60}deg`} as React.CSSProperties}><Icon size={25} strokeWidth={1.4}/></div>)}</div>
      <div className="vl-industry-info"><div role="group" aria-label="Explore industries" className="vl-industry-buttons">{INDUSTRIES.map(({Icon,title},i)=><button type="button" key={title} aria-pressed={active===i} onClick={()=>setActive(i)}><Icon size={17} aria-hidden />{title}</button>)}</div><div key={active} className="vl-industry-description" role="status"><h3>{INDUSTRIES[active].title}</h3><p>{INDUSTRIES[active].body}</p></div></div>
    </div>
  </section>;
}
