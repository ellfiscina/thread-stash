import Link from 'next/link';

import styles from './page.module.scss';

const SWATCHES = [
  // Row 1 – reds / oranges
  '#ffb3b3', '#ffccaa', '#ffeaaa', '#caf5c0', '#b3eaff',
  // Row 2 – blues / purples
  '#c4b3ff', '#f0b3e8', '#ff99bb', '#ff9966', '#ffe066',
  // Row 3 – greens / teals
  '#80e6c4', '#80ccff', '#9999ff', '#dd99ff', '#ffaacc',
  // Row 4 – muted naturals + primaries
  '#dfb0ff', '#b0d4b8', '#b0cfe8', '#f4d4b0', '#f4c2c2',
];

const HeroSection = () => {
  return (
    <section className={styles.heroSection}>
      <div className='container'>
        <div className='row align-items-center g-5'>
          {/* Left: copy */}
          <div className='col-lg-6'>
            <p className={`${styles.sectionLabel} text-secondary`}>Your craft, catalogued</p>

            <h1 className={`${styles.sectionHeading} mb-4`}>
              Every thread,{' '}
              <em className={styles.accentItalic}>beautifully</em> organised.
            </h1>

            <p className={styles.heroDesc}>
              Thread Stash keeps your entire embroidery floss collection and every project in one
              beautiful place — so you can spend less time searching and more time stitching.
            </p>

            <div className={styles.heroCta}>
              <Link href='/threads' className='btn btn-dark btn-lg px-4'>
                Start your stash
              </Link>
              <Link href='/projects' className='btn btn-outline-secondary btn-lg px-4'>
                Browse projects
              </Link>
            </div>
          </div>

          {/* Right: swatch grid */}
          <div className='col-lg-6 d-none d-lg-block'>
            <div className={styles.swatchGrid}>
              {SWATCHES.map((color, i) => (
                <div key={i} className={styles.swatch} style={{ backgroundColor: color }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
