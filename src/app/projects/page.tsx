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
      <div className='container my-4'>
        <ul className='list-group'>
          {projects.map((project, index) => (
            <ProjectListItem key={`thread-${index}`} project={project} />
          ))}
        </ul>
      </div>
      {id && <ProjectDetails projectId={id.toString()} />}
    </>
  );
};

export default ProjectList;
