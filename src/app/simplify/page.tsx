import { hasPasscode, isUnlocked } from '@/lib/access';
import { fetchProjects, fetchThreads } from '@/lib/data';
import { ownedMouline } from '@/lib/utils';

import Simplifier from './simplifier';

export const dynamic = 'force-dynamic';

const Simplify = async ({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) => {
  // Anyone can simplify a pattern. The stash and projects stay private.
  if (!(await isUnlocked())) {
    return (
      <Simplifier
        owned={{}}
        projects={[]}
        unlocked={false}
        unlockable={hasPasscode()}
      />
    );
  }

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
      unlocked
      unlockable
    />
  );
};

export default Simplify;
