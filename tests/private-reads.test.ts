import assert from 'node:assert/strict';
import { before, test } from 'node:test';

type Data = typeof import('@/lib/data');

let data: Data;

before(async () => {
  // Nothing listens here, so a read that skipped the lock would fail with a
  // different message.
  process.env.POSTGRES_URL = 'postgres://nobody@127.0.0.1:1/none';
  delete process.env.STASH_PASSCODE;
  data = await import('@/lib/data');
});

test('reads are refused when no passcode is set', async () => {
  await assert.rejects(data.fetchThreads(), /locked/);
  await assert.rejects(data.fetchProjects(), /locked/);
  await assert.rejects(data.getProject(1), /locked/);
});
