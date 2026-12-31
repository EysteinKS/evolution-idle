// The parts of a cell, each drawn from its real shape. Local units are pixels at scale 1, centred on 0,0.
// "ph" is the order in which the light runs through a part when it is set off.
import { BONE, SEA, LEAF, EMBER, RED, COOL, MAT, TAU, ellipse, close, curve, move, resample, lerp } from './gl.js';

const bean = (rx, ry, bend, n = 56) => ellipse(1, 1, n).map(([x, y]) => { const sx = Math.sign(x) * Math.abs(x) ** .82, sy = Math.sign(y) * Math.abs(y) ** .9; return [sx * rx, sy * ry + bend * (sx * sx - .4)]; });

/** Two membranes, the inner one folded deep into the middle. The light runs along the fold. */
export function mitochondrion(s) {
  const bend = 7, out = bean(45, 22, bend); s.fan(out, MAT.mito); s.line(close(out), .8, EMBER, { w: .9 });
  const y0 = (x) => bend * ((x / 45) ** 2 - .4), h = (x) => 17 * Math.sqrt(Math.max(0, 1 - (Math.abs(x) / 42) ** 2.6)), path = [];
  const fold = (x, dir) => { const d = -dir, edge = y0(x) + dir * h(x), deep = y0(x) - dir * h(x) * .5, w = 2.7; path.push([x - d * 6.5, y0(x - d * 6.5) + dir * h(x - d * 6.5)], [x - d * w, edge - dir * 2.5], [x - d * w, lerp(edge, deep, .55)], [x - d * w * .8, deep + dir * 1.5], [x, deep], [x + d * w * .8, deep + dir * 1.5], [x + d * w, lerp(edge, deep, .55)], [x + d * w, edge - dir * 2.5]); };
  const side = (dir) => { const xs = dir < 0 ? [-29, -11.5, 6, 23.5] : [32, 14.7, -2.7, -20.2]; for (const x of xs) fold(x, dir); };
  side(-1); path.push([39, y0(39) - 4], [41, y0(41) + 1], [38, y0(38) + 7]); side(1); path.push([-38, y0(38) + 6], [-41, y0(41)], [-38, y0(38) - 6]);
  const c = curve(path, 5, true); s.line(close(c), 1.05, EMBER, { w: 1.15 });
  s.beads(c, 13, .95, BONE, { w: .5, lum: .9 });
  for (const x of [-25, -2, 21]) s.bead(x, y0(x) + 1, .1, EMBER, { ph: .5, w: 1.3, lum: 2.6 });
}

/** A lens packed with stacks of coins. The stacks light one after the other, bottom coin first. */
export function chloroplast(s) {
  const out = ellipse(1, 1, 60).map(([x, y]) => [Math.sign(x) * Math.abs(x) ** .92 * 53, y * 27 - 3 * x * x]); s.fan(out, MAT.chloro); s.line(close(out), .8, LEAF, { w: .8 }); s.line(close(out.map(([x, y]) => [x * .93, y * .87])), .4, LEAF, { w: .5 });
  const stacks = [[-36, 6, 4], [-20, 13, 6], [-3, 4, 4], [-3, 21, 3], [14, 14, 6], [31, 7, 5]].map(([x, y, n]) => [x, y - 3, n]);
  const lam = [[0, 1, 2, 0], [1, 2, 1, 0], [2, 4, 3, 1], [4, 5, 1, 2], [1, 3, 0, 1], [3, 4, 1, 0]]; for (const [a, b, i, j] of lam) { const A = stacks[a], B = stacks[b]; s.line(curve([[A[0] + 6, A[1] - i * 4.3], [(A[0] + B[0]) / 2, (A[1] + B[1] - (i + j) * 4.3) / 2 + 1.5], [B[0] - 6, B[1] - j * 4.3]], 6), .45, LEAF, { w: .7, ph: [a / 6, b / 6] }); }
  stacks.forEach(([x, y, n], k) => { for (let i = 0; i < n; i++) { const p = k / 6 + i / n / 7, Y = y - i * 4.3, hw = 7.2; s.line(curve([[x - hw, Y - .7], [x - hw * .5, Y + .5], [x, Y + .8], [x + hw * .5, Y + .5], [x + hw, Y - .7]], 3), 1.35, LEAF, { ph: [p, p], w: 1.25 }); if (i === n - 1) s.line(close(ellipse(7.2, 2, 20, x, Y - 1.4)), .5, BONE, { ph: [p, p], w: 1 }); }
    s.bead(x, y - n * 2, .1, LEAF, { ph: k / 6, w: 1.2, lum: 2.2 }); });
  s.bead(-46, 0, 1.4, BONE, { w: .5, lum: .6 }); s.bead(45, 1, 1.1, BONE, { w: .5, lum: .6 });
}

/** The nucleus comes in three parts, so that it can look around: envelope with pores, threads, nucleolus. */
export function nucleus(s, P) {
  const r = 47; s.on(P.shell); s.fan(ellipse(r, r, 72), MAT.wine);
  const pores = 20; for (let i = 0; i < pores; i++) { const a = i / pores * TAU, g = TAU / pores; for (const q of [r - 1, r - 5.5]) s.line(ellipse(q, q, 7, 0, 0, a + g * .17, a + g * .83), .75, q > r - 3 ? BONE : SEA, { ph: [i / pores, i / pores], w: 1 });
    const c = Math.cos(a), d = Math.sin(a); s.line([[c * (r + .2), d * (r + .2)], [c * (r - 6.4), d * (r - 6.4)]], .5, BONE, { ph: [i / pores, i / pores], w: .5 }); s.bead(c * (r - 3.2), d * (r - 3.2), 1.5, BONE, { ph: i / pores, w: .9, lum: .9 }); }
  s.on(P.iris); const n = 30; for (let i = 0; i < n; i++) { const a = i / n * TAU + (s.rnd() - .5) * .08, r0 = 17 + s.rnd() * 2, r1 = 29 + s.rnd() * 8, w = 1.6 + s.rnd() * 1.6, f = s.rnd() * 6; const pts = Array.from({ length: 12 }, (_, k) => { const q = lerp(r0, r1, k / 11), b = a + Math.sin(k * 1.25 + f) * w / q; return [Math.cos(b) * q, Math.sin(b) * q]; }); s.line(curve(pts, 3), .8, i % 5 ? SEA : BONE, { w: 1.5, ph: [0, .5], taper: .4 }); s.bead(...pts[11], 1.05, SEA, { ph: .5, w: .8, lum: .5 }); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; s.bead(Math.cos(a) * 24, Math.sin(a) * 24, .1, SEA, { ph: .2, w: 1.1, lum: 2.6 }); }
  s.layer(s.z + 1).on(P.pupil); const o = ellipse(16.5, 16.5, 48); s.fan(o, MAT.pupil); s.line(close(o), .7, SEA, { w: 1.2 }); s.line(ellipse(10.5, 10.5, 12, 0, 0, 3.5, 4.5), 1.1, BONE, { w: 1.6 }); s.bead(6, 6, 1.1, SEA, { w: .8, lum: .3 }); s.bead(2, 8.5, .7, SEA, { w: .7, lum: .2 }); s.bead(-6.5, -6, 2.6, BONE, { w: 1.5, lum: .6 });
}

/** Six two-piece ribosomes reading one thread, each with a longer chain than the last. */
export function ribosomes(s) {
  const mrna = curve([[-60, 10], [-42, 2], [-16, 7], [10, 1], [34, 5], [58, -8]], 12);
  const at = resample(mrna, 17.5); at.slice(0, 6).forEach(([x, y], i) => { const [, y2] = at[i + 1], a = Math.atan2(y2 - y, 17.5), p = i / 6, up = [Math.sin(a), -Math.cos(a)], n = [0, 1].map((k) => (k ? y : x) + up[k] * 7.2);
    s.fan(move(ellipse(5.8, 3.4, 20), x - up[0] * 4.4, y - up[1] * 4.4, a), MAT.rose, { ph: p, c: [x - up[0] * 4.4, y - up[1] * 4.4] }); s.fan(move(ellipse(8, 7, 26), n[0], n[1], a), MAT.rose, { ph: p, c: n }); s.bead(n[0] - 1.5, n[1] - 1.5, 2.1, BONE, { ph: p, w: 1.1, lum: 1.2 }); s.bead(x - up[0] * 4.4, y - up[1] * 4.4, 1.1, BONE, { ph: p, w: .9, lum: .3 });
    const m = 2 + i * 2, ch = Array.from({ length: m }, (_, k) => [n[0] + up[0] * (9 + k * 2.7) + Math.sin(k * 1.4 + i) * 3, n[1] + up[1] * (9 + k * 2.7) + Math.cos(k * 1.1)]); s.line(curve([n, ...ch], 4), .55, SEA, { ph: [p, p + .12], w: 1 }); ch.forEach((q, k) => k % 2 || s.bead(q[0], q[1], 1.3, SEA, { ph: p + k / m * .12, w: .9, lum: .5 })); });
  s.line(mrna, .8, BONE, { w: 1.5 }); s.beads(mrna, 5.8, .8, BONE, { w: .8, lum: 0 });
}

/** One big clear bubble, and what it is keeping for later. */
export function vacuole(s, P) {
  const o = ellipse(1, 1, 64).map(([x, y], i) => { const k = 1 + .035 * Math.sin(i / 64 * TAU * 2 + 1) + .02 * Math.sin(i / 64 * TAU * 3); return [x * 43 * k, y * 40 * k]; }); s.on(P.shell); s.fan(o, MAT.glass); s.line(close(o), .85, COOL, { w: 1.1 }); s.line(move(ellipse(35, 33, 14, 0, 0, 3.5, 4.5), 0, 0), 1.2, BONE, { w: .75, taper: .7 }); s.line(ellipse(35, 33, 8, 0, 0, .5, .95), .7, COOL, { w: .8 });
  s.on(P.inside); [[-12, 12, 8], [9, 17, 6], [14, -4, 7.5], [-6, -12, 5], [-20, -3, 4], [1, 2, 3.4], [24, 10, 3.2]].forEach(([x, y, r], i) => { s.fan(ellipse(r, r, 24, x, y), MAT.glass, { c: [x, y], ph: i / 7 }); s.line(close(ellipse(r, r, 24, x, y)), .5, i % 3 ? COOL : LEAF, { ph: [i / 7, i / 7], w: 1 }); s.bead(x - r * .3, y - r * .3, Math.max(.9, r * .2), i % 3 ? BONE : LEAF, { ph: i / 7, w: .9, lum: 1.3 }); });
}

/** Flattened sacs, one on top of the other, parcels leaving at the ends. */
export function golgi(s) {
  for (let i = 0; i < 5; i++) { const w = 27 - Math.abs(i - 1.6) * 3.4, y = i * 7 - 15, b = 9 - i * 1.2, p = i / 6, pts = curve([[-w, y - b * .9], [-w * .6, y + b * .15], [0, y + b * .5], [w * .6, y + b * .15], [w, y - b * .9]], 7); s.tube(pts, (u) => 1.7 + 1.7 * Math.abs(2 * u - 1) ** 5, MAT.rose, { ph: [p, p], capA: true, capB: true }); s.line(pts, .6, BONE, { ph: [p, p + .1], w: .9 }); s.bead(0, y + b * .5, .1, EMBER, { ph: p, w: 1, lum: 1.6 }); }
  [[-33, 6, 3.6], [33, 1, 4.2], [28, 15, 2.8], [-26, 17, 3], [8, 25, 3.4]].forEach(([x, y, r], i) => { s.fan(ellipse(r, r, 18, x, y), MAT.rose, { c: [x, y], ph: .8 }); s.bead(x, y, 1.3, EMBER, { ph: .8 + i * .04, w: .9, lum: .9 }); });
}

/** A small stomach with someone's leftovers in it. */
export function lysosome(s) {
  const o = ellipse(24, 23, 48); s.fan(o, MAT.body); s.line(close(o), .8, RED, { w: 1 }); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; s.line([[Math.cos(a) * 23, Math.sin(a) * 22], [Math.cos(a) * 18.5, Math.sin(a) * 17.8]], .6, RED, { ph: [i / 18, i / 18], w: .9 }); }
  for (const [x, y, a, r] of [[-9, -5, .4, 5], [8, -8, 2.5, 4], [9, 7, 3.6, 4.6], [-5, 9, -1, 3.8]]) { s.line(ellipse(r, r, 16, x, y, a + .55, a + TAU - .55), .9, RED, { ph: [.3, .6], w: 1.2 }); s.bead(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2, 1.1, BONE, { ph: .6, w: 1, lum: 1.5 }); }
  s.bead(0, 0, 1.5, BONE, { ph: .8, w: .7, lum: 1.8 });
}

/** Two barrels of nine triplets, one seen from the end and one from the side. */
export function centriole(s) {
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, p = i / 9; for (let k = 0; k < 3; k++) { const q = 9.5 + k * 2.9, b = a + k * .27; s.bead(-10 + Math.cos(b) * q, 3 + Math.sin(b) * q, 1.35, k ? SEA : BONE, { ph: p, w: .95, lum: .7 }); } s.line([[-10 + Math.cos(a) * 8, 3 + Math.sin(a) * 8], [-10 + Math.cos(a) * 2.5, 3 + Math.sin(a) * 2.5]], .45, SEA, { ph: [p, p], w: .7 }); }
  const box = (x, y) => [18 + x * 8.5 + y * 4, -7 + y * 15 - x * 1.5]; s.loft([box(-1, -1), box(-1, 0), box(-1, 1)], [box(1, -1), box(1, 0), box(1, 1)], MAT.wine); for (let i = 0; i < 5; i++) { const x = -1 + i / 2; for (const d of [-.09, .09]) s.line([box(x + d, -1), box(x + d, 1)], .6, d < 0 ? BONE : SEA, { ph: [i / 9, i / 9 + .4], w: 1 }); } s.line(close(move(ellipse(8.5, 3, 20), 14, -22, -.17)), .6, SEA, { w: 1 });
}

/** An eye built like a nucleus: the same ring of pores, the same dark middle. The animal is made of cells, after all. */
export function eye(s, P) {
  const r = 47; s.on(P.shell); s.fan(ellipse(r, r, 72), MAT.wine); s.line(close(ellipse(r - 2, r - 2, 64)), 1.1, BONE, { w: .9 }); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; s.bead(Math.cos(a) * (r - 7), Math.sin(a) * (r - 7), 1.7, SEA, { ph: i / 18, w: .8, lum: .6 }); }
  s.on(P.iris); s.fan(ellipse(33, 33, 48), MAT.glass); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, c = Math.cos(a), d = Math.sin(a), q = i % 2 ? 31 : 27; s.line([[c * 17, d * 17], [c * q, d * q]], 1.25, i % 4 ? SEA : BONE, { ph: [0, .5], w: 1.5, taper: .45 }); } s.line(close(ellipse(33, 33, 48)), .9, SEA, { w: 1.4 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; s.bead(Math.cos(a) * 24, Math.sin(a) * 24, .1, SEA, { ph: .2, w: 1, lum: 2.4 }); }
  s.layer(s.z + 1).on(P.pupil); s.fan(ellipse(18, 18, 44), MAT.pupil); s.line(close(ellipse(18, 18, 44)), .9, SEA, { w: 1.3 }); s.line(ellipse(12, 12, 12, 0, 0, 3.4, 4.5), 1.5, BONE, { w: 1.7 }); s.bead(-6.5, -6.5, 3.4, BONE, { w: 1.6, lum: .5 }); s.bead(6, 7, 1.4, SEA, { w: 1, lum: .2 });
}
