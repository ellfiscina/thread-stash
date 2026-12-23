import styles from './calculators.module.scss';

interface ChoiceProps {
  name: string;
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}

// Radio buttons drawn as one row of segments
const Choice = ({ name, label, options, value, onChange }: ChoiceProps) => (
  <div role='radiogroup' aria-labelledby={`${name}-label`}>
    <span id={`${name}-label`} className='form-label d-block'>
      {label}
    </span>
    <div className={styles.choice}>
      {options.map((option) => (
        <label key={option}>
          <input
            type='radio'
            name={name}
            value={option}
            checked={value === option}
            onChange={() => onChange(option)}
          />
          {option}
        </label>
      ))}
    </div>
  </div>
);

export default Choice;
