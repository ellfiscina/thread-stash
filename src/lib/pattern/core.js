// Chart reading and simplifying. Pure functions, no page code.
export function lab(r, g, b) {
  const f = (c) => {
    c /= 255;
    return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92;
  };
  r = f(r);
  g = f(g);
  b = f(b);
  const h = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const x = h((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047),
    y = h(0.2126 * r + 0.7152 * g + 0.0722 * b),
    z = h((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
// CIEDE2000: about 1 = the smallest difference an eye can see side by side
export function dE(p, q) {
  const R = Math.PI / 180,
    [l1, a1, b1] = p,
    [l2, a2, b2] = q,
    cm = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
  const G = 0.5 * (1 - Math.sqrt(cm ** 7 / (cm ** 7 + 25 ** 7))),
    A1 = a1 * (1 + G),
    A2 = a2 * (1 + G),
    c1 = Math.hypot(A1, b1),
    c2 = Math.hypot(A2, b2);
  const h = (a, b) => (a || b ? (Math.atan2(b, a) / R + 360) % 360 : 0),
    h1 = h(A1, b1),
    h2 = h(A2, b2);
  let d = h2 - h1,
    H = h1 + h2;
  if (c1 * c2) {
    if (Math.abs(d) > 180) {
      d += d > 0 ? -360 : 360;
      H += H < 360 ? 360 : -360;
    }
    H /= 2;
  } else d = 0;
  const dH = 2 * Math.sqrt(c1 * c2) * Math.sin((d / 2) * R),
    L = (l1 + l2) / 2,
    C = (c1 + c2) / 2;
  const T =
    1 -
    0.17 * Math.cos((H - 30) * R) +
    0.24 * Math.cos(2 * H * R) +
    0.32 * Math.cos((3 * H + 6) * R) -
    0.2 * Math.cos((4 * H - 63) * R);
  const sl = 1 + (0.015 * (L - 50) ** 2) / Math.sqrt(20 + (L - 50) ** 2),
    sc = 1 + 0.045 * C,
    sh = 1 + 0.015 * C * T;
  const rt =
    -2 *
    Math.sqrt(C ** 7 / (C ** 7 + 25 ** 7)) *
    Math.sin(60 * Math.exp(-(((H - 275) / 25) ** 2)) * R);
  const x = (l2 - l1) / sl,
    y = (c2 - c1) / sc,
    z = dH / sh;
  return Math.sqrt(Math.max(0, x * x + y * y + z * z + rt * y * z));
}
// Find the printed grid: how strongly each column and row looks like a thin dark line, then the best even comb.
export function findGrid(im) {
  const { width: w, height: h, data: d } = im,
    g = new Float32Array(w * h),
    X = new Float32Array(w),
    Y = new Float32Array(h);
  for (let i = 0; i < w * h; i++)
    g[i] = 0.3 * d[4 * i] + 0.59 * d[4 * i + 1] + 0.11 * d[4 * i + 2];
  // paper outside the picture, so a grid that is cut off right at its edge still ends in a line
  const v = (y, x) => (x < 0 || y < 0 || x >= w || y >= h ? 255 : g[y * w + x]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      X[x] +=
        Math.min(50, Math.max(0, Math.min(v(y, x - 2), v(y, x + 2)) - g[i])) /
        h;
      Y[y] +=
        Math.min(50, Math.max(0, Math.min(v(y - 2, x), v(y + 2, x)) - g[i])) /
        w;
    }
  // a line counts from one pixel away too; worked out once, because comb() asks millions of times
  const wide = (R) =>
      R.map((v, i) => Math.max(R[i - 1] || 0, v, R[i + 1] || 0)),
    near = new Map([
      [X, wide(X)],
      [Y, wide(Y)],
    ]);
  const comb = (R, p) => {
    const A = near.get(R),
      last = R.length - 1;
    let b = [-1, 0];
    for (let o = 0; o < p; o += 0.5) {
      let s = 0,
        n = 0;
      for (let t = o; t < R.length; t += p) {
        s += A[Math.min(last, Math.round(t))];
        n++;
      }
      if (s / n > b[0]) b = [s / n, o];
    }
    return b;
  };
  const S = [];
  for (let p = 8; p < Math.min(90, w / 5, h / 5); p *= 1 + 0.9 / Math.max(w, h))
    S.push([p, comb(X, p)[0] + comb(Y, p)[0]]);
  if (!S.length) return { xs: [], ys: [], p: 0 }; // too small for a chart
  const top = Math.max(...S.map((s) => s[1]));
  let i = S.findIndex((s) => s[1] > 0.72 * top);
  let p = S[i][0],
    bs = 0;
  for (const [q, s] of S)
    if (q >= S[i][0] && q < S[i][0] * 1.06 && s > bs) {
      bs = s;
      p = q;
    }
  const axis = (R) => {
    let b = [-1, 0, p];
    for (let q = p * 0.994; q < p * 1.006; q += p * 0.0003) {
      const [s, o] = comb(R, q);
      if (s > b[0]) b = [s, o, q];
    }
    const L = [];
    // the first and last line can come out a pixel past the edge of the picture
    const edge = R.length - 1,
      on = (t) => Math.min(edge, Math.max(0, Math.round(t)));
    if (b[1] - b[2] > -1.5) L.push(b[1] - b[2]);
    for (let t = b[1]; t < edge + 1.5; t += b[2]) L.push(t);
    const A = near.get(R),
      v = L.map((t) => A[on(t)]),
      m = [...v].sort((a, b) => a - b)[v.length >> 1];
    let a = 0,
      z = L.length - 1;
    while (a < z && (v[a] < 0.3 * m || v[a + 1] < 0.3 * m)) a++;
    while (z > a && (v[z] < 0.3 * m || v[z - 1] < 0.3 * m)) z--;
    return L.slice(a, z + 1).map((t) => {
      let k = on(t),
        r = k;
      for (const j of [k - 1, k + 1]) if ((R[j] || 0) > (R[r] || 0)) r = j;
      return r;
    });
  };
  return { xs: axis(X), ys: axis(Y), p };
}
// which lines are the bold ones (every 10th), so the new chart counts the same way
export function boldPhase(im, L, vert) {
  const { width: w, height: h, data: d } = im,
    s = Array(10).fill(0),
    n = Array(10).fill(0);
  L.forEach((p, k) => {
    let a = 0,
      c = 0;
    for (let q = 0; q < (vert ? h : w); q += 3)
      for (const o of [-2, -1, 0, 1, 2]) {
        const x = vert ? p + o : q,
          y = vert ? q : p + o;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        a += 255 - d[4 * (y * w + x) + 1];
        c++;
      }
    s[k % 10] += a / c;
    n[k % 10]++;
  });
  const v = s.map((a, i) => (n[i] ? a / n[i] : 0)),
    b = v.indexOf(Math.max(...v)),
    o = [...v].sort((x, y) => y - x);
  return o[0] > o[1] * 1.04 ? b : 0;
}
const LB = 0.4,
  N = 12,
  GT = 0.36,
  FT = 0.32;
export function readChart(im, grid) {
  const { width: w, data: d } = im,
    { xs, ys } = grid,
    W = xs.length - 1,
    H = ys.length - 1,
    cells = [];
  const med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  for (let r = 0; r < H; r++)
    for (let c = 0; c < W; c++) {
      const x0 = xs[c] + 2,
        x1 = xs[c + 1] - 2,
        y0 = ys[r] + 2,
        y1 = ys[r + 1] - 2,
        t = Math.max(2, Math.round((x1 - x0) * 0.12)),
        S = Array.from({ length: 4 * t }, () => [[], [], []]),
        pa = new Float32Array(N * N),
        pn = new Float32Array(N * N);
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const i = 4 * (y * w + x),
            l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
          const q = [x - x0, x1 - x, y - y0, y1 - y];
          for (let s = 0; s < 4; s++)
            if (q[s] < t) {
              const a = S[s * t + q[s]];
              a[0].push(d[i]);
              a[1].push(d[i + 1]);
              a[2].push(d[i + 2]);
            }
          const k =
            Math.min(N - 1, (((y - y0) / (y1 - y0 + 1)) * N) | 0) * N +
            Math.min(N - 1, (((x - x0) / (x1 - x0 + 1)) * N) | 0);
          pa[k] += l;
          pn[k]++;
        }
      const mid = [0, 0, 0];
      let mn = 0;
      for (
        let y = ys[r] + ((ys[r + 1] - ys[r]) >> 2);
        y < ys[r + 1] - ((ys[r + 1] - ys[r]) >> 2);
        y++
      )
        for (
          let x = xs[c] + ((xs[c + 1] - xs[c]) >> 2);
          x < xs[c + 1] - ((xs[c + 1] - xs[c]) >> 2);
          x++
        ) {
          const i = 4 * (y * w + x);
          mid[0] += d[i];
          mid[1] += d[i + 1];
          mid[2] += d[i + 2];
          mn++;
        }
      // thread colour: strips just inside each edge vote, so a bold grid line or a wide symbol on one side is outvoted
      const V = S.map((a) => a.map(med)),
        far = V.map((a) =>
          V.reduce(
            (s, b) =>
              s +
              Math.min(36, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])),
            0,
          ),
        ),
        rgb = V[far.indexOf(Math.min(...far))],
        bl = 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2];
      let e = 0,
        lo = 999,
        hi = 0;
      for (let k = 0; k < N * N; k++) {
        pa[k] = pn[k] ? pa[k] / pn[k] - bl : 0;
        e += pa[k] ** 2;
        const u = k % N,
          v = (k / N) | 0;
        if (u > 1 && v > 1 && u < N - 2 && v < N - 2) {
          lo = Math.min(lo, pa[k] + bl);
          hi = Math.max(hi, pa[k] + bl);
        }
      }
      e = Math.sqrt(e / N / N);
      cells.push({
        r,
        c,
        rgb,
        mid: mid.map((v) => v / mn),
        lab: lab(...rgb),
        g: pa,
        e,
        blank:
          lo > 238 && hi - lo < 12 && Math.max(...rgb) - Math.min(...rgb) < 12,
      });
    }
  // how different two squares' symbols are, or 9 when that is more than lim: most pairs are, and stopping early saves seconds
  const gd = (a, b, lim) => {
    const n = (N - 2) ** 2,
      e = Math.max(12, a.e, b.e),
      stop = (lim * e) ** 2 * n * 1.001;
    let m = 9;
    for (let dy = -1; dy < 2; dy++)
      for (let dx = -1; dx < 2; dx++) {
        let s = 0;
        for (let y = 1; y < N - 1 && s <= stop; y++)
          for (let x = 1; x < N - 1; x++) {
            const d = a.g[y * N + x] - b.g[(y + dy) * N + x + dx];
            s += d * d;
          }
        if (s <= stop) m = Math.min(m, Math.sqrt(s / n) / e);
      }
    return m;
  };
  const LIM = 0.55;
  // printed colours repeat, so each pair is compared once
  const seen = new Map(),
    whole = ([r, g, b]) => (r << 16) | (g << 8) | b;
  const apart = (a, b) => {
    const k = whole(a.rgb) * 2 ** 24 + whole(b.rgb);
    let c = seen.get(k);
    if (c === undefined) {
      if (seen.size > 2e5) seen.clear();
      seen.set(k, (c = dE(a.lab, b.lab)));
    }
    return c;
  };
  const cost = (a, k) => {
    const c = apart(a, k);
    if (c > 9) return 99;
    const lim = c < 2 ? LB : LIM,
      s = gd(a, k, lim);
    return s > lim ? 99 : c / 9 + s;
  };
  // same picture inside the square, whatever the edge reading said
  const lum = (k) => 0.3 * k.rgb[0] + 0.59 * k.rgb[1] + 0.11 * k.rgb[2];
  const same = (a, b) => {
    const o = lum(a) - lum(b);
    let m = 9;
    for (let dy = -1; dy < 2; dy++)
      for (let dx = -1; dx < 2; dx++) {
        let s = 0,
          n = 0;
        for (let y = 2; y < N - 2; y++)
          for (let x = 2; x < N - 2; x++) {
            s += (a.g[y * N + x] - b.g[(y + dy) * N + x + dx] + o) ** 2;
            n++;
          }
        m = Math.min(m, Math.sqrt(s / n) / Math.max(12, Math.min(a.e, b.e)));
      }
    return m;
  };
  const twin = (a, b) => {
    const c = dE(a.lab, b.lab);
    if (c > 32) return false;
    const s = same(a, b);
    if (
      (c < 18 && Math.min(gd(a, b, GT), s) < 0.33) ||
      (c < 1.2 && gd(a, b, GT) < GT)
    )
      return true;
    if (c < 6 && fine(a, b) < (c < 2 ? 0.38 : FT)) return true;
    return (
      c > 6 && s < 0.38 && Math.hypot(...a.mid.map((v, i) => v - b.mid[i])) < 22
    );
  };
  // finer comparison for merging: half-step shifts, because small printed symbols rarely land on whole pixels
  const fine = (a, b) => {
    let m = 9;
    const v = (g, y, x) => {
      const y0 = Math.floor(y),
        x0 = Math.floor(x),
        fy = y - y0,
        fx = x - x0,
        q = (p, o) => (p < 0 || o < 0 || p >= N || o >= N ? 0 : g[p * N + o]);
      return (
        (1 - fy) * ((1 - fx) * q(y0, x0) + fx * q(y0, x0 + 1)) +
        fy * ((1 - fx) * q(y0 + 1, x0) + fx * q(y0 + 1, x0 + 1))
      );
    };
    for (let dy = -1; dy <= 1; dy += 0.5)
      for (let dx = -1; dx <= 1; dx += 0.5) {
        let s = 0,
          n = 0,
          ea = 0,
          eb = 0;
        for (let y = 2; y < N - 2; y++)
          for (let x = 2; x < N - 2; x++) {
            const p = v(a.g, y - dy / 2, x - dx / 2),
              q = v(b.g, y + dy / 2, x + dx / 2);
            s += (p - q) ** 2;
            ea += p * p;
            eb += q * q;
            n++;
          }
        m = Math.min(m, Math.sqrt(s / Math.max(ea, eb, n * 60)));
      }
    return m;
  };
  let K = [];
  const live = cells.filter((c) => !c.blank);
  for (let pass = 0; pass < 4; pass++) {
    for (const k of K) k.m = [];
    for (const c of live) {
      let b = null,
        bc = 1.05;
      for (const k of K) {
        const v = cost(c, k);
        if (v < bc) {
          bc = v;
          b = k;
        }
      }
      if (!b) {
        b = { rgb: c.rgb, mid: c.mid, lab: c.lab, g: c.g, e: c.e, m: [] };
        K.push(b);
      }
      b.m.push(c);
    }
    K = K.filter((k) => k.m.length);
    for (const k of K) {
      const n = k.m.length;
      k.rgb = [0, 1, 2].map((i) => med(k.m.map((c) => c.rgb[i])));
      k.lab = lab(...k.rgb);
      k.mid = [0, 1, 2].map((i) => k.m.reduce((s, c) => s + c.mid[i], 0) / n);
      k.g = new Float32Array(N * N);
      for (const c of k.m) for (let i = 0; i < N * N; i++) k.g[i] += c.g[i] / n;
      k.e = Math.sqrt(k.g.reduce((s, v) => s + v * v, 0) / N / N);
    }
    // same symbol on the same tint read twice
    K.sort((a, b) => b.m.length - a.m.length);
    for (let i = 0; i < K.length; i++)
      for (let j = K.length - 1; j > i; j--)
        if (cost(K[j], K[i]) < 0.62 || twin(K[j], K[i])) {
          K[i].m.push(...K[j].m);
          K.splice(j, 1);
        }
  }
  K.sort((a, b) => b.m.length - a.m.length);
  const map = new Int16Array(W * H).fill(-1);
  const colors = K.map((k, i) => {
    let b = k.m[0],
      bc = 99;
    for (const c of k.m) {
      map[c.r * W + c.c] = i;
      const v = cost(c, k);
      if (v < bc) {
        bc = v;
        b = c;
      }
    }
    return { id: i, rgb: k.rgb, lab: k.lab, n: k.m.length, cell: [b.r, b.c] };
  });
  return { W, H, map, colors };
}
export function lumps(map, W, H) {
  // touching stitches of one colour, corners count
  const id = new Int32Array(W * H).fill(-1),
    size = [],
    mem = [];
  for (let s = 0; s < W * H; s++) {
    if (map[s] < 0 || id[s] >= 0) continue;
    const n = size.length,
      q = [s];
    id[s] = n;
    for (let k = 0; k < q.length; k++) {
      const y = (q[k] / W) | 0,
        x = q[k] % W;
      for (let v = Math.max(0, y - 1); v <= Math.min(H - 1, y + 1); v++)
        for (let u = Math.max(0, x - 1); u <= Math.min(W - 1, x + 1); u++) {
          const j = v * W + u;
          if (id[j] < 0 && map[j] === map[s]) {
            id[j] = n;
            q.push(j);
          }
        }
    }
    size.push(q.length);
    mem.push(q);
  }
  return { id, size, mem };
}
export function stats(map, W, H) {
  const L = lumps(map, W, H);
  let conf = 0,
    tot = 0;
  for (const s of L.size) {
    tot += s;
    if (s <= 2) conf += s;
  }
  return {
    colors: new Set([...map].filter((v) => v >= 0)).size,
    conf,
    tot,
    lumps: L.size.length,
  };
}
// near: join colours closer than this. size: lumps up to this many stitches are confetti. contrast: keep a speck that differs more than this.
export function simplify(
  ch,
  { near, size, contrast, locked = new Set(), keep = new Set() },
) {
  const { W, H, colors: C } = ch,
    to = C.map((_, i) => i),
    n = C.map((c) => c.n),
    grp = C.map((_, i) => [i]);
  for (;;) {
    let b = null,
      bd = near;
    for (let i = 0; i < C.length; i++)
      if (C[i].lab && to[i] === i && !locked.has(i))
        for (let j = 0; j < i; j++)
          if (C[j].lab && to[j] === j && !locked.has(j)) {
            let m = 0;
            for (const a of grp[i])
              for (const z of grp[j]) {
                m = Math.max(m, dE(C[a].lab, C[z].lab));
                if (m > bd) break;
              }
            if (m <= bd) {
              bd = m;
              b = n[i] > n[j] ? [j, i] : [i, j];
            }
          }
    if (!b) break;
    const [f, t] = b;
    for (const a of grp[f]) to[a] = t;
    grp[t].push(...grp[f]);
    n[t] += n[f];
  }
  const map = ch.map.map((v, i) => (v < 0 || keep.has(i) ? v : to[v]));
  if (size > 0)
    for (let pass = 0; pass < 4; pass++) {
      const L = lumps(map, W, H),
        order = L.size
          .map((s, i) => i)
          .filter((i) => L.size[i] <= size)
          .sort((a, b) => L.size[a] - L.size[b]);
      let ch2 = 0;
      for (const k of order) {
        const q = L.mem[k],
          me = map[q[0]];
        if (
          !C[me].lab ||
          q.some((i) => map[i] !== me || keep.has(i)) ||
          locked.has(me)
        )
          continue;
        const v = new Map(),
          own = new Set(q);
        for (const i of q) {
          const y = (i / W) | 0,
            x = i % W;
          for (let b = -1; b < 2; b++)
            for (let a = -1; a < 2; a++) {
              const X = x + a,
                Y = y + b,
                j = Y * W + X;
              if (
                X < 0 ||
                Y < 0 ||
                X >= W ||
                Y >= H ||
                own.has(j) ||
                map[j] < 0
              )
                continue;
              v.set(map[j], (v.get(map[j]) || 0) + (a && b ? 0.7 : 1));
            }
        }
        let best = -1,
          bs = 0;
        for (const [c, s] of v) {
          if (!C[c].lab) continue;
          const d = dE(C[me].lab, C[c].lab);
          if (d > contrast || c === me) continue;
          const sc = s / (1 + d / 12);
          if (sc > bs) {
            bs = sc;
            best = c;
          }
        }
        if (best >= 0) {
          for (const i of q) map[i] = best;
          ch2++;
        }
      }
      if (!ch2) break;
    }
  return { map, to };
}
