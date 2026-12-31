// The cell as one map. #table, #part and #meet are the same picture: the camera moves, and the pencil says what would change.
import { COL, WASH, INK, BONE, DEEP, PEN, YOLK, f, mix, late, clamp, T, G, P, line, pic, sign, fillOf, blob, at, bend, gut, lump, pen, strike } from './draw.js';
const { PI, sin, cos, hypot, sqrt, abs, sign: sg } = Math;

const CARD = { enzyme: { k: 'enzyme', n: 6, s: 'F', name: 'Enzyme' }, bubble: { k: 'bubble', n: 4, s: 'B', name: 'Bubble' }, ribosome: { k: 'ribosome', n: 5, s: 'C', name: 'Ribosome' }, fibre: { k: 'fibre', n: 5, s: 'T', name: 'Fibre' }, snippet: { k: 'gene', n: 2, s: 'C', name: 'Snippet' }, spindle: { k: 'spindle', n: 4, s: 'CT', name: 'Spindle' }, skeleton: { k: 'skeleton', n: 9, s: 'T', name: 'Skeleton' } };
// d: turns settled, e: earns, b: earns if the Spindle is swapped out
const PARTS = [
  { k: 'foot', n: 7, s: 'TB', d: 3, e: 13, b: 9, a: -25.7 }, { k: 'skeleton', n: 9, s: 'T', d: 3, e: 15, b: 11, a: -77 }, { k: 'spindle', n: 4, s: 'CT', d: 5, e: 8, b: 6, a: -129 },
  { k: 'skeleton', n: 9, s: 'T', d: 5, e: 15, b: 9, a: 180 }, { k: null, a: 129 }, { k: 'nucleus', n: 7, s: 'C', d: 5, e: 7, b: 7, a: 77 }, { k: 'nucleus', n: 11, s: 'C', d: 5, e: 10, b: 10, a: 25.7 }];

// ---- where things are, for each position of the camera
export function layout(W, H) {
  const u = (H - 640) / 204, v = (W - 360) / 30, w = W / 360;
  const foot = 150 + 38 * u, zone = 248 + 44 * u;                                   // the hand; the bottom of #part and #meet
  const t = { cx: W / 2, top: 176 + 28 * u, bot: H - foot - 55 - 13 * u, a: W / 2 - 7, rx: 126 * w, k: 1 + 0.2 * u, ox: 0, ex: 0, ey: 116 + 17 * u, er: 31 + 6 * u, hx: W / 2, hy: 116 + 17 * u, hr: 31 + 6 * u, lab: 1 };
  t.ry = (t.bot - t.top) / 2 - 40 * t.k; t.cy = (t.top + t.bot) / 2 - 5 - 4 * u;
  const M = H - zone, p = { ...t, top: 40 + 8 * u, bot: M - 8, a: 212 * w, cx: W / 2 + 40, rx: 146 * w, k: 1.16 + 0.1 * u, ey: -190, hy: -190 };
  p.ry = (p.bot - p.top) / 2 - 44 * p.k; p.cy = (p.top + p.bot) / 2 - 6;
  const m = { ...t, cx: (92 + 8 * u) * w, a: (80 + 9 * u) * w, bot: M - 4, rx: (50 + 6 * u) * w, ry: 32 + 17 * u, k: 0.42 + 0.09 * u, ey: -160, hx: W / 2 + 26 * w, hy: 178 + 60 * u, hr: 72 + 21 * u, lab: 0 };
  m.top = m.bot - 118 - 46 * u; m.cy = (m.top + m.bot) / 2;
  return { W, H, u, w, M, foot, zone, table: t, part: p, meet: m };
}
export const camera = (L, S) => { const o = {}; for (const k in L.table) o[k] = L.table[k] + (L.part[k] - L.table[k]) * S.part + (L.meet[k] - L.table[k]) * S.meet; return o; };

const outline = (c, grow = 0) => { const n = 240, pts = [], b = (c.bot - c.top) / 2, y = (c.top + c.bot) / 2; for (let i = 0; i < n; i++) { const t = (i / n) * 2 * PI + 2.2, C = cos(t), S = sin(t), e = 2 / (S > 0 ? 3.3 : 2.6), wob = 1 + 0.012 * sin(t * 3 + 1) + 0.008 * sin(t * 5); pts.push([c.cx + sg(C) * abs(C) ** e * (c.a + grow) * wob, y + sg(S) * abs(S) ** e * (b + grow) * (S > 0 ? 1 : wob)]); } return pts; };
const poly = (p, close) => 'M' + p.map((q) => `${f(q[0])} ${f(q[1])}`).join('L') + (close ? 'Z' : '');

// ---- the skin is the growth track: laid like rails, still dotted where it isn't there yet
function rail(pts, from, to, g0, g1, k, color, dots) {
  const acc = [0]; for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const s0 = mix(acc[from], acc[to], g0), s1 = mix(acc[from], acc[to], g1), h = 4.2 * k, A = [], B = []; let ties = '', j = from;
  const step = dots ? 9 : 6.5 * Math.max(k, 0.7); let front;
  for (let s = s0; s <= s1; s += step) { while (acc[j + 1] < s) j++; const t = (s - acc[j]) / (acc[j + 1] - acc[j] || 1), x = mix(pts[j][0], pts[j + 1][0], t), y = mix(pts[j][1], pts[j + 1][1], t), dx = pts[j + 1][0] - pts[j][0], dy = pts[j + 1][1] - pts[j][1], l = hypot(dx, dy), nx = -dy / l, ny = dx / l; A.push([x + nx * h, y + ny * h]); B.push([x - nx * h, y - ny * h]); if (dots) ties += `M${f(x)} ${f(y)}h.01`; else ties += `M${f(x + nx * h)} ${f(y + ny * h)}L${f(x - nx * h)} ${f(y - ny * h)}`; front = [x, y, nx, ny]; }
  return { front, s: dots ? line(ties, color, 3.4) : A.length > 1 ? line(poly(A), color, 2.3) + line(poly(B), color, 2.3) + line(ties, color, 1.5) : '' };
}

// a part's number, with its signs under it
const label = (x, y, n, s, o = {}) => { const z = o.s || 18, g = z * 0.76, W = s.length * g; return T(x, y, n, { s: o.h ? z * 1.25 : z, w: 700, h: o.h, a: 'middle' }) + [...s].map((q, i) => sign(q, x - W / 2 + g * (i + 0.5), y + z * 0.5, z * 0.7, o.h ? PEN : INK)).join(''); };

export function body(L, S, c) {
  const { W, H } = L, swap = clamp(S.up + S.copy, 0, 1), part = S.part, k = c.k, lab = late(c.lab); let back = '', s = '', pencil = '', words = '';
  const N = PARTS.map((p, i) => { const a = (p.a * PI) / 180; return { ...p, i, x: c.cx + sin(a) * c.rx + (p.a === -77 ? -1 : 0) * k, y: c.cy - cos(a) * c.ry, r: p.k ? (17.5 + 1.15 * p.n) * k : 21 * k }; });
  const yr = 41 * k, yk = [c.cx, c.cy + 1], pts = outline(c);

  // the pond: depth lines round the cell
  for (const g of part > 0.5 ? [30, 16] : S.meet > 0.5 ? [58, 38, 18] : [58, 38, 18]) back += line(poly(outline(c, g * Math.max(0.5, k)), true), DEEP, g < 20 ? 3 : 2);
  s += P(poly(pts, true), '#fffdf3');

  // what it eats goes out this way
  const si = [[c.hx, c.hy + c.hr * 0.5], [mix(c.hx, c.cx, 0.1) + 10 * k, mix(c.hy, yk[1], 0.45)], [mix(c.hx, c.cx, 1) - 12 * k, mix(c.hy, yk[1], 0.62)], [c.cx, yk[1] - yr * 0.6]];
  const thick = mix(9 + L.u * 2, 11, S.meet), bulge = (t) => [t, 3, 6];   // a black straw, stuck in the yolk. What moves up it is yours
  const straw = P(gut(si, thick, { fa: 7, fb: 5 * k, fl: 12, lumps: [bulge(0.28), bulge(0.6)] }), INK) + [0, 1.1, 2.2].map((t) => lump(si, thick * 0.36, YOLK, 3.3, t, true)).join('');

  // the skin
  const hole = [0, 1, 2, 3].map((i) => [L.W / 2 + (i - 1.5) * (L.W - 38) / 4 * (c.a / (W / 2 - 7)) * (part ? mix(1, 0.92, part) : 1) + (c.cx - W / 2), c.bot]);
  const near = (x, lo, hi) => { let b = lo; for (let i = lo; i < hi; i++) if (abs(pts[i][0] - x) + abs(pts[i][1] - c.bot) * 0.4 < abs(pts[b][0] - x) + abs(pts[b][1] - c.bot) * 0.4) b = i; return b; };
  const from = near(hole[0][0] - 26 * k, 0, 40), to = near(hole[3][0] + 20 * k, 170, 239);
  const g0 = 292 / 500, g1 = 311 / 500, laid = rail(pts, from, to, 0, g0, k, INK), rest = rail(pts, from, to, g0 + 0.012, 1, k, INK, true);
  const bottom = line(poly([...pts.slice(to), ...pts.slice(0, from + 1)]), INK, 2.6 * Math.max(k, 0.7));
  const grow = S.up > 0.01 ? rail(pts, from, to, g0, mix(g0, g1, S.up), k, PEN) : null;

  // guts from the parts to the yolk, as wide as what they earn
  const feeds = N.filter((p) => p.k).map((p) => {
    const now = p.e, then = p.i === 2 ? mix(mix(8, 6, swap), 9, S.comb) : mix(now, p.b, swap), wd = (e) => (e * 0.82 + 0.6) * k;
    const d = [yk[0] - p.x, yk[1] - p.y], l = hypot(...d), q = bend([p.x, p.y], [yk[0] - (d[0] / l) * yr * 0.7, yk[1] - (d[1] / l) * yr * 0.7], [0.1, -0.1, 0.12, 0.02, 0, 0.1, -0.12][p.i]);
    const lost = part && then < now - 0.05 ? P(gut(q, wd(now) + 2, { fa: 6 * k, fb: 7 * k }), 'url(#hatch)') : '';
    return { p, q, wd: wd(now), svg: lost + P(gut(q, wd(then), { fa: 5 * k, fb: 7 * k }), YOLK) + lump(q, wd(then) * 0.5 + 3 * k, YOLK, 2.8 + (p.i % 3) * 0.5, p.i * 0.7), now, then };
  });

  // chains: one gut through all of them. Cut it, and it tears
  const link = (a, b, col, cut) => {
    const q = bend([a.x, a.y], [b.x, b.y], -0.13), w = 17 * k, o = { fa: 7 * k, fb: 7 * k, fl: 13 * k };
    if (cut < 0.02) return P(gut(q, w, { ...o, lumps: [[0.5, 2.6 * k, 7 * k]] }), col) + lump(q, w * 0.62, col, 2.6, a.i * 0.6);
    const l = hypot(b.x - a.x, b.y - a.y), ea = (a.r + mix(12, 7, cut) * k) / l, eb = (b.r + mix(12, 7, cut) * k) / l, mid = at(q, a.i === 2 ? 0.42 : 0.58), dr = (x, y, r) => `<ellipse cx="${f(mid[0] + x * k)}" cy="${f(mid[1] + y * k)}" rx="${f(r * k)}" ry="${f(r * 1.25 * k)}" fill="${col}"/>`;
    return (a.i === 2 ? '' : P(gut(q, w * 0.86, { ...o, t1: ea, jagB: 1 }), col)) + (b.i === 2 ? '' : P(gut(q, w * 0.86, { ...o, t0: 1 - eb, jagA: 1 }), col)) + dr(3, 5, 2.6) + dr(-4, 1, 1.7) + dr(0, 12, 1.8);
  };
  const links = [[0, 1], [1, 2], [2, 3], [5, 6]].map(([a, b]) => link(N[a], N[b], a === 5 ? COL.C : COL.T, a === 1 || b === 3 ? swap : 0)).join('');

  s += laid.s + rest.s + bottom + (grow ? grow.s : '') + feeds.map((q) => q.svg).join('') + links + P(blob(yk[0], yk[1], yr * 1.06, yr * 0.97, 2, 0.03), YOLK) + straw;

  // the parts
  for (const p of N) {
    if (!p.k) { // an empty place: a puckered hole in the ring
      let d = ''; for (let i = 0; i < 11; i++) { const t = (i / 11) * 2 * PI + 0.2, r1 = p.r * 0.86, r2 = p.r * (1.12 + 0.1 * sin(i * 2.4)); d += `M${f(p.x + cos(t) * r1)} ${f(p.y + sin(t) * r1)}L${f(p.x + cos(t + 0.12) * r2)} ${f(p.y + sin(t + 0.12) * r2)}`; }
      const o = blob(p.x, p.y, p.r * 0.86, p.r * 0.82, 3, 0.04), lw = 1.8 * Math.max(0.6, k);
      s += line(d, INK, lw) + P(o, '#e6e3c8') + line(o, INK, lw);
      pencil += G(late(S.tab), P(o, '#ffd3a3') + pic('enzyme', p.x, p.y, p.r * 1.35, PEN, COL.F) + pen(o, 2.4, 'filter="url(#rough)"'));
      continue;
    }
    const mid = p.i === 2 ? part : 0, disc = (key, sgn, r) => P(blob(p.x, p.y, r, r, p.i, 0.018), fillOf(sgn)) + pic(key, p.x, p.y, r * 1.42, INK, WASH[sgn[0] === 'C' && sgn.length > 1 ? 'C' : sgn[0]]);
    const pips = (n, r) => [0, 1, 2, 3, 4].map((j) => { const t = (((p.a - 90) + (j - 2) * (p.n < 6 ? 27 : 23)) * PI) / 180; return `<circle cx="${f(p.x + cos(t) * (r + 0.5 * k))}" cy="${f(p.y + sin(t) * (r + 0.5 * k))}" r="${f(3.3 * k)}" fill="${j < n ? INK : BONE}" stroke="${INK}" stroke-width="${1.5 * k}"/>`; }).join('');
    if (!mid) { s += disc(p.k, p.s, p.r) + pips(p.d, p.r); continue; }
    const r2 = 24.4 * k;
    s += G(1 - swap - S.comb, disc(p.k, p.s, p.r) + pips(p.d, p.r)) + G(swap, disc('enzyme', 'F', r2) + pips(0, r2)) + G(S.comb, P(blob(p.x, p.y, p.r * 1.22, p.r * 1.2, 5, 0.05), BONE) + P(blob(p.x, p.y, p.r * 1.22, p.r * 1.2, 5, 0.05), 'url(#hatch)', 'opacity=".3"'));
    pencil += G(swap, pen(blob(p.x, p.y, r2 + 3.5, r2 + 3, 2, 0.03), 2.4, 'filter="url(#rough)"')) + G(S.comb, pen(blob(p.x, p.y, p.r * 1.22, p.r * 1.2, 5, 0.05), 2.6, 'filter="url(#rough)"'));
    words += G(S.comb, T(p.x, p.y + 15 * k, '?', { h: 1, s: 46 * k, a: 'middle' }));
  }

  // numbers in the middle, and what each part earns
  if (lab > 0.02) {
    let t = T(yk[0], yk[1] + 5 * k, '126', { s: 31 * k, w: 700, a: 'middle', st: 80 });
    t += G(1 - part, T(yk[0], yk[1] + 21 * k, '+68 a turn', { s: 14, w: 500, a: 'middle', st: 80 }));
    const place = { 0: [-1, -0.05, -15, -2], 1: [0.1, -1, 0, -17], 2: [-1, 0.25, -21, 1], 3: [1, 0, 16, -4], 5: [0.1, -1, 0, -17], 6: [1, -0.1, 15, -2] };
    for (const { p, q, now, then, wd } of feeds) {
      const [ux, uy, dx, dy] = place[p.i], z = Math.max(1, k * 0.94), x = p.x + ux * p.r + dx * z, y = p.y + uy * p.r + dy * z, o = { s: 18 * z };
      if (p.i === 2 && part) { words += G(swap, label(x - 3, y, 6, 'F', { s: 18 * z, h: 1 })) + G(S.comb, T(x + 17, y - 4, 'at worst', { h: 1, s: 18, a: 'end' }) + T(x + 17, y + 14, '4 to 5', { h: 1, s: 20, a: 'end' })); t += G(1 - swap - S.comb, label(x, y, p.n, p.s, o)); }
      else t += label(x, y, p.n, p.s, o);
      const m = at(q, 0.5), side = { 0: [1, 0.2], 1: [0.1, -1], 2: [-0.2, -1.1], 3: [1, 0.1], 5: [0, -1], 6: [-1, 0.2] }[p.i], gx = m[0] + side[0] * (wd / 2 + 13 * k), gy = m[1] + side[1] * (wd / 2 + 8 * k) + 5, ch = abs(then - now) > 0.4;
      t += T(gx, gy, '+' + now, { s: 14 * Math.max(1, k * 0.95), w: 600, a: 'middle', st: 80, o: ch && part ? 0.72 : 1 });
      const to = p.i === 2 ? (S.comb > 0.5 ? 9 : 6) : p.b;
      if (part && to !== now && (swap > 0.05 || p.i === 2)) { const o = p.i === 2 ? Math.max(swap, S.comb) : swap; words += G(o, strike(gx - 11, gy - 5, 22) + T(gx + ({ 0: 2, 1: 0, 2: -1, 3: 17 }[p.i] ?? 16), gy + ({ 0: -14, 1: -13, 2: -14, 3: 3 }[p.i] ?? 0), to, { h: 1, s: 24, a: { 3: 'start' }[p.i] || 'middle' })); }
    }
    const ln = (x, y, a, b) => T(x, y, a, { s: 14, st: 80 }) + T(x, y + 15, b, { s: 14, st: 80 });
    const lx = mix(N[1].x - N[1].r - 9, N[2].x + N[2].r * 0.6, part), ly = mix(mix(N[1].y, N[2].y, 0.5), N[2].y + N[2].r + 24, part); t += ln(lx, ly + 2, '4 linked', '+6 each') + (part < 0.5 ? ln(N[5].x - 6 * k, N[5].y + N[5].r + 16 * k, '2 linked', '+2 each') : '');
    if (swap) { const Y = ly; words += G(swap, strike(lx - 2, Y - 3, 12) + strike(lx - 2, Y + 12, 18) + T(lx + 50, Y + 1, '2', { h: 1, s: 21 }) + T(lx + 43, Y + 19, '+2', { h: 1, s: 21 })); }
    s += G(lab, t);
    if (part) { const y = yk[1] + 23 * k, n = S.comb > 0.5 ? 69 : swap > 0.5 ? 52 : 0; words += G(part, T(yk[0] - (n ? 20 * k : 0), y, '+68', { s: 16, w: 600, a: 'middle', st: 80 }) + (n ? strike(yk[0] - 20 * k - 14, y - 5, 28) + T(yk[0] + 17 * k, y + 5, n, { h: 1, s: 29 * k, a: 'middle' }) : '')); }
  }
  return { back, s, pencil, words, N, yk, hole, laid, grow };
}

export { CARD };
