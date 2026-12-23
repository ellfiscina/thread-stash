import { redirect } from 'next/navigation';

import { isUnlocked } from '@/lib/access';
import { fetchProjects } from '@/lib/data';

import ProjectList from './project-list';

export const dynamic = 'force-dynamic';

const Projects = async () => {
  if (!(await isUnlocked())) redirect('/demo/projects');

  return <ProjectList projects={await fetchProjects()} />;
};

export default Projects;
