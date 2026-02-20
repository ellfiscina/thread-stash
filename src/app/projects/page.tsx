import PageHeader from '@/components/layout/page-header';
import { fetchProjects } from '@/lib/data';

import ProjectDetails from './project-details';
import ProjectListItem from './project-list-item';

const ProjectList = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  const projects = await fetchProjects();
  const id = (await searchParams).id;
  return (
    <>
      <PageHeader
        title='Projects'
        subtitle='Track your embroidery projects and the threads assigned to each one.'
      />
      <div className='page-content'>
        <div className='container py-4'>
          <ul className='list-group list-group-flush shadow-sm rounded'>
            {projects.map((project, index) => (
              <ProjectListItem key={`thread-${index}`} project={project} />
            ))}
          </ul>
        </div>
      </div>
      {id && <ProjectDetails projectId={id.toString()} />}
    </>
  );
};

export default ProjectList;
