import { FAMILY } from '@/lib/pattern/picture';
import { PictureOptions } from '@/lib/pattern/types';

import Range from './range';

export const pictureDefaults = (drawing: boolean): PictureOptions => ({
  drawing,
  width: drawing ? 230 : 120,
  family: drawing ? 'Browns' : 'Greys',
  shades: 5,
  tones: 1,
  fine: 85,
  shade: 45,
  detail: 60,
  smooth: 1,
  light: 0,
  fabric: false,
});

interface PictureSettingsProps {
  options: PictureOptions;
  height: number;
  onChange: (options: PictureOptions) => void;
}

const cm = (stitches: number, count: number) =>
  Math.round((stitches / count) * 2.54);

const PictureSettings = ({
  options,
  height,
  onChange,
}: PictureSettingsProps) => {
  const set = (change: Partial<PictureOptions>) =>
    onChange({ ...options, ...change });
  const { drawing, width } = options;

  return (
    <>
      <div className='d-flex gap-2' role='group' aria-label='Kind of picture'>
        {[false, true].map((kind) => (
          <button
            key={String(kind)}
            type='button'
            className='btn btn-quiet flex-fill'
            aria-pressed={drawing === kind}
            onClick={() => kind !== drawing && onChange(pictureDefaults(kind))}
          >
            {kind ? 'Drawing' : 'Photo'}
          </button>
        ))}
      </div>
      <Range
        id='width'
        label='Stitches wide'
        value={width}
        min={40}
        max={320}
        step={5}
        hint={`${width} × ${height} stitches: ${cm(width, 14)} × ${cm(height, 14)} cm on 14 count, ${cm(width, 18)} × ${cm(height, 18)} cm on 18 count.`}
        onChange={(value) => set({ width: value })}
      />
      {drawing ? (
        <div className='mt-3'>
          <label htmlFor='tones' className='form-label'>
            Shading
          </label>
          <select
            id='tones'
            className='form-select'
            value={options.tones}
            onChange={(event) => set({ tones: Number(event.target.value) })}
          >
            <option value={0}>Outlines only</option>
            <option value={1}>One shade</option>
            <option value={2}>Two shades</option>
          </select>
        </div>
      ) : (
        <Range
          id='shades'
          label='Number of shades'
          value={options.shades}
          min={2}
          max={FAMILY[options.family as keyof typeof FAMILY].length}
          onChange={(value) => set({ shades: value })}
        />
      )}
      <div className='mt-3'>
        <label htmlFor='family' className='form-label'>
          Colour
        </label>
        <select
          id='family'
          className='form-select'
          value={options.family}
          onChange={(event) => {
            const family = event.target.value as keyof typeof FAMILY;
            set({
              family,
              shades: Math.min(options.shades, FAMILY[family].length),
            });
          }}
        >
          {Object.keys(FAMILY).map((family) => (
            <option key={family}>{family}</option>
          ))}
        </select>
      </div>
      <details className='mt-2'>
        <summary>More picture settings</summary>
        {drawing ? (
          <>
            <Range
              id='fine'
              label='Keep fine lines'
              value={options.fine}
              min={0}
              max={100}
              step={5}
              onChange={(value) => set({ fine: value })}
            />
            <Range
              id='shade'
              label='Amount of shading'
              value={options.shade}
              min={0}
              max={100}
              step={5}
              onChange={(value) => set({ shade: value })}
            />
          </>
        ) : (
          <>
            <Range
              id='detail'
              label='Bring out details'
              value={options.detail}
              min={0}
              max={150}
              step={10}
              onChange={(value) => set({ detail: value })}
            />
            <Range
              id='smooth'
              label='Smooth out speckle'
              value={options.smooth}
              min={0}
              max={4}
              onChange={(value) => set({ smooth: value })}
            />
          </>
        )}
        <Range
          id='light'
          label='Lighter or darker'
          value={options.light}
          shown={
            options.light > 0
              ? 'Lighter'
              : options.light < 0
                ? 'Darker'
                : 'As it is'
          }
          min={-60}
          max={60}
          step={5}
          onChange={(value) => set({ light: value })}
        />
        {!drawing && (
          <div className='form-check mt-3'>
            <input
              id='bare'
              type='checkbox'
              className='form-check-input'
              checked={options.fabric}
              onChange={(event) => set({ fabric: event.target.checked })}
            />
            <label htmlFor='bare' className='form-check-label'>
              Leave the lightest shade as bare fabric
            </label>
          </div>
        )}
      </details>
    </>
  );
};

export default PictureSettings;
