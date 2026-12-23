import { DMC } from '@/lib/dmc';

import { dE, lab, simplify, stats } from './core';
import { drawingChart } from './line-art';
import { pictureChart } from './picture';
import { Chart, Level, PictureOptions, Simplified, Stats } from './types';

export const rgbOf = (code: string) =>
  [0, 2, 4].map((i) => parseInt(DMC[code][0].slice(i, i + 2), 16));

// The key decides each colour. Numbers typed by hand win over the key; only a
// screenshot without a number falls back to the colour printed on the chart.
export const withNumbers = (
  chart: Chart,
  typed: Record<number, string | null>,
): Chart => ({
  ...chart,
  colors: chart.colors.map((colour) => {
    const code = colour.id in typed ? typed[colour.id] : colour.key;
    const rgb = code
      ? rgbOf(code)
      : chart.blackAndWhite || !colour.tint
        ? null
        : colour.tint;
    return {
      ...colour,
      code,
      rgb: rgb ?? [255, 255, 255],
      lab: rgb && (lab(rgb[0], rgb[1], rgb[2]) as number[]),
    };
  }),
});

export const statsOf = (map: Int16Array, W: number, H: number) =>
  stats(map, W, H) as Stats;

export const simplifyChart = (
  chart: Chart,
  level: Level,
  kept: Set<number>,
  spots: Set<number>,
): Simplified => {
  const { W, H, colors } = chart;
  const { map } = simplify(chart, {
    ...level,
    locked: kept,
    keep: spots,
  }) as { map: Int16Array };
  const count: Record<number, number> = {};
  const flow: Record<number, Record<number, number>> = {};
  let changed = 0;
  map.forEach((to, i) => {
    if (to < 0) return;
    count[to] = (count[to] ?? 0) + 1;
    const from = chart.map[i];
    if (from === to) return;
    changed++;
    flow[from] ??= {};
    flow[from][to] = (flow[from][to] ?? 0) + 1;
  });
  const list = Object.keys(count)
    .map(Number)
    .sort((a, b) => count[b] - count[a]);
  const joined: Record<number, number[]> = Object.fromEntries(
    list.map((id) => [id, []]),
  );
  for (const { id } of colors) {
    if (count[id] || !flow[id]) continue;
    const [to] = Object.entries(flow[id]).sort((a, b) => b[1] - a[1])[0];
    joined[Number(to)].push(id);
  }
  return { map, stats: statsOf(map, W, H), changed, list, count, joined };
};

export const closestPairs = ({ colors }: Chart, limit: number) => {
  const pairs: { a: number; b: number; difference: number }[] = [];
  colors.forEach((one, i) => {
    for (const two of colors.slice(0, i)) {
      if (!one.lab || !two.lab || (one.code && one.code === two.code)) continue;
      pairs.push({
        a: two.id,
        b: one.id,
        difference: dE(one.lab, two.lab) as number,
      });
    }
  });
  return pairs.sort((x, y) => x.difference - y.difference).slice(0, limit);
};

export const chartFromPicture = (
  picture: HTMLCanvasElement,
  options: PictureOptions,
): Chart => {
  const shared = {
    l: 0,
    r: 0,
    t: 0,
    b: 0,
    w: options.width,
    family: options.family,
  };
  const { width, height } = picture;
  const chart = options.drawing
    ? drawingChart(picture, width, height, {
        ...shared,
        tones: options.tones,
        fine: options.fine,
        shade: options.shade,
        light: -options.light,
      })
    : pictureChart(picture, width, height, {
        ...shared,
        shades: options.shades,
        detail: options.detail,
        smooth: options.smooth,
        light: options.light,
        fabric: options.fabric,
      });
  return { ...chart, kind: 'picture' } as unknown as Chart;
};
