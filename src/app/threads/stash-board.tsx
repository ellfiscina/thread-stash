'use client';

import { useMemo, useOptimistic, useState, useTransition } from 'react';

import { setMoulineAmounts, setThreadAmount } from '@/app/actions';
import Sheet from '@/components/sheet';
import Skein from '@/components/skein';
import Unlock from '@/components/unlock';
import { DMC, labelOf } from '@/lib/dmc';
import { ThreadList } from '@/lib/types';

import ImportList from './import-list';
import styles from './stash.module.scss';
import ThreadCard from './thread-card';

type Show = 'all' | 'mine' | 'missing';

interface StashBoardProps {
  owned: Record<string, number>;
  others: { collection: string; items: ThreadList[] }[];
  families: { name: string; codes: string[] }[];
  editable: boolean;
  unlockable: boolean;
}

const options: { value: Show; label: string }[] = [
  { value: 'all', label: 'All colours' },
  { value: 'mine', label: 'Mine' },
  { value: 'missing', label: 'Not mine' },
];

const StashBoard = ({
  owned,
  others,
  families,
  editable,
  unlockable,
}: StashBoardProps) => {
  const [show, setShow] = useState<Show>(
    Object.keys(owned).length ? 'mine' : 'all',
  );
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [, startSaving] = useTransition();
  const [amounts, setAmounts] = useOptimistic(
    owned,
    (now, change: Record<string, number>) => ({ ...now, ...change }),
  );

  const text = query.trim().toLowerCase();
  const groups = useMemo(
    () =>
      families
        .map((family) => ({
          ...family,
          codes: family.codes.filter((code) => {
            const mine = (amounts[code] ?? 0) > 0;
            if (show === 'mine' && !mine) return false;
            if (show === 'missing' && mine) return false;
            if (!text) return true;
            return /^\d+$/.test(text)
              ? labelOf(code).startsWith(text) || code.startsWith(text)
              : `${code} ${DMC[code][1]}`.toLowerCase().includes(text);
          }),
        }))
        .filter((family) => family.codes.length),
    [families, amounts, show, text],
  );
  const count =
    Object.values(amounts).filter((n) => n > 0).length +
    others.flatMap(({ items }) => items).filter(({ amount }) => amount > 0)
      .length;

  const save = (code: string, amount: number) =>
    startSaving(async () => {
      setAmounts({ [code]: amount });
      const result = await setMoulineAmounts({ [code]: amount }, 'set');
      setMessage(result.message ?? '');
    });

  const saveOther = (id: number, amount: number) =>
    startSaving(async () => {
      const result = await setThreadAmount(id, amount);
      setMessage(result.message ?? '');
    });

  return (
    <>
      <div className={styles.head}>
        <div>
          <h1 className='mb-1'>
            {count === 1 ? '1 colour' : `${count} colours`} in your stash
          </h1>
          <p className='lead-note mb-0'>
            Tap a colour to change how many skeins you have, or to see close
            ones you own.
          </p>
        </div>
        <button
          type='button'
          className='btn btn-primary'
          onClick={() => setOpen('import')}
        >
          Import a list
        </button>
      </div>

      <div className={styles.filters}>
        <input
          type='search'
          className='form-control'
          placeholder='Find a number or name'
          aria-label='Find a number or name'
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setShow('all');
          }}
        />
        <div className='d-flex gap-2' role='group' aria-label='Show'>
          {options.map((option) => (
            <button
              key={option.value}
              type='button'
              className='btn btn-quiet flex-fill'
              aria-pressed={show === option.value}
              onClick={() => setShow(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <p className='warn-text' role='status'>
        {message}
      </p>

      {!groups.length && (
        <p className='lead-note'>
          {text
            ? 'No DMC colour matches that. Try a number, such as 3371.'
            : 'Nothing here yet. Import your list, or show all colours and tap the ones you own.'}
        </p>
      )}
      {groups.map((family) => (
        <section key={family.name} className={styles.family}>
          <h2>{family.name}</h2>
          <div className={styles.card}>
            {family.codes.map((code) => (
              <button
                key={code}
                type='button'
                className={styles.pick}
                onClick={() => setOpen(code)}
                aria-label={`DMC ${labelOf(code)} ${DMC[code][1]}, ${amounts[code] ? `${amounts[code]} owned` : 'not owned'}`}
              >
                <Skein code={code} owned={amounts[code] > 0} />
                {amounts[code] > 1 && (
                  <span className={styles.count}>{amounts[code]}</span>
                )}
              </button>
            ))}
          </div>
        </section>
      ))}

      {!text &&
        others.map(({ collection, items }) => (
          <section key={collection} className={styles.family}>
            <h2>{collection}</h2>
            <ul className='rows panel py-1'>
              {items.map((thread) => (
                <li
                  key={thread.id}
                  className='d-flex align-items-center gap-3 flex-wrap'
                >
                  <span className='flex-fill'>
                    <strong>{thread.number}</strong> {thread.name}
                    <span className='soft d-block'>
                      {thread.amount} {thread.amount === 1 ? 'skein' : 'skeins'}
                    </span>
                  </span>
                  {editable && (
                    <span className='d-flex gap-2'>
                      <button
                        type='button'
                        className='btn btn-quiet'
                        aria-label={`One fewer of ${thread.number}`}
                        disabled={!thread.amount}
                        onClick={() => saveOther(thread.id, thread.amount - 1)}
                      >
                        −
                      </button>
                      <button
                        type='button'
                        className='btn btn-quiet'
                        aria-label={`One more of ${thread.number}`}
                        onClick={() => saveOther(thread.id, thread.amount + 1)}
                      >
                        +
                      </button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}

      <Sheet
        open={open !== null}
        title={open === 'import' ? 'Import your threads' : 'Thread'}
        onClose={() => setOpen(null)}
      >
        {open === 'import' &&
          (editable ? (
            <ImportList count={count} onDone={() => setOpen(null)} />
          ) : (
            <Unlock ready={unlockable} what='import your threads' />
          ))}
        {open && open !== 'import' && (
          <ThreadCard
            code={open}
            amounts={amounts}
            onPick={setOpen}
            onSave={save}
          >
            {!editable && (
              <Unlock ready={unlockable} what='change your stash' />
            )}
          </ThreadCard>
        )}
      </Sheet>
    </>
  );
};

export default StashBoard;
