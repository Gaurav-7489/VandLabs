import Link from "next/link";
import type { ReactNode } from "react";
import { Split, wordCount } from "@/components/ui/Split";
import { Scramble } from "@/components/ui/Scramble";

/**
 * Editorial section header on a ruled baseline:
 *   [ 03 ]  ■ Label        + MONO DESCRIPTION                 [+ Action]
 *   ───────────────────────────────────────────────────────────────────
 *   HEADLINE IN INK,
 *   second line in grey.                               Optional aside paragraph
 */
export function SectionHead({
  index,
  label,
  title,
  sub,
  children,
  aside,
  action,
  id,
  className = "",
}: {
  index?: string;
  label: string;
  title: ReactNode;
  sub?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  action?: { href: string; label: string; variant?: "primary" | "accent" };
  id?: string;
  className?: string;
}) {
  return (
    <header className={className}>
      <div className="h-px bg-line-2" data-reveal="line" aria-hidden />
      <div className="grid gap-5 pt-4 md:grid-cols-12 md:items-start">
        <p className="flex items-center gap-4 md:col-span-4" data-reveal>
          {index ? <span className="label">[ {index} ]</span> : null}
          <span className="dot-label">
            <Scramble text={label} />
          </span>
        </p>
        {children ? (
          <div className="mono-copy plus-copy max-w-[42ch] text-mute md:col-span-5" data-reveal style={{ ["--reveal-delay" as string]: "80ms" }}>
            {children}
          </div>
        ) : null}
        {action ? (
          <div className={`md:justify-self-end ${children ? "md:col-span-3" : "md:col-span-8"}`} data-reveal style={{ ["--reveal-delay" as string]: "140ms" }}>
            <Link href={action.href} className={`btn ${action.variant === "primary" ? "btn-primary" : "btn-accent"}`}>
              {action.label}
            </Link>
          </div>
        ) : null}
      </div>
      <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end">
        <h2
          id={id}
          className={`display text-[clamp(2.6rem,6.2vw,6.25rem)] leading-[0.92] tracking-[-0.058em] ${aside ? "lg:col-span-8" : "lg:col-span-11"}`}
          data-reveal="split"
        >
          <span className="block">
            <Split>{title}</Split>
          </span>
          {sub ? (
            <span className="block text-accent">
              <Split offset={wordCount(title)}>{sub}</Split>
            </span>
          ) : null}
        </h2>
        {aside ? (
          <div className="max-w-md text-[16px] leading-[1.6] text-mute lg:col-span-4 lg:pb-2" data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
            {aside}
          </div>
        ) : null}
      </div>
    </header>
  );
}
