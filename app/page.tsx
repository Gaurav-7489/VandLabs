import { HomeHero } from "@/components/sections/HomeHero";
import { About } from "@/components/sections/About";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { FieldGallery } from "@/components/sections/FieldGallery";
import { Capabilities } from "@/components/sections/Capabilities";
import { Methodology } from "@/components/sections/Methodology";
import { Divisions } from "@/components/sections/Divisions";
import { WhyVandlabs } from "@/components/sections/WhyVandlabs";
import { Testimonials } from "@/components/sections/Testimonials";
import { FinalCta } from "@/components/sections/FinalCta";
import { ScrollStory } from "@/components/sections/ScrollStory";
import { IndustryNetwork } from "@/components/scenes/IndustryNetwork";
import { methodology } from "@/lib/content";

// Each block sets the shape of the global particle field while it is in view (see Experience.tsx).
const approachSteps = methodology.map((m) => ({ index: m.index, title: m.title, body: m.body }));

export default function HomePage() {
  return (
    <>
      <div data-scene="mark brand x=4.3 y=1.1 scale=0.95 my=4.6 ms=0.5">
        <HomeHero />
      </div>
      <div data-scene="core brand x=-5 scale=0.8 alpha=0.45 my=5 ms=0.45">
        <About />
      </div>
      <div data-scene="cloud brand alpha=0.3">
        <SelectedWork />
      </div>
      <div data-scene="split split alpha=0.55 y=0.4 scale=0.9 ms=0.5">
        <FieldGallery />
      </div>
      <div data-scene="rings brand x=3.4 alpha=0.3 my=6.5 ms=0.5">
        <Capabilities />
      </div>
      <div data-scene="rings brand x=3.4 alpha=0.3 my=6.5 ms=0.5">
        <section aria-labelledby="approach" className="container-x py-20 md:py-32">
          <h2 id="approach" className="label mb-12">
            Our approach
          </h2>
          <ScrollStory id="approach" label="How we work" steps={approachSteps} />
        </section>
      </div>
      <div data-scene="core brand alpha=0.35 scale=1.4 ms=0.6">
        <Methodology />
      </div>
      <div data-scene="terrain intel alpha=0.6">
        <Divisions />
      </div>
      <IndustryNetwork />
      <div data-scene="core brand alpha=0.4">
        <WhyVandlabs />
      </div>
      <div data-scene="core brand alpha=0.35 scale=1.4">
        <Testimonials />
      </div>
      <div data-scene="cloud brand alpha=0.3">
        <FinalCta />
      </div>
    </>
  );
}

