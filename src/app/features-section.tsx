import {
  faBookOpen,
  faCalculator,
  faClipboardList,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';

import styles from './page.module.scss';

const FEATURES = [
  {
    icon: faBookOpen,
    title: 'Thread Library',
    description:
      'Browse and manage your entire floss inventory, organised by collection with colour swatches and stock counts.',
    href: '/threads',
  },
  {
    icon: faClipboardList,
    title: 'Project Manager',
    description:
      'Track your WIP and completed projects, with the exact thread numbers and amounts assigned to each one.',
    href: '/projects',
  },
  {
    icon: faCalculator,
    title: 'Calculators',
    description:
      'Estimate fabric dimensions and skein usage based on stitch counts, strand count, and fabric type.',
    href: '/floss-calculator',
  },
];

const FeaturesSection = () => {
  return (
    <section className={styles.featuresSection}>
      <div className='container'>
        {/* Header row */}
        <div className='row align-items-end mb-5'>
          <div className='col-lg-6'>
            <p className={`${styles.sectionLabel} text-secondary`}>What you get</p>
            <h2 className={styles.sectionHeading}>
              Tools built for <em className={styles.accentItalic}>the craft</em>
            </h2>
          </div>
          <div className='col-lg-6 d-flex align-items-end'>
            <p className={`${styles.featuresDesc} mb-0`}>
              Everything you need to stay organised — from the thread in your stash to the project
              on your hoop.
            </p>
          </div>
        </div>

        {/* Feature cards */}
        <div className='row g-4'>
          {FEATURES.map((feature) => (
            <div key={feature.title} className='col-md-4'>
              <div className={styles.featureCard}>
                <div className={styles.featureIcon}>
                  <FontAwesomeIcon icon={feature.icon} />
                </div>
                <h3 className='h6 fw-bold mb-2'>{feature.title}</h3>
                <p className='small text-secondary mb-3'>{feature.description}</p>
                <Link href={feature.href} className={styles.featureLink}>
                  Explore →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
