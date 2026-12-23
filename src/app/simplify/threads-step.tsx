'use client';

import { useMemo, useState } from 'react';

import CopyList from '@/components/copy-list';
import { DMC, labelOf } from '@/lib/dmc';
import { closestPairs } from '@/lib/pattern/model';
import { autoStandIns, standIns } from '@/lib/pattern/stash';
import { Chart, Simplified, Swaps } from '@/lib/pattern/types';
import { closeness } from '@/lib/pattern/words';

import styles from './simplify.module.scss';
import Symbol from './symbol';

interface ThreadsStepProps {
  chart: Chart;
  result: Simplified;
  owned: Record<string, number>;
  // False for a visitor, who can't see what is in the stash
  unlocked: boolean;
  swaps: Swaps;
  kept: Set<number>;
  onSwaps: (swaps: Swaps) => void;
  onKeep: (id: number, on: boolean) => void;
}

interface StandIn {
  k: string;
  d: number;
  // Another thread in this pattern it would be confused with
  clash?: string | null;
}

const limits = [
  { value: 2, label: 'nearly identical' },
  { value: 5, label: 'close, a small difference' },
  { value: 9, label: 'similar, a visible difference' },
];

const ThreadsStep = ({
  chart,
  result,
  owned,
  unlocked,
  swaps,
  kept,
  onSwaps,
  onKeep,
}: ThreadsStepProps) => {
  const [limit, setLimit] = useState(5);
  const [message, setMessage] = useState('');
  const pairs = useMemo(() => closestPairs(chart, 8), [chart]);
  const mine = Object.keys(owned);
  const { colors } = chart;
  const { list, count, joined } = result;
  const numbered = list.filter((id) => colors[id].code);
  const missing = numbered.filter((id) => !owned[colors[id].code!]);
  const toBuy = missing.filter((id) => !swaps[id]);
  const name = (id: number) => {
    const { code } = colors[id];
    return code ? `DMC ${labelOf(code)}` : 'No number';
  };

  const replaceAll = () => {
    const used = [...new Set(numbered.map((id) => colors[id].code!))];
    const wanted = [...new Set(missing.map((id) => colors[id].code!))];
    const found = autoStandIns(wanted, mine, used, limit) as Record<
      string,
      string
    >;
    const next: Swaps = {};
    for (const id of missing) {
      if (found[colors[id].code!]) next[id] = found[colors[id].code!];
    }
    const done = Object.keys(next).length;
    onSwaps(next);
    setMessage(
      done === missing.length
        ? `All ${done} replaced. Compare the real skeins before you start.`
        : `${done} replaced. Nothing you own is close enough for the other ${missing.length - done}.`,
    );
  };

  return (
    <>
      <p className='lead-note'>
        The new pattern uses {list.length}{' '}
        {list.length === 1 ? 'colour' : 'colours'}.{' '}
        {!unlocked &&
          'Enter your passcode in step 3 to check them against your stash.'}
        {unlocked &&
          numbered.length > 0 &&
          (missing.length
            ? `You own ${numbered.length - missing.length} of ${numbered.length}.`
            : 'You own them all.')}
      </p>
      {missing.length > 0 && (
        <div className='panel mb-3'>
          {mine.length > 0 && (
            <>
              <label htmlFor='limit' className='form-label'>
                Replace the {missing.length} you don’t have with ones you own
                that are
              </label>
              <select
                id='limit'
                className='form-select'
                value={limit}
                onChange={(event) => setLimit(Number(event.target.value))}
              >
                {limits.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </>
          )}
          <div className='d-flex flex-wrap gap-2 mt-3'>
            {mine.length > 0 && (
              <button
                type='button'
                className='btn btn-primary'
                onClick={replaceAll}
              >
                Replace them
              </button>
            )}
            {Object.keys(swaps).length > 0 && (
              <button
                type='button'
                className='btn btn-quiet'
                onClick={() => {
                  onSwaps({});
                  setMessage('');
                }}
              >
                Undo
              </button>
            )}
            {toBuy.length > 0 && (
              <CopyList
                text={toBuy
                  .map((id) => `${name(id)} ${DMC[colors[id].code!][1]}`)
                  .join('\n')}
              />
            )}
          </div>
          <p className='mb-0 mt-2' role='status'>
            {message}
          </p>
        </div>
      )}

      <ul className='rows'>
        {list.map((id) => {
          const { code } = colors[id];
          const need = code && !owned[code];
          const others = list
            .filter((other) => other !== id)
            .map((other) => swaps[other] ?? colors[other].code)
            .filter(Boolean) as string[];
          const near = need
            ? (standIns(code, mine, others, 6) as StandIn[])
            : [];
          const chosen =
            need && swaps[id]
              ? (standIns(code, [swaps[id]], others, 1) as StandIn[])[0]
              : null;
          if (chosen && !near.some(({ k }) => k === chosen.k)) {
            near.push(chosen);
          }
          return (
            <li key={id} className={styles.row}>
              <Symbol colour={colors[id]} swaps={swaps} />
              <div>
                <strong>
                  {name(id)} {code && DMC[code][1]}
                </strong>
                <span className='soft d-block'>
                  {count[id].toLocaleString('en')} stitches
                  {code && owned[code] > 0 && ', in your stash'}
                  {unlocked && need && !near.length && ', not in your stash'}
                </span>
                {need && near.length > 0 && (
                  <select
                    className='form-select mt-2'
                    aria-label={`Replacement for ${name(id)}`}
                    value={swaps[id] ?? ''}
                    onChange={(event) => {
                      const next = { ...swaps };
                      if (event.target.value) next[id] = event.target.value;
                      else delete next[id];
                      onSwaps(next);
                    }}
                  >
                    <option value=''>Not in your stash: buy it</option>
                    {near.map(({ k, d }) => (
                      <option key={k} value={k}>
                        Use my {labelOf(k)} {DMC[k][1]}:{' '}
                        {closeness(d).toLowerCase()}
                      </option>
                    ))}
                  </select>
                )}
                {chosen?.clash && (
                  <span className='warn-text d-block mt-1'>
                    {chosen.clash === chosen.k
                      ? 'Also used elsewhere in this pattern, so those two areas become one colour.'
                      : `Hard to tell from DMC ${labelOf(chosen.clash)}, which this pattern also uses.`}
                  </span>
                )}
                {joined[id].map((other) => (
                  <div key={other} className={styles.joined}>
                    <Symbol colour={colors[other]} />
                    <span>{name(other)} was joined into this colour</span>
                    <button
                      type='button'
                      className='btn btn-quiet'
                      aria-label={`Undo, keep ${name(other)} as its own colour`}
                      onClick={() => onKeep(other, true)}
                    >
                      Undo
                    </button>
                  </div>
                ))}
                {kept.has(id) && (
                  <div className={styles.joined}>
                    <span>You chose to leave this colour alone</span>
                    <button
                      type='button'
                      className='btn btn-quiet'
                      onClick={() => onKeep(id, false)}
                    >
                      Allow changes
                    </button>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {pairs.length > 0 && (
        <details>
          <summary>Which colours in the original look alike?</summary>
          <ul className='rows'>
            {pairs.map(({ a, b, difference }) => (
              <li key={`${a}-${b}`} className='d-flex align-items-center gap-2'>
                <Symbol colour={colors[a]} />
                <Symbol colour={colors[b]} />
                <span className='ms-2'>
                  {name(a)} and {name(b)}
                  <span className='soft d-block'>{closeness(difference)}</span>
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
};

export default ThreadsStep;
