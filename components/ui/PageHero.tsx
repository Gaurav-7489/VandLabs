import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";

/** Inner-page header: breadcrumb, small label, headline, intro, optional aside (an image or a visual). */
export function PageHero({
  label,
  title,
  intro,
  children,
  aside,
  theme,
  crumbs,
}: {
  label: string;
  /** colour chapter for the page (see app/globals.css) */
  theme?: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  crumbs?: Crumb[];
}) {
  return (
    <section data-hero data-theme={theme ?? "night"} className="relative overflow-hidden pb-16 pt-24 md:pb-28 md:pt-28">
      <div className="container-x relative">
        {crumbs ? <Breadcrumbs items={crumbs} /> : null}
        <div className={`grid gap-10 lg:grid-cols-12 lg:gap-6 ${crumbs ? "pt-10 md:pt-14" : "pt-6"}`}>
          <div className={aside ? "lg:col-span-7" : "lg:col-span-11"}>
            <p className="t-eyebrow hero-in">{label}</p>
            {/* long titles step down a size so they stay within four or five lines */}
            <h1
              className={`${typeof title === "string" && title.length > 44 ? "t-section max-w-[20ch]" : aside ? "t-display max-w-[14ch]" : "t-hero max-w-[12ch]"} mt-5 hero-in`}
              style={{ ["--i" as string]: 1 }}
            >
              {title}
            </h1>
            {intro ? (
              <div className="t-lead mt-8 max-w-[46ch] text-mute hero-in" style={{ ["--i" as string]: 2 }}>
                {intro}
              </div>
            ) : null}
            {children}
          </div>
          {aside ? (
            <div className="hero-in lg:col-span-5" style={{ ["--i" as string]: 3 }}>
              {aside}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
