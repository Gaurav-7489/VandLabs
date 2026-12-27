import * as THREE from "three";
import { CITY, placeCity } from "@/components/three/city";
import { MAP_DATA } from "@/lib/map";
import { clamp, mix, span } from "@/lib/scene";
import { buildMind } from "./mind";
import { START, type Story } from "./story";
import { BALL, EM, buildStudio, type Pictures } from "./studio";

/**
 * The two front faces of the site in one shot. "Studio" stands on the liquid as six things the studio makes; a red
 * ball wakes them up one by one. It leads the way through the o, and there thousands of loose records become
 * "Intelligence", with the ball as the dot of its i. That dot is the question a person answers; then everything
 * falls and becomes Newark. What happens when is in story.ts.
 */

const { damp } = THREE.MathUtils;
const HALF = Math.tan(Math.PI / 9);
/** where the camera of the city stands: the last picture here is the first one there */
const BACK = 7.6;
/** and how far behind the ring that is */
const BEYOND = 9;

export type Touch = { x: number; y: number; over: boolean; name: number };

export type Look = {
  story: Story;
  dt: number;
  width: number;
  height: number;
  pointer: { x: number; y: number };
  /** where the visitor points, and which name they are on (-1: none) */
  touch: Touch | null;
  /** where the page has written the question, and where the picture is */
  card: DOMRect | null;
  frame: DOMRect | null;
};

const smoother = (v: number) => { const x = clamp(v); return x * x * x * (x * (x * 6 - 15) + 10); };

/** Where the buildings of the city are: x and y in meters, and height. */
async function buildings() {
  const data = (await (await fetch(MAP_DATA)).json()) as { buildings: number[][] };
  const out = new Float32Array(data.buildings.length * 3);
  data.buildings.forEach((b, i) => out.set([b[1] * 2, b[2] * 2, b[0] * 3.2], i * 3));
  return out;
}

const waveVert = /* glsl */ `varying vec2 vAt; void main() { vAt = position.xy * 2.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const waveFrag = /* glsl */ `
uniform float uAge;
varying vec2 vAt;
void main() {
  float r = length(vAt), w = (r - uAge) / (0.02 + 0.05 * uAge);
  float a = exp(-w * w) * (1.0 - smoothstep(0.55, 1.0, uAge)) + 0.35 * smoothstep(uAge, 0.0, r) * (1.0 - smoothstep(0.0, 0.5, uAge));
  gl_FragColor = vec4(0.96, 0.15, 0.13, a * step(0.001, uAge));
}`;

export function buildOpening(gl: THREE.WebGLRenderer, pictures: Pictures, { low, tall }: { low: boolean; tall: boolean }) {
  const studio = buildStudio(gl, pictures, { low, tall }), mind = buildMind({ low, tall }), root = new THREE.Group();
  mind.root.position.copy(studio.way).setZ(studio.way.z - BEYOND - BACK);
  const wave = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ vertexShader: waveVert, fragmentShader: waveFrag, uniforms: { uAge: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
  wave.matrixAutoUpdate = false;
  wave.layers.set(1);
  wave.frustumCulled = false;
  mind.root.add(wave);
  root.add(studio.root, studio.lamp, studio.lamp.target, mind.root, studio.dot);
  const n = { time: 0, frames: 0, hand: -1, px: 0, py: 0, cx: 0, feel: 0, lx: 0, ly: 0 };
  const v = {
    base: new THREE.Vector3(), look: new THREE.Vector3(), way: new THREE.Vector3(), at: new THREE.Vector3(), up: new THREE.Vector3(), flat: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(),
    ahead: new THREE.Vector3(0, 0, -1), ray: new THREE.Raycaster(), hand: new THREE.Vector2(), spin: new THREE.Quaternion(), turn: new THREE.Quaternion(), wave: new THREE.Matrix4(),
    path: new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]),
  };
  let live = true;
  buildings().then((b) => { if (live) mind.settle(b); }).catch(() => {});

  const frame = (cam: THREE.PerspectiveCamera, look: Look) => {
    const { story: s, pointer, touch: t, width, height } = look, dt = Math.min(look.dt, 0.1), aspect = width / height, C = studio.way;
    // the first picture is drawn behind the wordmark with everything in it, so that nothing has to be prepared later
    const first = n.frames++ < 2, here = first ? 9 : s.here, out = first ? 0 : s.out;
    n.time += dt;
    n.px = damp(n.px, pointer.x, 2.4, dt);
    n.py = damp(n.py, pointer.y, 2.4, dt);
    n.cx = damp(n.cx, pointer.x * 0.25, 2, dt);

    /* the camera: before the word, then straight through the ring */
    const far = Math.max(tall ? 9 : 8, (tall ? 5.15 : 9.75) / (2 * HALF * aspect)), comes = 1 - smoother(here / 2.6);
    const d = far * (1 - 0.07 * clamp((s.p - START.studio) / (START.through - START.studio))) + comes * 1.4;
    v.base.set(n.px * 0.6, (tall ? 3 : 1.75) + n.py * 0.3 + comes * 1.5, d);
    v.look.set(n.px * -0.12, tall ? 0.95 : 0.42, 0).sub(v.base).normalize();
    const z = mix(d, C.z - BEYOND, smoother(out)), left = clamp((z - C.z - 1.15) / (d - C.z - 1.15)), off = left * left * (3 - 2 * left), there = span(out, 0.72, 1);
    cam.position.set(mix(C.x, v.base.x, off) + n.cx * there, mix(C.y, v.base.y, off), z);
    v.way.copy(v.ahead).lerp(v.look, off).normalize();
    v.at.copy(cam.position).add(v.way);
    if (there > 0) v.at.lerp(v.a.set(C.x, C.y, C.z - BEYOND - BACK), there);
    cam.lookAt(v.at);
    cam.updateMatrixWorld();

    /* Studio */
    const stage = first || (z > C.z - 1.2 && s.p > START.studio - 0.03);
    studio.root.visible = stage;
    if (gl.shadowMap.enabled) gl.shadowMap.autoUpdate = stage;
    let hand = -1;
    if (stage) {
      if (t && s.at === "studio") {
        if (t.name >= 0) hand = t.name;
        else if (t.over) { v.ray.setFromCamera(v.hand.set(t.x, t.y), cam); hand = studio.pick(v.ray.ray); }
      }
      studio.update({ time: n.time, dt, here, out, hand });
      if (z < C.z + 0.6) studio.open();
    }
    n.hand = hand;

    /* Intelligence */
    const high = 2 * HALF * BACK, x = pointer.x, y = pointer.y, moved = Math.hypot(x - n.lx, y - n.ly) > 0.0006;
    n.lx = x;
    n.ly = y;
    n.feel = damp(n.feel, moved && s.form > 0.95 && s.fall <= 0 ? 1 : 0, moved ? 8 : 1, dt);
    mind.city.copy(CITY);
    mind.update({ time: n.time, form: s.form, lit: s.lit, nod: s.nod, fall: s.fall, dim: s.card * 0.72, show: first ? 1 : span(here, 1.2, 2.8), hand: { x: (x * high * aspect) / 2, y: (y * high) / 2, force: n.feel } }, 1 - span(s.fall, 0.12, 0.6));

    /* the red one */
    const dot = studio.dot, [w, h] = mind.dotSize(), size = 2 * BALL * EM, home = mind.dot(v.b).add(mind.root.position);
    let wide = size, tallness = size, deep = size, round = 1;
    v.spin.identity();
    const give = studio.ball(v.a);
    dot.visible = first || (here > 1.4 && s.fall < 0.62);
    if (out <= 0) {
      dot.position.copy(v.a);
      wide = deep = size * (1 + give * 0.5);
      tallness = size * (1 - give);
    } else {
      // over the last letters, through the ring ahead of the visitor, and to its place in the next word
      const p = v.path.points;
      p[0].copy(v.a);
      p[1].set(C.x - 0.5, C.y + 1.15, C.z + 1.7);
      p[2].copy(C).setZ(C.z - 0.4);
      p[3].set(C.x + 0.4, C.y + 0.5, C.z - BEYOND - 1.5);
      p[4].copy(home);
      v.path.getPoint(smoother(out * 1.12), dot.position);
      dot.position.y += Math.sin(n.time * 1.7) * 0.06 * span(out, 0.9, 1) * (1 - span(s.form, 0.5, 0.95));
      round = 1 - span(s.form, 0.72, 1);
      const k = span(s.form, 0.6, 1);
      wide = mix(size * 0.86, w, k);
      tallness = mix(size * 0.86, h, k);
      deep = mix(size * 0.86, 0.07, k);
      v.spin.setFromEuler(new THREE.Euler(0, Math.PI * 2 * span(s.form, 0.7, 1), 0));
    }
    if (s.card > 0.001 && look.card && look.frame) {
      // out of the word, to where the page has written the question
      const r = look.card, box = look.frame, far_ = 5.4, unit = (2 * HALF * far_) / box.height, k = s.card;
      v.c.set((r.left + r.width / 2 - box.left - box.width / 2) * unit, -(r.top + r.height / 2 - box.top - box.height / 2) * unit, -far_).applyMatrix4(cam.matrixWorld);
      dot.position.lerp(v.c, k);
      dot.position.y += Math.sin(k * Math.PI) * 0.35;
      wide = mix(wide, r.width * unit, k);
      tallness = mix(tallness, r.height * unit, k);
      deep = mix(deep, 0.09, k);
      v.spin.slerp(cam.quaternion, k);
      if (s.nod < 0) v.spin.multiply(v.turn.setFromAxisAngle(v.up.set(0, 1, 0), Math.PI * 2 * smoother(k)));
    }
    let hit = 0;
    if (s.fall > 0) {
      // it falls first, into the middle of the city; from there the rest follows
      const k = clamp(s.fall / 0.4), q = k * k * (1.5 - 0.5 * k), o = 1 - q;
      v.c.set(0, 0, 40).applyMatrix4(CITY).add(mind.root.position);
      v.up.setFromMatrixColumn(CITY, 2).normalize();
      v.a.copy(home).add(v.flat.set(0.5, 1.1, 1));
      v.flat.copy(v.c).addScaledVector(v.up, 1.6);
      dot.position.set(0, 0, 0).addScaledVector(home, o * o * o).addScaledVector(v.a, 3 * o * o * q).addScaledVector(v.flat, 3 * o * q * q).addScaledVector(v.c, q * q * q);
      const small = mix(1, 0.42, q);
      round = Math.max(round, span(q, 0.05, 0.4));
      wide = mix(wide, size, span(q, 0.05, 0.4)) * small;
      tallness = mix(tallness, size, span(q, 0.05, 0.4)) * small;
      deep = mix(deep, size, span(q, 0.05, 0.4)) * small;
      hit = clamp((s.fall - 0.4) / 0.6);
      const gone = 1 - span(s.fall, 0.4, 0.55);
      wide *= gone;
      tallness *= gone;
      deep *= gone;
    }
    dot.morphTargetInfluences![0] = round;
    dot.quaternion.copy(v.spin);
    dot.scale.set(Math.max(wide, 1e-4), Math.max(tallness, 1e-4), Math.max(deep, 1e-4));
    // the ring it leaves runs out to the limits of the city
    wave.visible = first || (hit > 0 && hit < 1);
    wave.material.uniforms.uAge.value = first ? 0 : 1 - Math.pow(1 - hit, 1.7);
    wave.matrix.copy(CITY).multiply(v.wave.makeScale(8200, 8200, 1));
  };

  return {
    root, frame,
    /** the letter that is awake, and the one under the hand (-1: none) */
    turn: () => studio.turn(),
    hand: () => n.hand,
    /** everything has been drawn once */
    ready: () => n.frames > 2,
    fit(width: number, height: number) {
      mind.fit((2 * HALF * BACK * width) / height, 2 * HALF * BACK);
      // until the city itself has said how it stands
      if (CITY.elements[0] === 1) placeCity(CITY, width, height);
    },
    dispose() { live = false; studio.dispose(); mind.dispose(); wave.geometry.dispose(); wave.material.dispose(); },
  };
}
