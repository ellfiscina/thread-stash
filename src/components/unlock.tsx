'use client';

import { useActionState } from 'react';

import { unlockEditing } from '@/app/actions';

interface UnlockProps {
  ready: boolean;
  what: string;
}

// Shown in place of an editing control until the passcode has been given once.
const Unlock = ({ ready, what }: UnlockProps) => {
  const [result, action, pending] = useActionState(unlockEditing, null);

  if (!ready) {
    return (
      <p className='soft mb-0'>
        Editing is off. Add a <code>STASH_PASSCODE</code> environment variable
        in Vercel to {what}.
      </p>
    );
  }

  return (
    <form action={action}>
      <label htmlFor='passcode' className='form-label'>
        Enter your passcode to {what}
      </label>
      <div className='d-flex gap-2'>
        <input
          id='passcode'
          name='passcode'
          type='password'
          autoComplete='current-password'
          className='form-control'
          required
        />
        <button className='btn btn-primary' disabled={pending}>
          {pending ? 'Checking…' : 'Unlock'}
        </button>
      </div>
      <p className='warn-text mb-0 mt-2' role='status'>
        {result?.message}
      </p>
    </form>
  );
};

export default Unlock;
