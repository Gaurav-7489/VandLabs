import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CoreSchematic } from "@/components/ui/Schematics";
import VelvetHaze from "@/components/ui/velvet-haze";
import { HAZE_TEXT } from "@/lib/haze";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <VelvetHaze height="auto" params={HAZE_TEXT} aria-label={undefined} className="theme-dark min-h-svh">
      <CoreSchematic className="pointer-events-none absolute right-[-15%] top-1/2 w-[min(120vw,900px)] -translate-y-1/2 opacity-15" />
      <div className="container-x pointer-events-auto on-haze relative my-auto pb-28 pt-40">
        <p className="label mb-8 flex items-center gap-3">
          <span className="inline-block size-1.5 bg-accent" aria-hidden /> Error 404 — Signal lost
        </p>
        <h1 className="display max-w-[14ch] text-[clamp(3rem,8vw,8rem)]">This route isn&apos;t part of the system.</h1>
        <p className="mt-8 max-w-md text-[17px] leading-relaxed text-mute">
          The page you&apos;re looking for has moved or never existed. Let&apos;s get you back to something that works.
        </p>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">
            Back to home <ArrowUpRight className="size-4" aria-hidden />
          </Link>
          <Link href="/works" className="btn btn-ghost">
            View our work
          </Link>
          <Link href="/contact" className="btn btn-ghost">
            Contact us
          </Link>
        </div>
      </div>
    </VelvetHaze>
  );
}
