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
    <div className='card p-3'>
      <form onSubmit={calculatePatternDimensions}>
        <h5>Pattern size</h5>
        <div className='d-flex align-items-center justify-content-between my-4'>
          <input
            type='number'
            className='form-control w-25'
            name='stitchesHeight'
            aria-label='stitches height'
            defaultValue='100'
            min={1}
          />
          <span className='mx-2'>stitches high by</span>
          <input
            type='number'
            className='form-control w-25'
            name='stitchesWidth'
            aria-label='stitches width'
            defaultValue='100'
            min={1}
          />
          <span className='mx-2'>stitches wide</span>
        </div>
        <hr />
        <h5 className='mt-4 mb-3'>Fabric details</h5>
        <div className='form-check mb-3'>
          <input
            className='form-check-input'
            type='checkbox'
            name='overTwo'
            id='overTwo'
            checked={isOverTwo}
            onChange={(e) => setIsOverTwo(e.target.checked)}
          />
          <label className='form-check-label' htmlFor='overTwo'>
            Linen over 2
          </label>
        </div>
        <div className='row mb-3 align-items-center'>
          <label htmlFor='fabricCount' className='col-sm-3 col-form-label'>
            Fabric count (threads per inch)
          </label>
          <div className='col-sm-9'>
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
        </div>
        <div className='row mb-3 align-items-center'>
          <label htmlFor='borderSize' className='col-sm-3 col-form-label'>
            Extra fabric for border
          </label>
          <div className='col-sm-9'>
            <input
              type='number'
              className='form-control'
              id='borderSize'
              name='borderSize'
              aria-label='border size'
              defaultValue='2'
              min={0}
            />
          </div>
          <small className='form-text'>
            Choose a size in the same unit as the final result (in or cm).
          </small>
        </div>
        <div className='form-check mb-3'>
          <input
            className='form-check-input'
            type='checkbox'
            name='isInches'
            id='checkDefault'
          />
          <label className='form-check-label' htmlFor='checkDefault'>
            Show result in inches
          </label>
        </div>
        <div className='w-100 d-flex justify-content-center'>
          <button type='submit' className='btn btn-primary'>
            Calculate
          </button>
        </div>
      </form>
      {patternHeight && patternWidth && (
        <div className='card mt-3 p-4'>
          <h6>Recommended fabric size</h6>
          <span className='d-flex justify-content-center fw-bold fs-5'>
            {patternHeight} × {patternWidth} {unit}
          </span>
        </div>
      )}
    </div>
  );
};

export default Calculator;
