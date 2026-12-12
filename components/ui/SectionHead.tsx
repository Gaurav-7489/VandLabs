import type { ReactNode } from "react";

export function SectionHead({
  index,
  label,
  title,
  children,
  id,
  className = "",
}: {
  index: string;
  label: string;
  title: ReactNode;
  children?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <header className={`grid gap-8 md:grid-cols-12 ${className}`}>
      <p className="label flex items-center gap-3 self-start md:col-span-3 md:pt-5" data-reveal>
        <span className="text-fg">{index}</span>
        <span className="h-px w-8 bg-line-2" aria-hidden />
        {label}
      </p>
      <div className="md:col-span-9">
        <h2 id={id} className="display max-w-[16ch] text-[clamp(2.4rem,5.6vw,5.25rem)]" data-reveal>
          {title}
        </h2>
        {children ? (
          <div className="mt-8 max-w-xl text-[17px] leading-relaxed text-mute" data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
            {children}
          </div>
        ) : null}
      </div>
    </header>
  );
}
