import { Project } from '@/lib/types';

import ProjectSelector from './project-selector';

const statusConfig: Record<string, { label: string; className: string }> = {
  'to-do': { label: 'Planned', className: 'status-pill status-planned' },
  doing: { label: 'In progress', className: 'status-pill status-wip' },
  done: { label: 'Complete', className: 'status-pill status-done' },
  scrapped: { label: 'Scrapped', className: 'status-pill status-scrapped' },
};

const getStatus = (statusName: string) =>
  statusConfig[statusName] ?? {
    label: statusName,
    className: 'status-pill status-planned',
  };

const ProjectListItem = ({ project }: { project: Project }) => {
  const { label, className } = getStatus(project.status);
  return (
    <li className='list-group-item d-flex justify-content-between align-items-center gap-3'>
      <div className='d-flex align-items-center gap-3'>
        <span className={className}>{label}</span>
        <h5 className='mb-0'>{project.name}</h5>
      </div>
      <ProjectSelector projectId={project.id} />
    </li>
  );
};

export default ProjectListItem;
