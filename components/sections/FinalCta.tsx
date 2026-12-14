import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { site } from "@/lib/content";

export function FinalCta({ scene = "terrain brand alpha=0.5" }: { scene?: string }) {
  return (
    <section data-scene={scene} data-scene-at="0.15" aria-labelledby="cta-title" className="relative overflow-hidden py-28 md:py-40">
      <div className="container-x relative text-center">
        <h2 id="cta-title" className="t-h1 mx-auto max-w-[14ch]">
          Have a project in mind?
        </h2>
        <p className="mx-auto mt-7 max-w-md text-[17px] leading-relaxed text-mute">
          Tell us what you want to achieve. We reply to every enquiry within two working days.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/contact" className="btn btn-glass btn-lg">
            Start a project <ArrowUpRight className="size-5" aria-hidden />
          </Link>
          <a href={`mailto:${site.email}`} className="btn btn-ghost btn-lg max-w-full">
            <Mail className="size-4" aria-hidden /> {site.email}
          </a>
        </div>
      </div>
    </section>
  );
}
