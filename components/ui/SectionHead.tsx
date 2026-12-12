import Link from "next/link";
import type { ReactNode } from "react";
import { Split, wordCount } from "@/components/ui/Split";
import { Scramble } from "@/components/ui/Scramble";

/**
 * Editorial section header:
 *   • Label          + MONO DESCRIPTION            [+ Action]
 *   Headline in ink.
 *   Second line in grey.                           Optional aside paragraph
 */
export function SectionHead({
  label,
  title,
  sub,
  children,
  aside,
  action,
  id,
  className = "",
}: {
  /** Kept for callers that number chapters; not rendered in this design. */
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
      <div className="grid gap-6 md:grid-cols-12 md:items-start">
        <p className="dot-label md:col-span-4" data-reveal>
          <Scramble text={label} />
        </p>
        {children ? (
          <div className="mono-copy plus-copy max-w-[40ch] md:col-span-5" data-reveal style={{ ["--reveal-delay" as string]: "80ms" }}>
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
      <div className="mt-6 h-px bg-line" data-reveal="line" aria-hidden />
      <div className="mt-12 grid gap-8 md:mt-16 lg:grid-cols-12 lg:items-end">
        <h2 id={id} className={`display text-[clamp(2.4rem,4.6vw,4.25rem)] ${aside ? "lg:col-span-7" : "lg:col-span-10"}`} data-reveal="split">
          <span className="block">
            <Split>{title}</Split>
          </span>
          {sub ? (
            <span className="block text-soft">
              <Split offset={wordCount(title)}>{sub}</Split>
            </span>
          ) : null}
        </h2>
        {aside ? (
          <div className="max-w-md text-[16px] leading-[1.6] text-mute lg:col-span-4 lg:col-start-9" data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
            {aside}
          </div>
        ) : null}
      </div>
    </header>
  );
}
