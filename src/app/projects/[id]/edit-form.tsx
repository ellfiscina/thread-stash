'use client';

import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState, useTransition } from 'react';

import Skein from '@/components/skein';
import { useStashActions } from '@/components/stash-actions';
import { codeOf, DMC, labelOf } from '@/lib/dmc';

import styles from '../projects.module.scss';

export interface EditableThread {
  id: number;
  // Missing for a thread that isn't a DMC number
  code: string | null;
  label: string;
  name: string | null;
  needed: number;
}

interface Row extends Omit<EditableThread, 'id' | 'needed'> {
  // Missing until a new thread is saved
  id: number | null;
  // As typed, so the box can be empty while editing
  skeins: string;
}

interface EditFormProps {
  id: number;
  name: string;
  threads: EditableThread[];
  onDone: () => void;
}

const EditForm = ({ id, name, threads, onDone }: EditFormProps) => {
  const { editProject } = useStashActions();
  const [title, setTitle] = useState(name);
  const [rows, setRows] = useState<Row[]>(() =>
    threads.map(({ needed, ...thread }) => ({
      ...thread,
      skeins: String(needed),
    })),
  );
  const [typed, setTyped] = useState('');
  const [message, setMessage] = useState('');
  const [saving, startSaving] = useTransition();

  // Adds the typed numbers to the list, or returns null if one is wrong.
  const addTyped = () => {
    const words = typed
      .replace(/\bDMC\b/gi, ' ')
      .split(/[\s,;]+/)
      .filter(Boolean);
    const unknown = words.filter((word) => !codeOf(word));
    if (unknown.length) {
      setMessage(`Not a DMC number: ${unknown.join(', ')}.`);
      return null;
    }
    const next = [...rows];
    for (const word of words) {
      const code = codeOf(word)!;
      if (next.some((row) => row.code === code)) continue;
      // A thread taken off by mistake comes back as it was.
      const before = threads.find((thread) => thread.code === code);
      next.push({
        id: before?.id ?? null,
        code,
        label: labelOf(code),
        name: before?.name ?? DMC[code][1],
        skeins: String(before?.needed ?? 1),
      });
    }
    setRows(next);
    setTyped('');
    setMessage('');
    return next;
  };

  const save = () => {
    // Numbers still in the box count too.
    const list = addTyped();
    if (!list) return;
    startSaving(async () => {
      const kept = new Map(list.map((row) => [row.id, Number(row.skeins)]));
      const result = await editProject(id, {
        name: title,
        changed: threads
          .filter((t) => kept.has(t.id) && kept.get(t.id) !== t.needed)
          .map((t) => ({ id: t.id, skeins: kept.get(t.id)! })),
        removed: threads.filter((t) => !kept.has(t.id)).map((t) => t.id),
        added: list
          .filter((row) => row.id === null)
          .map((row) => ({ code: row.code!, skeins: Number(row.skeins) })),
      });
      if (result.ok) onDone();
      else setMessage(result.message ?? '');
    });
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <label htmlFor='name' className='form-label'>
        Project name
      </label>
      <input
        id='name'
        className='form-control'
        maxLength={120}
        required
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />

      <label htmlFor='numbers' className='form-label mt-3'>
        Add threads by DMC number
      </label>
      <div className='d-flex gap-2'>
        <input
          id='numbers'
          className='form-control'
          placeholder='310, 3371, 939'
          autoComplete='off'
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || !typed.trim()) return;
            event.preventDefault();
            addTyped();
          }}
        />
        <button
          type='button'
          className='btn btn-quiet'
          disabled={!typed.trim()}
          onClick={addTyped}
        >
          Add
        </button>
      </div>

      {rows.length > 0 && (
        <>
          <h3 className='mt-4 mb-0'>Skeins needed</h3>
          <ul className='rows'>
            {rows.map((row) => (
              <li key={row.id ?? `new-${row.code}`} className={styles.thread}>
                {row.code && <Skein code={row.code} size='small' />}
                <span className='flex-fill'>
                  {!row.code && <strong>{row.label} </strong>}
                  {row.name}
                </span>
                <input
                  type='number'
                  inputMode='numeric'
                  className={`form-control ${styles.skeins}`}
                  aria-label={`Skeins of ${row.label} ${row.name}`}
                  min={1}
                  max={999}
                  required
                  value={row.skeins}
                  onChange={(event) =>
                    setRows(
                      rows.map((other) =>
                        other === row
                          ? { ...row, skeins: event.target.value }
                          : other,
                      ),
                    )
                  }
                />
                <button
                  type='button'
                  className='btn btn-quiet'
                  aria-label={`Remove ${row.label} ${row.name}`}
                  onClick={() => setRows(rows.filter((other) => other !== row))}
                >
                  <FontAwesomeIcon icon={faXmark} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className='warn-text mb-0 mt-2' role='status'>
        {message}
      </p>
      <button className='btn btn-primary w-100 mt-2' disabled={saving}>
        {saving ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  );
};

export default EditForm;
