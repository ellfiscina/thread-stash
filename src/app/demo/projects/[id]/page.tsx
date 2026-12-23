'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';

import ProjectView from '@/app/projects/[id]/project-view';
import { projectDetails } from '@/lib/demo/store';

import { useDemo } from '../../demo-provider';

const DemoProject = () => {
  const { id } = useParams<{ id: string }>();
  const project = projectDetails(useDemo(), Number(id));

  if (!project) {
    return (
      <>
        <h1>This project isn’t here</h1>
        <p className='lead-note'>
          Projects you add to the demo go away when you reload.{' '}
          <Link href='/demo/projects'>See the demo projects</Link>
        </p>
      </>
    );
  }

  return <ProjectView project={project} />;
};

export default DemoProject;
