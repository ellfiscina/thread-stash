'use client';

import Link from 'next/link';
import { useDeferredValue, useMemo, useRef, useState } from 'react';

import { labelOf } from '@/lib/dmc';
import { looksDrawn } from '@/lib/pattern/line-art';
import {
  chartFromPicture,
  simplifyChart,
  statsOf,
  withNumbers,
} from '@/lib/pattern/model';
import { openPattern, PatternError, toCanvas } from '@/lib/pattern/open-file';
import { Chart, Level, PictureOptions, Swaps } from '@/lib/pattern/types';

import ChartView from './chart-view';
import NumberKey from './number-key';
import PictureSettings, { pictureDefaults } from './picture-settings';
import Range from './range';
import SaveStep, { SaveTarget } from './save-step';
import styles from './simplify.module.scss';
import Symbol from './symbol';
import ThreadsStep from './threads-step';

const levels: { label: string; text: string; level: Level }[] = [
  {
    label: 'Light',
    text: 'Joins colours you can hardly tell apart and removes lone stitches.',
    level: { near: 2.5, size: 1, contrast: 10 },
  },
  {
    label: 'Medium',
    text: 'A good start for most patterns.',
    level: { near: 5, size: 2, contrast: 16 },
  },
  {
    label: 'Strong',
    text: 'Much simpler, but faces and fine details can suffer.',
    level: { near: 8, size: 4, contrast: 26 },
  },
];

const pictureLevel = (drawing: boolean): Level => ({
  near: 0,
  size: drawing ? 2 : 3,
  contrast: drawing ? 40 : 50,
});

interface SimplifierProps {
  owned: Record<string, number>;
  projects: SaveTarget[];
  // The project this pattern was opened for
  projectId?: number;
  unlocked: boolean;
  unlockable: boolean;
}

const number = (n: number) => n.toLocaleString('en');

const Simplifier = ({
  owned,
  projects,
  projectId,
  unlocked,
  unlockable,
}: SimplifierProps) => {
  const [source, setSource] = useState<Chart | null>(null);
  const [fileId, setFileId] = useState(0);
  const [picture, setPicture] = useState<HTMLCanvasElement | null>(null);
  const [options, setOptions] = useState<PictureOptions | null>(null);
  const [level, setLevel] = useState<Level>(levels[1].level);
  const [typed, setTyped] = useState<Record<number, string | null>>({});
  const [kept, setKept] = useState<Set<number>>(new Set());
  const [spots, setSpots] = useState<Set<number>>(new Set());
  const [swaps, setSwaps] = useState<Swaps>({});
  const [selected, setSelected] = useState(-1);
  const [message, setMessage] = useState('');
  const redraw = useRef<ReturnType<typeof setTimeout>>(undefined);
  const steady = useDeferredValue(level);

  const chart = useMemo(
    () => source && withNumbers(source, typed),
    [source, typed],
  );
  const before = useMemo(
    () => chart && statsOf(chart.map, chart.W, chart.H),
    [chart],
  );
  const result = useMemo(
    () => chart && simplifyChart(chart, steady, kept, spots),
    [chart, steady, kept, spots],
  );

  const clearChoices = () => {
    setTyped({});
    setKept(new Set());
    setSpots(new Set());
    setSwaps({});
    setSelected(-1);
  };

  const open = async (
    event: React.ChangeEvent<HTMLInputElement>,
    asPicture: boolean,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    clearTimeout(redraw.current);
    setMessage(asPicture ? 'Reading the picture…' : 'Reading the pattern…');
    await new Promise((resolve) => setTimeout(resolve, 50));
    try {
      if (asPicture) {
        const canvas = await toCanvas(file, 2400);
        const start = pictureDefaults(looksDrawn(canvas) as boolean);
        setSource(chartFromPicture(canvas, start));
        setPicture(canvas);
        setOptions(start);
        setLevel(pictureLevel(start.drawing));
      } else {
        setSource(await openPattern(file, setMessage));
        setPicture(null);
        setOptions(null);
        setLevel(levels[1].level);
      }
      clearChoices();
      setFileId((id) => id + 1);
      setMessage('');
    } catch (error) {
      console.error(error);
      setMessage(
        error instanceof PatternError
          ? error.message
          : 'That file couldn’t be opened. Try a PDF, JPG or PNG.',
      );
    }
  };

  const changePicture = (next: PictureOptions) => {
    setOptions(next);
    if (next.drawing !== options?.drawing) setLevel(pictureLevel(next.drawing));
    clearTimeout(redraw.current);
    redraw.current = setTimeout(() => {
      setSource(chartFromPicture(picture!, next));
      clearChoices();
    }, 250);
  };

  const keep = (id: number, on: boolean) => {
    const next = new Set(kept);
    if (on) next.add(id);
    else next.delete(id);
    setKept(next);
  };

  const keepSpot = () => {
    const { W, H } = chart!;
    const next = new Set(spots);
    const [x, y] = [selected % W, Math.floor(selected / W)];
    for (let r = Math.max(0, y - 2); r <= Math.min(H - 1, y + 2); r++) {
      for (let c = Math.max(0, x - 2); c <= Math.min(W - 1, x + 2); c++) {
        next.add(r * W + c);
      }
    }
    setSpots(next);
  };

  const nameOf = (id: number) => {
    const code = swaps[id] ?? chart!.colors[id].code;
    return code ? `DMC ${labelOf(code)}` : 'a symbol without a number';
  };

  const fileButtons = (
    <>
      <label className='btn btn-primary file-btn'>
        Open a pattern
        <input
          type='file'
          accept='application/pdf,image/*'
          onChange={(event) => open(event, false)}
        />
      </label>
      <label className='btn btn-quiet file-btn'>
        Start from a picture
        <input
          type='file'
          accept='image/*'
          onChange={(event) => open(event, true)}
        />
      </label>
    </>
  );

  if (!chart || !result || !before) {
    return (
      <>
        <h1 className='mb-1'>Simplify a pattern</h1>
        <p className='lead-note'>
          Fewer near-identical colours, fewer scattered single stitches, and a
          thread list checked against your stash.
        </p>
        <div className='d-flex flex-wrap gap-2'>{fileButtons}</div>
        <p className='mt-3 fw-semibold' role='status'>
          {message}
        </p>
        <p className='soft lead-note'>
          Open a pattern as a PDF or a sharp screenshot, in colour or black and
          white. Or start from a photo or drawing and get a new pattern. Your
          file is read on this device and never uploaded. It’s forgotten when
          you leave this page.
        </p>
        {!unlocked && (
          <div className='panel mt-4'>
            <h2>See the rest of Thread Stash</h2>
            <p className='soft'>
              Browse a made-up stash and its projects, and try changing them.
            </p>
            <Link href='/demo' className='btn btn-quiet'>
              Open the demo
            </Link>
          </div>
        )}
      </>
    );
  }

  const missing = chart.colors.filter((colour) => !colour.code).length;
  const from = selected >= 0 ? chart.map[selected] : -1;
  const to = selected >= 0 ? result.map[selected] : -1;
  const same = (a: Level, b: Level) =>
    a.near === b.near && a.size === b.size && a.contrast === b.contrast;

  return (
    <>
      <h1 className='mb-1'>Simplify a pattern</h1>
      <p className='lead-note' role='status'>
        {message ||
          `${chart.W} × ${chart.H}, ${number(before.tot)} stitches, ${chart.colors.length} colours. ${chart.note ?? ''}`}
      </p>
      <div className='d-flex flex-wrap gap-2'>{fileButtons}</div>

      <section className={styles.step}>
        <h2>
          {options
            ? '1. Set up your picture'
            : '1. Choose how much to simplify'}
        </h2>
        <div className={styles.split}>
          <div>
            {options ? (
              <PictureSettings
                options={options}
                height={chart.H}
                onChange={changePicture}
              />
            ) : (
              levels.map(({ label, text, level: preset }) => (
                <button
                  key={label}
                  type='button'
                  className={styles.level}
                  aria-pressed={same(preset, level)}
                  onClick={() => setLevel(preset)}
                >
                  <strong>{label}</strong>
                  {text}
                </button>
              ))
            )}
            <p className='mt-3 mb-0'>
              <strong className='d-block'>
                {before.colors === result.stats.colors
                  ? `${before.colors} colours, none joined`
                  : `${before.colors} colours become ${result.stats.colors}`}
              </strong>
              <strong className='d-block'>
                {number(before.conf)} scattered stitches become{' '}
                {number(result.stats.conf)}
              </strong>
              <span className='soft'>
                {Math.round((100 * result.changed) / before.tot)}% of the
                pattern changes.
              </span>
            </p>
            <details className='mt-2'>
              <summary>Adjust it myself</summary>
              <Range
                id='near'
                label='Join similar colours'
                hint='Further right: fewer colours.'
                value={level.near}
                shown={level.near ? String(level.near) : 'Off'}
                min={0}
                max={14}
                step={0.5}
                onChange={(near) => setLevel({ ...level, near })}
              />
              <Range
                id='size'
                label='Remove scattered stitches'
                hint='Further right: bigger groups are removed too.'
                value={level.size}
                shown={level.size ? `Up to ${level.size}` : 'Off'}
                min={0}
                max={8}
                onChange={(size) => setLevel({ ...level, size })}
              />
              <Range
                id='contrast'
                label='Remove highlights and dark dots too'
                hint='Further left: sparkles, eyes and outlines stay.'
                value={level.contrast}
                min={4}
                max={50}
                onChange={(contrast) => setLevel({ ...level, contrast })}
              />
            </details>
          </div>

          <div>
            <ChartView
              key={fileId}
              chart={chart}
              result={result}
              swaps={swaps}
              spots={spots}
              selected={selected}
              onSelect={setSelected}
            />
            {from < 0 ? (
              <p className='soft'>
                Tap a stitch to see its thread, or to bring back something
                important that disappeared.
              </p>
            ) : (
              <div className='panel'>
                <div className='d-flex align-items-center gap-3'>
                  <Symbol colour={chart.colors[from]} />
                  {to !== from && (
                    <Symbol colour={chart.colors[to]} swaps={swaps} />
                  )}
                  <span>
                    {to === from
                      ? `This stitch is ${nameOf(to)}.`
                      : `This stitch was ${chart.colors[from].code ? `DMC ${labelOf(chart.colors[from].code)}` : 'another symbol'} and is now ${nameOf(to)}.`}
                  </span>
                </div>
                {to !== from && (
                  <div className='d-grid gap-2 mt-3'>
                    <button
                      type='button'
                      className='btn btn-primary'
                      onClick={keepSpot}
                    >
                      Leave this spot as it was
                    </button>
                    <button
                      type='button'
                      className='btn btn-quiet'
                      onClick={() => keep(from, true)}
                    >
                      Never change this colour
                    </button>
                  </div>
                )}
              </div>
            )}
            {(spots.size > 0 || kept.size > 0) && (
              <button
                type='button'
                className='btn btn-quiet mt-2'
                onClick={() => {
                  setSpots(new Set());
                  setKept(new Set());
                }}
              >
                Clear the spots and colours I protected
              </button>
            )}
          </div>
        </div>
      </section>

      <section className={styles.step}>
        <h2>2. Check your threads</h2>
        <NumberKey
          key={`${fileId}-${missing > 0}`}
          chart={chart}
          missing={missing}
          onChange={(id, code) => {
            setTyped({ ...typed, [id]: code });
            const rest = { ...swaps };
            delete rest[id];
            setSwaps(rest);
          }}
        />
        <ThreadsStep
          chart={chart}
          result={result}
          owned={owned}
          unlocked={unlocked}
          swaps={swaps}
          kept={kept}
          onSwaps={setSwaps}
          onKeep={keep}
        />
      </section>

      <section className={styles.step}>
        <h2>3. Save your new pattern</h2>
        <SaveStep
          key={`${fileId}-${unlocked}`}
          chart={chart}
          result={result}
          swaps={swaps}
          projects={projects}
          projectId={projectId}
          unlocked={unlocked}
          unlockable={unlockable}
        />
      </section>
    </>
  );
};

export default Simplifier;
