import { clamp } from "@/lib/scene";
import { glPicture, themeColor } from "@/lib/gl";
import { loadPicture, nextFrame } from "@/lib/pictures";

/**
 * The house of Bhoomi Builders' homepage, from the first line to the evening light. One shader mixes three
 * pictures: the drawing, the client's own rendering, and a map that says which part of the house a point
 * belongs to, so the ground comes first, then the walls course by course, the roofs, the garden and the sky.
 */
export const HOUSE = { w: 2000, h: 1044 };
const DIR = "/images/work/bhoomi/";

/* sky, planting, ground, steps, ground floor, gable, upper floor, right roof, upper roof, roof planting, railing, car:
   when it starts and ends (0 to 1), and where its foot and its top are in the picture */
const PARTS = [
  0.86, 1, 545, 0,
  0.74, 0.97, 1044, 20,
  0, 0.17, 1044, 700,
  0.15, 0.2, 790, 710,
  0.17, 0.42, 832, 484,
  0.38, 0.54, 514, 243,
  0.5, 0.7, 484, 44,
  0.6, 0.76, 490, 288,
  0.7, 0.8, 228, 108,
  0.78, 0.87, 178, 105,
  0.74, 0.8, 122, 55,
  0.88, 0.95, 790, 612,
];
/** courses each part is laid in; 0 grows without order */
const ROWS = [0, 0, 9, 4, 15, 11, 18, 14, 8, 0, 3, 5];

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform vec4 uFrame; uniform float uRound; uniform vec4 uRect;
uniform float uDrawn, uBuilt, uLight, uDim; uniform vec2 uHem; uniform vec3 uLine, uMark;
uniform sampler2D uPhoto, uDrawing, uMap;
uniform vec4 uPart[12]; uniform float uRows[12];
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y);
  vec2 q = abs(px-uFrame.xy-uFrame.zw*.5)-uFrame.zw*.5+uRound;
  float inside = clamp(.5-(length(max(q, 0.))+min(max(q.x, q.y), 0.)-uRound), 0., 1.);
  if (inside <= 0.) { gl_FragColor = vec4(0.); return; }
  vec2 at = (px-uFrame.xy)/uFrame.zw;
  vec2 p = mix(uRect.xy, uRect.zw, at);
  vec2 uv = p/vec2(${HOUSE.w}., ${HOUSE.h}.);
  if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) { gl_FragColor = vec4(0.); return; }
  float id = floor(texture2D(uMap, uv).r*255./20.+.5);
  vec4 part = vec4(0.); float rows = 0.;
  for (int i = 0; i < 12; i++) if (abs(float(i)-id) < .5) { part = uPart[i]; rows = uRows[i]; }

  // when this point is laid
  float h = clamp((part.z-p.y)/(part.z-part.w), 0., .999);
  float n = noise(p/26.)*.6+noise(p/7.)*.4;
  float r = floor(h*rows), way = mod(r, 2.) < .5 ? uv.x : 1.-uv.x;
  float when = rows > 0. ? (r+way*.92+n*.08)/rows : h*.68+n*.32;
  float t = mix(part.x, part.y, when);
  float laid = smoothstep(t, t+.006, uBuilt*1.05);
  float dry = smoothstep(t+.004, t+.075, uBuilt*1.05);
  float wet = laid*(1.-smoothstep(t+.004, t+.022, uBuilt*1.05));
  // the ground can end as a drawing: it thins out into dots of ink and leaves the page free below it
  float left = 1.-clamp((p.y-uHem.x)/(uHem.y-uHem.x), 0., 1.);
  float grain = hash(floor(p/6.))*.62+noise(p/70.)*.38;
  float dotSize = .78*smoothstep(grain*.95-.2, grain*.95+.22, left*1.1-.06);
  laid *= left >= 1. ? 1. : smoothstep(dotSize, dotSize-.2, length(fract(p/6.)-.5));

  vec3 photo = texture2D(uPhoto, uv).rgb;
  float grey = dot(photo, vec3(.3, .59, .11));
  vec3 clay = mix(vec3(.60, .64, .72), vec3(.95, .97, 1.), grey)*(.72+.28*grey);
  vec3 plain = mix(vec3(grey), photo, .62)*vec3(.86, .93, 1.05)*.94;
  float sun = smoothstep(uv.x*.62-.02, uv.x*.62+.34, uLight*1.02);
  vec3 col = mix(mix(clay, plain, dry), photo*(1.+.05*sun), sun*dry);
  col = mix(col, uMark, wet*(rows > 0. ? .85 : .35))*(1.-uDim*.4);

  // the drawing: the building first, then what grows around it
  float ink = texture2D(uDrawing, uv).r;
  float turn = (id < 1.5 || id > 8.5 ? .34 : 0.)+(uv.x*.42+(1.-uv.y)*.2+n*.07);
  float drawn = smoothstep(turn, turn+.05, uDrawn*1.08);
  float fresh = drawn*(1.-smoothstep(turn+.05, turn+.2, uDrawn*1.08));
  float a = ink*drawn*(1.-smoothstep(uHem.y-60., uHem.y+20., p.y));
  vec3 pen = mix(uLine, uMark, fresh);
  gl_FragColor = vec4(mix(pen*a, col, laid), mix(a, 1., laid))*inside;
}`;

export type HouseView = {
  /** which part of the picture is seen, in its own pixels */
  rect: [number, number, number, number];
  /** where it is painted on the canvas, in page pixels, and how round its corners are */
  frame?: [number, number, number, number];
  round?: number;
  drawn: number;
  built: number;
  light: number;
  /** the veil the client's homepage lays over the picture, 0 to 1 */
  dim?: number;
  /** where the built ground gives way to the drawing, and where the drawing ends, in picture pixels */
  hem?: [number, number];
};

/** The part of the picture that covers a window of this shape, looking at x, y (0 to 1). */
export function cover(w: number, h: number, x: number, y: number, zoom = 1): [number, number, number, number] {
  const k = Math.max(w / HOUSE.w, h / HOUSE.h) * zoom;
  const vw = w / k, vh = h / k;
  const l = clamp(HOUSE.w * x - vw / 2, 0, HOUSE.w - vw), t = clamp(HOUSE.h * y - vh / 2, 0, HOUSE.h - vh);
  return [l, t, l + vw, t + vh];
}

export async function loadHouse(canvas: HTMLCanvasElement, again?: () => void) {
  const small = window.innerWidth * Math.min(2, window.devicePixelRatio) < 1000 ? "-s" : "";
  const [photo, drawing, map] = await Promise.all([loadPicture(`${DIR}house${small}.webp`), loadPicture(`${DIR}house-lines${small}.webp`), loadPicture(`${DIR}house-map.png`)]);
  const gl = glPicture(canvas, FRAG, again);
  if (!gl) return null;
  // one to a frame
  gl.texture("uPhoto", photo);
  await nextFrame();
  gl.texture("uDrawing", drawing);
  await nextFrame();
  gl.texture("uMap", map, true);
  gl.list("uPart", 4, PARTS);
  gl.list("uRows", 1, ROWS);
  gl.use();
  gl.set("uLine", ...themeColor("--color-fg"));
  gl.set("uMark", ...themeColor("--color-accent"));
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  let w = 1, h = 1;
  return {
    size(width: number, height: number) {
      w = width;
      h = height;
      gl.use();
      gl.size(Math.round(w * dpr), Math.round(h * dpr));
      gl.set("uRes", w * dpr, h * dpr);
    },
    draw({ rect, frame = [0, 0, w, h], round = 0, drawn, built, light, dim = 0, hem = [4000, 5000] }: HouseView) {
      gl.use();
      gl.set("uRect", ...rect);
      gl.set("uFrame", ...(frame.map((v) => v * dpr) as [number, number, number, number]));
      gl.set("uRound", round * dpr);
      gl.set("uDrawn", drawn);
      gl.set("uBuilt", built);
      gl.set("uLight", light);
      gl.set("uDim", dim);
      gl.set("uHem", ...hem);
      gl.draw();
    },
    free: gl.free,
  };
}
export type House = NonNullable<Awaited<ReturnType<typeof loadHouse>>>;
