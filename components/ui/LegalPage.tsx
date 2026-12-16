import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article data-theme="neutral" className="container-x pb-28 pt-40 md:pt-52">
      <header className="border-b border-line pb-12">
        <p className="label mb-6">Legal</p>
        <h1 className="display text-[clamp(2.6rem,6vw,5.5rem)]">{title}</h1>
        <p className="label mt-8">Last updated {updated}</p>
      </header>
      <div className="legal mt-14 max-w-3xl space-y-6 text-[16px] leading-relaxed text-mute">{children}</div>
    </article>
  );
}
