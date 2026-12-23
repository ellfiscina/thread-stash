export interface Colour {
  id: number;
  // Stitches in the original chart
  n: number;
  mask: HTMLCanvasElement;
  // Number read from the pattern's key
  key: string | null;
  // Colour printed on the chart, for screenshots without a number
  tint?: number[];
  // Filled in by withNumbers()
  code: string | null;
  rgb: number[];
  lab: number[] | null;
}

export interface Chart {
  kind: 'pdf' | 'image' | 'picture';
  W: number;
  H: number;
  map: Int16Array;
  colors: Colour[];
  // Columns and rows before the first one, so line numbers match the original
  // Below zero when the original counts outwards from its middle
  ox: number;
  oy: number;
  blackAndWhite?: boolean;
  note?: string;
}

export interface Level {
  near: number;
  size: number;
  contrast: number;
}

export interface Stats {
  colors: number;
  conf: number;
  tot: number;
}

export interface Simplified {
  map: Int16Array;
  stats: Stats;
  changed: number;
  // Colour ids still used, most stitches first
  list: number[];
  count: Record<number, number>;
  // Colours that were joined into each remaining one
  joined: Record<number, number[]>;
}

// Colour id -> owned DMC number used in its place
export type Swaps = Record<number, string>;

export interface PictureOptions {
  drawing: boolean;
  width: number;
  family: string;
  shades: number;
  tones: number;
  fine: number;
  shade: number;
  detail: number;
  smooth: number;
  light: number;
  fabric: boolean;
}
