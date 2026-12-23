import FabricCalculator from './fabric-calculator';
import FlossCalculator from './floss-calculator';

const Tools = () => (
  <>
    <h1 className='mb-1'>Tools</h1>
    <p className='lead-note'>The answers update as you type.</p>
    <div className='row g-4'>
      <section className='col-lg-6'>
        <FabricCalculator />
      </section>
      <section className='col-lg-6'>
        <FlossCalculator />
      </section>
    </div>
  </>
);

export default Tools;
