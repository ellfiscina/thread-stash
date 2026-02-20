import PageHeader from '@/components/layout/page-header';

import Calculator from './calculator';

const FlossCalculator = () => {
  return (
    <>
      <PageHeader
        title='Floss Use Calculator'
        subtitle='Estimate how many skeins you need based on stitch count and fabric type.'
      />
      <div className='page-content'>
        <div className='container py-4'>
          <Calculator />
        </div>
      </div>
    </>
  );
};

export default FlossCalculator;
