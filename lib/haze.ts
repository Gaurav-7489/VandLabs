import type { HazeParams } from "@/components/ui/velvet-haze";

/**
 * Velvet Haze tunings for the site. The component's own default puts a bright silver lobe at the
 * top left, which is exactly where our headlines sit, so every backdrop that carries text moves the
 * light to the right, lowers the exposure and keeps the grain. Module-level constants, so the
 * component's memo never sees a new object and WebGL never restarts.
 */

/** Behind a headline that sits on the left: light pulled right, text stays on dark film. */
export const HAZE_TEXT: Partial<HazeParams> = {
  lightX: 0.78,
  lightY: 0.12,
  exposure: 0.55,
  fold: 0.46,
  vignette: 0.7,
  lens: 0.45,
};

/** The closing call to action: warmer, closer to the signal orange. */
export const HAZE_CTA: Partial<HazeParams> = {
  ...HAZE_TEXT,
  exposure: 0.5,
  bloom: 1.1,
};

/** Behind dense content (footer, forms, legal copy): a quiet glow, mostly shadow. */
export const HAZE_QUIET: Partial<HazeParams> = {
  lightX: 0.72,
  lightY: 0.05,
  exposure: 0.38,
  fold: 0.32,
  vignette: 0.8,
  grain: 0.06,
  lens: 0.35,
};
