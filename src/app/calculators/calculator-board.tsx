'use client';

import { useState } from 'react';

import CountField from '@/components/count-field';

import styles from './calculators.module.scss';
import FabricCalculator from './fabric-calculator';
import FlossCalculator from './floss-calculator';

// Both answers depend on the fabric, so it is picked once, above them.
const CalculatorBoard = () => {
  const [count, setCount] = useState(14);
  const [overTwo, setOverTwo] = useState(false);

  return (
    <>
      <div className={`panel ${styles.fabric}`}>
        <CountField
          id='fabric-count'
          count={count}
          overTwo={overTwo}
          onCount={setCount}
          onOverTwo={setOverTwo}
        />
      </div>
      <div className={styles.cards}>
        <FabricCalculator count={count} overTwo={overTwo} />
        <FlossCalculator count={count} overTwo={overTwo} />
      </div>
    </>
  );
};

export default CalculatorBoard;
