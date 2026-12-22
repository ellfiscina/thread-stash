import CalcNav from '@/components/layout/calc-nav';
import PageHeader from '@/components/layout/page-header';

import Calculator from './calculator';

const FlossCalculator = () => {
  return (
    <>
      <PageHeader
        title='Tools'
        subtitle='Calculators to help plan your embroidery projects.'
      />
      <CalcNav active='floss' />
      <div className='page-content'>
        <div className='container py-4'>
          <Calculator />
        </div>
      </div>
    </>
  );
};

export default FlossCalculator;
