import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';

import postgres from 'postgres';

import { startDatabase } from './local-database';

type Data = typeof import('@/lib/data');

let database: Awaited<ReturnType<typeof startDatabase>>;
let sql: postgres.Sql;
let save: Data['saveMoulineAmounts'];

const stock = async () => {
  const rows = await sql<{ number: string; amount: number }[]>`
    SELECT number, amount FROM thread ORDER BY id`;
  return Object.fromEntries(rows.map((row) => [row.number, row.amount]));
};

before(async () => {
  database = await startDatabase();
  // data.ts connects to POSTGRES_URL when it loads, so point it at the
  // throwaway server first.
  process.env.POSTGRES_URL = database.url;
  ({ saveMoulineAmounts: save } = await import('@/lib/data'));

  sql = postgres(database.url, { ssl: 'require' });
  await sql`CREATE TABLE collection (id serial PRIMARY KEY, name text)`;
  await sql`
    CREATE TABLE thread (
      id serial PRIMARY KEY, number text, name text, color text,
      is_discontinued boolean, amount integer,
      collection_id integer REFERENCES collection
    )`;
  await sql`INSERT INTO collection (name) VALUES ('Mouliné'), ('Étoile')`;
});

beforeEach(async () => {
  await sql`TRUNCATE thread`;
  // 01 is stored with its leading zero, 666 has no amount yet, and C310 is in
  // another collection, which an import must leave alone.
  await sql`
    INSERT INTO thread (number, amount, collection_id)
    VALUES ('310', 5, 1), ('939', 2, 1), ('01', 3, 1), ('666', NULL, 1),
      ('C310', 4, 2)`;
});

after(async () => {
  await sql?.end();
  database?.stop();
});

test('add: adds to the skeins already owned', async () => {
  await save({ '310': 1, '1': 2, '666': 1, '3371': 1 }, 'add');
  assert.deepEqual(await stock(), {
    '310': 6,
    '939': 2,
    '01': 5,
    '666': 1,
    C310: 4,
    '3371': 1,
  });
});

test('add: stops at 999 skeins', async () => {
  await save({ '310': 998 }, 'add');
  assert.equal((await stock())['310'], 999);
});

test('replace: leaves only the list', async () => {
  await save({ '310': 1, '3371': 2 }, 'replace');
  assert.deepEqual(await stock(), {
    '310': 1,
    '939': 0,
    '01': 0,
    '666': 0,
    C310: 4,
    '3371': 2,
  });
});

test('set: overwrites one thread, as the + and − buttons do', async () => {
  await save({ '310': 4 }, 'set');
  const now = await stock();
  assert.equal(now['310'], 4);
  assert.equal(now['939'], 2);
});

test('threads outside stranded cotton go to their own collections', async () => {
  await save({ '310': 1, '90': 1, E168: 2, S367: 1 }, 'replace');
  await save({ E168: 1 }, 'add');
  const rows = await sql<{ number: string; amount: number; name: string }[]>`
    SELECT t.number, t.amount, c.name
    FROM thread t JOIN collection c ON c.id = t.collection_id
    WHERE t.number IN ('90', 'E168', 'S367') ORDER BY t.number`;
  assert.deepEqual(
    rows.map((row) => [row.number, row.amount, row.name]),
    [
      ['90', 1, 'Variegated'],
      ['E168', 3, 'Light Effects'],
      ['S367', 1, 'Mouliné Satin'],
    ],
  );
});

test('replace: clears only the collections on the list', async () => {
  await save({ E168: 2, E321: 1, S367: 1 }, 'set');
  await save({ '310': 1, E321: 4 }, 'replace');
  const now = await stock();
  assert.equal(now.E168, 0);
  assert.equal(now.E321, 4);
  assert.equal(now.S367, 1);
  assert.equal(now.C310, 4);
});
