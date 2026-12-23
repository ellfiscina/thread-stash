import { codeOf, collectionOf } from './dmc';
import { ProjectChanges, ThreadNeed } from './types';

// The most skeins one thread can have.
export const MAX_SKEINS = 999;

export const cleanAmount = (value: unknown) =>
  Math.min(MAX_SKEINS, Math.max(0, Math.round(Number(value)) || 0));

// A project needs at least one skein of each of its threads.
const cleanNeed = (value: unknown) => Math.max(1, cleanAmount(value));

export const cleanName = (value: unknown) => String(value).trim().slice(0, 120);

export const isId = (value: unknown) =>
  Number.isInteger(value) && Number(value) > 0;

export const cleanNeeds = (needs: ThreadNeed[]): ThreadNeed[] => {
  const merged = new Map<string, number>();
  for (const need of needs.slice(0, 500)) {
    const code = codeOf(need.code);
    if (code) {
      merged.set(code, (merged.get(code) ?? 0) + cleanNeed(need.skeins));
    }
  }
  return Array.from(merged, ([code, skeins]) => ({ code, skeins }));
};

export const cleanMoulineAmounts = (amounts: Record<string, number>) => {
  const clean: Record<string, number> = {};
  for (const [number, amount] of Object.entries(amounts).slice(0, 1000)) {
    const code = codeOf(number) ?? (collectionOf(number) && number);
    if (code) clean[code] = cleanAmount(amount);
  }
  return clean;
};

export const cleanChanges = (changes: ProjectChanges): ProjectChanges => ({
  name: cleanName(changes.name),
  changed: changes.changed
    .slice(0, 1000)
    .filter((thread) => isId(thread.id))
    .map((thread) => ({ id: thread.id, skeins: cleanNeed(thread.skeins) })),
  removed: changes.removed.slice(0, 1000).filter(isId),
  added: cleanNeeds(changes.added),
});
