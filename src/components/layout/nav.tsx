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

import { useBase } from '@/lib/use-base';

import styles from './nav.module.scss';

const tabs = [
  { name: 'Stash', href: '/threads', icon: faPalette },
  { name: 'Projects', href: '/projects', icon: faLayerGroup },
  { name: 'Simplify', href: '/simplify', icon: faWandMagicSparkles },
  { name: 'Calculators', href: '/calculators', icon: faCalculator },
];

const Nav = () => {
  const pathname = usePathname();
  // Inside the demo, the tabs stay in the demo.
  const base = useBase();

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href={`${base}/threads`} className={styles.logo}>
          Thread Stash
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
      </div>
    </header>
  );
};

export default Nav;
