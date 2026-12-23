'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import Sheet from '@/components/sheet';
import { useStashActions } from '@/components/stash-actions';
import { useBase } from '@/lib/use-base';

const NewProject = () => {
  const { addProject } = useStashActions();
  const router = useRouter();
  const base = useBase();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [saving, startSaving] = useTransition();

  const save = (form: FormData) =>
    startSaving(async () => {
      const result = await addProject(String(form.get('name') ?? ''));
      if (result.ok) router.push(`${base}/projects/${result.id}`);
      else setMessage(result.message ?? '');
    });

  return (
    <>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => setOpen(true)}
      >
        New project
      </button>
      <Sheet open={open} title='New project' onClose={() => setOpen(false)}>
        <form action={save}>
          <label htmlFor='name' className='form-label'>
            What are you making?
          </label>
          <input
            id='name'
            name='name'
            className='form-control'
            maxLength={120}
            required
          />
          <button className='btn btn-primary w-100 mt-3' disabled={saving}>
            {saving ? 'Saving…' : 'Create project'}
          </button>
          <p className='warn-text mb-0 mt-2' role='status'>
            {message}
          </p>
        </form>
      </Sheet>
    </>
  );
};

export default NewProject;
