import { COARSE, FINE } from "./earth-dots.ts";

/** A place on a ball of the size r, as x, y and z. */
export function onGlobe(lat: number, lon: number, r = 1): [number, number, number] {
  const phi = ((90 - lat) * Math.PI) / 180, theta = ((lon + 180) * Math.PI) / 180;
  return [-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)];
}

/**
 * The land as dots (written by scripts/globe/dots.py): x, y and z of each on a ball of the size 1, and how bright it
 * is at night, 0 to 1 (0 is the edge of the sea). The points stand in rows, equally far apart, from the south to the north and from 180° west to
 * the east; each has one character, 0 for water, 1 for a coast, 2 to f for land.
 */
export function land(low = false) {
  const { rows, dots } = low ? COARSE : FINE, out: number[] = [];
  let n = 0;
  for (let i = 0; i < rows; i++) {
    const lat = -90 + ((i + 0.5) * 180) / rows, count = Math.max(1, Math.round(2 * rows * Math.cos((lat * Math.PI) / 180)));
    for (let j = 0; j < count; j++) {
      const v = parseInt(dots[n++], 16);
      // every other row is moved by half a step
      if (v) out.push(...onGlobe(lat, -180 + ((j + 0.5 * (i % 2)) / count) * 360), (v - 1) / 14);
    }
  }
  return { rows, read: n, all: dots.length, dots: out };
}
