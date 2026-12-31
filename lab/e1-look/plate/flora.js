// The sciences as a plant. Each idea is a flower that could only belong to it.
import { TAU, rnd, lerp, clamp, smooth, hex, rot, spline, ellipse } from './ink.js';
import { INK, WHITE } from './gl.js';
import { C } from './organs.js';

const AMBER = hex('#f3a83c'), STEEL = hex('#a9bccb'), LEAF = hex('#2fae6b'), at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
/** A petal from the middle outwards. `fat` moves its widest place: low is near the middle, high near the tip. */
function petal(k, a, r0, r1, w, tint, { fat = .62, bend = 0, tone = .5, gap = 2.5, line = 1.2, vein = 0, tip = .98, a: alpha = 1, along = true } = {}) {
  const sp = rot(spline([[r0, 0], [(r0 + r1) / 2, bend], [r1, bend * .4]], { step: 1.8 }), a), e = Math.log(.5) / Math.log(fat);
  k.tube(sp, { l: (u) => w * Math.sin(Math.PI * clamp(u, .012, tip) ** e) ** .72 + .15, tint, a: alpha, along, gap, tone, line, turn: 0 });
  if (vein) k.stroke(rot(spline([[r0, 0], [(r0 + r1) / 2, bend], [r1 * .92, bend * .4]]), a), { w: vein, taper: [0, .5] }); }
const whorl = (k, n, r0, r1, w, tint, o = {}) => { const order = Array.from({ length: n }, (_, i) => i); for (const i of order) petal(k, i / n * TAU - Math.PI / 2 + (o.turn || 0), r0, typeof r1 === 'function' ? r1(i) : r1, w, typeof tint === 'function' ? tint(i) : tint, o); };
const boss = (k, r, tint, o = {}) => k.solid(ellipse(r, r, { n: 26 }), { tint, a: 1, rings: 4, gap: 2.3, line: 1.3, ...o });

export const FLOWERS = {
  fire(k) { const f = (a, r, w, c, b) => petal(k, a, 3, r, w, c, { fat: .34, bend: b, tone: .44, line: 1.3 });
    for (let i = 0; i < 9; i++) f(i / 9 * TAU - Math.PI / 2, i % 2 ? 21 : 26, 5.4, C.vermilion, 4.5); for (let i = 0; i < 9; i++) f((i + .5) / 9 * TAU - Math.PI / 2, 16, 3.7, AMBER, 3); for (let i = 0; i < 6; i++) f(i / 6 * TAU, 10, 2.6, C.live, 2); k.dot(0, 0, 3.4); },
  tools(k) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2, b = rot([[5, -2.5], [12, -6.4], [19, -4.6], [26, 0], [19, 4.8], [12, 6.4], [5, 2.5]], a); k.solid(b, { tint: STEEL, a: 1, gap: 2.6, dir: a, line: 1.4, tone: .5, rings: 3 }); for (const [p, q] of [[[26, 0], [15, .6]], [[15, .6], [12, -6.4]], [[15, .6], [12, 6.4]], [[15, .6], [6, 0]], [[20, .2], [19, -4.6]]]) k.stroke(rot([p, q], a), { w: .9 }); }
    whorl(k, 10, 2, 8.5, 1.8, C.madder, { fat: .6 }); k.dot(0, 0, 2.8); },
  herbs(k) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - Math.PI / 2, r = i % 2 ? 20 : 25; petal(k, a, 3, r, 5.6, i % 2 ? C.leaf : LEAF, { fat: .5, vein: 1.1, tone: .5 }); for (const u of [.4, .58, .74]) for (const s of [-1, 1]) k.stroke(rot([[r * u, 0], [r * u + 3, s * 3.3]], a), { w: .8, taper: [0, .5] }); }
    for (let i = 0; i < 5; i++) { const [x, y] = at(i / 5 * TAU, 4.6); k.solid(ellipse(2.8, 2.8, { x, y, n: 12 }), { tint: C.white, a: 0, rings: 3, gap: 2.2, line: 1 }); } k.dot(0, 0, 2.2, C.live); k.stroke(ellipse(2.2, 2.2), { w: .9, closed: true }); },
  word(k) { // an orchid with something to say
    for (const a of [-2.62, -.52]) petal(k, a, 4, 26, 6.4, C.rose, { fat: .55, vein: .9 }); petal(k, -Math.PI / 2, 4, 26, 6, C.rose, { fat: .55, vein: .9 }); for (const a of [.72, 2.42]) petal(k, a, 5, 22, 4.6, C.madder, { fat: .55 });
    k.solid(spline([[-14, -1], [-8, -9], [0, -6], [8, -9], [14, -1], [10, 9], [0, 13], [-10, 9]], { closed: true, step: 2 }), { tint: C.madder, a: 1, gap: 2.4, line: 1.4 }); k.flat(spline([[-9.5, -.6], [-4, -3.4], [0, -2], [4, -3.4], [9.5, -.6], [6, 5.4], [0, 7.4], [-6, 5.4]], { closed: true, step: 2 }));
    k.solid(ellipse(4.2, 3, { x: .4, y: 4.6, n: 18 }), { tint: C.rose, a: 1, rings: 3, gap: 2, line: .9 }); for (const x of [-3.4, 0, 3.4]) k.flat([[x - 1.4, -2.6], [x + 1.4, -2.6], [x + 1, .3], [x - 1, .3]], { col: WHITE }); },
  farming(k) { for (const [a, s] of [[-2.25, .84], [-.89, .84], [-Math.PI / 2, 1]]) { const L = 26 * s; k.stroke([[0, 13], at(a, L * .7)], { w: 1.8, col: INK });
      for (let i = 0; i < 6; i++) for (const d of [-1, 1]) { const p = rot([[L * (.1 + i * .155), d * 2.9 * s]], a)[0], c = rot(ellipse(3.9 * s, 2.3 * s, { n: 14 }), a + d * .45, ...p); k.stroke(rot([[L * (.18 + i * .155), d * 3.6], [L * (.42 + i * .155), d * (8 - i * .5)]], a), { w: 1, taper: [0, .8], col: WHITE }); k.solid(c, { tint: AMBER, a: 1, rings: 3, gap: 2, line: 1 }); } k.solid(rot(ellipse(4 * s, 2.2 * s, { n: 14 }), a, ...at(a, L * 1.02)), { tint: AMBER, a: 1, rings: 3, gap: 2, line: 1 }); }
    petal(k, .55, 0, 21, 4.4, LEAF, { fat: .45, bend: 4, vein: .9 }); petal(k, Math.PI - .55, 0, 21, 4.4, LEAF, { fat: .45, bend: -4, vein: .9 }); },
  glass(k) { whorl(k, 5, 2, 26, 9, C.ice, { fat: .66, tone: .42, a: .8, along: false, gap: 3 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; k.stroke(rot(spline([[11, -5], [17, -6.4], [22, -3.6]]), a), { w: 2.2, col: WHITE, taper: .4 }); k.stroke(rot(spline([[10, 3.4], [16, 4.4]]), a), { w: 1, taper: .4 }); }
    boss(k, 7.4, C.ice, { hatch: 'ring', tone: .46 }); k.flat(rot(ellipse(2.6, 1.5), -.7, -2.6, -3), { col: WHITE }); },
  counting(k) { whorl(k, 5, 3, 26, 8.4, (i) => [C.violet, C.prussian][i % 2], { fat: .6, along: false, gap: 2.8 }); const P = [[[0, 0]], [[-3, 0], [3, 0]], [[-3.2, -2.6], [3, 0], [-3.2, 2.6]], [[-3, -2.8], [3, -2.8], [-3, 2.8], [3, 2.8]], [[-3.8, -3], [3.8, -3], [0, 0], [-3.8, 3], [3.8, 3]]];
    P.forEach((p, i) => { const a = i / 5 * TAU - Math.PI / 2; for (const [x, y] of rot(p, a, ...at(a, 16.6))) { k.dot(x, y, 2.2); k.dot(x, y, 1.5, WHITE); } }); boss(k, 4.6, C.live); },
  stories(k) { const q = rnd(3); for (let j = 0; j < 4; j++) { const n = 7 - j, r = 25 - j * 5.6; for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * TAU; petal(k, a, r * .18, r, r * .42, j % 2 ? C.rose : C.madder, { fat: .72, tone: .53, along: false, gap: 2.5 }); } } k.stroke(Array.from({ length: 30 }, (_, i) => at(i * .42, .4 + i * .17)), { w: 1.3 }); },
  medicine(k) { for (const a of [.4, 1.97, 3.54, 5.11]) petal(k, a, 1, 27, 14, C.vermilion, { fat: .68, tone: .5, gap: 2.7 }); for (const a of [.4, 1.97, 3.54, 5.11]) petal(k, a, 2, 13, 4.6, INK, { fat: .6 });
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = i % 2 ? 13.5 : 11; k.stroke([at(a, 5), at(a, r)], { w: 2.6 }); k.stroke([at(a, 5), at(a, r)], { w: 1.1, col: WHITE }); k.dot(...at(a, r), 1.7); k.dot(...at(a, r), 1.1, C.live); }
    boss(k, 6.6, C.leaf); for (let i = 0; i < 8; i++) k.stroke([[0, 0], at(i / 8 * TAU, 5.6)], { w: 1.5 }); },
  breeding(k) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2 + TAU / 12; petal(k, a, 2, 25, 8, Math.cos(a) > 0 ? C.violet : C.white, { fat: .62, vein: 1 }); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; petal(k, a, 1, 13, 4, Math.cos(a) > .1 ? C.white : C.violet, { fat: .6 }); } boss(k, 4, C.live); },
  lenses(k) { whorl(k, 14, 9, 26, 3.6, (i) => i % 2 ? C.prussian : C.ice, { fat: .7 }); k.dot(0, 0, 13); k.solid(ellipse(12, 12, { n: 36 }), { tint: C.ice, a: .8, hatch: 'ring', gap: 2.8, line: 1.3, tone: .44 }); k.flat(rot(ellipse(4.4, 2.4), -.7, -4, -4.6), { col: WHITE }); k.stroke(ellipse(8.6, 8.6, { a0: .2, a1: 1.5 }), { w: 1.6, col: WHITE, taper: .4 }); },
  writing(k) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU - Math.PI / 2; petal(k, a, 3, 26, 5, i % 2 ? C.white : C.ice, { fat: .6, bend: 3, vein: 1.4, gap: 2 }); for (const u of [.5, .68, .8]) k.stroke(rot([[26 * u, 2.4], [26 * u + 3.4, 6.2]], a), { w: 1.1 }); } boss(k, 5, C.prussian); },
  maps(k) { whorl(k, 4, 2, 20, 6, LEAF, { fat: .45, turn: TAU / 8, vein: .9 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU - Math.PI / 2; for (const s of [-1, 1]) { const p = rot([[0, 0], [7, s * 5.4], [27, 0]], a); k.flat(p, { col: s < 0 ? AMBER : C.vermilion }); k.stroke(p, { w: 1.2, closed: true }); } } boss(k, 4, C.white); },
  gene(k) { // the big one: two strands of everything, in a flower that has waited a long time
    whorl(k, 16, 12, 50, 7, (i) => i % 2 ? C.violet : C.prussian, { fat: .7, vein: 1 }); whorl(k, 12, 10, 37, 6.2, (i) => i % 2 ? C.rose : C.madder, { fat: .68, vein: .9 }); whorl(k, 10, 6, 25, 5, C.ice, { fat: .66 }); k.dot(0, 0, 15.5); k.stroke(ellipse(15.5, 15.5), { w: 1.4, closed: true, col: WHITE });
    helix(k, 13, 5.4); } };
export function helix(k, H, w, turns = 1.25) { const s = (p) => Array.from({ length: 34 }, (_, i) => { const y = lerp(-H, H, i / 33); return [Math.sin(i / 33 * TAU * turns + p) * w, y]; }), a = s(.4), b = s(.4 + Math.PI);
  for (let i = 1; i < 33; i += 3) { k.stroke([a[i], b[i]], { w: 2 }); k.stroke([a[i], [(a[i][0] + b[i][0]) / 2, a[i][1]]], { w: 1.3, col: C.live }); k.stroke([[(a[i][0] + b[i][0]) / 2, a[i][1]], b[i]], { w: 1.3, col: C.viridian }); } for (const [p, c] of [[a, C.vermilion], [b, C.ice]]) { k.stroke(p, { w: 4.2 }); k.stroke(p, { w: 2.3, col: c }); } }

/** Not yet: a bud, shut tight, held in three green fingers. */
export function bud(k) { k.solid(spline([[0, -21], [6, -13], [9.5, -2], [7, 9], [0, 13], [-7, 9], [-9.5, -2], [-6, -13]], { closed: true, step: 2 }), { tint: C.white, a: 0, dir: 0, bulge: 2, gap: 2.6, line: 1.5 }); k.stroke(spline([[-1, -20], [-3.4, -8], [1, 6]]), { w: 1.3, taper: .3 }); k.stroke(spline([[2, -17], [4.6, -7], [3, 4]]), { w: 1.1, taper: .3 });
  for (const a of [-2.35, -.79, -1.57]) petal(k, a, -2, 17, 3.6, C.white, { fat: .35, a: 0 }); k.solid(ellipse(5.4, 3.6, { y: 12, n: 18 }), { tint: C.white, a: 0, rings: 3, gap: 2.2, line: 1.2 }); }

export function stem(k, p, w0, w1, tint, seed = 1) { k.tube(p, { l: (u) => lerp(w0, w1, u), tint, a: 1, gap: 2.7, line: 1.1, bulge: 1 }); }
export function leafPair(k, p, u, size, tint, a = 1) { const i = Math.floor(u * (p.length - 2)), A = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]); for (const s of [-1, 1]) { const S = k.scale; const q = rot(spline([[0, 0], [size * .5, -s * size * .12], [size, 0]], { step: 2 }), A + s * .85, ...p[i]); k.tube(q, { l: (v) => size * .23 * Math.sin(Math.PI * clamp(v, .02, .98) ** .75) + .1, tint, a, along: true, gap: 2.3, line: 1.1 }); k.stroke(q, { w: .9, taper: [0, .4] }); } }
export function roots(k, w) { const q = rnd(21), go = (x, y, a, l, W, d) => { if (d > 4 || W < .5) return; const p = [[x, y]]; for (let i = 0; i < 4; i++) { a += (q() - .5) * .5; x += Math.cos(a) * l / 4; y += Math.sin(a) * l / 4; p.push([x, y]); } const s = spline(p, { step: 3 }); k.stroke(s, { w: (u) => W * (1 - .35 * u) + 1.4 }); k.stroke(s, { w: (u) => W * (1 - .35 * u), col: AMBER, a: 1 }); go(x, y, a + .5 + q() * .3, l * .72, W * .6, d + 1); go(x, y, a - .45 - q() * .3, l * .75, W * .62, d + 1); };
  for (const a of [.25, .75, 1.3, 1.85, 2.4, 2.9]) go(0, 0, a, w * (.5 + .7 * Math.abs(Math.cos(a))), 4.4, 0); }

const DARK = [26, 30, 42], notch = (k, r, n, w = 1.5) => { for (let i = 0; i < n; i++) k.dot(...at(i / n * TAU, r), w * .62, WHITE); };
/** Locked: a dark seed, cut in white line, inside a dotted ring. */
export function seed(k, kind) { notch(k, 19.5, 20);
  const p = [[[0, -12], [7, -6], [8.6, 3], [5, 10], [0, 12.5], [-5, 10], [-8.6, 3], [-7, -6]], [[-1, -11], [8, -9], [11, 0], [6, 8], [-3, 11], [-10, 6], [-11, -3], [-7, -9]], [[0, -13], [4, -5], [10, 2], [8, 10], [0, 12], [-8, 10], [-10, 2], [-4, -5]]][kind], o = spline(p, { closed: true, step: 2 });
  k.blob(o, { tint: DARK, a: 1, mode: 4, dir: [0, .6, 1.57][kind], gap: 2.9, bulge: 2, tone: .42, flat: 1.4 }); k.stroke(o, { w: 1.3, closed: true, col: WHITE }); k.stroke(spline([[0, -10], [1.6, 0], [0, 10]]), { w: 1, col: WHITE, taper: .3 }); }
/** The last one waits as a great dark pod. It has begun to split, and something is wound up inside. */
export function pod(k) { notch(k, 50, 56, 1.7);
  const half = (s) => spline([[s * 4, -44], [s * 17, -34], [s * 29, -10], [s * 27, 16], [s * 15, 35], [s * 1, 43], [s * 7, 24], [s * 11.5, 2], [s * 9.5, -20]], { closed: true, step: 2.5 });
  for (const [x, r] of [[-1, 1], [1, 1]]) for (const [a, l] of [[1.12, 40], [.72, 33]]) petal(k, x > 0 ? a : Math.PI - a, 16, 14 + l, 5.4, DARK, { fat: .5, tone: .5, a: 1 });
  k.flat(ellipse(12, 40, { n: 40 }), { col: INK }); helix(k, 33, 7.4, 1.8);
  for (const s of [-1, 1]) { const h = half(s); k.blob(h, { core: ([x, y]) => [s * 18, clamp(y, -24, 22)], tint: DARK, a: 1, mode: 4, dir: 1.57, gap: 3.1, bulge: 4, tone: .44, flat: 1.3 }); k.stroke(h, { w: 1.6, closed: true, col: WHITE }); for (const f of [.45, .75]) k.stroke(spline([[s * 6, -40], [s * (10 + 18 * f), -14], [s * (10 + 16 * f), 14], [s * 4, 38]]), { w: 1, col: WHITE, taper: .3 }); }
  k.stroke(spline([[0, 42], [1, 49], [0, 58]]), { w: 5 }); k.stroke(spline([[0, 42], [1, 49], [0, 58]]), { w: 2.6, col: WHITE }); }
