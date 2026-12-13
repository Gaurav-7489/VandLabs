import { Hero } from "@/components/home/Hero";
import { Statement } from "@/components/home/Statement";
import { Products } from "@/components/home/Products";
import { Capabilities } from "@/components/home/Capabilities";
import { Work } from "@/components/home/Work";
import { Process } from "@/components/home/Process";
import { Principles, Testimonials } from "@/components/home/Proof";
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
        title={
          <>
            From first question <em className="text-mute">to a system that scales.</em>
          </>
        }
      />
      <Principles />
      <Testimonials />
      <FinalCta />
    </>
  );
}
