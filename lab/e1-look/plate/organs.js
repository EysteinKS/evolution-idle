// The parts of a cell, each drawn once in its own small space around 0,0 (light from the upper left).
// The same drawing is used in the cell, on its card and in the tab bar.
import { TAU, rnd, lerp, clamp, smooth, hex, rot, spline, ellipse } from './ink.js';
import { INK, WHITE } from './gl.js';

export const C = { vermilion: hex('#f2452a'), rose: hex('#f58aa6'), madder: hex('#c9244f'), viridian: hex('#0c9c78'), leaf: hex('#7fc241'), mint: hex('#c4ebcf'),
  prussian: hex('#1f4fb5'), violet: hex('#7a55c7'), ice: hex('#9fdcee'), blush: hex('#ffd3c2'), live: hex('#ffcc0d'), coral: hex('#f59a83'), white: WHITE, ink: INK };

export function capsule(L, W, { seed = 0, rough = 0, bend = 0, step = 3 } = {}) {
  const a = (L - W) / 2, r = W / 2, n = Math.ceil((4 * a + TAU * r) / step), out = [], R = rnd(seed + 3), ph = [R() * 6, R() * 6];
  for (let i = 0; i < n; i++) { let d = i / n * (4 * a + TAU * r), x, y;
    if (d < 2 * a) { x = -a + d; y = -r; } else if ((d -= 2 * a) < Math.PI * r) { const t = d / r - Math.PI / 2; x = a + Math.cos(t) * r; y = Math.sin(t) * r; }
    else if ((d -= Math.PI * r) < 2 * a) { x = a - d; y = r; } else { d -= 2 * a; const t = d / r + Math.PI / 2; x = -a + Math.cos(t) * r; y = Math.sin(t) * r; }
    const m = 1 + rough * (Math.sin(i / n * TAU * 2 + ph[0]) + .6 * Math.sin(i / n * TAU * 3 + ph[1])); x *= m; y *= m; out.push([x, y + bend * x * x - bend * L * L / 12]); }
  return out;
}
const spineOf = (L, W, bend) => { const a = (L - W) / 2; return ([x]) => { const X = clamp(x, -a, a); return [X, bend * X * X - bend * L * L / 12]; }; };

/** One fold of an inner membrane: a rounded finger from base to tip, open at the base. */
function finger(k, base, tip, w, tint, tone = .55) {
  const sp = spline([base, [lerp(base[0], tip[0], .5) + (tip[1] > base[1] ? 1 : -1) * w * .25, lerp(base[1], tip[1], .5)], tip], { step: 2 });
  const { a, b } = k.tube(sp, { l: (u) => w * (.86 + .3 * u) * Math.sqrt(1 - clamp((u - .72) / .285) ** 2), tint, a: .95, gap: 2.4, tone, line: 0, cross: 4, bulge: 1 });
  k.stroke([...a, ...b.slice().reverse()], { w: 1, from: .1, to: .9 });
}

export function mito(k, { L = 96, W = 48, seed = 1, turn = 0, folds = 7 } = {}) {
  const bend = .0011, S = spineOf(L, W, bend), R = rnd(seed * 77), out = capsule(L, W, { seed, rough: .012, bend });
  k.solid(out, { core: S, tint: C.vermilion, a: .98, dir: .12, gap: 3, bulge: 1.6, flat: 1.6, tone: .56, line: 1.7, turn });
  const l = L - 17, w = W - 18, win = capsule(l, w, { bend }).map(([x, y]) => [x + .5, y - 2.2]);
  k.blob(win, { core: spineOf(l, w, bend), tint: C.blush, a: 1, dir: 1.2, gap: 3.4, tone: .36, flat: 3, bulge: 2 });
  k.outline(win, { w: 1, heavy: .4, turn });
  for (let i = 0; i < 9; i++) k.dot((R() - .5) * (l - w * .8), (R() - .5) * w * .5 - 2, .9 + R() * .8, INK, .8);
  for (let i = 0; i < folds; i++) { const u = (i + .5) / folds, x = lerp(-l / 2 + 5, l / 2 - 5, u), up = i % 2 ? 1 : -1, sag = bend * x * x - bend * L * L / 12 - 2.2;
    const hh = w / 2 * Math.sqrt(1 - clamp((Math.abs(x) - (l - w) / 2) / (w / 2), 0, .93) ** 2), lean = (R() - .5) * 5;
    finger(k, [x, sag + up * (hh + 1.5)], [x + lean, sag - up * hh * (.42 + R() * .16)], Math.min(3.9, l / folds * .36), C.vermilion, .62); }
}

export function chloro(k, { L = 112, W = 62, turn = 0, stacks = 4 } = {}) {
  const lens = (l, w) => ellipse(l / 2, w / 2, { p: 1.14, n: 64 }), S = ([x]) => [clamp(x, -L * .3, L * .3), 0];
  k.solid(lens(L, W), { core: S, tint: C.viridian, a: 1, dir: .1, gap: 3, bulge: 1.6, flat: 1.5, tone: .56, line: 1.7, turn });
  const win = lens(L - 14, W - 15).map(([x, y]) => [x, y - 1.6]);
  k.blob(win, { core: S, tint: C.mint, a: 1, dir: 1.3, gap: 3.6, tone: .34, flat: 3 }); k.outline(win, { w: 1, heavy: .4, turn });
  const xs = Array.from({ length: stacks }, (_, i) => lerp(-L * .3, L * .3, (i + .5) / stacks) * 1.12), ns = xs.map((x) => Math.round(lerp(3, 6, 1 - (Math.abs(x) / (L * .36)) ** 1.6)));
  const dw = L / stacks * .3, h = 5, top = xs.map((x, i) => ns[i] * h / 2);
  // the thin sheets that join the stacks
  for (let i = 0; i < stacks - 1; i++) for (const y of [-6.5, 1.5, 8]) if (Math.abs(y) < Math.min(top[i], top[i + 1]) - .5) {
    const p = spline([[xs[i] + dw * .7, y], [(xs[i] + xs[i + 1]) / 2, y + (i % 2 ? 1.6 : -1.6)], [xs[i + 1] - dw * .7, y]], { step: 3 }); k.stroke(p, { w: 3.4 }); k.stroke(p, { w: 1.7, col: C.leaf }); }
  xs.forEach((x, i) => { for (let j = 0; j < ns[i]; j++) disc(k, x + (j % 2 ? .7 : -.5), top[i] - j * h - 2.5, dw, h, j === ns[i] - 1); });
}
function disc(k, x, y, w, h, last) {
  const e = 2.4, side = [...ellipse(w, e, { a0: 0, a1: Math.PI, n: 12, x, y: y + h * .42 }), ...ellipse(w, e, { a0: Math.PI, a1: TAU, n: 12, x, y: y - h * .42 })];
  k.blob(side, { core: ([X]) => [lerp(x, X, .8), y], tint: C.viridian, a: 1, dir: 0, gap: 2.2, tone: .5, flat: 1, rings: 3, bulge: 0 }); k.stroke(side, { w: .9, closed: true });
  if (last) { const t = ellipse(w, e, { n: 18, x, y: y - h * .42 }); k.flat(t, { col: C.leaf }); k.stroke(t, { w: .9, closed: true }); }
}

/** Envelope with pores and a cut-open front; the nucleolus is a bone of its own so that it can look around. */
export function nucleus(k, { R = 47 } = {}) {
  k.solid(ellipse(R, R, { n: 72 }), { tint: C.violet, a: 1, hatch: 'ray', rays: 70, flat: 1.8, tone: .56, line: 1.9 });
  k.solid(ellipse(R - 8.5, R - 8.5, { n: 64 }), { tint: C.prussian, a: 1, hatch: 'ray', rays: 84, flat: 2.6, tone: .52, line: 1.1, heavy: .4 });
  for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + .1, x = Math.cos(a) * (R - 4.1), y = Math.sin(a) * (R - 4.1); k.dot(x, y, 3.1, INK); k.dot(x, y, 1.9, WHITE); }
  // chromatin: loose curls near the edge, which also makes a very decent iris
  const q = rnd(9); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + q() * .12, r0 = R * (.50 + .07 * q()), l = R * (.17 + .08 * q()), c = (q() - .5) * .5, z = q() * 6, p = [];
    for (let j = 0; j < 9; j++) { const u = j / 8, t = a + c * u * .4 + Math.sin(u * 7 + z) * .045; p.push([Math.cos(t) * (r0 + l * u), Math.sin(t) * (r0 + l * u)]); }
    const s = spline(p, { step: 1.4 }); k.stroke(s, { w: 3.7, taper: .15 }); k.stroke(s, { w: 1.9, col: i % 3 ? C.ice : C.rose, taper: .2 }); }
}
export function nucleolus(k, { r = 17 } = {}) {
  k.dot(0, 0, r + 2.2, WHITE); k.solid(ellipse(r, r, { n: 40 }), { tint: [44, 34, 74], a: 1, hatch: 'ring', gap: 2.6, flat: 1.1, tone: .8, line: 1.6 });
  k.flat(rot(ellipse(r * .27, r * .17), -.7, -r * .38, -r * .42), { col: WHITE }); k.dot(r * .36, r * .4, r * .08, WHITE, .8);
}

/** Beads on a strand. It also happens to look like an eyebrow. */
export function ribosomes(k, { R = 62, a0 = -2.62, a1 = -.62, n = 11 } = {}) {
  const c = [0, R], arc = (r, A = a0, B = a1) => ellipse(r, r, { a0: A, a1: B, x: c[0], y: c[1], n: 44 });
  k.tube(arc(R - 1), { l: (u) => 4.4 * Math.sin(Math.PI * clamp(u, .02, .98)) ** .5 + .4, tint: C.rose, a: 1, gap: 2.6, tone: .5, line: 1.2 });
  for (let i = 0; i < n; i++) { const a = lerp(a0 + .09, a1 - .09, i / (n - 1)), s = .72 + .42 * Math.sin(Math.PI * i / (n - 1)), p = (r) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
    const [x, y] = p(R + 4), [X, Y] = p(R + 4 + 6.2 * s); k.solid(ellipse(3.6 * s, 3.6 * s, { x: X, y: Y, n: 14 }), { tint: C.madder, a: .9, gap: 2.4, line: 1, rings: 3 }); k.solid(ellipse(5 * s, 4.4 * s, { x, y, n: 18 }), { tint: C.rose, a: .55, gap: 2.6, line: 1.1, rings: 3 }); }
}

export function canals(k, { R = 19, n = 8, len = 21 } = {}) {
  for (let i = 0; i < n; i++) { const a = i / n * TAU - .35, p = rot(spline([[R - 3, 0], [R + len * .5, 0], [R + len, 0]]), a); k.tube(p, { l: (u) => 4.6 * Math.sin(Math.PI * clamp(u, .02, .985) ** .55) ** .8, tint: C.ice, a: 1, along: true, gap: 2.3, tone: .5, line: 1.1 }); }
}
export function vacuole(k, { R = 21 } = {}) {
  k.solid(ellipse(R, R, { n: 48 }), { tint: C.ice, a: .95, hatch: 'ring', gap: 3, flat: 1.5, tone: .47, line: 1.7 });
  k.flat(rot(spline([[-3, -8], [3, -8], [2.4, 6], [-2.4, 6]], { closed: true }), .72, -R * .42, -R * .4), { col: WHITE });
  k.stroke(ellipse(R * .7, R * .7, { a0: .2, a1: 1.5 }), { w: 1.6, col: WHITE, taper: .4 }); k.dot(R * .22, R * .12, 1.6); k.dot(R * .02, R * .38, 1.1); k.dot(R * .4, -R * .2, .9);
}

/** Lies along +x so that the wave in the shader can run down it. */
export function flagellum(k, { len = 200, curl = 0, w = 6.5 } = {}) {
  const sp = Array.from({ length: 70 }, (_, i) => { const u = i / 69; return [u * len, curl * u * u * len]; }), q = rnd(5);
  for (let i = 5; i < 66; i++) for (const s of [-1, 1]) { const [x, y] = sp[i], u = i / 69, h = (13 - 7 * u) * (.8 + .4 * q()); k.stroke(spline([[x, y], [x + h * .35, y + s * h * .62], [x + h * .95, y + s * h * .98]], { step: 3 }), { w: 1, taper: [0, .8] }); }
  k.tube(sp, { l: (u) => w * (1 - u) ** .7 + 1, tint: C.rose, a: 1, gap: 3, tone: .54, line: 1.4 });
  k.solid(capsule(17, 19, {}).map(([x, y]) => [x + 1, y]), { tint: C.madder, a: 1, gap: 2.6, line: 1.5, dir: 0 });
}

export function lysosome(k, { R = 27 } = {}) {
  const o = spline(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, r = R * (1 + .03 * Math.sin(a * 3 + 1)); return [Math.cos(a) * r, Math.sin(a) * r]; }), { closed: true });
  k.solid(o, { tint: C.leaf, a: 1, hatch: 'ring', gap: 3, flat: 1.7, tone: .54, line: 1.7 });
  const win = o.map(([x, y]) => [x * .74, y * .74]); k.blob(win, { tint: [226, 238, 150], a: 1, mode: 3, gap: 3, tone: .58, flat: 2 }); k.outline(win, { w: 1, heavy: .4 });
  // somebody's leftovers
  k.solid(rot(capsule(19, 10), .5, -5, -4), { tint: C.vermilion, a: .9, gap: 2.4, line: 1.1 }); for (const x of [-9, -5, -1]) k.stroke(rot([[x + 5, -3.4], [x + 6.6, 2.4]], .5, -5, -4), { w: 1 });
  k.solid(ellipse(4.6, 4.2, { x: 8, y: 4 }), { tint: C.madder, a: .9, gap: 2.2, line: 1 }); k.flat(ellipse(3, 3, { x: 11.4, y: 1.2 }), { col: [226, 238, 150] });
  k.solid(ellipse(3, 2.6, { x: -2, y: 11 }), { tint: C.viridian, a: 1, gap: 2, line: .9 }); k.dot(6, -9, 1.6); k.dot(10, -5, 1.1); k.dot(-10, 7, 1.3); k.dot(3, 13.5, .9);
}

export function golgi(k, { W = 58 } = {}) {
  const tint = [C.violet, C.violet, C.madder, C.rose, C.rose];
  for (let i = 0; i < 5; i++) { const w = W * (.5 - Math.abs(i - 1.6) * .035), y = i * 7.6 - 17, d = 9 - i * 1.1, sp = spline([[-w, y + d], [-w * .5, y + 1.6], [0, y - 1], [w * .5, y + 1.6], [w, y + d]], { step: 2 });
    k.tube(sp, { l: (u) => { const e = Math.min(u, 1 - u) * 2 * w; return (2 + 2 * smooth(12, 2, e)) * Math.sqrt(1 - clamp((3.6 - e) / 3.7) ** 2) + .1; }, tint: tint[i], a: .98, gap: 2.5, tone: .56, line: 1.25 }); }
  for (const [x, y, r, c] of [[-33, 2, 4.2, C.violet], [34, -1, 3.6, C.violet], [30, 20, 4.4, C.rose], [-27, 22, 3.4, C.rose], [8, 24, 4.2, C.rose], [-6, -25, 3.2, C.violet], [18, 28, 2.6, C.madder]]) k.solid(ellipse(r, r, { x, y, n: 16 }), { tint: c, a: .95, gap: 2.4, line: 1.1, rings: 3 });
}

export function centriole(k) {
  const barrel = (x, y, a, L, r) => { const e = r * .42, sq = (p) => rot(p, a, x, y), body = sq([...ellipse(e, r, { a0: Math.PI / 2, a1: Math.PI * 1.5, x: -L / 2, n: 14 }), ...ellipse(e, r, { a0: -Math.PI / 2, a1: Math.PI / 2, x: L / 2, n: 14 })]);
    k.solid(body, { core: ([X, Y]) => { const [u] = rot([[X - x, Y - y]], -a)[0]; return rot([[clamp(u, -L / 2, L / 2), 0]], a, x, y)[0]; }, tint: C.violet, a: 1, dir: a + Math.PI / 2, gap: 3, tone: .55, flat: 1, bulge: 0, line: 1.5, turn: 0 });
    for (const v of [-.72, -.3, .16, .6]) k.stroke(sq([[-L / 2 - e * Math.sqrt(1 - v * v) + 1, v * r], [L / 2 - 1, v * r]]), { w: 1.5 });
    const f = sq(ellipse(e, r, { x: L / 2, n: 30 })); k.blob(f, { tint: C.ice, a: 1, tone: .3, flat: 4, gap: 3 }); k.stroke(f, { w: 1.3, closed: true });
    for (let i = 0; i < 9; i++) { const t = i / 9 * TAU + .2; for (let j = 0; j < 3; j++) { const R = r * (.86 - j * .15), T = t + j * .24; k.dot(...sq([[L / 2 + Math.cos(T) * R * .42, Math.sin(T) * R]])[0], 1.05); } } };
  barrel(-9, 8, -.5, 26, 11.5); barrel(13, -9, 1.12, 22, 10.5);
}

/** The thing that travels: a grain of energy, drawn as a very small sun. */
export function mote(k, { r = 6.5 } = {}) {
  k.dot(0, 0, r * 2.05, INK, .95);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, l = i % 2 ? 1.62 : 1.95; k.flat(rot([[r * .9, -1.7], [r * l, 0], [r * .9, 1.7]], a), { col: C.live }); }
  k.dot(0, 0, r * 1.12, C.live); k.stroke(ellipse(r * .78, r * .78), { w: .9, closed: true }); k.stroke(ellipse(r * .45, r * .45, { a0: .1, a1: 1.7 }), { w: .8, taper: .4 }); 
}
