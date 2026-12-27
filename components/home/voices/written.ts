import * as THREE from "three";
import { check, house, type Shape } from "./shapes";

/** Front, left, top, right, inside, glass, door: by day and by night. The last two change when the light goes on. */
const NIGHT = { tone: ["#141822", "#1d2331", "#2a3144", "#0d1017", "#06070b", "#0a0d15", "#1d2331"], lit: "#4a7dfa", ink: "#eef1f7", red: "#f4403c", line: "#8c9ac0", shade: "#000000", dark: 0.55 };
const DAY = { tone: ["#f4f7ff", "#ffffff", "#ffffff", "#ccd9fa", "#9fb5ee", "#c2d2fb", "#e3ebfd"], lit: "#2b5fdc", ink: "#0c1230", red: "#d3121a", line: "#6f8de0", shade: "#1a3796", dark: 0.26 };
const FOV = 24;

/** A color as it is written, without conversion. */
const rgb = (hex: string) => new THREE.Vector3(...[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255));

const VERTEX = `
  attribute vec2 at;
  attribute vec3 how;
  varying vec2 vAt; varying vec3 vHow, vPos;
  void main() { vAt = at; vHow = how; vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;

/* The text is one endless line; every row begins at another place in it. A letter appears when its word is read. */
const WRITING = `
  precision highp float;
  uniform sampler2D uStrip, uWord;
  uniform float uLong, uRead, uBuilt, uLit, uDark;
  uniform vec3 uTone[7], uLamp, uInk, uRed, uShade;
  uniform vec4 uUnder[2];
  varying vec2 vAt; varying vec3 vHow, vPos;
  float chance(float n) { return fract(sin(n * 127.1 + 4.7) * 43758.5453); }
  vec2 letters() {
    float row = floor(vAt.y), x = vAt.x / uLong + chance(row);
    vec2 a = vec2(vAt.x / uLong, -vAt.y);
    float type = texture2DGradEXT(uStrip, vec2(x, 1. - fract(vAt.y)), dFdx(a), dFdy(a)).r;
    float word = texture2D(uWord, vec2(fract(x), .5)).r * 255., when = word + chance(row * 3.7 + floor(x) * 11.) * 1.8;
    return vec2(min(1., type * 1.18) * smoothstep(when, when + .9, uRead), 1. - smoothstep(when + 1.6, when + 5.5, uRead));
  }`;
const SOLID = `${WRITING}
  void main() {
    if (vPos.y > uBuilt) discard;
    int kind = int(vHow.x + .5);
    vec3 c = uTone[kind];
    // light falls from the ceiling of the room behind the glass
    if (kind == 5) c = mix(c, mix(uLamp, uTone[6], smoothstep(0., 13., vAt.y) * .8), smoothstep(vHow.z * .6, vHow.z * .6 + .4, uLit));
    if (kind == 6) c = mix(c, uRed, smoothstep(.5, 1., uLit));
    if (vHow.y > 0.) { vec2 l = letters(); c = mix(c, mix(uInk, uRed, l.y), l.x * vHow.y * (kind == 3 ? .82 : 1.)); }
    // while it is being built, the upper edge is red
    c = mix(c, uRed, smoothstep(.55, .1, uBuilt - vPos.y));
    gl_FragColor = vec4(c, 1.);
  }`;
const AIR = `${WRITING}
  float under(vec4 b) {
    vec2 p = vPos.xz - vec2(3., 1.5);
    vec2 a = smoothstep(b.xy - 7., b.xy + 5., p) * (1. - smoothstep(b.zw - 5., b.zw + 7., p));
    return a.x * a.y;
  }
  void main() {
    bool ground = vHow.x > .5;
    if (!ground && vPos.y > uBuilt) discard;
    float round = ground ? 1. - smoothstep(.1, .6, length(vPos.xz) / vHow.z) : 1.;
    vec2 l = letters();
    float ink = l.x * vHow.y * round, dark = ground ? uDark * min(1., max(under(uUnder[0]), under(uUnder[1]))) * smoothstep(0., 14., uBuilt) : 0.;
    float a = ink + dark * (1. - ink);
    gl_FragColor = vec4(mix(uInk, uRed, l.y) * ink + uShade * dark * (1. - ink), a);
  }`;
const LINE = `
  precision highp float;
  uniform vec3 uLine; uniform float uBuilt, uFaint;
  varying vec3 vPos;
  void main() { if (vPos.y > uBuilt) discard; gl_FragColor = vec4(uLine * uFaint, uFaint); }`;

/** The quote as one line of type, and which word stands where in it. */
function typeset(words: string[], family: string, most: number) {
  const c = document.createElement("canvas"), pen = c.getContext("2d")!;
  const font = (px: number) => `600 ${px}px ${family}`;
  pen.font = font(100);
  const space = pen.measureText(" ").width, widths = words.map((w) => pen.measureText(w).width), all = widths.reduce((s, w) => s + w + space, 0);
  const px = Math.min(48, (most / all) * 100), k = px / 100;
  c.width = Math.round(all * k);
  c.height = Math.round(px * 1.32);
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, c.width, c.height);
  pen.font = font(px);
  pen.fillStyle = "#fff";
  pen.textBaseline = "alphabetic";
  const map = new Uint8Array(2048);
  let x = (space / 2) * k;
  words.forEach((w, i) => {
    pen.fillText(w, x, c.height * 0.76);
    const end = x + (widths[i] + space / 2) * k;
    map.fill(i, Math.floor(((x - (space / 2) * k) / c.width) * 2048), Math.ceil((end / c.width) * 2048));
    x += (widths[i] + space) * k;
  });
  return { strip: c, map, long: c.width / c.height };
}

export type Look = { read: number; built: number; lit: number; turn: number; lean: number };

/** A thing whose walls carry a sentence. `read`: how many of its words. Null without WebGL. */
export function makeWritten(canvas: HTMLCanvasElement, thing: "house" | "check", words: string[], night: boolean) {
  let gl: THREE.WebGLRenderer;
  try { gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  const shape: Shape = thing === "house" ? house() : check();
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 30, 420);
  const set = typeset(words, getComputedStyle(canvas).fontFamily, Math.min(4096, gl.capabilities.maxTextureSize));
  const strip = new THREE.CanvasTexture(set.strip), word = new THREE.DataTexture(set.map, 2048, 1, THREE.RedFormat);
  strip.wrapS = word.wrapS = THREE.RepeatWrapping;
  strip.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  word.needsUpdate = true;

  const u = {
    uStrip: { value: strip }, uWord: { value: word }, uLong: { value: set.long }, uRead: { value: 0 }, uBuilt: { value: 0 }, uLit: { value: 0 }, uDark: { value: 0 }, uFaint: { value: 0.5 },
    uTone: { value: [] as THREE.Vector3[] }, uLamp: { value: rgb(NIGHT.lit) }, uInk: { value: rgb(NIGHT.ink) }, uRed: { value: rgb(NIGHT.red) }, uShade: { value: rgb(NIGHT.shade) }, uLine: { value: rgb(NIGHT.line) },
    uUnder: { value: [0, 1].map((i) => new THREE.Vector4(...(shape.shade[i] ?? shape.shade[0]))) },
  };
  const geometry = (pos: number[], at?: number[], how?: number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    if (at) g.setAttribute("at", new THREE.Float32BufferAttribute(at, 2));
    if (how) g.setAttribute("how", new THREE.Float32BufferAttribute(how, 3));
    return g;
  };
  const solid = new THREE.Mesh(geometry(shape.solid.pos, shape.solid.at, shape.solid.how), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTEX, fragmentShader: SOLID, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }));
  const air = new THREE.Mesh(geometry(shape.air.pos, shape.air.at, shape.air.how), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTEX, fragmentShader: AIR, side: THREE.DoubleSide, transparent: true, premultipliedAlpha: true, depthWrite: false }));
  const lines = new THREE.LineSegments(geometry(shape.lines), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERTEX, fragmentShader: LINE, transparent: true, premultipliedAlpha: true, depthWrite: false }));
  air.renderOrder = 1;
  lines.renderOrder = 2;
  for (const m of [solid, air, lines]) { m.frustumCulled = false; scene.add(m); }

  const eye = new THREE.Vector3(...shape.look);
  let far = 120;
  const api = {
    theme(dark: boolean) {
      const p = dark ? NIGHT : DAY;
      u.uTone.value = p.tone.map(rgb);
      u.uLamp.value = rgb(p.lit);
      u.uInk.value = rgb(p.ink);
      u.uRed.value = rgb(p.red);
      u.uShade.value = rgb(p.shade);
      u.uLine.value = rgb(p.line);
      u.uDark.value = p.dark;
      u.uFaint.value = dark ? 0.42 : 0.7;
    },
    size(w: number, h: number) {
      // sharp letters matter more than anything else here, but no picture is larger than the device can take
      gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (w * h))));
      gl.setSize(w, h, false);
      camera.aspect = w / h;
      far = Math.max(shape.tall, shape.wide / camera.aspect) / 2 / Math.tan((FOV * Math.PI) / 360);
      camera.updateProjectionMatrix();
    },
    draw({ read, built, lit, turn, lean }: Look) {
      u.uRead.value = read;
      u.uBuilt.value = built * (shape.tall + 6);
      u.uLit.value = lit;
      camera.position.set(eye.x + Math.sin(turn) * Math.cos(lean) * far, eye.y + Math.sin(lean) * far, eye.z + Math.cos(turn) * Math.cos(lean) * far);
      camera.lookAt(eye);
      gl.render(scene, camera);
    },
    free() {
      for (const m of [solid, air, lines]) { m.geometry.dispose(); m.material.dispose(); }
      strip.dispose();
      word.dispose();
      gl.dispose();
      window.setTimeout(() => { if (!canvas.isConnected) gl.forceContextLoss(); }, 1000);
    },
  };
  api.theme(night);
  return api;
}
export type Written = NonNullable<ReturnType<typeof makeWritten>>;
