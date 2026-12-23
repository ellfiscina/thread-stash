'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import styles from './demo.module.scss';

// Says what is made up on this page. The calculators use no data, so they
// look the same as outside the demo.
const DemoNote = ({ unlocked }: { unlocked: boolean }) => {
  const pathname = usePathname();
  if (pathname.startsWith('/demo/calculators')) return null;

  return (
    <p className={styles.note}>
      {pathname.startsWith('/demo/simplify') ? (
        <span>
          Your pattern is checked against a <strong>made-up stash</strong>, and
          projects you save here go away when you reload.
        </span>
      ) : (
        <span>
          <strong>This is a demo.</strong> The threads and projects are made up.
          Change anything you like: it stays in your browser and resets when you
          reload.
        </span>
      )}
      {unlocked && <Link href='/threads'>Go to your stash</Link>}
    </p>
  );
};

export default DemoNote;
