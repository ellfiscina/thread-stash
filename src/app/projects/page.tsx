import Link from 'next/link';

import Locked from '@/components/locked';
import { isUnlocked } from '@/lib/access';
import { fetchProjects } from '@/lib/data';
import { projectStatuses } from '@/lib/project-status';

import NewProject from './new-project';
import styles from './projects.module.scss';

export const dynamic = 'force-dynamic';

const Projects = async () => {
  if (!(await isUnlocked())) return <Locked title='Projects' />;

  const projects = await fetchProjects();
  const known = Object.keys(projectStatuses);
  const groups = [
    ...known.map((status) => ({
      status,
      label: projectStatuses[status],
      items: projects.filter((project) => project.status === status),
    })),
    {
      status: 'other',
      label: 'Other',
      items: projects.filter((project) => !known.includes(project.status)),
    },
  ].filter((group) => group.items.length);

  return (
    <>
      <h1 className='mb-1'>Projects</h1>
      <p className='lead-note'>
        See which threads each project still needs. A pattern you simplify can
        be saved here as a project.
      </p>
      <NewProject />
      {groups.map(({ status, label, items }) => (
        <section key={status} className='mt-4'>
          <h2>{label}</h2>
          <div className={styles.grid}>
            {items.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className={styles.project}
              >
                <strong>{project.name}</strong>
                <span className='soft'>
                  {project.total === 0
                    ? 'No threads added'
                    : project.missing === 0
                      ? `You have all ${project.total} threads`
                      : `${project.missing} of ${project.total} threads to buy`}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
};

export default Projects;
