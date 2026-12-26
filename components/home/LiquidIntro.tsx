"use client";

import { useEffect, useRef, type RefObject } from "react";
import { follow } from "@/lib/follow";
import styles from "./LiquidIntro.module.css";

// public/images/tunnel/atlas.webp: 24 photographs from the studio's work, 6 × 4 cells of 4:3
const ATLAS = { src: "/images/tunnel/atlas.webp", cols: 6, rows: 4 };
// the same layout for Intelligence: its product's own screens (test data) and renders of its disciplines
const MIND = "/images/tunnel/atlas-intelligence.webp";
const MIND_DAY = "/images/tunnel/atlas-intelligence-day.webp";

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// seconds for the wordmark to rise out of the liquid, once, as the page opens
const RISE = 2.1;
// where, in the 0–1 intro progress, the words turn to Studio, to Intelligence, and leave
const STAGES = [0.12, 0.42, 0.92];

/** How Intelligence works on a business, as five steps. An approach, not a project or a result. */
export const APPROACH = [
  { name: "Listen", body: "We map how the work really moves today." },
  { name: "Connect", body: "Scattered records become one reliable source." },
  { name: "Reason", body: "Models sort, draft and flag what matters." },
  { name: "Approve", body: "A person signs off when judgement is needed." },
  { name: "Act", body: "Systems carry it out, and report back." },
];

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

/*
 * One surface, three states. A deep blue liquid (a warped height field, lit like water). Out of it, on
 * the right of the screen, rise plates carrying the studio's work: still under the surface at first, so
 * the liquid bends them. Then each plate is re-drawn as points of light, the points thin out, and what
 * is left links up into a network. Out of the network, points gather again into Intelligence's own
 * pictures, linked to one another; they scatter as the camera leaves through them for the city.
 */
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPointer;   // xy in p-space, z how much it is moving
uniform float uRise;     // 0..1 the wordmark surfacing
uniform float uWord;     // the shader's own wordmark, until the page's text takes over
uniform float uForm;     // 0..1 liquid to composition
uniform float uData;     // 0..1 composition to network
uniform float uMind;     // 0..1 network to Intelligence's pictures
uniform float uExit;     // 0..1 through the network
uniform float uReady;
uniform float uLight;    // 1 for the day version: pale water, ink instead of light
uniform vec2 uCentre;    // where the composition sits
uniform float uSpan;     // how far it reaches
uniform sampler2D uText;
uniform sampler2D uAtlas;
uniform sampler2D uMinds;
out vec4 outColor;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 hash2(vec2 p) { float n = hash(p); return vec2(n, hash(p + n + 1.7)); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}

vec2 textUv(vec2 p) { return p * min(uRes.x, uRes.y) / uRes + 0.5; }

float height(vec2 p) {
  float t = uTime * 0.11;
  vec2 q = p * 1.15;
  vec2 w = vec2(noise(q + vec2(t, -t * 0.7)), noise(q + vec2(5.2 - t * 0.8, 1.3 + t)));
  q += 1.7 * w;
  float h = 0.72 * noise(q * 0.95 + t * 0.6) + 0.22 * noise(q * 2.2 - t) + 0.05 * noise(q * 5.0 + t * 1.5);
  // the cursor presses the surface down and sends one ring out from it
  float d = length(p - uPointer.xy);
  h += uPointer.z * (0.05 * sin(d * 26.0 - uTime * 5.0) * exp(-d * 5.5) - 0.07 * exp(-d * d * 28.0));
  // the letters push up from below before they break the surface
  if (uWord > 0.0) h += 0.34 * uWord * (1.0 - uRise * 0.9) * uRise * textureLod(uText, textUv(p), 5.0).r;
  return h;
}

float segment(vec2 p, vec2 a, vec2 b, out float t) {
  vec2 ab = b - a;
  t = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
  return length(p - a - ab * t);
}

const float PLATE = 0.44;
const float WEB = 0.215;

// where a network node rests; it drifts a little
vec2 node(vec2 id) { return (id + 0.5 + (hash2(id + 3.0) - 0.5) * 0.8 + 0.05 * sin(uTime * 0.4 + 6.28 * hash2(id))) * WEB; }

vec3 atlas(sampler2D tex, float idx, vec2 uv) {
  vec2 cell = vec2(mod(idx, ${ATLAS.cols}.0), floor(idx / ${ATLAS.cols}.0));
  return textureLod(tex, (cell + clamp(vec2(uv.x, 1.0 - uv.y), 0.006, 0.994)) / vec2(${ATLAS.cols}.0, ${ATLAS.rows}.0), 0.0).rgb;
}

/* A loose wall of pictures. scatter 0..1 re-draws them as points, gone 0..1 thins the points out.
   Returns the colour, and in w how much of what is behind it covers. */
vec4 plates(sampler2D tex, vec2 r, float seed, float form, float scatter, float gone, vec2 clear, vec3 behind, out float glow) {
  float px = 1.0 / min(uRes.x, uRes.y);
  vec2 base = floor(r / PLATE);
  float top = -1.0;
  vec3 plate = vec3(0.0);
  float cover = 0.0;
  glow = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 id = base + vec2(x, y);
    vec2 rnd = hash2(id + seed);
    vec2 mid = (id + 0.5) * PLATE;
    float inReach = 1.0 - smoothstep(uSpan * 0.72, uSpan, length(mid * vec2(0.8, 1.0)));
    if (inReach <= 0.0) continue;
    mid += (rnd - 0.5) * 0.12 + uPointer.xy * (rnd.x - 0.3) * 0.05;
    float arrive = smoothstep(rnd.y * 0.45, 0.55 + rnd.y * 0.45, form) * inReach;
    vec2 half_ = vec2(4.0, 3.0) * mix(0.036, 0.074, rnd.x) * mix(0.82, 1.0, arrive);
    // no picture comes up behind the words
    arrive *= 1.0 - step(mid.x - half_.x, clear.x) * step(mid.y - half_.y, clear.y);
    vec2 d = abs(r - mid) - half_;
    float inside = (1.0 - smoothstep(-px, px, max(d.x, d.y))) * arrive;
    if (inside > 0.0 && rnd.x > top) {
      top = rnd.x;
      vec2 uv = (r - mid) / (2.0 * half_) + 0.5;
      float idx = floor(hash(id + seed - 7.0) * 20.0);
      vec3 photo = atlas(tex, idx, uv) * uReady;
      // the same picture as points: each dot is as large as its patch of the photograph is bright
      float cell = 0.0135;
      vec2 at = (floor(r / cell) + 0.5) * cell;
      vec3 patch_ = atlas(tex, idx, (at - mid) / (2.0 * half_) + 0.5) * uReady;
      float luma = dot(patch_, vec3(0.2126, 0.7152, 0.0722));
      float keep = step(gone * 1.05, hash(floor(r / cell) + id));
      float dot_ = (1.0 - smoothstep(-px, px, length(r - at) - cell * 0.62 * sqrt(luma))) * keep;
      vec3 points = mix(vec3(0.16, 0.38, 1.0), vec3(0.78, 0.88, 1.0), luma) * dot_;
      if (uLight > 0.5) {
        // ink on paper: the darker the patch, the larger its dot
        dot_ = (1.0 - smoothstep(-px, px, length(r - at) - cell * 0.66 * sqrt(1.0 - luma * 0.85))) * keep;
        points = mix(behind, mix(vec3(0.03, 0.13, 0.62), vec3(0.20, 0.45, 1.0), luma), dot_);
      }
      // by day a hairline keeps a white screen from dissolving into pale water
      photo = mix(photo, vec3(0.45, 0.55, 0.75), uLight * 0.5 * smoothstep(-2.5 * px, -1.0 * px, max(d.x, d.y)));
      plate = mix(photo * mix(0.86, 1.0, uLight), points, scatter);
      cover = inside * mix(1.0, 0.75 * (1.0 - gone), scatter);
      if (uLight > 0.5) cover = inside * mix(1.0, 1.0 - gone, scatter * scatter);
      glow = dot_ * scatter * inside * (1.0 - uLight);
    }
  }
  return vec4(plate, cover);
}

void main() {
  float unit = min(uRes.x, uRes.y);
  float px = 1.0 / unit;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / unit;

  /* ---- the liquid ---- */
  float e = 0.012;
  float h = height(p);
  vec2 g = vec2(height(p + vec2(e, 0.0)) - h, height(p + vec2(0.0, e)) - h) / e;
  vec3 n = normalize(vec3(-g * 0.62, 1.0));
  vec3 lightDir = normalize(vec3(-0.45, 0.75, 0.62));
  float diffuse = max(dot(n, lightDir), 0.0);
  float spec = pow(max(dot(reflect(-lightDir, n), vec3(0.0, 0.0, 1.0)), 0.0), 26.0);
  float slope = 1.0 - n.z;
  vec3 col = mix(vec3(0.004, 0.009, 0.030), vec3(0.012, 0.050, 0.190), smoothstep(0.38, 0.86, h));
  col = mix(col, vec3(0.040, 0.170, 0.600), smoothstep(0.52, 1.0, diffuse) * smoothstep(0.42, 0.95, h) * 0.85);
  col += vec3(0.10, 0.28, 0.80) * slope * 0.55;
  col += vec3(0.52, 0.72, 1.0) * spec * 0.34;
  col *= mix(1.0, 0.34, smoothstep(0.45, 1.25, length(p * vec2(0.72, 1.0))));
  if (uLight > 0.5) {
    col = mix(vec3(0.42, 0.61, 1.0), vec3(0.90, 0.945, 1.0), smoothstep(0.30, 0.98, diffuse));
    col = mix(col, vec3(0.10, 0.34, 0.95), smoothstep(0.50, 0.95, h) * (1.0 - diffuse) * 1.0);
    col += vec3(1.0) * spec * 0.35;
    col = mix(col, vec3(0.875, 0.922, 1.0), clamp(smoothstep(0.35, 1.15, length(p * vec2(0.72, 1.0))) * 0.45 + 0.34 * uForm + 0.26 * uData, 0.0, 1.0));
  } else
  // the water goes still and dark as the work takes the stage
  col *= 1.0 - 0.52 * uForm - 0.26 * uData;

  /* ---- Studio: plates of work rising through the surface ---- */
  vec2 q = p * mix(1.0, 0.34, uExit * uExit) - uCentre;
  float asp = uRes.x / uRes.y;
  float wide = step(1.1, asp);
  float glow = 0.0;
  if (uForm > 0.001 && uData < 0.999) {
    float under = 1.0 - smoothstep(0.35, 1.0, uForm);
    // the same wall in both themes. At night it falls into the dark behind the words; by day it goes
    // to ink points there, and the points give way to the water
    vec2 off = (p - vec2(-0.5 * asp, -0.40)) / vec2(0.44 * max(asp, 0.9), 0.36);
    float words = uLight * wide * (1.0 - smoothstep(0.62, 1.08, length(off)));
    vec4 work = plates(uAtlas, q + n.xy * (0.02 + 0.20 * under), 11.0, uForm, max(smoothstep(0.0, 0.55, uData), smoothstep(0.0, 0.45, words)), max(smoothstep(0.35, 0.95, uData), smoothstep(0.25, 0.95, words)), vec2(-9.0), col, glow);
    // the surface still catches light over a plate that has not quite come up
    work.rgb += vec3(0.45, 0.66, 1.0) * spec * under * 0.6;
    col = mix(col, work.rgb, work.a);
    col += vec3(0.16, 0.36, 1.0) * glow * 0.5 * (1.0 - work.a);
  }

  /* ---- Intelligence: what is left links up ---- */
  float web = smoothstep(0.42, 1.0, uData);
  if (web > 0.001) {
    vec2 base = floor(q / WEB);
    float lines = 0.0, nodes = 0.0, pulses = 0.0;
    float reach = 1.0 - smoothstep(uSpan * 0.75, uSpan * 1.45, length(q * vec2(0.8, 1.0)));
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 id = base + vec2(x, y);
      vec2 a = node(id);
      float r1 = hash(id + 21.0);
      float size = mix(0.0032, 0.0085, r1 * r1);
      float d = length(q - a);
      nodes += (1.0 - smoothstep(size - px, size + px, d)) + 0.10 * exp(-d * 70.0) * (0.5 + r1);
      for (int k = 0; k < 3; k++) {
        if (hash(id + float(k) * 7.3) > 0.72) continue;
        vec2 to = k == 0 ? vec2(1, 0) : k == 1 ? vec2(0, 1) : vec2(1, r1 > 0.5 ? 1 : -1);
        float t;
        float l = segment(q, a, node(id + to), t);
        // each link is drawn from its node outward as the network forms
        float drawn = step(t, smoothstep(r1 * 0.5, 0.5 + r1 * 0.5, web));
        lines += (1.0 - smoothstep(0.0, px * 1.6, l)) * drawn;
        float at = fract(uTime * (0.16 + 0.14 * r1) + r1 * 5.0 + float(k) * 0.31);
        pulses += exp(-pow((t - at) * 16.0, 2.0)) * (1.0 - smoothstep(0.0, px * 3.2, l)) * drawn;
      }
    }
    vec3 light = vec3(0.20, 0.42, 1.0) * lines * 0.42 + vec3(0.72, 0.84, 1.0) * nodes + vec3(0.62, 0.80, 1.0) * pulses * 0.95;
    if (uLight > 0.5) {
      col = mix(col, vec3(0.12, 0.34, 0.95), clamp(lines * 0.7 * reach * web, 0.0, 1.0));
      col = mix(col, vec3(0.06, 0.15, 0.52), clamp((nodes + pulses) * reach * web, 0.0, 1.0));
    } else col += light * reach * web;
  }

  // out of the network, its pictures: gathered from points, and scattered again on the way out
  if (uMind > 0.001) {
    float scatter = max(1.0 - smoothstep(0.45, 1.0, uMind), smoothstep(0.0, 0.5, uExit));
    float gone = max(1.0 - smoothstep(0.0, 0.6, uMind), smoothstep(0.35, 0.95, uExit));
    vec2 aside = vec2(wide * 0.15, 0.0);
    vec2 clear = wide > 0.5 ? vec2(-0.19 * asp, 0.26) - aside : vec2(-9.0);
    vec4 mind = plates(uMinds, q - aside + n.xy * 0.015, 47.0, 1.0, scatter, gone, clear, col, glow);
    col = mix(col, mind.rgb, mind.a);
    col += vec3(0.16, 0.36, 1.0) * glow * 0.5 * (1.0 - mind.a);
  }

  /* ---- the wordmark ---- */
  if (uWord > 0.0) {
    float sink = 1.0 - uRise;
    vec2 tuv = textUv(p + n.xy * 0.34 * sink * sink + vec2(0.0, -0.03 * sink));
    float m = textureLod(uText, tuv, 6.0 * pow(sink, 1.4)).r;
    float edge = 0.5 * sink;
    float body = mix(m, smoothstep(edge * 0.55, edge * 0.55 + 0.4, m), sink) * smoothstep(0.02, 0.55, uRise);
    vec3 metal = mix(vec3(0.24, 0.46, 1.0) * (0.35 + 1.1 * diffuse) + spec * 0.9, vec3(1.0), smoothstep(0.45, 1.0, uRise));
    if (uLight > 0.5) metal = mix(vec3(0.16, 0.36, 0.86) * (0.6 + 0.6 * diffuse), vec3(0.078, 0.086, 0.106), smoothstep(0.35, 1.0, uRise));
    col = mix(col, metal, body * uWord);
  }

  // a grain too fine to see, so the dark blues never band
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 160.0;
  outColor = vec4(max(col, 0.0), 1.0);
}`;

const UNIFORMS = ["uRes", "uTime", "uPointer", "uRise", "uWord", "uForm", "uData", "uMind", "uExit", "uReady", "uLight", "uCentre", "uSpan", "uText", "uAtlas", "uMinds"] as const;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
  return s;
}

/**
 * The opening of the homepage, in front of the globe flight. The VandLabs wordmark rises once out of a
 * deep blue liquid that answers the cursor, and comes to rest as plain, crisp page text. Scrolling then
 * sends the wordmark up to its place in the navigation, turns the liquid into a composition of the
 * studio's work, and the composition into a network, which opens onto the sky.
 *
 * Words switch state at set points and move on time, so nothing is ever half revealed; the picture
 * follows the scroll itself, forward and back. Without WebGL the same words play over a still blue.
 */
export function LiquidIntro({ progress, active, low, webgl }: { progress: RefObject<number>; active: boolean; low: boolean; webgl: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  // seconds of the rise already played: kept across pauses, so it plays once and never restarts
  const played = useRef(0);

  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    const el = canvas.current;
    const gl = el?.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }) ?? null;

    let program: WebGLProgram | null = null;
    let atlas: WebGLTexture | null = null;
    let minds: WebGLTexture | null = null;
    let dress: (day: boolean) => void = () => {};
    let dressed: boolean | null = null;
    let text: WebGLTexture | null = null;
    let buffer: WebGLBuffer | null = null;
    let loaded = false;
    let ready = 0;
    const u = {} as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

    if (gl && el) {
      try {
        program = gl.createProgram()!;
        gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
        gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "link");
        gl.useProgram(program);
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(program, "aPos");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        for (const name of UNIFORMS) u[name] = gl.getUniformLocation(program, name);
        gl.uniform1i(u.uText, 0);
        gl.uniform1i(u.uAtlas, 1);
        gl.uniform1i(u.uMinds, 2);

        const blank = (unit: number) => {
          const t = gl.createTexture();
          gl.activeTexture(unit);
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
          return t;
        };
        text = blank(gl.TEXTURE0);
        atlas = blank(gl.TEXTURE1);
        minds = blank(gl.TEXTURE2);
        const load = (src: string, unit: number, into: () => WebGLTexture | null, then: () => void) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = () => {
            const t = into();
            if (!t) return;
            gl.activeTexture(unit);
            gl.bindTexture(gl.TEXTURE_2D, t);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            then();
          };
          img.src = src;
        };
        load(ATLAS.src, gl.TEXTURE1, () => atlas, () => { loaded = true; });
        // Intelligence's pictures come in a night and a day set
        dress = (day) => load(day ? MIND_DAY : MIND, gl!.TEXTURE2, () => minds, () => {});
      } catch {
        program = null;
      }
    }

    /** The page's own wordmark, letter by letter where the browser set it, as a texture for the liquid. */
    const drawWord = () => {
      const node = word.current?.firstChild;
      if (!gl || !program || !el || !text || !node || !word.current || root.current?.dataset.stage !== "0") return;
      const c = document.createElement("canvas");
      c.width = el.width;
      c.height = el.height;
      const x = c.getContext("2d");
      if (!x) return;
      const box = el.getBoundingClientRect();
      const k = el.width / box.width;
      const cs = getComputedStyle(word.current);
      x.scale(k, k);
      x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      x.fillStyle = "#fff";
      const letters = node.textContent ?? "";
      const range = document.createRange();
      const ascent = x.measureText("V").fontBoundingBoxAscent;
      for (let i = 0; i < letters.length; i++) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        x.fillText(letters[i], r.left - box.left, r.top - box.top + ascent);
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, text);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    // drawn at less than full resolution on devices that cannot keep up (see the loop)
    let detail = 1;
    const resize = () => {
      if (!el) return;
      const dpr = Math.min(window.devicePixelRatio || 1, low ? 1 : 1.5) * detail;
      const w = Math.round(el.clientWidth * dpr);
      const h = Math.round(el.clientHeight * dpr);
      if (w !== el.width || h !== el.height) {
        el.width = w;
        el.height = h;
      }
      if (played.current < RISE) drawWord();
    };
    resize();
    void document.fonts?.ready.then(() => { if (played.current < RISE) drawWord(); });
    const observer = new ResizeObserver(resize);
    if (el) observer.observe(el);

    const pointer = { x: 0, y: 0, ex: 0, ey: 0, stir: 0 };
    const onMove = (e: PointerEvent) => {
      const m = Math.min(window.innerWidth, window.innerHeight);
      const nx = (e.clientX - window.innerWidth / 2) / m;
      const ny = -(e.clientY - window.innerHeight / 2) / m;
      pointer.stir = Math.min(1, pointer.stir + Math.hypot(nx - pointer.x, ny - pointer.y) * 1.6);
      pointer.x = nx;
      pointer.y = ny;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // the welcome's letters have just become this wordmark: it is simply there, and the water feels it
    const onLanded = () => {
      played.current = RISE;
      root.current?.setAttribute("data-landed", "");
      root.current?.setAttribute("data-settled", "");
      pointer.stir = 1;
    };
    window.addEventListener("vl:landed", onLanded);

    let raf = 0;
    let stage = -1;
    let eased = progress.current ?? 0;
    let prev = performance.now();
    let drawnAt = 0;
    let frames = 0;
    let spent = 0;
    const start = prev;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const real = Math.min(0.5, (now - prev) / 1000);
      const dt = Math.min(0.1, real);
      prev = now;
      const raw = progress.current ?? 0;
      // the picture follows the scroll with a little weight, so wheel steps glide instead of jump
      eased = follow(eased, raw, dt, 3.6, 0.3);

      // the words keep to the picture, not to the wheel
      const next = STAGES.filter((s) => eased >= s).length;
      if (next !== stage) {
        stage = next;
        root.current?.setAttribute("data-stage", String(next));
        if (next === 0) html.dataset.wordmark = "large";
        else delete html.dataset.wordmark;
      }

      // wait behind the first-visit welcome; a visitor who has already scrolled on skips the rise
      if (played.current < RISE && !html.dataset.welcome) {
        played.current = next > 0 ? RISE : played.current + real;
        if (played.current >= RISE || !program) {
          played.current = RISE;
          root.current?.setAttribute("data-settled", "");
        }
      }

      // the fade follows the scroll itself, so a jump past the intro never leaves it hanging over the
      // globe; once gone it is not drawn at all
      const gone = smooth(0.91, 1, Math.max(eased, raw));
      if (root.current) {
        root.current.style.setProperty("--gone", gone.toFixed(3));
        root.current.style.visibility = gone >= 1 ? "hidden" : "visible";
      }
      if (gone >= 1 || !gl || !program || !el) return;
      // modest devices draw every other frame: the motion is slow enough to carry it
      if (low && now - drawnAt < 30) return;
      drawnAt = now;
      // nothing can be seen behind the welcome, and it needs the frame time
      if (ready >= 1 && (html.dataset.welcome === "loading" || html.dataset.welcome === "ready")) return;
      // the liquid is soft by nature, so when frames run long it gives up sharpness before smoothness
      spent += real;
      if (++frames === 16) {
        if (spent / frames > 0.03 && detail > 0.4) {
          detail *= 0.65;
          resize();
        }
        frames = spent = 0;
      }

      pointer.ex += (pointer.x - pointer.ex) * (1 - Math.exp(-dt * 6));
      pointer.ey += (pointer.y - pointer.ey) * (1 - Math.exp(-dt * 6));
      pointer.stir *= Math.exp(-dt * 1.5);
      ready = loaded ? Math.min(1, ready + dt * 2.5) : 0;
      const tall = el.width < el.height;
      const k = played.current / RISE;
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(u.uRes, el.width, el.height);
      gl.uniform1f(u.uTime, (now - start) / 1000 + 20);
      gl.uniform3f(u.uPointer, pointer.ex, pointer.ey, pointer.stir);
      gl.uniform1f(u.uRise, 1 - Math.pow(1 - k, 2.4));
      gl.uniform1f(u.uWord, k < 1 && !html.dataset.welcome ? 1 : 0);
      gl.uniform1f(u.uForm, smooth(0.04, 0.22, eased));
      gl.uniform1f(u.uData, smooth(0.33, 0.5, eased));
      gl.uniform1f(u.uMind, smooth(0.45, 0.61, eased));
      gl.uniform1f(u.uExit, smooth(0.86, 1, eased));
      gl.uniform1f(u.uReady, ready);
      const day = html.classList.contains("light");
      if (day !== dressed) {
        dressed = day;
        dress(day);
      }
      gl.uniform1f(u.uLight, day ? 1 : 0);
      gl.uniform2f(u.uCentre, tall ? 0.05 : (el.width / el.height) * 0.24, tall ? 0.34 : 0.03);
      gl.uniform1f(u.uSpan, tall ? 0.7 : 0.82);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("vl:landed", onLanded);
      delete html.dataset.wordmark;
      if (gl) {
        gl.deleteTexture(atlas);
        gl.deleteTexture(minds);
        gl.deleteTexture(text);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
      }
      atlas = minds = text = null;
    };
  }, [active, low, progress]);

  return (
    <div ref={root} data-stage="0" className={`${styles.root} pointer-events-none absolute inset-0 z-[3] overflow-hidden`} aria-hidden>
      {webgl ? <canvas ref={canvas} className="absolute inset-0 size-full" /> : null}
      <div className={styles.shade} />
      <div className={styles.words}>
        <span ref={word} data-wordmark-text className={styles.wordmark}>VandLabs</span>
        <p className={`t-lead ${styles.opening}`}>Digital experiences and business intelligence.</p>
        <ol className={styles.approach}>
          {APPROACH.map((s, i) => (
            <li key={s.name} style={{ ["--i" as string]: i }}>
              <span className={styles.step}>{s.name}</span>
              <span className={styles.body}>{s.body}</span>
            </li>
          ))}
        </ol>
        <div className={styles.divisions}>
          <p className={`${styles.division} ${styles.studio}`}>
            <span className={styles.line}><span>Studio</span></span>
            <span className={`t-lead ${styles.note}`}>Brands, websites and digital products.</span>
          </p>
          <p className={`${styles.division} ${styles.intelligence}`}>
            <span className={styles.line}><span>Intelligence</span></span>
            <span className={`t-lead ${styles.note}`}>AI, data and automation.</span>
          </p>
        </div>
      </div>
    </div>
  );
}
