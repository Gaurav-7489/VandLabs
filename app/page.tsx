import { IntelligenceShowcase } from "@/components/home/IntelligenceShowcase";
import { Hero } from "@/components/home/Hero";
import { SelectedWork } from "@/components/home/SelectedWork";
import { Divisions } from "@/components/home/Divisions";
import { ProductWalkthrough } from "@/components/home/ProductWalkthrough";
import { Process } from "@/components/home/Process";
import { GlobeFlight } from "@/components/home/GlobeFlight";
import { GlobalPresence } from "@/components/home/GlobalPresence";
import { Testimonials } from "@/components/home/Testimonials";
import { ClientSlides } from "@/components/home/slides/ClientSlides";
import { Start } from "@/components/home/start/Start";
import { Contact } from "@/components/home/Contact";
import { DayStory } from "@/components/home/day/DayStory";
import { Guide } from "@/components/home/Guide";
import { ToneScope } from "@/components/layout/ToneScope";
import { made } from "@/components/home/front/made";
import { automotive, dayStory, getService, methodology, reach, site } from "@/lib/content";

// The scenes run in the browser. They are handed the words they show, so that lib/content.ts itself stays on the server.
const { name, status, summary, slug, url } = automotive;
const day = {
  ...dayStory,
  night: { ...dayStory.night, steps: dayStory.night.steps.map((s) => ({ ...s, title: getService(s.slug)!.title, short: getService(s.slug)!.short })) },
};

/* Homepage: the opening flight with the headline over its end, then one continuous surface that changes tone under its sections. */
export default function HomePage() {
  return (
    <>
      <GlobeFlight made={made} places={reach} />
      <Hero location={site.location} />
      <ToneScope>
        <Divisions />
        <DayStory day={day} />
        <ClientSlides />
        <ProductWalkthrough product={{ name, status, summary, slug, url }} />
        <IntelligenceShowcase />
        <Process stages={methodology} />
        <Start />
        <GlobalPresence />
        <Testimonials />
        <SelectedWork />
        <Contact about="from=home" />
      </ToneScope>
      <Guide />
    </>
  );
}
