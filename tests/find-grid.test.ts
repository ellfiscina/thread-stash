import assert from 'node:assert/strict';
import { test } from 'node:test';

import { findGrid } from '@/lib/pattern/core';

const CELL = 20;

// A chart of coloured squares with thin grid lines, in white paper this wide.
const screenshot = (columns: number, rows: number, margin: number) => {
  const [w, h] = [columns, rows].map((n) => n * CELL + 1);
  const [width, height] = [w + 2 * margin, h + 2 * margin];
  const data = new Uint8ClampedArray(width * height * 4).fill(255);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const line = x % CELL === 0 || y % CELL === 0;
      const square = Math.floor(x / CELL) * 7 + Math.floor(y / CELL) * 13;
      const grey = line ? 90 : 150 + (square % 5) * 20;
      const at = 4 * ((y + margin) * width + x + margin);
      data.fill(grey, at, at + 3);
    }
  }
  return { width, height, data };
};

for (const margin of [0, 1, 2, 5, 30]) {
  test(`finds every row and column with ${margin} px around the grid`, () => {
    const { xs, ys } = findGrid(screenshot(40, 30, margin));
    assert.deepEqual([xs.length - 1, ys.length - 1], [40, 30]);
    assert.ok(Math.abs(xs[0] - margin) <= 1);
  });
}
