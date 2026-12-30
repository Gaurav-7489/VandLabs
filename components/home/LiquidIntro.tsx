"use client";

import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { START } from "@/components/home/front/story";
import { holdContext } from "@/lib/contexts";
import { useTurn } from "@/lib/hooks";
import styles from "./LiquidIntro.module.css";

// seconds for the wordmark to rise out of the liquid, once, as the page opens
const RISE = 2.1;

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

/* A deep blue liquid: a warped height field, lit like water. The wordmark comes up through it. */
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec3 uPointer;   // xy in p-space, z how much it is moving
uniform float uRise;     // 0..1 the wordmark surfacing
uniform float uWord;     // the shader's own wordmark, until the page's text takes over
uniform float uStill;    // 0..1 the water goes still and dark as "Studio" takes the stage
uniform sampler2D uText;
out vec4 outColor;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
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

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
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
  col *= 1.0 - 0.75 * uStill;

  if (uWord > 0.0) {
    float sink = 1.0 - uRise;
    vec2 tuv = textUv(p + n.xy * 0.34 * sink * sink + vec2(0.0, -0.03 * sink));
    float m = textureLod(uText, tuv, 6.0 * pow(sink, 1.4)).r;
    float edge = 0.5 * sink;
    float body = mix(m, smoothstep(edge * 0.55, edge * 0.55 + 0.4, m), sink) * smoothstep(0.02, 0.55, uRise);
    vec3 metal = mix(vec3(0.24, 0.46, 1.0) * (0.35 + 1.1 * diffuse) + spec * 0.9, vec3(1.0), smoothstep(0.45, 1.0, uRise));
    col = mix(col, metal, body * uWord);
  }

  // a grain too fine to see, so the dark blues never band
  col += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 160.0;
  outColor = vec4(max(col, 0.0), 1.0);
}`;

const UNIFORMS = ["uRes", "uTime", "uPointer", "uRise", "uWord", "uStill", "uText"] as const;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
  return s;
}

/**
 * The very first picture. The VandLabs wordmark rises once out of a deep blue liquid that answers the cursor, and
 * comes to rest as plain, crisp page text. Scrolling sends it up to its place in the navigation, the water goes
 * still, and "Studio" (front/Front.tsx, given as children) stands on it. Without WebGL the word is simply there.
 */
export function LiquidIntro({ progress, active, low, webgl, children }: { progress: RefObject<number>; active: boolean; low: boolean; webgl: boolean; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  // seconds of the rise already played: kept across pauses, so it plays once and never restarts
  const played = useRef(0);
  const [turn, again] = useTurn();
  useEffect(() => (canvas.current ? holdContext(canvas.current, again) : undefined), [turn, again, webgl]);

  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    const el = canvas.current;
    const gl = el?.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }) ?? null;

    let program: WebGLProgram | null = null;
    let text: WebGLTexture | null = null;
    let buffer: WebGLBuffer | null = null;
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
        text = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, text);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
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
    // behind the welcome one still picture of the water is enough, and it is there before the dark lifts off it
    let still = false;
    const resize = () => {
      if (!el) return;
      const dpr = Math.min(window.devicePixelRatio || 1, low ? 1 : 1.5) * detail;
      const w = Math.round(el.clientWidth * dpr);
      const h = Math.round(el.clientHeight * dpr);
      if (w !== el.width || h !== el.height) {
        el.width = w;
        el.height = h;
        still = false;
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
    /** seconds since "Studio" took over */
    let away = 0;
    let prev = performance.now();
    let drawnAt = 0;
    let frames = 0;
    let spent = 0;
    let time = 20;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const real = Math.min(0.5, (now - prev) / 1000);
      const dt = Math.min(0.1, real);
      prev = now;
      const next = (progress.current ?? 0) >= START.studio ? 1 : 0;
      if (next !== stage) {
        stage = next;
        root.current?.setAttribute("data-stage", String(next));
        if (next === 0) html.dataset.wordmark = "large";
        else delete html.dataset.wordmark;
      }
      away = next ? Math.min(2, away + dt) : Math.max(0, Math.min(away, 1) - dt * 2);
      // once "Studio" covers it, or the city lies open behind it, the water is not there at all
      const over = away >= 1.1;
      root.current?.toggleAttribute("data-over", over);

      // wait behind the first-visit welcome; a visitor who has already scrolled on skips the rise
      if (played.current < RISE && !html.dataset.welcome) {
        played.current = next > 0 ? RISE : played.current + real;
        if (played.current >= RISE || !program) {
          played.current = RISE;
          root.current?.setAttribute("data-settled", "");
        }
      }
      if (over || !gl || !program || !el) return;
      // modest devices draw every other frame: the motion is slow enough to carry it
      if (low && now - drawnAt < 30) return;
      drawnAt = now;
      // the welcome needs the frame time: the water moves once it has gone
      if (html.dataset.welcome) {
        if (still || (html.dataset.welcome === "loading" && !("welcomeLit" in html.dataset))) return;
        still = true;
      } else time += dt;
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
      const k = played.current / RISE;
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(u.uRes, el.width, el.height);
      gl.uniform1f(u.uTime, time);
      gl.uniform3f(u.uPointer, pointer.ex, pointer.ey, pointer.stir);
      gl.uniform1f(u.uRise, 1 - Math.pow(1 - k, 2.4));
      gl.uniform1f(u.uWord, k < 1 && !html.dataset.welcome ? 1 : 0);
      gl.uniform1f(u.uStill, Math.min(1, away / 0.9));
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
        gl.deleteTexture(text);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
      }
      text = null;
    };
  }, [active, low, progress, turn]);

  return (
    <div ref={root} data-stage="0" className={styles.root}>
      <div className={styles.water} aria-hidden>{webgl ? <canvas key={turn} ref={canvas} className="absolute inset-0 size-full" /> : null}</div>
      {children}
      <div className={styles.words} aria-hidden>
        <span ref={word} data-wordmark-text className={styles.wordmark}>VandLabs</span>
        <p className={`t-lead ${styles.opening}`}>Digital experiences and business intelligence.</p>
      </div>
    </div>
  );
}
