import colors from './dmc-colors.json';

// DMC stranded cotton: number -> [approximate screen colour, name].
// Compiled by MakeBead (craft-color-codes, CC BY 4.0).
export const DMC = colors as unknown as Record<string, [string, string]>;

// Normalises "DMC 01", "ecrut" or "White" to a number in the table.
export const codeOf = (text: string): string | null => {
  let code = String(text)
    .trim()
    .toUpperCase()
    .replace(/^DMC[\s-]*/, '')
    .replace(/^0+(?=\d)/, '');
  if (/^(ECRUT|ÉCRU)$/.test(code)) code = 'ECRU';
  if (/^(WHITE|BLANCO|BLANK)$/.test(code)) code = 'BLANC';
  return DMC[code] ? code : null;
};

// Single digits are printed with a leading zero on the skein.
export const labelOf = (code: string) =>
  /^\d$/.test(code) ? `0${code}` : code;

export const hexOf = (code: string) => `#${DMC[code][0]}`;
