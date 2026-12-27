import { test } from "node:test";
import assert from "node:assert/strict";
import { land, onGlobe } from "../../lib/earth.ts";
import { reach } from "../../lib/content.ts";

/** The angle between a place and the nearest dot of land, in degrees. */
const near = (dots: number[], lat: number, lon: number) => {
  const p = onGlobe(lat, lon);
  let best = -1;
  for (let i = 0; i < dots.length; i += 4) best = Math.max(best, p[0] * dots[i] + p[1] * dots[i + 1] + p[2] * dots[i + 2]);
  return (Math.acos(Math.min(1, best)) * 180) / Math.PI;
};

for (const low of [false, true]) {
  test(`the ${low ? "coarse" : "fine"} globe reads all its dots and has land where there is land`, () => {
    const { rows, read, all, dots } = land(low), step = 180 / rows;
    assert.equal(read, all);
    // about three tenths of the Earth, and its coasts
    assert.ok(dots.length / 4 / all > 0.24 && dots.length / 4 / all < 0.36);
    for (const p of reach) assert.ok(near(dots, p.lat, p.lon) < step, p.name);
    // the middle of the Atlantic, of the Pacific and of the Indian Ocean
    for (const [lat, lon] of [[30, -45], [0, -140], [-30, 80]]) assert.ok(near(dots, lat, lon) > 8, `${lat} ${lon}`);
    for (let i = 3; i < dots.length; i += 4) assert.ok(dots[i] >= 0 && dots[i] <= 1);
  });
}
