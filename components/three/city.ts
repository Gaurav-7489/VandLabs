import * as THREE from "three";

/** From meters on the map of Newark to the scene, as NewarkMap stands right now. The records of the opening fall onto it. */
export const CITY = new THREE.Matrix4();

/** How the city stands before the climb, for a window this wide and high. */
export function placeCity(m: THREE.Matrix4, width: number, height: number) {
  const wide = width / height > 1.25, s = (wide ? 1.12 : 0.78) / 1000;
  return m.compose(new THREE.Vector3(wide ? 1.7 : 0.1, wide ? 0.05 : 1, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.98, 0, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.32))), new THREE.Vector3(s, s, s));
}
