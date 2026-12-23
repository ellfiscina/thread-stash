interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  min?: number;
  onChange: (value: string) => void;
}

const NumberField = ({
  id,
  label,
  value,
  min = 1,
  onChange,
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
  </div>
);

export default NumberField;
