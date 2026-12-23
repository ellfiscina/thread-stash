'use client';

import { createContext, useContext } from 'react';

import * as actions from '@/app/actions';
import { safely } from '@/lib/safely';

// Everything a screen can change. The demo gives its own versions, which must
// cover all of these, so that nothing there reaches the server.
export type StashActions = Omit<typeof actions, 'unlockStash'>;

const real: StashActions = {
  setThreadAmount: safely(actions.setThreadAmount),
  setMoulineAmounts: safely(actions.setMoulineAmounts),
  addProject: safely(actions.addProject),
  addProjectThreads: safely(actions.addProjectThreads),
  editProject: safely(actions.editProject),
  deleteProject: safely(actions.deleteProject),
  setProjectStatus: safely(actions.setProjectStatus),
};

const StashActionsContext = createContext<StashActions>(real);

export const StashActionsProvider = StashActionsContext.Provider;

export const useStashActions = () => useContext(StashActionsContext);
