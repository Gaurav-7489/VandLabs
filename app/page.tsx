import { HomeHero } from "@/components/sections/HomeHero";
import { Statement } from "@/components/sections/Statement";
import { SelectedWork } from "@/components/sections/SelectedWork";
import { Capabilities } from "@/components/sections/Capabilities";
import { Process } from "@/components/sections/Process";
import { Worldwide } from "@/components/sections/Worldwide";
import { Clients } from "@/components/sections/Clients";
import { FinalCta } from "@/components/sections/FinalCta";

/* Each section sets the page palette as it scrolls in: night → signal → bone → night (flight) → cobalt → night. */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <Statement />
      <SelectedWork />
      <Capabilities />
      <Process />
      <Worldwide />
      <Clients />
      <FinalCta />
    </>
  );
}
