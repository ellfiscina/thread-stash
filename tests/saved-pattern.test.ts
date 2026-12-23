import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  packPattern,
  SavedPattern,
  unpackPattern,
} from '@/lib/pattern/saved-pattern';

const symbol = 'data:image/png;base64,AAAA';
const pattern: SavedPattern = {
  W: 3,
  H: 2,
  ox: 10,
  oy: 0,
  blackAndWhite: false,
  colors: [
    { code: '310', tint: undefined, symbol },
    { code: null, tint: [200, 10, 10], symbol },
  ],
  map: [0, 0, -1, 1, 1, 0],
};
const file = (text: string) =>
  new TextEncoder().encode(`%PDF-1.3 é <x>${text}</x> %%EOF`);

test('a pattern comes back out of a PDF as it went in', () => {
  assert.deepEqual(unpackPattern(file(packPattern(pattern))), pattern);
  const fromMiddle = { ...pattern, ox: -2, oy: -1 };
  assert.deepEqual(unpackPattern(file(packPattern(fromMiddle))), fromMiddle);
});

test('a PDF without one, or with a damaged one, is left to the reader', () => {
  const pack = (change: object) =>
    unpackPattern(file(packPattern({ ...pattern, ...change })));
  assert.equal(unpackPattern(file('nothing here')), null);
  assert.equal(unpackPattern(file('thread-stash-pattern:AAAA')), null);
  assert.equal(pack({ W: 4 }), null);
  assert.equal(pack({ W: 1e9 }), null);
  assert.equal(pack({ map: [0, 0, 0, 0, 0, 2] }), null);
  assert.equal(pack({ colors: [{ code: '310', symbol: 'https://x' }] }), null);
});
