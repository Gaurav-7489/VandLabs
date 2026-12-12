import { HomeHero } from "@/components/sections/HomeHero";
import { Capabilities } from "@/components/sections/Capabilities";
import { Divisions } from "@/components/sections/Divisions";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Methodology } from "@/components/sections/Methodology";
import { WhyVandlabs } from "@/components/sections/WhyVandlabs";
import { Testimonials } from "@/components/sections/Testimonials";
import { FinalCta } from "@/components/sections/FinalCta";

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <Capabilities />
      <Divisions />
      <SelectedWork />
      <Methodology />
      <WhyVandlabs />
      <Testimonials />
      <FinalCta />
    </>
  );
}
