import { glPicture, loadImage } from "@/lib/gl";
import { CENTRE, FACES, LOOSE, PLACE, SHEET, hurried, readable, ready, rgb, system, type Look } from "./prints";
import table from "./table.json";

const K = FACES.length;
const FRAG = `
precision highp float;
uniform sampler2D uShot, uGlow, uIds, uCover, uHurried, uSystem;
uniform vec4 uFit, uEdge, uH[${K * 3}], uPlace[${K}], uCentre[${K}], uShow[${K}], uLoose[3], uLoose2;
uniform vec3 uBrand, uOn, uSignLight, uPhoneLight;
uniform vec2 uRes;
uniform float uNight, uKey;
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
// a print: what was there in a hurry, washed off from below; the color, rising; the mark, stamped; type, written
vec3 paint(vec2 q, vec4 place, vec2 centre, vec4 show) {
  q = clamp(q, .003, .997);
  vec3 m = texture2D(uSystem, place.xy + q * place.zw).rgb;
  float stamp = 1. + .5 * (1. - show.z), high = 1. - q.y;
  vec2 k = clamp(centre + (q - centre) / stamp, .003, .997);
  float mark = texture2D(uSystem, place.xy + k * place.zw).g * smoothstep(0., .7, show.z);
  float field = m.r * smoothstep(-.012, .012, show.y * 1.14 - .06 - high + .035 * sin(q.x * 7. + show.y * 9.) * step(show.y, .999));
  float type = m.b * smoothstep(0., .05, show.w * 1.05 - q.x);
  vec3 c = mix(vec3(.965), uBrand, field);
  c = mix(c, mix(uBrand, uOn, field), mark);
  c = mix(c, mix(vec3(.008, .009, .012), uOn, field), type);
  float slap = 1. + .22 * (1. - min(show.x, 1.));
  vec3 h = lin(texture2D(uHurried, place.xy + clamp(centre + (q - centre) / slap, .003, .997) * place.zw).rgb);
  float washed = smoothstep(-.012, .012, (show.x - 1.) * 1.14 - .06 - high + .035 * sin(q.x * 8. - show.x * 9.));
  return mix(c, h, smoothstep(0., .6, show.x) * (1. - washed));
}
void main() {
  vec2 f = gl_FragCoord.xy / uRes; f.y = 1. - f.y;
  vec2 uv = f * uFit.xy + uFit.zw, px = uFit.xy / uRes;
  vec3 shot = lin(texture2D(uShot, uv).rgb), print = vec3(1.);
  float id = floor(texture2D(uIds, uv).r * 255. / 16. + .5), cover = texture2D(uCover, uv).g;
  if (id > .5) {
    for (int i = 0; i < ${K}; i++) if (float(i + 1) == id) {
      print = vec3(0.);
      for (int n = 0; n < 4; n++) {
        vec2 o = n == 0 ? vec2(-.125, -.375) : n == 1 ? vec2(.375, -.125) : n == 2 ? vec2(.125, .375) : vec2(-.375, .125);
        vec3 p = vec3(uv + o * px, 1.);
        print += .25 * paint(vec2(dot(uH[i * 3].xyz, p), dot(uH[i * 3 + 1].xyz, p)) / dot(uH[i * 3 + 2].xyz, p), uPlace[i], uCentre[i].xy, uShow[i]);
      }
    }
    for (int i = 0; i < 3; i++) if (float(i + ${K + 1}) == id) print = mix(i == 2 ? mix(vec3(.75), uBrand, uLoose2.y) : vec3(.94), uLoose[i].rgb, uLoose2.x);
    print = mix(vec3(1.), print, cover);
  }
  vec3 c = shot * print;
  if (uNight > .5) {
    vec3 g = lin(texture2D(uGlow, uv).rgb);
    c *= uKey;
    if (id == 1.) c = c * .25 + print * g.r * max(max(uSignLight.r, uSignLight.g), max(uSignLight.b, .5));
    else if (id == 8.) c = c * .25 + print * g.g * .82;
    else c += (g.r * uSignLight * 1.7 + g.g * uPhoneLight) * print;
  }
  vec2 e = smoothstep(vec2(0.), max(uEdge.xy, 1e-4), f) * smoothstep(vec2(0.), max(uEdge.zw, 1e-4), 1. - f);
  float a = e.x * e.y;
  gl_FragColor = vec4(pow(min(c, 1.), vec3(1. / 2.2)) * a, a);
}`;

/** How far each print has come. hurried: 0 to 1 it appears, 1 to 2 it is washed off again. */
export type Show = { hurried: (i: number) => number; color: (i: number) => number; mark: (i: number) => number; type: (i: number) => number };
/** Where the things may lie in the canvas (left, top, right, bottom, from 0 to 1), and how far the picture fades out at each edge. */
export type Frame = { box: [number, number, number, number]; edge: [number, number, number, number]; near?: number };

const lin = (hex: string) => rgb(hex).map((v) => v ** 2.2);
const between = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
/* what the picture holds, with a little air: left, top, right, bottom */
const THINGS = { wide: [0.355, 0.045, 0.95, 0.985], tall: [0.18, 0.143, 0.81, 0.588] };

/** A table with everything a small business prints, photographed blank. The looks are painted on in the browser. */
export async function makeRoom(canvas: HTMLCanvasElement, view: "wide" | "tall", night: boolean, look: Look, withHurry: boolean) {
  const P = glPicture(canvas, FRAG);
  if (!P) return null;
  const begin = P.use;
  const at = (n: string) => loadImage(`/images/services/brand/${n}-${view}.webp`);
  const shots = (dark: boolean) => (dark ? at("night") : at("day"));
  const [shot, glow, ids] = await Promise.all([shots(night), at("glow"), at("ids"), ready([look.type, ...(withHurry ? (["plain", "classic", "soft", "precise", "script"] as const) : [])])]);
  begin();
  const setShot = P.texture("uShot", shot);
  P.texture("uGlow", glow);
  P.texture("uIds", ids, true);
  P.texture("uCover", ids);
  P.texture("uHurried", withHurry ? hurried() : new ImageData(1, 1));
  const setSystem = P.texture("uSystem", system(look));
  const t = table[view];
  P.list("uH", 4, FACES.flatMap((f) => { const h = t.h9[f]; return [h[0], h[1], h[2], 0, h[3], h[4], h[5], 0, h[6], h[7], h[8], 0]; }));
  P.list("uPlace", 4, FACES.flatMap((f) => PLACE[f].map((v) => v / SHEET)));
  P.list("uCentre", 4, FACES.flatMap((f) => [...CENTRE[f], 0, 0]));
  P.list("uLoose", 4, [LOOSE.cup, LOOSE.handles, LOOSE.pencil].flatMap((c) => [...lin(c), 1]));

  let tint = lin(look.color), over = lin(readable(look.color).hex), dark = night;
  const goal = { tint, over };
  return {
    view,
    /** paints the prints again; the color itself glides there with `settle` */
    async wear(next: Look, now = false) {
      await ready([next.type]);
      begin();
      setSystem(system(next));
      goal.tint = lin(next.color);
      goal.over = lin(readable(next.color).hex);
      if (now) { tint = goal.tint; over = goal.over; }
    },
    /** moves the color on by dt seconds; true while there is still a way to go */
    settle(dt: number) {
      const k = 1 - Math.exp(-dt * 7);
      tint = between(tint, goal.tint, k);
      over = between(over, goal.over, k);
      return Math.max(...tint.map((v, i) => Math.abs(v - goal.tint[i])), ...over.map((v, i) => Math.abs(v - goal.over[i]))) > 0.002;
    },
    async theme(night: boolean) {
      if (night === dark) return;
      const next = await shots(night);
      dark = night;
      begin();
      setShot(next);
    },
    size(w: number, h: number) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2, 2700 / w);
      P.size(Math.round(w * ratio), Math.round(h * ratio));
    },
    draw(show: Show, { box, edge, near = 1 }: Frame, light = 1) {
      const w = canvas.width, h = canvas.height, [l, u, r, b] = THINGS[view];
      // the things fill the box; past its edges the picture's last wall and table go on
      const scale = Math.min(((box[2] - box[0]) * w) / ((r - l) * t.w), ((box[3] - box[1]) * h) / ((b - u) * t.h)) * near;
      const sx = w / (t.w * scale), sy = h / (t.h * scale), cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2;
      begin();
      P.set("uRes", w, h);
      P.set("uFit", sx, sy, (l + r) / 2 - cx * sx, (u + b) / 2 - cy * sy);
      P.set("uEdge", ...edge);
      P.set("uNight", dark ? 1 : 0);
      P.set("uKey", 0.42 + 0.5 * light);
      P.set("uBrand", tint[0], tint[1], tint[2]);
      P.set("uOn", over[0], over[1], over[2]);
      P.list("uShow", 4, FACES.flatMap((_, i) => [show.hurried(i), show.color(i), show.mark(i), show.type(i)]));
      const hurry = (i: number) => { const v = show.hurried(i); return Math.min(1, v) * (1 - Math.min(1, Math.max(0, v - 1))); };
      P.set("uLoose2", hurry(4), show.color(8), 0, 0);
      const face = (i: number, loose: string) => between(between([0.9, 0.93, 1], tint, show.color(i) * 0.9), lin(loose), hurry(i));
      const s = face(0, LOOSE.sign).map((v) => v * light), p = face(7, LOOSE.phone).map((v) => v * light);
      P.set("uSignLight", s[0], s[1], s[2]);
      P.set("uPhoneLight", p[0], p[1], p[2]);
      P.draw();
    },
    free: () => P.free(),
  };
}
export type Room = NonNullable<Awaited<ReturnType<typeof makeRoom>>>;
