'use client';

import { useState } from 'react';

import { fabricCounts } from '@/lib/fabric-count';

const Calculator = () => {
  const [skeinsUsed, setSkeinsUsed] = useState<number>();
  const [isOverTwo, setIsOverTwo] = useState<boolean>(false);

  const estimateSkeins = (
    stitches: number,
    strands: number,
    fabricCount: number,
    overTwo: boolean,
  ) => {
    if (overTwo) {
      fabricCount = fabricCount / 2;
    }

    const stitchesPerSkein = 255 * (fabricCount / strands);

    return Math.ceil((stitches / stitchesPerSkein) * 10) / 10; // round up to 1 decimal
  };

  const estimateFlossUsage = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const fabricCount = Number(formData.get('fabricCount')) || 0;
    const strandsCount = Number(formData.get('strandsCount')) || 0;
    const stitchesCount = Number(formData.get('stitchesCount')) || 0;
    const overTwo = formData.get('overTwo') === 'on';

    if (fabricCount > 0 && strandsCount > 0 && stitchesCount > 0) {
      const skeins = estimateSkeins(
        stitchesCount,
        strandsCount,
        fabricCount,
        overTwo,
      );
      setSkeinsUsed(skeins);
    }
  };

  return (
    <div className='card p-3'>
      <form onSubmit={estimateFlossUsage}>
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
          <label htmlFor='overTwo' className='col-sm-3 col-form-label'>
            Linen over 2?
          </label>
          <div className='col-sm-9 d-flex align-items-center'>
            <input
              className='form-check-input'
              type='checkbox'
              name='overTwo'
              id='overTwo'
              checked={isOverTwo}
              onChange={(e) => setIsOverTwo(e.target.checked)}
            />
          </div>
        </div>

        <div className='row mb-3 align-items-center'>
          <label htmlFor='strandsCount' className='col-sm-3 col-form-label'>
            Number of strands
          </label>
          <div className='col-sm-9'>
            <input
              type='number'
              className='form-control'
              id='strandsCount'
              name='strandsCount'
              defaultValue='2'
              min={1}
            />
          </div>
        </div>

        <div className='row mb-3 align-items-center'>
          <label htmlFor='stitchesCount' className='col-sm-3 col-form-label'>
            Number of stitches
          </label>
          <div className='col-sm-9'>
            <input
              type='number'
              className='form-control'
              id='stitchesCount'
              name='stitchesCount'
              defaultValue='100'
              min={1}
            />
          </div>
        </div>

        <div className='w-100 d-flex justify-content-center'>
          <button type='submit' className='btn btn-primary'>
            Calculate
          </button>
        </div>
      </form>

      {skeinsUsed && (
        <div className='card mt-3 p-4'>
          <span className='d-flex justify-content-center fw-bold fs-5'>
            You&apos;re going to use approximately {skeinsUsed} skeins of thread
          </span>
        </div>
      )}
    </div>
  );
};

export default Calculator;
