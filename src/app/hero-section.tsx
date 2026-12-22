import Link from 'next/link';

import styles from './page.module.scss';

const COLORS = ['#5a7a5b', '#d4e2d4', '#86737b', '#ffe3e4', '#a8c7a9'];

const CrossStitchArt = () => {
  const paths: React.ReactNode[] = [];
  for (let y = 0; y < 5; y++) {
    for (let x = 0; x < 7; x++) {
      if ((x + y) % 3 === 2) continue;
      const k = COLORS[(x * 3 + y * 5) % COLORS.length];
      const X = 6 + x * 14;
      const Y = 6 + y * 14;
      paths.push(
        <path
          key={`${x}-${y}`}
          d={`M${X} ${Y}l9 9M${X + 9} ${Y}l-9 9`}
          stroke={k}
          strokeWidth='3.4'
          strokeLinecap='round'
        />,
      );
    }
  }
  return (
    <svg viewBox='0 0 104 76' aria-hidden='true' width='208' height='152'>
      {paths}
    </svg>
  );
};

const HeroSection = () => {
  return (
    <section className={styles.hero}>
      <div className='container py-2'>
        <div className='row align-items-center'>
          <div className='col-lg-7'>
            <p
              className={`${styles.heroEyebrow} text-uppercase fw-semibold mb-2`}
            >
              Embroidery Management
            </p>
            <h1 className={`${styles.heroHeading} display-4 mb-3`}>
              Your thread stash,
              <br />
              beautifully organised.
            </h1>
            <p className={`${styles.heroSubtitle} lead mb-4`}>
              Track your embroidery floss inventory, manage projects, and plan
              your stitching with handy calculators — all in one place.
            </p>
            <div className='d-flex gap-3 flex-wrap'>
              <Link
                href='/threads'
                className={`btn btn-lg ${styles.btnPrimary}`}
              >
                Browse threads
              </Link>
              <Link
                href='/projects'
                className={`btn btn-lg ${styles.btnOutline}`}
              >
                View projects
              </Link>
            </div>
          </div>
          <div className='col-lg-5 d-none d-lg-flex justify-content-center'>
            <div className={styles.heroDecoration}>
              <CrossStitchArt />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
