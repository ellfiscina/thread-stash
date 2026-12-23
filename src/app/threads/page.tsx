import { redirect } from 'next/navigation';

import { isUnlocked } from '@/lib/access';
import { fetchThreads } from '@/lib/data';
import { shadeCard } from '@/lib/families';
import { otherCollections, ownedMouline } from '@/lib/utils';

import StashBoard from './stash-board';

export const dynamic = 'force-dynamic';

const Threads = async () => {
  if (!(await isUnlocked())) redirect('/demo/threads');

  const threads = await fetchThreads();

  return (
    <StashBoard
      owned={ownedMouline(threads)}
      others={otherCollections(threads)}
      families={shadeCard}
    />
  );
};

export default Threads;
