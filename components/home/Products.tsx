import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { divisions } from "@/lib/content";
import { StudioArt, IntelArt } from "@/components/ui/Illustrations";

/** The two products. One picture, one name, one line each: the detail lives on their own pages. */
export function Products() {
  const items = [
    { key: "studio", theme: "theme-studio", d: divisions.studio, Art: StudioArt, cta: "Explore Studio" },
    { key: "intel", theme: "theme-intel", d: divisions.intelligence, Art: IntelArt, cta: "Explore Automotive Intelligence" },
  ] as const;
  return (
    <section id="products" data-scene="split split alpha=0.55 y=0.4 scale=0.9 ms=0.5" aria-labelledby="products-title" className="relative scroll-mt-10 py-28 md:py-36">
      <div className="container-x">
        <div className="mb-12 max-w-2xl md:mb-16">
          <p className="eyebrow mb-6" data-reveal>
            Our products
          </p>
          <h2 id="products-title" className="display text-[clamp(2.4rem,5vw,4.8rem)]" data-reveal="split">
            Two products, one team behind them.
          </h2>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {items.map(({ key, theme, d, Art, cta }, i) => (
            <Link
              key={key}
              href={d.href}
              data-reveal
              data-transition-label={d.name}
              style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}
              className={`panel group flex flex-col overflow-hidden transition-[border-color,transform] duration-700 hover:-translate-y-1 hover:border-line-2 ${theme}`}
            >
              <span className="relative block border-b border-line bg-ink-2 px-6 pt-6 md:px-10 md:pt-10">
                <Art className="mx-auto block h-auto w-full max-w-[34rem] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]" />
              </span>
              <span className="flex flex-1 flex-col p-7 md:p-10">
                <span className="text-[14px] font-medium text-accent">{d.kicker.replace(/^Product 0\d — /, "")}</span>
                <span className="mt-3 block text-[clamp(1.7rem,2.6vw,2.4rem)] font-semibold leading-[1.05] tracking-[-0.035em]">{d.name}</span>
                <span className="mt-3 block max-w-md text-[16px] leading-relaxed text-mute">{d.line}</span>
                <span className="mt-8 inline-flex items-center gap-2 text-[15px] font-medium">
                  {cta}
                  <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
