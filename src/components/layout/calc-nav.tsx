import Link from 'next/link';

import styles from './calc-nav.module.scss';

interface CalcNavProps {
  active: 'fabric' | 'floss';
}

const CalcNav = ({ active }: CalcNavProps) => (
  <div className={styles.calcNav}>
    <div className='container'>
      <div className={styles.pills}>
        <Link
          href='/fabric-calculator'
          className={`${styles.pill} ${active === 'fabric' ? styles.active : ''}`}
        >
          Fabric dimensions
        </Link>
        <Link
          href='/floss-calculator'
          className={`${styles.pill} ${active === 'floss' ? styles.active : ''}`}
        >
          Floss use
        </Link>
      </div>
    </div>
  </div>
);

export default CalcNav;
