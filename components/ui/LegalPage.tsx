import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

/** Legal pages: the editorial paper chapter, a readable measure and a clear date. */
export function LegalPage({ title, updated, path, children }: { title: string; updated: string; path?: string; children: ReactNode }) {
  return (
    <article data-theme="paper" className="pb-28 pt-24 md:pt-28">
      <div className="container-x">
        {path ? <Breadcrumbs items={[{ label: title, href: path }]} /> : null}
        <header className="border-b border-line pb-10 pt-10 md:pt-14">
          <p className="t-eyebrow">Legal</p>
          <h1 className="t-display mt-5">{title}</h1>
          <p className="mt-6 text-[15px] text-mute">Last updated {updated}</p>
        </header>
        <div className="legal mt-12 max-w-[68ch] space-y-6 text-[17px] leading-[1.65] text-mute">{children}</div>
      </div>
    </article>
  );
}
