import { Thread, ThreadList } from './types';

export const groupedByCollection = (threads: ThreadList[]) => {
  const map = new Map<string, Thread[]>();

  for (const thread of threads) {
    const key = thread.collection;
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key)!.push(thread);
  }

  return Array.from(map, ([collection, threads]) => ({
    collection,
    threads,
  }));
};
