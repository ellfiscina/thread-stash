import Link from 'next/link';

import { fetchProjects } from '@/lib/data';
import { Project } from '@/lib/types';

import styles from './page.module.scss';

const CARD_COLORS = [
  '#dfb0ff', // lavender
  '#b0d4b8', // sage
  '#f4c2c2', // rose
  '#b0cfe8', // sky
  '#f4d4b0', // peach
  '#c8b0f4', // violet
];

const ProjectsGallery = async () => {
  let projects: Project[] = [];

  try {
    projects = await fetchProjects();
  } catch {
    // Render empty gallery gracefully if DB is unreachable
  }

  const recent = projects.slice(0, 5);

  return (
    <section className={styles.gallerySection}>
      <div className='container'>
        {/* Section header */}
        <div className='d-flex flex-wrap justify-content-between align-items-start gap-3 mb-5'>
          <div>
            <p className={`${styles.sectionLabel} ${styles.galleryLabel}`}>Recently stitched</p>
            <h2 className={`${styles.sectionHeading} ${styles.galleryHeading}`}>
              Your <em className={`${styles.accentItalic} ${styles.galleryAccent}`}>project</em>{' '}
              gallery
            </h2>
          </div>

          <Link
            href='/projects'
            className='btn btn-outline-light btn-sm align-self-center'
            style={{ letterSpacing: '0.05em', fontSize: '0.8rem' }}
          >
            View all projects →
          </Link>
        </div>

        {/* Project cards grid */}
        <div className='row g-3'>
          {recent.map((project, i) => (
            <div key={project.id} className='col-sm-6 col-lg-4'>
              <Link
                href={`/projects?id=${project.id}`}
                className={styles.projectCard}
                style={{ backgroundColor: CARD_COLORS[i % CARD_COLORS.length] }}
              >
                {/* Top: status badge */}
                <div>
                  <span className={project.status === 'wip' ? styles.wipBadge : styles.doneBadge}>
                    {project.status === 'wip' ? 'WIP' : 'Done'}
                  </span>
                </div>

                {/* Bottom: project name */}
                <div>
                  <p className={styles.projectCardTitle}>{project.name}</p>
                </div>
              </Link>
            </div>
          ))}

          {/* New project card */}
          <div className='col-sm-6 col-lg-4'>
            <Link href='/projects' className={styles.projectCardNew}>
              <span style={{ fontSize: '1.75rem', lineHeight: 1 }}>+</span>
              <span className='small fw-semibold' style={{ letterSpacing: '0.05em' }}>
                New project
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProjectsGallery;
