/** What the mark takes up, in shares of its size, and the menu above it in pixels. */
const WIDE = 0.95, HIGH = 0.66, MENU = 72;

/**
 * The room the headline (Hero.tsx) leaves for the mark (components/three/Gather.tsx): its middle and its
 * size in pixels of the window. Above the words where there is height, beside them in a low window.
 */
export function room(width: number, height: number) {
  const tall = width < height, most = tall ? Math.min(width * 0.8, height * 0.42) : Math.min(width * 0.41, height * 0.7);
  const above = { x: width * (tall ? 0.5 : 0.705), y: height * (tall ? 0.3 : 0.345), size: most };
  const title = document.getElementById("hero-title"), lead = title?.nextElementSibling as HTMLElement | null | undefined;
  if (!title || !lead) return above;
  above.y = (MENU + title.offsetTop) / 2;
  above.size = Math.min(most, ((title.offsetTop - MENU) / HIGH) * 0.95);
  const pad = title.offsetLeft, words = Array.from(title.querySelectorAll<HTMLElement>("span > span"), (e) => e.offsetLeft + e.offsetWidth);
  const under = lead.offsetLeft < width * 0.3, first = lead.firstElementChild as HTMLElement;
  const left = Math.max(...words, under ? first.offsetLeft + first.offsetWidth : 0) + 24, right = width - pad;
  const foot = under ? height - 24 : lead.offsetTop - 24;
  const beside = { x: (left + right) / 2, y: (MENU + foot) / 2, size: Math.min(most, (right - left) / WIDE, (foot - MENU) / HIGH) };
  return beside.size > above.size * 1.05 ? beside : above;
}
