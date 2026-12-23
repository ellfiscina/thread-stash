import { DMC, hexOf } from '../dmc';
import { ThreadList } from '../types';
import { DemoData } from './store';

// Made-up data for the public demo. None of it comes from the database.

// DMC number and skeins owned
const mouline: [string, number][] = [
  ['BLANC', 4],
  ['ECRU', 3],
  ['310', 6],
  ['318', 1],
  ['414', 2],
  ['762', 1],
  ['3865', 2],
  ['150', 1],
  ['309', 1],
  ['321', 2],
  ['498', 1],
  ['760', 1],
  ['761', 2],
  ['3713', 1],
  ['3831', 1],
  ['720', 2],
  ['721', 1],
  ['722', 1],
  ['740', 1],
  ['922', 2],
  ['743', 1],
  ['744', 2],
  ['745', 1],
  ['3821', 1],
  ['3823', 1],
  ['319', 1],
  ['320', 2],
  ['368', 3],
  ['369', 1],
  ['500', 1],
  ['502', 2],
  ['503', 1],
  ['3346', 1],
  ['3347', 2],
  ['3348', 1],
  ['336', 2],
  ['823', 1],
  ['931', 1],
  ['932', 2],
  ['3750', 1],
  ['3752', 1],
  ['208', 1],
  ['209', 2],
  ['211', 1],
  ['333', 1],
  ['3743', 1],
  ['433', 2],
  ['435', 1],
  ['437', 1],
  ['738', 2],
  ['739', 1],
  ['801', 1],
  ['898', 2],
  ['3371', 3],
];

const etoile: [string, string, number][] = [
  ['C310', 'Black', 1],
  ['C321', 'Red', 2],
  ['C725', 'Topaz', 1],
  ['C3865', 'Winter White', 2],
];

// Name, status, and the DMC number and skeins of each thread needed
const projects: [string, string, [string, number][]][] = [
  [
    'Fox in autumn leaves',
    'doing',
    [
      ['720', 2],
      ['721', 2],
      ['722', 1],
      ['922', 1],
      ['3371', 1],
      ['3865', 1],
      ['919', 1],
      ['3853', 1],
      ['435', 1],
      ['3346', 1],
    ],
  ],
  [
    'Kitchen herb sampler',
    'doing',
    [
      ['319', 1],
      ['320', 1],
      ['368', 2],
      ['3347', 1],
      ['3348', 1],
      ['ECRU', 1],
      ['433', 1],
    ],
  ],
  [
    'Lavender wreath',
    'to-do',
    [
      ['208', 1],
      ['209', 2],
      ['210', 2],
      ['211', 1],
      ['333', 1],
      ['502', 1],
      ['503', 2],
      ['3042', 1],
    ],
  ],
  ['Christmas ornaments', 'to-do', []],
  [
    'Moon and moths',
    'done',
    [
      ['823', 1],
      ['336', 1],
      ['3750', 1],
      ['932', 1],
      ['3752', 1],
      ['3823', 1],
      ['BLANC', 1],
    ],
  ],
];

const thread = (code: string, amount: number) => ({
  number: code,
  name: DMC[code][1],
  color: hexOf(code),
  is_discontinued: false,
  amount,
  collection_id: 1,
  collection: 'Mouliné',
});

export const sampleData = (): DemoData => {
  const owned = new Map(mouline);
  // Like the real stash, it also holds threads that a project needs and
  // nobody owns yet.
  for (const [code] of projects.flatMap(([, , needs]) => needs)) {
    if (!owned.has(code)) owned.set(code, 0);
  }
  const threads: ThreadList[] = [
    ...Array.from(owned, ([code, amount]) => thread(code, amount)),
    ...etoile.map(([number, name, amount]) => ({
      number,
      name,
      color: '',
      is_discontinued: false,
      amount,
      collection_id: 2,
      collection: 'Étoile',
    })),
  ].map((item, i) => ({ ...item, id: i + 1 }));

  return {
    threads,
    projects: projects.map(([name, status, needs], i) => ({
      id: i + 1,
      name,
      status,
      created_at: '2026-01-01',
      needs: needs.map(([code, needed]) => ({
        threadId: threads.find(({ number }) => number === code)!.id,
        needed,
      })),
    })),
  };
};
