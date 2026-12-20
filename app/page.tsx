import { IntelligenceShowcase } from "@/components/home/IntelligenceShowcase";
import { Hero } from "@/components/home/Hero";
import { SelectedWork } from "@/components/home/SelectedWork";
import { Divisions } from "@/components/home/Divisions";
import { Expertise } from "@/components/home/Expertise";
import { Statement } from "@/components/home/Statement";
import { ProductWalkthrough } from "@/components/home/ProductWalkthrough";
import { Process } from "@/components/home/Process";
import { GlobeFlight } from "@/components/home/GlobeFlight";
import { GlobalPresence } from "@/components/home/GlobalPresence";
import { Testimonials } from "@/components/home/Testimonials";
import { Contact } from "@/components/home/Contact";

/* Homepage: globe flight opening, brand hero, work, products, process, presence, contact. */
export default function HomePage() {
  return (
    <>
      <GlobeFlight />
      <Hero />
      <SelectedWork />
      <Divisions />
      <Statement />
      <Expertise />
      <ProductWalkthrough />
      <IntelligenceShowcase />
      <Process />
      <GlobalPresence />
      <Testimonials />
      <Contact />
    </>
  );
}
