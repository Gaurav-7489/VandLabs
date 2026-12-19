"use client";

import VelvetHaze, { type HazeParams } from "@/components/ui/velvet-haze";

// Stable reference: VelvetHaze memoises on `params`, so an inline object would
// recompute it every render. Exposure is pulled down from the hero-only default
// so body copy stays readable over the brightest part of the light.
const params: Partial<HazeParams> = { exposure: 0.78, vignette: 0.6 };

/**
 * Site-wide backdrop. The haze is pinned to the viewport behind every page, so
 * sections scroll over one continuous piece of film. It reads the pointer from
 * the whole document, because the content sitting on top would otherwise
 * swallow every event before the canvas saw it.
 */
export function SiteBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <VelvetHaze height="100%" params={params} pointerTarget="document" className="!cursor-auto" />
      {/* Scrim: keeps contrast for text without flattening the light. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,11,0.28)_0%,rgba(10,10,11,0.5)_100%)]" />
    </div>
  );
}
