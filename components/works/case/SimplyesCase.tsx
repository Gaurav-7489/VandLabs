import { getWork } from "@/lib/content";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Guide } from "@/components/home/Guide";
import { Contact } from "@/components/home/Contact";
import { Imagined, Paperwork, Voice } from "@/components/works/case/CaseParts";
import { HouseDoor } from "@/components/works/case/Doors";
import { Journey } from "@/components/works/case/Journey";
import { Limits } from "@/components/works/case/Limits";
import { NextProject } from "@/components/works/case/NextProject";
import { PaperScene } from "@/components/works/case/PaperScene";

const STOPS = [
  { at: "#journey", name: "the five steps" },
  { at: "#limits", name: "where help stops" },
  { at: "[aria-labelledby=brief-title]", name: "the brief" },
  { at: "[aria-labelledby=next-title]", name: "the next project" },
  { at: "[aria-labelledby=cta-title]", name: "contact" },
];

export function SimplyesCase() {
  const w = getWork("simplyes")!;
  return (
    <>
      <PaperScene>
        <div className="container-x pt-[4.75rem] md:pt-[6.2rem]">
          <Breadcrumbs items={[{ label: "Work", href: "/works" }, { label: w.title, href: `/works/${w.slug}` }]} />
        </div>
        <div className="container-x pb-[clamp(1.5rem,5svh,3.5rem)]">
          <h1 id="case-title" className="t-hero hero-in">{w.title}</h1>
          <p className="t-lead hero-in mt-5 max-w-[44ch]" style={{ ["--i" as string]: 1 }}>
            They help Indians in Germany with passports, visas and declarations. It starts as a lot of paper. <span className="motion-reduce:hidden">Scroll to sort it.</span>
          </p>
        </div>
      </PaperScene>
      <Journey />
      <Limits />
      <Paperwork w={w} />
      <Imagined w={w} pick={[0, 2, 3, 4]} />
      <Voice client={w.client} />
      <NextProject slug="bhoomi-builders" title={getWork("bhoomi-builders")!.title} line="A house that is drawn, then built">
        <HouseDoor />
      </NextProject>
      <Guide stops={STOPS} />
      <Contact about="like=simplyes" ask="Ask for something similar" />
    </>
  );
}
