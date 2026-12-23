import assert from 'node:assert/strict';
import { test } from 'node:test';

import { sampleData } from '@/lib/demo/sample';
import {
  projectDetails,
  projectSummaries,
  withMoulineAmounts,
  withNewProject,
  withProjectChanges,
} from '@/lib/demo/store';
import { projectStatuses } from '@/lib/project-status';
import { byLabel, ownedMouline } from '@/lib/utils';

test('the sample shows threads to buy, a full project and an empty one', () => {
  const list = projectSummaries(sampleData());
  assert.ok(list.every(({ status }) => status in projectStatuses));
  assert.ok(list.some(({ missing }) => missing > 0));
  assert.ok(list.some(({ total, missing }) => total > 0 && !missing));
  assert.ok(list.some(({ total }) => total === 0));
});

test('importing adds, or replaces only the stranded cotton', () => {
  const data = sampleData();
  const before = ownedMouline(data.threads);

  const added = withMoulineAmounts(data, { 310: 2, 3705: 1 }, 'add').threads;
  assert.deepEqual(ownedMouline(added), {
    ...before,
    310: before[310] + 2,
    3705: 1,
  });

  const replaced = withMoulineAmounts(data, { 310: 1 }, 'replace').threads;
  assert.deepEqual(ownedMouline(replaced), { 310: 1 });
  const etoile = (threads: typeof replaced) =>
    threads.filter(({ collection }) => collection === 'Étoile');
  assert.deepEqual(etoile(replaced), etoile(data.threads));

  // The original is untouched.
  assert.deepEqual(data, sampleData());
});

test('importing puts other threads in their own collections', () => {
  const amounts = (threads: ReturnType<typeof sampleData>['threads']) =>
    threads
      .filter(({ number }) => ['90', 'E168', 'S367'].includes(number))
      .map(({ collection, number, amount }) => [collection, number, amount]);

  const first = withMoulineAmounts(
    sampleData(),
    { 90: 1, E168: 2, S367: 1 },
    'replace',
  );
  assert.deepEqual(amounts(first.threads), [
    ['Variegated', '90', 1],
    ['Light Effects', 'E168', 2],
    ['Mouliné Satin', 'S367', 1],
  ]);

  // Only the collections on the list are cleared.
  const second = withMoulineAmounts(first, { 310: 1, E321: 1 }, 'replace');
  assert.deepEqual(amounts(second.threads), [
    ['Variegated', '90', 1],
    ['Light Effects', 'E168', 0],
    ['Mouliné Satin', 'S367', 1],
  ]);
});

test('a new project can be edited', () => {
  const { id, data } = withNewProject(sampleData(), 'Test', [
    { code: '310', skeins: 1 },
    { code: '3705', skeins: 2 },
  ]);
  const [black, melon] = projectDetails(data, id)!.threads;
  assert.deepEqual([melon.number, melon.amount, melon.needed], ['3705', 0, 2]);

  const edited = withProjectChanges(data, id, {
    name: 'Renamed',
    changed: [{ id: melon.id, skeins: 5 }],
    removed: [black.id],
    added: [{ code: '321', skeins: 1 }],
  });
  const project = projectDetails(edited, id)!;
  assert.equal(project.name, 'Renamed');
  assert.deepEqual(
    project.threads.map(({ number, needed }) => [number, needed]),
    [
      ['3705', 5],
      ['321', 1],
    ],
  );
});

test('project threads are listed by number, then by name', () => {
  const labels = ['3371', 'BLANC', '310', '01', '939'];
  assert.deepEqual(
    labels
      .map((label) => ({ label }))
      .sort(byLabel)
      .map(({ label }) => label),
    ['01', '310', '939', '3371', 'BLANC'],
  );
});
