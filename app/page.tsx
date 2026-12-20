import { IntelligenceShowcase } from "@/components/home/IntelligenceShowcase";
import { Hero } from "@/components/home/Hero";
import { SelectedWork } from "@/components/home/SelectedWork";
import { Divisions } from "@/components/home/Divisions";
import { Expertise } from "@/components/home/Expertise";
import { ProductWalkthrough } from "@/components/home/ProductWalkthrough";
import { Process } from "@/components/home/Process";
import { GlobeFlight } from "@/components/home/GlobeFlight";
import { GlobalPresence } from "@/components/home/GlobalPresence";
import { Testimonials } from "@/components/home/Testimonials";
import { Contact } from "@/components/home/Contact";
import { Marquee } from "@/components/ui/Marquee";
import { expertiseMenu } from "@/lib/content";

const disciplines = expertiseMenu.flatMap((d) => d.items.map((i) => i.label));

/* Homepage: globe flight opening, brand hero, work, products, process, presence, contact. */
export default function HomePage() {
  return (
    <>
      <GlobeFlight />
      <Hero />
      <SelectedWork />
      <Divisions />
      <Expertise />
      <ProductWalkthrough />
      <IntelligenceShowcase />
      <Process />
      <GlobalPresence />
      <Testimonials />
      <section data-theme="night" aria-label="What we do">
        <Marquee items={disciplines} />
      </section>
      <Contact />
    </>
  );
}
