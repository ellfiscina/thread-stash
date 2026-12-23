'use client';

import { useRouter } from 'next/navigation';
import { createContext, useContext, useMemo, useRef, useState } from 'react';

import { StashActions, StashActionsProvider } from '@/components/stash-actions';
import {
  cleanAmount,
  cleanChanges,
  cleanMoulineAmounts,
  cleanName,
  cleanNeeds,
} from '@/lib/clean';
import { sampleData } from '@/lib/demo/sample';
import {
  DemoData,
  hasProject,
  withMoulineAmounts,
  withNewProject,
  withoutProject,
  withProjectChanges,
  withProjectStatus,
  withProjectThreads,
  withThreadAmount,
} from '@/lib/demo/store';
import { ActionResult } from '@/lib/types';

const DemoContext = createContext<DemoData | null>(null);

export const useDemo = () => {
  const data = useContext(DemoContext);
  if (!data) throw new Error('useDemo needs a DemoProvider around it.');
  return data;
};

const gone: ActionResult = {
  ok: false,
  message: 'That project no longer exists.',
};
const nameless: ActionResult = {
  ok: false,
  message: 'Give the project a name.',
};

// Holds the made-up data while someone is in the demo. Changes stay in the
// page's memory, so a reload brings the original data back.
const DemoProvider = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const [data, setData] = useState(sampleData);
  // The newest data, for a change that starts before the last one is drawn
  const latest = useRef(data);

  const actions = useMemo((): StashActions => {
    const save = (next: DemoData) => {
      latest.current = next;
      setData(next);
    };

    return {
      async setThreadAmount(id, amount) {
        save(withThreadAmount(latest.current, id, cleanAmount(amount)));
        return { ok: true };
      },
      async setMoulineAmounts(amounts, mode) {
        const clean = cleanMoulineAmounts(amounts);
        save(withMoulineAmounts(latest.current, clean, mode));
        return { ok: true };
      },
      async addProject(name, needs = []) {
        const title = cleanName(name);
        if (!title) return nameless;
        const made = withNewProject(latest.current, title, cleanNeeds(needs));
        save(made.data);
        return { ok: true, id: made.id };
      },
      async addProjectThreads(id, needs) {
        if (!hasProject(latest.current, id)) return gone;
        save(withProjectThreads(latest.current, id, cleanNeeds(needs)));
        return { ok: true, id };
      },
      async editProject(id, changes) {
        if (!hasProject(latest.current, id)) return gone;
        const clean = cleanChanges(changes);
        if (!clean.name) return nameless;
        save(withProjectChanges(latest.current, id, clean));
        return { ok: true };
      },
      async deleteProject(id) {
        save(withoutProject(latest.current, id));
        router.replace('/demo/projects');
        return { ok: true };
      },
      async setProjectStatus(id, status) {
        save(withProjectStatus(latest.current, id, status));
        return { ok: true };
      },
    };
  }, [router]);

  return (
    <DemoContext value={data}>
      <StashActionsProvider value={actions}>{children}</StashActionsProvider>
    </DemoContext>
  );
};

export default DemoProvider;
