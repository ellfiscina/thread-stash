import { codeOf } from '@/lib/dmc';

// A pattern as it travels inside the PDFs this app makes, so they can be
// opened again. The pages themselves draw the symbols as pictures.
export interface SavedPattern {
  W: number;
  H: number;
  ox: number;
  oy: number;
  blackAndWhite?: boolean;
  colors: {
    code: string | null;
    tint?: number[];
    // The symbol as a PNG data URL
    symbol: string;
  }[];
  // An index into colors for each square, or -1 for no stitch
  map: number[];
}

const MARK = 'thread-stash-pattern:';
const LONGEST = 5000;

// Runs of the same colour as "colour,length", to keep the file small
const packMap = (map: number[]) => {
  const runs: string[] = [];
  for (let i = 0; i < map.length;) {
    let end = i + 1;
    while (end < map.length && map[end] === map[i]) end++;
    runs.push(`${map[i]},${end - i}`);
    i = end;
  }
  return runs.join(';');
};

const unpackMap = (text: string, size: number, colours: number) => {
  const map: number[] = [];
  for (const run of text.split(';')) {
    const [id, length] = run.split(',').map(Number);
    if (!Number.isInteger(id) || id < -1 || id >= colours) return null;
    if (!Number.isInteger(length) || length < 1) return null;
    if (map.length + length > size) return null;
    for (let i = 0; i < length; i++) map.push(id);
  }
  return map.length === size ? map : null;
};

export const packPattern = ({ map, ...rest }: SavedPattern) =>
  MARK + btoa(JSON.stringify({ ...rest, map: packMap(map) }));

const isSize = (n: unknown) =>
  Number.isInteger(n) && Number(n) > 0 && Number(n) <= LONGEST;
const isStart = (n: unknown) =>
  Number.isInteger(n) && Math.abs(Number(n)) <= LONGEST;
const isTint = (tint: unknown) =>
  Array.isArray(tint) && tint.length === 3 && tint.every(Number.isFinite);

// Finds a saved pattern in the bytes of a file. Null when there is none, or
// when it is damaged.
export const unpackPattern = (bytes: Uint8Array): SavedPattern | null => {
  const text = new TextDecoder('latin1').decode(bytes);
  const found = text.match(new RegExp(`${MARK}([A-Za-z0-9+/=]+)`));
  if (!found) return null;
  try {
    const saved = JSON.parse(atob(found[1]));
    const { W, H, ox, oy, blackAndWhite } = saved;
    if (![W, H].every(isSize) || ![ox, oy].every(isStart)) return null;
    const colors = (saved.colors as SavedPattern['colors']).map(
      ({ code, tint, symbol }) => {
        if (!/^data:image\/png;base64,/.test(symbol)) throw new Error('symbol');
        return {
          code: code && codeOf(code),
          tint: isTint(tint) ? tint : undefined,
          symbol,
        };
      },
    );
    const map = unpackMap(saved.map, W * H, colors.length);
    if (!map) return null;
    return { W, H, ox, oy, blackAndWhite: blackAndWhite === true, colors, map };
  } catch {
    return null;
  }
};
