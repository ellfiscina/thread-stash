'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect, RedirectType } from 'next/navigation';

import { isUnlocked, unlock } from '@/lib/access';
import {
  cleanAmount,
  cleanChanges,
  cleanMoulineAmounts,
  cleanName,
  cleanNeeds,
  isId,
} from '@/lib/clean';
import {
  createProject,
  removeProject,
  saveMoulineAmounts,
  saveProjectChanges,
  saveProjectStatus,
  saveProjectThreads,
  saveThreadAmount,
} from '@/lib/data';
import { projectStatuses } from '@/lib/project-status';
import { forgetTries, mayTry } from '@/lib/tries';
import {
  ActionResult,
  ProjectChanges,
  SaveMode,
  ThreadNeed,
} from '@/lib/types';

const locked: ActionResult = {
  ok: false,
  message:
    'This is locked. Reload the page, then press the lock at the top to enter your passcode.',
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

export async function unlockStash(form: FormData): Promise<ActionResult> {
  // Vercel sets this header itself, so a visitor can't choose their address.
  const address =
    (await headers()).get('x-forwarded-for')?.split(',')[0].trim() ?? '';
  if (!mayTry(address)) {
    return {
      ok: false,
      message: 'Too many tries. Wait 15 minutes, then try again.',
    };
  }
  // Slow down guessing.
  await new Promise((resolve) => setTimeout(resolve, 600));
  const ok = await unlock(String(form.get('passcode') ?? ''));
  if (!ok) return { ok, message: 'That passcode isn’t right.' };
  forgetTries(address);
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
  const clean = cleanMoulineAmounts(amounts);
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
  const clean = cleanChanges(changes);
  if (!clean.name) return nameless;
  try {
    const found = await saveProjectChanges(id, clean);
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
