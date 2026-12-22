import PageHeader from '@/components/layout/page-header';
import { fetchProjects } from '@/lib/data';

import ProjectDetails from './project-details';
import ProjectListItem from './project-list-item';

const ProjectList = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) => {
  // Read searchParams first so the page renders per request and never
  // queries the database at build time.
  const { id } = await searchParams;
  const projects = await fetchProjects();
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
