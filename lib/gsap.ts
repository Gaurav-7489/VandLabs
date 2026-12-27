import type { gsap as Gsap } from "gsap";
import type { ScrollTrigger as Trigger } from "gsap/ScrollTrigger";

type Both = { gsap: typeof Gsap; ScrollTrigger: typeof Trigger };
let both: Promise<Both> | null = null;

function load(): Promise<Both> {
  both ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
    ([{ gsap }, { ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger);
      return { gsap, ScrollTrigger };
    },
    (e) => {
      both = null; // asked for again next time
      throw e;
    },
  );
  return both;
}

/**
 * Fetches GSAP when the first of these elements is about a screen and a half away, and hands it over. Most pages
 * never need it, and none needs it for what it opens with. Not at all with reduced motion. Returns the way back.
 */
export function withGsap(elements: Iterable<Element>, build: (tools: Both) => () => void): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let undo: (() => void) | null = null, over = false;
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    load().then((tools) => {
      if (over) return;
      undo = build(tools);
      // what is in sight already stands where it belongs, instead of catching up from its beginning
      tools.ScrollTrigger.refresh();
      tools.ScrollTrigger.getAll().forEach((t) => t.getTween()?.progress(1));
    }, () => {});
  }, { rootMargin: "150% 0px" });
  for (const el of elements) io.observe(el);
  return () => {
    over = true;
    io.disconnect();
    undo?.();
  };
}
