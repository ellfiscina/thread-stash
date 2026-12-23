import styles from './calculators.module.scss';

const MOST = 6;

// The skeins to have at hand, filled as far as they get used. The answer beside
// them says the same in words.
const SkeinSketch = ({ skeins }: { skeins: number }) => {
  const whole = Math.ceil(skeins);
  const drawn = whole > MOST ? MOST - 1 : whole;

  return (
    <div
      className={`${styles.skeins} ${whole > 3 ? styles.many : ''}`}
      aria-hidden='true'
    >
      {Array.from({ length: drawn }, (_, i) => (
        <span
          key={i}
          style={
            {
              '--used': `${Math.min(1, skeins - i) * 100}%`,
            } as React.CSSProperties
          }
        />
      ))}
      {whole > drawn && <b>+{whole - drawn}</b>}
    </div>
  );
};

export default SkeinSketch;
