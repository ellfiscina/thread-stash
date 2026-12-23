import postgres from 'postgres';

import { isUnlocked } from './access';
import { codeOf, collectionOf, DMC, hexOf } from './dmc';
import {
  ProjectChanges,
  ProjectDetails,
  ProjectSummary,
  SaveMode,
  ThreadList,
  ThreadNeed,
} from './types';

// The most skeins one thread can have.
export const MAX_SKEINS = 999;

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

// ── Reading. These check access themselves, so no page can show the data by
// forgetting to. A page checks first too, to show the passcode form instead. ──

async function requireUnlocked() {
  if (!(await isUnlocked())) throw new Error('The database is locked.');
}

export async function fetchThreads() {
  await requireUnlocked();
  try {
    return await sql<ThreadList[]>`
      SELECT t.*, c.name AS collection
      FROM thread t
      LEFT JOIN collection c ON t.collection_id = c.id
      ORDER BY t.number `;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch the list of threads.');
  }
}

export async function fetchProjects() {
  await requireUnlocked();
  try {
    return await sql<ProjectSummary[]>`
      SELECT p.id, p.name, p.status, p.created_at,
        COUNT(t.id)::int AS total,
        COUNT(t.id) FILTER (
          WHERE COALESCE(t.amount, 0) < GREATEST(COALESCE(pt.amount, 1), 1)
        )::int AS missing
      FROM project p
      LEFT JOIN project_thread pt ON p.id = pt.project_id
      LEFT JOIN thread t ON pt.thread_id = t.id
      GROUP BY p.id
      ORDER BY p.created_at DESC, p.id DESC`;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch the project list.');
  }
}

export async function getProject(id: number) {
  await requireUnlocked();
  try {
    const data = await sql<ProjectDetails[]>`
      SELECT p.*,
       COALESCE(json_agg(json_build_object(
           'id', t.id,
           'number', t.number,
           'name', t.name,
           'amount', COALESCE(t.amount, 0),
           'needed', pt.amount
       )) FILTER (WHERE t.id IS NOT NULL), '[]') AS threads
      FROM project p
      LEFT JOIN project_thread pt ON p.id = pt.project_id
      LEFT JOIN thread t ON pt.thread_id = t.id
      WHERE p.id = ${id}
      GROUP BY p.id, p.name`;

    return data[0];
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch the project.');
  }
}

// ── Changes. Call these only from server actions that check access first. ──

type Tx = postgres.TransactionSql;

async function moulineId(tx: Tx) {
  const [found] = await tx<{ id: number }[]>`
    SELECT id FROM collection WHERE name ILIKE 'moulin%' ORDER BY id LIMIT 1`;
  if (found) return found.id;
  const [made] = await tx<{ id: number }[]>`
    INSERT INTO collection (name) VALUES ('Mouliné') RETURNING id`;
  return made.id;
}

// Numbers may be stored as "1", "01" or "ECRUT", so match them by meaning.
async function moulineByCode(tx: Tx, collectionId: number) {
  const rows = await tx<{ id: number; number: string }[]>`
    SELECT id, number FROM thread WHERE collection_id = ${collectionId}`;
  const ids = new Map<string, number>();
  for (const row of rows) {
    const code = codeOf(row.number);
    if (code && !ids.has(code)) ids.set(code, row.id);
  }
  return ids;
}

const newThread = (code: string, amount: number, collectionId: number) => ({
  number: code,
  name: DMC[code][1],
  color: hexOf(code),
  is_discontinued: false,
  amount,
  collection_id: collectionId,
});

export async function saveThreadAmount(id: number, amount: number) {
  try {
    await sql`UPDATE thread SET amount = ${amount} WHERE id = ${id}`;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to save the thread.');
  }
}

// Saves threads outside stranded cotton, such as E168, in their own
// collections. 'replace' clears only the collections that are on the list, so
// a list of stranded cotton leaves the others alone.
async function saveSpecialAmounts(
  tx: Tx,
  amounts: [string, number][],
  mode: SaveMode,
) {
  const names = [...new Set(amounts.map(([number]) => collectionOf(number)!))];
  const ids = new Map<string, number>();
  for (const name of names) {
    let [collection] = await tx<{ id: number }[]>`
      SELECT id FROM collection WHERE name = ${name}`;
    if (!collection) {
      [collection] = await tx<{ id: number }[]>`
        INSERT INTO collection (name) VALUES (${name}) RETURNING id`;
    }
    ids.set(name, collection.id);
    if (mode === 'replace') {
      await tx`UPDATE thread SET amount = 0 WHERE collection_id = ${collection.id}`;
    }
  }
  for (const [number, amount] of amounts) {
    const collectionId = ids.get(collectionOf(number)!)!;
    const { count } = await tx`
      UPDATE thread
      SET amount = ${
        mode === 'add'
          ? tx`LEAST(COALESCE(amount, 0) + ${amount}, ${MAX_SKEINS})`
          : amount
      }
      WHERE collection_id = ${collectionId} AND upper(number) = ${number}`;
    if (!count && amount > 0) {
      await tx`
        INSERT INTO thread (number, amount, collection_id, is_discontinued)
        VALUES (${number}, ${amount}, ${collectionId}, false)`;
    }
  }
}

export async function saveMoulineAmounts(
  amounts: Record<string, number>,
  mode: SaveMode,
) {
  try {
    await sql.begin(async (tx) => {
      const collectionId = await moulineId(tx);
      const ids = await moulineByCode(tx, collectionId);
      if (mode === 'replace') {
        await tx`UPDATE thread SET amount = 0 WHERE collection_id = ${collectionId}`;
      }
      const listed = Object.entries(amounts);
      const added = [];
      for (const [code, amount] of listed.filter(([code]) => DMC[code])) {
        const id = ids.get(code);
        if (id && mode === 'add') {
          await tx`
            UPDATE thread
            SET amount = LEAST(COALESCE(amount, 0) + ${amount}, ${MAX_SKEINS})
            WHERE id = ${id}`;
        } else if (id) {
          await tx`UPDATE thread SET amount = ${amount} WHERE id = ${id}`;
        } else if (amount > 0) {
          added.push(newThread(code, amount, collectionId));
        }
      }
      if (added.length) await tx`INSERT INTO thread ${tx(added)}`;
      await saveSpecialAmounts(
        tx,
        listed.filter(([code]) => !DMC[code]),
        mode,
      );
    });
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to save your stash.');
  }
}

// Puts threads on a project. One that is already there gets the new amount.
async function addNeeds(tx: Tx, projectId: number, needs: ThreadNeed[]) {
  if (!needs.length) return;
  const collectionId = await moulineId(tx);
  const ids = await moulineByCode(tx, collectionId);
  for (const { code, skeins } of needs) {
    let id = ids.get(code);
    if (!id) {
      const [thread] = await tx<{ id: number }[]>`
        INSERT INTO thread ${tx(newThread(code, 0, collectionId))}
        RETURNING id`;
      id = thread.id;
    }
    const { count } = await tx`
      UPDATE project_thread SET amount = ${skeins}
      WHERE project_id = ${projectId} AND thread_id = ${id}`;
    if (!count) {
      await tx`
        INSERT INTO project_thread (project_id, thread_id, amount)
        VALUES (${projectId}, ${id}, ${skeins})`;
    }
  }
}

// Holds the project until the change is saved. False when it was deleted.
async function lockProject(tx: Tx, id: number) {
  const found = await tx<{ id: number }[]>`
    SELECT id FROM project WHERE id = ${id} FOR UPDATE`;
  return found.length > 0;
}

export async function createProject(name: string, needs: ThreadNeed[]) {
  try {
    return await sql.begin(async (tx) => {
      const [project] = await tx<{ id: number }[]>`
        INSERT INTO project (name, status) VALUES (${name}, 'to-do')
        RETURNING id`;
      await addNeeds(tx, project.id, needs);
      return project.id;
    });
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to save the project.');
  }
}

// Returns false when the project no longer exists.
export async function saveProjectThreads(id: number, needs: ThreadNeed[]) {
  try {
    return await sql.begin(async (tx) => {
      if (!(await lockProject(tx, id))) return false;
      await addNeeds(tx, id, needs);
      return true;
    });
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to save the project.');
  }
}

// Returns false when the project no longer exists.
export async function saveProjectChanges(id: number, changes: ProjectChanges) {
  const { name, changed, removed, added } = changes;
  try {
    return await sql.begin(async (tx) => {
      if (!(await lockProject(tx, id))) return false;
      await tx`UPDATE project SET name = ${name} WHERE id = ${id}`;
      for (const thread of changed) {
        await tx`
          UPDATE project_thread SET amount = ${thread.skeins}
          WHERE project_id = ${id} AND thread_id = ${thread.id}`;
      }
      if (removed.length) {
        await tx`
          DELETE FROM project_thread
          WHERE project_id = ${id} AND thread_id IN ${tx(removed)}`;
      }
      await addNeeds(tx, id, added);
      return true;
    });
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to save the project.');
  }
}

// Removes a project and its thread list. The threads themselves stay.
export async function removeProject(id: number) {
  try {
    await sql.begin(async (tx) => {
      await tx`DELETE FROM project_thread WHERE project_id = ${id}`;
      await tx`DELETE FROM project WHERE id = ${id}`;
    });
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to delete the project.');
  }
}

export async function saveProjectStatus(id: number, status: string) {
  try {
    await sql`UPDATE project SET status = ${status} WHERE id = ${id}`;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to save the project.');
  }
}
