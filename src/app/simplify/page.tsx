import { redirect } from 'next/navigation';

import { isUnlocked } from '@/lib/access';
import { fetchProjects, fetchThreads } from '@/lib/data';
import { ownedMouline } from '@/lib/utils';

import Simplifier from './simplifier';

export const dynamic = 'force-dynamic';

const Simplify = async ({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) => {
  // The demo has the same simplifier, with a made-up stash.
  if (!(await isUnlocked())) redirect('/demo/simplify');

  const { project } = await searchParams;
  const [threads, projects] = await Promise.all([
    fetchThreads(),
    fetchProjects(),
  ]);

  return (
    <Simplifier
      owned={ownedMouline(threads)}
      projects={projects.map(({ id, name }) => ({ id, name }))}
      projectId={projects.find(({ id }) => id === Number(project))?.id}
    />
  );
};

export default Simplify;
