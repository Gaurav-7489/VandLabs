import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/content";

/** Chapter 09. The footer below carries navigation, socials and the large wordmark. */
export function FinalCta({ index = "09" }: { index?: string }) {
  return (
    <section aria-labelledby="cta-title" className="relative overflow-hidden border-t border-line bg-ink py-28 md:py-44">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden />
      <div className="pointer-events-none absolute left-1/2 top-full size-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(66,133,255,0.22),transparent_60%)]" aria-hidden />
      <div className="container-x relative">
        <p className="label mb-10 flex items-center gap-3" data-reveal>
          <span className="text-fg">{index}</span>
          <span className="h-px w-8 bg-line-2" aria-hidden />
          Start
        </p>
        <h2 id="cta-title" className="display max-w-[17ch] text-[clamp(2.6rem,7vw,7rem)]" data-reveal>
          Your next competitive advantage starts with a conversation.
        </h2>
        <div className="mt-14 flex flex-col gap-8 md:flex-row md:items-center md:justify-between" data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="btn btn-primary">
              Start a project <ArrowUpRight className="size-4" aria-hidden />
            </Link>
            <a href={`mailto:${site.email}`} className="btn btn-ghost">
              {site.email}
            </a>
          </div>
          <p className="label">Based in {site.location}. Working worldwide.</p>
        </div>
      </div>
    </section>
  );
}
