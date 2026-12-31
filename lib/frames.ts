/** how many pictures are asked for at the same time */
const LANES = 6;
/** and how many before the movement begins */
const FEW = 10;

/**
 * The pictures of one movement, shown as the reader scrolls. The first ones to load are spread over the
 * whole movement, so there is soon something to see everywhere. The others are only asked for once the
 * movement begins, so who stays at the top never downloads them. Only the pictures around the current
 * place are kept unpacked: a hundred of them would fill the memory of a phone.
 */
export function frames(count: number, url: (i: number) => string, arrived: () => void, keep = 9) {
  const packed: Blob[] = [];
  const open = new Map<number, ImageBitmap>();
  const busy = new Set<number>();
  const order: number[] = [];
  for (let step = count - 1; order.length < count; step = Math.max(1, Math.floor(step / 2))) for (let i = 0; i < count; i += step) if (!order.includes(i)) order.push(i);
  // the coarse ones: the first, the last, and about every eighth of the movement
  const few = Math.min(count, FEW);
  let at = 0, next = 0, off = false, moving = false;

  const around = () => {
    const want = Object.keys(packed).map(Number).sort((a, b) => Math.abs(a - at) - Math.abs(b - at)).slice(0, keep);
    // after a jump the old pictures stay until one of the new ones is there
    if (want.some((i) => open.has(i))) open.forEach((m, i) => { if (!want.includes(i)) { m.close(); open.delete(i); } });
    want.forEach((i) => {
      if (open.has(i) || busy.has(i)) return;
      busy.add(i);
      createImageBitmap(packed[i]).then((m) => {
        busy.delete(i);
        if (off) return m.close();
        open.set(i, m);
        around();
        arrived();
      }, () => busy.delete(i));
    });
  };
  const load = async () => {
    while (!off && next < (moving ? order.length : few)) {
      const i = order[next++];
      try {
        const r = await fetch(url(i));
        if (r.ok) { packed[i] = await r.blob(); around(); }
      } catch { /* one picture less */ }
    }
  };
  const run = () => { for (let i = 0; i < LANES; i++) load(); };
  return {
    start() { if (!next) run(); },
    /** The two pictures around t (0 to 1), their places in the movement, and how far t is from the first to the second. */
    pick(t: number) {
      const want = t * (count - 1);
      if (Math.abs(want - at) > 0.4) { at = want; around(); }
      if (!moving && want > 0) {
        moving = true;
        if (next >= few) run(); // otherwise the ones still loading go on by themselves
      }
      let a = -1, b = -1;
      open.forEach((_, i) => { if (i <= want && i > a) a = i; if (i >= want && (b < 0 || i < b)) b = i; });
      if (a < 0) a = b;
      if (b < 0) b = a;
      return a < 0 ? null : { a, b, m: a === b ? 0 : (want - a) / (b - a), first: open.get(a)!, second: open.get(b)! };
    },
    /** Clears the canvas and paints the movement at t (0 to 1), between the two nearest pictures. False, and nothing touched, while there is none yet. */
    paint(g: CanvasRenderingContext2D, t: number, x: number, y: number, w: number, h: number) {
      const p = this.pick(t);
      if (!p) return false;
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, g.canvas.width, g.canvas.height);
      g.restore();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 1 - p.m;
      g.drawImage(p.first, x, y, w, h);
      if (p.m > 0) { g.globalAlpha = p.m; g.drawImage(p.second, x, y, w, h); }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
      return true;
    },
    stop() { off = true; open.forEach((m) => m.close()); open.clear(); },
  };
}
