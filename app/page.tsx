import { Hero } from "@/components/home/Hero";
import { Statement } from "@/components/home/Statement";
import { Products } from "@/components/home/Products";
import { Capabilities } from "@/components/home/Capabilities";
import { Work } from "@/components/home/Work";
import { Process } from "@/components/home/Process";
import { Testimonials } from "@/components/home/Proof";
import { FinalCta } from "@/components/sections/FinalCta";
import { methodology } from "@/lib/content";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Statement />
      <Products />
      <Capabilities />
      <Work />
      <Process
        steps={methodology}
        label="Our process"
        title="How we work"
      />
      <Testimonials />
      <FinalCta />
    </>
  );
}
