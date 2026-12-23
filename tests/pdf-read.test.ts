import assert from 'node:assert/strict';
import { test } from 'node:test';

import { lattice, numbering, plainFont, words } from '@/lib/pattern/pdf-read';

const cell = 8;

// A chart page as the PDF reader sees it: symbols on a grid, with numbers above
// and to the left. PDF pages count upwards from the bottom.
const page = (
  columns: number,
  rows: number,
  above: [label: number, line: number][],
  left: [label: number, line: number][],
) => {
  const glyph = (u: string, f: string, x: number, y: number, w = 5) => ({
    id: `${f}|${u}`,
    u,
    f,
    x,
    y,
    w,
    s: 6,
  });
  const glyphs = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const symbol = 'ABCDE'[(c * 3 + r * 7) % 5];
      glyphs.push(glyph(symbol, 'chart', 100 + c * cell, 700 - r * cell));
    }
  }
  const write = (label: number, x: number, y: number) =>
    [...String(label)].forEach((digit, i) =>
      glyphs.push(glyph(digit, 'text', x + i * 3, y, 3)),
    );
  const middle = (label: number) => (String(label).length * 3) / 2;
  for (const [label, line] of above) {
    write(label, 98.5 + line * cell - middle(label), 712);
  }
  for (const [label, line] of left) write(label, 84, 704 - line * cell);
  const W = words(glyphs);
  const L = lattice(glyphs, W)!;
  const { ci, rj, i0, i1, j0, j1, middle: fromMiddle } = numbering(L, W);
  return {
    stitches: L.G.length,
    columns: [i0 + ci, i1 + ci],
    rows: [rj - j1, rj - j0],
    fromMiddle,
  };
};

test('places a page whose numbers count from the first row and column', () => {
  const second = page(
    30,
    20,
    [
      [60, 10],
      [70, 20],
    ],
    [
      [10, 10],
      [20, 20],
    ],
  );
  assert.deepEqual(second, {
    stitches: 600,
    columns: [50, 79],
    rows: [0, 19],
    fromMiddle: false,
  });
});

test('places pages whose numbers count outwards from the middle', () => {
  const upperLeft = page(
    30,
    20,
    [
      [20, 10],
      [10, 20],
    ],
    [
      [20, 0],
      [10, 10],
    ],
  );
  assert.deepEqual(upperLeft, {
    stitches: 600,
    columns: [-30, -1],
    rows: [-20, -1],
    fromMiddle: true,
  });
  const across = page(
    40,
    30,
    [
      [10, 10],
      [10, 30],
      [20, 40],
    ],
    [
      [10, 5],
      [10, 25],
    ],
  );
  assert.deepEqual(across.columns, [-20, 19]);
  assert.deepEqual(across.rows, [-15, 14]);
});

test('knows a font in another weight', () => {
  assert.equal(
    plainFont('ABCDEF+CrossStitch,Bold'),
    plainFont('GHIJKL+CrossStitch'),
  );
  assert.notEqual(plainFont('Wingdings-Bold'), plainFont('Webdings'));
});
