import { Hero } from "@/components/home/Hero";
import { SelectedWork } from "@/components/home/SelectedWork";
import { Divisions } from "@/components/home/Divisions";
import { Expertise } from "@/components/home/Expertise";
import { ProductWalkthrough } from "@/components/home/ProductWalkthrough";
import { Process } from "@/components/home/Process";
import { GlobalPresence } from "@/components/home/GlobalPresence";
import { Testimonials } from "@/components/home/Testimonials";
import { Contact } from "@/components/home/Contact";

/*
 * Homepage, about ten screens. Each section names a chapter (data-theme) and the page eases into it:
 * night (hero) → paper (work) → night (divisions, services, process) → graphite (product)
 * → warm (presence) → paper (clients) → contact.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <SelectedWork />
      <Divisions />
      <Expertise />
      <ProductWalkthrough />
      <Process />
      <GlobalPresence />
      <Testimonials />
      <Contact />
    </>
  );
}
