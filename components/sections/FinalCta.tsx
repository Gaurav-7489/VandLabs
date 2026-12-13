import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { site } from "@/lib/content";
import { Split } from "@/components/ui/Split";

export function FinalCta({ scene = "mark brand alpha=0.9 y=2.1 scale=0.7 my=4.2 ms=0.45" }: { scene?: string }) {
  return (
    <section data-scene={scene} aria-labelledby="cta-title" className="relative flex min-h-[85svh] items-end overflow-hidden py-24 md:py-32">
      <div className="container-x relative text-center">
        <h2 id="cta-title" className="display mx-auto max-w-[14ch] text-[clamp(2.8rem,7.5vw,7.5rem)] leading-[0.95]" data-reveal="split">
          <Split>Have a project in mind?</Split>
        </h2>
        <p className="mx-auto mt-7 max-w-md text-[17px] leading-relaxed text-mute" data-reveal>
          Tell us what you want to achieve. We reply to every enquiry within two working days.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row" data-reveal>
          <Link href="/contact" className="btn btn-accent !h-14 !px-8 !text-[16px]">
            Start a project <ArrowUpRight className="size-5" aria-hidden />
          </Link>
          <a href={`mailto:${site.email}`} className="btn btn-ghost !h-14 !px-8 !text-[16px]">
            <Mail className="size-4" aria-hidden /> {site.email}
          </a>
        </div>
      </div>
    </section>
  );
}
