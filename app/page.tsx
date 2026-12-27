import { IntelligenceShowcase } from "@/components/home/IntelligenceShowcase";
import { Hero } from "@/components/home/Hero";
import { SelectedWork } from "@/components/home/SelectedWork";
import { Divisions } from "@/components/home/Divisions";
import { ProductWalkthrough } from "@/components/home/ProductWalkthrough";
import { Process } from "@/components/home/Process";
import { GlobeFlight } from "@/components/home/GlobeFlight";
import { GlobalPresence } from "@/components/home/GlobalPresence";
import { Testimonials } from "@/components/home/Testimonials";
import { Contact } from "@/components/home/Contact";
import { DayStory } from "@/components/home/day/DayStory";
import { Guide } from "@/components/home/Guide";
import { ToneScope } from "@/components/layout/ToneScope";

/* Homepage: the opening flight with the headline over its end, then one continuous surface that changes tone under its sections. */
export default function HomePage() {
  return (
    <>
      <GlobeFlight />
      <Hero />
      <ToneScope>
        <Divisions />
        <DayStory />
        <ProductWalkthrough />
        <IntelligenceShowcase />
        <Process />
        <GlobalPresence />
        <Testimonials />
        <SelectedWork />
        <Contact />
      </ToneScope>
      <Guide />
    </>
  );
}
