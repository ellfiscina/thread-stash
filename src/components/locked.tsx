import Link from 'next/link';

import { hasPasscode } from '@/lib/access';

import Unlock from './unlock';

// Shown in place of a page that reads the database.
const Locked = ({ title }: { title: string }) => (
  <>
    <h1 className='mb-1'>{title}</h1>
    <p className='lead-note'>
      This part is private. <Link href='/demo'>Try the demo</Link> to see how it
      works with made-up threads.{' '}
      <Link href='/simplify'>Simplify a pattern</Link> and the{' '}
      <Link href='/calculators'>calculators</Link> are open to everyone.
    </p>
    <div className='panel'>
      <Unlock ready={hasPasscode()} what='open it' />
    </div>
  </>
);

export default Locked;
