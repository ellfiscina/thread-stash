import assert from 'node:assert/strict';
import { test } from 'node:test';

import { textOf } from '@/lib/pattern/pdf-read';
import { readStash } from '@/lib/pattern/stash';

// What a Needlentory PDF in Swedish becomes, with its page headers and footers.
const needlentory = [
  'Trådar',
  'Lager',
  'DMC 310',
  'Kod\tKategori\tKvantitet',
  '1\t6-Strand Floss\t1 (≈48 m)',
  '9\t6-Strand Floss\t0,8 (≈38,4 m)',
  '90\t6-Strand Variegated Floss\t1',
  '310\t6-Strand Floss\t2 (≈96 m)',
  'Skapad med Needlentory\tSida 1 / 2',
  'Lager\tTrådar',
  'Kod\tKategori\tKvantitet',
  '3823\t6-Strand Floss\t1,5 (≈72 m)',
  'B5200\t6-Strand Floss\t1 (≈48 m)',
  'E168\tLight Effects\t3',
  'S367\tSatin\t1',
  '321\tPearl Cotton\t1',
  '99999\t6-Strand Floss\t1',
  'Skapad med Needlentory\tSida 2 / 2',
].join('\n');

test('Needlentory: reads the amounts and every kind of thread', () => {
  assert.deepEqual(readStash(needlentory), {
    own: { '1': 1, '9': 0.8, '310': 2, '3823': 1.5, B5200: 1 },
    special: { '90': 1, E168: 3, S367: 1 },
    none: 0,
    other: 1,
    unknown: ['99999'],
  });
});

test('CSV: a bare 90 is only variegated when the list says so', () => {
  const { own, special, unknown } = readStash(
    'Number,Category,Quantity\n310,6-Strand Floss,2\n90,6-Strand Floss,1\n92,6-Strand Variegated Floss,1\n939,6-Strand Floss,1',
  );
  assert.deepEqual(own, { '310': 2, '939': 1 });
  assert.deepEqual(special, { '92': 1 });
  assert.deepEqual(unknown, ['90']);
});

test('PDF text: a wide gap starts a column, a narrow one is a space', () => {
  const word = (t: string, x: number, r: number, y: number) => ({
    ...{ t, x, r, y },
    s: 10,
  });
  assert.equal(
    textOf([
      word('310', 0, 18, 50),
      word('6-Strand', 90, 130, 50),
      word('Floss', 133, 155, 50),
      word('321', 0, 18, 30),
    ]),
    '310\t6-Strand Floss\n321',
  );
});
