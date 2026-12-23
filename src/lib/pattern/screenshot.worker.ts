import { boldPhase, findGrid, readChart } from './core';

export interface ScreenshotRead {
  // Where the grid lines are, in pixels
  xs: number[];
  ys: number[];
  W: number;
  H: number;
  map: Int16Array;
  colors: { n: number; rgb: number[]; lab: number[]; cell: number[] }[];
  // Columns and rows before the first one, from the bold lines
  ox: number;
  oy: number;
}

const read = (pixels: ImageData): ScreenshotRead | null => {
  const { xs, ys } = findGrid(pixels) as { xs: number[]; ys: number[] };
  if (xs.length < 6 || ys.length < 6) return null;
  const before = (lines: number[], vertical: boolean) =>
    (10 - (boldPhase(pixels, lines, vertical) as number)) % 10;
  return {
    ...(readChart(pixels, { xs, ys }) as Pick<
      ScreenshotRead,
      'W' | 'H' | 'map' | 'colors'
    >),
    xs,
    ys,
    ox: before(xs, true),
    oy: before(ys, false),
  };
};

onmessage = ({ data }: MessageEvent<ImageData>) => postMessage(read(data));
