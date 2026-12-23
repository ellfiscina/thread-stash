'use client';

import ProjectList from '@/app/projects/project-list';
import { projectSummaries } from '@/lib/demo/store';

import { useDemo } from '../demo-provider';

const DemoProjects = () => (
  <ProjectList projects={projectSummaries(useDemo())} />
);

export default DemoProjects;
