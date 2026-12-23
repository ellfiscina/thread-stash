'use client';

import { useMemo, useOptimistic, useRef, useState, useTransition } from 'react';

import Sheet from '@/components/sheet';
import Skein from '@/components/skein';
import { useStashActions } from '@/components/stash-actions';
import { DMC, labelOf } from '@/lib/dmc';
import { nameOf, paintOf } from '@/lib/special';
import { ThreadList } from '@/lib/types';

import CloseColours from './close-colours';
import ImportList from './import-list';
import styles from './stash.module.scss';
import ThreadCard from './thread-card';

type Show = 'all' | 'mine' | 'missing';

interface StashBoardProps {
  owned: Record<string, number>;
  others: { collection: string; items: ThreadList[] }[];
  families: { name: string; codes: string[] }[];
}

const options: { value: Show; label: string }[] = [
  { value: 'all', label: 'All colours' },
  { value: 'mine', label: 'Mine' },
  { value: 'missing', label: 'Not mine' },
];

// "Mouliné Satin" is just "Satin" on its button, so the kinds fit on a phone.
const shortName = (collection: string) =>
  collection.replace(/^moulin\S*\s+/i, '');

const StashBoard = ({ owned, others, families }: StashBoardProps) => {
  const { setMoulineAmounts, setThreadAmount } = useStashActions();
  const [show, setShow] = useState<Show>(
    Object.keys(owned).length ? 'mine' : 'all',
  );
  // The collection on screen, or null for the regular stranded cotton
  const [picked, setPicked] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  // 'import', a DMC number, or the id of a thread of another kind
  const [open, setOpen] = useState<string | number | null>(null);
  const [message, setMessage] = useState('');
  const [, startSaving] = useTransition();
  const [amounts, setAmounts] = useOptimistic(
    owned,
    (now, change: Record<string, number>) => ({ ...now, ...change }),
  );

  const [otherAmounts, setOtherAmounts] = useOptimistic(
    Object.fromEntries(
      others.flatMap(({ items }) =>
        items.map(({ id, amount }) => [id, amount ?? 0]),
      ),
    ) as Record<number, number>,
    (now, change: Record<number, number>) => ({ ...now, ...change }),
  );

  const text = query
    .trim()
    .toLowerCase()
    .replace(/^dmc[\s-]*/, '');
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
  const kind = others.some(({ collection }) => collection === picked)
    ? picked
    : null;
  // A search looks through every kind, otherwise one kind shows at a time.
  const shownOthers = others
    .filter(({ collection }) => text || collection === kind)
    .map(({ collection, items }) => ({
      collection,
      items: items.filter((thread) => {
        const mine = otherAmounts[thread.id] > 0;
        if (show === 'mine' && !mine) return false;
        if (show === 'missing' && mine) return false;
        if (!text) return true;
        return /^\d+$/.test(text)
          ? thread.number.replace(/^\D+/, '').startsWith(text)
          : `${thread.number} ${nameOf(thread)}`.toLowerCase().includes(text);
      }),
    }))
    .filter(({ items }) => items.length);
  const showRegular = Boolean(text) || kind === null;
  const nothing = !(showRegular && groups.length) && !shownOthers.length;
  const other = others
    .flatMap(({ items }) => items)
    .find(({ id }) => id === open);
  const showKinds = !text && others.length > 0;

  const pickKind = (next: string | null) => {
    setPicked(next);
    // Start at the top of the new list when the old one was scrolled.
    const top = list.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) list.current?.scrollIntoView({ behavior: 'instant' });
  };

  const openThread = (id: string | number) => {
    setMessage('');
    setOpen(id);
  };

  const count =
    Object.values(amounts).filter((n) => n > 0).length +
    Object.values(otherAmounts).filter((n) => n > 0).length;

  const save = (code: string, amount: number) =>
    startSaving(async () => {
      setAmounts({ [code]: amount });
      const result = await setMoulineAmounts({ [code]: amount }, 'set');
      setMessage(result.message ?? '');
    });

  const saveOther = (id: number, amount: number) =>
    startSaving(async () => {
      setOtherAmounts({ [id]: amount });
      const result = await setThreadAmount(id, amount);
      setMessage(result.message ?? '');
    });

  return (
    <>
      <div className={styles.head}>
        <h1 className='mb-0'>
          {count === 1 ? '1 colour' : `${count} colours`}
        </h1>
        <button
          type='button'
          className={`btn ${count ? 'btn-quiet' : 'btn-primary'}`}
          onClick={() => setOpen('import')}
        >
          Import a list
        </button>
      </div>

      <div className={styles.search}>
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
        <select
          className='form-select'
          aria-label='Show'
          value={show}
          onChange={(event) => setShow(event.target.value as Show)}
        >
          {options.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <p className='warn-text' role='status'>
        {open === null && message}
      </p>

      {showKinds && (
        <div className={styles.kinds} role='group' aria-label='Kind of thread'>
          {[null, ...others.map(({ collection }) => collection)].map((name) => (
            <button
              key={name ?? ''}
              type='button'
              className={styles.kind}
              aria-pressed={kind === name}
              onClick={() => pickKind(name)}
            >
              {name === null ? 'Regular' : shortName(name)}
            </button>
          ))}
        </div>
      )}
      <div ref={list} className={showKinds ? styles.list : undefined}>
        {nothing && (
          <p className='lead-note mt-4'>
            {text
              ? 'No thread matches that. Try a number, such as 3371.'
              : kind === null
                ? 'Nothing here yet. Import your list, or show all colours and tap the ones you own.'
                : 'Nothing to show here. Try all colours.'}
          </p>
        )}
        {showRegular &&
          groups.map((family) => (
            <section key={family.name} className={styles.family}>
              <h2>{family.name}</h2>
              <div className={styles.card}>
                {family.codes.map((code) => (
                  <button
                    key={code}
                    type='button'
                    className={styles.pick}
                    onClick={() => openThread(code)}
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

        {shownOthers.map(({ collection, items }) => (
          <section key={collection} className={styles.family}>
            <h2 className={text ? undefined : 'visually-hidden'}>
              {collection}
            </h2>
            <div className={styles.card}>
              {items.map((thread) => {
                const amount = otherAmounts[thread.id];
                return (
                  <button
                    key={thread.id}
                    type='button'
                    className={styles.pick}
                    onClick={() => openThread(thread.id)}
                    aria-label={`${collection} ${thread.number} ${nameOf(thread)}, ${amount ? `${amount} owned` : 'not owned'}`}
                  >
                    <Skein
                      code={thread.number}
                      paint={paintOf(thread)}
                      owned={amount > 0}
                    />
                    {amount > 1 && (
                      <span className={styles.count}>{amount}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <Sheet
        open={open !== null}
        title={open === 'import' ? 'Import your threads' : 'Thread'}
        onClose={() => setOpen(null)}
      >
        {open === 'import' && (
          <ImportList count={count} onDone={() => setOpen(null)} />
        )}
        {typeof open === 'string' && open !== 'import' && (
          <ThreadCard
            code={open}
            name={DMC[open][1]}
            amount={amounts[open] ?? 0}
            message={message}
            onSave={(amount) => save(open, amount)}
          >
            <CloseColours code={open} amounts={amounts} onPick={openThread} />
          </ThreadCard>
        )}
        {other && (
          <ThreadCard
            code={other.number}
            name={nameOf(other)}
            paint={paintOf(other)}
            amount={otherAmounts[other.id]}
            message={message}
            onSave={(amount) => saveOther(other.id, amount)}
          >
            <p className='soft mb-0 mt-3'>
              The colour on screen is approximate.
            </p>
          </ThreadCard>
        )}
      </Sheet>
    </>
  );
};

export default StashBoard;
