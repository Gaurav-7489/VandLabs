import type { ReactNode } from "react";
import VelvetHaze from "@/components/ui/velvet-haze";
import { HAZE_TEXT } from "@/lib/haze";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article>
      <VelvetHaze height="auto" preset="chrome" params={HAZE_TEXT} aria-label={undefined} className="theme-dark border-b border-line">
        <header className="container-x pointer-events-auto on-haze pb-20 pt-40 md:pb-28 md:pt-56">
          <p className="label mb-8">Legal</p>
          <h1 className="display text-[clamp(2.6rem,6vw,5.5rem)]">{title}</h1>
          <p className="label mt-10">Last updated {updated}</p>
        </header>
      </VelvetHaze>
      <div className="container-x pb-32 pt-20 md:pb-44 md:pt-28">
        <div className="legal max-w-3xl space-y-7 text-[16px] leading-[1.75] text-mute">{children}</div>
      </div>
    </article>
  );
}
