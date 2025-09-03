import Calculator from './calculator';

const FlossCalculator = () => {
  return (
    <div className='container my-4'>
      <h2>Floss use estimation</h2>
      <div>
        <p>Choose the dimensions for your pattern</p>
        <Calculator />
      </div>
    </div>
  );
};

export default FlossCalculator;
