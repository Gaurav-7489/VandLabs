import { Reveal, SplitHeading } from "@/components/motion";
import { SignalMap } from "../SignalMap";

/** The owner's signal map, where the page says that every channel ends in one place. */
export function Signals() {
  return (
    <section aria-labelledby="signals-title" className="pb-[clamp(5rem,10vw,10rem)]">
      <div className="container-x grid items-center gap-x-[6vw] gap-y-12 md:grid-cols-[1.15fr_1fr]">
        <div data-reveal="clip" data-calm className="theme-dark relative order-2 aspect-[4/5] max-h-[92svh] overflow-hidden rounded-[1.25rem] md:order-1 md:-ml-[1.5vw]">
          <SignalMap />
        </div>
        <div className="order-1 md:order-2">
          <SplitHeading as="h2" id="signals-title" className="t-section max-w-[12ch]" text="Wherever it comes from, it arrives in one place." />
          <Reveal as="p" delay={0.1} className="t-lead mt-7 max-w-[34ch]">Your website, a search, a post, an ad, a directory. People write wherever they happen to be.</Reveal>
          <Reveal as="p" delay={0.2} className="mt-5 max-w-[42ch] text-[17px] leading-[1.5] text-mute">We connect the places you already use, so that nobody has to look into five of them every morning.</Reveal>
        </div>
      </div>
    </section>
  );
}
