import { ReactNode } from 'react';

interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  min?: number;
  onChange: (value: string) => void;
  // Shown under the field
  children?: ReactNode;
}

const NumberField = ({
  id,
  label,
  value,
  min = 1,
  onChange,
  children,
}: NumberFieldProps) => (
  <div>
    <label htmlFor={id} className='form-label'>
      {label}
    </label>
    <input
      id={id}
      type='number'
      inputMode='decimal'
      className='form-control'
      min={min}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
    {children}
  </div>
);

export default NumberField;
