import { useState } from 'react';

import { fabricSize } from '@/lib/calc';

import styles from './calculators.module.scss';
import Choice from './choice';
import FabricSketch from './fabric-sketch';
import NumberField from './number-field';

interface FabricCalculatorProps {
  count: number;
  overTwo: boolean;
}

const FabricCalculator = ({ count, overTwo }: FabricCalculatorProps) => {
  const [width, setWidth] = useState('100');
  const [height, setHeight] = useState('100');
  const [border, setBorder] = useState('5');
  const [unit, setUnit] = useState('cm');

  const ready = Number(width) > 0 && Number(height) > 0;
  const extra = Math.max(0, Number(border) || 0);
  const size = (stitches: string, edge: number) =>
    fabricSize(Number(stitches), count, edge, unit === 'inches', overTwo);
  const short = unit === 'inches' ? 'in' : 'cm';

  return (
    <section className='panel'>
      <h2>How much fabric to cut</h2>
      <div className={styles.result}>
        <div aria-live='polite' aria-atomic='true'>
          {ready ? (
            <>
              <p className={styles.answer}>
                {size(width, extra)} × {size(height, extra)} {short}
              </p>
              <p className={styles.detail}>
                The design itself is{' '}
                <span className='d-inline-block'>
                  {size(width, 0)} × {size(height, 0)} {short}.
                </span>
              </p>
            </>
          ) : (
            <p className={styles.answer}>Enter the pattern size</p>
          )}
        </div>
        {ready && (
          <FabricSketch
            width={size(width, 0)}
            height={size(height, 0)}
            extra={extra}
          />
        )}
      </div>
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
        <NumberField
          id='border'
          label='Extra on each side'
          value={border}
          min={0}
          onChange={setBorder}
        />
        <Choice
          name='unit'
          label='Measure in'
          options={['cm', 'inches']}
          value={unit}
          onChange={setUnit}
        />
      </div>
    </section>
  );
};

export default FabricCalculator;
