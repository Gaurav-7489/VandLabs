import { HomeHero } from "@/components/sections/HomeHero";
import { About } from "@/components/sections/About";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Capabilities } from "@/components/sections/Capabilities";
import { Divisions } from "@/components/sections/Divisions";
import { Methodology } from "@/components/sections/Methodology";
import { WhyVandlabs } from "@/components/sections/WhyVandlabs";
import { Testimonials } from "@/components/sections/Testimonials";
import { FinalCta } from "@/components/sections/FinalCta";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <About />
      <SelectedWork />
      <Capabilities />
      <Methodology />
      <Divisions />
      <WhyVandlabs />
      <Testimonials />
      <FinalCta />
    </>
  );
}
