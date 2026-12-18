import { BrandFilm } from "@/components/home/BrandFilms";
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

/* Homepage: hero, work, divisions, services, product, process, the globe flight, presence, clients, contact. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <BrandFilm film="brand" />
      <SelectedWork />
      <Divisions />
      <Expertise />
      <BrandFilm film="studio" />
      <ProductWalkthrough />
      <IntelligenceShowcase />
      <Process />
      <GlobeFlight />
      <GlobalPresence />
      <Testimonials />
      <Contact />
    </>
  );
}
