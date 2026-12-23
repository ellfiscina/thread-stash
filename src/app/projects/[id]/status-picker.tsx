'use client';

import { useOptimistic, useState, useTransition } from 'react';

import { useStashActions } from '@/components/stash-actions';
import { projectStatuses } from '@/lib/project-status';

const StatusPicker = ({ id, status }: { id: number; status: string }) => {
  const { setProjectStatus } = useStashActions();
  const [message, setMessage] = useState('');
  const [current, setCurrent] = useOptimistic(status);
  const [, startSaving] = useTransition();

  const pick = (next: string) =>
    startSaving(async () => {
      setCurrent(next);
      const result = await setProjectStatus(id, next);
      setMessage(result.message ?? '');
    });

  return (
    <>
      <div className='d-flex flex-wrap gap-2' role='group' aria-label='Status'>
        {Object.entries(projectStatuses).map(([value, label]) => (
          <button
            key={value}
            type='button'
            className='btn btn-quiet'
            aria-pressed={current === value}
            onClick={() => pick(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <p className='warn-text mb-0' role='status'>
        {message}
      </p>
    </>
  );
};

export default StatusPicker;
