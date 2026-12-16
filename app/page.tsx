import { HomeHero } from "@/components/sections/HomeHero";
import { Worldwide } from "@/components/sections/Worldwide";
import { Statement } from "@/components/sections/Statement";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Capabilities } from "@/components/sections/Capabilities";
import { Process } from "@/components/sections/Process";
import { Clients } from "@/components/sections/Clients";
import { FinalCta } from "@/components/sections/FinalCta";

/* Each section sets the page palette as it scrolls in: flight (night) → statement → signal → bone → cobalt → night. */
export default function HomePage() {
  return (
    <>
      <Worldwide />
      <HomeHero />
      <Statement />
      <SelectedWork />
      <Capabilities />
      <Process />
      <Clients />
      <FinalCta />
    </>
  );
}
