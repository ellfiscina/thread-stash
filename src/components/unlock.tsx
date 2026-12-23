'use client';

import { faLock } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';

import { unlockStash } from '@/app/actions';
import { safely } from '@/lib/safely';

import Sheet from './sheet';

const tryPasscode = safely(unlockStash);

interface UnlockProps {
  // False when the site has no passcode set yet
  ready: boolean;
  className?: string;
}

// From a demo page to the real one. A demo project has no real version, so it
// leads to the project list.
const realPage = (pathname: string) =>
  pathname.replace(/^\/demo(?=\/|$)/, '').replace(/^(\/projects)\/.*/, '$1') ||
  '/threads';

const PasscodeForm = () => {
  const router = useRouter();
  const pathname = usePathname();
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [checking, startChecking] = useTransition();

  // After the sheet has opened, which puts the focus on its close button
  useEffect(() => {
    const frame = requestAnimationFrame(() => input.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  const unlock = (form: FormData) =>
    startChecking(async () => {
      const result = await tryPasscode(form);
      if (result.ok) router.push(realPage(pathname));
      else setMessage(result.message ?? '');
    });

  return (
    <form action={unlock}>
      <label htmlFor='passcode' className='form-label'>
        Enter your passcode
      </label>
      <div className='d-flex gap-2'>
        <input
          ref={input}
          id='passcode'
          name='passcode'
          type='password'
          autoComplete='current-password'
          className='form-control'
          required
        />
        <button className='btn btn-primary' disabled={checking}>
          {checking ? 'Checking…' : 'Unlock'}
        </button>
      </div>
      <p className='warn-text mb-0 mt-2' role='status'>
        {message}
      </p>
    </form>
  );
};

// A small lock that asks for the passcode when pressed.
const Unlock = ({ ready, className }: UnlockProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type='button'
        className={className}
        aria-label='Unlock your stash'
        title='Unlock your stash'
        onClick={() => setOpen(true)}
      >
        <FontAwesomeIcon icon={faLock} />
      </button>
      <Sheet
        open={open}
        title='Unlock your stash'
        onClose={() => setOpen(false)}
      >
        {ready ? (
          <PasscodeForm />
        ) : (
          <p className='soft mb-0'>
            Add a <code>STASH_PASSCODE</code> environment variable in Vercel to
            open your stash.
          </p>
        )}
      </Sheet>
    </>
  );
};

export default Unlock;
