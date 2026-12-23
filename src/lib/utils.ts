import { codeOf } from './dmc';
import { ThreadList } from './types';

export const isMouline = (collection: string | null) =>
  /^moulin/i.test(collection ?? '');

// Skeins owned of each DMC stranded cotton colour.
export const ownedMouline = (threads: ThreadList[]) => {
  const owned: Record<string, number> = {};
  for (const thread of threads) {
    const code = isMouline(thread.collection) && codeOf(thread.number);
    if (code && thread.amount > 0) {
      owned[code] = (owned[code] ?? 0) + thread.amount;
    }
  }
  return owned;
};

export const otherCollections = (threads: ThreadList[]) => {
  const groups = new Map<string, ThreadList[]>();
  for (const thread of threads) {
    if (isMouline(thread.collection) && codeOf(thread.number)) continue;
    const key = thread.collection ?? 'Other';
    groups.set(key, [...(groups.get(key) ?? []), thread]);
  }
  return Array.from(groups, ([collection, items]) => ({ collection, items }));
};
