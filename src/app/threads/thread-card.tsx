import Skein from '@/components/skein';
import { labelOf } from '@/lib/dmc';

import styles from './stash.module.scss';

interface ThreadCardProps {
  code: string;
  name: string;
  paint?: string;
  amount: number;
  // Why the last change didn't save
  message: string;
  onSave: (amount: number) => void;
  children?: React.ReactNode;
}

const ThreadCard = ({
  code,
  name,
  paint,
  amount,
  message,
  onSave,
  children,
}: ThreadCardProps) => (
  <>
    <Skein code={code} paint={paint} size='large' />
    <h2 className='mt-3 mb-1'>
      {labelOf(code)} {name}
    </h2>
    <div className={styles.stepper}>
      <button
        type='button'
        className='btn btn-quiet'
        aria-label='One skein fewer'
        disabled={!amount}
        onClick={() => onSave(amount - 1)}
      >
        −
      </button>
      <strong aria-live='polite'>
        {amount} {amount === 1 ? 'skein' : 'skeins'}
      </strong>
      <button
        type='button'
        className='btn btn-quiet'
        aria-label='One skein more'
        onClick={() => onSave(amount + 1)}
      >
        +
      </button>
    </div>
    <p className='warn-text mb-0' role='status'>
      {message}
    </p>
    {children}
  </>
);

export default ThreadCard;
