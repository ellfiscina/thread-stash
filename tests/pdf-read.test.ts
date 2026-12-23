import assert from 'node:assert/strict';
import { test } from 'node:test';

import { jsPDF } from 'jspdf';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

import {
  lattice,
  numbering,
  plainFont,
  readPages,
  words,
} from '@/lib/pattern/pdf-read';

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
  assert.equal(plainFont('Arial-BoldMT'), plainFont('ArialMT'));
  assert.notEqual(plainFont('Wingdings-Bold'), plainFont('Webdings'));
});

// A whole pattern as a PDF: a chart page with numbers, then a key page.
const read = async (
  draw: (doc: jsPDF, symbol: string, x: number, y: number) => void,
  key: [symbol: string, weight: string, code: string][],
) => {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  doc.setFont('helvetica', 'bold').setFontSize(7);
  for (let r = 0; r < 40; r++) {
    for (let c = 0; c < 30; c++) {
      const symbol = 'IltABC'[(c * 5 + r * 7) % 6];
      const x = 60 + (c + 0.5) * 9 - doc.getTextWidth(symbol) / 2;
      draw(doc, symbol, x, 60 + (r + 0.75) * 9);
    }
  }
  doc.setFont('helvetica', 'normal').setFontSize(6);
  for (const n of [10, 20]) {
    doc.text(String(n), 60 + n * 9, 54, { align: 'center' });
    doc.text(String(n), 52, 62 + n * 9, { align: 'right' });
  }
  doc.addPage().setFontSize(10);
  key.forEach(([symbol, weight, code], i) => {
    doc.setFont('helvetica', weight).text(symbol, 60, 80 + i * 18);
    doc.setFont('helvetica', 'normal').text(code, 100, 80 + i * 18);
  });
  const found = await readPages(
    pdfjs,
    new Uint8Array(doc.output('arraybuffer')),
    () => {},
    undefined,
  );
  assert.ok(found.colors && found.map);
  return {
    stitches: found.map.filter((id: number) => id >= 0).length,
    codes: Object.fromEntries(
      found.colors.map((colour: { g: { u: string }; code: string | null }) => [
        colour.g.u,
        colour.code,
      ]),
    ),
  };
};
const codes = { I: '310', l: '321', t: '939', A: '3371', B: '797', C: '699' };
const keyIn = (weight: string) =>
  Object.entries(codes).map(([symbol, code]): [string, string, string] => [
    symbol,
    weight,
    code,
  ]);

test('reads a key printed in another weight', async () => {
  const found = await read(
    (doc, s, x, y) => doc.text(s, x, y),
    keyIn('normal'),
  );
  assert.deepEqual(found, { stitches: 1200, codes });
});

test('trusts the chart’s own symbol in the key over one that is alike', async () => {
  const found = await read(
    (doc, s, x, y) => doc.text(s, x, y),
    [['A', 'normal', '550'], ...keyIn('bold')],
  );
  assert.deepEqual(found.codes, codes);
});

test('keeps stitches whose symbol is printed twice', async () => {
  const found = await read(
    (doc, s, x, y) => doc.text(s, x, y).text(s, x + 0.1, y),
    keyIn('bold'),
  );
  assert.deepEqual(found, { stitches: 1200, codes });
});
