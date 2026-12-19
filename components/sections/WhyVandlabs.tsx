import { pillars, principles } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";
import { Split } from "@/components/ui/Split";

/** Chapter 07: three commitments set as a ruled table, closed by a principle. */
export function WhyVandlabs() {
  return (
    <section aria-labelledby="why-title" className="py-24 md:py-40 lg:py-48">
      <div className="container-x">
        <SectionHead
          index="07"
          label="Why VandLabs"
          id="why-title"
          title="Not simply"
          sub="a website agency."
          aside="We understand businesses, identify operational opportunities and engineer digital systems that enable growth."
        >
          Three commitments that shape every engagement.
        </SectionHead>

        <ol className="mt-16 border-t border-fg md:mt-28">
          {pillars.map((p, i) => (
            <li
              key={p.title}
              className="group row-fill relative grid gap-4 border-b border-line py-10 md:grid-cols-12 md:items-baseline md:gap-x-10 md:py-14"
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
            >
              <span className="font-mono text-[13px] text-accent md:col-span-1">{i + 1}.0</span>
              <h3 className="display text-[clamp(2rem,4.4vw,4rem)] leading-[0.95] tracking-[-0.05em] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-2 md:col-span-6">
                {p.title}
              </h3>
              <p className="max-w-sm text-[16px] leading-[1.55] text-mute md:col-span-4 md:col-start-9">{p.body}</p>
              <span className="gline" aria-hidden />
            </li>
          ))}
        </ol>

        <figure className="mt-16 grid gap-6 md:mt-24 md:grid-cols-12">
          <figcaption className="flex items-start gap-4 md:col-span-3">
            <span className="dot-label">Principle</span>
          </figcaption>
          <blockquote
            data-reveal="split"
            className="max-w-[22ch] text-[clamp(2rem,4.2vw,3.75rem)] font-semibold leading-[1] tracking-[-0.045em] md:col-span-9"
          >
            <Split>{principles[4]}</Split>
          </blockquote>
        </figure>
      </div>
    </section>
  );
}
