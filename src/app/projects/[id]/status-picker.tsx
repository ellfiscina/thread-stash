'use client';

import { useOptimistic, useState, useTransition } from 'react';

import { useStashActions } from '@/components/stash-actions';
import { projectStatuses } from '@/lib/project-status';

import styles from '../projects.module.scss';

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
      <select
        className={`form-select ${styles.status}`}
        aria-label='Status'
        value={current}
        onChange={(event) => pick(event.target.value)}
      >
        {/* An old status that isn't one of ours still shows as it is. */}
        {!(status in projectStatuses) && <option value={status}>Other</option>}
        {Object.entries(projectStatuses).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <p className='warn-text mb-0' role='status'>
        {message}
      </p>
    </>
  );
};

export default StatusPicker;
