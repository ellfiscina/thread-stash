export const skeinsFor = (
  stitches: number,
  strands: number,
  fabricCount: number,
  overTwo = false,
) => {
  const count = overTwo ? fabricCount / 2 : fabricCount;
  const stitchesPerSkein = 255 * (count / strands);
  return Math.ceil((stitches / stitchesPerSkein) * 10) / 10; // up to 1 decimal
};

export const fabricSize = (
  stitches: number,
  fabricCount: number,
  border: number,
  inches: boolean,
  overTwo = false,
) => {
  const count = overTwo ? fabricCount / 2 : fabricCount;
  const size = (stitches / count) * (inches ? 1 : 2.54);
  return Number((size + 2 * border).toFixed(1));
};
