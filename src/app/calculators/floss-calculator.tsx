import { useState } from 'react';

import { skeinsFor } from '@/lib/calc';

import styles from './calculators.module.scss';
import Choice from './choice';
import NumberField from './number-field';
import SkeinSketch from './skein-sketch';

interface FlossCalculatorProps {
  count: number;
  overTwo: boolean;
}

const FlossCalculator = ({ count, overTwo }: FlossCalculatorProps) => {
  const [stitches, setStitches] = useState('1000');
  const [strands, setStrands] = useState('2');

  const ready = Number(stitches) > 0;
  const skeins = ready
    ? skeinsFor(Number(stitches), Number(strands), count, overTwo)
    : 0;
  const whole = Math.ceil(skeins);

  return (
    <section className='panel'>
      <h2>How many skeins you need</h2>
      <div className={styles.result}>
        <div aria-live='polite' aria-atomic='true'>
          {ready ? (
            <>
              <p className={styles.answer}>
                {skeins} {skeins === 1 ? 'skein' : 'skeins'}
              </p>
              <p className={styles.detail}>
                {whole === 1
                  ? '1 whole skein is enough.'
                  : `${whole} whole skeins are enough.`}
              </p>
            </>
          ) : (
            <p className={styles.answer}>Enter the stitch count</p>
          )}
        </div>
        {ready && <SkeinSketch skeins={skeins} />}
      </div>
      <div className={styles.stack}>
        <NumberField
          id='stitches'
          label='Stitches in one colour'
          value={stitches}
          onChange={setStitches}
        />
        <Choice
          name='strands'
          label='Strands'
          options={['1', '2', '3', '4', '5', '6']}
          value={strands}
          onChange={setStrands}
        />
      </div>
    </section>
  );
};

export default FlossCalculator;
