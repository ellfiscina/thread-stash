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

// DMC ranges that an import can save next to stranded cotton, by the name of
// their collection. Their numbers never clash with the table above.
export const LIGHT_EFFECTS = 'Light Effects';
export const SATIN = 'Mouliné Satin';
export const VARIEGATED = 'Variegated';

// The collection of a number outside the table: "E168" is Light Effects,
// "S367" is satin. Only variegated thread has bare numbers, such as "90".
export const collectionOf = (number: string): string | null => {
  if (/^E\d{2,4}$/.test(number)) return LIGHT_EFFECTS;
  if (/^S\d{2,4}$/.test(number)) return SATIN;
  if (/^[1-9]\d{1,2}$/.test(number) && !DMC[number]) return VARIEGATED;
  return null;
};

// Single digits are printed with a leading zero on the skein.
export const labelOf = (code: string) =>
  /^\d$/.test(code) ? `0${code}` : code;

export const hexOf = (code: string) => `#${DMC[code][0]}`;
