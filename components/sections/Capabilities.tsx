import Link from "next/link";
import { divisions, services } from "@/lib/content";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Split } from "@/components/ui/Split";
import { ServiceSchematic } from "@/components/ui/Schematics";

const groups = [
  { key: "studio", href: "/studio", name: divisions.studio.name, tag: "How you look" },
  { key: "intelligence", href: "/intelligence", name: divisions.intelligence.name, tag: "How you run" },
] as const;

/** What VandLabs does: four services, each shown as a drawing, grouped under the two divisions. */
export function Capabilities() {
  return (
    <section data-theme="signal" aria-labelledby="capabilities-title" className="py-24 md:py-36">
      <div className="container-x">
        <Eyebrow index="02" label="What we do" />
        <h2 id="capabilities-title" className="display mt-10 text-[clamp(2.75rem,7vw,7rem)] leading-[0.9] tracking-[-0.06em] md:mt-14" data-reveal="split">
          <Split>Two teams. Four services.</Split>
        </h2>

        <div className="mt-14 grid gap-14 md:mt-20 lg:grid-cols-2 lg:gap-5">
          {groups.map((g) => (
            <div key={g.key}>
              <Link href={g.href} className="group flex items-baseline justify-between border-b border-fg pb-3">
                <span className="text-[clamp(1.25rem,1.8vw,1.6rem)] font-semibold tracking-[-0.03em]">{g.name}</span>
                <span className="label transition-colors group-hover:text-fg">{g.tag} →</span>
              </Link>
              <ul className="mt-5 grid gap-5 sm:grid-cols-2">
                {services
                  .filter((s) => s.division === g.key)
                  .map((s, i) => (
                    <li key={s.slug} data-reveal style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}>
                      <Link href={`/services/${s.slug}`} className="group block">
                        <span className="stage block aspect-square">
                          <span className="absolute inset-0 transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.08]">
                            <ServiceSchematic index={Number(s.index) - 1} className="absolute inset-0 m-auto w-[86%]" />
                          </span>
                          <span className="fig absolute left-3 top-3 text-[#a09d96]">{s.index}</span>
                          <span className="absolute bottom-3 right-3 size-2 bg-[#ff650f] transition-transform duration-500 group-hover:scale-150" aria-hidden />
                        </span>
                        <span className="mt-4 block text-[clamp(1.2rem,1.6vw,1.5rem)] font-semibold leading-[1.1] tracking-[-0.035em]">{s.title}</span>
                        <span className="mt-1.5 block text-[15px] leading-[1.45] text-mute">{s.short}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
