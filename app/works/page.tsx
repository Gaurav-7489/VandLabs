import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { works } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/ui/PageHero";
import { FinalCta } from "@/components/sections/FinalCta";

export const metadata = pageMetadata({
  title: "Work",
  description: "Selected work from VandLabs: brand systems, digital platforms and intelligent systems built for real businesses.",
  path: "/works",
});

export default function WorksPage() {
  return (
    <>
      <PageHero
        label="Selected work"
        title="Systems built for real businesses."
        intro="Every project begins with how the business operates. These are the engagements we can share publicly, documented without inflated numbers."
      />
      <section data-scene="cloud brand alpha=0.35" aria-label="Case studies" className="container-x py-20 md:py-28">
        <ul className="grid gap-x-8 gap-y-20 md:grid-cols-2">
          {works.map((w, i) => (
            <li key={w.slug} className={i % 2 ? "md:mt-32" : ""}>
              <Link href={`/works/${w.slug}`} className="group block" aria-label={`${w.title}${w.published ? " case study" : ", case study in preparation"}`}>
                <div className="relative overflow-hidden rounded-2xl border border-line bg-ink-2" data-cursor="view">
                  {w.cover ? (
                    <Image
                      loading="eager"
                      src={w.cover.src}
                      alt={w.cover.alt}
                      width={w.cover.width}
                      height={w.cover.height}
                      sizes="(min-width: 768px) 46vw, 100vw"
                      className="aspect-[4/3] h-auto w-full object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="grid-bg flex aspect-[4/3] items-center justify-center">
                      <span className="label flex items-center gap-2 text-cyan">
                        <span className="size-1.5 animate-pulse rounded-full bg-accent" aria-hidden /> Case study in preparation
                      </span>
                    </div>
                  )}
                </div>
                <div className="mt-6 flex items-start justify-between gap-6">
                  <div>
                    <p className="label mb-3">
                      {w.industry}
                      {w.year ? ` — ${w.year}` : ""}
                    </p>
                    <h2 className="text-[clamp(1.6rem,2.6vw,2.4rem)] font-medium tracking-tight transition-colors group-hover:text-cyan">{w.title}</h2>
                    <p className="mt-2 text-[14px] text-mute">{w.services.join(" · ")}</p>
                  </div>
                  <ArrowUpRight className="mt-8 size-5 shrink-0 text-mute group-hover:text-fg" aria-hidden />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <FinalCta />
    </>
  );
}
