import { glyphs, maskFrom, readPdf, textOf, words } from './pdf-read';
import { SavedPattern, unpackPattern } from './saved-pattern';
import { ScreenshotRead } from './screenshot.worker';
import { StandardFonts } from './standard-fonts';
import { Chart } from './types';

// Everything here runs in the browser. Files are never sent anywhere.

export class PatternError extends Error {}

const loadPdf = async () => {
  const pdf = await import('pdfjs-dist');
  pdf.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();
  return pdf;
};

const isPdf = async (file: Blob) =>
  new TextDecoder()
    .decode(await file.slice(0, 1024).arrayBuffer())
    .includes('%PDF');

export const toCanvas = async (file: Blob, longest: number) => {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { naturalWidth: w, naturalHeight: h } = image;
    const scale = Math.min(1, longest / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
};

const symbolFrom = async (url: string) => {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  canvas.getContext('2d')!.drawImage(image, 0, 0);
  return canvas;
};

// A pattern that was simplified and saved here before
const chartFromSaved = async ({
  colors,
  map,
  ...saved
}: SavedPattern): Promise<Chart> => {
  const masks = await Promise.all(
    colors.map(({ symbol }) => symbolFrom(symbol)),
  );
  const count: number[] = Array(colors.length).fill(0);
  for (const id of map) if (id >= 0) count[id]++;
  return {
    ...saved,
    kind: 'pdf',
    map: Int16Array.from(map),
    colors: colors.map(({ code, tint }, id) => ({
      id,
      n: count[id],
      mask: masks[id],
      key: code,
      tint,
      code,
      rgb: [255, 255, 255],
      lab: null,
    })),
  };
};

const missedPages = ({
  alone,
  pages,
  charts,
}: {
  alone: boolean;
  pages: number;
  charts: number;
}) => {
  if (alone) {
    return `Only the largest of ${charts} chart pages was read, because the pages don’t print their row and column numbers.`;
  }
  return pages < charts
    ? `Part of the pattern is missing: ${pages} of ${charts} chart pages were read. The others don’t print enough row and column numbers to place them.`
    : undefined;
};

const chartFromPdf = async (
  file: Blob,
  tell: (text: string) => void,
): Promise<Chart> => {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const saved = unpackPattern(bytes);
  if (saved) return chartFromSaved(saved);
  const found = await readPdf(await loadPdf(), bytes, tell, StandardFonts);
  if (found.none) {
    throw new PatternError(
      'This PDF’s chart isn’t stored as readable symbols. Open a sharp screenshot of the chart page instead.',
    );
  }
  const pdf = found as unknown as Omit<Chart, 'kind' | 'colors'> & {
    alone: boolean;
    pages: number;
    charts: number;
    colors: { n: number; mask: HTMLCanvasElement; code: string | null }[];
  };
  return {
    kind: 'pdf',
    W: pdf.W,
    H: pdf.H,
    map: pdf.map,
    ox: pdf.ox,
    oy: pdf.oy,
    colors: pdf.colors.map(({ n, mask, code }, id) => ({
      id,
      n,
      mask,
      key: code,
      code,
      rgb: [255, 255, 255],
      lab: null,
    })),
    note: missedPages(pdf),
  };
};

// Reading a large chart takes seconds, so it happens beside the page instead of
// freezing it. The worker runs on this device too.
const readScreenshot = (pixels: ImageData) =>
  new Promise<ScreenshotRead | null>((resolve, reject) => {
    const worker = new Worker(
      new URL('./screenshot.worker.ts', import.meta.url),
      { type: 'module' },
    );
    worker.onmessage = ({ data }: MessageEvent<ScreenshotRead | null>) => {
      worker.terminate();
      resolve(data);
    };
    worker.onerror = (event) => {
      worker.terminate();
      reject(new Error(event.message || 'The chart reader stopped.'));
    };
    worker.postMessage(pixels, [pixels.data.buffer]);
  });

const chartFromScreenshot = async (file: Blob): Promise<Chart> => {
  const canvas = await toCanvas(file, 3000);
  const pixels = canvas
    .getContext('2d')!
    .getImageData(0, 0, canvas.width, canvas.height);
  const read = await readScreenshot(pixels);
  if (!read) {
    throw new PatternError(
      'No grid found in that picture. Try a sharp, straight screenshot of the chart, or use “Start from a picture”.',
    );
  }
  const { xs, ys } = read;
  const stitches = read.colors.reduce((sum, colour) => sum + colour.n, 0);
  const pale = read.colors
    .filter(({ lab: [l, a, b] }) => l > 88 && Math.hypot(a, b) < 7)
    .reduce((sum, colour) => sum + colour.n, 0);
  return {
    kind: 'image',
    W: read.W,
    H: read.H,
    map: read.map,
    ox: read.ox,
    oy: read.oy,
    blackAndWhite: pale > 0.8 * stitches,
    colors: read.colors.map(({ n, rgb, cell: [row, column] }, id) => ({
      id,
      n,
      mask: maskFrom(
        canvas,
        xs[column] + 2,
        ys[row] + 2,
        xs[column + 1] - xs[column] - 3,
        ys[row + 1] - ys[row] - 3,
        0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2],
      ) as HTMLCanvasElement,
      key: null,
      tint: rgb,
      code: null,
      rgb,
      lab: null,
    })),
  };
};

export const openPattern = async (file: Blob, tell: (text: string) => void) =>
  (await isPdf(file)) ? chartFromPdf(file, tell) : chartFromScreenshot(file);

// A stash list as plain text, from a CSV, text or PDF export.
export const readListFile = async (file: Blob) => {
  if (await isPdf(file)) {
    const pdf = await loadPdf();
    const doc = await pdf.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      isEvalSupported: false,
      disableFontFace: true,
      verbosity: 0,
    }).promise;
    let text = '';
    for (let page = 1; page <= doc.numPages; page++) {
      text += textOf(words(await glyphs(await doc.getPage(page), pdf.OPS)));
      text += '\n';
    }
    return text;
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    throw new PatternError('Spreadsheet files can’t be read');
  }
  if (bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder('utf-16le').decode(bytes);
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
};
