import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Shot } from "@/components/products/Shot";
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

/** Two real screens of the dealership workspace, in the reader's theme. */
export function ProductPreview({ depth: withDepth = false }: { depth?: boolean }) {
  return (
    <figure className="group product-room relative isolate aspect-[5/4] overflow-hidden rounded-sm bg-[#121217] text-white sm:aspect-[16/10]">
      <Image src="/images/automotive/cinema.webp" alt="" fill loading="eager" sizes="(min-width: 1024px) 55vw, 100vw" className="product-scene object-cover object-[50%_69%] opacity-95 transition-transform duration-1000 motion-safe:group-hover:scale-[1.035]" />
      <div className="product-air absolute inset-0 bg-gradient-to-b from-[#08122e]/75 via-transparent to-[#03060f]/70" aria-hidden />
      <div className="absolute inset-x-[6%] top-[7%] flex items-center gap-3">
        <LogoMark className="h-5 w-auto sm:h-6" />
        <span className="text-[13px] font-medium tracking-[-0.01em] sm:text-[15px]">VandLabs Automotive</span>
      </div>
      <Layer on={withDepth} px={3}>
      <div className="absolute right-[5%] top-[18%] w-[80%] rounded-[5px] shadow-[0_20px_65px_#0009] transition-transform duration-700 motion-safe:group-hover:-translate-y-1 sm:top-[15%] sm:w-[71%]">
        <Shot piece={["automotive/screen-desk", 1600, 1000, "The desk of a dealership in VandLabs Automotive Intelligence, with sample data"]} sizes="(min-width: 1024px) 42vw, 78vw" className="h-auto w-full rounded-[5px]" />
      </div>
      </Layer>
        <Layer on={withDepth} px={6}>
        <div className="absolute bottom-[16%] left-[6%] w-[52%] rounded-[4px] shadow-[0_14px_42px_#000b] transition-transform duration-700 motion-safe:group-hover:-translate-y-1">
          <Shot piece={["automotive/screen-cars", 1600, 1000, "The dealership’s cars, with price, cost and days in stock"]} sizes="(min-width: 1024px) 30vw, 55vw" className="h-auto w-full rounded-[4px]" />
        </div>
        </Layer>
      <figcaption className="absolute inset-x-[6%] bottom-[5%] flex items-center justify-between gap-2 text-[12px] font-medium sm:text-[13px]">
        <span>Real screens of the product</span> <span>Sample data</span>
      </figcaption>
    </figure>
  );
}
