import Link from "next/link";
import { LostPlane } from "@/components/lost/LostPlane";

export const metadata = { title: "Page not found", robots: { index: false } };

const PLACES = [["Home", "/"], ["Work", "/works"], ["Services", "/services"], ["Products", "/products"], ["Studio", "/studio"], ["Intelligence", "/intelligence"], ["About", "/about"], ["Contact", "/contact"]];

export default function NotFound() {
  return (
    <section data-hero data-ambient="0" aria-labelledby="page-title" className="relative flex min-h-svh flex-col justify-between gap-16 overflow-hidden pb-10 pt-28 md:pb-14 md:pt-36">
      <LostPlane />
      <div className="container-x relative">
        <h1 id="page-title" className="t-hero hero-in max-w-[8ch]" style={{ ["--i" as string]: 1 }}>This page isn’t here.</h1>
        <p className="t-lead hero-in mt-7 max-w-[34ch]" style={{ ["--i" as string]: 2 }}>It may have moved, or the link may be wrong (error 404). Our plane is still looking. These pages are easy to find:</p>
      </div>
      <nav aria-label="All pages" className="container-x relative">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-1 md:grid-cols-4">
          {PLACES.map(([label, href], i) => (
            <li key={href} className="hero-in" style={{ ["--i" as string]: 3 + i * 0.5 }}>
              <Link href={href} className="t-h2 inline-block py-2 hover:text-accent"><span className="link-underline">{label}</span></Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
