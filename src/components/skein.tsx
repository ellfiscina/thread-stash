import { hexOf, labelOf } from '@/lib/dmc';

import styles from './skein.module.scss';

interface SkeinProps {
  code: string;
  owned?: boolean;
  size?: 'card' | 'small' | 'large';
}

// A DMC colour drawn as a skein with its paper band. Pale when not owned.
const Skein = ({ code, owned = true, size = 'card' }: SkeinProps) => (
  <span
    className={`${styles.skein} ${styles[size]} ${owned ? '' : styles.pale}`}
    style={{ '--thread': hexOf(code) } as React.CSSProperties}
  >
    <span className={styles.band}>{labelOf(code)}</span>
  </span>
);

export default Skein;
