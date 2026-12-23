'use client';

import { useState } from 'react';

import CountField from '@/components/count-field';
import { fabricSize } from '@/lib/calc';

import styles from './calculators.module.scss';
import NumberField from './number-field';

const FabricCalculator = () => {
  const [width, setWidth] = useState('100');
  const [height, setHeight] = useState('100');
  const [border, setBorder] = useState('5');
  const [count, setCount] = useState(14);
  const [overTwo, setOverTwo] = useState(false);
  const [inches, setInches] = useState(false);

  const size = (stitches: string) =>
    fabricSize(Number(stitches), count, Number(border) || 0, inches, overTwo);
  const ready = Number(width) > 0 && Number(height) > 0;

  return (
    <div className='panel'>
      <h2>How much fabric to cut</h2>
      <p className={styles.answer} aria-live='polite'>
        {ready
          ? `${size(width)} × ${size(height)} ${inches ? 'in' : 'cm'}`
          : 'Enter the pattern size'}
      </p>
      <div className={styles.fields}>
        <NumberField
          id='wide'
          label='Stitches wide'
          value={width}
          onChange={setWidth}
        />
        <NumberField
          id='high'
          label='Stitches high'
          value={height}
          onChange={setHeight}
        />
        <CountField
          id='fabric-count'
          count={count}
          overTwo={overTwo}
          onCount={setCount}
          onOverTwo={setOverTwo}
        />
        <div>
          <NumberField
            id='border'
            label={`Extra on each side (${inches ? 'in' : 'cm'})`}
            value={border}
            min={0}
            onChange={setBorder}
          />
          <div className='form-check mt-2'>
            <input
              id='inches'
              type='checkbox'
              className='form-check-input'
              checked={inches}
              onChange={(event) => setInches(event.target.checked)}
            />
            <label htmlFor='inches' className='form-check-label'>
              Use inches
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FabricCalculator;
