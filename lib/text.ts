/**
 * Trim text to at most `max` characters, cutting at a word boundary and adding an ellipsis
 * when anything is removed. Search results truncate meta descriptions at roughly 155–160
 * characters, so descriptions are clipped here rather than left to the search engine.
 */
export function clip(text: string, max = 160): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  const base = space > max * 0.6 ? cut.slice(0, space) : cut;
  return `${base.replace(/[\s,;:.\-—–]+$/, "")}…`;
}
