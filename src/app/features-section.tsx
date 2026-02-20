'use client';

import type { ReactNode } from 'react';

import {
  faCalculator,
  faRulerCombined,
  faScroll,
  faSwatchbook,
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Link from 'next/link';

import styles from './page.module.scss';

interface Feature {
  icon: ReactNode;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}

const features: Feature[] = [
  {
    icon: <FontAwesomeIcon icon={faSwatchbook} size='2x' />,
    title: 'Thread Inventory',
    description:
      'Browse and search your entire floss collection, organised by brand and colour family.',
    href: '/threads',
    linkLabel: 'Browse threads',
  },
  {
    icon: <FontAwesomeIcon icon={faScroll} size='2x' />,
    title: 'Project Tracking',
    description:
      'Manage embroidery projects and track which threads are assigned to each one.',
    href: '/projects',
    linkLabel: 'View projects',
  },
  {
    icon: <FontAwesomeIcon icon={faRulerCombined} size='2x' />,
    title: 'Fabric Calculator',
    description:
      'Calculate required fabric dimensions from stitch counts for any count Aida or evenweave.',
    href: '/fabric-calculator',
    linkLabel: 'Open calculator',
  },
  {
    icon: <FontAwesomeIcon icon={faCalculator} size='2x' />,
    title: 'Floss Use Calculator',
    description:
      'Estimate how many skeins you need based on stitch count, strand count, and fabric type.',
    href: '/floss-calculator',
    linkLabel: 'Open calculator',
  },
];

const FeaturesSection = () => {
  return (
    <section className={`${styles.features} py-5`}>
      <div className='container'>
        <h2 className={`${styles.featuresHeading} text-center fw-bold mb-2`}>
          Everything you need
        </h2>
        <p className={`${styles.featuresSubtitle} text-center mb-5`}>
          Tools built for embroiderers, by embroiderers.
        </p>
        <div className='row g-4'>
          {features.map((feature) => (
            <div key={feature.title} className='col-sm-6 col-lg-3'>
              <div className={`${styles.featureCard} card h-100`}>
                <div className='card-body d-flex flex-column p-4'>
                  <div className={`${styles.featureIcon} mb-3`}>{feature.icon}</div>
                  <h3 className='card-title h5 fw-semibold mb-2'>{feature.title}</h3>
                  <p className='card-text text-muted small flex-grow-1'>
                    {feature.description}
                  </p>
                  <Link
                    href={feature.href}
                    className={`${styles.featureLink} mt-3 fw-medium small`}
                  >
                    {feature.linkLabel} →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
