import Link from "next/link";
import { site } from "@/lib/content";
import { handsSilhouette } from "@/lib/hands";
import { HandsStage } from "@/components/sections/HandsStage";
import { CopyEmail } from "@/components/ui/Toaster";
import { SplitHeading, Reveal } from "@/components/motion";

/** The same hands as the 3D scene, drawn as dots: shown before WebGL loads and where it is unavailable. */
function HandsDrawing() {
  const pts = handsSilhouette(1100, 0.12);
  return (
    <svg viewBox="0 0 1000 420" className="absolute inset-0 m-auto h-full w-full max-w-[1400px]" aria-hidden preserveAspectRatio="xMidYMid meet">
      {pts.map(([x, y, o], i) => (
        <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="1.3" fill="#ffffff" fillOpacity={(0.2 + 0.55 * o).toFixed(2)} />
      ))}
    </svg>
  );
}

/** Screen 9. The invitation, and two hands of light reaching toward each other. */
export function Contact() {
  return (
    <section data-theme="contact" aria-labelledby="cta-title" className="relative overflow-hidden">
      <div className="container-x relative z-[1] pt-20 md:pt-28">
        <SplitHeading as="h2" id="cta-title" className="t-display max-w-[12ch]" text="Let’s build" accent="something together." />
        <Reveal as="p" delay={0.12} className="t-lead mt-7 max-w-[44ch] text-mute">
          Tell us what you’re trying to achieve. We’ll help you figure out the right way forward.
        </Reveal>
        <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
          <Link href="/contact" className="btn btn-primary">
            Start a project
          </Link>
          <span className="flex items-center gap-2">
            <a href={`mailto:${site.email}`} className="text-link text-[17px]">
              {site.email}
            </a>
            <CopyEmail email={site.email} />
          </span>
        </div>
      </div>
      <HandsStage className="-mt-4 h-[42svh] min-h-[260px] md:h-[50svh]" fallback={<HandsDrawing />} />
    </section>
  );
}
