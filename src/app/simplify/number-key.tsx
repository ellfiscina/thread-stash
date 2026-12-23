'use client';

import { useState } from 'react';

import { codeOf, DMC } from '@/lib/dmc';
import { Chart, Colour } from '@/lib/pattern/types';

import styles from './simplify.module.scss';
import Symbol from './symbol';

interface NumberKeyProps {
  chart: Chart;
  missing: number;
  onChange: (id: number, code: string | null) => void;
}

interface FieldProps {
  colour: Colour;
  onChange: (code: string | null) => void;
}

const Field = ({ colour, onChange }: FieldProps) => {
  const [text, setText] = useState(colour.code ?? '');
  const unknown = text.trim() !== '' && !codeOf(text);

  return (
    <div>
      <Symbol colour={colour} />
      <input
        className={`form-control ${unknown || !colour.code ? 'is-invalid' : ''}`}
        aria-label={`DMC number for this symbol, ${colour.n} stitches`}
        placeholder='DMC'
        autoComplete='off'
        value={text}
        onChange={(event) => setText(event.target.value)}
        onBlur={() => {
          if (!unknown && codeOf(text) !== colour.code) onChange(codeOf(text));
        }}
      />
      <span>
        {unknown
          ? 'Not a DMC number'
          : colour.code
            ? DMC[colour.code][1]
            : 'No number yet'}
        <span className='soft d-block'>{colour.n} stitches</span>
      </span>
    </div>
  );
};

const NumberKey = ({ chart, missing, onChange }: NumberKeyProps) => (
  <details open={missing > 0}>
    <summary>
      {missing
        ? `${missing} symbols need a DMC number`
        : 'See or correct the DMC numbers'}
    </summary>
    <p className='soft'>
      {missing
        ? `Type the number for each symbol, from the pattern’s key. Without one, a symbol ${
            chart.blackAndWhite || chart.kind === 'pdf'
              ? 'is left unchanged.'
              : 'uses its printed colour, which can mislead.'
          }`
        : 'Change a number here if it was read wrong.'}
    </p>
    <div className={styles.key}>
      {chart.colors.map((colour) => (
        <Field
          // Starts over when the number changes from outside the box
          key={`${colour.id}-${colour.code}`}
          colour={colour}
          onChange={(code) => onChange(colour.id, code)}
        />
      ))}
    </div>
  </details>
);

export default NumberKey;
