import Calculator from './calculator';

const FabricCalculator = () => {
  return (
    <div className='container my-4'>
      <h2>Fabric Dimensions Calculator</h2>
      <div>
        <p>Choose the dimensions for your pattern</p>
        <Calculator />
      </div>
    </div>
  );
};

export default FabricCalculator;
