import { getWork } from "@/lib/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Guide } from "@/components/home/Guide";
import { Contact } from "@/components/home/Contact";
import { Imagined, Paperwork, Voice } from "@/components/works/case/CaseParts";
import { Floors } from "@/components/works/case/Floors";
import { HouseScene } from "@/components/works/case/HouseScene";
import { PaperDoor } from "@/components/works/case/Doors";
import { NextProject } from "@/components/works/case/NextProject";

const STOPS = [
  { at: "#floors", name: "the site, floor by floor" },
  { at: "[aria-labelledby=brief-title]", name: "the brief" },
  { at: "[aria-labelledby=imagined-title]", name: "the pictures" },
  { at: "[aria-labelledby=cta-title]", name: "contact" },
];

export function BhoomiCase() {
  const w = getWork("bhoomi-builders")!;
  return (
    <>
      <HouseScene>
        <div className="container-x pt-[4.75rem] md:pt-[6.2rem]">
          <Breadcrumbs items={[{ label: "Work", href: "/works" }, { label: w.title, href: `/works/${w.slug}` }]} />
        </div>
        <div className="container-x pb-[clamp(1.5rem,5svh,3.5rem)]">
          <h1 id="case-title" className="t-hero hero-in">{w.title}</h1>
          <p className="t-lead hero-in mt-5 max-w-[46ch]" style={{ ["--i" as string]: 1 }}>
            “From first drawing to finished building” is how they describe their work. Their website went up the same way. <span className="motion-reduce:hidden">Scroll to build it.</span>
          </p>
        </div>
      </HouseScene>
      <Floors />
      <Paperwork w={w} />
      <Imagined w={w} pick={[2, 3, 4, 8, 5]} />
      <Voice client={w.client} />
      <NextProject slug="simplyes" title={getWork("simplyes")!.title} line="Passports, visas and declarations, put in order">
        <PaperDoor />
      </NextProject>
      <Guide stops={STOPS} />
      <Contact about="like=bhoomi-builders" ask="Ask for something similar" />
    </>
  );
}
