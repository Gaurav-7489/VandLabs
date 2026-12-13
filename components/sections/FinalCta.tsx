import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/content";
import { Split } from "@/components/ui/Split";

export function FinalCta({ scene = "mark brand alpha=1 y=2.1 scale=0.7" }: { scene?: string }) {
  return (
    <section data-scene={scene} aria-labelledby="cta-title" className="relative flex min-h-[92svh] items-end overflow-hidden py-24 md:py-32">
      <div className="container-x relative text-center">
        <p className="dot-label mb-8 justify-center" data-reveal>
          Start a project
        </p>
        <h2 id="cta-title" className="display mx-auto max-w-[12ch] text-[clamp(3rem,9vw,9.5rem)] leading-[0.9]" data-reveal="split">
          <Split>Let&apos;s build</Split> <em className="text-gradient">what&apos;s next.</em>
        </h2>
        <p className="mx-auto mt-8 max-w-md text-[17px] leading-relaxed text-mute" data-reveal>
          Tell us about the business and what success looks like. We read every enquiry ourselves.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3" data-reveal>
          <Link href="/contact" className="btn btn-accent !h-16 !px-9 !text-[17px]">
            Start a conversation <ArrowUpRight className="size-5" aria-hidden />
          </Link>
          <a href={`mailto:${site.email}`} className="btn btn-ghost !h-16 !px-9 !text-[17px]">
            {site.email}
          </a>
        </div>
      </div>
    </section>
  );
}
