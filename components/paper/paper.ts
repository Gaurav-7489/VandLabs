import * as THREE from "three";
import { FULL, H, W, creases, triangles, type Folds } from "./folds";

export { THREE };
export type Pose = { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; scale?: number };
/** What is printed: three layers that can appear one after the other. Red channel: lines, green: type, blue: the brand's red. */
export type Show = { lines: number; type: number; art: number; /** how strong the lines are */ pen?: number };
/** The height of the world that the camera sees at the depth of the sheet. */
export const TALL = 16;
const FOV = 30, FAR = TALL / 2 / Math.tan((FOV * Math.PI) / 360);

const INK = { night: { ink: "#0c0f16", line: "#3565e0", back: "#d8151d", paper: "#f4f5f8" }, day: { ink: "#0b1230", line: "#2b5fdc", back: "#d3121a", paper: "#ffffff" } };

/** A sheet of paper in space: printed on the front, red on the back, and it folds into a plane. Null without WebGL. */
export function makePaper(canvas: HTMLCanvasElement, night: boolean) {
  let gl: THREE.WebGLRenderer;
  try { gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" }); } catch { return null; }
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 4, 90);
  camera.position.z = FAR;

  /* the sheet */
  const faces = creases().map((f) => ({ ...f, tri: triangles(f.points), m: new THREE.Matrix4() }));
  const count = faces.reduce((s, f) => s + f.tri.length, 0);
  const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), uv = new Float32Array(count * 2);
  let n = 0;
  faces.forEach((f) => f.tri.forEach(([x, y]) => { uv[n * 2] = x / W + 0.5; uv[n * 2 + 1] = y / H + 0.5; n++; }));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));

  const blank = document.createElement("canvas");
  blank.width = blank.height = 4;
  const print = new THREE.CanvasTexture(blank);
  print.anisotropy = 8;
  const u = { uPrint: { value: print }, uShow: { value: new THREE.Vector3() }, uPen: { value: 0.55 }, uInk: { value: new THREE.Color() }, uLine: { value: new THREE.Color() }, uRed: { value: new THREE.Color() } };
  const front = new THREE.MeshLambertMaterial({ side: THREE.FrontSide, shadowSide: THREE.DoubleSide });
  front.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("void main() {", "varying vec2 vSheet;\nvoid main() {\n  vSheet = uv;");
    s.fragmentShader = s.fragmentShader
      .replace("void main() {", "varying vec2 vSheet;\nuniform sampler2D uPrint;\nuniform vec3 uShow, uInk, uLine, uRed;\nuniform float uPen;\nvoid main() {")
      .replace("#include <map_fragment>", `
        vec3 p = texture2D(uPrint, vSheet).rgb;
        float down = 1. - vSheet.y;
        float lines = p.r * smoothstep(0., .12, uShow.x * 1.14 - (vSheet.x + down) * .5);
        float type = p.g * smoothstep(0., .05, uShow.y * 1.25 - down - vSheet.x * .18);
        float art = p.b * smoothstep(0., .03, uShow.z * 1.05 - vSheet.y);
        diffuseColor.rgb = mix(diffuseColor.rgb, uLine, lines * uPen);
        diffuseColor.rgb = mix(diffuseColor.rgb, uRed, art);
        diffuseColor.rgb = mix(diffuseColor.rgb, uInk, type);`);
  };
  const back = new THREE.MeshLambertMaterial({ side: THREE.BackSide, shadowSide: THREE.DoubleSide });
  const sheet = new THREE.Group(), a = new THREE.Mesh(geo, front), b = new THREE.Mesh(geo, back);
  a.frustumCulled = b.frustumCulled = false;
  a.castShadow = a.receiveShadow = b.receiveShadow = true;
  sheet.add(a, b);
  scene.add(sheet);

  /* light from the upper left, and a page behind that takes the shadow */
  const key = new THREE.DirectionalLight("#ffffff", 2.3), sky = new THREE.HemisphereLight("#ffffff", "#c4cfee", 1.05);
  key.position.set(-9, 12, 20);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 7;
  key.shadow.bias = -0.0035;
  key.shadow.normalBias = 0.07;
  const cam = key.shadow.camera;
  cam.left = cam.bottom = -16;
  cam.right = cam.top = 16;
  cam.near = 4;
  cam.far = 60;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(120, 80), new THREE.ShadowMaterial({ color: "#0a1d63", opacity: 0.13 }));
  wall.position.z = -2.4;
  wall.receiveShadow = true;
  scene.add(key, sky, wall);

  /* the way it flew */
  const red = new THREE.MeshBasicMaterial({ color: INK.day.back });
  let trail: THREE.Mesh | null = null;
  const LONG = 520, ROUND = 6;

  const turn = new THREE.Matrix4(), axis = new THREE.Vector3(), v = new THREE.Vector3(), q = new THREE.Vector3();
  const api = {
    sheet, camera,
    theme(dark: boolean) {
      const c = dark ? INK.night : INK.day;
      front.color.set(c.paper);
      back.color.set(c.back);
      red.color.set(dark ? "#f4403c" : c.back);
      u.uInk.value.set(c.ink);
      u.uLine.value.set(c.line);
      u.uRed.value.set(c.back);
      wall.visible = !dark;
      key.intensity = dark ? 2.5 : 2.2;
      sky.intensity = dark ? 0.55 : 1.15;
    },
    size(w: number, h: number) {
      gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      gl.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    /** a drawing with the three layers in its three channels */
    print(art: HTMLCanvasElement) {
      print.image = art;
      print.needsUpdate = true;
    },
    show(s: Show) { u.uShow.value.set(s.lines, s.type, s.art); u.uPen.value = s.pen ?? 0.55; },
    /** wave: how much a flat sheet moves in the air, t: seconds */
    fold(f: Folds, wave = 0, t = 0) {
      let i = 0;
      for (const face of faces) {
        face.m.identity();
        for (const k of face.turns) {
          const angle = f[k.by] * FULL[k.by] * k.sign;
          if (!angle) continue;
          axis.set(k.d[0], k.d[1], 0);
          turn.makeTranslation(k.a[0], k.a[1], 0).multiply(new THREE.Matrix4().makeRotationAxis(axis, angle)).multiply(new THREE.Matrix4().makeTranslation(-k.a[0], -k.a[1], 0));
          face.m.premultiply(turn);
        }
        for (const [x, y] of face.tri) {
          const p = x * 0.42 + y * 0.3 + t * 1.1, r = y * 0.5 - x * 0.16 - t * 0.7;
          v.set(x, y, wave * (Math.sin(p) + 0.6 * Math.sin(r))).applyMatrix4(face.m);
          const dx = wave * (0.42 * Math.cos(p) - 0.096 * Math.cos(r)), dy = wave * (0.3 * Math.cos(p) + 0.3 * Math.cos(r));
          q.set(-dx, -dy, 1).transformDirection(face.m);
          pos[i] = v.x; pos[i + 1] = v.y; pos[i + 2] = v.z;
          nor[i] = q.x; nor[i + 1] = q.y; nor[i + 2] = q.z;
          i += 3;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.normal.needsUpdate = true;
    },
    pose({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, scale = 1 }: Pose) {
      sheet.position.set(x, y, z);
      sheet.rotation.set(rx, ry, rz);
      sheet.scale.setScalar(scale);
    },
    /** The line behind the plane, along a curve. */
    way(curve: THREE.Curve<THREE.Vector3> | null, thick = 0.035) {
      if (trail) { scene.remove(trail); trail.geometry.dispose(); trail = null; }
      if (!curve) return;
      trail = new THREE.Mesh(new THREE.TubeGeometry(curve, LONG, thick, ROUND), red);
      trail.frustumCulled = false;
      scene.add(trail);
      api.trail(0, 0);
    },
    trail(from: number, to: number) {
      if (!trail) return;
      const s = Math.floor(LONG * from), e = Math.max(s, Math.floor(LONG * to));
      trail.geometry.setDrawRange(s * ROUND * 6, (e - s) * ROUND * 6);
      trail.visible = e > s;
    },
    /** without the page behind that takes the shadow */
    alone() { scene.remove(wall); },
    draw() { gl.render(scene, camera); },
    free() { geo.dispose(); trail?.geometry.dispose(); print.dispose(); front.dispose(); back.dispose(); gl.dispose(); window.setTimeout(() => { if (!canvas.isConnected) gl.forceContextLoss(); }, 1000); },
  };
  api.theme(night);
  return api;
}
export type Paper = NonNullable<ReturnType<typeof makePaper>>;

const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), bend = new THREE.Vector3(), M = new THREE.Matrix4();
/** Turns the plane: its nose along `ahead`, its back toward `up`, leaning into the turn by `lean`. */
export function aim(paper: Paper, ahead: THREE.Vector3, up: THREE.Vector3, lean?: THREE.Vector3) {
  Y.copy(ahead).normalize();
  Z.copy(up);
  if (lean) Z.add(lean);
  Z.addScaledVector(Y, -Z.dot(Y)).normalize();
  X.crossVectors(Y, Z);
  paper.sheet.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z));
}
/** Puts a folded plane on a curve. `up` is where its back points when it flies straight. */
export function fly(paper: Paper, curve: THREE.Curve<THREE.Vector3>, t: number, up: THREE.Vector3, scale: number, lean = 2.2) {
  const k = Math.min(0.9995, Math.max(0.0005, t)), d = 0.012;
  curve.getPointAt(k, paper.sheet.position);
  bend.copy(curve.getTangentAt(Math.min(1, k + d), X)).sub(curve.getTangentAt(Math.max(0, k - d), Z)).multiplyScalar(lean);
  aim(paper, curve.getTangentAt(k, new THREE.Vector3()), up, bend);
  paper.sheet.scale.setScalar(scale);
}
