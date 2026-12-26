import { FLAT, H, W } from "@/components/paper/folds";
import { THREE, fly, makePaper } from "@/components/paper/paper";
import { mix, span } from "@/lib/scene";

const { Vector3, Quaternion, Euler, CatmullRomCurve3 } = THREE;
const UP = new Vector3(0.1, 0.9, 0.6);

/** A canvas over the whole window that nobody can touch, and the paper in it. */
function sky() {
  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "fixed", inset: "0", width: "100%", height: "100%", zIndex: "30", pointerEvents: "none", opacity: "0" });
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const paper = makePaper(canvas, !document.documentElement.classList.contains("light"));
  if (!paper) { canvas.remove(); return null; }
  const w = canvas.clientWidth, h = canvas.clientHeight, unit = 16 / h;
  paper.size(w, h);
  return {
    paper, canvas,
    /** half the width of the window, in the units of the paper: it is 16 of them high */
    half: 8 * (w / h),
    /** where something on the page is, and how a sheet has to be scaled to cover it */
    place(el: HTMLElement) {
      const r = el.getBoundingClientRect();
      return { x: (r.left + r.width / 2 - w / 2) * unit, y: (h / 2 - r.top - r.height / 2) * unit, sx: (el.offsetWidth * unit) / W, sy: (el.offsetHeight * unit) / H };
    },
    end() { canvas.remove(); paper.free(); },
  };
}
type Sky = NonNullable<ReturnType<typeof sky>>;

/** Plays a piece of film. It stops when the reader leaves the page. */
function play(seconds: number, on: HTMLElement, draw: (t: number) => void, speed = () => 1) {
  return new Promise<void>((done) => {
    let t = 0, last = 0;
    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      t = Math.min(seconds, t + dt * speed());
      if (on.isConnected) draw(t);
      if (t < seconds && on.isConnected) requestAnimationFrame(frame);
      else done();
    };
    requestAnimationFrame(frame);
  });
}
const cover = (s: Sky, p: ReturnType<Sky["place"]>, k: number, scale: number) => s.paper.sheet.scale.set(mix(scale, p.sx, k), mix(scale, p.sy, k), mix(scale, p.sx, k));

/** The plane comes in, lands where the sheet is, and unfolds. Any key, touch or scroll makes it hurry. */
export async function land(sheet: HTMLElement, tilt: number) {
  const s = sky();
  if (!s) return;
  let hurry = false;
  const on = ["pointerdown", "keydown", "wheel", "touchstart"], quick = () => { hurry = true; };
  on.forEach((e) => window.addEventListener(e, quick, { passive: true }));
  const { paper, canvas, half: r } = s, a = s.place(sheet), size = Math.min(a.sx, 0.9), V = (x: number, y: number, z: number) => new Vector3(x, y, z);
  const way = new CatmullRomCurve3(
    r > 8
      ? [V(r * 1.25, 8.5, -10), V(r * 0.55, 5.6, -6), V(-r * 0.12, 4.4, -2), V(-r * 0.3, 0.6, 1), V(a.x * 0.45, -4.6, 3), V(a.x * 0.96, -4.2, 3), V(a.x, a.y - 0.4, 2)]
      : [V(r * 1.6, 9, -10), V(r * 0.3, 6, -6), V(-r * 0.8, 3, -2), V(-r * 0.6, -2.6, 1), V(-r * 0.05, Math.max(-6, a.y - 4), 2.5), V(a.x, Math.max(-4, a.y), 2)],
    false, "centripetal",
  );
  const flat = new Quaternion().setFromEuler(new Euler(0, 0, -tilt)), q = new Quaternion(), top = Math.max(-4, a.y);
  const LAND = 1.25, ALL = 2.45;
  await play(ALL, sheet, (t) => {
    const p = s.place(sheet), k = 1 - (1 - Math.min(1, t / LAND)) ** 1.7, open = span(t, LAND - 0.1, ALL - 0.15);
    fly(paper, way, k, new Vector3(0, mix(0.7, 0.3, k), 1), size * mix(0.34, 0.62, k));
    q.copy(paper.sheet.quaternion);
    paper.sheet.quaternion.slerpQuaternions(q, flat, span(t, LAND - 0.05, LAND + 0.55));
    const end = way.getPointAt(1);
    if (t > LAND * 0.6) paper.sheet.position.lerp(end.set(p.x, r > 8 ? p.y : mix(top, p.y, open), 0), open);
    cover(s, p, open, size * 0.62);
    paper.fold({ wings: 1 - span(t, LAND, LAND + 0.35), keel: 1 - span(t, LAND + 0.05, LAND + 0.45), sides: 1 - span(t, LAND + 0.32, LAND + 0.76), corners: 1 - span(t, LAND + 0.62, ALL - 0.12) }, 0.1 * (1 - span(t, ALL - 0.4, ALL)) * open, t);
    canvas.style.opacity = String(span(t, 0, 0.12));
    paper.draw();
  }, () => (hurry ? 4 : 1));
  on.forEach((e) => window.removeEventListener(e, quick));
  sheet.dataset.post = "";
  await play(0.3, canvas, (t) => { canvas.style.opacity = String(1 - t / 0.3); });
  s.end();
}

/** The written sheet folds into a plane and flies away. `gone` is called as soon as the paper covers the page's own sheet. */
export async function send(sheet: HTMLElement, letter: HTMLCanvasElement, gone: () => void) {
  const s = sky();
  if (!s) { gone(); return; }
  const { paper, canvas, half: r } = s, V = (x: number, y: number, z: number) => new Vector3(x, y, z), a = s.place(sheet), size = Math.min(a.sx, 0.86);
  paper.print(letter);
  paper.show({ lines: 1, type: 1, art: 1, pen: 0.95 });
  paper.fold(FLAT);
  paper.pose({ x: a.x, y: a.y });
  cover(s, a, 1, 1);
  paper.draw();
  canvas.style.opacity = "1";
  gone();
  const mid = { x: r > 8 ? a.x : 0, y: 0.4 };
  const way = new CatmullRomCurve3([V(mid.x, mid.y, 1.5), V(mid.x - 0.8, 3.4, 2.5), V(mid.x - r * 0.35, 5, 2), V(-r * (r > 8 ? 0.45 : 0.8), 2, 0), V(-r * (r > 8 ? 0.3 : 0.4), -3.4, 0), V(r * 0.25, -3.6, 0), V(r * 0.7, 0.4, -2), V(r * 0.9, 5, -6), V(r * 1.7, 13, -12)], false, "centripetal");
  paper.way(way, r > 8 ? 0.045 : 0.035);
  const FOLD = 1.55, ALL = 4.1, q = new Quaternion();
  await play(ALL, canvas, (t) => {
    const f = (t - FOLD) / 1.75, tip = span(t, 1, FOLD), up = span(t, 0.05, 0.9);
    paper.fold({ corners: span(t, 0.2, 0.62), sides: span(t, 0.6, 1), keel: span(t, 0.98, 1.36), wings: span(t, 1.12, FOLD) }, 0.1 * span(t, 0, 0.15) * (1 - span(t, 0.2, 0.5)), t);
    paper.pose({ x: mix(a.x, mid.x, up), y: mix(a.y, mid.y, up), z: 1.5 * up, rx: -0.16 * up - tip * 0.62, ry: -0.2 * up * (1 - tip) + tip * 0.3, rz: tip * 0.42 });
    if (f > 0) {
      const k = Math.min(1, f) ** 1.7;
      q.copy(paper.sheet.quaternion);
      fly(paper, way, k, UP, 1);
      paper.sheet.quaternion.slerpQuaternions(q, paper.sheet.quaternion.clone(), span(f, 0, 0.3));
      paper.trail(span(t, 2.6, ALL) ** 1.4, Math.max(0, k - 0.03));
    }
    cover(s, a, 1 - span(t, 0.02, 0.8), size * mix(1, 0.5, span(t, 1.1, 2.1)));
    paper.draw();
  });
  s.end();
}

const INK = "#f00";
/** Copies what is on the sheet to a drawing for the paper: the letter in the green channel, what was typed in the red one. */
export function copy(sheet: HTMLElement) {
  const o = sheet.getBoundingClientRect(), k = Math.min(2.5, 2200 / o.height), c = document.createElement("canvas"), g = c.getContext("2d")!;
  c.width = Math.round(o.width * k);
  c.height = Math.round(o.height * k);
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.setTransform(k, 0, 0, k, 0, 0);
  g.textBaseline = "alphabetic";
  const pen = (el: Element, color: string) => {
    const s = getComputedStyle(el), px = parseFloat(s.fontSize);
    g.fillStyle = color;
    g.font = `${s.fontWeight} ${px}px ${s.fontFamily}`;
    if ("letterSpacing" in g) g.letterSpacing = s.letterSpacing === "normal" ? "0px" : s.letterSpacing;
    return px;
  };
  const base = (r: { top: number; height: number }, px: number) => r.top - o.top + r.height / 2 + px * 0.35;
  // the words of the letter itself, each where it stands
  const words = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let n = words.nextNode(); n; n = words.nextNode()) {
    const el = n.parentElement!;
    if (el.closest("option, button, [data-skip], .sr-only")) continue;
    const px = pen(el, "#0f0");
    for (const m of n.nodeValue!.matchAll(/\S+/g)) {
      range.setStart(n, m.index);
      range.setEnd(n, m.index + m[0].length);
      const r = range.getBoundingClientRect();
      if (r.width) g.fillText(m[0], r.left - o.left, base(r, px));
    }
  }
  // what the visitor wrote
  sheet.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input:not([name=website]), select, textarea").forEach((f) => {
    const r = f.getBoundingClientRect(), px = pen(f, INK), s = getComputedStyle(f), left = r.left - o.left + parseFloat(s.paddingLeft);
    if (f.tagName !== "TEXTAREA") { g.fillText(f.value, left, base(r, px), r.width); return; }
    const high = parseFloat(s.lineHeight), wide = r.width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    let y = r.top - o.top + parseFloat(s.paddingTop) + high / 2 + px * 0.35 - f.scrollTop;
    const line = (t: string) => { if (y > r.top - o.top && y < r.bottom - o.top + 4) g.fillText(t, left, y); y += high; };
    f.value.split("\n").forEach((part) => {
      let l = "";
      part.split(" ").forEach((w) => { if (l && g.measureText(`${l} ${w}`).width > wide) { line(l); l = w; } else l = l ? `${l} ${w}` : w; });
      line(l);
    });
  });
  // and the name under it
  const sign = sheet.querySelector<SVGSVGElement>("[data-signature]");
  if (sign) {
    const r = sign.getBoundingClientRect(), v = sign.viewBox.baseVal, z = Math.min(r.width / v.width, r.height / v.height);
    g.strokeStyle = INK;
    g.lineCap = g.lineJoin = "round";
    sign.querySelectorAll("path").forEach((p) => {
      const at = Number(/translate\((-?[\d.]+)/.exec(p.getAttribute("transform") ?? "")?.[1] ?? 0);
      g.save();
      g.translate(r.left - o.left, r.top - o.top + (r.height - v.height * z) / 2);
      g.scale(z, z);
      g.translate(at - v.x, 175 - v.y);
      g.lineWidth = 8;
      g.stroke(new Path2D(p.getAttribute("d")!));
      g.restore();
    });
  }
  return c;
}
