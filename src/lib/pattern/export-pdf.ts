import { DMC, labelOf } from '@/lib/dmc';

import { packPattern } from './saved-pattern';
import { colourNow, tile } from './tile';
import { Chart, Simplified, Swaps } from './types';

const CELL = 9.2;
const COLUMNS = 56;
const ROWS = 78;
const SHARED = 3; // rows and columns repeated on the next page
const LEFT = 44;
const TOP = 44;

const starts = (length: number, step: number) => {
  const list = [0];
  while (list[list.length - 1] + step < length) {
    list.push(list[list.length - 1] + step - SHARED);
  }
  return list;
};

// The new pattern: chart pages with symbols and line numbers, then the key.
export const patternPdf = async (
  chart: Chart,
  result: Simplified,
  swaps: Swaps,
) => {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
  const { W, H, colors, ox, oy } = chart;
  const { map, list, count, joined } = result;
  const symbols = new Map(
    list.map((id) => [
      id,
      tile(colors[id], 48, undefined, false).toDataURL('image/png'),
    ]),
  );
  const columns = starts(W, COLUMNS);
  const rows = starts(H, ROWS);
  const pages = columns.length * rows.length + 1;
  let page = 0;

  for (const y0 of rows) {
    for (const x0 of columns) {
      if (page++) doc.addPage();
      const x1 = Math.min(W, x0 + COLUMNS);
      const y1 = Math.min(H, y0 + ROWS);
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1;) {
          const id = map[y * W + x];
          let end = x + 1;
          while (end < x1 && map[y * W + end] === id) end++;
          if (id >= 0) {
            const [r, g, b] = colourNow(colors[id], swaps).map((v) =>
              Math.round(v * 0.55 + 255 * 0.45),
            );
            doc.setFillColor(r, g, b);
            doc.rect(
              LEFT + (x - x0) * CELL,
              TOP + (y - y0) * CELL,
              (end - x) * CELL,
              CELL,
              'F',
            );
          }
          x = end;
        }
        for (let x = x0; x < x1; x++) {
          const id = map[y * W + x];
          if (id < 0) continue;
          doc.addImage(
            symbols.get(id)!,
            'PNG',
            LEFT + (x - x0) * CELL + 0.4,
            TOP + (y - y0) * CELL + 0.4,
            CELL - 0.8,
            CELL - 0.8,
            `s${id}`,
            'FAST',
          );
        }
      }
      doc.setFontSize(8);
      const width = (x1 - x0) * CELL;
      const height = (y1 - y0) * CELL;
      for (let x = x0; x <= x1; x++) {
        const bold = (x + ox) % 10 === 0;
        const at = LEFT + (x - x0) * CELL;
        doc.setDrawColor(bold ? 0 : 150);
        doc.setLineWidth(bold ? 1 : 0.25);
        doc.line(at, TOP, at, TOP + height);
        if (bold && x + ox) {
          doc.text(String(Math.abs(x + ox)), at, TOP - 5, { align: 'center' });
        }
      }
      for (let y = y0; y <= y1; y++) {
        const bold = (y + oy) % 10 === 0;
        const at = TOP + (y - y0) * CELL;
        doc.setDrawColor(bold ? 0 : 150);
        doc.setLineWidth(bold ? 1 : 0.25);
        doc.line(LEFT, at, LEFT + width, at);
        if (bold && y + oy) {
          doc.text(String(Math.abs(y + oy)), LEFT - 4, at + 3, {
            align: 'right',
          });
        }
      }
      const foot = TOP + ROWS * CELL + 22;
      // Numbers that count outwards from the middle say it better than a range
      const span =
        ox < 0 || oy < 0
          ? ''
          : `Columns ${x0 + ox + 1}-${x1 + ox}, rows ${y0 + oy + 1}-${y1 + oy}. `;
      doc.text(
        `${span}The last ${SHARED} rows and columns repeat on the next page.`,
        LEFT,
        foot,
      );
      doc.text(`${page} / ${pages}`, LEFT + COLUMNS * CELL, foot, {
        align: 'right',
      });
    }
  }

  doc.addPage();
  doc.setFontSize(16);
  doc.text('Key', LEFT, 60);
  doc.setFontSize(10);
  let y = 86;
  for (const id of list) {
    if (y > 790) {
      doc.addPage();
      y = 60;
    }
    const code = swaps[id] ?? colors[id].code;
    const [r, g, b] = colourNow(colors[id], swaps);
    doc.addImage(symbols.get(id)!, 'PNG', LEFT, y - 12, 16, 16, `s${id}`);
    doc.setFillColor(r, g, b);
    doc.rect(LEFT + 22, y - 11, 22, 14, 'F');
    doc.text(
      code ? `DMC ${labelOf(code)}  ${DMC[code][1]}` : 'No number',
      LEFT + 54,
      y,
    );
    doc.text(`${count[id]} stitches`, LEFT + 300, y, { align: 'right' });
    const replaced = [
      swaps[id] ? colors[id].code : null,
      ...joined[id].map((other) => colors[other].code),
    ]
      .filter((other): other is string => Boolean(other))
      .map(labelOf);
    if (replaced.length) {
      doc.text(
        doc.splitTextToSize(`replaces ${replaced.join(', ')}`, 190),
        LEFT + 312,
        y,
      );
    }
    y += Math.max(18, 12 * Math.ceil(replaced.length / 6) + 6);
  }
  const place = new Map(list.map((id, i) => [id, i]));
  doc.addMetadata(
    packPattern({
      W,
      H,
      ox,
      oy,
      blackAndWhite: chart.blackAndWhite,
      colors: list.map((id) => ({
        code: swaps[id] ?? colors[id].code,
        tint: colors[id].tint,
        symbol: colors[id].mask.toDataURL('image/png'),
      })),
      map: Array.from(map, (id) => place.get(id) ?? -1),
    }),
  );
  return doc.output('blob');
};
