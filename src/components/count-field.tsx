import { fabricCounts } from '@/lib/fabric-count';

interface CountFieldProps {
  id: string;
  count: number;
  overTwo: boolean;
  onCount: (count: number) => void;
  onOverTwo: (overTwo: boolean) => void;
}

const CountField = ({
  id,
  count,
  overTwo,
  onCount,
  onOverTwo,
}: CountFieldProps) => (
  <div>
    <label htmlFor={id} className='form-label'>
      Fabric
    </label>
    <select
      id={id}
      className='form-select'
      value={count}
      onChange={(event) => onCount(Number(event.target.value))}
    >
      {fabricCounts.map((option) => (
        <option key={option} value={option}>
          {option} count
        </option>
      ))}
    </select>
    <div className='form-check mt-2'>
      <input
        id={`${id}-two`}
        type='checkbox'
        className='form-check-input'
        checked={overTwo}
        onChange={(event) => onOverTwo(event.target.checked)}
      />
      <label htmlFor={`${id}-two`} className='form-check-label'>
        Stitched over two threads
      </label>
    </div>
  </div>
);

export default CountField;
