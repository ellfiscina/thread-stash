import type { CSSProperties } from 'react';

import Link from 'next/link';

import styles from './page.module.scss';

const HeroSection = () => {
  return (
    <section className={styles.hero}>
      <div className='container py-5'>
        <div className='row align-items-center'>
          <div className='col-lg-7'>
            <p className={`${styles.heroEyebrow} text-uppercase fw-semibold mb-2`}>
              Embroidery Management
            </p>
            <h1 className={`${styles.heroHeading} display-4 fw-bold mb-3`}>
              Your thread stash,
              <br />
              beautifully organised.
            </h1>
            <p className={`${styles.heroSubtitle} lead mb-4`}>
              Track your embroidery floss inventory, manage projects, and plan
              your stitching with handy calculators — all in one place.
            </p>
            <div className='d-flex gap-3 flex-wrap'>
              <Link href='/threads' className={`btn btn-lg ${styles.btnPrimary}`}>
                Browse Threads
              </Link>
              <Link href='/projects' className={`btn btn-lg ${styles.btnOutline}`}>
                View Projects
              </Link>
            </div>
          </div>
          <div className='col-lg-5 d-none d-lg-flex justify-content-center'>
            <div className={styles.heroDecoration}>
              <div className={styles.swatch} style={{ '--swatch-color': '#dfb0ff' } as CSSProperties} />
              <div className={styles.swatch} style={{ '--swatch-color': '#f4d9ff' } as CSSProperties} />
              <div className={styles.swatch} style={{ '--swatch-color': '#9c7bb2' } as CSSProperties} />
              <div className={styles.swatch} style={{ '--swatch-color': '#c8a0e0' } as CSSProperties} />
              <div className={styles.swatch} style={{ '--swatch-color': '#e5bfff' } as CSSProperties} />
              <div className={styles.swatch} style={{ '--swatch-color': '#7a5a90' } as CSSProperties} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
