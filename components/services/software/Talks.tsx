import { SplitHeading, Reveal } from "@/components/motion";
import { SystemsMap } from "../SystemsMap";

/** The owner's map of tools wired into one system, in the place where the page talks about exactly that. */
export function Talks() {
  return (
    <section aria-labelledby="talks-title" className="pb-[clamp(5rem,10vw,10rem)]">
      <div className="container-x grid items-center gap-x-[6vw] gap-y-12 md:grid-cols-[1fr_1.15fr]">
        <div>
          <SplitHeading as="h2" id="talks-title" className="t-section max-w-[13ch]" text="It talks to the tools you already have." />
          <Reveal as="p" delay={0.1} className="t-lead mt-7 max-w-[34ch]">Email, calendar, invoicing. They stay where they are, and the data moves between them on its own.</Reveal>
          <Reveal as="p" delay={0.2} className="mt-5 max-w-[42ch] text-[17px] leading-[1.5] text-mute">Where it matters, a person says yes first. That is the gate in the middle.</Reveal>
        </div>
        <div data-reveal="clip" data-calm className="theme-dark relative aspect-[4/5] max-h-[92svh] overflow-hidden rounded-[1.25rem] md:-mr-[1.5vw]">
          <SystemsMap />
        </div>
      </div>
    </section>
  );
}
