// Reads a cross stitch PDF: every symbol's place on the grid, and the key that links symbols to DMC numbers.
import { codeOf } from '@/lib/dmc';

const mul = (a, b) => [
  a[0] * b[0] + a[2] * b[1],
  a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3],
  a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4],
  a[1] * b[4] + a[3] * b[5] + a[5],
];
// every glyph on a page with its position, from the drawing operations (text extraction would lose the spacing)
export async function glyphs(page, OPS) {
  const o = await page.getOperatorList(),
    out = [];
  let M = [1, 0, 0, 1, 0, 0],
    T = M,
    L = M,
    st = [],
    f = { n: '', s: 1, lead: 0, cs: 0, ws: 0, hs: 1, rise: 0 };
  const N = {};
  for (const k in OPS) N[OPS[k]] = k;
  const flat = (a) => (a.length === 1 && a[0]?.length === 6 ? a[0] : a);
  for (let i = 0; i < o.fnArray.length; i++) {
    const a = o.argsArray[i] || [];
    switch (N[o.fnArray[i]]) {
      case 'save':
        st.push([M, { ...f }]);
        break;
      case 'restore':
        if (st.length) [M, f] = st.pop();
        break;
      case 'transform':
        M = mul(M, a);
        break;
      case 'paintFormXObjectBegin':
        st.push([M, { ...f }]);
        if (a[0]) M = mul(M, a[0]);
        break;
      case 'paintFormXObjectEnd':
        if (st.length) [M, f] = st.pop();
        break;
      case 'beginText':
        T = L = [1, 0, 0, 1, 0, 0];
        break;
      case 'setTextMatrix':
        T = L = [...flat(a)];
        break;
      case 'moveText':
        T = L = mul(L, [1, 0, 0, 1, a[0], a[1]]);
        break;
      case 'setLeadingMoveText':
        f.lead = a[1];
        T = L = mul(L, [1, 0, 0, 1, a[0], a[1]]);
        break;
      case 'nextLine':
        T = L = mul(L, [1, 0, 0, 1, 0, f.lead]);
        break;
      case 'setLeading':
        f.lead = -a[0];
        break;
      case 'setFont':
        f.n = a[0];
        f.s = a[1];
        break;
      case 'setCharSpacing':
        f.cs = a[0];
        break;
      case 'setWordSpacing':
        f.ws = a[0];
        break;
      case 'setHScale':
        f.hs = a[0] / 100;
        break;
      case 'setTextRise':
        f.rise = a[0];
        break;
      case 'nextLineShowText':
      case 'nextLineSetSpacingShowText':
        T = L = mul(L, [1, 0, 0, 1, 0, f.lead]);
      // falls through
      case 'showText':
      case 'showSpacedText':
        for (const g of a.find(Array.isArray) || []) {
          if (typeof g === 'number') {
            T = mul(T, [1, 0, 0, 1, (-g / 1000) * f.s * f.hs, 0]);
            continue;
          }
          if (!g) continue;
          const w = ((g.width || 0) / 1000) * f.s,
            R = mul(M, T),
            k = Math.hypot(R[0], R[1]);
          if (
            (!g.isSpace && (g.unicode || '').trim() !== '') ||
            (g.fontChar && !g.isSpace)
          )
            out.push({
              id: f.n + '|' + (g.originalCharCode ?? g.unicode),
              u: g.unicode || '',
              f: f.n,
              x: R[4],
              y: R[5] + f.rise * k,
              w: w * k * f.hs,
              s: Math.abs(f.s) * Math.hypot(R[2], R[3]),
            });
          T = mul(T, [
            1,
            0,
            0,
            1,
            (w + f.cs + (g.isSpace ? f.ws : 0)) * f.hs,
            0,
          ]);
        }
    }
  }
  return out;
}
export function words(G) {
  // join letters that sit next to each other
  const S = [...G].sort((a, b) =>
      Math.abs(a.y - b.y) > 1 ? b.y - a.y : a.x - b.x,
    ),
    W = [];
  let c = null;
  for (const g of S) {
    if (
      c &&
      Math.abs(c.y - g.y) <= 1 &&
      g.f === c.f &&
      g.x - c.r < g.s * 0.22 &&
      g.x - c.r > -g.s * 0.4
    ) {
      c.t += g.u;
      c.r = g.x + g.w;
      c.g.push(g);
    } else
      W.push(
        (c = { t: g.u, x: g.x, r: g.x + g.w, y: g.y, s: g.s, f: g.f, g: [g] }),
      );
  }
  return W;
}
// words as lines of text: a tab where a column starts, a space inside one
export function textOf(W) {
  let text = '',
    last = null;
  for (const w of W) {
    if (last) {
      if (Math.abs(w.y - last.y) > 2) text += '\n';
      else text += w.x - last.r > w.s * 0.9 ? '\t' : ' ';
    }
    text += w.t;
    last = w;
  }
  return text;
}
// a font's name without its weight, or the letters a PDF puts first when it holds only part of the font
export const plainFont = (name) =>
  name
    .replace(/^[A-Z]{6}\+/, '')
    .replace(/mt$/i, '')
    .replace(/[,-]?(bold|regular)$/i, '');
const mode = (a, q) => {
  const m = new Map();
  for (const v of a) {
    const k = Math.round(v / q);
    m.set(k, (m.get(k) || 0) + 1);
  }
  let b = 0,
    bn = 0;
  for (const k of m.keys()) {
    const n = (m.get(k - 1) || 0) + m.get(k) + (m.get(k + 1) || 0);
    if (n > bn) {
      bn = n;
      b = k;
    }
  }
  const v = a.filter((x) => Math.abs(x / q - b) <= 1.5);
  return [v.reduce((s, x) => s + x, 0) / v.length, bn / a.length];
};
// the even square lattice that a chart's symbols sit on
export function lattice(all, W) {
  // a row number beside the chart can fall on the lattice too, but its digits stand closer together than stitches
  const L = find(all);
  if (!L) return null;
  const close = new Set();
  for (const w of W)
    if (/^\d+$/.test(w.t))
      for (let i = 1; i < w.g.length; i++) {
        const [a, b] = [w.g[i - 1], w.g[i]];
        // a symbol printed twice in one place, to look bolder, is still a stitch
        if (b.x - a.x > a.w * 0.5 && b.x - a.x < L.px * 0.75)
          close.add(a).add(b);
      }
  return { ...L, G: L.G.filter((g) => !close.has(g)) };
}
function find(G) {
  if (G.length < 150) return null;
  const bs = new Map();
  for (const g of G) {
    const k = Math.round(g.s * 4);
    bs.set(k, (bs.get(k) || 0) + 1);
  }
  for (const [k] of [...bs].sort((a, b) => b[1] - a[1]).slice(0, 3)) {
    const A = G.filter((g) => Math.abs(g.s * 4 - k) <= 2);
    if (A.length < 150) continue;
    const steps = (key, oth) => {
      const S = [...A].sort((a, b) =>
          Math.abs(a[oth] - b[oth]) > 0.8 ? a[oth] - b[oth] : a[key] - b[key],
        ),
        d = [];
      for (let i = 1; i < S.length; i++)
        if (Math.abs(S[i][oth] - S[i - 1][oth]) < 0.8) {
          const v = S[i][key] - S[i - 1][key];
          if (v > 1) d.push(v);
        }
      return d;
    };
    for (const g of A) g.c = g.x + g.w / 2;
    for (const key of ['c', 'x']) {
      const dx = steps(key, 'y');
      if (dx.length < 80) continue;
      const [px, qx] = mode(dx, 0.1);
      const dy = steps('y', key);
      const [py, qy] = dy.length > 40 ? mode(dy, 0.1) : [px, 1];
      if (
        qx < 0.45 ||
        qy < 0.4 ||
        px < g0(A) * 0.7 ||
        Math.abs(px / py - 1) > 0.35
      )
        continue;
      // refine pitch and phase over the whole page
      const fit = (vals, p) => {
        let B = [-1];
        for (let q = p * 0.985; q < p * 1.015; q += p * 0.0005) {
          let s = 0,
            c = 0;
          for (const v of vals) {
            const t = (2 * Math.PI * v) / q;
            s += Math.sin(t);
            c += Math.cos(t);
          }
          const r = Math.hypot(s, c) / vals.length;
          if (r > B[0]) B = [r, q, (Math.atan2(s, c) / 2 / Math.PI) * q];
        }
        return B;
      };
      const smp =
          A.length > 4000
            ? A.filter((_, i) => i % Math.ceil(A.length / 4000) === 0)
            : A,
        fx = fit(
          smp.map((g) => g[key]),
          px,
        ),
        fy = fit(
          smp.map((g) => g.y),
          py,
        );
      if (fx[0] < 0.8 || fy[0] < 0.8) continue;
      const on = A.filter((g) => {
        g.i = Math.round((g[key] - fx[2]) / fx[1]);
        g.j = Math.round((g.y - fy[2]) / fy[1]);
        return (
          Math.abs(g[key] - fx[2] - g.i * fx[1]) < fx[1] * 0.3 &&
          Math.abs(g.y - fy[2] - g.j * fy[1]) < fy[1] * 0.3
        );
      });
      // a chart is dense in both directions; running text is not
      const at = new Set(on.map((g) => g.i + ',' + g.j)),
        near = on.filter(
          (g) => at.has(g.i + 1 + ',' + g.j) && at.has(g.i + ',' + (g.j + 1)),
        );
      if (near.length < on.length * 0.35 || on.length < 120) continue;
      const seen = new Map();
      for (const g of on) seen.set(g.id, (seen.get(g.id) || 0) + 1);
      const good = on.filter((g) => {
        if (seen.get(g.id) >= 20) return true;
        let n = 0;
        for (let a = -3; a < 4; a++)
          for (let b = -3; b < 4; b++) n += at.has(g.i + a + ',' + (g.j + b));
        return n >= 4;
      });
      return {
        G: good,
        px: fx[1],
        py: fy[1],
        x0: key === 'c' ? fx[2] : fx[2] + g0(A) / 2,
        y0: fy[2] + (k / 4) * 0.35,
      };
    }
  }
  return null;
}
const g0 = (A) => A.reduce((s, g) => s + g.w, 0) / A.length;
export function numbering(L, W) {
  // the printed 10, 20, 30… say which column and row this page starts at
  const gi = L.G.map((g) => g.i),
    gj = L.G.map((g) => g.j),
    i0 = Math.min(...gi),
    i1 = Math.max(...gi),
    j0 = Math.min(...gj),
    j1 = Math.max(...gj),
    own = new Set(L.G),
    num = W.filter(
      (w) =>
        /^\d{1,4}$/.test(w.t) && +w.t % 5 === 0 && +w.t > 0 && !own.has(w.g[0]),
    ).map((w) => ({
      n: +w.t,
      q: ((w.x + w.r) / 2 - L.x0) / L.px,
      r: (w.y + w.s * 0.35 - L.y0) / L.py,
    }));
  // Numbers count from the first row or column, or outwards from the middle. Those before the middle
  // are then taken as negative, so every page lands in the same place either way.
  let middle = false;
  const vote = (A, sgn) => {
    const m = new Map();
    for (const [n, q] of A.flatMap(([n, q]) => [
      [n, q],
      [-n, q],
    ]))
      for (const [st, v] of [
        ['line', n - sgn * (q + 0.5 * sgn) - 0.0],
        ['cell', (n > 0 ? n - 1 : n) - sgn * q],
      ]) {
        if (Math.abs(v - Math.round(v)) > 0.3) continue;
        const k = st + Math.round(v);
        const e = m.get(k) || { v: Math.round(v), n: 0, e: 0, s: new Set() };
        e.s.add(n);
        e.e += Math.abs(v - Math.round(v));
        e.n++;
        m.set(k, e);
      }
    const b = [...m.values()].sort(
      (a, b) => b.s.size - a.s.size || a.e / a.n - b.e / b.n,
    )[0];
    if (b && Math.min(...b.s) < 0) middle = true;
    return b && b.s.size > 1 ? b.v : null;
  };
  // labels of one axis share a line: columns share y, rows share x
  const line = (k) => {
    const m = {};
    for (const v of num) {
      const b = Math.round(v[k] * 2);
      (m[b] ??= []).push(v);
    }
    return Object.values(m).filter((a) => a.length > 1);
  };
  const cols = line('r')
      .filter((a) => a.every((v) => v.r < j0 - 0.4 || v.r > j1 + 0.4))
      .flat()
      .map((v) => [v.n, v.q]),
    rows = line('q')
      .filter((a) => a.every((v) => v.q < i0 - 0.4 || v.q > i1 + 0.4))
      .flat()
      .map((v) => [v.n, v.r]);
  return { ci: vote(cols, 1), rj: vote(rows, -1), i0, i1, j0, j1, middle };
}
export async function readPdf(lib, data, tell, StandardFontDataFactory) {
  const read = await readPages(lib, data, tell, StandardFontDataFactory);
  if (!read.none) await masks(read.colors, tell);
  return read;
}
// everything but the pictures of the symbols, which need a browser
export async function readPages(lib, data, tell, StandardFontDataFactory) {
  const doc = await lib.getDocument({
      data,
      isEvalSupported: false,
      disableFontFace: true,
      StandardFontDataFactory,
      useWorkerFetch: false,
      verbosity: 0,
    }).promise,
    P = [];
  for (let n = 1; n <= doc.numPages; n++) {
    tell(`Reading page ${n} of ${doc.numPages}…`);
    const page = await doc.getPage(n),
      G = await glyphs(page, lib.OPS),
      W = words(G),
      L = lattice(G, W);
    P.push({ n, page, G, W, L, ax: L && numbering(L, W) });
  }
  const charts = P.filter((p) => p.L);
  if (!charts.length) return { doc, P, none: true };
  // a last page can hold just a few stitches: lay the same grid over it if it prints its own row and column numbers
  const T = charts[0].L,
    known = new Set(charts.flatMap((p) => p.L.G.map((g) => g.id))),
    size = T.G[0].s;
  for (const p of P)
    if (!p.L) {
      const G = p.G.filter(
        (g) => known.has(g.id) && Math.abs(g.s - size) < 0.3,
      );
      if (!G.length) continue;
      const ph = (v, q) => {
          let s = 0,
            c = 0;
          for (const x of v) {
            s += Math.sin((2 * Math.PI * x) / q);
            c += Math.cos((2 * Math.PI * x) / q);
          }
          return (Math.atan2(s, c) / 2 / Math.PI) * q;
        },
        x0 = ph(
          G.map((g) => g.x + g.w / 2),
          T.px,
        ),
        y0 = ph(
          G.map((g) => g.y),
          T.py,
        );
      for (const g of G) {
        g.i = Math.round((g.x + g.w / 2 - x0) / T.px);
        g.j = Math.round((g.y - y0) / T.py);
      }
      const L = { G, px: T.px, py: T.py, x0, y0: y0 + size * 0.35 },
        ax = numbering(L, p.W);
      if (
        ax.ci != null &&
        ax.rj != null &&
        charts.some((q) => q.ax.ci != null)
      ) {
        p.L = L;
        p.ax = ax;
        charts.push(p);
      }
    }
  // place the pages: by their printed numbers, or one page alone
  let placed = charts.filter((p) => p.ax.ci != null && p.ax.rj != null),
    alone = false;
  if (!placed.length) {
    placed = [charts.sort((a, b) => b.L.G.length - a.L.G.length)[0]];
    alone = charts.length > 1;
    placed[0].ax = {
      ...placed[0].ax,
      ci: -placed[0].ax.i0,
      rj: placed[0].ax.j1,
    };
  }
  const ids = new Map(),
    at = new Map(),
    middle = !alone && placed.some((p) => p.ax.middle);
  let clash = 0;
  for (const p of placed)
    for (const g of p.L.G) {
      const c = g.i + p.ax.ci,
        r = p.ax.rj - g.j;
      if (!middle && (c < 0 || r < 0)) continue;
      if (!ids.has(g.id)) ids.set(g.id, { id: g.id, f: g.f, n: 0, p, g });
      const k = r + ',' + c;
      if (at.has(k)) {
        if (at.get(k).g.id !== g.id) clash++;
        continue;
      }
      at.set(k, { g, r, c });
      ids.get(g.id).n++;
    }
  let r0 = Infinity,
    c0 = Infinity,
    r1 = -Infinity,
    c1 = -Infinity;
  for (const v of at.values()) {
    r0 = Math.min(r0, v.r);
    r1 = Math.max(r1, v.r);
    c0 = Math.min(c0, v.c);
    c1 = Math.max(c1, v.c);
  }
  const W = c1 - c0 + 1,
    H = r1 - r0 + 1,
    colors = [...ids.values()].filter((v) => v.n).sort((a, b) => b.n - a.n),
    ix = new Map(colors.map((c, i) => [c.id, i])),
    map = new Int16Array(W * H).fill(-1);
  for (const v of at.values()) map[(v.r - r0) * W + v.c - c0] = ix.get(v.g.id);
  // Some keys print the chart's bold symbols in the font's regular weight, which is another font to the PDF.
  // Only the character says that they are the same: each font can number its characters in its own way.
  const plain = (g, p) => {
      const font = p.page.commonObjs.has(g.f) && p.page.commonObjs.get(g.f);
      return font?.name && !font.isType3Font && g.u
        ? plainFont(font.name) + '|' + g.u
        : null;
    },
    alike = new Map();
  for (const c of colors) {
    const k = plain(c.g, c.p);
    if (k) alike.set(k, alike.has(k) ? null : c.id);
  }
  // the key: a chart symbol standing alone, with a DMC number on the same line
  const cand = [],
    listed = new Set();
  for (const p of P) {
    const own = new Set(p.L ? p.L.G : []),
      nums = [];
    p.W.forEach((w, i) => {
      if (own.has(w.g[0])) return;
      const m = w.t.match(
        /^(?:DMC[\s-]*)?(\d{1,4}|ECRUT?|BLANC|WHITE|B5200)$/i,
      );
      if (m && codeOf(m[1]))
        nums.push({
          w,
          code: codeOf(m[1]),
          d:
            /^DMC/i.test(w.t) ||
            p.W.some(
              (v) =>
                /^DMC$/i.test(v.t) &&
                Math.abs(v.y - w.y) < w.s * 0.6 &&
                w.x - v.r < w.s * 1.5 &&
                w.x >= v.r - 1,
            ),
        });
    });
    for (const w of p.W) {
      if (w.g.length !== 1 || own.has(w.g[0])) continue;
      const exact = ix.has(w.g[0].id),
        id = exact ? w.g[0].id : alike.get(plain(w.g[0], p));
      if (!id) continue;
      const mid = w.y + w.s * 0.35;
      for (const n of nums) {
        if (n.w === w) continue;
        const dy = Math.abs(n.w.y + n.w.s * 0.35 - mid);
        if (dy > Math.max(n.w.s, w.s) * 0.7) continue;
        const right = n.w.x >= w.r - 1,
          dx = right ? n.w.x - w.r : w.x - n.w.r;
        if (dx < -1) continue;
        if (exact) listed.add(id);
        cand.push({
          exact,
          a: n.w.x - w.x,
          b: n.w.r - w.x,
          id,
          code: n.code,
          dx,
          dy,
          right,
          d: n.d,
          g: w.g[0],
          p,
        });
      }
    }
  }
  // in a key the number always stands at the same distance from its symbol: take the distance that explains most symbols
  const key = new Map(),
    left = new Set(colors.map((c) => c.id)),
    // the chart's own symbol in the key beats one that is only alike
    sure = cand.filter((c) => c.exact || !listed.has(c.id));
  while (left.size) {
    const bins = new Map();
    for (const c of sure)
      if (left.has(c.id))
        for (const k of [
          'a' + Math.round(c.a / 5),
          'b' + Math.round(c.a / 5 + 0.5),
          'c' + Math.round(c.b / 5),
          'd' + Math.round(c.b / 5 + 0.5),
        ]) {
          const e = bins.get(k) || { m: new Map(), d: 0 };
          if (!e.m.has(c.id)) e.m.set(c.id, c);
          e.d = c.dx;
          bins.set(k, e);
        }
    const best = [...bins.values()]
      .map((e) => ({
        ...e,
        n: new Set([...e.m.values()].map((c) => c.code)).size,
      }))
      .sort((x, y) => y.n - x.n || x.d - y.d)[0];
    if (!best) break;
    for (const [i, c] of best.m) {
      key.set(i, c);
      left.delete(i);
    }
  }
  for (const c of colors) {
    const k = key.get(c.id);
    c.code = k?.code || null;
    c.at = k ? { p: k.p, g: k.g } : { p: c.p, g: c.g };
    c.inKey = !!k;
  }
  return {
    doc,
    P,
    W,
    H,
    map,
    colors,
    ox: c0,
    oy: r0,
    pages: placed.length,
    charts: charts.length,
    alone,
    clash,
  };
}
// cut each symbol's picture out of the page it stands on
async function masks(colors, tell) {
  tell('Drawing the symbols…');
  const by = new Map();
  for (const c of colors) {
    if (!by.has(c.at.p)) by.set(c.at.p, []);
    by.get(c.at.p).push(c);
  }
  for (const [p, cs] of by) {
    const v1 = p.page.getViewport({ scale: 1 }),
      big = Math.min(6, Math.sqrt(12e6 / (v1.width * v1.height))),
      v = p.page.getViewport({ scale: big }),
      cv = document.createElement('canvas');
    cv.width = v.width;
    cv.height = v.height;
    await p.page.render({ canvasContext: cv.getContext('2d'), viewport: v })
      .promise;
    for (const c of cs) {
      const g = c.at.g,
        h = (c.inKey ? 0.62 : 0.5) * g.s,
        [x, y] = v.convertToViewportPoint(g.x + g.w / 2, g.y + g.s * 0.35);
      c.mask = maskFrom(cv, x - h * big, y - h * big, 2 * h * big, 2 * h * big);
    }
    cv.width = cv.height = 0;
  }
}
export function maskFrom(src, x, y, w, h, bg) {
  const S = 64,
    c = document.createElement('canvas');
  c.width = c.height = S;
  const k = c.getContext('2d', { willReadFrequently: true });
  k.fillStyle = '#fff';
  k.fillRect(0, 0, S, S);
  k.drawImage(src, x, y, w, h, 0, 0, S, S);
  const d = k.getImageData(0, 0, S, S),
    a = d.data,
    l = (i) => 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2],
    R = [];
  for (let i = 4; i < 60; i++)
    for (const [u, v] of [
      [i, 4],
      [i, 59],
      [4, i],
      [59, i],
    ])
      R.push(l(4 * (v * S + u)));
  R.sort((p, q) => p - q);
  const b = bg ?? R[R.length >> 1];
  let m = 1;
  for (let i = 0; i < S * S; i++) m = Math.max(m, Math.abs(l(4 * i) - b));
  for (let i = 0; i < S * S; i++) {
    const t = Math.min(
      255,
      Math.max(0, (Math.abs(l(4 * i) - b) / m) * 330 - 40),
    );
    a[4 * i] = a[4 * i + 1] = a[4 * i + 2] = 0;
    a[4 * i + 3] = t;
  }
  k.putImageData(d, 0, 0);
  return c;
}
