type Holder = { canvas: HTMLCanvasElement; give?: () => void };
const holders = new Set<Holder>();

/** How many windows away from the screen something is; below 0 it is on it. */
const away = (el: Element) => {
  const r = el.getBoundingClientRect(), h = window.innerHeight || 1;
  return Math.max(r.top - h, -r.bottom) / h;
};

/**
 * A browser draws 3D in only so many canvases of a page, on an Android phone in eight. One more, and it takes the
 * picture away from the oldest, which stands there white from then on. So every canvas is counted here: when there are
 * many, the one farthest from the screen is asked to give its place back (`give`), and is set up again once the
 * visitor returns to it. `give` is also called when the browser takes the picture away by itself, as after a long
 * sleep; a canvas without it is then hidden, so that nothing white is left. What comes back lets go of the canvas.
 */
export function holdContext(canvas: HTMLCanvasElement, give?: () => void) {
  const me: Holder = { canvas, give };
  for (const h of holders) if (!h.canvas.isConnected) holders.delete(h);
  holders.add(me);
  const over = holders.size - (window.matchMedia("(pointer: coarse)").matches ? 6 : 12);
  if (over > 0) {
    const far = [...holders].filter((h) => h !== me && h.give && away(h.canvas) > 1.5).sort((a, b) => away(b.canvas) - away(a.canvas));
    for (const h of far.slice(0, over)) { holders.delete(h); h.give?.(); }
  }
  const lost = () => {
    holders.delete(me);
    if (give) give();
    else canvas.style.display = "none";
  };
  canvas.addEventListener("webglcontextlost", lost);
  return () => {
    holders.delete(me);
    canvas.removeEventListener("webglcontextlost", lost);
    // its memory is given back once it has left the page
    window.setTimeout(() => {
      if (canvas.isConnected) return;
      const gl = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) as WebGLRenderingContext | null;
      if (gl && !gl.isContextLost()) gl.getExtension("WEBGL_lose_context")?.loseContext();
    }, 1000);
  };
}
