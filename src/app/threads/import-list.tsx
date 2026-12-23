'use client';

import { useState, useTransition } from 'react';

import { useStashActions } from '@/components/stash-actions';
import { labelOf } from '@/lib/dmc';
import { readListFile } from '@/lib/pattern/open-file';
import { readStash } from '@/lib/pattern/stash';
import { SaveMode } from '@/lib/types';

interface Found {
  own: Record<string, number>;
  special: Record<string, number>;
  none: number;
  other: number;
  unknown: string[];
}

// Whole skeins, at least one of every thread on the list
const wholeSkeins = ({ own, special }: Found) => {
  const amounts: Record<string, number> = {};
  for (const [code, n] of Object.entries({ ...own, ...special })) {
    amounts[code] = Math.max(1, Math.round(n));
  }
  return amounts;
};

interface ImportListProps {
  count: number;
  onDone: () => void;
}

const ImportList = ({ count, onDone }: ImportListProps) => {
  const { setMoulineAmounts } = useStashActions();
  const [found, setFound] = useState<Found | null>(null);
  const [text, setText] = useState('');
  const [message, setMessage] = useState('');
  const [saving, startSaving] = useTransition();

  const take = (list: string) => {
    const result = readStash(list) as unknown as Found;
    const size = Object.keys(wholeSkeins(result)).length;
    setFound(size ? result : null);
    setMessage(size ? '' : 'No DMC numbers found. Try a CSV or text export.');
  };

  const pickFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setMessage('Reading your list…');
    try {
      take(await readListFile(file));
    } catch (error) {
      console.error(error);
      setMessage('That file couldn’t be read. Try a CSV or text export.');
    }
  };

  const save = (mode: SaveMode) =>
    startSaving(async () => {
      const result = await setMoulineAmounts(wholeSkeins(found!), mode);
      if (result.ok) onDone();
      else setMessage(result.message ?? '');
    });

  if (found) {
    const amounts = wholeSkeins(found);
    const codes = Object.keys(amounts);
    const skeins = Object.values(amounts).reduce((sum, n) => sum + n, 0);
    const left = [
      found.none && `${found.none} with no stock`,
      found.other &&
        `${found.other} in kinds of thread the stash doesn’t import`,
      found.unknown.length && `${found.unknown.length} unknown numbers`,
    ].filter(Boolean);
    return (
      <>
        <h2>
          {codes.length} {codes.length === 1 ? 'colour' : 'colours'} found,{' '}
          {skeins} {skeins === 1 ? 'skein' : 'skeins'}
        </h2>
        <p>
          {codes.slice(0, 14).map(labelOf).join(', ')}
          {codes.length > 14 && ` and ${codes.length - 14} more`}.
        </p>
        {left.length > 0 && (
          <p className='soft'>Left out: {left.join(', ')}.</p>
        )}
        <div className='d-grid gap-2'>
          <button
            type='button'
            className='btn btn-primary'
            disabled={saving}
            onClick={() => save('replace')}
          >
            {saving
              ? 'Saving…'
              : count
                ? 'Replace my stash with this list'
                : 'Save as my stash'}
          </button>
          {count > 0 && (
            <button
              type='button'
              className='btn btn-quiet'
              disabled={saving}
              onClick={() => save('add')}
            >
              Add these to what I have
            </button>
          )}
          <button
            type='button'
            className='btn btn-quiet'
            disabled={saving}
            onClick={() => setFound(null)}
          >
            Choose another list
          </button>
        </div>
        <p className='warn-text mb-0 mt-2' role='status'>
          {message}
        </p>
      </>
    );
  }

  return (
    <>
      <p>
        Use a CSV, text or PDF export from Needlentory or another app. You can
        check what was found before anything is saved.
      </p>
      <label className='btn btn-primary file-btn w-100'>
        Choose a file
        <input
          type='file'
          accept='.csv,.tsv,.txt,.pdf,text/csv,text/plain,application/pdf'
          onChange={pickFile}
        />
      </label>
      <label htmlFor='paste' className='form-label mt-4'>
        Or paste your numbers
      </label>
      <textarea
        id='paste'
        className='form-control'
        rows={4}
        placeholder='310, 3371, 939'
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <button
        type='button'
        className='btn btn-quiet w-100 mt-2'
        disabled={!text.trim()}
        onClick={() => take(text)}
      >
        Check this list
      </button>
      <p className='soft mb-0 mt-2' role='status'>
        {message}
      </p>
    </>
  );
};

export default ImportList;
