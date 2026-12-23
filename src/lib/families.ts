import { DMC } from './dmc';
import { labOf } from './pattern/stash';

const order = [
  'Whites and greys',
  'Pinks and reds',
  'Oranges',
  'Yellows',
  'Greens',
  'Blues',
  'Purples',
  'Browns',
] as const;

type Family = (typeof order)[number];

const familyOf = (code: string): Family => {
  const [l, a, b] = labOf(code) as number[];
  const chroma = Math.hypot(a, b);
  const hue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  if (chroma < 6 || (l > 93 && chroma < 12)) return 'Whites and greys';
  if (hue >= 40 && hue < 100 && (chroma < 32 || l < 58)) return 'Browns';
  if (hue < 40 || hue >= 345)
    return l < 32 && chroma < 25 ? 'Browns' : 'Pinks and reds';
  if (hue < 76) return 'Oranges';
  if (hue < 105) return 'Yellows';
  if (hue < 195) return 'Greens';
  if (hue < 290) return 'Blues';
  return 'Purples';
};

// Every DMC colour, grouped like a shade card and sorted light to dark.
export const shadeCard = (() => {
  const groups = new Map<Family, string[]>(order.map((name) => [name, []]));
  for (const code of Object.keys(DMC)) groups.get(familyOf(code))!.push(code);
  return order.map((name) => ({
    name,
    codes: groups
      .get(name)!
      .sort((x, y) => (labOf(y) as number[])[0] - (labOf(x) as number[])[0]),
  }));
})();
