import assert from 'node:assert/strict';
import { test } from 'node:test';

import { forgetTries, mayTry } from '@/lib/tries';

const MINUTE = 60 * 1000;
const allowed = (address: string, times: number, now: number) =>
  Array.from({ length: times }, () => mayTry(address, now)).filter(Boolean)
    .length;

test('an address gets 10 tries in 15 minutes', () => {
  assert.equal(allowed('a', 300, 0), 10);
  assert.equal(mayTry('a', 14 * MINUTE), false);
  assert.equal(allowed('a', 300, 15 * MINUTE), 10);
});

test('one address does not use up the tries of another', () => {
  assert.equal(allowed('b', 300, 0), 10);
  assert.equal(allowed('c', 10, 0), 10);
});

test('the right passcode starts the count again', () => {
  allowed('d', 9, 0);
  forgetTries('d');
  assert.equal(allowed('d', 300, 0), 10);
});
