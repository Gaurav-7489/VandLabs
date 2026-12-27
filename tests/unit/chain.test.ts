import { test } from "node:test";
import assert from "node:assert/strict";
import { away, box, thread, type Sizes } from "../../lib/chain.ts";

const size: Sizes = { wide: [800, 100, 60, 30], high: [500, 330, 180, 40], gap: 36 };

test("a card is reached the short way around", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((i) => away(i, 0, 6)), [0, 1, 2, 3, -2, -1]);
  // the row counts on past its ends
  assert.equal(away(0, 6, 6), 0);
  assert.equal(away(5, -1, 6), 0);
  assert.ok(Math.abs(away(1, 0.25, 6) - 0.75) < 1e-9);
});

test("the room between two cards stays the same while they move", () => {
  for (let at = 0; at <= 1; at += 0.05) for (let i = -1; i < 2; i++) {
    const a = box(i - at, size), b = box(i + 1 - at, size), room = b.x - b.w / 2 - (a.x + a.w / 2);
    assert.ok(Math.abs(room - size.gap) < 1e-6, `${i} ${at} ${room}`);
  }
});

test("the shape behind them has one part a card and a neck between each two", () => {
  const d = thread([-2, -1, 0, 1, 2].map((i) => box(i, size)), 700, 260, 8, 38);
  assert.equal(d.match(/M/g)?.length, 9);
  assert.ok(!d.includes("NaN"));
});
