import type { Metadata } from 'next';
import Link from 'next/link';

import styles from './demo.module.scss';
import DemoProvider from './demo-provider';

export const metadata: Metadata = {
  title: 'Thread Stash demo',
  description: 'Try Thread Stash with made-up threads and projects',
};

const DemoLayout = ({ children }: { children: React.ReactNode }) => (
  <>
    <p className={styles.note}>
      <span>
        <strong>This is a demo.</strong> The threads and projects are made up.
        Change anything you like: it stays in your browser and resets when you
        reload.
      </span>
      <Link href='/simplify'>Leave the demo</Link>
    </p>
    <DemoProvider>{children}</DemoProvider>
  </>
);

export default DemoLayout;
