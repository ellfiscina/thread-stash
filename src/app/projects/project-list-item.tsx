import { faCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { Project } from '@/lib/types';

import ProjectSelector from './project-selector';

const status = [
  { name: 'to-do', color: 'info' },
  { name: 'doing', color: 'warning' },
  { name: 'done', color: 'success' },
  { name: 'scrapped', color: 'muted' },
];

const getColor = (statusName: string) =>
  status.find((s) => s.name === statusName)?.color || 'info';

const ProjectListItem = ({ project }: { project: Project }) => {
  return (
    <li className='list-group-item d-flex justify-content-between align-items-center gap-3'>
      <div className='d-flex justify-content-start align-items-center gap-3'>
        <FontAwesomeIcon
          icon={faCircle}
          className={`text-${getColor(project.status)}`}
        />
        <h5 className='mb-1'>{project.name}</h5>
      </div>
      <ProjectSelector projectId={project.id} />
    </li>
  );
};

export default ProjectListItem;
