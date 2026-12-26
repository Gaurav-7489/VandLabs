import * as THREE from "three";
import { MARK_POLYS, rng } from "@/lib/mark";

export { THREE };
type P = [number, number];
/** How far away the one place is from which everything lines up. */
export const STAND = 17;
const EYE = new THREE.Vector3(0, 0, STAND), CX = 631, CY = 548, UNIT = 100, FLOOR = -4.4, THICK = 0.042;

const area = (p: P[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - a[1] * b[0]; }, 0) / 2;
/** keeps the part of a shape on one side of a line */
function cut(poly: P[], at: P, n: P): P[] {
  const out: P[] = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], s = (p[0] - at[0]) * n[0] + (p[1] - at[1]) * n[1], t = (q[0] - at[0]) * n[0] + (q[1] - at[1]) * n[1];
    if (s <= 0) out.push(p);
    if (s * t < 0) { const k = s / (s - t); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); }
  });
  return out;
}

/** The mark, broken into pieces like a plate. */
function broken(): P[][] {
  const shapes = MARK_POLYS.map((s) => s.map(([x, y]): P => [(x - CX) / UNIT, -(y - CY) / UNIT])), r = rng(21), seeds: P[] = [];
  while (seeds.length < 92) { const s: P = [-3.3 + r() * 6.6, -2.4 + r() * 4.7]; if (seeds.every((q) => Math.hypot(q[0] - s[0], q[1] - s[1]) > 0.46)) seeds.push(s); if (r() < 0.002) break; }
  return shapes.flatMap((shape) => seeds.flatMap((s) => {
    let part = shape;
    for (const q of seeds) if (q !== s && part.length) part = cut(part, [(s[0] + q[0]) / 2, (s[1] + q[1]) / 2], [q[0] - s[0], q[1] - s[1]]);
    return part.length > 2 && Math.abs(area(part)) > 0.012 ? [area(part) < 0 ? [...part].reverse() : part] : [];
  }));
}

const LOOK = {
  night: { front: "#e8262b", side: "#e6ecff", back: "#3b57ad", thread: "#8ea3dc", key: 2.7, sky: 0.7, ground: "#101a3c", shade: 0.55, red: "#f4403c", pool: 1 },
  day: { front: "#d3121a", side: "#ffffff", back: "#5d86ee", thread: "#5470c4", key: 2.2, sky: 1.55, ground: "#c3d2fb", shade: 0.2, red: "#d3121a", pool: 0 },
};

/**
 * Pieces that hang in a room, each moved along the line of sight of one place. From there they line up into
 * our mark; from anywhere else they are loose parts. Null without WebGL.
 */
export function makePieces(canvas: HTMLCanvasElement) {
  let gl: THREE.WebGLRenderer;
  try { gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(31, 1, 0.5, 140), r = rng(5);

  const front = new THREE.MeshLambertMaterial(), side = new THREE.MeshLambertMaterial({ flatShading: true }), back = new THREE.MeshLambertMaterial();
  const parts = broken().map((shape, i) => {
    const c: P = [shape.reduce((s, p) => s + p[0], 0) / shape.length, shape.reduce((s, p) => s + p[1], 0) / shape.length];
    const near = shape.map((p) => new THREE.Vector3(p[0] - c[0], p[1] - c[1], 0));
    // it gets thicker away from the eye, so that from there its sides can't be seen
    const deep = shape.map((p, k) => near[k].clone().add(new THREE.Vector3(p[0], p[1], 0).sub(EYE).multiplyScalar(THICK)));
    const face = THREE.ShapeUtils.triangulateShape(near.map((p) => new THREE.Vector2(p.x, p.y)), []), pos: number[] = [], g = new THREE.BufferGeometry();
    const put = (...v: THREE.Vector3[]) => v.forEach((q) => pos.push(q.x, q.y, q.z));
    face.forEach(([a, b, d]) => put(near[a], near[b], near[d]));
    const f = pos.length / 3;
    near.forEach((a, k) => { const n = (k + 1) % near.length; put(a, deep[k], near[n], near[n], deep[k], deep[n]); });
    const s = pos.length / 3 - f;
    face.forEach(([a, b, d]) => put(deep[a], deep[d], deep[b]));
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.addGroup(0, f, 0);
    g.addGroup(f, s, 1);
    g.addGroup(f + s, f, 2);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, [front, side, back]);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    const layer = ((i * 0.618 + r() * 0.12) % 1) * 2 - 1;
    return { mesh, c: new THREE.Vector3(c[0], c[1], 0), off: layer * 0.36, top: near.reduce((b, p) => (p.y > b.y ? p : b)), a: r() * 7, b: 0.5 + r() * 0.6 };
  });

  /* each hangs on a thread */
  const threads = new THREE.BufferGeometry(), line = new Float32Array(parts.length * 6);
  threads.setAttribute("position", new THREE.BufferAttribute(line, 3).setUsage(THREE.DynamicDrawUsage));
  const threadMat = new THREE.LineBasicMaterial({ transparent: true }), hung = new THREE.LineSegments(threads, threadMat);
  hung.frustumCulled = false;
  scene.add(hung);

  /* the place to stand, and what is seen from it */
  const red = new THREE.MeshBasicMaterial({ transparent: true }), spot = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.78, 48), red), dot = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), red), eye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), red), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, -FLOOR, 6), red);
  [ring, dot].forEach((m) => { m.rotation.x = -Math.PI / 2; m.position.set(0, FLOOR + 0.02, STAND); });
  eye.position.copy(EYE);
  pole.position.set(0, FLOOR / 2, STAND);
  spot.add(ring, dot, eye, pole);
  const sight = MARK_POLYS.flat().map(([x, y]) => {
    const to = new THREE.Vector3((x - CX) / UNIT, -(y - CY) / UNIT, 0).sub(EYE).multiplyScalar(1.45), g = new THREE.CylinderGeometry(0.02, 0.02, 1, 5);
    g.translate(0, 0.5, 0);
    const m = new THREE.Mesh(g, red);
    m.position.copy(EYE);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().normalize());
    spot.add(m);
    return { m, long: to.length() };
  });
  scene.add(spot);

  /* the room */
  const shade = new THREE.ShadowMaterial(), floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), shade);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR;
  floor.receiveShadow = true;
  const poolMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: { value: new THREE.Color() }, uA: { value: 1 } }, vertexShader: "varying vec2 vUv; void main() { vUv = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "uniform vec3 uC; uniform float uA; varying vec2 vUv; void main() { float a = smoothstep(.5, 0., length(vUv)); gl_FragColor = vec4(uC, a * a * uA);\n#include <colorspace_fragment>\n}" });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), poolMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.y = FLOOR - 0.02;
  scene.add(pool, floor);
  const key = new THREE.DirectionalLight("#ffffff", 2), sky = new THREE.HemisphereLight("#ffffff", "#9fb2ea", 1);
  key.position.set(-7, 16, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 4;
  key.shadow.bias = -0.0015;
  key.shadow.normalBias = 0.04;
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 50 });
  scene.add(key, sky);

  let w = 1, h = 1, tall = 9.4, pull = { x: 0, y: 0 };
  const at = new THREE.Vector3(), top = new THREE.Vector3();
  return {
    theme(dark: boolean) {
      const c = dark ? LOOK.night : LOOK.day;
      front.color.set(c.front); side.color.set(c.side); back.color.set(c.back);
      front.emissive.set(c.front).multiplyScalar(dark ? 0.35 : 0.22);
      threadMat.color.set(c.thread);
      key.intensity = c.key; sky.intensity = c.sky;
      poolMat.uniforms.uC.value.set(c.ground); poolMat.uniforms.uA.value = dark ? 1 : 0.7;
      shade.color.set(dark ? "#000000" : "#12236e"); shade.opacity = c.shade;
      red.color.set(c.red);
    },
    /** frame: how many units fit the height at the place to stand. */
    size(width: number, height: number, frame: number) {
      w = width; h = height; tall = frame;
      gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      gl.setSize(w, h, false);
    },
    /** Where on the screen the middle of the room is, -1 to 1. */
    shift(x: number, y: number) { pull = { x, y }; },
    /**
     * apart: 1 hangs in depth, 0 is one solid mark. sway: how much each piece turns on its thread.
     * thread, view: how much of the threads, and of the lines of sight, can be seen.
     */
    set({ apart, sway, thread, view, t }: { apart: number; sway: number; thread: number; view: number; t: number }) {
      parts.forEach((p, i) => {
        const s = 1 + p.off * apart;
        p.mesh.position.copy(p.c).sub(EYE).multiplyScalar(s).add(EYE);
        p.mesh.scale.setScalar(s);
        p.mesh.rotation.set(Math.sin(t * p.b * 0.8 + p.a) * 0.05 * sway, Math.sin(t * p.b * 0.6 + p.a * 2) * 0.34 * sway, Math.sin(t * p.b + p.a * 3) * 0.03 * sway);
        top.copy(p.top).applyEuler(p.mesh.rotation).multiplyScalar(s).add(p.mesh.position);
        line.set([top.x, top.y, top.z, top.x, 15, top.z], i * 6);
      });
      threads.attributes.position.needsUpdate = true;
      threadMat.opacity = thread * 0.5;
      hung.visible = thread > 0.01;
      spot.visible = view > 0.01;
      red.opacity = Math.min(1, view * 1.4);
      sight.forEach(({ m, long }) => m.scale.set(1, Math.max(0.001, long * view), 1));
    },
    /** az: around the room, 0 is the place to stand. up: height as an angle. far: distance. z: what is looked at, toward the place to stand. */
    walk(az: number, up: number, far: number, z: number, y: number, view: number) {
      camera.fov = (2 * Math.atan(tall / 2 / STAND) * 180) / Math.PI;
      camera.aspect = w / h;
      camera.position.set(Math.sin(az) * Math.cos(up) * far, y + Math.sin(up) * far, z + Math.cos(az) * Math.cos(up) * far);
      camera.lookAt(at.set(0, y, z));
      camera.updateProjectionMatrix();
      camera.projectionMatrix.elements[8] = -pull.x;
      camera.projectionMatrix.elements[9] = -pull.y;
      eye.visible = pole.visible = view < 0.85; // the reader has arrived there
    },
    draw() { gl.render(scene, camera); },
    free() {
      scene.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: THREE.Material) => m.dispose()); } });
      gl.dispose();
      window.setTimeout(() => { if (!canvas.isConnected) gl.forceContextLoss(); }, 1000);
    },
  };
}
export type Pieces = NonNullable<ReturnType<typeof makePieces>>;
