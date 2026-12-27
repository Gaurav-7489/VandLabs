import Link from "next/link";
import { site } from "@/lib/content";
import { JsonLd } from "@/lib/seo";

export type Crumb = { label: string; href: string };

/** Visible trail plus BreadcrumbList structured data. The last crumb is the current page. */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all = [{ label: "Home", href: "/" }, ...items];
  return (
    <>
      {/* above the title: the lines of a very large one reach up over it */}
      <nav aria-label="Breadcrumb" className="relative z-[1]">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] text-mute">
          {all.map((c, i) => {
            const last = i === all.length - 1;
            return (
              <li key={c.href} className="flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className="text-fg">
                    {c.label}
                  </span>
                ) : (
                  <>
                    <Link href={c.href} className="flex min-h-8 items-center hover:text-fg">
                      {c.label}
                    </Link>
                    <span aria-hidden>/</span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: `${site.url}${c.href === "/" ? "" : c.href}` })),
        }}
      />
    </>
  );
}
