import Locked from '@/components/locked';
import { isUnlocked } from '@/lib/access';
import { fetchProjects } from '@/lib/data';

import ProjectList from './project-list';

export const dynamic = 'force-dynamic';

const Projects = async () => {
  if (!(await isUnlocked())) return <Locked title='Projects' />;

  return <ProjectList projects={await fetchProjects()} />;
};

export default Projects;
