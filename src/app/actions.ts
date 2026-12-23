'use server';

import { revalidatePath } from 'next/cache';
import { redirect, RedirectType } from 'next/navigation';

import { isUnlocked, unlock } from '@/lib/access';
import {
  createProject,
  MAX_SKEINS,
  removeProject,
  saveMoulineAmounts,
  saveProjectChanges,
  saveProjectStatus,
  saveProjectThreads,
  saveThreadAmount,
} from '@/lib/data';
import { codeOf, collectionOf } from '@/lib/dmc';
import { projectStatuses } from '@/lib/project-status';
import {
  ActionResult,
  ProjectChanges,
  SaveMode,
  ThreadNeed,
} from '@/lib/types';

const locked: ActionResult = {
  ok: false,
  message: 'This is locked. Reload the page and enter your passcode.',
};
const failed: ActionResult = {
  ok: false,
  message: 'That didn’t save. Check your connection and try again.',
};
const gone: ActionResult = {
  ok: false,
  message: 'That project no longer exists.',
};
const nameless: ActionResult = {
  ok: false,
  message: 'Give the project a name.',
};

const cleanAmount = (value: unknown) =>
  Math.min(MAX_SKEINS, Math.max(0, Math.round(Number(value)) || 0));

// A project needs at least one skein of each of its threads.
const cleanNeed = (value: unknown) => Math.max(1, cleanAmount(value));

const cleanName = (value: unknown) => String(value).trim().slice(0, 120);

const isId = (value: unknown) => Number.isInteger(value) && Number(value) > 0;

const cleanNeeds = (needs: ThreadNeed[]): ThreadNeed[] => {
  const merged = new Map<string, number>();
  for (const need of needs.slice(0, 500)) {
    const code = codeOf(need.code);
    if (code) {
      merged.set(code, (merged.get(code) ?? 0) + cleanNeed(need.skeins));
    }
  }
  return Array.from(merged, ([code, skeins]) => ({ code, skeins }));
};

export async function unlockStash(
  _: ActionResult | null,
  form: FormData,
): Promise<ActionResult> {
  // Slow down guessing.
  await new Promise((resolve) => setTimeout(resolve, 600));
  const ok = await unlock(String(form.get('passcode') ?? ''));
  if (!ok) return { ok, message: 'That passcode isn’t right.' };
  revalidatePath('/', 'layout');
  return { ok };
}

export async function setThreadAmount(
  id: number,
  amount: number,
): Promise<ActionResult> {
  if (!(await isUnlocked())) return locked;
  try {
    await saveThreadAmount(Number(id), cleanAmount(amount));
  } catch {
    return failed;
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function setMoulineAmounts(
  amounts: Record<string, number>,
  mode: SaveMode,
): Promise<ActionResult> {
  if (!(await isUnlocked())) return locked;
  if (!['set', 'add', 'replace'].includes(mode)) return failed;
  const clean: Record<string, number> = {};
  for (const [number, amount] of Object.entries(amounts).slice(0, 1000)) {
    const code = codeOf(number) ?? (collectionOf(number) && number);
    if (code) clean[code] = cleanAmount(amount);
  }
  if (mode === 'replace' && !Object.keys(clean).length) return failed;
  try {
    await saveMoulineAmounts(clean, mode);
  } catch {
    return failed;
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function addProject(
  name: string,
  needs: ThreadNeed[] = [],
): Promise<ActionResult> {
  if (!(await isUnlocked())) return locked;
  const title = cleanName(name);
  if (!title) return nameless;
  try {
    const id = await createProject(title, cleanNeeds(needs));
    revalidatePath('/', 'layout');
    return { ok: true, id };
  } catch {
    return failed;
  }
}

export async function addProjectThreads(
  id: number,
  needs: ThreadNeed[],
): Promise<ActionResult> {
  if (!(await isUnlocked())) return locked;
  if (!isId(id)) return gone;
  try {
    if (!(await saveProjectThreads(id, cleanNeeds(needs)))) return gone;
  } catch {
    return failed;
  }
  revalidatePath('/', 'layout');
  return { ok: true, id };
}

export async function editProject(
  id: number,
  changes: ProjectChanges,
): Promise<ActionResult> {
  if (!(await isUnlocked())) return locked;
  if (!isId(id)) return gone;
  const name = cleanName(changes.name);
  if (!name) return nameless;
  try {
    const found = await saveProjectChanges(id, {
      name,
      changed: changes.changed
        .slice(0, 1000)
        .filter((thread) => isId(thread.id))
        .map((thread) => ({
          id: thread.id,
          skeins: cleanNeed(thread.skeins),
        })),
      removed: changes.removed.slice(0, 1000).filter(isId),
      added: cleanNeeds(changes.added),
    });
    if (!found) return gone;
  } catch {
    return failed;
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}

// Goes to the project list when it works, so it only returns a problem.
export async function deleteProject(id: number): Promise<ActionResult> {
  if (!(await isUnlocked())) return locked;
  if (!isId(id)) return gone;
  try {
    await removeProject(id);
  } catch {
    return failed;
  }
  revalidatePath('/', 'layout');
  redirect('/projects', RedirectType.replace);
}

export async function setProjectStatus(
  id: number,
  status: string,
): Promise<ActionResult> {
  if (!(await isUnlocked())) return locked;
  if (!(status in projectStatuses)) return failed;
  try {
    await saveProjectStatus(Number(id), status);
  } catch {
    return failed;
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}
