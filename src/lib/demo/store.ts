import { MAX_SKEINS } from '../clean';
import { codeOf, DMC, hexOf } from '../dmc';
import {
  Project,
  ProjectChanges,
  ProjectDetails,
  ProjectSummary,
  SaveMode,
  ThreadList,
  ThreadNeed,
} from '../types';
import { isMouline } from '../utils';

// The demo's stand-in for the database. Each function mirrors the one with a
// similar name in data.ts, but takes the data and returns a changed copy.

interface DemoProject extends Project {
  needs: { threadId: number; needed: number }[];
}

export interface DemoData {
  threads: ThreadList[];
  // Newest first
  projects: DemoProject[];
}

const nextId = (items: { id: number }[]) =>
  Math.max(0, ...items.map(({ id }) => id)) + 1;

const findMouline = (threads: ThreadList[], code: string) =>
  threads.find(
    (thread) => isMouline(thread.collection) && codeOf(thread.number) === code,
  );

const newThread = (
  threads: ThreadList[],
  code: string,
  amount: number,
): ThreadList => ({
  id: nextId(threads),
  number: code,
  name: DMC[code][1],
  color: hexOf(code),
  is_discontinued: false,
  amount,
  collection_id: 1,
  collection: 'Mouliné',
});

// ── Reading ──

export const projectSummaries = (data: DemoData): ProjectSummary[] =>
  data.projects.map(({ needs, ...project }) => ({
    ...project,
    total: needs.length,
    missing: needs.filter(({ threadId, needed }) => {
      const owned = data.threads.find(({ id }) => id === threadId)?.amount;
      return (owned ?? 0) < needed;
    }).length,
  }));

export const projectDetails = (
  data: DemoData,
  id: number,
): ProjectDetails | undefined => {
  const found = data.projects.find((project) => project.id === id);
  if (!found) return undefined;
  const { needs, ...project } = found;
  return {
    ...project,
    threads: needs.flatMap(({ threadId, needed }) => {
      const thread = data.threads.find((item) => item.id === threadId);
      if (!thread) return [];
      const { id, number, name, amount } = thread;
      return [{ id, number, name, amount, needed }];
    }),
  };
};

// ── Changes ──

export const withThreadAmount = (
  data: DemoData,
  id: number,
  amount: number,
): DemoData => ({
  ...data,
  threads: data.threads.map((thread) =>
    thread.id === id ? { ...thread, amount } : thread,
  ),
});

export const withMoulineAmounts = (
  data: DemoData,
  amounts: Record<string, number>,
  mode: SaveMode,
): DemoData => {
  const threads = data.threads.map((thread) =>
    mode === 'replace' && isMouline(thread.collection)
      ? { ...thread, amount: 0 }
      : { ...thread },
  );
  for (const [code, amount] of Object.entries(amounts)) {
    const thread = findMouline(threads, code);
    if (thread) {
      thread.amount =
        mode === 'add' ? Math.min(MAX_SKEINS, thread.amount + amount) : amount;
    } else if (amount > 0) {
      threads.push(newThread(threads, code, amount));
    }
  }
  return { ...data, threads };
};

// Puts threads on a project. One that is already there gets the new amount.
export const withProjectThreads = (
  data: DemoData,
  projectId: number,
  added: ThreadNeed[],
): DemoData => {
  const threads = [...data.threads];
  const wanted = new Map<number, number>();
  for (const { code, skeins } of added) {
    let thread = findMouline(threads, code);
    if (!thread) {
      thread = newThread(threads, code, 0);
      threads.push(thread);
    }
    wanted.set(thread.id, skeins);
  }
  return {
    threads,
    projects: data.projects.map((project) => {
      if (project.id !== projectId) return project;
      const needs = new Map(
        project.needs.map(({ threadId, needed }) => [threadId, needed]),
      );
      wanted.forEach((needed, threadId) => needs.set(threadId, needed));
      return {
        ...project,
        needs: Array.from(needs, ([threadId, needed]) => ({
          threadId,
          needed,
        })),
      };
    }),
  };
};

export const withNewProject = (
  data: DemoData,
  name: string,
  needs: ThreadNeed[],
) => {
  const id = nextId(data.projects);
  const project: DemoProject = {
    id,
    name,
    status: 'to-do',
    created_at: new Date().toISOString(),
    needs: [],
  };
  const projects = [project, ...data.projects];
  return { id, data: withProjectThreads({ ...data, projects }, id, needs) };
};

export const hasProject = (data: DemoData, id: number) =>
  data.projects.some((project) => project.id === id);

export const withProjectChanges = (
  data: DemoData,
  id: number,
  { name, changed, removed, added }: ProjectChanges,
): DemoData => {
  const skeins = new Map(changed.map((thread) => [thread.id, thread.skeins]));
  const projects = data.projects.map((project) =>
    project.id === id
      ? {
          ...project,
          name,
          needs: project.needs
            .filter(({ threadId }) => !removed.includes(threadId))
            .map(({ threadId, needed }) => ({
              threadId,
              needed: skeins.get(threadId) ?? needed,
            })),
        }
      : project,
  );
  return withProjectThreads({ ...data, projects }, id, added);
};

export const withProjectStatus = (
  data: DemoData,
  id: number,
  status: string,
): DemoData => ({
  ...data,
  projects: data.projects.map((project) =>
    project.id === id ? { ...project, status } : project,
  ),
});

export const withoutProject = (data: DemoData, id: number): DemoData => ({
  ...data,
  projects: data.projects.filter((project) => project.id !== id),
});
