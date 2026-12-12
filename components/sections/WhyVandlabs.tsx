import { pillars, principles } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";
import { Split } from "@/components/ui/Split";

/** Chapter 07 */
export function WhyVandlabs() {
  return (
    <section aria-labelledby="why-title" className="py-24 md:py-36">
      <div className="container-x">
        <SectionHead
          label="Why VandLabs"
          id="why-title"
          title="Not simply"
          sub="a website agency."
          aside="We understand businesses, identify operational opportunities and engineer digital systems that enable growth."
        >
          Three commitments that shape every engagement.
        </SectionHead>

        <ol className="mt-16 grid border-l border-t border-line md:mt-20 md:grid-cols-3">
          {pillars.map((p, i) => (
            <li
              key={p.title}
              className="group tick cross relative flex min-h-[17rem] flex-col border-b border-r border-line p-5 md:p-6"
              data-spot
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
            >
              <span className="font-mono text-[13px] text-accent">{i + 1}.0</span>
              <h3 className="mt-auto pt-14 text-[clamp(1.6rem,2.2vw,2rem)] leading-[1.1] tracking-[-0.035em]">{p.title}</h3>
              <p className="mt-3 max-w-xs text-[15px] leading-[1.55] text-mute">{p.body}</p>
              <span className="gline" aria-hidden />
            </li>
          ))}
        </ol>

        <figure className="mt-20 grid gap-6 border-t border-line pt-10 md:grid-cols-12">
          <figcaption className="dot-label md:col-span-4">Principle</figcaption>
          <blockquote data-reveal="split" className="max-w-[24ch] text-[clamp(1.75rem,3vw,2.75rem)] leading-[1.12] tracking-[-0.035em] md:col-span-8">
            <Split>{principles[4]}</Split>
          </blockquote>
        </figure>
      </div>
    </section>
  );
}
