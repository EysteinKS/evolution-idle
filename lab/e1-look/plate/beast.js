// The anatomy of the Lantern-jawed drifter, facing left. Every organ is drawn around its own joint and hung on a bone,
// so another species is another list of organs and joints.
import { TAU, rnd, lerp, clamp, smooth, hex, rot, spline, ellipse } from './ink.js';
import { INK, WHITE } from './gl.js';
import { C } from './organs.js';

const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], clamp(t)));
export const SKIN = { back: hex('#1d57a8'), side: hex('#12a08d'), belly: hex('#d5f0d2'), fin: hex('#3b3fae'), edge: hex('#a9e2ee') };
const SPINE = spline([[-84, -18], [-50, -12], [-14, -8], [24, -18], [62, -40], [96, -58], [122, -68]], { step: 6 });
const nearest = ([x, y]) => { let b = SPINE[0], d = 1e9; for (const p of SPINE) { const e = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (e < d) { d = e; b = p; } } return b; };
export const HULL = spline([[-127, -12], [-121, -30], [-98, -46], [-66, -60], [-26, -65], [16, -66], [54, -70], [88, -78], [118, -82], [126, -72], [120, -56], [98, -38], [72, -10], [44, 24], [12, 47], [-20, 55], [-38, 46], [-44, 26], [-62, 12], [-92, 7], [-118, 5]], { closed: true, step: 3 });
const skin = (x, y) => { const s = nearest([x, y]), d = (y - s[1]) / 46; return d < 0 ? mix(SKIN.side, SKIN.back, -d * 1.15) : mix(SKIN.side, SKIN.belly, d * 1.05 - .08); };

export function trunk(k) {
  k.flat(spline([[-120, 0], [-92, 4], [-60, 8], [-36, 26], [-34, 44], [-62, 46], [-100, 40], [-128, 26]], { closed: true, step: 4 }), { col: hex('#7d1236') });
  k.solid(HULL, { core: nearest, tint: skin, a: 1, dir: .12, gap: 2.9, bulge: 2.4, flat: 1.45, tone: .53, line: 1.9, heavy: 1.4, scaly: (x, y) => smooth(-34, 24, x) * smooth(130, 90, x) * smooth(38, 8, y) });
  // little lights down the side
  for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(26, 112, u), y = lerp(8, -62, u ** .9) - 3 + 4 * Math.sin(u * 3), r = 3.2 - 1.5 * u; k.dot(x, y, r + 1.6); k.dot(x, y, r, C.live); k.dot(x - r * .3, y - r * .3, r * .35, WHITE); }
  k.dot(-117, -21, 1.9); k.dot(-111, -26, 1.6);
  // upper lip and the lines of a long and disappointing life
  k.stroke(spline([[-126, -4], [-104, -2], [-76, 1], [-56, 7], [-46, 18]]), { w: 1.3, taper: [.1, .3] });
  for (const j of [0, 1, 2]) k.stroke(spline([[-52 + j * 5, 6 - j * 3], [-45 + j * 5, 13 - j], [-42 + j * 5, 23]]), { w: 1.2 - j * .2, taper: .4 });
}
/** Extra-thick skin, for whoever chooses it. */
export function hide(k) { // plates laid over the back, a heavier edge below
  k.stroke(HULL.slice(Math.floor(HULL.length * .08), Math.floor(HULL.length * .82)), { w: 4.4, taper: .1 });
  for (let i = 0; i < 9; i++) { const u = i / 8, x = lerp(-22, 108, u), y = lerp(-64, -78, u ** 1.6), w = 13 - 4 * u, h = 34 - 17 * u, p = spline([[x - w, y - 2], [x, y - 9 + 3 * u], [x + w, y - 3], [x + w * .8, y + h * .5], [x - 2, y + h], [x - w * .95, y + h * .45]], { closed: true, step: 2.5 }); k.solid(p, { tint: mix(SKIN.back, SKIN.fin, .3), a: 1, dir: 0, gap: 2.7, bulge: 2.4, tone: .5, flat: 1.6, line: 1.6, rings: 4 }); k.stroke(spline([[x - w * .5, y + 1], [x + 1, y - 3], [x + w * .5, y + 1]]), { w: 1.4, col: SKIN.edge, taper: .4 }); } }

const tooth = (k, x, y, h, w, lean = 0) => { const s = Math.sign(h), p = [[x - w, y], [x + lean * .35 - w * .5, y - h * .55], [x + lean, y - h], [x + lean * .5 + w * .62, y - h * .5], [x + w, y]]; k.flat(p, { col: WHITE }); k.stroke(p, { w: 1.15 }); for (const f of [.3, .5]) k.stroke([[x + w * .75, y - h * f * .3], [x + lean * f + w * .1, y - h * (f + .16)]], { w: .8, taper: [0, .7] }); };
export function upperTeeth(k) { for (const [x, h, w, l] of [[-119, 12, 2.6, -1], [-108, 20, 3.2, 2], [-95, 12, 2.8, 0], [-83, 18, 3, 3], [-70, 10, 2.6, 1], [-59, 13, 2.6, 2]]) tooth(k, x, 4 + (x + 90) * .05, -h, w, l); }

/** The lower jaw, around its hinge, with the lantern that gave the animal its name. */
export function lantern(k) {
  const bag = spline([[-112, 24], [-112, 44], [-96, 68], [-66, 82], [-34, 78], [-10, 60], [2, 34], [-6, 22], [-60, 20]], { closed: true, step: 3 });
  k.solid(bag, { tint: C.live, a: 1, dir: 0, gap: 3.4, bulge: 3, flat: 1.3, tone: .43, line: 1.8, heavy: 1.4 });
  for (let j = 1; j < 7; j++) { const f = j / 7, x0 = lerp(-112, -98, Math.abs(f - .3)), p = spline([[lerp(-111, -100, f * f), 28 + 28 * f], [lerp(-92, -86, f), lerp(34, 74, f)], [-58, lerp(36, 82, f)], [lerp(-26, -30, f), lerp(34, 76, f)], [lerp(0, -9, f * f), 28 + 24 * f]], { step: 3 }); k.stroke(p, { w: 2, taper: .25 }); k.stroke(p.map(([x, y]) => [x - .4, y + 2]), { w: 1.1, col: WHITE, taper: .35 }); } }
export function jaw(k) {
  for (const [x, h, w, l] of [[-113, 27, 3.4, 5], [-100, 17, 3, 2], [-88, 32, 3.8, 6], [-72, 15, 3, 2], [-58, 23, 3.4, 5], [-44, 12, 2.8, 2], [-30, 14, 2.8, 3]]) tooth(k, x, 3 + 4 * Math.sin((x + 113) / 26) * .5 - (x < -100 ? 12 : x < -90 ? 6 : 0), h, w, l);
  const p = spline([[4, -8], [-14, -1], [-40, 4], [-68, 5], [-92, -1], [-110, -13], [-122, -23], [-131, -17], [-134, 4], [-126, 24], [-104, 34], [-66, 34], [-28, 31], [2, 20], [10, 4]], { closed: true, step: 3 });
  k.solid(p, { core: ([x, y]) => [clamp(x, -118, -6), x < -100 ? 4 : 16], tint: (x, y) => mix(SKIN.side, SKIN.belly, (y - 4) / 26), a: 1, dir: .06, gap: 2.9, bulge: 2, flat: 1.3, tone: .54, line: 1.9, heavy: 1.4 });
  k.stroke(spline([[-106, -6], [-90, 5], [-66, 10], [-36, 9], [-12, 4]]), { w: 1.2, taper: .3 });
  for (const [x, y] of [[-124, 2], [-121, 11], [-114, 5], [-112, 16], [-104, 12]]) k.dot(x, y, 1.15); }
export function secondRow(k) { for (let i = 0; i < 10; i++) { const x = -112 + i * 9.4, y = 9 - 11 * smooth(-94, -114, x) + 3 * Math.sin((x + 113) / 32); tooth(k, x, y + 3, 14 + 5 * ((i * 7) % 3), 4.2, 2); } k.stroke(spline([[-119, 2], [-104, 11], [-84, 15], [-56, 17], [-24, 15]]), { w: 5, taper: .15 }); k.stroke(spline([[-119, 2], [-104, 11], [-84, 15], [-56, 17], [-24, 15]]), { w: 2.8, col: C.madder, taper: .15 }); }

export function cheek(k) {
  const edge = spline([[-38, -14], [-24, -36], [-6, -42], [9, -30], [14, -8], [12, 12], [20, 26], [2, 32], [-14, 42], [-30, 40], [-41, 22]], { closed: true, step: 3 });
  k.solid(edge, { core: () => [-34, 4], tint: (x, y) => mix(skin(x, y), SKIN.belly, .16), a: 1, hatch: 'ray', rays: 74, gap: 2.8, flat: 2.6, tone: .5, line: 1.9, heavy: 1.5 });
  for (const f of [.86, .72]) k.stroke(spline([[-24, -36], [-6, -42], [9, -30], [14, -8], [12, 12], [20, 26], [2, 32], [-14, 42]]).map(([x, y]) => [lerp(-34, x, f), lerp(4, y, f)]), { w: 1.3 * f, taper: .25 });
  for (let i = 0; i < 6; i++) { const a = -1.05 + i * .42; k.stroke([[-34 + Math.cos(a) * 12, 4 + Math.sin(a) * 12], [-34 + Math.cos(a + .06) * 30, 4 + Math.sin(a + .06) * 30]], { w: 1.6, taper: [.2, .7] }); } }
export function plume(k, L = 64) { const sp = spline([[0, 0], [L * .4, -5], [L * .75, -3], [L, 4]], { step: 2 }), n = 22; 
  for (const s of [1, -1]) for (let i = 1; i < n; i++) { const u = i / n, p = sp[Math.floor(u * (sp.length - 1))], h = 17 * Math.sin(Math.PI * u ** .75) + 3, q = spline([p, [p[0] + h * .45, p[1] + s * h * .55], [p[0] + h * .95, p[1] + s * h * .8]], { step: 2 }); k.stroke(q, { w: 3.6, taper: [0, .3] }); k.stroke(q, { w: 1.9, col: i % 2 ? C.vermilion : C.madder, taper: [0, .3] }); }
  k.tube(sp, { l: (u) => 4 * (1 - u) ** .8 + .7, tint: C.madder, a: 1, gap: 2.4, line: 1.2 }); }

const finTint = (u, v) => mix(mix(SKIN.fin, C.violet, v * 1.3), SKIN.edge, smooth(.62, 1, v));
export function dorsal(k) { k.web((u) => [lerp(-34, 74, u), 10 - 6 * Math.sin(u * 3) - 6 * u], (u) => [lerp(-22, 112, u), -lerp(20, 26, u) - 34 * Math.sin(Math.PI * clamp(u * .92 + .06)) ** .8], { rays: 11, tint: finTint, bow: -.06, scallop: .13, ray: 1.7, line: 1.5, over: .05 }); }
export function tailFan(k) {
  const edge = (u) => { const a = lerp(-.86, .84, u), r = 48 + 48 * Math.abs(u - .5) ** 1.15 * 2; return [Math.cos(a) * r, Math.sin(a) * r]; };
  k.web((u) => [0, lerp(-11, 11, u)], edge, { rays: 15, tint: finTint, bow: 0, scallop: .1, ray: 1.7, line: 1.6, rows: 12, over: .05 });
  for (const s of [-1, 1]) { const a = s * .5; k.dot(Math.cos(a) * 52, Math.sin(a) * 52, 9.5); k.dot(Math.cos(a) * 52, Math.sin(a) * 52, 7.8, C.live); k.dot(Math.cos(a) * 52, Math.sin(a) * 52, 4.8); k.dot(Math.cos(a) * 52 - 1.6, Math.sin(a) * 52 - 1.6, 1.4, WHITE); } }
/** Half fin, half hand. It has opinions about which. */
export function hand(k, { L = 62 } = {}) {
  const A = (u) => lerp(-.42, .98, u), edge = (u) => [Math.cos(A(u)) * L * (1 - .1 * u), Math.sin(A(u)) * L * (1 - .1 * u)];
  k.web((u) => [0, lerp(-9, 9, u)], edge, { rays: 5, tint: finTint, scallop: .3, ray: 2.6, line: 1.5, lines: 4 });
  for (let i = 0; i <= 5; i++) { const [x, y] = edge(i / 5); k.solid(ellipse(3.8, 3.8, { x, y, n: 14 }), { tint: SKIN.edge, a: 1, rings: 3, gap: 2.2, line: 1.2 }); }
  k.solid(ellipse(10, 11.5, { n: 24 }), { tint: SKIN.side, a: 1, gap: 2.7, line: 1.6 }); }
export function leg(k) { k.tube(spline([[0, 0], [15, 3], [27, 0]], { step: 2 }), { l: (u) => 5 - 2.4 * u, tint: SKIN.side, a: 1, gap: 2.4, line: 1.3 }); for (const a of [-.55, 0, .55]) { const p = rot(spline([[0, 0], [5, -1], [10, 0]], { step: 2 }), a, 27, 0); k.tube(p, { l: (u) => 1.9 + .7 * Math.sin(u * 3), tint: SKIN.belly, a: 1, gap: 2.4, line: 1.1 }); } }

export function eyeball(k, R, { tint = C.vermilion } = {}) {
  k.solid(ellipse(R + 6.5, R + 6, { n: 48 }), { tint: SKIN.side, a: 1, hatch: 'ring', gap: 2.8, flat: .7, tone: .56, line: 1.7, heavy: 1.4 });
  k.dot(0, 0, R + 1.4); k.solid(ellipse(R, R, { n: 48 }), { tint: C.white, a: 0, hatch: 'ring', gap: 3, flat: 2.6, tone: .45, line: 0 });
  k.solid(ellipse(R * .78, R * .78, { n: 48 }), { tint, a: 1, hatch: 'ray', rays: Math.round(R * 2.6), flat: 1.6, tone: .5, line: 1.2 }); }
export function pupil(k, r) { k.dot(0, 0, r); k.flat(rot(ellipse(r * .34, r * .2), -.7, -r * .36, -r * .42), { col: WHITE }); k.dot(r * .34, r * .4, r * .1, WHITE); }
/** The upper lid, hung from the top of the eye so that it can droop and shut. */
export function lid(k, R) { const e = R + 3, d = .30, p = [...ellipse(e, e, { a0: Math.PI - d + .3, a1: TAU + d - .3, n: 26, y: e }), ...spline([[e * .99, e * 1.0], [e * .4, e * .82], [-e * .4, e * .86], [-e * .99, e * 1.06]], { step: 3 })];
  k.solid(p, { tint: mix(SKIN.side, SKIN.back, .55), a: 1, dir: .1, gap: 2.6, bulge: 2, flat: 1.5, tone: .54, line: 1.7 }); k.stroke(spline([[-e * .8, e * .72], [-e * .1, e * .5], [e * .8, e * .66]]), { w: 1.1, taper: .3 }); }
export function shut(k, R) { const e = R + 2.5; k.solid(ellipse(e, e, { n: 40 }), { tint: mix(SKIN.side, SKIN.back, .4), a: 1, dir: .1, gap: 2.6, bulge: 2, tone: .54, line: 1.4 }); k.stroke(spline([[-e * .95, e * .28], [0, e * .5], [e * .95, e * .2]]), { w: 2.6, taper: .1 }); }

export const STALK = spline([[0, 0], [-4, -30], [-26, -52], [-56, -52], [-76, -36]], { step: 3 });
export function stalk(k) { k.tube(STALK, { l: (u) => 4.4 - 2.8 * u, tint: SKIN.side, a: 1, gap: 2.6, line: 1.4 }); }
/** What hangs from it: a smaller and much friendlier fish. */
export function dummy(k) {
  k.stroke([[0, -3], [0, 6]], { w: 2.4 }); k.flat([[13, 17], [27, 8], [23, 17], [27, 27]], { col: C.vermilion }); k.stroke([[13, 17], [27, 8], [23, 17], [27, 27]], { w: 1.3, closed: true });
  k.solid(ellipse(16, 12.5, { y: 17, n: 36 }), { tint: C.live, a: 1, dir: 0, gap: 3, bulge: 2, tone: .43, line: 1.7 }); k.dot(-6, 13.5, 4.2); k.dot(-6, 13.5, 3.2, WHITE); k.dot(-6.6, 13.8, 1.7);
  k.stroke(spline([[-14.4, 19], [-10, 23], [-3, 22.5], [-.5, 18.5]]), { w: 1.7 }); k.solid(rot(ellipse(5, 2.6), .5, 5, 20), { tint: C.vermilion, a: 1, gap: 2, line: 1 }); k.flat([[-5, 5.6], [4, 0], [8, 6.4]], { col: C.vermilion }); k.stroke([[-5, 5.6], [4, 0], [8, 6.4]], { w: 1.2 }); }

// card art
export function cardTeeth(k) { const gum = (y, s) => { k.solid(spline([[-40, y], [-20, y + s * 4], [0, y + s * 5], [20, y + s * 4], [40, y], [42, y - s * 14], [0, y - s * 11], [-42, y - s * 14]], { closed: true, step: 3 }), { tint: C.madder, a: 1, gap: 2.8, line: 1.5, dir: 0 }); };
  for (let i = 0; i < 8; i++) tooth(k, -32 + i * 9.2, 16, 17 + (i % 3) * 3, 4.6, 1); for (let i = 0; i < 6; i++) tooth(k, -29 + i * 11.6, 21, 25 + ((i * 5) % 4) * 3, 5.2, 2); gum(24, -1); for (let i = 0; i < 7; i++) tooth(k, -32 + i * 10.6, -21, -13 - ((i * 3) % 4) * 2.6, 4.6, 0); gum(-24, 1); }
export function cardSkin(k) { const w = 40, layers = [[-22, 7, SKIN.back], [-13, 12, SKIN.side], [3, 15, C.blush], [22, 12, C.madder]], wave = (y) => (x) => y + 2.4 * Math.sin(x * .13 + y);
  layers.forEach(([y, h, t], i) => { const a = wave(y), b = wave(y + h + 1), xs = Array.from({ length: 28 }, (_, j) => lerp(-w, w, j / 27)); k.solid([...xs.map((x) => [x, a(x)]), ...xs.slice().reverse().map((x) => [x, b(x)])], { core: ([x, Y]) => [x * .96, y + h / 2], tint: t, a: 1, dir: i % 2 ? .5 : 0, gap: 3, line: 1.4, flat: 1.5, tone: .5, mode: i === 2 ? 3 : 0 }); });
  const q = rnd(2); for (let i = 0; i < 9; i++) { const x = lerp(-34, 34, i / 8); k.stroke(spline([[x, 0], [x + 1, -20], [x + 5 + q() * 3, -30 - q() * 5]]), { w: 2.2, taper: [0, .6], col: INK }); k.stroke(spline([[x, -20], [x + 1, -24], [x + 5, -31]]), { w: 1.3, taper: [0, .6], col: WHITE }); }
  for (const [x, y] of [[-24, 11], [4, 12], [26, 9]]) k.solid(ellipse(4, 3.4, { x, y, n: 14 }), { tint: C.live, a: 1, rings: 3, gap: 2.4, line: 1 }); }
export function cardEye(k) { k.solid(spline([[-46, 2], [-24, -21], [4, -26], [30, -16], [46, 4], [24, 21], [-4, 25], [-28, 18]], { closed: true, step: 3 }), { tint: SKIN.side, a: 1, hatch: 'ring', gap: 2.9, flat: 1, line: 1.8, tone: .55 });
  k.dot(0, 0, 23.5); k.solid(ellipse(22, 22, { n: 50 }), { tint: C.live, a: 1, hatch: 'ray', rays: 60, tone: .5, line: 1.2, flat: 1.6 }); k.dot(0, 0, 14.5); k.flat([...ellipse(6, 6, { a0: -2.2, a1: 1.6, n: 14, x: -4, y: -4 }), ...ellipse(5, 5, { a0: 1.6, a1: -2.2, n: 14, x: -6, y: -5.4 })], { col: WHITE }); for (const [x, y, r] of [[5, 4, 1.1], [7, -5, .8], [0, 8, .8]]) k.dot(x, y, r, WHITE); }

// demands
export const icon = {
  climate(k) { k.dot(0, 0, 6.4, C.live); k.stroke(ellipse(6.4, 6.4), { w: 1.3, closed: true }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.stroke([[Math.cos(a) * 8.6, Math.sin(a) * 8.6], [Math.cos(a) * (i % 2 ? 11 : 13), Math.sin(a) * (i % 2 ? 11 : 13)]], { w: 1.4 }); } },
  food(k) { const p = spline([[-11, 3], [-8, -5], [0, -8], [8, -4], [11, 4]], { step: 2 }); for (let i = 0; i < 5; i++) k.stroke([[-6 + i * 3.4, 0], [-8 + i * 3.4, 9]], { w: 1.1 }); k.tube(p, { l: (u) => 1.6 + 3.4 * Math.sin(Math.PI * clamp(u + .1)), tint: C.rose, a: 1, gap: 2.4, line: 1.3 }); k.stroke(spline([[-11, 3], [-15, -4], [-12, -12]]), { w: 1 }); k.stroke(spline([[-11, 3], [-16, 1], [-17, -7]]), { w: 1 }); k.dot(-8, -.6, 1.2); },
  rivals(k) { k.flat([[8, 0], [15, -8], [13, 0], [15, 8]], { col: C.madder }); k.stroke([[8, 0], [15, -8], [13, 0], [15, 8]], { w: 1.1, closed: true }); k.solid(spline([[-13, -3], [-4, -9], [6, -5], [10, 0], [5, 6], [-4, 9], [-12, 6], [-4, 1]], { closed: true, step: 2 }), { tint: C.madder, a: 1, gap: 2.4, line: 1.3 }); k.dot(-3, -4, 2.2, WHITE); k.dot(-3.4, -4, 1.1); for (const x of [-10, -7]) k.flat([[x - 1.2, -2], [x + 1.4, -1.4], [x, 2.6]], { col: WHITE }); },
};

// the shallows themselves: a reef along the foot of the plate, printed in a weaker red so that it stays behind
const RUST = hex('#8f2c22'), SHORE = [hex('#e2604a'), hex('#d14a45'), hex('#f0a24e')];
export function reef(k, side) { const q = rnd(side > 0 ? 11 : 5), col = RUST;
  const sponge = (x, h, w, c) => { const p = spline([[x, 6], [x + w * .2, -h * .5], [x + (q() - .5) * w, -h]], { step: 3 }), [ex, ey] = p[p.length - 1]; k.tube(p, { l: (u) => w * (.62 + .38 * u) * (1 + .05 * Math.sin(u * 26)), tint: c, a: .95, gap: 3.4, dark: .62, line: 1.2, col }); k.solid(ellipse(w * 1.02, w * .42, { x: ex, y: ey, n: 24 }), { tint: c, a: .6, line: 1.2, col, dark: .4 }); k.flat(ellipse(w * .66, w * .24, { x: ex, y: ey, n: 18 }), { col }); };
  const dome = (x, r, c) => { k.solid([...ellipse(r, r * .8, { x, y: 4, a0: Math.PI, a1: TAU, n: 40 })], { core: () => [x, 4], tint: c, a: .95, mode: 3, gap: 3.6, dark: .8, line: 1.3, col, tone: .54 }); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.1 + .8 * i / 8); k.stroke(spline([.35, .5, .65, .8, .95].map((f, j) => { const t = a + (j % 2 ? .05 : -.05); return [x + Math.cos(t) * r * f, 4 + Math.sin(t) * r * .8 * f]; })), { w: 1.5, col, taper: .2 }); } };
  const twig = (x, y, a, l, w) => { if (w < 1) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l, p = spline([[x, y], [(x + X) / 2 + (q() - .5) * l * .3, (y + Y) / 2], [X, Y]], { step: 4 }); k.stroke(p, { w: w + 1.4, col }); k.stroke(p, { w: w - .3, col: SHORE[1] }); twig(X, Y, a - .3 - q() * .35, l * .8, w * .76); twig(X, Y, a + .28 + q() * .35, l * .78, w * .74); if (q() > .6) twig(X, Y, a, l * .7, w * .6); };
  if (side < 0) { dome(66, 30, SHORE[2]); sponge(12, 74, 12, SHORE[0]); sponge(38, 50, 10, SHORE[1]); sponge(-6, 40, 9, SHORE[1]); sponge(26, 26, 8, SHORE[2]); dome(108, 15, SHORE[0]); }
  else { twig(-22, 6, -1.65, 24, 6.4); dome(-70, 20, SHORE[0]); dome(-8, 26, SHORE[2]); sponge(-46, 34, 8, SHORE[2]); } }
export function weed(k, L) { k.tube(Array.from({ length: 30 }, (_, i) => [i / 29 * L, 0]), { l: (u) => 4.2 * Math.sin(Math.PI * clamp(u * .9 + .1)) ** .7 + .2, tint: SHORE[1], a: .95, along: true, gap: 2.6, dark: .6, line: 1.1, col: RUST }); }
