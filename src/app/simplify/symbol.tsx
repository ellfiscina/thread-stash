'use client';

import { useEffect, useRef } from 'react';

import { tile } from '@/lib/pattern/tile';
import { Colour, Swaps } from '@/lib/pattern/types';

import styles from './simplify.module.scss';

const Symbol = ({ colour, swaps }: { colour: Colour; swaps?: Swaps }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = ref.current!.getContext('2d')!;
    context.clearRect(0, 0, 72, 72);
    context.drawImage(tile(colour, 72, swaps), 0, 0);
  }, [colour, swaps]);

  return <canvas ref={ref} width={72} height={72} className={styles.symbol} />;
};

export default Symbol;
