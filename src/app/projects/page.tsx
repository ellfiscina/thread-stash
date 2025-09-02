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
