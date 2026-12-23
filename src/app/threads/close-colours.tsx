import Skein from '@/components/skein';
import { DMC } from '@/lib/dmc';
import { standIns } from '@/lib/pattern/stash';
import { closeness } from '@/lib/pattern/words';

import styles from './stash.module.scss';

interface CloseColoursProps {
  code: string;
  amounts: Record<string, number>;
  onPick: (code: string) => void;
}

const CloseColours = ({ code, amounts, onPick }: CloseColoursProps) => {
  const mine = Object.keys(amounts).filter((key) => amounts[key] > 0);
  const close = (
    standIns(code, mine, [], 4) as { k: string; d: number }[]
  ).filter(({ d }) => d < 9);

  return (
    <>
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

export default CloseColours;
