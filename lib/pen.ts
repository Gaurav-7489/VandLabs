/** Rounds the corners of a line that is made of straight strokes ("M0 0L1 1L2 0"), as a pen would. */
export function soft(d: string) {
  return d.split("M").slice(1).map((s) => {
    const p = s.split("L").map((q) => q.split(" ").map(Number));
    if (p.length < 3) return `M${s}`;
    const f = (v: number) => String(Math.round(v * 10) / 10);
    let out = `M${p[0].join(" ")}`;
    for (let i = 1; i < p.length - 1; i++) {
      const end = i === p.length - 2 ? p[i + 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2];
      out += `Q${p[i].join(" ")} ${f(end[0])} ${f(end[1])}`;
    }
    return out;
  }).join("");
}
