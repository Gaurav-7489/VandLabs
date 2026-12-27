import * as THREE from "three";

/** The red one: a ball in "Studio", the dot of the i in "Intelligence", and the question it asks. 1 wide in every form. */
export function makeDot(low: boolean) {
  const n = low ? 18 : 28, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), at = g.getAttribute("position"), v = new THREE.Vector3(), c = new THREE.Vector3(), R = 0.09;
  const ball = new Float32Array(at.count * 3), ballN = new Float32Array(at.count * 3), slabN = new Float32Array(at.count * 3);
  for (let i = 0; i < at.count; i++) {
    v.fromBufferAttribute(at, i);
    // a ball with its points evenly spread
    const { x, y, z } = v, X = x * 2, Y = y * 2, Z = z * 2, xx = X * X, yy = Y * Y, zz = Z * Z;
    c.set(X * Math.sqrt(1 - yy / 2 - zz / 2 + (yy * zz) / 3), Y * Math.sqrt(1 - zz / 2 - xx / 2 + (zz * xx) / 3), Z * Math.sqrt(1 - xx / 2 - yy / 2 + (xx * yy) / 3)).normalize();
    c.toArray(ballN, i * 3);
    c.multiplyScalar(0.5).toArray(ball, i * 3);
    // a block with rounded edges
    c.set(THREE.MathUtils.clamp(x, R - 0.5, 0.5 - R), THREE.MathUtils.clamp(y, R - 0.5, 0.5 - R), THREE.MathUtils.clamp(z, R - 0.5, 0.5 - R));
    v.sub(c);
    if (v.lengthSq() > 1e-9) v.normalize();
    v.toArray(slabN, i * 3);
    v.multiplyScalar(R).add(c);
    at.setXYZ(i, v.x, v.y, v.z);
  }
  g.setAttribute("normal", new THREE.BufferAttribute(slabN, 3));
  g.morphAttributes.position = [new THREE.BufferAttribute(ball, 3)];
  g.morphAttributes.normal = [new THREE.BufferAttribute(ballN, 3)];
  return g;
}
