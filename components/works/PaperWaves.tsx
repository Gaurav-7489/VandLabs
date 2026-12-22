"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./PaperWaves.module.css";

/*
 * A premium backdrop for the light "paper" bands on the Work pages: soft folds of white satin
 * with a faint refracted sheen, drawn by one WebGL fragment shader. Scrolling sweeps the folds
 * along (with a little inertia) and they drift slowly at rest. The shading stays within a narrow
 * band of light greys so dark text on top keeps its contrast.
 *
 * Wrap the paper sections in <PaperWaves>: their own flat paper fill is cleared so the folds show
 * through, and the canvas is a sticky, viewport-sized layer behind them, so it costs one screen of
 * pixels however long the region is. It pauses off-screen; reduced motion draws one still frame;
 * without WebGL the region keeps its flat paper colour.
 */

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 r;
uniform float t;
uniform float s;
uniform vec3 base;

float th(float x){ float e = exp(2.0 * clamp(x, -9.0, 9.0)); return (e - 1.0) / (e + 1.0); }

// one curved sheet: a soft step across a wavy diagonal line
float sheet(vec2 p, float off, float tilt, float k, float ph, float w){
  float c = off + tilt * p.x + 0.16 * sin(p.x * k + ph) + 0.05 * sin(p.x * k * 2.3 - ph * 1.4);
  return th((p.y - c) / w);
}

float height(vec2 p){
  float ph = t * 0.12 + s * 1.1;
  float h = 0.0;
  h += 1.00 * sheet(p, 0.10 + 0.10 * sin(s * 0.7),        0.38, 2.1, ph,        0.10);
  h += 0.80 * sheet(p, 0.48 + 0.12 * sin(s * 0.6 + 1.3),  0.30, 2.6, ph + 1.7,  0.085);
  h += 0.65 * sheet(p, 0.86 + 0.10 * sin(s * 0.5 + 2.4),  0.26, 1.8, ph + 3.1,  0.12);
  h += 0.50 * sheet(p, -0.30 + 0.12 * sin(s * 0.8 + 4.0), 0.42, 2.9, ph + 4.6,  0.09);
  return h;
}

void main(){
  vec2 p = gl_FragCoord.xy / r.y;
  float e = 1.5 / r.y;
  float hx = (height(p + vec2(e, 0.0)) - height(p - vec2(e, 0.0))) / (2.0 * e);
  float hy = (height(p + vec2(0.0, e)) - height(p - vec2(0.0, e))) / (2.0 * e);
  vec3 n = normalize(vec3(-hx * 0.085, -hy * 0.085, 1.0));
  vec3 L = normalize(vec3(-0.45, 0.65, 0.62));
  float diff = dot(n, L);
  float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 22.0);
  float slope = clamp(length(vec2(hx, hy)) * 0.08, 0.0, 1.0);

  vec3 col = base * (0.95 + 0.17 * (diff - 0.62));
  col += spec * 0.22;
  // refracted fringe: a faint prism tint only on the steepest part of each fold
  vec3 prism = vec3(sin(p.x * 4.0 + p.y * 3.0), sin(p.x * 4.0 + p.y * 3.0 + 2.1), sin(p.x * 4.0 + p.y * 3.0 + 4.2));
  col += prism * 0.032 * smoothstep(0.3, 0.9, slope);
  // soft vignette toward the corners
  vec2 q = gl_FragCoord.xy / r - 0.5;
  col *= 1.0 - 0.05 * dot(q, q);
  col = clamp(col, base * 0.8, vec3(1.0));
  gl_FragColor = vec4(col, 1.0);
}
`;

function parseColor(c: string): [number, number, number] {
  const m = c.trim().match(/^#([0-9a-f]{6})$/i);
  if (m) {
    const v = parseInt(m[1], 16);
    return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
  }
  const n = c.match(/[\d.]+/g);
  if (n && n.length >= 3) return [+n[0] / 255, +n[1] / 255, +n[2] / 255];
  return [0.95, 0.95, 0.95];
}

export function PaperWaves({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const region = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = region.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    const gl = cv.getContext("webgl", {
      antialias: false,
      alpha: true,
      premultipliedAlpha: false,
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r");
    const uT = gl.getUniformLocation(prog, "t");
    const uS = gl.getUniformLocation(prog, "s");
    const uBase = gl.getUniformLocation(prog, "base");

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const setBase = () => {
      const c =
        getComputedStyle(el).getPropertyValue("--color-ink") || "#f2f2f2";
      gl.uniform3fv(uBase, parseColor(c));
    };
    setBase();
    // the day/night toggle changes the paper tone
    const mo = new MutationObserver(() => {
      setBase();
      draw();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    let scale = 1;
    const resize = () => {
      // the folds are soft, so a reduced buffer looks the same and costs far less
      scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6;
      cv.width = Math.max(1, Math.round(cv.clientWidth * scale));
      cv.height = Math.max(1, Math.round(cv.clientHeight * scale));
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(uR, cv.width, cv.height);
      draw();
    };

    let t = 0;
    let s = 0;
    const scrollTarget = () => window.scrollY / Math.max(1, window.innerHeight);
    function draw() {
      gl!.uniform1f(uT, t);
      gl!.uniform1f(uS, s);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    s = scrollTarget();
    resize();
    el.classList.add(styles.ready);

    if (reduced) {
      return () => {
        ro.disconnect();
        mo.disconnect();
      };
    }

    let raf = 0;
    let last = 0;
    let visible = false;
    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      t += dt;
      // ease toward the scroll position so the folds glide rather than jump
      s += (scrollTarget() - s) * Math.min(1, dt * 4);
      draw();
      raf = visible ? requestAnimationFrame(frame) : 0;
    };
    const start = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden;
      if (visible) start();
    });
    io.observe(el);
    const onVis = () => {
      const b = el.getBoundingClientRect();
      visible = !document.hidden && b.bottom > 0 && b.top < window.innerHeight;
      if (visible) start();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div
      ref={region}
      data-theme="paper"
      className={`${styles.region} ${className}`}
    >
      <div className={styles.layer} aria-hidden>
        <canvas ref={canvas} className={styles.canvas} />
      </div>
      {children}
    </div>
  );
}
