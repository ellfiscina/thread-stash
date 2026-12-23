import { codeOf, DMC, hexOf } from './dmc';
import { ThreadList } from './types';

// How to draw and name threads outside stranded cotton. There is no published
// colour table for them, so these are approximations built from the table we
// have.

// Variegated thread: its name, then stranded cotton from its light to its dark
// end.
const variegated: Record<string, [string, string[]]> = {
  48: ['Baby Pink', ['963', '3716', '961']],
  51: ['Burnt Orange', ['742', '740', '900']],
  52: ['Violet', ['211', '553', '550']],
  53: ['Steel Gray', ['762', '415', '317']],
  57: ['Red', ['761', '321', '815']],
  67: ['Baby Blue', ['775', '3325', '334']],
  69: ['Terra Cotta', ['402', '921', '300']],
  90: ['Yellow', ['745', '743', '741']],
  92: ['Avocado', ['472', '470', '937']],
  93: ['Cornflower Blue', ['341', '793', '791']],
  94: ['Khaki Green', ['3013', '3012', '3011']],
  99: ['Mauve', ['3688', '3687', '3685']],
  103: ['Royal Blue', ['809', '798', '796']],
  105: ['Tan and Brown', ['739', '436', '801']],
  106: ['Coral', ['352', '351', '349']],
  107: ['Carnation', ['894', '892', '891']],
  111: ['Mustard', ['834', '832', '830']],
  115: ['Garnet', ['3831', '816', '814']],
  121: ['Delft Blue', ['800', '799', '798']],
  125: ['Seafoam Green', ['955', '913', '910']],
};

// Light Effects have names of their own. The rest share a stranded cotton
// number, and are drawn in that colour.
const lightEffects: Record<string, string> = {
  E130: 'Gemstones',
  E135: 'Golden Dawn',
  E155: 'Amethyst',
  E168: 'Silver',
  E211: 'Lilac',
  E301: 'Copper',
  E310: 'Ebony',
  E316: 'Old Pink Amethyst',
  E317: 'Titanium',
  E321: 'Ruby Red',
  E334: 'Blue Topaz',
  E677: 'White Gold',
  E3685: 'Rosewood',
  E3747: 'Sky Blue',
  E3852: 'Dark Gold',
};

const UNKNOWN = '#c9c3c6';

// "S367" and "C310" follow the colours of stranded cotton 367 and 310.
const baseOf = (number: string) =>
  /^[A-Z]\d+$/.test(number) ? codeOf(number.slice(1)) : null;

// A CSS colour, or a gradient for variegated thread.
export const paintOf = ({ number }: ThreadList) => {
  const shades = variegated[number]?.[1];
  if (shades) {
    const [light, mid, dark] = shades.map(hexOf);
    return `linear-gradient(100deg, ${light}, ${mid}, ${dark}, ${mid}, ${light})`;
  }
  const base = baseOf(number);
  return base ? hexOf(base) : UNKNOWN;
};

export const nameOf = ({ number, name }: ThreadList) => {
  if (name) return name;
  if (variegated[number]) return variegated[number][0];
  if (number.startsWith('E')) return lightEffects[number] ?? '';
  const base = baseOf(number);
  return base ? DMC[base][1] : '';
};
