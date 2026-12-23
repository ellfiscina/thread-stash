'use client';

import Simplifier from '@/app/simplify/simplifier';
import { ownedMouline } from '@/lib/utils';

import { useDemo } from '../demo-provider';

const DemoSimplifier = ({ project }: { project: number }) => {
  const { threads, projects } = useDemo();

  return (
    <Simplifier
      owned={ownedMouline(threads)}
      projects={projects.map(({ id, name }) => ({ id, name }))}
      projectId={projects.find(({ id }) => id === project)?.id}
      unlocked
      unlockable
    />
  );
};

export default DemoSimplifier;
