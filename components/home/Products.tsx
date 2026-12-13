import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { divisions } from "@/lib/content";
import { Split } from "@/components/ui/Split";

/** The two products, side by side, over the split particle field (torus = Studio, lattice = Intelligence). */
export function Products() {
  const items = [
    { key: "studio", theme: "theme-studio", d: divisions.studio },
    { key: "intel", theme: "theme-intel", d: divisions.intelligence },
  ] as const;
  return (
    <section id="products" data-scene="split split alpha=0.8 y=0.6 scale=0.9" aria-labelledby="products-title" className="relative scroll-mt-10 py-28 md:py-40">
      <div className="container-x">
        <div className="mb-14 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="dot-label mb-6" data-reveal>
              Our products
            </p>
            <h2 id="products-title" className="display max-w-[14ch] text-[clamp(2.6rem,6vw,6rem)]" data-reveal="split">
              <Split>Two products.</Split> <em className="text-mute">One system.</em>
            </h2>
          </div>
          <p className="max-w-sm text-[16px] leading-relaxed text-mute" data-reveal>
            VandLabs is the parent company. Each product has its own team and focus, and both share the same way of working.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {items.map(({ key, theme, d }, i) => (
            <Link
              key={key}
              href={d.href}
              data-spot
              data-reveal
              data-cursor="view"
              data-cursor-label="Explore"
              data-transition-label={d.name}
              style={{ ["--reveal-delay" as string]: `${i * 120}ms` }}
              className={`panel group flex min-h-[34rem] flex-col overflow-hidden p-7 transition-[border-color,transform] duration-700 hover:-translate-y-1 hover:border-line-2 md:p-10 ${theme}`}
            >
              <span className="flex items-center justify-between">
                <span className="dot-label">{d.kicker}</span>
                <span className="flex size-12 items-center justify-center rounded-full border border-line transition-colors duration-500 group-hover:border-accent group-hover:bg-accent group-hover:text-ink">
                  <ArrowUpRight className="size-5" aria-hidden />
                </span>
              </span>

              <span className="mt-auto block pt-24">
                <span className="label block">{d.name}</span>
                <span className="mt-4 block max-w-[16ch] text-[clamp(2rem,3.4vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.04em]">{d.headline}</span>
                <span className="mt-5 block max-w-md text-[15px] leading-relaxed text-mute">{d.line}</span>
              </span>

              <span className="mt-8 flex flex-wrap gap-2 border-t border-line pt-6">
                {d.disciplines.map((x) => (
                  <span key={x} className="pill transition-colors duration-500 group-hover:border-line-2">
                    {x}
                  </span>
                ))}
              </span>
              {/* accent glow */}
              <span
                className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[80%] -translate-x-1/2 rounded-full opacity-25 blur-3xl transition-opacity duration-700 group-hover:opacity-50"
                style={{ background: "rgb(var(--accent-rgb))" }}
                aria-hidden
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
