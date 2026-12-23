// Pen drawings: find the outlines, redraw them as one-stitch lines, and turn hatching into flat shade.
import { DMC } from '@/lib/dmc';

import { lab, lumps } from './core';
import { FAMILY, sign } from './picture';

function inkOf(d, w, h, cut) {
  // d: RGBA pixels on white. Returns 1 for ink
  const n = w * h,
    g = new Uint8Array(n),
    H = new Float64Array(256);
  for (let i = 0; i < n; i++) {
    g[i] = 0.3 * d[4 * i] + 0.59 * d[4 * i + 1] + 0.11 * d[4 * i + 2];
    H[g[i]]++;
  }
  let s = 0;
  for (let i = 0; i < 256; i++) s += i * H[i];
  let wb = 0,
    sb = 0,
    best = 0,
    t = 128;
  for (let i = 0; i < 256; i++) {
    wb += H[i];
    sb += i * H[i];
    const wf = n - wb;
    if (!wb || !wf) continue;
    const v = wb * wf * (sb / wb - (s - sb) / wf) ** 2;
    if (v > best) {
      best = v;
      t = i;
    }
  }
  t = Math.min(215, Math.max(50, t + (cut || 0)));
  const m = new Uint8Array(n);
  for (let i = 0; i < n; i++) m[i] = g[i] <= t ? 1 : 0;
  return m;
}
function distance(m, w, h) {
  const D = new Float32Array(w * h),
    A = 1,
    B = 1.4142;
  for (let i = 0; i < w * h; i++) D[i] = m[i] ? 1e4 : 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!D[i]) continue;
      let v = D[i];
      if (x) v = Math.min(v, D[i - 1] + A);
      if (y) {
        v = Math.min(v, D[i - w] + A);
        if (x) v = Math.min(v, D[i - w - 1] + B);
        if (x < w - 1) v = Math.min(v, D[i - w + 1] + B);
      }
      D[i] = v;
    }
  for (let y = h - 1; y >= 0; y--)
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (!D[i]) continue;
      let v = D[i];
      if (x < w - 1) v = Math.min(v, D[i + 1] + A);
      if (y < h - 1) {
        v = Math.min(v, D[i + w] + A);
        if (x < w - 1) v = Math.min(v, D[i + w + 1] + B);
        if (x) v = Math.min(v, D[i + w - 1] + B);
      }
      D[i] = v;
    }
  return D;
}
function thin(m, w, h) {
  const s = Uint8Array.from(m);
  for (let x = 0; x < w; x++) s[x] = s[(h - 1) * w + x] = 0;
  for (let y = 0; y < h; y++) s[y * w] = s[y * w + w - 1] = 0;
  let L = [];
  for (let i = 0; i < w * h; i++) if (s[i]) L.push(i);
  const N = [-w, -w + 1, 1, w + 1, w, w - 1, -1, -w - 1];
  for (let go = true, k = 0; go && k < 60; k++) {
    go = false;
    for (const st of [0, 1]) {
      const del = [];
      for (const i of L) {
        if (!s[i]) continue;
        let b = 0,
          a = 0;
        for (let j = 0; j < 8; j++) {
          const q = s[i + N[j]];
          b += q;
          if (!q && s[i + N[(j + 1) % 8]]) a++;
        }
        if (b < 2 || b > 6 || a !== 1) continue;
        const p2 = s[i - w],
          p4 = s[i + 1],
          p6 = s[i + w],
          p8 = s[i - 1];
        if (
          st
            ? (p2 && p4 && p8) || (p2 && p6 && p8)
            : (p2 && p4 && p6) || (p4 && p6 && p8)
        )
          continue;
        del.push(i);
      }
      if (del.length) {
        go = true;
        for (const i of del) s[i] = 0;
      }
    }
    L = L.filter((i) => s[i]);
  }
  // drop corner doubles so every line is one pixel wide
  for (const i of L) {
    if (!s[i]) continue;
    const p2 = s[i - w],
      p4 = s[i + 1],
      p6 = s[i + w],
      p8 = s[i - 1];
    if (
      (p2 && p4 && !s[i + w - 1]) ||
      (p4 && p6 && !s[i - w - 1]) ||
      (p6 && p8 && !s[i - w + 1]) ||
      (p8 && p2 && !s[i + w + 1])
    ) {
      let a = 0;
      for (let j = 0; j < 8; j++)
        if (!s[i + N[j]] && s[i + N[(j + 1) % 8]]) a++;
      if (a < 2) s[i] = 0;
    }
  }
  return s;
}
function paths(s, w, h) {
  const N = [-w, 1, w, -1, -w + 1, w + 1, w - 1, -w - 1],
    deg = new Uint8Array(w * h),
    P = [],
    seen = new Uint8Array(w * h);
  for (let i = w; i < w * h - w; i++)
    if (s[i]) for (const d of N) deg[i] += s[i + d];
  const node = (i) => deg[i] !== 2,
    walk = (a, b) => {
      const p = [a, b];
      seen[b] = 1;
      while (!node(p.at(-1))) {
        const c = p.at(-1),
          q = p.at(-2);
        let nx = -1;
        for (const d of N) {
          const j = c + d;
          if (
            s[j] &&
            j !== q &&
            !(seen[j] && !node(j)) &&
            !(p.length > 2 && j === p.at(-3))
          ) {
            if (nx < 0 || (node(j) && !node(nx))) nx = j;
          }
        }
        if (nx < 0) break;
        p.push(nx);
        if (!node(nx)) seen[nx] = 1;
        if (p.length > 1e5) break;
      }
      return p;
    };
  for (let i = w; i < w * h - w; i++)
    if (s[i] && node(i))
      for (const d of N) {
        const j = i + d;
        if (s[j] && (node(j) ? j > i : !seen[j])) P.push(walk(i, j));
      }
  for (let i = w; i < w * h - w; i++)
    if (s[i] && !node(i) && !seen[i])
      for (const d of N)
        if (s[i + d]) {
          seen[i] = 1;
          P.push(walk(i, i + d));
          break;
        }
  return { P, deg };
}
function boxBlur(a, w, h, r) {
  const z = new Float32Array(w * h),
    o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    let s = 0;
    for (let x = -r; x < w; x++) {
      if (x + r < w) s += a[y * w + x + r];
      if (x - r - 1 >= 0) s -= a[y * w + x - r - 1];
      if (x >= 0) z[y * w + x] = s;
    }
  }
  const k = 1 / (2 * r + 1) ** 2;
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let y = -r; y < h; y++) {
      if (y + r < h) s += z[(y + r) * w + x];
      if (y - r - 1 >= 0) s -= z[(y - r - 1) * w + x];
      if (y >= 0) o[y * w + x] = s * k;
    }
  }
  return o;
}
// o: w stitches wide, fine 0-100 (how thin a pen line still counts as outline), tones 0-2, shade 0-100
function lineChart(d, w, h, o) {
  const W = o.w,
    c = w / W,
    H = Math.max(4, Math.round(h / c)),
    ink = inkOf(d, w, h, o.cut),
    D = distance(ink, w, h),
    sk = thin(ink, w, h),
    { P, deg } = paths(sk, w, h);
  // pen widths in this drawing, thin to thick
  const ws = [];
  for (const p of P)
    if (p.length > 5) {
      const v = p.map((i) => 2 * D[i]).sort((a, b) => a - b);
      p.w = v[v.length >> 1];
      ws.push([p.w, p.length]);
    } else p.w = 0;
  ws.sort((a, b) => a[0] - b[0]);
  const tot = ws.reduce((s, v) => s + v[1], 0),
    qt = (q) => {
      let s = 0;
      for (const v of ws) {
        s += v[1];
        if (s >= q * tot) return v[0];
      }
      return 0;
    },
    heavy = qt(0.72);
  const main = new Uint8Array(P.length),
    end = new Map(),
    touch = (i, k) => {
      let e = end.get(i);
      if (!e) end.set(i, (e = []));
      e.push(k);
    };
  P.forEach((p, k) => {
    touch(p[0], k);
    touch(p.at(-1), k);
  });
  // join pieces that run straight on through a crossing, so an outline touched by shading stays one stroke
  const cl = new Map(),
    find = (i) => {
      while (cl.has(i) && cl.get(i) !== i) i = cl.get(i);
      return i;
    },
    uni = (i, j) => {
      i = find(i);
      j = find(j);
      if (i !== j) cl.set(i, j);
    },
    isN = (i) => deg[i] !== 2 && deg[i] > 0;
  for (const p of P)
    if (
      p.length <= Math.max(4, c * 0.8) &&
      isN(p[0]) &&
      isN(p.at(-1)) &&
      deg[p[0]] > 2 &&
      deg[p.at(-1)] > 2
    ) {
      p.link = true;
      uni(p[0], p.at(-1));
    }
  for (const p of P)
    for (const i of [p[0], p.at(-1)])
      for (const d2 of [1, w, w + 1, w - 1])
        if (isN(i) && isN(i + d2) && sk[i + d2]) uni(i, i + d2);
  const at = new Map();
  P.forEach((p, k) => {
    p.st = k;
    if (p.link) return;
    const n = p.length,
      e = Math.min(n - 1, Math.max(6, Math.round(c * 1.6)));
    for (const [i, j, z] of [
      [p[0], p[e], 0],
      [p[n - 1], p[n - 1 - e], 1],
    ]) {
      const q = find(i);
      if (!at.has(q)) at.set(q, []);
      at.get(q).push({
        k,
        a: Math.atan2(((j / w) | 0) - ((i / w) | 0), (j % w) - (i % w)),
        z,
      });
    }
  });
  const st = (i) => {
    while (P[i].st !== i) i = P[i].st;
    return i;
  };
  for (const E of at.values()) {
    const C = [];
    for (let i = 0; i < E.length; i++)
      for (let j = 0; j < i; j++) {
        if (E[i].k === E[j].k) continue;
        let t = Math.abs(E[i].a - E[j].a);
        t = Math.abs(Math.PI - Math.min(t, 2 * Math.PI - t));
        const wr =
          Math.max(P[E[i].k].w || 2, P[E[j].k].w || 2) /
          Math.max(1, Math.min(P[E[i].k].w || 2, P[E[j].k].w || 2));
        if (t < 0.75) C.push([t + (wr - 1) * 0.25, i, j]);
      }
    C.sort((x, y) => x[0] - y[0]);
    const used = new Set();
    for (const [, i, j] of C) {
      if (used.has(i) || used.has(j)) continue;
      used.add(i);
      used.add(j);
      const x = st(E[i].k),
        y = st(E[j].k);
      if (x !== y) P[x].st = y;
    }
  }
  const S = new Map();
  P.forEach((p, k) => {
    if (p.link) return;
    const r = st(k);
    p.st0 = r;
    if (!S.has(r)) S.set(r, { n: 0, ws: 0, par: 0, m: 0, free: 0 });
    const t = S.get(r);
    t.n += p.length;
    t.ws += p.w * p.length;
    t.free += (deg[p[0]] === 1) + (deg[p.at(-1)] === 1);
  });
  const dir = new Float32Array(w * h).fill(9),
    id = new Int32Array(w * h).fill(-1);
  P.forEach((p, k) => {
    if (p.link) return;
    const n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 4)],
        b = p[Math.min(n - 1, i + 4)];
      dir[p[i]] = Math.atan2(((b / w) | 0) - ((a / w) | 0), (b % w) - (a % w));
      id[p[i]] = p.st0;
    }
  });
  // shading = short strokes beside others of about the same length, closer together than the stitches can show
  const far = Math.max(6, c * 2.3);
  for (const p of P) {
    if (p.link) continue;
    const T = S.get(p.st0);
    for (let i = 0; i < p.length; i += 2) {
      const q = p[i],
        t = dir[q],
        x = q % w,
        y = (q / w) | 0,
        nx = -Math.sin(t),
        ny = Math.cos(t);
      T.m++;
      let ok = 0;
      for (const g of [1, -1])
        for (let e = 3; e <= far; e += 0.7) {
          const u = Math.round(x + g * e * nx),
            v = Math.round(y + g * e * ny);
          if (u < 1 || v < 1 || u >= w - 1 || v >= h - 1) break;
          let j = v * w + u;
          if (id[j] < 0)
            j = id[j + 1] >= 0 ? j + 1 : id[j + w] >= 0 ? j + w : j;
          if (id[j] >= 0 && id[j] !== p.st0) {
            let z = Math.abs(dir[j] - t) % Math.PI;
            z = Math.min(z, Math.PI - z);
            const l = S.get(id[j]).n;
            if (z < 0.42 && l < T.n * 3.5 && l > T.n / 3.5) ok = 1;
            break;
          }
        }
      T.par += ok;
    }
  }
  for (const T of S.values()) {
    const W0 = T.ws / T.n,
      par = T.par / T.m,
      strong = W0 >= heavy * 1.05 && T.n > c * 5;
    T.h = !strong && T.n < c * o.hl && par > (T.free ? 0.42 : 0.65);
    T.main =
      !T.h &&
      (T.n > c * (1.5 + ((100 - o.fine) / 100) * 9) ||
        (W0 >= heavy && T.n > c * 1.3));
  }
  P.forEach((p, k) => {
    main[k] = !p.link && S.get(p.st0).main ? 1 : 0;
    p.h = p.link ? false : S.get(p.st0).h;
  });
  const near = (i, k) => {
    for (const u of [0, 1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1])
      for (const q of end.get(i + u) || []) if (q !== k && main[q]) return true;
    return false;
  };
  for (let r = 0; r < 3; r++) {
    const add = [];
    P.forEach((p, k) => {
      if (
        !main[k] &&
        (p.link || (!p.h && p.length < c * 4)) &&
        near(p[0], k) &&
        near(p.at(-1), k)
      )
        add.push(k);
    });
    if (!add.length) break;
    for (const k of add) main[k] = 1;
  }
  // connected outline pieces that are tiny are dirt or dashes
  const map = new Int16Array(W * H).fill(-1),
    hit = new Uint8Array(W * H),
    put = (x, y) => {
      if (x >= 0 && y >= 0 && x < W && y < H) hit[y * W + x] = 1;
    };
  P.forEach((p, k) => {
    if (!main[k]) return;
    const n = p.length,
      r = Math.max(1, Math.round(c * 0.5)),
      pt = [];
    const xs = p.map((i) => i % w),
      ys = p.map((i) => (i / w) | 0);
    for (let i = 0; i < n; i += 1) {
      const a = Math.min(r, i, n - 1 - i);
      let sx = 0,
        sy = 0;
      for (let j = i - a; j <= i + a; j++) {
        sx += xs[j];
        sy += ys[j];
      }
      pt.push([(sx / (2 * a + 1) + 0.5) / c, (sy / (2 * a + 1) + 0.5) / c]);
    }
    // follow the line cell by cell; cut the corner when two steps make an L
    const cells = [];
    for (const [x, y] of pt) {
      const a = Math.floor(x),
        b = Math.floor(y),
        e = cells.at(-1);
      if (e && e[0] === a && e[1] === b) {
        e[2]++;
        continue;
      }
      cells.push([a, b, 1]);
    }
    for (let i = 1; i < cells.length - 1;) {
      const [a, b] = cells[i - 1],
        [x, y] = cells[i],
        [e, f] = cells[i + 1];
      if (
        Math.abs(a - e) === 1 &&
        Math.abs(b - f) === 1 &&
        (x === a || y === b)
      )
        cells.splice(i, 1);
      else i++;
    }
    for (const [a, b] of cells) put(a, b);
  });
  // solid black shapes, and strokes thicker than a stitch
  const thick = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) thick[i] = D[i] > c * 0.62 ? 1 : 0;
  const grown = boxBlur(thick, w, h, Math.max(1, Math.round(c * 0.45)));
  const own = new Uint8Array(w * h);
  P.forEach((p, k) => {
    if (main[k])
      for (const i of p) {
        const r = Math.ceil(D[i]) + 1,
          x = i % w,
          y = (i / w) | 0;
        for (let v = Math.max(0, y - r); v <= Math.min(h - 1, y + r); v++)
          for (let u = Math.max(0, x - r); u <= Math.min(w - 1, x + r); u++)
            own[v * w + u] = 1;
      }
  });
  const hatch = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) hatch[i] = ink[i] && !own[i] ? 1 : 0;
  const area = (A, x, y) => {
    let s = 0,
      n = 0;
    const x0 = (x * c) | 0,
      x1 = Math.min(w, ((x + 1) * c) | 0),
      y0 = (y * c) | 0,
      y1 = Math.min(h, ((y + 1) * c) | 0);
    for (let v = y0; v < y1; v++)
      for (let u = x0; u < x1; u++) {
        s += A[v * w + u];
        n++;
      }
    return n ? s / n : 0;
  };
  const R = Math.max(3, Math.round(Math.max(c * 1.3, w / 150))),
    sh = boxBlur(boxBlur(hatch, w, h, R), w, h, Math.max(2, R >> 1)),
    free = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) free[i] = own[i] ? 0 : 1;
  const fr = boxBlur(boxBlur(free, w, h, R), w, h, Math.max(2, R >> 1));
  const T1 = 0.34 - (0.28 * o.shade) / 100,
    T2 = T1 + 0.17;
  let tone = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x,
        p =
          Math.min(h - 1, ((y + 0.5) * c) | 0) * w +
          Math.min(w - 1, ((x + 0.5) * c) | 0);
      if (area(grown, x, y) > 0.42 && area(ink, x, y) > 0.6) hit[i] = 1;
      const t = sh[p] / Math.max(0.25, fr[p]);
      tone[i] = o.tones ? (o.tones > 1 && t > T2 ? 2 : t > T1 ? 1 : 0) : 0;
    }
  for (let r = 0; r < 2; r++) {
    const z = new Uint8Array(W * H);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const n = [0, 0, 0];
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++) {
            const X = x + a,
              Y = y + b;
            if (X >= 0 && Y >= 0 && X < W && Y < H)
              n[tone[Y * W + X]] += a || b ? 1 : 1.5;
          }
        z[y * W + x] = n.indexOf(Math.max(...n));
      }
    tone = z;
  }
  // outlines that ended up as crumbs go
  const m2 = new Int16Array(W * H).fill(-1);
  for (let i = 0; i < W * H; i++) if (hit[i]) m2[i] = 0;
  const L = lumps(m2, W, H);
  L.size.forEach((s, k) => {
    if (s <= o.crumb) for (const i of L.mem[k]) m2[i] = -1;
  });
  const t2 = Int16Array.from(tone, (v) => v - 1),
    L2 = lumps(t2, W, H);
  L2.size.forEach((s, k) => {
    if (s < 24) for (const i of L2.mem[k]) t2[i] = -1;
  });
  for (let i = 0; i < W * H; i++)
    map[i] =
      m2[i] === 0
        ? 0
        : t2[i] < 0
          ? -1
          : o.tones > 1
            ? t2[i] === 1
              ? 1
              : 2
            : 1;
  return { W, H, map };
}
// a line drawing is mostly paper, mostly ink, and little in between
export function looksDrawn(c) {
  const k = document.createElement('canvas'),
    q = Math.min(1, 700 / c.width);
  k.width = c.width * q;
  k.height = c.height * q;
  const x = k.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingEnabled = false;
  x.drawImage(c, 0, 0, k.width, k.height);
  const d = x.getImageData(0, 0, k.width, k.height).data;
  let w = 0,
    m = 0,
    n = 0;
  for (let i = 0; i < d.length; i += 4) {
    const g = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    n++;
    if (g > 215) w++;
    else if (g > 90) m++;
  }
  return w / n > 0.5 && m / n < 0.2;
}
export function drawingChart(img, iw, ih, o) {
  const x = (iw * o.l) / 100,
    y = (ih * o.t) / 100,
    w = iw * (1 - (o.l + o.r) / 100),
    h = ih * (1 - (o.t + o.b) / 100),
    W = Math.round(Math.max(Math.min(w, 1500), o.w * 4.9)),
    k = document.createElement('canvas');
  k.width = W;
  k.height = Math.round((h * W) / w);
  const c = k.getContext('2d', { willReadFrequently: true });
  c.fillStyle = '#fff';
  c.fillRect(0, 0, k.width, k.height);
  c.imageSmoothingQuality = 'high';
  c.drawImage(img, x, y, w, h, 0, 0, k.width, k.height);
  const R = lineChart(
    c.getImageData(0, 0, k.width, k.height).data,
    k.width,
    k.height,
    {
      w: o.w,
      fine: o.fine,
      tones: o.tones,
      shade: o.shade,
      hl: 14,
      crumb: 3,
      cut: o.light || 0,
    },
  );
  const F = FAMILY[o.family]
      .map((q) => [
        q,
        lab(...[0, 2, 4].map((i) => parseInt(DMC[q][0].substr(i, 2), 16)))[0],
      ])
      .sort((a, b) => a[1] - b[1]),
    pick = (L) =>
      F.slice(1).reduce((a, b) =>
        Math.abs(b[1] - L) < Math.abs(a[1] - L) ? b : a,
      )[0],
    codes = [F[0][0], pick(o.tones > 1 ? 54 : 78), pick(80)].slice(
      0,
      1 + o.tones,
    ),
    cnt = [0, 0, 0];
  for (const v of R.map) if (v >= 0) cnt[v]++;
  return {
    pic: true,
    W: R.W,
    H: R.H,
    map: R.map,
    ox: 0,
    oy: 0,
    colors: codes.map((q, i) => ({
      id: i,
      n: cnt[i],
      mask: sign(['■', '✕', '○'][i]),
      key: q,
    })),
  };
}
