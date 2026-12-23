import { hexOf, labelOf } from '@/lib/dmc';

import styles from './skein.module.scss';

interface SkeinProps {
  code: string;
  // For a thread outside the DMC table: any CSS colour or gradient
  paint?: string;
  owned?: boolean;
  size?: 'card' | 'small' | 'large';
}

// A thread drawn as a skein with its paper band. Pale when not owned.
const Skein = ({ code, paint, owned = true, size = 'card' }: SkeinProps) => (
  <span
    className={`${styles.skein} ${styles[size]} ${owned ? '' : styles.pale}`}
    style={{ '--thread': paint ?? hexOf(code) } as React.CSSProperties}
  >
    <span className={styles.band}>{labelOf(code)}</span>
  </span>
);

export default Skein;
