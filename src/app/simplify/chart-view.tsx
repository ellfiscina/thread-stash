'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { colourNow, tile } from '@/lib/pattern/tile';
import { Chart, Simplified, Swaps } from '@/lib/pattern/types';

import styles from './simplify.module.scss';

type View = 'before' | 'after' | 'changes';

interface ChartViewProps {
  chart: Chart;
  result: Simplified;
  swaps: Swaps;
  spots: Set<number>;
  selected: number;
  onSelect: (cell: number) => void;
}

const views: { value: View; label: string }[] = [
  { value: 'before', label: 'Before' },
  { value: 'after', label: 'After' },
  { value: 'changes', label: 'Changes' },
];

const SYMBOLS_FROM = 10; // smaller squares can't show a readable symbol

const ChartView = ({
  chart,
  result,
  swaps,
  spots,
  selected,
  onSelect,
}: ChartViewProps) => {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef(0);
  const [view, setView] = useState<View>('after');
  const [zoom, setZoom] = useState(0);
  const { W, H } = chart;

  // Start with the whole width of the pattern in view.
  const [fit, setFit] = useState(4);
  useEffect(() => {
    const measure = () =>
      box.current &&
      setFit(Math.max(2, Math.min(22, box.current.clientWidth / W)));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [W]);
  const cell = zoom ? Math.round(Math.min(44, fit * 1.6 ** zoom)) : fit;

  const draw = useCallback(() => {
    const area = box.current;
    const paper = canvas.current;
    if (!area || !paper) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.min(area.clientWidth, W * cell);
    const height = Math.min(area.clientHeight, H * cell);
    paper.width = Math.round(width * ratio);
    paper.height = Math.round(height * ratio);
    paper.style.width = `${width}px`;
    paper.style.height = `${height}px`;
    const context = paper.getContext('2d')!;
    const left = Math.min(area.scrollLeft, W * cell - width);
    const top = Math.min(area.scrollTop, H * cell - height);
    const size = cell * ratio;
    const at = (n: number) => Math.round(n * size);
    const map = view === 'before' ? chart.map : result.map;
    const now = view === 'before' ? undefined : swaps;
    const c0 = Math.floor(left / cell);
    const r0 = Math.floor(top / cell);
    const c1 = Math.min(W, Math.ceil((left + width) / cell));
    const r1 = Math.min(H, Math.ceil((top + height) / cell));
    const symbols = cell >= SYMBOLS_FROM;

    context.fillStyle = '#fff';
    context.fillRect(0, 0, paper.width, paper.height);
    context.translate(-Math.round(left * ratio), -Math.round(top * ratio));
    for (let r = r0; r < r1; r++) {
      for (let c = c0; c < c1; c++) {
        const i = r * W + c;
        const colour = chart.colors[map[i]];
        if (!colour) continue;
        const [x, y] = [at(c), at(r)];
        const [w, h] = [at(c + 1) - x, at(r + 1) - y];
        if (symbols) {
          context.drawImage(tile(colour, Math.round(size), now), x, y, w, h);
        } else {
          context.fillStyle = `rgb(${colourNow(colour, now).join()})`;
          context.fillRect(x, y, w, h);
        }
        if (
          view === 'changes' &&
          map[i] === chart.map[i] &&
          !swaps[colour.id]
        ) {
          context.fillStyle = 'rgba(255,255,255,.82)';
          context.fillRect(x, y, w, h);
        }
      }
    }
    if (symbols) {
      const line = (n: number, offset: number, vertical: boolean) => {
        const bold = (n + offset) % 10 === 0;
        const thick = bold ? Math.max(2, size * 0.1) : 1;
        context.fillStyle = bold ? '#000' : 'rgba(0,0,0,.35)';
        if (vertical) {
          context.fillRect(at(n) - thick / 2, at(r0), thick, at(r1) - at(r0));
        } else {
          context.fillRect(at(c0), at(n) - thick / 2, at(c1) - at(c0), thick);
        }
      };
      for (let c = c0; c <= c1; c++) line(c, chart.ox, true);
      for (let r = r0; r <= r1; r++) line(r, chart.oy, false);
    }
    context.strokeStyle = '#c2003f';
    context.lineWidth = Math.max(2, size * 0.12);
    context.beginPath();
    for (const i of spots) {
      const [x, y] = [i % W, Math.floor(i / W)];
      if (!spots.has(i - 1) || x === 0) {
        context.moveTo(at(x), at(y));
        context.lineTo(at(x), at(y + 1));
      }
      if (!spots.has(i + 1) || x === W - 1) {
        context.moveTo(at(x + 1), at(y));
        context.lineTo(at(x + 1), at(y + 1));
      }
      if (!spots.has(i - W)) {
        context.moveTo(at(x), at(y));
        context.lineTo(at(x + 1), at(y));
      }
      if (!spots.has(i + W)) {
        context.moveTo(at(x), at(y + 1));
        context.lineTo(at(x + 1), at(y + 1));
      }
    }
    context.stroke();
    if (selected >= 0) {
      const [x, y] = [at(selected % W), at(Math.floor(selected / W))];
      const side = Math.max(size, 8);
      for (const [color, wide] of [
        ['#fff', 5],
        ['#c2003f', 2.5],
      ] as const) {
        context.strokeStyle = color;
        context.lineWidth = wide;
        context.strokeRect(x, y, side, side);
      }
    }
  }, [chart, result, swaps, spots, selected, view, cell, W, H]);

  const redraw = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(draw);
  }, [draw]);
  useEffect(redraw, [redraw]);

  const changeZoom = (step: number) => {
    const area = box.current!;
    const next = Math.max(0, zoom + step);
    const size = next ? Math.round(Math.min(44, fit * 1.6 ** next)) : fit;
    const x = (area.scrollLeft + area.clientWidth / 2) / cell;
    const y = (area.scrollTop + area.clientHeight / 2) / cell;
    setZoom(next);
    requestAnimationFrame(() => {
      area.scrollLeft = x * size - area.clientWidth / 2;
      area.scrollTop = y * size - area.clientHeight / 2;
    });
  };

  const pick = (event: React.MouseEvent<HTMLDivElement>) => {
    const { left, top } = event.currentTarget.getBoundingClientRect();
    const x = Math.floor((event.clientX - left) / cell);
    const y = Math.floor((event.clientY - top) / cell);
    if (x < W && y < H && chart.map[y * W + x] >= 0) onSelect(y * W + x);
  };

  return (
    <div className={styles.viewer}>
      <div className={styles.viewBar}>
        <div className='d-flex gap-1' role='group' aria-label='Show'>
          {views.map(({ value, label }) => (
            <button
              key={value}
              type='button'
              className='btn btn-quiet px-3'
              aria-pressed={view === value}
              onClick={() => setView(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className='d-flex gap-1'>
          <button
            type='button'
            className='btn btn-quiet px-3'
            aria-label='Zoom out'
            disabled={!zoom}
            onClick={() => changeZoom(-1)}
          >
            −
          </button>
          <button
            type='button'
            className='btn btn-quiet px-3'
            aria-label='Zoom in'
            disabled={cell >= 44}
            onClick={() => changeZoom(1)}
          >
            +
          </button>
        </div>
      </div>
      <div ref={box} className={styles.box} onScroll={redraw}>
        <div
          style={{ width: W * cell, height: H * cell }}
          className={styles.sheet}
          onClick={pick}
        >
          <canvas ref={canvas} className={styles.canvas} />
        </div>
      </div>
    </div>
  );
};

export default ChartView;
