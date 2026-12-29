// The cell: a ring radiolarian (Haeckel, plate 71) whose windows hold the parts, like coloured glass in a lattice.
import { art, suit } from '../shared/art.js';

export const FILL = { F: '#f98f36', T: '#f4799b', C: '#9b90f4', B: '#4cbf97' };
const SIGN = { F: 'M8 2l6 11H2z', T: 'M2 10c2-7 4-7 6-2s4 5 6-2', C: 'M8 1.5L14.5 8 8 14.5 1.5 8z', B: 'M8 2.5a5.5 5.5 0 1 0 .1 0' };
const sign = (s, x, y, z, c) => `<path transform="translate(${x - z / 2} ${y - z / 2}) scale(${z / 16})" d="${SIGN[s]}" ${/[TB]/.test(s) ? `fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"` : `fill="${c}"`}/>`;
const f = (n) => +n.toFixed(1), D = Math.PI / 180;

export const BODY = [ // clockwise from the top
  { k: 'spindle', n: 4, s: 'CT', d: 5, e: 8, name: 'Spindle' },
  { k: 'skeleton', n: 9, s: 'T', d: 5, e: 15, name: 'Skeleton' },
  { empty: true },
  { k: 'nucleus', n: 7, s: 'C', d: 5, e: 7, name: 'Nucleus' },
  { k: 'nucleus', n: 11, s: 'C', d: 5, e: 10, name: 'Nucleus' },
  { k: 'foot', n: 7, s: 'TB', d: 3, e: 13, name: 'False foot' },
  { k: 'skeleton', n: 9, s: 'T', d: 3, e: 15, name: 'Skeleton' },
];
// links: [from, to (clockwise), sign]; chains: [first, last, text, sign]
export const LINKS = [[5, 6, 'T'], [6, 0, 'T'], [0, 1, 'T'], [3, 4, 'C']];
export const CHAINS = [[5, 1, 'chain of 4, +6 each', 'T'], [3, 4, 'chain of 2, +2 each', 'C']];

export function cell({ w, h, cx, cy, rx, ry, grown = 1, parts = BODY, links = LINKS, chains = CHAINS, total = '', fossil = false, band = 17, inner = 0.5, tap = {}, note = false }) {
  const small = ry < 120, z = small ? 0.88 : 1; if (small && !fossil) { inner = 0.465; band = 16; }
  const N = parts.length, at = (off, t) => [cx + (rx - off) * Math.cos(t), cy + (ry - off) * Math.sin(t)];
  const rin = (t) => { const a = (rx - band) * inner, b = (ry - band) * inner; return [cx + a * Math.cos(t), cy + b * Math.sin(t)]; };
  const mix = (t, q) => { const a = at(band, t), b = rin(t); return [b[0] + (a[0] - b[0]) * q, b[1] + (a[1] - b[1]) * q]; };   // q: 0 inner edge, 1 outer edge
  const mid = (i) => (-90 + i * 360 / N) * D;
  const speed = (t, q) => { const p = mix(t - 0.01, q), r = mix(t + 0.01, q); return Math.hypot(p[0] - r[0], p[1] - r[1]) / 0.02; };
  const L = (p) => p.map((v) => f(v)).join(' ');
  const gap = 5.6, cut = 9;

  // a window: outer edge, right side, inner edge, left side, with rounded corners
  const pane = (i, grow = 0) => {
    const c = mid(i), half = Math.PI / N, S = [];
    const e = (sgn, q) => c + sgn * (half - (gap - grow) / speed(c + sgn * half, q));
    const lim = (q) => q + (q ? 1 : -1) * grow / 46;
    const edge = (q, a, b) => Array.from({ length: 13 }, (_, j) => mix(a + (b - a) * j / 12, lim(q)));
    const sides = [edge(1, e(-1, 1), e(1, 1)), [mix(e(1, 1), lim(1)), mix(e(1, 0), lim(0))], edge(0, e(1, 0), e(-1, 0)), [mix(e(-1, 0), lim(0)), mix(e(-1, 1), lim(1))]];
    const walk = (p, d) => { let k = d; for (let j = 1; j < p.length; j++) { const s = Math.hypot(p[j][0] - p[j - 1][0], p[j][1] - p[j - 1][1]); if (k <= s) { const u = k / s; return [[p[j - 1][0] + (p[j][0] - p[j - 1][0]) * u, p[j - 1][1] + (p[j][1] - p[j - 1][1]) * u], j]; } k -= s; } return [p[p.length - 1], p.length - 1]; };
    sides.forEach((p, j) => {
      const r = [...p].reverse(), [a, m] = walk(p, cut), [b, n] = walk(r, cut);
      S.push(`${j ? '' : 'M' + L(a)}${p.slice(m, p.length - n).map((q) => 'L' + L(q)).join('')}L${L(b)}Q${L(p[p.length - 1])} ${j < 3 ? L(walk(sides[j + 1], cut)[0]) : L(walk(sides[0], cut)[0])}`);
    });
    return S.join('') + 'z';
  };

  // turns settled: five pores along the outer edge
  const pores = (i) => { const t = mid(i); return [-2, -1, 0, 1, 2].map((j) => { const a = t + j * 7.2 * z / speed(t, 1), q = mix(a, 1), n = mix(a, 0.8), l = Math.hypot(q[0] - n[0], q[1] - n[1]); return [q[0] + (n[0] - q[0]) / l * 6.5 * z, q[1] + (n[1] - q[1]) / l * 6.5 * z]; }); };
  // the largest picture for which number, signs and picture stay clear of the window's edge, its pores and its doors
  const colw = (p) => z * Math.max(String(p.n).length > 1 ? 25 : 14, p.s.length > 1 ? 27 : 14);
  const fits = (i, big) => {
    const c = mid(i), half = Math.PI / N, E = (q, sg) => Array.from({ length: 9 }, (_, j) => mix(c + sg * (half - gap / speed(c, q)) * (j / 4 - 1), q));
    const P = [...E(1, 1), ...E(0, -1)], C = mix(c, 0.5), lw = colw(parts[i]);
    const clear = (x, y) => { let d = 1e9, inside = false; for (let a = 0, b = P.length - 1; a < P.length; b = a++) { const [x1, y1] = P[a], [x2, y2] = P[b], L2 = (x2 - x1) ** 2 + (y2 - y1) ** 2, u = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / L2)); d = Math.min(d, Math.hypot(x - x1 - u * (x2 - x1), y - y1 - u * (y2 - y1))); if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) inside = !inside; } return inside ? d : -d; };
    const stops = links.filter(([a, b]) => a === i || b === i).map(([a]) => [...mix(mid(a) + half, 0.5), 16]);
    const P5 = pores(i);
    const free = (x, y) => Math.min(clear(x, y) - 2.5, ...stops.map((d) => Math.hypot(x - d[0], y - d[1]) - d[2]));
    let best = null;
    for (let dx = -20; dx <= 20; dx += 2) for (let dy = -14; dy <= 14; dy += 2) for (const ty of [-8, -4, 0, 4, 8]) {
      const x = C[0] - (lw + 3 + big) / 2 + dx, y = C[1] + dy;
      const k = Math.min(...[[1, -14], [lw - 1, -14], [lw / 2, -15], [1, 0], [lw - 1, 0], [1, 8], [lw - 1, 8], [2, 14], [lw - 2, 14]].map(([u, v]) => free(x + u, y + ty + v * z)), free(x + lw + 3 + big / 2, y) - big / 2 + 3.5, ...P5.map(([a, b]) => Math.min(Math.hypot(Math.max(x - a, 0, a - x - lw), Math.max(y + ty - 14 * z - b, 0, b - y - ty - 15.5 * z)) - 4, Math.hypot(a - x - lw - 3 - big / 2, b - y) - big / 2 - 2)));
      if (!best || k > best.k + 0.01) best = { k, x, y, ty, lw };
    }
    return best;
  };
  // every picture as large as its window allows, but none much larger than the smallest
  const most = parts.map((p, i) => { let b = 48; if (!p.empty && !fossil) while (b > 24 && fits(i, b).k < 0) b--; return b; }), least = Math.min(...most) + 5;

  let o = '', defs = '';
  const all = parts.map((_, i) => pane(i));
  // the lattice: hatched struts, an ivory edge round every window
  const ell = (q, off) => { const a = (rx - band) * (q ? 1 : inner) + off, b = (ry - band) * (q ? 1 : inner) + off; return `M${f(cx - a)} ${f(cy)}a${f(a)} ${f(b)} 0 1 0 ${f(2 * a)} 0a${f(a)} ${f(b)} 0 1 0 ${f(-2 * a)} 0z`; };
  defs += `<pattern id="hatch" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="2.4" height="2.4" fill="#0a0d0f"/><rect width="1.15" height="2.4" fill="#b9b5a8"/></pattern>`;
  o += `<path d="${ell(1, 4.5)}${ell(0, -4.5)}" fill="url(#hatch)" fill-rule="evenodd" stroke="#f0ece0" stroke-width="1"/>`;
  o += all.map((d) => `<path d="${d}" fill="#0a0d0f" stroke="#f0ece0" stroke-width="5.4"/><path d="${d}" fill="#0a0d0f" stroke="#0a0d0f" stroke-width="3.2"/>`).join('');

  parts.forEach((p, i) => {
    const c = mix(mid(i), 0.5), t = mid(i), id = `split${i}${p.s || ''}`;
    let g = '';
    if (p.empty) g += fossil ? '' : `<path d="${all[i]}" class="empty"/>`;
    else if (!fossil) {
      let fill = FILL[p.s[0]];
      if (p.s[1]) { defs += `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset=".5" stop-color="${FILL[p.s[0]]}"/><stop offset=".5" stop-color="${FILL[p.s[1]]}"/></linearGradient>`; fill = `url(#${id})`; }
      const big = Math.min(most[i], least), F = fits(i, big), nx = F.x + F.lw / 2, ny = F.y + F.ty, ax = F.x + F.lw + 3;
      g += `<path d="${all[i]}" fill="${fill}" class="glass"/>`;
      if (!p.mark) g += art(p.k).replace('<svg class="art"', `<svg class="art k${p.s[0]}" x="${f(ax)}" y="${f(F.y - big / 2)}" width="${big}" height="${big}" style="width:auto;height:auto"`);
      g += `<text x="${f(nx)}" y="${f(ny + z)}" class="pn" style="font-size:${20 * z}px">${p.n}</text>`;
      [...p.s].forEach((s, j) => { g += sign(s, nx + (p.s[1] ? (j * 14 - 7) * z : 0), ny + 9 * z, 13 * z, '#15120d'); });
      if (p.mark) g += `<text x="${f(ax + big / 2)}" y="${f(F.y + big * 0.34)}" class="mark" style="font-size:${big + 4}px">${p.mark}</text>`;
      pores(i).forEach(([x, y], j) => { g += `<circle cx="${f(x)}" cy="${f(y)}" ${j < p.d ? `r="${2.4 * z}" fill="#15120d"` : 'r="1.8" fill="none" stroke="#15120d" stroke-width="1.1"'}/>`; });
    }
    const label = p.empty ? 'An empty place' : `${p.name} ${p.n}, earns ${p.e}`;
    o += tap[i] ? `<a href="${tap[i]}" aria-label="${label}">${g}</a>` : `<g role="img" aria-label="${label}">${g}</g>`;
  });
  // where neighbours share a sign, the wall between them is open
  if (!fossil) for (const [a, , s] of links) {
    const t = mid(a) + Math.PI / N, r = (q, x) => { const p = mix(t, q), n = mix(t + 0.01, q), l = Math.hypot(n[0] - p[0], n[1] - p[1]); return [p[0] + (n[0] - p[0]) / l * x, p[1] + (n[1] - p[1]) / l * x]; };
    const k = 11 / Math.hypot(mix(t, 1)[0] - mix(t, 0)[0], mix(t, 1)[1] - mix(t, 0)[1]), A = r(0.5 - k, -9), B = r(0.5 - k, 9), C = r(0.5 + k, 9), E = r(0.5 + k, -9), M = mix(t, 0.5);
    o += `<path d="M${L(A)}L${L(B)}M${L(C)}L${L(E)}" stroke="#f0ece0" stroke-width="5.4" stroke-linecap="butt"/><path d="M${L(A)}L${L(B)}L${L(C)}L${L(E)}z" fill="${FILL[s]}"/>${sign(s, M[0], M[1], 14, '#15120d')}`;
  }
  // a chain, named on the rim
  if (!fossil) chains.forEach(([a, b, txt, s], n) => {
    const t0 = mid(a) - Math.PI / N * 0.86, t1 = mid(b < a ? b + N : b) + Math.PI / N * 0.86, m = (t0 + t1) / 2, low = Math.sin(m) > 0, off = low ? 4.2 : 12.6;
    const len = txt.length * 7.2, d = len / 2 / (speed(m, 1) * (rx - off) / (rx - band)), P = (a0, a1, o2) => Array.from({ length: 25 }, (_, j) => at(o2, a0 + (a1 - a0) * j / 24)).map((p, j) => (j ? 'L' : 'M') + L(p)).join('');
    const wide = low ? [m + d * 1.5, m - d * 1.5] : [m - d * 1.5, m + d * 1.5];
    defs += `<path id="arc${n}" d="${P(wide[0], wide[1], off)}"/>`;
    o += `<path d="${P(t0, m - d - 0.06, 8.6)}${P(m + d + 0.06, t1, 8.6)}" fill="none" stroke="${FILL[s]}" stroke-width="1.6"/><text class="chain" fill="${FILL[s]}"><textPath href="#arc${n}" startOffset="50%">${txt}</textPath></text>`;
  });
  // what every part earns, pointing at the total
  if (!fossil) parts.forEach((p, i) => { if (p.empty) return; const t = mid(i), a = rin(t), l = Math.hypot(a[0] - cx, a[1] - cy), q = small ? 11 + 10 * Math.cos(t) ** 4 : 14 + 5 * Math.abs(Math.cos(t)); o += `<text class="earn${p.was ? ' changed' : ''}" x="${f(a[0] + (cx - a[0]) / l * q)}" y="${f(a[1] + (cy - a[1]) / l * q + 4.6)}">+${p.e}${p.was ? `<tspan class="mv">${p.e < p.was ? '▾' : '▴'}</tspan>` : ''}</text>`; });

  if (note) { const t = (grown * 360 - 90) * D, u = at(6, t), v = at(-24, t); o += `<path d="M${L(u)}L${L(v)}" stroke="#0a0d0f" stroke-width="7"/><path d="M${L(u)}L${L(v)}" stroke="#f0ece0" stroke-width="2.5"/>`; }

  // the ring: printed bright as far as the cell has grown
  const kx = rx / 243, ky = ry / 191, box = `left:${f(cx - 716 * kx)}px;top:${f(cy - 728 * ky)}px;width:${f(1432 * kx)}px;height:${f(1440 * ky)}px`;
  const img = (c, st = '') => `<img class="ring ${c}" src="img/ring.webp" alt="" style="${box};${st}">`;
  const deg = grown * 360, mask = `conic-gradient(from -3deg at 50% 50.5%,transparent,#000 8deg,#000 ${deg}deg,transparent ${deg + 7}deg)`;
  return `<div class="thorns" style="--cx:${f(cx)}px;--cy:${f(cy)}px;--rx:${f(rx)}px;--ry:${f(ry)}px"><div>${fossil || grown >= 1 ? img('lit') : img('unlit') + img('lit', `-webkit-mask-image:${mask};mask-image:${mask}`)}</div></div><svg class="cell" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${o}</svg>${total ? `<div class="total" style="left:${f(cx)}px;top:${f(cy)}px">${total}</div>` : ''}`;
}
