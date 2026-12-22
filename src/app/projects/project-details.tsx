import { getProject } from '@/lib/data';

import DismissButton from './dismiss-button';
import styles from './page.module.scss';

const ProjectDetails = async ({ projectId }: { projectId: string }) => {
  const project = await getProject(projectId);
  return (
    <section
      className={`panel-overlay w-100 h-100 rounded-top-5 position-fixed z-3 shadow-lg ${styles.topOffset}`}
    >
      <div className='d-flex w-100 justify-content-end px-3 pt-2'>
        <DismissButton />
      </div>
      <div className='container'>
        <h3 className='mb-3'>{project.name}</h3>
        {project.threads.length > 0 && (
          <table className='table'>
            <thead>
              <tr>
                <th scope='col'>DMC number</th>
                <th scope='col'>Owned</th>
              </tr>
            </thead>
            <tbody>
              {project.threads.map((thread) => (
                <tr key={`thread-${thread.id}`}>
                  <th scope='row'>{thread.number}</th>
                  <td>{thread.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};

export default ProjectDetails;
