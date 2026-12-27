import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** An outline from letters.ts as three's shapes, holes included. 1 = one em. */
export function outline(d: string, dx = 0, dy = 0) {
  const path = new THREE.ShapePath();
  const n = d.match(/[MLQZ]|-?\d+/g) ?? [];
  let i = 0;
  const x = () => Number(n[i++]) / 1000 + dx, y = () => Number(n[i++]) / 1000 + dy;
  while (i < n.length) {
    const c = n[i++];
    if (c === "M") path.moveTo(x(), y());
    else if (c === "L") path.lineTo(x(), y());
    else if (c === "Q") path.quadraticCurveTo(x(), y(), x(), y());
  }
  return path.toShapes();
}

type Cut = { depth: number; bevel: number; steps?: number; curve?: number };

/**
 * A shape as a solid with rounded edges that never grows past its outline, its middle at z = 0. Material 0 is
 * the flat front and back, material 1 the edges. Curves shade as curves; the flat faces stay perfectly flat.
 */
export function solid(shape: THREE.Shape | THREE.Shape[], { depth, bevel, steps = 4, curve = 14 }: Cut) {
  const raw = new THREE.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: steps, curveSegments: curve });
  raw.translate(0, 0, bevel - depth / 2);
  const g = toCreasedNormals(raw, 0.62);
  const flat = g.groups.filter((p) => p.materialIndex === 0), at = g.getAttribute("position"), n = g.getAttribute("normal");
  for (const p of flat) for (let i = p.start; i < p.start + p.count; i++) n.setXYZ(i, 0, 0, Math.sign(at.getZ(i)));
  return g;
}

export function rounded(w: number, h: number, r: number, cx = 0, cy = 0) {
  const s = new THREE.Shape(), x = cx - w / 2, y = cy - h / 2;
  s.moveTo(x + r, y).lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}

/** Lays a picture over a box of a shape: x, y, width and height in the shape's own units. */
export function lay(map: THREE.Texture, x: number, y: number, w: number, h: number) {
  map.repeat.set(1 / w, 1 / h);
  map.offset.set(-x / w, -y / h);
}

export function drawn(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
