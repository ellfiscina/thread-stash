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
    <div className='calc-card'>
      <form onSubmit={estimateFlossUsage}>
        <h5>Stitch details</h5>
        <div className='mb-3'>
          <label
            htmlFor='stitchesCount'
            className='form-label small fw-semibold'
          >
            Total stitch count
          </label>
          <input
            type='number'
            className='form-control'
            id='stitchesCount'
            name='stitchesCount'
            defaultValue='100'
            min={1}
          />
        </div>

        <div className='mb-3'>
          <label
            htmlFor='strandsCount'
            className='form-label small fw-semibold'
          >
            Number of strands
          </label>
          <input
            type='number'
            className='form-control'
            id='strandsCount'
            name='strandsCount'
            defaultValue='2'
            min={1}
          />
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

        <div className='form-check mb-4'>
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

        <button type='submit' className='btn btn-primary rounded-pill px-4'>
          Calculate
        </button>
      </form>

      {skeinsUsed && (
        <div className='calc-result-box'>
          <span className='calc-result-num'>{skeinsUsed}</span>
          <span className='calc-result-unit'>
            {skeinsUsed === 1 ? 'skein' : 'skeins'}
          </span>
        </div>
      )}
    </div>
  );
};

export default Calculator;
