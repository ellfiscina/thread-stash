'use client';

import StashBoard from '@/app/threads/stash-board';
import { shadeCard } from '@/lib/families';
import { otherCollections, ownedMouline } from '@/lib/utils';

import { useDemo } from '../demo-provider';

const DemoThreads = () => {
  const { threads } = useDemo();

  return (
    <StashBoard
      owned={ownedMouline(threads)}
      others={otherCollections(threads)}
      families={shadeCard}
    />
  );
};

export default DemoThreads;
