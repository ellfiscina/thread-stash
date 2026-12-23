'use client';

import { createContext, useContext } from 'react';

import * as actions from '@/app/actions';

// Everything a screen can change. The demo gives its own versions, which must
// cover all of these, so that nothing there reaches the server.
export type StashActions = Omit<typeof actions, 'unlockStash'>;

const StashActionsContext = createContext<StashActions>(actions);

export const StashActionsProvider = StashActionsContext.Provider;

export const useStashActions = () => useContext(StashActionsContext);
