'use client';

import { useState } from 'react';

import CountField from '@/components/count-field';
import { skeinsFor } from '@/lib/calc';

import styles from './calculators.module.scss';
import NumberField from './number-field';

const FlossCalculator = () => {
  const [stitches, setStitches] = useState('1000');
  const [strands, setStrands] = useState('2');
  const [count, setCount] = useState(14);
  const [overTwo, setOverTwo] = useState(false);

  const ready = Number(stitches) > 0 && Number(strands) > 0;
  const skeins = ready
    ? skeinsFor(Number(stitches), Number(strands), count, overTwo)
    : 0;

  return (
    <div className='panel'>
      <h2>How many skeins you need</h2>
      <p className={styles.answer} aria-live='polite'>
        {ready
          ? `${skeins} ${skeins === 1 ? 'skein' : 'skeins'}`
          : 'Enter the stitch count'}
      </p>
      <div className={styles.fields}>
        <NumberField
          id='stitches'
          label='Stitches in one colour'
          value={stitches}
          onChange={setStitches}
        />
        <NumberField
          id='strands'
          label='Strands'
          value={strands}
          onChange={setStrands}
        />
        <CountField
          id='floss-count'
          count={count}
          overTwo={overTwo}
          onCount={setCount}
          onOverTwo={setOverTwo}
        />
      </div>
    </div>
  );
};

export default FlossCalculator;
