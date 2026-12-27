/**
 * The ball run itself: the things on the course and how they move. What the reader scrolls is a place on the
 * way, 0 to 4, one for each stage; what falls or snaps into place does so in its own time once its place is
 * reached, and goes back when it is left. So nothing ever hangs in the air when the page stands still.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mix, span } from "@/lib/scene";
import { rng } from "@/lib/mark";
import { BALL, FLOOR, PEGS, PLAN, RED, drops, falling, field, groove, helix, lane, lie, outline, plan, rest, tower, view } from "./course";

const NIGHT = { block: "#d5dae4", far: "#b9c2d3", post: "#6c7894", mist: "#0a0c12", peg: "#8a96b0", plate: "#060910", wall: "#28324c", balls: ["#eef1f7", "#aab3c6", "#5f6b84", "#3f74f5"], line: "#6f9bff", thin: "#35508f", env: 0.55, sun: 2.6, sky: "#9db7ff", ground: "#0a0d16", fill: 0.5, shade: 0.55 };
const DAY = { block: "#e6edff", far: "#d6e1ff", post: "#6d92f2", mist: "#e6eeff", peg: "#5b7fd6", plate: "#e3ebff", wall: "#c5d5fb", balls: ["#0c1230", "#1a55f5", "#8fb0ff", "#ffffff"], line: "#1a55f5", thin: "#9db8f7", env: 0.5, sun: 2.9, sky: "#ffffff", ground: "#8fb0ff", fill: 0.75, shade: 0.24 };
const SIGNAL = "#f63131";

const smooth = (a: number, b: number, v: number) => { const t = span(v, a, b); return t * t * (3 - 2 * t); };
/** Arrives a little too far and settles. */
const settle = (t: number) => { const x = t - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };

/** A line beside the way of the ball, measured as the ball is. */
class Way extends THREE.Curve<THREE.Vector3> {
  private at = new THREE.Vector3();
  private turn = new THREE.Quaternion();
  constructor(private f: typeof helix, private dx: number, private dy: number) { super(); }
  getPoint(u: number, out = new THREE.Vector3()) {
    lie(this.f, u, this.at, this.turn, 0);
    return out.set(this.dx, this.dy, 0).applyQuaternion(this.turn).add(this.at);
  }
  getPointAt(u: number, out?: THREE.Vector3) { return this.getPoint(u, out); }
}

export function buildRun(gl: THREE.WebGLRenderer, low: boolean, light: boolean) {
  const pal = light ? DAY : NIGHT, group = new THREE.Group(), waste: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => { waste.push(x); return x; };
  const matter = (color: string, roughness = 0.42, metalness = 0, more: THREE.MeshStandardMaterialParameters = {}) => keep(new THREE.MeshStandardMaterial({ color, roughness, metalness, ...more }));

  /* light */
  const sun = new THREE.DirectionalLight(light ? "#f5f8ff" : "#e8eeff", pal.sun);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(low ? 1024 : 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -9, near: 1, far: 40 });
  group.add(sun, sun.target, new THREE.HemisphereLight(pal.sky, pal.ground, pal.fill));

  const many = (geometry: THREE.BufferGeometry, material: THREE.Material, count: number, cast = true, take = true) => {
    const m = keep(new THREE.InstancedMesh(keep(geometry), material, count));
    m.frustumCulled = false;
    m.castShadow = cast;
    m.receiveShadow = take;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    group.add(m);
    return m;
  };
  const one = new THREE.Matrix4(), at = new THREE.Vector3(), to = new THREE.Vector3(), turn = new THREE.Quaternion(), spin = new THREE.Quaternion(), size = new THREE.Vector3(1, 1, 1), axis = new THREE.Vector3(), none = new THREE.Quaternion();
  const put = (m: THREE.InstancedMesh, i: number, p: THREE.Vector3, q = none, s = 1) => m.setMatrixAt(i, one.compose(p, q, size.setScalar(s)));

  /* the peg board */
  const board = new THREE.Group();
  group.add(board);
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, tilt = 0) => {
    const b = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, d)), m);
    b.position.set(x, y, z);
    b.rotation.z = tilt;
    b.castShadow = b.receiveShadow = true;
    board.add(b);
    return b;
  };
  const plate = matter(pal.plate, 0.6), wall = matter(pal.wall, 0.45);
  box(7.3, 9.9, 0.08, 0, 4.7, -0.3, plate);
  box(0.12, 9.9, 0.62, -3.65, 4.7, -0.02, wall);
  box(0.12, 9.9, 0.62, 3.65, 4.7, -0.02, wall);
  // the floor has a door under the middle bin
  box(3.35, 0.1, 0.62, -1.98, -0.05, -0.02, wall);
  box(3.35, 0.1, 0.62, 1.98, -0.05, -0.02, wall);
  const doors = [-1, 1].map((s) => {
    const hinge = new THREE.Group(), leaf = new THREE.Mesh(keep(new THREE.BoxGeometry(0.31, 0.08, 0.6)), wall);
    hinge.position.set(s * 0.31, -0.05, -0.02);
    leaf.position.x = -s * 0.155;
    hinge.add(leaf);
    board.add(hinge);
    return hinge;
  });
  for (let i = 0; i <= 11; i++) box(0.035, 3.1, 0.5, (i - 5.5) * 0.62, 1.55, -0.02, wall);
  box(2.9, 0.09, 0.6, -1.72, 9.92, -0.02, wall, -0.34);
  box(2.9, 0.09, 0.6, 1.72, 9.92, -0.02, wall, 0.34);
  const pegs = many(new THREE.CylinderGeometry(0.052, 0.052, 0.46, low ? 8 : 14).rotateX(Math.PI / 2), matter(pal.peg, 0.3, light ? 0.2 : 0.75), PEGS.length);
  PEGS.forEach(([x, y], i) => put(pegs, i, at.set(x, y, -0.03)));

  const list = drops(low ? 74 : 112), state = list.map(() => 0);
  const balls = many(new THREE.SphereGeometry(BALL, low ? 14 : 24, low ? 10 : 16), matter("#ffffff", 0.28), list.length);
  const pick = rng(3), tint = new THREE.Color();
  list.forEach((_, i) => balls.setColorAt(i, tint.set(pal.balls[Math.floor(pick() * pal.balls.length)])));

  const redBall = new THREE.Mesh(keep(new THREE.SphereGeometry(RED, 40, 28)), keep(new THREE.MeshPhysicalMaterial({ color: SIGNAL, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.12, emissive: SIGNAL, emissiveIntensity: light ? 0.12 : 0.22 })));
  redBall.castShadow = true;
  group.add(redBall);

  /* lines: the pattern, the plan, and the plan of what is built after it */
  const tube = (curve: THREE.Curve<THREE.Vector3>, steps: number, r: number, m: THREE.Material) => {
    const g = keep(new THREE.TubeGeometry(curve, steps, r, 6)), t = new THREE.Mesh(g, m), all = g.index!.count;
    t.frustumCulled = false;
    group.add(t);
    // drawn from its beginning up to a share of its length, or only a part of it
    return (b: number, a = 0) => { const s = Math.floor(all * Math.min(1, a) / 36) * 36; g.setDrawRange(s, Math.max(0, Math.floor((all * Math.min(1, b)) / 36) * 36 - s)); t.visible = b > a; };
  };
  const way = (f: typeof helix, dx: number, dy: number) => new Way(f, dx, dy);
  const ink = keep(new THREE.MeshBasicMaterial({ color: pal.line })), pale = keep(new THREE.MeshBasicMaterial({ color: pal.thin }));
  const bell = tube(outline(list.length), 160, 0.035, keep(new THREE.MeshBasicMaterial({ color: SIGNAL })));
  const railA = tube(way(plan, -0.14, -0.16), low ? 260 : 420, 0.02, ink), railB = tube(way(plan, 0.14, -0.16), low ? 260 : 420, 0.02, ink);
  const next = tube(way(helix, 0, -0.1), low ? 260 : 420, 0.012, pale);
  const ties = many(new THREE.BoxGeometry(0.4, 0.018, 0.035), ink, 72, false, false);
  // construction lines: the circles the spiral is drawn from, their axes, and a tick for every angle
  const strokes: number[] = [];
  const stroke = (x0: number, z0: number, x1: number, z1: number) => strokes.push(x0, 0, z0, x1, 0, z1);
  [0.8, 1.6, 2.4, 3.2, 4].forEach((r) => { for (let i = 0; i < 96; i++) { const a = (i / 96) * Math.PI * 2, b = ((i + (r === 4 ? 0.5 : 1)) / 96) * Math.PI * 2; stroke(Math.cos(a) * r, Math.sin(a) * r, Math.cos(b) * r, Math.sin(b) * r); } });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; for (let k = 0; k < 12; k++) { const r0 = 0.35 + k * 0.36, r1 = r0 + (i % 2 ? 0.12 : 0.27); stroke(Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1); } }
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, r1 = i % 6 ? 4.1 : 4.26; stroke(Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a) * r1, Math.sin(a) * r1); }
  const drawn = keep(new THREE.BufferGeometry());
  drawn.setAttribute("position", new THREE.Float32BufferAttribute(strokes, 3));
  const paper = new THREE.LineSegments(drawn, keep(new THREE.LineBasicMaterial({ color: pal.line, transparent: true, opacity: light ? 0.5 : 0.55 })));
  paper.position.y = PLAN - 0.62;
  paper.frustumCulled = false;
  group.add(paper);

  /* the helix: pieces of track and the posts they stand on */
  const PIECES = low ? 58 : 84, piece = many(groove(low), matter(pal.block, 0.5), PIECES), set = new Array(PIECES).fill(0), scatter = rng(17);
  const off = Array.from({ length: PIECES }, () => ({ out: 1.6 + scatter() * 1.8, up: scatter() * 2.4 - 0.4, turn: new THREE.Vector3(scatter() - 0.5, scatter() - 0.5, scatter() - 0.5).normalize(), by: 1 + scatter() * 1.6 }));
  const POSTS = 14, posts = many(new THREE.CylinderGeometry(0.045, 0.045, 1, 10).translate(0, 0.5, 0), matter(pal.peg, 0.35, light ? 0.1 : 0.5), POSTS), stand = new Array(POSTS).fill(0);
  const LANE = 11, floor = many(piece.geometry, piece.material as THREE.Material, LANE), laid = new Array(LANE).fill(0);

  /* the field: the same again, many times */
  const places = field(low), other = many(tower(low, pal.post), matter(pal.far, 0.62, 0, { side: THREE.DoubleSide, vertexColors: true }), places.length, false, false), grown = places.map(() => 0);
  const EACH = low ? 2 : 3, runners = many(new THREE.SphereGeometry(RED * 1.35, 14, 10), matter("#ffffff", 0.3), places.length * EACH, false, false);
  for (let i = 0; i < places.length * EACH; i++) runners.setColorAt(i, tint.set(i % 4 === 3 ? SIGNAL : pal.balls[i % 4]));
  const shade = new THREE.Mesh(keep(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2)), keep(new THREE.ShadowMaterial({ opacity: pal.shade, color: light ? "#12297d" : "#000000" })));
  shade.position.y = FLOOR - 0.01;
  shade.receiveShadow = true;
  group.add(shade);

  let red = 0, first = true;
  const eye = new THREE.Vector3(), look = new THREE.Vector3();
  /** Steps a value toward 0 or 1 in its own time. */
  const go = (v: number, on: boolean, dt: number, seconds: number) => (first ? Number(on) : on ? Math.min(1, v + dt / seconds) : Math.max(0, v - (dt / seconds) * 1.8));

  function step(p: number, dt: number, time: number, camera: THREE.PerspectiveCamera, hand: { x: number; y: number }) {
    /* understand */
    const sorting = p < 1.6;
    board.visible = balls.visible = pegs.visible = p < 1.75 || p > 3.05;
    const gone = smooth(1.02, 1.12, p);
    if (sorting || first) {
      list.forEach((b, i) => {
        const was = state[i];
        state[i] = go(was, p > b.release, dt, 2.1);
        if (b.red) { red = state[i]; return put(balls, i, at.set(0, -90, 0)); }
        if (state[i] >= 1) { rest(b, at); if (b.bin === 5) at.y -= 0.17 * gone; }
        else {
          falling(b, state[i], at);
          // in the air they drift
          const loose = 1 - Math.min(1, state[i] / 0.3);
          at.x += Math.sin(time * 0.5 + i * 1.7) * 0.22 * loose;
          at.y += Math.cos(time * 0.43 + i * 2.3) * 0.26 * loose;
        }
        put(balls, i, at);
      });
      balls.instanceMatrix.needsUpdate = true;
    }
    bell(smooth(0.86, 1, p));
    const open = Math.sin(Math.min(1, smooth(1, 1.05, p)) * Math.PI * 0.5) * (1 - smooth(1.2, 1.3, p));
    doors.forEach((d, i) => { d.rotation.z = (i ? -1 : 1) * open * -1.45; });

    /* the red ball: with the others, down through the door, along the plan, round the helix, away on the floor */
    const onPlan = span(p, 1.12, 2), onHelix = span(p, 2, 3), onLane = span(p, 3, 3.3);
    if (p < 1.02) {
      const b = list[list.findIndex((x) => x.red)];
      if (red >= 1) rest(b, at); else falling(b, red, at);
    } else if (p < 1.12) {
      const t = span(p, 1.02, 1.12);
      plan(0, to);
      at.set(mix(0, to.x, t), mix(RED, to.y, t * t), 0);
    } else if (p < 2) plan(onPlan ** 1.15, at);
    else if (p < 3) helix(onHelix, at);
    else lane(1 - (1 - onLane) ** 2, at);
    redBall.position.copy(at);

    /* design: the line is always ahead of the ball */
    const sketch = smooth(0.98, 1.75, p), rail = Math.min(1, smooth(1.04, 1.9, p) * 1.02), leave = smooth(2.5, 2.9, p);
    drawn.setDrawRange(0, Math.floor((strokes.length / 6) * sketch) * 2);
    (paper.material as THREE.LineBasicMaterial).opacity = (light ? 0.5 : 0.55) * (1 - leave * 0.6);
    railA(rail);
    railB(rail);
    for (let i = 0; i < 72; i++) {
      const u = (i + 0.5) / 72;
      lie(plan, u, at, turn, 0);
      put(ties, i, at.setY(at.y - 0.17), turn, rail > u ? 1 : 0.0001);
    }
    ties.instanceMatrix.needsUpdate = true;
    next(smooth(1.5, 2.3, p), Math.max(0, onHelix - 0.02));

    /* build: every piece is there just before it is needed */
    const show = p > 1.7;
    piece.visible = posts.visible = floor.visible = show;
    if (show) {
      for (let i = 0; i < PIECES; i++) {
        const u = (i + 0.5) / PIECES, o = off[i];
        set[i] = go(set[i], p > 1.86 + u * 0.98, dt, 0.7);
        const e = settle(set[i]), r = 1 - e;
        lie(helix, u, at, turn);
        axis.set(at.x, 0, at.z).normalize();
        at.addScaledVector(axis, o.out * r);
        at.y += o.up * r;
        turn.multiply(spin.setFromAxisAngle(o.turn, o.by * r));
        const long = ((Math.PI * 2 * 2.75) / PIECES) * (3.2 - 0.9 * u) * (low ? 1.01 : 0.965), s = Math.min(1, set[i] * 3) || 0.0001;
        piece.setMatrixAt(i, one.compose(at, turn, size.set(s, s, long * s)));
      }
      piece.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < POSTS; i++) {
        const u = (i + 0.5) / POSTS;
        stand[i] = go(stand[i], p > 1.8 + u * 0.96, dt, 0.8);
        helix(u, at);
        const h = (at.y - 0.3 - FLOOR) * (1 - (1 - stand[i]) ** 3);
        posts.setMatrixAt(i, one.compose(at.setY(FLOOR), none, size.set(1, Math.max(0.0001, h), 1)));
      }
      posts.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < LANE; i++) {
        const u = (i + 0.5) / LANE;
        laid[i] = go(laid[i], p > 2.86 + u * 0.22, dt, 0.6);
        lane(u, at);
        const e = settle(laid[i]);
        at.x += (1 - e) * (i % 2 ? 1.6 : -1.6);
        floor.setMatrixAt(i, one.compose(at, none, size.set(e || 0.0001, e || 0.0001, (7 / LANE) * 0.965 * (e || 0.0001))));
      }
      floor.instanceMatrix.needsUpdate = true;
    }

    /* scale: from the middle outward, the same again */
    other.visible = runners.visible = p > 3.02;
    if (other.visible) {
      const far = places[places.length - 1].d;
      places.forEach((q, i) => {
        // those between the camera and the first wait until it has risen above them
        grown[i] = go(grown[i], p > 3.1 + (q.d / far) * 0.5 + (q.z > 4 ? 0.22 : 0), dt, 1.1);
        const e = settle(grown[i]), s = grown[i] > 0 ? 1 : 0;
        other.setMatrixAt(i, one.compose(at.set(q.x, FLOOR, q.z), none, size.set(s, Math.max(0.0001, e) * s, s)));
        for (let k = 0; k < EACH; k++) {
          const u = (time * 0.045 + k / EACH + i * 0.37) % 1;
          helix(u, at);
          at.y = FLOOR + (at.y - FLOOR) * e;
          put(runners, i * EACH + k, at.set(at.x + q.x, at.y, at.z + q.z), none, grown[i] > 0.9 ? 1 : 0.0001);
        }
      });
      other.instanceMatrix.needsUpdate = runners.instanceMatrix.needsUpdate = true;
    }

    /* the camera goes with it, and leans with the hand */
    view(p, eye, look);
    const away = Math.max(1, 0.98 / camera.aspect);
    camera.position.copy(eye).sub(look).multiplyScalar(away);
    camera.position.applyAxisAngle(axis.set(0, 1, 0), hand.x * 0.16 + Math.sin(time * 0.16) * 0.045);
    camera.position.y += hand.y * 1.1;
    camera.position.add(look);
    camera.lookAt(look);
    sun.position.copy(look).add(at.set(-5.5, 11, 8.5));
    sun.target.position.copy(look);
    first = false;
  }

  /** Gives the scene its light and its distance; returns the way out. */
  function enter(scene: THREE.Scene) {
    const pmrem = new THREE.PMREMGenerator(gl), room = new RoomEnvironment(), env = pmrem.fromScene(room, 0.03);
    pmrem.dispose();
    room.dispose();
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFShadowMap;
    scene.environment = env.texture;
    scene.environmentIntensity = pal.env;
    scene.fog = new THREE.Fog(pal.mist, 34, 82);
    return () => {
      scene.environment = scene.fog = null;
      env.dispose();
      waste.forEach((w) => w.dispose());
      sun.dispose();
    };
  }

  return { group, step, enter };
}
