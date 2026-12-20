import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { LogoMark } from "@/components/ui/Logo";
import depth from "@/components/ui/PointerDepth.module.css";

/* With `depth`, a screenshot card sits in its own full-size layer that drifts a few pixels with
   the pointer (inside a PointerDepth). The card keeps its own position and hover transforms. */
function Layer({ on, px, children }: { on: boolean; px: number; children: ReactNode }) {
  if (!on) return children;
  return (
    <div className={`pointer-events-none absolute inset-0 ${depth.layer}`} style={{ ["--depth" as string]: `${px}px` } as CSSProperties}>
      {children}
    </div>
  );
}

/** Real product artwork and test-environment screenshots from the Automobile Engine repository. */
export function ProductPreview({ compact = false, depth: withDepth = false }: { compact?: boolean; depth?: boolean }) {
  return (
    <figure className={`group relative isolate overflow-hidden rounded-sm bg-[#121217] text-white ${compact ? "aspect-[5/4] sm:aspect-[16/11]" : "aspect-[5/4] sm:aspect-[16/10]"}`}>
      <Image src="/images/automotive/cinema.webp" alt="" fill loading="eager" sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover object-[50%_69%] opacity-95 transition-transform duration-1000 motion-safe:group-hover:scale-[1.035]" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#17112f]/60 via-transparent to-black/55" aria-hidden />
      <div className="absolute inset-x-[6%] top-[7%] flex items-center gap-3">
        <LogoMark className="h-5 w-auto text-[#f1dc9c] sm:h-6" />
        <span className="text-[10px] font-semibold tracking-[.23em] text-[#f6e7bb] sm:text-[11px]">VANDLABS AUTOMOTIVE</span>
      </div>
      <Layer on={withDepth} px={3}>
      <div className="absolute right-[5%] top-[19%] w-[80%] rounded-[6px] border border-white/50 bg-[#f3f4ef] p-1 shadow-[0_20px_65px_#0009] transition-transform duration-700 motion-safe:group-hover:-translate-y-1 sm:w-[75%] sm:p-1.5">
        <Image src="/images/automotive/command-centre.webp" alt="Actual VandLabs Dealer Command Centre software showing synthetic dealership stock metrics and inventory movement" width={1440} height={900} loading="eager" sizes="(min-width: 1024px) 42vw, 78vw" className="h-auto w-full rounded-[3px]" />
      </div>
      </Layer>
      {!compact && (
        <Layer on={withDepth} px={6}>
        <div className="absolute bottom-[13%] left-[8%] w-[55%] -rotate-2 rounded-[5px] border border-white/60 bg-[#eff1ec] p-1 shadow-[0_14px_42px_#000b] transition-transform duration-700 motion-safe:group-hover:rotate-0 motion-safe:group-hover:-translate-y-1">
          <Image src="/images/automotive/inventory.webp" alt="Actual product inventory management screen with synthetic stock records" width={1440} height={900} sizes="(min-width: 1024px) 30vw, 55vw" loading="eager" className="h-auto w-full rounded-[2px]" />
        </div>
        </Layer>
      )}
      <figcaption className="absolute inset-x-[6%] bottom-[5%] flex items-center justify-between gap-2 text-[10px] font-medium uppercase tracking-[.12em] text-white/90 sm:text-[11px]">
        <span>Actual product screenshots</span><span className="text-[#f4dc9c]">Demo data</span>
      </figcaption>
    </figure>
  );
}
