// Turns a picture into a chart in shades of one colour, in the browser.
import { DMC } from '@/lib/dmc';

import { lab } from './core';

export const FAMILY = {
  Greys: ['310', '3799', '413', '414', '318', '415', '762', 'BLANC'],
  Blues: ['939', '823', '336', '312', '3325', '3841', '775', 'BLANC'],
  Browns: ['3371', '838', '839', '840', '841', '842', '543', '3865'],
  Greens: ['895', '3345', '3346', '3347', '3348', '772', 'BLANC'],
  Reds: ['814', '815', '498', '3328', '760', '761', '3713', 'BLANC'],
  Purples: ['154', '3834', '3835', '3836', '153', 'BLANC'],
};
const SIGNS = '■▲●✚◆✕○·'; // dark to light
export function sign(t) {
  const m = document.createElement('canvas');
  m.width = m.height = 64;
  const x = m.getContext('2d');
  x.font = '46px "DejaVu Sans",Arial,sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(t, 32, 35);
  return m;
}
function ramp(name, k) {
  // k threads from dark to light, evenly spaced by lightness
  const L = FAMILY[name]
    .filter((c) => DMC[c])
    .map((c) => [
      c,
      lab(...[0, 2, 4].map((i) => parseInt(DMC[c][0].substr(i, 2), 16)))[0],
    ])
    .sort((a, b) => a[1] - b[1]);
  k = Math.min(k, L.length);
  const out = [],
    lo = L[0][1],
    hi = L.at(-1)[1];
  for (let i = 0; i < k; i++) {
    const t = lo + ((hi - lo) * i) / (k - 1);
    let b = null;
    for (const e of L)
      if (
        !out.includes(e) &&
        (!out.length || e[1] > out.at(-1)[1]) &&
        (!b || Math.abs(e[1] - t) < Math.abs(b[1] - t)) &&
        L.filter((q) => q[1] > e[1]).length >= k - 1 - i
      )
        b = e;
    out.push(b);
  }
  return out.map((e) => e[0]);
}
function shrink(img, x, y, w, h, W, H) {
  let c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(img, x, y, w, h, 0, 0, w, h); // halve step by step, so every pixel counts
  while (c.width > W * 2) {
    const d = document.createElement('canvas');
    d.width = Math.max(W, c.width >> 1);
    d.height = Math.max(H, c.height >> 1);
    const k = d.getContext('2d');
    k.imageSmoothingQuality = 'high';
    k.drawImage(c, 0, 0, d.width, d.height);
    c = d;
  }
  const d = document.createElement('canvas');
  d.width = W;
  d.height = H;
  const k = d.getContext('2d', { willReadFrequently: true });
  k.fillStyle = '#fff';
  k.fillRect(0, 0, W, H);
  k.imageSmoothingQuality = 'high';
  k.drawImage(c, 0, 0, W, H);
  return k.getImageData(0, 0, W, H).data;
}
export function pictureChart(img, iw, ih, o) {
  const cx = Math.round((iw * o.l) / 100),
    cy = Math.round((ih * o.t) / 100),
    cw = Math.max(8, Math.round(iw * (1 - (o.l + o.r) / 100))),
    chh = Math.max(8, Math.round(ih * (1 - (o.t + o.b) / 100))),
    W = o.w,
    H = Math.max(4, Math.round((W * chh) / cw)),
    d = shrink(img, cx, cy, cw, chh, W, H),
    n = W * H;
  let v = new Float32Array(n);
  for (let i = 0; i < n; i++)
    v[i] = lab(d[4 * i], d[4 * i + 1], d[4 * i + 2])[0];
  const stretch = () => {
    const s = Float32Array.from(v).sort(),
      a = s[(n * 0.01) | 0],
      b = Math.max(a + 5, s[Math.min(n - 1, (n * 0.99) | 0)]);
    for (let i = 0; i < n; i++)
      v[i] = Math.min(100, Math.max(0, ((v[i] - a) / (b - a)) * 100));
  };
  stretch();
  // smooth inside areas but not across edges: this is what stops the speckle
  for (let p = 0; p < o.smooth; p++) {
    const u = new Float32Array(n);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        let s = 0,
          t = 0;
        const c = v[y * W + x];
        for (let b = -2; b < 3; b++)
          for (let a = -2; a < 3; a++) {
            const X = x + a,
              Y = y + b;
            if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
            const q = v[Y * W + X],
              k = Math.exp(-(a * a + b * b) / 4.5 - (q - c) ** 2 / 200);
            s += q * k;
            t += k;
          }
        u[y * W + x] = s / t;
      }
    v = u;
  }
  if (o.detail) {
    // lift each area against its surroundings, so features survive with few shades
    const r = Math.max(3, Math.round(W / 9)),
      blur = (a, sx, sy, m, l) => {
        const z = new Float32Array(n);
        for (let j = 0; j < m; j++) {
          let s = 0,
            c = 0;
          for (let i = -r; i < l; i++) {
            const e = i + r;
            if (e < l) {
              s += a[j * sy + e * sx];
              c++;
            }
            if (i - r - 1 >= 0) {
              s -= a[j * sy + (i - r - 1) * sx];
              c--;
            }
            if (i >= 0) z[j * sy + i * sx] = s / c;
          }
        }
        return z;
      };
    const m = blur(blur(v, 1, W, H, W), W, 1, W, H),
      k = o.detail / 100;
    for (let i = 0; i < n; i++) v[i] += k * (v[i] - m[i]);
    stretch();
  }
  if (o.light)
    for (let i = 0; i < n; i++)
      v[i] = 100 * (v[i] / 100) ** Math.pow(2, -o.light / 50);
  const codes = ramp(o.family, o.shades),
    K = codes.length,
    s = Float32Array.from(v).sort();
  let C = codes.map(
    (_, i) =>
      0.5 * s[Math.min(n - 1, (((i + 0.5) / K) * n) | 0)] +
      (0.5 * 100 * (i + 0.5)) / K,
  );
  for (let p = 0; p < 25; p++) {
    const a = new Float64Array(K),
      c = new Float64Array(K);
    for (const q of v) {
      let b = 0;
      for (let j = 1; j < K; j++)
        if (Math.abs(q - C[j]) < Math.abs(q - C[b])) b = j;
      a[b] += q;
      c[b]++;
    }
    C = C.map((q, j) =>
      c[j] ? (0.75 * a[j]) / c[j] + (0.25 * 100 * (j + 0.5)) / K : q,
    );
  }
  const map = new Int16Array(n),
    cnt = Array(K).fill(0);
  for (let i = 0; i < n; i++) {
    let b = 0;
    for (let j = 1; j < K; j++)
      if (Math.abs(v[i] - C[j]) < Math.abs(v[i] - C[b])) b = j;
    if (o.fabric && b === K - 1) b = -1;
    map[i] = b;
    if (b >= 0) cnt[b]++;
  }
  const colors = codes.map((c, i) => {
    return {
      id: i,
      n: cnt[i],
      mask: sign(
        SIGNS[Math.round((i * (SIGNS.length - 1)) / Math.max(1, K - 1))],
      ),
      key: c,
    };
  });
  return {
    pic: true,
    W,
    H,
    map,
    colors: o.fabric ? colors.slice(0, K - 1) : colors,
    ox: 0,
    oy: 0,
  };
}
