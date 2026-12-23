'use client';

import {
  faCalculator,
  faLayerGroup,
  faPalette,
  faWandMagicSparkles,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import Unlock from '@/components/unlock';
import { useBase } from '@/lib/use-base';

import styles from './nav.module.scss';
import SpoolIcon from './spool-icon';

interface NavProps {
  unlocked: boolean;
  hasPasscode: boolean;
}

const tabs = [
  { name: 'Stash', href: '/threads', icon: faPalette },
  { name: 'Projects', href: '/projects', icon: faLayerGroup },
  { name: 'Simplify', href: '/simplify', icon: faWandMagicSparkles },
  { name: 'Calculators', href: '/calculators', icon: faCalculator },
];

const Nav = ({ unlocked, hasPasscode }: NavProps) => {
  const pathname = usePathname();
  // Inside the demo, the tabs stay in the demo.
  const base = useBase();

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href={`${base}/threads`} className={styles.logo}>
          <SpoolIcon />
          <span>Thread Stash</span>
        </Link>
        <nav aria-label='Main navigation' className={styles.nav}>
          <ul className={styles.tabs}>
            {tabs.map((tab) => (
              <li key={tab.href}>
                <Link
                  href={`${base}${tab.href}`}
                  className={styles.tab}
                  aria-current={
                    pathname.startsWith(`${base}${tab.href}`)
                      ? 'page'
                      : undefined
                  }
                >
                  <FontAwesomeIcon icon={tab.icon} />
                  <span>{tab.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {!unlocked && <Unlock ready={hasPasscode} className={styles.lock} />}
      </div>
    </header>
  );
};

export default Nav;
