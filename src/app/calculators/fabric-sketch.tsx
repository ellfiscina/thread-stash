import styles from './calculators.module.scss';

interface FabricSketchProps {
  width: number;
  height: number;
  extra: number;
}

const BOX = 112;
const CROSS = 7;

// The piece to cut, to scale, with the stitched area in the middle. The answer
// beside it says the same in words.
const FabricSketch = ({ width, height, extra }: FabricSketchProps) => {
  const scale = BOX / Math.max(width + 2 * extra, height + 2 * extra);
  const [w, h, edge] = [width, height, extra].map((side) => side * scale);
  // Stretched a little so that only whole crosses fit the design
  const [crossW, crossH] = [w, h].map(
    (side) => side / Math.max(1, Math.round(side / CROSS)),
  );

  return (
    <svg
      className={styles.sketch}
      width={w + 2 * edge + 2}
      height={h + 2 * edge + 2}
      aria-hidden='true'
    >
      <defs>
        <pattern
          id='cross-stitches'
          x={1 + edge}
          y={1 + edge}
          width={crossW}
          height={crossH}
          viewBox={`0 0 ${CROSS} ${CROSS}`}
          patternUnits='userSpaceOnUse'
        >
          <path d='M1.5 1.5l4 4m0-4l-4 4' />
        </pattern>
      </defs>
      <rect
        className={styles.cloth}
        x='1'
        y='1'
        width={w + 2 * edge}
        height={h + 2 * edge}
        rx='3'
      />
      <rect
        x={1 + edge}
        y={1 + edge}
        width={w}
        height={h}
        fill='url(#cross-stitches)'
      />
    </svg>
  );
};

export default FabricSketch;
