import PageHeader from '@/components/layout/page-header';

import Calculator from './calculator';

const FabricCalculator = () => {
  return (
    <>
      <PageHeader
        title='Fabric Dimensions Calculator'
        subtitle='Calculate the right fabric size for your pattern, including seam allowance.'
      />
      <div className='page-content'>
        <div className='container py-4'>
          <Calculator />
        </div>
      </div>
    </>
  );
};

export default FabricCalculator;
