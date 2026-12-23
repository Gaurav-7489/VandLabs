"use client";

import { useEffect, useRef, type RefObject } from "react";

// public/images/tunnel/atlas.webp: 24 photographs from the studio's work, 6 × 4 cells of 4:3
const ATLAS = { src: "/images/tunnel/atlas.webp", cols: 6, rows: 4, count: 24 };

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

/*
 * A perfectly round tunnel, drawn per pixel: every pixel's distance from the vanishing point gives
 * its depth down the tunnel and its angle gives its place around the wall. The wall is tiled with
 * photographs in staggered rows, and the tiling twists with depth, so the tunnel reads as a
 * whirlpool that the camera sinks into.
 */
const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform vec2 uCenter;
uniform float uTravel;
uniform float uSpin;
uniform float uTwist;
uniform float uExit;
uniform float uReady;
uniform float uCool;
uniform sampler2D uAtlas;
out vec4 outColor;

const float SIDES = 14.0;
const float ROW = 4.2;      // rows per unit of depth: keeps each tile near 4:3
const float GAP = 0.035;
const vec2 GRID = vec2(${ATLAS.cols}.0, ${ATLAS.rows}.0);
const float COUNT = ${ATLAS.count}.0;
const float TAU = 6.2831853;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y) - uCenter;
  // leaving the tunnel, the picture melts: ripples that grow with the exit
  float melt = uExit * uExit;
  p += melt * 0.09 * vec2(sin(p.y * 9.0 + uTravel * 2.0), cos(p.x * 8.0 - uTravel * 1.7));
  float r = max(length(p), 1e-4);
  float z = 0.34 / r;                          // depth down the tunnel
  float a = atan(p.y, p.x) / TAU;              // -0.5 .. 0.5 around the wall
  float twist = uSpin + uTwist * z;

  float v = (z + uTravel) * ROW;
  float row = floor(v);
  float stagger = mod(row, 2.0) * 0.5;
  float u = (a + twist) * SIDES + stagger;
  // the same coordinate with the atan seam moved to the other side, for seam-free gradients
  float u2 = (fract(a + 1.0) + twist) * SIDES + stagger;

  vec2 cell = vec2(mod(floor(u), SIDES), row);
  vec2 f = vec2(fract(u), fract(v));
  vec2 t = (f - GAP) / (1.0 - 2.0 * GAP);
  float inside = step(0.0, t.x) * step(t.x, 1.0) * step(0.0, t.y) * step(t.y, 1.0);
  t = clamp(t, 0.004, 0.996);

  float idx = floor(hash(cell) * COUNT);
  vec2 base = vec2(mod(idx, GRID.x), floor(idx / GRID.x));
  vec2 uv = (base + vec2(1.0 - t.x, t.y)) / GRID;   // seen from inside the wall, so mirror back

  float dux = abs(dFdx(u)) < abs(dFdx(u2)) ? dFdx(u) : dFdx(u2);
  float duy = abs(dFdy(u)) < abs(dFdy(u2)) ? dFdy(u) : dFdy(u2);
  vec2 k = 1.0 / ((1.0 - 2.0 * GAP) * GRID);
  vec3 photo = textureGrad(uAtlas, uv, vec2(-dux, dFdx(v)) * k, vec2(-duy, dFdy(v)) * k).rgb;

  vec3 empty = vec3(0.06 + 0.05 * hash(cell + 3.1));
  vec3 col = mix(empty, photo, uReady) * inside;
  // soft light falling across each tile, and darkness gathering down the well
  col *= 0.78 + 0.22 * sin(f.y * 3.14159);
  col *= exp(-z * 0.32) * 1.15;
  // held back so the wordmark in front stays the brightest thing on screen, and quieter still at the core
  col *= 0.5 * mix(0.2, 1.0, smoothstep(0.08, 0.5, r));
  // Studio to Intelligence: the photographs cool toward a night blue
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col, luma * vec3(0.55, 0.85, 1.7), uCool * 0.8);

  // the far end opens into the warm sky of the flight
  vec3 sky = vec3(0.96, 0.58, 0.33);
  float mouth = 1.0 - smoothstep(0.0, 0.06 + uExit * 1.3, r);
  col += sky * exp(-r * 9.0) * (0.25 + uExit);
  col = mix(col, sky, mouth * uExit);
  outColor = vec4(col, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
  return s;
}

/**
 * The backdrop of the intro: a round tunnel walled with the studio's photographs. Scrolling sinks the
 * camera down it in a slow spiral; at the end of the scroll it opens into the dusk sky of the globe
 * flight. One full-screen WebGL2 shader; without WebGL2 the intro (LiquidReveal) plays over black.
 */
export function ZoomTunnel({ progress, active, low, webgl }: { progress: RefObject<number>; active: boolean; low: boolean; webgl: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;
    const el = canvas.current;
    const gl = el?.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" }) ?? null;

    let program: WebGLProgram | null = null;
    let texture: WebGLTexture | null = null;
    let buffer: WebGLBuffer | null = null;
    let ready = 0;
    let loaded = false;
    const uni: Record<string, WebGLUniformLocation | null> = {};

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
        for (const n of ["uRes", "uCenter", "uTravel", "uSpin", "uTwist", "uExit", "uReady", "uCool", "uAtlas"]) uni[n] = gl.getUniformLocation(program, n);

        texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([16, 16, 16, 255]));
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          if (!texture) return;
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
          if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
          loaded = true;
        };
        img.src = ATLAS.src;
      } catch {
        program = null;
      }
    }

    const resize = () => {
      if (!el) return;
      const dpr = Math.min(window.devicePixelRatio || 1, low ? 1.25 : 1.75);
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
    };
    resize();
    const observer = new ResizeObserver(resize);
    if (el) observer.observe(el);

    let raf = 0;
    let eased = progress.current ?? 0;
    let prev = performance.now();
    const start = prev;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      const time = (now - start) / 1000;
      // the camera follows the scroll with a little weight, so wheel steps glide instead of jump
      eased += ((progress.current ?? 0) - eased) * (1 - Math.exp(-dt * 5));
      const p = eased;
      const exit = smooth(0.78, 1, p);

      // the fade follows the scroll itself, so a jump past the intro never leaves the tunnel hanging over
      // the globe; once gone it is not drawn at all
      const gone = smooth(0.86, 1, Math.max(p, progress.current ?? 0));
      if (root.current) {
        root.current.style.opacity = String(1 - gone);
        root.current.style.visibility = gone >= 1 ? "hidden" : "visible";
      }

      if (gone < 1 && gl && program && el) {
        ready = loaded ? Math.min(1, ready + dt * 2.5) : 0;
        gl.viewport(0, 0, el.width, el.height);
        gl.uniform2f(uni.uRes, el.width, el.height);
        // the vanishing point wanders a little, as if drifting down a well
        gl.uniform2f(uni.uCenter, Math.sin(time * 0.35) * 0.035 * (1 - exit), Math.cos(time * 0.27) * 0.03 * (1 - exit));
        gl.uniform1f(uni.uTravel, p * p * 7 + p * 4.5 + time * 0.16);
        gl.uniform1f(uni.uSpin, time * 0.012 + p * 0.45);
        gl.uniform1f(uni.uTwist, 0.035 + p * 0.06);
        gl.uniform1f(uni.uExit, exit);
        gl.uniform1f(uni.uReady, ready);
        gl.uniform1f(uni.uCool, smooth(0.5, 0.66, p));
        gl.uniform1i(uni.uAtlas, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      if (gl) {
        gl.deleteTexture(texture);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
      }
      texture = null;
    };
  }, [active, low, progress]);

  return (
    <div ref={root} className="pointer-events-none absolute inset-0 z-[3] overflow-hidden bg-black motion-reduce:hidden" aria-hidden>
      {webgl && <canvas ref={canvas} className="absolute inset-0 size-full" />}
    </div>
  );
}
