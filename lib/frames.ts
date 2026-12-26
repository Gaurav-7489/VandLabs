/**
 * The pictures of one movement, shown as the reader scrolls. The first ones to load are spread over the
 * whole movement, so there is soon something to see everywhere. Only the pictures around the current
 * place are kept unpacked: a hundred of them would fill the memory of a phone.
 */
export function frames(count: number, url: (i: number) => string, arrived: () => void, keep = 9) {
  const packed: Blob[] = [];
  const open = new Map<number, ImageBitmap>();
  const busy = new Set<number>();
  const order: number[] = [];
  for (let step = count - 1; order.length < count; step = Math.max(1, Math.floor(step / 2))) for (let i = 0; i < count; i += step) if (!order.includes(i)) order.push(i);
  let at = 0, next = 0, off = false;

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
    while (!off && next < order.length) {
      const i = order[next++];
      try {
        const r = await fetch(url(i));
        if (r.ok) { packed[i] = await r.blob(); around(); }
      } catch { /* one picture less */ }
    }
  };
  return {
    start() { if (!next) for (let i = 0; i < 6; i++) load(); },
    /** Clears the canvas and paints the movement at t (0 to 1), between the two nearest pictures. False, and nothing touched, while there is none yet. */
    paint(g: CanvasRenderingContext2D, t: number, x: number, y: number, w: number, h: number) {
      const want = t * (count - 1);
      if (Math.abs(want - at) > 0.4) { at = want; around(); }
      let a = -1, b = -1;
      open.forEach((_, i) => { if (i <= want && i > a) a = i; if (i >= want && (b < 0 || i < b)) b = i; });
      if (a < 0) a = b;
      if (b < 0) b = a;
      if (a < 0) return false;
      const m = a === b ? 0 : (want - a) / (b - a);
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, g.canvas.width, g.canvas.height);
      g.restore();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 1 - m;
      g.drawImage(open.get(a)!, x, y, w, h);
      if (m > 0) { g.globalAlpha = m; g.drawImage(open.get(b)!, x, y, w, h); }
      g.globalAlpha = 1;
      g.globalCompositeOperation = "source-over";
      return true;
    },
    stop() { off = true; open.forEach((m) => m.close()); open.clear(); },
  };
}
