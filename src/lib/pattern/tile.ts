import { lab } from './core';
import { rgbOf } from './model';
import { Colour, Swaps } from './types';

const cache = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();

export const colourNow = (colour: Colour, swaps?: Swaps) =>
  swaps?.[colour.id] ? rgbOf(swaps[colour.id]) : colour.rgb;

const square = (size: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  return canvas;
};

// One chart square: the thread's colour with its symbol in black or white.
// Without a background it is just the symbol, for print.
export const tile = (
  colour: Colour,
  size: number,
  swaps?: Swaps,
  background = true,
) => {
  const rgb = colourNow(colour, swaps);
  const key = `${size}|${background ? rgb.join() : ''}`;
  if (!cache.has(colour.mask)) cache.set(colour.mask, new Map());
  const tiles = cache.get(colour.mask)!;
  const ready = tiles.get(key);
  if (ready) return ready;

  const symbol = square(size);
  const ink = symbol.getContext('2d')!;
  ink.imageSmoothingQuality = 'high';
  ink.drawImage(colour.mask, 0, 0, size, size);
  ink.globalCompositeOperation = 'source-in';
  const dark = (lab(rgb[0], rgb[1], rgb[2]) as number[])[0] < 58;
  ink.fillStyle = background && dark ? '#fff' : '#111';
  ink.fillRect(0, 0, size, size);

  const canvas = square(size);
  const context = canvas.getContext('2d')!;
  if (background) {
    context.fillStyle = `rgb(${rgb.join()})`;
    context.fillRect(0, 0, size, size);
  }
  context.drawImage(symbol, 0, 0);
  tiles.set(key, canvas);
  return canvas;
};
