'use server';

import { revalidatePath } from 'next/cache';

import { canEdit, unlock } from '@/lib/access';
import {
  createProject,
  MAX_SKEINS,
  saveMoulineAmounts,
  saveProjectStatus,
  saveThreadAmount,
} from '@/lib/data';
import { codeOf } from '@/lib/dmc';
import { projectStatuses } from '@/lib/project-status';
import { ActionResult, SaveMode, ThreadNeed } from '@/lib/types';

const locked: ActionResult = {
  ok: false,
  message: 'Unlock editing with your passcode first.',
};
const failed: ActionResult = {
  ok: false,
  message: 'That didn’t save. Check your connection and try again.',
};

const cleanAmount = (value: unknown) =>
  Math.min(MAX_SKEINS, Math.max(0, Math.round(Number(value)) || 0));

export async function unlockEditing(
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
  if (!(await canEdit())) return locked;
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
  if (!(await canEdit())) return locked;
  if (!['set', 'add', 'replace'].includes(mode)) return failed;
  const clean: Record<string, number> = {};
  for (const [number, amount] of Object.entries(amounts).slice(0, 1000)) {
    const code = codeOf(number);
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
  if (!(await canEdit())) return locked;
  const title = String(name).trim().slice(0, 120);
  if (!title) return { ok: false, message: 'Give the project a name.' };
  const merged = new Map<string, number>();
  for (const need of needs.slice(0, 500)) {
    const code = codeOf(need.code);
    if (code) {
      const skeins = Math.max(1, cleanAmount(need.skeins));
      merged.set(code, (merged.get(code) ?? 0) + skeins);
    }
  }
  try {
    const id = await createProject(
      title,
      Array.from(merged, ([code, skeins]) => ({ code, skeins })),
    );
    revalidatePath('/', 'layout');
    return { ok: true, id };
  } catch {
    return failed;
  }
}

export async function setProjectStatus(
  id: number,
  status: string,
): Promise<ActionResult> {
  if (!(await canEdit())) return locked;
  if (!(status in projectStatuses)) return failed;
  try {
    await saveProjectStatus(Number(id), status);
  } catch {
    return failed;
  }
  revalidatePath('/', 'layout');
  return { ok: true };
}
