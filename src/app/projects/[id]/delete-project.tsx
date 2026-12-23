'use client';

import { useState, useTransition } from 'react';

import Sheet from '@/components/sheet';
import { useStashActions } from '@/components/stash-actions';

interface DeleteProjectProps {
  id: number;
  name: string;
  count: number;
}

const DeleteProject = ({ id, name, count }: DeleteProjectProps) => {
  const { deleteProject } = useStashActions();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [deleting, startDeleting] = useTransition();

  const remove = () =>
    startDeleting(async () => {
      const result = await deleteProject(id);
      setMessage(result?.message ?? '');
    });

  return (
    <>
      <button
        type='button'
        className='btn btn-link warn-text px-0'
        onClick={() => {
          setMessage('');
          setOpen(true);
        }}
      >
        Delete project
      </button>
      <Sheet open={open} title='Delete project' onClose={() => setOpen(false)}>
        <h2 className='text-break'>Delete {name}?</h2>
        <p>
          {count > 0
            ? `Its list of ${count} ${count === 1 ? 'thread' : 'threads'} goes too. `
            : ''}
          This can’t be undone. Your stash stays the same.
        </p>
        <div className='d-grid gap-2'>
          <button
            type='button'
            className='btn btn-quiet'
            onClick={() => setOpen(false)}
          >
            Keep it
          </button>
          <button
            type='button'
            className='btn btn-danger'
            disabled={deleting}
            onClick={remove}
          >
            {deleting ? 'Deleting…' : 'Delete project'}
          </button>
        </div>
        <p className='warn-text mb-0 mt-2' role='status'>
          {message}
        </p>
      </Sheet>
    </>
  );
};

export default DeleteProject;
