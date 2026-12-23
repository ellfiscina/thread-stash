import Skein from '@/components/skein';
import { DMC, labelOf } from '@/lib/dmc';
import { standIns } from '@/lib/pattern/stash';
import { closeness } from '@/lib/pattern/words';

import styles from './stash.module.scss';

interface ThreadCardProps {
  code: string;
  amounts: Record<string, number>;
  onPick: (code: string) => void;
  onSave: (code: string, amount: number) => void;
  // Shown instead of the amount controls while editing is locked
  children?: React.ReactNode;
}

const ThreadCard = ({
  code,
  amounts,
  onPick,
  onSave,
  children,
}: ThreadCardProps) => {
  const amount = amounts[code] ?? 0;
  const mine = Object.keys(amounts).filter((key) => amounts[key] > 0);
  const close = (
    standIns(code, mine, [], 4) as { k: string; d: number }[]
  ).filter(({ d }) => d < 9);

  return (
    <>
      <Skein code={code} size='large' />
      <h2 className='mt-3 mb-1'>
        {labelOf(code)} {DMC[code][1]}
      </h2>
      {children || (
        <div className={styles.stepper}>
          <button
            type='button'
            className='btn btn-quiet'
            aria-label='One skein fewer'
            disabled={!amount}
            onClick={() => onSave(code, amount - 1)}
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
            onClick={() => onSave(code, amount + 1)}
          >
            +
          </button>
        </div>
      )}
      <h3 className='mt-4'>Close colours you own</h3>
      {close.length ? (
        <ul className='rows'>
          {close.map(({ k, d }) => (
            <li key={k}>
              <button
                type='button'
                className={styles.near}
                onClick={() => onPick(k)}
              >
                <Skein code={k} size='small' />
                <span>
                  {DMC[k][1]}
                  <span className='soft d-block'>{closeness(d)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className='soft mb-0'>Nothing in your stash is close to this one.</p>
      )}
    </>
  );
};

export default ThreadCard;
