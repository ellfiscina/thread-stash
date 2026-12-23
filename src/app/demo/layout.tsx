import type { Metadata } from 'next';

import { isUnlocked } from '@/lib/access';

import DemoNote from './demo-note';
import DemoProvider from './demo-provider';

export const metadata: Metadata = {
  title: 'Thread Stash demo',
  description: 'Try Thread Stash with made-up threads and projects',
};

const DemoLayout = async ({ children }: { children: React.ReactNode }) => (
  <>
    <DemoNote unlocked={await isUnlocked()} />
    <DemoProvider>{children}</DemoProvider>
  </>
);

export default DemoLayout;
