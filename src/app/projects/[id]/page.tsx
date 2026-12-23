import { notFound } from 'next/navigation';

import Locked from '@/components/locked';
import { isUnlocked } from '@/lib/access';
import { getProject } from '@/lib/data';

import ProjectView from './project-view';

const Project = async ({ params }: { params: Promise<{ id: string }> }) => {
  // Checked first, so a visitor can't tell which projects exist.
  if (!(await isUnlocked())) return <Locked title='Project' />;

  const id = Number((await params).id);
  const project = Number.isInteger(id) && id > 0 && (await getProject(id));
  if (!project) notFound();

  return <ProjectView project={project} />;
};

export default Project;
