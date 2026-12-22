'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import styles from './nav.module.scss';

const SpoolIcon = () => (
  <svg width='40' height='40' viewBox='0 0 46 46' aria-hidden='true'>
    <rect x='4' y='12' width='38' height='22' rx='11' fill='#5a7a5b' />
    <path
      d='M9 16q4 7 0 14M15 14q4 9 0 18M31 14q-4 9 0 18M37 16q-4 7 0 14'
      stroke='#fff'
      strokeOpacity='.45'
      strokeWidth='1.6'
      fill='none'
    />
    <rect x='18' y='11' width='10' height='24' rx='2' fill='#fff' />
    <path
      d='M20.5 20l5 6M25.5 20l-5 6'
      stroke='#5a7a5b'
      strokeWidth='2'
      strokeLinecap='round'
    />
  </svg>
);

const Nav = () => {
  const pathname = usePathname();

  const tabs = [
    { name: 'Threads', href: '/threads' },
    { name: 'Projects', href: '/projects' },
    { name: 'Tools', href: '/fabric-calculator' },
  ];

  const isActive = (href: string) => {
    if (href === '/fabric-calculator') {
      return pathname.includes('calculator');
    }
    return pathname === href;
  };

  return (
    <header className={styles.header}>
      <div className='container'>
        <div className={styles.headerInner}>
          <Link href='/' className={styles.logo}>
            <SpoolIcon />
            <span className={styles.logoText}>Thread Stash</span>
          </Link>
          <Link href='/threads' className={styles.addBtn}>
            + Add thread
          </Link>
        </div>
        <nav aria-label='Main navigation'>
          <ul className={styles.tabs}>
            {tabs.map((tab) => (
              <li key={tab.name}>
                <Link
                  href={tab.href}
                  className={`${styles.tab} ${isActive(tab.href) ? styles.active : ''}`}
                >
                  {tab.name}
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
