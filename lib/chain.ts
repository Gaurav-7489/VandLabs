/**
 * A row of cards that hang together like drops on a thread: the one in the middle is large, the ones beside it are
 * narrow, and between each two there is a neck. Everything here is only arithmetic; components/home/slides draws it.
 */

export type Sizes = {
  /** the size of a card that is 0, 1, 2 and 3 steps from the middle */
  wide: [number, number, number, number];
  high: [number, number, number, number];
  /** the room between two cards */
  gap: number;
};
export type Box = { x: number; w: number; h: number };

/** How far a card is from the middle, going the short way around: more than -all/2, at most all/2. */
export function away(i: number, at: number, all: number) {
  const d = (((i - at) % all) + all) % all;
  return d > all / 2 ? d - all : d;
}

/** Where a card stands (its middle, from the middle of the row) and how large it is, d steps away. */
export function box(d: number, { wide, high, gap }: Sizes): Box {
  const far = Math.min(3, Math.abs(d)), n = Math.min(2, Math.floor(far)), t = far - n;
  // half of each card on the way, and the room between them
  let x = 0;
  for (let i = 0; i < n; i++) x += (wide[i] + wide[i + 1]) / 2 + gap;
  x += t * ((wide[n] + wide[n + 1]) / 2 + gap);
  return { x: Math.sign(d) * x, w: wide[n] + (wide[n + 1] - wide[n]) * t, h: high[n] + (high[n + 1] - high[n]) * t };
}

const f = (n: number) => n.toFixed(1);

/** The shape behind the cards: each with a rim, and a neck to the next one. `cx, cy` is the middle of the row. */
export function thread(boxes: Box[], cx: number, cy: number, rim: number, round: number) {
  const row = [...boxes].sort((a, b) => a.x - b.x);
  return row.map((b, i) => {
    const l = cx + b.x - b.w / 2 - rim, r = l + b.w + rim * 2, h = b.h / 2 + rim, c = Math.min(round, (r - l) / 2, h), t = cy - h, u = cy + h;
    const card = `M${f(l + c)} ${f(t)}H${f(r - c)}A${f(c)} ${f(c)} 0 0 1 ${f(r)} ${f(t + c)}V${f(u - c)}A${f(c)} ${f(c)} 0 0 1 ${f(r - c)} ${f(u)}H${f(l + c)}A${f(c)} ${f(c)} 0 0 1 ${f(l)} ${f(u - c)}V${f(t + c)}A${f(c)} ${f(c)} 0 0 1 ${f(l + c)} ${f(t)}Z`;
    const next = row[i + 1];
    if (!next) return card;
    // it starts wide on both cards and is thin in between
    const to = cx + next.x - next.w / 2 - rim, m = (r + to) / 2, a = Math.max(0, Math.min(h - c, next.h / 2 + rim - c) * 0.62), p = a * 0.42;
    return `${card}M${f(r - 1)} ${f(cy - a)}C${f(m)} ${f(cy - p)} ${f(m)} ${f(cy - p)} ${f(to + 1)} ${f(cy - a)}V${f(cy + a)}C${f(m)} ${f(cy + p)} ${f(m)} ${f(cy + p)} ${f(r - 1)} ${f(cy + a)}Z`;
  }).join("");
}
