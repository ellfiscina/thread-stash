// Reads a list of owned DMC threads, and finds stand-ins for missing ones.
import { codeOf, collectionOf, DMC } from '@/lib/dmc';

import { dE, lab } from './core';

const NOT_FLOSS =
  /\b(pearl cotton|cotton pearl|perle|perl[ée]|coton ?perl[ée]?|satin (floss|thread|mouline)|[ée]toile|diamant|metallic|light effects|tapestry|wool|coloris|variations|beads?|fabric|aida|needles?)\b|(^|\t)(satin|pearl)(\t|$)/i; // names like Pearl Grey stay
function splitRow(l, d) {
  const o = [];
  let s = '',
    q = false;
  for (let i = 0; i < l.length; i++) {
    const c = l[i];
    if (c === '"') {
      if (q && l[i + 1] === '"') {
        s += '"';
        i++;
      } else q = !q;
    } else if (c === d && !q) {
      o.push(s.trim());
      s = '';
    } else s += c;
  }
  o.push(s.trim());
  return o;
}
const numOf = (t) => {
  const m = String(t)
    .replace(',', '.')
    .match(/-?\d+(\.\d+)?/);
  return m ? +m[0] : null;
};
const inCell = (t) => {
  const s = String(t).trim(),
    m =
      s.match(/^(?:DMC\W*)?(\d{1,5}|ecrut?|[ée]cru|blanc|white|b5200)$/i) ||
      s.match(/\bDMC\W*(\d{1,5}|ecrut?|blanc|white|b5200)\b/i) ||
      s.match(/^(\d{1,5}|ecrut?|blanc|white|b5200)\b\s*[-–:.]?\s*\D*$/i);
  return m ? codeOf(m[1]) : null;
};
// "E168" (Light Effects) and "S367" (satin) say what they are; a bare number like 90 needs the word variegated beside it
const specialIn = (t, rest = '') => {
  const s = String(t)
    .trim()
    .toUpperCase()
    .replace(/^DMC[\s-]*/, '');
  if (!collectionOf(s)) return null;
  if (/^[ES]/.test(s)) return s;
  return /\bvariegated\b/i.test(rest) && !NOT_FLOSS.test(rest) ? s : null;
};
// own and special both hold skeins by number: stranded cotton in one, the other DMC ranges we can save in the other
export function readStash(text) {
  const own = {},
    special = {},
    R = { own, special, none: 0, other: 0, unknown: [] },
    L = text
      .replace(/^\uFEFF/, '')
      .split(/\r\n|\r|\n/)
      .filter((l) => l.trim() && !/^sep=/i.test(l));
  const add = (k, q, to = own) => {
    if (q != null && q <= 0) {
      R.none++;
      return;
    }
    to[k] = (to[k] || 0) + (q || 0);
  };
  const D = ['\t', ';', ',']
    .map((d) => [d, L.filter((l) => splitRow(l, d).length > 1).length])
    .sort((a, b) => b[1] - a[1])[0];
  if (L.length > 2 && D[1] >= L.length * 0.6) {
    const T = L.map((l) => splitRow(l, D[0])),
      hit = (r, x) => r.findIndex((c) => x.test(c.trim()));
    let h = -1,
      ci = -1;
    for (let i = 0; i < Math.min(8, T.length) && ci < 0; i++) {
      if (T[i].length > 1 && T[i].some((c) => inCell(c))) break; // a title like "DMC 310" is no row
      ci = hit(
        T[i],
        /^(dmc|code|nr\.?|no\.?|#|number|nummer|kod|färgnummer|(colou?r|thread|floss|item|material|product) ?(code|number|no\.?|nr\.?|id))$/i,
      );
      if (ci >= 0) h = i;
    }
    const body = T.slice(h + 1),
      wide = Math.max(...T.map((r) => r.length));
    const score = (c) =>
      new Set(
        body
          .map((r) => r[c] && (inCell(r[c]) || specialIn(r[c])))
          .filter(Boolean),
      ).size;
    if (ci < 0 || score(ci) < body.length * 0.2) {
      let b = 0;
      for (let c = 0; c < wide; c++) {
        const s = score(c);
        if (s > b) {
          b = s;
          ci = c;
        }
      }
      if (!b) ci = -1;
      if (h < 0 && body[0] && !body[0].some((c) => inCell(c))) h = 0;
    }
    if (ci >= 0 && score(ci) >= Math.min(3, body.length * 0.3)) {
      const H = h >= 0 ? T[h] : [],
        qi = hit(
          H,
          /^(qty|quantity|stock|in ?stock|amount|count|owned|have|skeins?|antal|kvantitet|lager|i lager|mängd)\b/i,
        ),
        bi = hit(
          H,
          /^(brand|manufacturer|maker|company|vendor|märke|tillverkare)\b/i,
        );
      T.forEach((r, i) => {
        if (i <= h) return;
        if (!r[ci]) return;
        const rest = r.filter((_, j) => j !== ci).join('\t'),
          sp = specialIn(r[ci], rest),
          k = sp || inCell(r[ci]);
        if (!k && !/\d/.test(r[ci])) return; // page headers and footers
        if (
          (bi >= 0 && r[bi] && !/dmc/i.test(r[bi])) ||
          (!sp && NOT_FLOSS.test(rest))
        ) {
          R.other++;
          return;
        }
        if (!k) {
          R.unknown.push(r[ci]);
          return;
        }
        let q = null;
        if (qi >= 0) {
          const v = r[qi] || '';
          q = /^(yes|ja|true|x|✓)$/i.test(v)
            ? 1
            : /^(no|nej|false)$/i.test(v)
              ? 0
              : v === ''
                ? null
                : numOf(v);
        }
        add(k, q, sp ? special : own);
      });
      return R;
    }
  }
  // plain text: a bare list of numbers, or one thread per line
  const tok = (l) =>
      l
        .replace(/\bDMC\b/gi, ' ')
        .split(/[\s,;]+/)
        .filter(Boolean),
    two =
      L.length > 2 &&
      L.every((l) => {
        const t = tok(l);
        return t.length === 2 && codeOf(t[0]) && /^x?\d{1,2}x?$/i.test(t[1]);
      });
  for (const l of L) {
    const t = tok(l);
    if (!t.length) continue;
    if (two) {
      add(codeOf(t[0]), numOf(t[1]));
      continue;
    }
    if (t.every((x) => /^(\d{1,5}|ecrut?|blanc|white|b5200)$/i.test(x))) {
      for (const x of t) {
        const k = codeOf(x);
        k ? add(k, null) : R.unknown.push(x);
      }
      continue;
    }
    if (NOT_FLOSS.test(l)) {
      R.other++;
      continue;
    }
    const m = l.match(/\bDMC\W*(\d{1,5}|ecrut?|blanc|white|b5200)\b/i),
      k = m
        ? codeOf(m[1])
        : t
            .map((x) =>
              /^(\d{1,5}|ecrut?|blanc|white|b5200)$/i.test(x)
                ? codeOf(x)
                : null,
            )
            .find(Boolean),
      q = l.match(/(?:\bx\s?(\d{1,2})\b|\b(\d{1,2})\s?x\b)/i);
    if (k) add(k, q ? +(q[1] || q[2]) : null);
  }
  return R;
}
export const labOf = (k) =>
  lab(...[0, 2, 4].map((i) => parseInt(DMC[k][0].substr(i, 2), 16)));
// owned threads closest to a missing one; clash names another thread of the pattern it would be confused with
export function standIns(code, owned, others, n = 5) {
  const a = labOf(code),
    O = others.filter((k) => k !== code).map((k) => [k, labOf(k)]);
  return owned
    .filter((k) => k !== code)
    .map((k) => {
      const b = labOf(k),
        d = dE(a, b);
      let clash = null,
        cd = 99;
      for (const [o, l] of O) {
        const now = dE(b, l),
          was = dE(a, l);
        if ((o === k || (now < 3 && was > now + 1.5)) && now < cd) {
          clash = o;
          cd = now;
        }
      }
      return { k, d, clash };
    })
    .sort((x, y) => x.d - y.d)
    .slice(0, n);
}
// closest pairs first, never two pattern threads on one owned thread, never one that would blend into a neighbour
export function autoStandIns(missing, owned, used, limit) {
  const C = [];
  for (const m of missing)
    for (const s of standIns(m, owned, used, 12))
      if (s.d <= limit && !used.includes(s.k)) C.push({ m, ...s });
  C.sort((a, b) => a.d - b.d);
  const out = {},
    taken = new Set();
  for (const c of C) {
    if (out[c.m] || taken.has(c.k)) continue;
    const now = used.map((u) => out[u] || u).filter((_, i) => used[i] !== c.m);
    if (standIns(c.m, [c.k], now, 1)[0].clash) continue;
    out[c.m] = c.k;
    taken.add(c.k);
  }
  return out;
}
