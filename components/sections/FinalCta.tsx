import Link from "next/link";
import { site } from "@/lib/content";
import { handsSilhouette } from "@/lib/hands";
import { Split } from "@/components/ui/Split";
import { HandsStage } from "@/components/sections/HandsStage";

/** The same hands as the 3D scene, drawn as dots: shown before WebGL loads and where it is unavailable. */
function HandsDrawing() {
  const pts = handsSilhouette(1100, 0.12);
  return (
    <svg viewBox="0 0 1000 420" className="absolute inset-0 m-auto h-full w-full max-w-[1400px]" aria-hidden preserveAspectRatio="xMidYMid meet">
      {pts.map(([x, y, o], i) => (
        <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="1.3" fill="#8bd7ff" fillOpacity={(0.2 + 0.55 * o).toFixed(2)} />
      ))}
    </svg>
  );
}

/** Closing chapter: the invitation, and two hands of light reaching to meet. */
export function FinalCta() {
  return (
    <section data-theme="contact" aria-labelledby="cta-title" className="relative overflow-hidden">
      <div className="container-x relative z-[1] pt-20 md:pt-28">
        <h2 id="cta-title" className="display max-w-[14ch] text-[clamp(3rem,8.4vw,8.25rem)] leading-[0.88] tracking-[-0.062em]" data-reveal="split">
          <span className="block">
            <Split>Got a project?</Split>
          </span>
          <span className="block text-accent">
            <Split offset={3}>Let’s build it together.</Split>
          </span>
        </h2>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
          <Link href="/contact" className="btn btn-accent">
            Start a project
          </Link>
          <a href={`mailto:${site.email}`} className="link-underline text-[17px]">
            {site.email}
          </a>
        </div>
      </div>
      <HandsStage className="-mt-4 h-[44svh] min-h-[260px] md:h-[54svh]" fallback={<HandsDrawing />} />
    </section>
  );
}
