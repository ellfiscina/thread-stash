'use client';

import { useState } from 'react';

import { fabricCounts } from '@/lib/fabric-count';

const Calculator = () => {
  const [patternHeight, setPatternHeight] = useState<number>();
  const [patternWidth, setPatternWidth] = useState<number>();
  const [unit, setUnit] = useState<'cm' | 'in'>('cm');
  const [isOverTwo, setIsOverTwo] = useState<boolean>(false);

  const getFinalSize = (
    inches: number,
    isInches: boolean,
    borderSize: number,
  ) => {
    const size = isInches ? inches : inches * 2.54;
    return Number((size + 2 * borderSize).toFixed(1));
  };

  const calculatePatternDimensions = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const stHeight = Number(formData.get('stitchesHeight')) || 0;
    const stWidth = Number(formData.get('stitchesWidth')) || 0;
    let fabricCount = Number(formData.get('fabricCount')) || 0;
    const borderSize = Number(formData.get('borderSize')) || 0;
    const isInches = Boolean(formData.get('isInches'));
    const overTwo = Boolean(formData.get('overTwo'));

    if (stHeight > 0 && stWidth > 0 && fabricCount > 0) {
      if (overTwo) {
        fabricCount = fabricCount / 2;
      }

      const heightInInches = stHeight / fabricCount;
      const widthInInches = stWidth / fabricCount;

      setPatternHeight(getFinalSize(heightInInches, isInches, borderSize));
      setPatternWidth(getFinalSize(widthInInches, isInches, borderSize));
      setUnit(isInches ? 'in' : 'cm');
    }
  };

  return (
    <div className='calc-card'>
      <form onSubmit={calculatePatternDimensions}>
        <h5>Pattern size</h5>
        <div className='d-flex align-items-center gap-2 mb-4 flex-wrap'>
          <input
            type='number'
            className='form-control'
            style={{ width: '100px' }}
            name='stitchesHeight'
            aria-label='stitches height'
            defaultValue='100'
            min={1}
          />
          <span className='text-muted small'>stitches high by</span>
          <input
            type='number'
            className='form-control'
            style={{ width: '100px' }}
            name='stitchesWidth'
            aria-label='stitches width'
            defaultValue='100'
            min={1}
          />
          <span className='text-muted small'>stitches wide</span>
        </div>

        <h5 className='mt-2'>Fabric details</h5>
        <div className='mb-3'>
          <label htmlFor='fabricCount' className='form-label small fw-semibold'>
            Fabric count (threads per inch)
          </label>
          <select className='form-select' name='fabricCount' id='fabricCount'>
            {fabricCounts.map((count) => {
              const effective = isOverTwo ? count / 2 : count;
              const label = isOverTwo
                ? `${count} count (→ ${effective})`
                : `${count} count`;
              return (
                <option key={`${count}-count`} value={count}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>

        <div className='mb-3'>
          <label htmlFor='borderSize' className='form-label small fw-semibold'>
            Extra fabric for border
          </label>
          <input
            type='number'
            className='form-control'
            id='borderSize'
            name='borderSize'
            aria-label='border size'
            defaultValue='2'
            min={0}
          />
          <div className='form-text'>In the same unit as the final result.</div>
        </div>

        <div className='d-flex gap-4 mb-4 flex-wrap'>
          <div className='form-check'>
            <input
              className='form-check-input'
              type='checkbox'
              name='overTwo'
              id='overTwo'
              checked={isOverTwo}
              onChange={(e) => setIsOverTwo(e.target.checked)}
            />
            <label className='form-check-label small' htmlFor='overTwo'>
              Linen over 2
            </label>
          </div>
          <div className='form-check'>
            <input
              className='form-check-input'
              type='checkbox'
              name='isInches'
              id='checkDefault'
            />
            <label className='form-check-label small' htmlFor='checkDefault'>
              Show result in inches
            </label>
          </div>
        </div>

        <button type='submit' className='btn btn-primary rounded-pill px-4'>
          Calculate
        </button>
      </form>

      {patternHeight && patternWidth && (
        <div className='calc-result-box'>
          <span className='calc-result-num'>
            {patternHeight} × {patternWidth}
          </span>
          <span className='calc-result-unit'>{unit}</span>
        </div>
      )}
    </div>
  );
};

export default Calculator;
