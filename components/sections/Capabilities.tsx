import Link from "next/link";
import { services } from "@/lib/content";
import { SectionHead } from "@/components/ui/SectionHead";

/** Chapter 04: the four capabilities as an expandable index. */
export function Capabilities() {
  return (
    <section aria-labelledby="capabilities-title" className="py-24 md:py-36">
      <div className="container-x">
        <SectionHead
          label="Capabilities"
          id="capabilities-title"
          title="Four disciplines."
          sub="One connected system."
          action={{ href: "/services", label: "Discover our services", variant: "primary" }}
        >
          Each capability is engineered to solve an operational problem, not to decorate one.
        </SectionHead>

        <ol className="mt-16 border-t border-line md:mt-20">
          {services.map((s) => (
            <li key={s.slug} className="group relative border-b border-line" data-reveal style={{ ["--reveal-delay" as string]: `${Number(s.index) * 70}ms` }}>
              <details className="group/acc">
                <summary className="row-fill grid cursor-pointer list-none grid-cols-[2.5rem_1fr_auto] items-start gap-x-4 gap-y-3 py-7 md:grid-cols-12 md:py-9 [&::-webkit-details-marker]:hidden">
                  <span className="pt-1.5 font-mono text-[13px] text-accent md:col-span-2 md:pl-3.5">{s.index}</span>
                  <span className="text-[clamp(1.5rem,2.3vw,2rem)] leading-[1.15] tracking-[-0.035em] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-3 md:col-span-4">
                    {s.title}
                  </span>
                  <span
                    className="relative mt-2.5 size-4 shrink-0 md:order-last md:col-span-1 md:justify-self-end md:mr-5"
                    aria-hidden
                  >
                    <span className="absolute inset-x-0 top-1/2 h-px bg-fg" />
                    <span className="absolute inset-y-0 left-1/2 w-px bg-fg transition-transform duration-500 group-open/acc:scale-y-0" />
                  </span>
                  <span className="col-span-2 col-start-2 max-w-[48ch] text-[16px] leading-[1.6] text-mute md:col-span-5 md:col-start-auto md:pt-1">
                    {s.short} {s.problem}
                  </span>
                </summary>
                <div className="grid gap-6 pb-10 md:grid-cols-12">
                  <ul className="flex flex-wrap gap-2 md:col-span-5 md:col-start-3">
                    {s.deliverables.map((d) => (
                      <li key={d} className="pill">
                        {d}
                      </li>
                    ))}
                  </ul>
                  <div className="md:col-span-4 md:col-start-7">
                    <p className="text-[15px] leading-[1.6] text-mute">{s.intro}</p>
                    <Link href={`/services/${s.slug}`} className="btn btn-ghost mt-6">
                      Explore {s.title}
                    </Link>
                  </div>
                </div>
              </details>
              <span className="gline" aria-hidden />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
