import { pillars, principles } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";

/** Chapter 07 */
export function WhyVandlabs() {
  return (
    <section aria-labelledby="why-title" className="relative border-t border-line bg-ink py-28 md:py-40">
      <div className="container-x">
        <SectionHead index="07" label="Why VandLabs" id="why-title" title="Not simply a website agency.">
          We understand businesses, identify operational opportunities and engineer digital systems that enable
          growth.
        </SectionHead>
        <ol className="mt-20 grid border-t border-line md:grid-cols-3">
          {pillars.map((p, i) => (
            <li
              key={p.title}
              className={`relative py-10 md:px-8 md:py-14 ${i > 0 ? "border-t border-line md:border-l md:border-t-0" : "md:pl-0"}`}
              data-reveal
              style={{ ["--reveal-delay" as string]: `${i * 100}ms` }}
            >
              <span className="font-mono text-[11px] text-dim">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-10 text-[clamp(1.6rem,2.4vw,2.25rem)] font-medium tracking-tight">{p.title}</h3>
              <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-mute">{p.body}</p>
            </li>
          ))}
        </ol>
        <figure className="mt-24 border-t border-line pt-14 md:grid md:grid-cols-12" data-reveal>
          <p className="label md:col-span-3">Principle</p>
          <blockquote className="mt-6 max-w-[22ch] text-[clamp(1.8rem,3.6vw,3.4rem)] font-medium leading-[1.08] tracking-tight md:col-span-9 md:mt-0">
            “{principles[4]}”
          </blockquote>
        </figure>
      </div>
    </section>
  );
}
