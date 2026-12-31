// This run, as one long gut: as thick as what each turn added. Is it worth going on?
import { INK, BONE, POND, DEEP, PEN, COL, f, mix, T, P, line, mark, gut, arrow, smooth, at } from './draw.js';
const GENES = [0, 0, 1, 2, 4, 6, 9, 12, 16, 21, 27, 33, 38, 41], { hypot, sin, PI } = Math;

export function run(L, { hit }) {
  const { W, H, u } = L; let s = '', w = '', p = '', ui = '';
  const top = 92 + 16 * u, base = H - 226 - 26 * u, x0 = 22, xe = W - 34, X = (t) => mix(x0, xe, (t - 1) / 22), Y = (g) => mix(base, top, g / 118);
  // your best run, far away
  s += line(`M0 ${top}H${W}`, INK, 2.4, 'stroke-dasharray="1 7"'); w += T(W - 10, top - 9, 'your best run kept 118', { s: 15 + 1.5 * u, a: 'end', st: 80, w: 600 });
  s += line(`M0 ${base}H${W}`, DEEP, 3);
  // the gut: smooth it, then give it its girth
  const val = (a, t) => { const i = Math.max(0, Math.min(12, Math.floor(t))), q = t - i, g = (k) => a[Math.max(0, Math.min(13, k))]; return 0.5 * (2 * g(i) + (g(i + 1) - g(i - 1)) * q + (2 * g(i - 1) - 5 * g(i) + 4 * g(i + 1) - g(i + 2)) * q * q + (3 * g(i) - g(i - 1) - 3 * g(i + 1) + g(i + 2)) * q ** 3); };
  const gain = GENES.map((g, i) => (i ? g - GENES[i - 1] : 0)), c = [], n = 78, Lp = [], Rp = [], k = 4.8 + 1.3 * u;
  for (let i = 0; i <= n; i++) { const t = (i / n) * 13; c.push([X(t + 1), Y(val(GENES, t)), 3 + Math.max(0, val(gain, t)) * k * 0.5]); }
  c.forEach((q, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; Lp.push([q[0] + nx * q[2], q[1] + ny * q[2]]); Rp.push([q[0] - nx * q[2], q[1] - ny * q[2]]); });
  s += P('M' + [...Lp, ...Rp.reverse()].map((q) => `${f(q[0])} ${f(q[1])}`).join('L') + 'Z', INK); Rp.reverse();
  const head = c[n], hx = head[0], hy = head[1];
  s += `<circle cx="${f(hx)}" cy="${f(hy)}" r="${f(head[2])}" fill="${INK}"/>` + `<circle cx="${f(c[0][0])}" cy="${f(c[0][1])}" r="5" fill="${INK}"/>`;
  for (let i = 1; i < 14; i++) { const j = Math.round((i / 13) * n), a = Lp[j], b = Rp[j], q = 0.24; if (c[j][2] > 5) s += line(`M${f(mix(a[0], b[0], q))} ${f(mix(a[1], b[1], q))}L${f(mix(b[0], a[0], q))} ${f(mix(b[1], a[1], q))}`, BONE, 2.2); }
  const rx = hx + 26; [[6, 27], [6, 27], [5, 22], [3, 16]].reduce((x, [g, z]) => { w += T(x, hy + 74 + 14 * u, '+' + g, { s: z + 3 * u, w: 700, st: 80 }); return x + (z + 3 * u) * 1.03 + 6 + 2 * u; }, rx);
  w += T(rx, hy + 48 + 8 * u, 'the last four turns', { s: 14 + u, st: 80 }) + T(rx, hy + 98 + 24 * u, 'and 4 new pairs', { s: 14 + u, st: 80, w: 600 });
  // going on: nine more turns, in pencil
  const gx = X(23), gy = Y(62), q = [[hx + 14, hy - 5], [mix(hx, gx, 0.4), hy - 24], [mix(hx, gx, 0.7), gy + 14], [gx, gy + 20]];
  p += arrow(q, 2.8) + `<circle cx="${f(gx)}" cy="${f(gy)}" r="17" fill="${POND}" stroke="${PEN}" stroke-width="2.6" filter="url(#rough)"/>` + mark('gift', gx, gy, 20, PEN);
  for (let i = 1; i < 9; i++) { const e = at(q, i / 9); p += `<circle cx="${f(e[0])}" cy="${f(e[1])}" r="3.4" fill="${POND}" stroke="${PEN}" stroke-width="2"/>`; }
  w += T(W - 10, gy - 42, '9 turns to a gift', { h: 1, s: 21 + 1.5 * u, a: 'end' }) + T(W - 10, gy - 23, 'and a 4th action', { h: 1, s: 21 + 1.5 * u, a: 'end' });
  // what it comes to
  w += T(hx - 6, hy - 38 - 4 * u, '41', { s: 58 + 10 * u, w: 700, a: 'end', st: 78 }) + T(hx - 8, hy - 20 - 3 * u, 'genes: 33 grown, 8 from goals', { s: 14 + 1.5 * u, a: 'end', st: 80 });
  // the question, and where you are
  w += T(10, 32, 'Worth going on?', { s: 27, w: 700, st: 80 }) + T(10, 53, 'Crowded cell, turn 14, age 3', { s: 15 + 1.5 * u });
  w += T(10, top + 30, 'Crowded pond', { s: 15 + 1.5 * u, w: 700, st: 80 }) + T(10, top + 47 + u, 'The world draws two cards', { s: 14 + 1.5 * u, st: 80 }) + T(10, top + 63 + 3 * u, 'at a time.', { s: 14 + 1.5 * u, st: 80 }) + T(10, top + 87 + 7 * u, 'Everybody is', { h: 1, s: 21 + 1.5 * u }) + T(10, top + 106 + 8 * u, 'somebody\u2019s lunch.', { h: 1, s: 21 + 1.5 * u });
  w += T(W - 26, top + 30, 'a creature: more', { s: 14 + 1.5 * u, a: 'end', st: 80 }) + T(W - 26, top + 46, 'than one life away', { s: 14 + 1.5 * u, a: 'end', st: 80 }); s += arrow([[W - 21, top + 33], [W - 14, top + 33], [W - 4, top + 33]], 2.4, INK, 7);
  w += T(10, base + 20, 'turn 1', { s: 14, st: 80 }) + T(hx, base + 20, '14', { s: 14, st: 80, a: 'middle', w: 700 }) + T(gx, base + 20, '23', { s: 14, st: 80, a: 'middle' }) + line(`M${f(hx)} ${f(hy + head[2] + 5)}V${base}`, INK, 1.4, 'stroke-dasharray="1 5"');
  // back to the start, or on
  const by = base + 32 + 2 * u, bw = (W - 24) / 2, bh = 58 + 4 * u, m = by + bh / 2;
  s += P(`M26 ${by}H${8 + bw}V${by + bh}H26L8 ${m}Z`, INK) + P(`M${16 + bw} ${by}H${W - 26}L${W - 8} ${m}L${W - 26} ${by + bh}H${16 + bw}Z`, INK);
  w += T(32, m - 3, 'Start over', { s: 21, w: 700, f: BONE, st: 80 }) + T(32, m + 17, 'and keep 41', { s: 15, f: BONE }) + T(30 + bw, m - 3, 'Go on', { s: 21, w: 700, f: BONE, st: 80 }) + T(30 + bw, m + 17, '+3 a turn, and falling', { s: 15, f: BONE, st: 78 });
  ui += hit(8, by, bw, bh, 'Start over now and keep 41 genes', 'end') + hit(16 + bw, by, bw, bh, 'Go on, back to the table', 'table');
  // the deck, and the help
  const dy = by + bh + 25 + 5 * u, under = (x, y, l) => line(`M${x} ${y + 4}h${l}`, INK, 1.6);
  for (let i = 0; i < 14; i++) s += P(`M${86 + i * 8} ${dy - 12}h6v14h-6z`, i < 6 ? INK : i === 6 ? COL.T : 'none', `stroke="${INK}" stroke-width="1.4"`);
  w += T(10, dy, 'Your decks', { s: 15, w: 700, st: 80 }) + under(10, dy, 66) + T(10, dy + 20, '14 cards: 6 in the body, 1 at work', { s: 14, st: 80 }) + T(W - 10, dy, 'How it works', { s: 15, w: 700, st: 80, a: 'end' }) + under(W - 86, dy, 76);
  ui += hit(4, dy - 20, 200, 46, 'Your decks: 14 cards, 6 in the body, 1 at work', '') + hit(W - 100, dy - 20, 96, 46, 'How it works', '');
  // roads off this map
  const ry = H - 58 - 8 * u; s += line(`M-5 ${ry}H${W * 2 / 3 + 12}`, INK, 5);
  [['tree', 'Trees'], ['goal', 'Goals'], ['fossil', 'Shelf']].forEach(([g, n2], i) => { const x = (W * i) / 3 + 26; s += line(`M${x - 14} ${ry}Q${x} ${ry} ${x} ${ry + 14}V${H + 10}`, INK, 5) + mark(g, x + 23, ry + 32, 21); w += T(x + 38, ry + 38, n2, { s: 17, w: 700, st: 80 }); ui += hit(x - 6, ry + 6, W / 3 - 20, 50, n2, ''); });
  return { svg: s + p + w, ui };
}
