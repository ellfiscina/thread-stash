interface RangeProps {
  id: string;
  label: string;
  hint?: string;
  value: number;
  shown?: string;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}

const Range = ({
  id,
  label,
  hint,
  value,
  shown,
  min,
  max,
  step = 1,
  onChange,
}: RangeProps) => (
  <div className='mt-3'>
    <label
      htmlFor={id}
      className='form-label mb-0 d-flex justify-content-between'
    >
      {label}
      <span>{shown ?? value}</span>
    </label>
    <input
      id={id}
      type='range'
      className='form-range py-2'
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
    />
    {hint && <small className='soft d-block'>{hint}</small>}
  </div>
);

export default Range;
