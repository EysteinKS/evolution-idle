// Species 14, the lantern-jawed drifter: one design for every light. Its jaw is a lamp, its eyelids are tired, and it has
// swum all this way with its dinner showing. Painted in separate pieces that share one set of coordinates, so that they
// can be hung on the body and moved. The trunk is painted straight and bent by creature.js. Units are CSS pixels.
import { pig, spline, oval, fill, band, rng, lerp, smooth } from './paint.js';
import { ell, minus, both } from './parts.js';

export const SKIN = [1, 0.46, 0.44], MILK = [0.46, 1, 0.82], AMBER = [1, 0.64, 0.22];
const tooth = (x, y, l, a, w = 2.4, bow = 0.16) => { const c = Math.cos(a), s = Math.sin(a), q = l * bow; return spline([[x - s * w, y + c * w], [x + c * l * 0.5 - s * w * 0.62 + q * s, y + s * l * 0.5 + c * w * 0.62 - q * c], [x + c * l, y + s * l], [x + c * l * 0.5 + s * w * 0.5 + q * s, y + s * l * 0.5 - c * w * 0.5 - q * c], [x + s * w, y - c * w]], true, 1.5); };
/** Teeth are nearly the paper itself: a warm root, one shadow, a hard edge. */
const teeth = (p, list) => { const m = p.mask(fill(...list)); p.cover(m, 0.97); if (!p.sketch) { p.body(m, 0.96); p.wash(m, pig.leadtin, { k: 0.34, edge: 0.6, er: 1 }); p.strokes(m, pig.umber, { n: 200, len: 4, w: 0.4, k: 0.5, dir: () => 1.5, bend: 0, jit: 0.15, where: () => 0.35 }).glow(m, 0.12); } p.line(list, pig.bistre, { w: 0.6, k: 0.95, side: 0.6 }); };
/** 0 at the back, 1 at the belly, column by column. */
const height = (p, m) => { const { w, h } = p, o = new Float32Array(w * h), T = new Float32Array(w), B = new Float32Array(w); for (let x = 0; x < w; x++) { let a = -1, b = 0; for (let y = 0; y < h; y++) if (m[y * w + x] > 0.5) { if (a < 0) a = y; b = y; } T[x] = a; B[x] = b; } for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (T[x] >= 0) o[i] = Math.max(0, Math.min(1, (y - T[x]) / (B[x] - T[x] + 1))); return o; };
const rays = (root, tips, bend = 0) => tips.map(([x, y]) => { const mx = (root[0] + x) / 2 + (y - root[1]) * bend, my = (root[1] + y) / 2 - (x - root[0]) * bend; return spline([root, [mx, my], [x, y]], false, 3); });
/** The hide, the same recipe for head and trunk so that they meet without a seam. */
const hideOf = (p, b, t, { warts, spots }) => {
  const back = t.map((v) => smooth(0.60, 0.04, v)), belly = t.map((v) => smooth(0.52, 0.95, v)), mid = t.map((v) => smooth(0.15, 0.4, v) * smooth(0.98, 0.6, v));
  p.wash(b, pig.leadtin, { k: 0.26, vary: 1, edge: 0.2 }).wash(b, pig.coral, { k: 0.42, vary: 1.1, f: 0.5, edge: 0.5, er: 3, by: mid }).wash(b, pig.ochre, { k: 0.20, vary: 1.6, f: 0.7, edge: 0, by: mid });
  p.wash(b, pig.plum, { k: 0.52, vary: 0.8, f: 0.6, edge: 0.6, er: 4, by: back, tide: 0.5 }).wash(b, pig.folium, { k: 0.50, vary: 1.3, f: 0.45, edge: 0.4, er: 4, by: back, tide: 0.6 }).wash(b, pig.azurite, { k: 0.22, vary: 2, f: 0.4, edge: 0, by: back });
  p.wash(b, pig.pink, { k: 0.52, vary: 1.4, f: 0.5, edge: 0.6, er: 4, by: belly });
  const sp = both(p.brushed(fill(...spots), { wander: 1 }), b); p.wash(sp, pig.plum, { k: 0.42, vary: 1.2, edge: 1.2, er: 1.6 }).wash(sp, pig.indigo, { k: 0.12, vary: 1.5, edge: 0.6 });
  p.glaze(b, [[pig.plum, 0.44, 0.72, 0.20, 0.8], [pig.slate, 0.56, 0.86, 0.28, 0.9], [pig.bistre, 0.74, 1, 0.34]]);
  p.strokes(b, pig.bistre, { n: 3000, len: 8, w: 0.34, k: 0.50, jit: 0.16, where: (s) => smooth(0.42, 0.85, s) * 0.85 + 0.05 });
  p.strokes(b, pig.indigo, { n: 1300, len: 5, w: 0.4, k: 0.40, turn: 1.35, jit: 0.25, where: (s, x, y) => smooth(4, -36, y) * 0.5 });
  p.strokes(b, pig.redochre, { n: 900, len: 5, w: 0.4, k: 0.42, turn: 1.2, jit: 0.3, where: (s, x, y) => smooth(4, 34, y) * 0.5 });
  p.body(p.mask((c) => { c.beginPath(); for (const [x, y, z] of warts) { c.moveTo(x - z * 0.5, y - z * 0.4); c.lineTo(x - z * 0.2, y - z * 0.6); } c.lineWidth = 0.7; c.stroke(); }), 0.7);
};

// ---- the trunk, straight: x runs from the neck to the tail, y is across
export const half = (x) => (x < 26 ? lerp(41, 43, smooth(-24, 26, x)) : lerp(43, 6.6, Math.pow(smooth(20, 196, x), 0.82)));
const trunkLine = () => { const xs = Array.from({ length: 74 }, (_, i) => -24 + i * 3.05), up = xs.map((x) => [x, -half(x) * (1 + 0.03 * Math.sin(x * 0.09))]), dn = xs.map((x) => [x, half(x) * (1 + 0.05 * Math.sin(x * 0.05 + 1))]); return { up, dn, all: [...up, ...dn.slice().reverse()] }; };
const trunk = {
  name: 'Body', box: [-34, -62, 212, 62], seed: 3, lum: SKIN, lamp: MILK,
  paint(p) {
    const { up, dn, all } = trunkLine(), r = rng(17), warts = [], spots = [], seams = [], bag = spline([[54, 5], [68, -4], [90, -4], [106, 2], [111, 10], [97, 17], [73, 21], [56, 15]], true, 2);
    for (let i = 0; i < 46; i++) { const x = r() * 186, h = half(x); warts.push([x, -h * (0.35 + r() * 0.6), 0.7 + r() * 1.4]); }
    for (let i = 0; i < 24; i++) { const x = 6 + r() * 184, h = half(x), k = h / 43; spots.push(oval(x, -h * (0.25 + r() * 0.6), (3 + r() * 7) * (0.45 + 0.55 * k), (2.4 + r() * 4) * (0.45 + 0.55 * k), { seed: i + 2, jit: 0.2, rot: r() })); }
    for (let i = 0; i < 9; i++) { const x = 118 + i * 9, h = half(x); seams.push(spline([[x, -h * 0.55], [x + 4.5, 0], [x, h * 0.62]], false, 2)); }
    p.shadow(fill(all), { dx: 4, dy: 9, r: 5, k: 0.34 });
    if (!p.sketch) {
      const b = p.brushed(fill(all), { dx: 0.8, dy: -0.4, wander: 1.2 }), t = height(p, b), w = p.brushed(fill(bag), { wander: 0.7 });
      p.relief(b, 22, 0.70).relief(p.mask((c) => seams.forEach((q) => band(q, 2.2)(c))), 2, -0.7).relief(w, 7, 0.45).relief(p.mask((c) => { for (const [x, y, q] of warts) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } }), 1.2, 1).light({ limb: 0.75, soft: 0.6 });
      hideOf(p, b, t, { warts, spots });
      // a thin place in the skin where you can see what it had for dinner
      p.lift(w, 0.72).wash(w, pig.leadtin, { k: 0.34, vary: 1, edge: 0.4 }).wash(w, pig.orchil, { k: 0.22, vary: 1.3, edge: 2, er: 2.4 }).glow(p.blur(w, 3), 0.26);
      p.rim(b, 4, 0.4).shine(b, 0.93, 0.4, 0.1);
      p.lamps([...Array.from({ length: 15 }, (_, i) => { const x = 8 + i * 12.6; return [x, half(x) * 0.70, 1.7 - i * 0.045]; }), ...Array.from({ length: 9 }, (_, i) => { const x = 62 + i * 14; return [x, -half(x) * 0.12, 1.25 - i * 0.05]; })], 1);
    }
    p.cover(p.mask(fill(all)), 0.97);
    p.line([up, dn], pig.bistre, { w: 0.78, k: 0.95, side: 0.7, press: 0.8, closed: false, twice: 0.5 }).line(seams, pig.bistre, { w: 0.5, k: 0.7, closed: false, taper: 1 }).line([bag], pig.plum, { w: 0.55, k: 0.8, skip: 0.3 });
    const f = (x, y) => [63 + (x - 40) * 1.06, 7.6 + (y - 9) * 1.06], fish = [spline([[40, 9], [48, 4], [58, 4.6], [66, 9], [58, 13.6], [48, 14]].map((q) => f(...q)), true, 1.2), [f(66, 9), f(73, 4.6), f(72, 13.6)]]; p.line(fish, pig.bistre, { w: 0.8, k: 1 }).line([[[50, 7.6], [52, 11.4]], [[54, 7.2], [56, 11.6]], [[58, 7.4], [60, 11.2]]].map((q) => q.map((a) => f(...a))), pig.bistre, { w: 0.55, closed: false }).dots([[...f(44.6, 8), 1]], pig.bistre);
    p.dots(Array.from({ length: 15 }, (_, i) => { const x = 8 + i * 12.6; return [x, half(x) * 0.70, 2 - i * 0.05]; }), pig.indigo, { k: 0.5 });
    const end = p.blur(p.mask((c) => c.fillRect(190, -40, 40, 80)), 5), neck = p.blur(p.mask((c) => c.fillRect(-60, -80, 42, 160)), 4); for (const m of [end, neck]) { p.lift(m, 1, true); for (let i = 0; i < m.length; i++) { p.C[i] *= 1 - m[i]; p.L[i] *= 1 - m[i]; p.E[i] *= 1 - m[i]; } }
  },
};
// ribbon fins that run along the trunk, above and below
const ribbon = (side, x0, x1, tall, seed, n) => ({
  name: 'Fin', box: side < 0 ? [x0 - 8, -84, x1 + 22, 0] : [x0 - 8, 0, x1 + 22, 66], seed, lum: SKIN, lamp: MILK,
  paint(p) {
    const at = (u, h) => { const x = lerp(x0, x1, u), H = tall * Math.pow(Math.sin(Math.PI * (0.10 + 0.84 * u)), 0.7); return [x + h * H * 0.42, side * (half(x) * 0.86 + h * H)]; }, R = Array.from({ length: n }, (_, i) => spline([at(i / (n - 1), -0.1), at(i / (n - 1) + 0.006, 0.5), at(i / (n - 1), 1)], false, 2)), edge = []; for (let i = 0; i < n; i++) { edge.push(at(i / (n - 1), 1)); if (i < n - 1) edge.push(at((i + 0.55) / (n - 1), 0.80)); }
    const top = spline(edge, false, 2), out = [...top, ...Array.from({ length: 12 }, (_, i) => at(1 - i / 11, -0.35))];
    if (!p.sketch) {
      const b = p.brushed(fill(out), { wander: 0.9 }), rr = both(p.mask((c) => R.forEach((q) => band(q, 2)(c))), b); p.relief(b, 5, 0.4).relief(rr, 1.2, 1).light({ limb: 0.6, soft: 0.4 });
      p.wash(b, pig.ochre, { k: 0.36, vary: 1.2, f: 0.6, edge: 0.8, er: 2.4 }).wash(b, pig.orchil, { k: 0.58, vary: 1.3, f: 0.4, edge: 1, er: 3 }).glaze(b, [[pig.plum, 0.44, 0.8, 0.4]]);
      const bars = both(p.brushed((c) => { for (let k = 0; k < 2; k++) band(spline(Array.from({ length: 10 }, (_, i) => at(i / 9, 0.42 + k * 0.28)), false, 3), 2.6)(c); }, { wander: 1.1 }), b); p.wash(bars, pig.plum, { k: 0.34, vary: 1.6, edge: 0.6 });
      p.strokes(b, pig.bistre, { n: 600, len: 6, w: 0.32, k: 0.5, dir: () => side * 1.3, bend: 0, jit: 0.2, where: (s) => 0.2 + smooth(0.4, 0.8, s) * 0.5 }).lamps(R.map((q) => [...q.at(-1), 1.1]), 0.9);
    }
    p.cover(p.mask(fill(out)), 0.80).line(R, pig.bistre, { w: 0.8, k: 0.9, closed: false, taper: 2 }).line([top], pig.bistre, { w: 0.5, k: 0.85, closed: false, press: 0.9 });
  },
});
const tail = {
  name: 'Tail', box: [172, -84, 292, 84], seed: 9, lum: SKIN, lamp: MILK,
  paint(p) {
    const tips = Array.from({ length: 17 }, (_, i) => { const t = i / 8 - 1, a = t * 1.02, l = 60 + 30 * Math.pow(Math.abs(t), 1.4); return [190 + Math.cos(a) * l, Math.sin(a) * l]; }), R = rays([188, 0], tips, 0).map((q, i) => q.map(([x, y]) => [x, y + Math.sin(((x - 188) / 90) * 2.4) * (i - 8) * 1.1])), rim = []; R.forEach((q, i) => { const e = q.at(-1); rim.push(e); const n = R[i + 1]?.at(-1); if (n) rim.push([(e[0] + n[0]) / 2 - 5 * Math.cos((i / 8 - 1) * 1.02), (e[1] + n[1]) / 2 - 5 * Math.sin((i / 8 - 1) * 1.02)]); });
    const top = spline(rim, false, 2), out = [[182, -6.4], [194, -9], ...top, [194, 9], [182, 6.4]];
    p.shadow(fill(out), { dx: 3, dy: 7, r: 3, k: 0.26 });
    if (!p.sketch) {
      const b = p.brushed(fill(out), { wander: 1.2 }); p.relief(b, 8, 0.5).relief(both(p.mask((c) => R.forEach((q) => band(q, 2.2)(c))), b), 1.4, 0.8).light({ limb: 0.6, soft: 0.5 });
      const root = p.blur(p.mask(fill(oval(196, 0, 26, 20))), 9); p.wash(b, pig.ochre, { k: 0.38, vary: 1.4, f: 0.6, edge: 0.4, er: 3 }).wash(b, pig.folium, { k: 0.62, vary: 1.2, edge: 0, by: root }).wash(b, pig.orchil, { k: 0.72, vary: 1.2, f: 0.6, edge: 1.2, er: 5, by: root.map((v) => 1 - v), tide: 0.6 });
      p.glaze(b, [[pig.plum, 0.42, 0.75, 0.4], [pig.umber, 0.6, 1, 0.36]]).strokes(b, pig.plum, { n: 900, len: 9, w: 0.34, k: 0.6, dir: (x, y) => Math.atan2(y, x - 180), bend: 0, jit: 0.08, where: (s) => 0.25 + smooth(0.4, 0.8, s) * 0.6 }).lamps(R.filter((_, i) => i % 2 === 0).map((q) => [...q.at(-1), 1.5]), 1);
    }
    p.cover(p.mask(fill(out)), 0.84).line(R, pig.bistre, { w: 0.55, k: 0.8, closed: false, side: 0.3 }).line([top, [[184, -6.4], [194, -9], top[0]], [[184, 6.4], [194, 9], top.at(-1)]], pig.bistre, { w: 0.62, k: 0.9, side: 0.6, press: 0.9, closed: false });
  },
};

// ---- the head
const HEAD = [[-108, -6], [-112, -15], [-106, -26], [-92, -36], [-72, -45], [-46, -53], [-18, -56], [12, -52], [34, -44], [48, -26], [52, 0], [48, 24], [36, 42], [16, 48], [0, 42], [-8, 30], [-26, 22], [-52, 14], [-78, 6], [-96, 1]];
const headline = spline(HEAD, true, 3), LIP = spline([[-109, -7], [-96, 0], [-78, 5.6], [-52, 13.6], [-26, 21.6], [-8, 30]], false, 2);
const head = {
  name: 'Head', box: [-122, -68, 66, 60], seed: 5, lum: SKIN, lamp: MILK,
  paint(p) {
    const r = rng(23), warts = [], spots = [], cover = spline([[34, -40], [45, -22], [48.5, 0], [44, 22], [33, 38]], false, 2), folds = [[[-14, 28], [2, 26], [14, 34]], [[-18, 20], [2, 16], [20, 26]], [[-90, -14], [-76, -16], [-62, -10]], [[8, 40], [20, 36], [30, 24]], [[22, -36], [32, -18], [35, 2], [31, 20]]].map((q) => spline(q, false, 2));
    for (let i = 0; i < 30; i++) warts.push([-84 + r() * 116, -44 + r() * 34, 0.7 + r() * 1.3]); for (let i = 0; i < 12; i++) spots.push(oval(-66 + r() * 100, -40 + r() * 26, 3 + r() * 5, 2.4 + r() * 3, { seed: i + 5, jit: 0.2, rot: r() }));
    p.shadow(fill(headline), { dx: 4, dy: 8, r: 4, k: 0.34 });
    if (!p.sketch) {
      const b = p.brushed(fill(headline), { dx: 0.8, dy: -0.4, wander: 1.2 }), t = height(p, b), line = (a, w) => p.mask((c) => a.forEach((q) => band(q, w)(c)));
      p.relief(b, 22, 0.75).relief(both(p.mask(fill(oval(10, 12, 24, 22))), b), 10, 0.5).relief(line([LIP], 6), 2.6, 0.9).relief(line(folds, 2.6), 2, -0.9).relief(line([cover], 3), 2.2, 0.9).relief(p.mask((c) => { for (const [x, y, q] of warts) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } }), 1.2, 1).light({ limb: 0.75, soft: 0.6 });
      hideOf(p, b, t, { warts, spots }); p.wash(both(p.blur(p.mask(fill(oval(8, 12, 17, 14))), 6), b), pig.orchil, { k: 0.26, vary: 1.5, edge: 0 }).wash(line([LIP], 6), pig.orchil, { k: 0.40, vary: 1.2, edge: 0.4, er: 1.4 });
      p.rim(b, 4, 0.4).shine(b, 0.9, 0.55, 0.25).lamps([[-98, -17, 1.4], [-88, -7, 1.3], [-74, -2, 1.4], [-60, 3.4, 1.3], [-45, 8, 1.4], [-30, 12.6, 1.3], [10, 11, 3.4], [44, 14, 1.4], [46.5, 2, 1.4], [46, -10, 1.4]], 0.95);
    }
    p.cover(p.mask(fill(headline)), 0.98).line([headline], pig.bistre, { w: 0.8, k: 0.95, side: 0.7, press: 0.8, twice: 0.5 }).line([LIP], pig.bistre, { w: 0.7, k: 0.9, closed: false }).line([...folds, cover], pig.bistre, { w: 0.6, k: 0.85, closed: false, taper: 1 });
    p.line([[[-104, -21], [-101, -23.4], [-98.4, -21.4]], [[-105, -15], [-102, -17], [-99.6, -15]]].map((q) => spline(q, false, 1)), pig.bistre, { w: 0.9, closed: false }).dots([[10, 11, 3.6]], pig.plum, { k: 0.4 });
    teeth(p, [[-101, -2, 9, 1.75, 1.7], [-93, 1, 13, 1.62, 2], [-84, 3.6, 8, 1.55, 1.7], [-73, 7, 12, 1.7, 2], [-63, 10, 7, 1.6, 1.7], [-52, 13.4, 10, 1.72, 1.9], [-41, 16.6, 6, 1.6, 1.6], [-31, 20, 8, 1.7, 1.7]].map((q) => tooth(...q)));
  },
};
const maw = {
  name: 'Mouth', box: [-138, -30, 14, 60], seed: 5, lum: [1, 0.5, 0.2],
  paint(p) {
    const q = spline([[2, 30], [-30, 14], [-80, -2], [-108, -10], [-124, -10], [-120, 16], [-80, 42], [-30, 44]], true, 3); if (p.sketch) return;
    const m = p.brushed(fill(q), { wander: 0.7 }); p.relief(m, 9, -0.7).light(); p.wash(m, pig.plum, { k: 1.1, vary: 0.8, edge: 0.3 }).wash(m, pig.bistre, { k: 0.7, vary: 0.8 }).glaze(m, [[pig.lamp, 0.4, 0.8, 0.4]]);
    p.strokes(m, pig.orchil, { n: 260, len: 8, w: 0.7, k: 0.5, dir: () => 0.35, bend: 0, where: () => 0.6 }); p.cover(m, 1);
  },
};
// the jaw is a lantern: thin skin over a hoop of bone, with somebody's light in it
const JAW = [[6, 28], [-14, 36], [-46, 36], [-80, 24], [-108, 4], [-122, -16], [-129, -21], [-134, -10], [-133, 18], [-122, 48], [-100, 72], [-70, 86], [-36, 86], [-6, 70], [12, 46]];
export const jawline = spline(JAW, true, 3), JAWLIP = spline([[6, 28], [-14, 36], [-46, 36], [-80, 24], [-108, 4], [-122, -16], [-129, -21]], false, 2);
export const ORBS = [[-84, 56, 7.5], [-64, 64, 9], [-103, 38, 5.4], [-44, 66, 6], [-92, 70, 4], [-70, 46, 4.6], [-28, 58, 4]];
const jaw = {
  name: 'Jaw', box: [-148, -62, 24, 98], seed: 7, lum: AMBER, lamp: [1, 0.80, 0.42],
  paint(p) {
    const ribs = [0.10, 0.24, 0.38, 0.52, 0.66, 0.80].map((u, i) => { const a = JAWLIP[Math.round((1 - u) * (JAWLIP.length - 1))], bx = lerp(-126, 2, u), by = [40, 66, 81, 86, 80, 64][i]; return spline([a, [lerp(a[0], bx, 0.4) - 7 + u * 8, lerp(a[1], by, 0.5)], [bx, by]], false, 3); }).filter(Boolean), folds = [[[-128, 6], [-118, 34], [-98, 56]], [[0, 44], [-10, 58], [-26, 70]]].map((q) => spline(q, false, 2)), orbs = ORBS.map(([x, y, q], i) => oval(x, y, q, q * 0.96, { seed: i + 2, jit: 0.04 }));
    teeth(p, [[-125, -17, 34, -1.95, 3.4, -0.2], [-116, -7, 17, -1.5, 2.5], [-107, 4, 28, -1.62, 3.1], [-96, 12, 14, -1.42, 2.3], [-85, 20, 21, -1.55, 2.7], [-73, 26, 11, -1.4, 2.1], [-61, 31, 16, -1.5, 2.3], [-48, 35, 9, -1.4, 1.9], [-35, 36, 11, -1.45, 1.9]].map((q) => tooth(...q)));
    p.shadow(fill(jawline), { dx: 3, dy: 8, r: 4, k: 0.30, p: pig.ochre });
    const m0 = p.mask(fill(jawline)); p.cover(m0, 0.95);
    if (!p.sketch) {
      p.lift(m0, 1); for (let i = 0; i < m0.length; i++) p.L[i] *= 1 - m0[i]; const b = p.brushed(fill(jawline), { wander: 1 }), line = (a, w) => p.mask((c) => a.forEach((q) => band(q, w)(c))), o = p.mask(fill(...orbs)), far = p.blur(p.mask(fill(oval(-72, 54, 42, 26))), 14);
      p.relief(b, 20, 0.8).relief(both(line([JAWLIP], 7), b), 2.8, 0.9).relief(both(line(ribs, 2.6), b), 1.8, 0.8).light({ limb: 0.7, soft: 0.6 });
      p.wash(b, pig.leadtin, { k: 0.62, vary: 0.8, edge: 0.4, er: 5 }).wash(b, pig.ochre, { k: 0.52, vary: 1.2, f: 0.5, edge: 1, er: 6, by: far.map((v) => 1 - v * 0.86) }).wash(b, pig.redochre, { k: 0.34, vary: 1.3, edge: 0.8, er: 5, by: far.map((v) => Math.max(0, 1 - v * 1.4)) });
      p.wash(both(line([JAWLIP], 7), b), pig.plum, { k: 0.52, vary: 1.1, edge: 0.5, er: 1.2 }).wash(both(line(ribs, 2.2), b), pig.redochre, { k: 0.34, vary: 1.2, edge: 0.4 });
      p.glaze(b, [[pig.ochre, 0.44, 0.7, 0.26], [pig.redochre, 0.54, 0.85, 0.30], [pig.umber, 0.74, 1, 0.34]]).strokes(b, pig.redochre, { n: 1500, len: 7, w: 0.34, k: 0.58, jit: 0.15, where: (s) => smooth(0.42, 0.85, s) * 0.8 + 0.04 });
      p.lift(o, 0.75).body(o, 0.5).wash(o, pig.leadtin, { k: 0.5, edge: 1.6, er: 1.6 }); p.rim(b, 3.6, 0.45).shine(b, 0.9, 0.7, 0.45);
      p.glow(b.map((v, i) => v * (0.24 + 0.24 * far[i]))).glow(p.blur(o, 3), 0.62).glow(o, 1);
    }
    p.line([jawline], pig.bistre, { w: 0.85, k: 0.95, side: 0.75, press: 0.8, twice: 0.5 }).line([JAWLIP], pig.bistre, { w: 0.6, k: 0.85, closed: false, taper: 1, dy: 4 }).line([...ribs, ...folds], pig.redochre, { w: 0.6, k: 0.9, closed: false, taper: 1 }).line(orbs, pig.ochre, { w: 0.5, k: 0.9 });
  },
};

// a fin that is nearly a hand. The far one is the same painting, smaller.
const fin = {
  name: 'Fin', lum: SKIN, lamp: MILK, box: [-34, 20, 62, 106], seed: 13,
  paint(p) {
    const tips = [[-22, 62], [-10, 82], [10, 94], [32, 92], [50, 78]], root = [-6, 32], R = rays(root, tips, 0.08), web = []; tips.forEach((t, i) => { web.push(t); const n = tips[i + 1]; if (n) web.push([lerp((t[0] + n[0]) / 2, root[0], 0.2), lerp((t[1] + n[1]) / 2, root[1], 0.2)]); });
    const out = spline([[-16, 34], [-22, 48], ...web, [40, 58], [20, 40], [6, 27], [-8, 24]], true, 2);
    p.shadow(fill(out), { dx: 4, dy: 6, r: 2.6, k: 0.4 });
    if (!p.sketch) {
      const b = p.brushed(fill(out), { wander: 0.9 }); p.relief(b, 8, 0.55).relief(both(p.mask((c) => R.forEach((q) => band(q, 3.6)(c))), b), 2, 1).light({ limb: 0.7, soft: 0.5 });
      p.wash(b, pig.ochre, { k: 0.45, vary: 1, edge: 0.7, er: 2.4 }).wash(b, pig.redochre, { k: 0.24, vary: 1.8, f: 0.5, edge: 0.6 }).wash(both(p.blur(p.mask(fill(...tips.map(([x, y], i) => oval(x, y, 8, 8, { seed: i + 1 })))), 4), b), pig.orchil, { k: 0.36, vary: 1, edge: 0 });
      p.glaze(b, [[pig.umber, 0.42, 0.72, 0.42], [pig.slate, 0.62, 1, 0.4]]);
      const bars = both(p.brushed((c) => { for (let k = 0; k < 4; k++) band(spline(tips.map((q) => [lerp(root[0], q[0], 0.4 + k * 0.16), lerp(root[1], q[1], 0.4 + k * 0.16)]), false, 3), 2.6)(c); }, { wander: 1.1 }), b); p.wash(bars, pig.bistre, { k: 0.26, vary: 1.6, edge: 0.6 });
      p.strokes(b, pig.bistre, { n: 1000, len: 7, w: 0.32, k: 0.55, dir: (x, y) => Math.atan2(y - root[1], x - root[0]), bend: 0, jit: 0.12, where: (s) => 0.15 + smooth(0.4, 0.8, s) * 0.7 }).shine(b, 0.93, 0.5, 0.3).lamps(tips.map(([x, y]) => [lerp(root[0], x, 0.93), lerp(root[1], y, 0.93), 1.5]), 0.8);
    }
    p.cover(p.mask(fill(out)), 0.93).line(R, pig.bistre, { w: 0.7, k: 0.85, closed: false, taper: 2 }).line([out], pig.bistre, { w: 0.7, k: 0.95, side: 0.7, press: 0.8 });
  },
};

// one plume of gill, drawn along +x, hung three times
const gill = {
  name: 'Gills', lum: [1, 0.44, 0.72], lamp: [1, 0.62, 0.86], box: [-6, -24, 68, 24], seed: 17,
  paint(p) {
    const stem = spline([[0, 0], [18, -2], [38, -1], [60, 4]], false, 2), r = rng(6), hair = []; for (let i = 0; i < 74; i++) { const u = 0.06 + (i / 74) * 0.93, q = stem[Math.floor(u * (stem.length - 1))], s = i % 2 ? 1 : -1, l = (18 * Math.sin(Math.PI * (0.12 + u * 0.82)) + 2) * (0.62 + r() * 0.6), a = s * (1.0 - u * 0.52 + (r() - 0.5) * 0.24), c = (r() - 0.3) * 0.5 * s; hair.push(spline([q, [q[0] + Math.cos(a) * l * 0.55, q[1] + Math.sin(a) * l * 0.55], [q[0] + Math.cos(a - c) * l, q[1] + Math.sin(a - c) * l]], false, 2)); }
    const f = (c) => { hair.forEach((q, i) => band(q, 1.1 + (i % 3) * 0.25)(c)); band(stem, 3.4)(c); };
    p.shadow(f, { dx: 2, dy: 4.4, r: 1.8, k: 0.34 });
    if (!p.sketch) { const m = p.mask(f), root = p.blur(p.mask(fill(oval(6, 0, 20, 12))), 7), body = p.blur(p.mask(fill(oval(34, 0, 28, 13))), 4); p.wash(body, pig.orchil, { k: 0.5, vary: 1.2, edge: 0 }); p.relief(m, 1.3, 1).light({ limb: 0.6, soft: 0.4 }); p.wash(m, pig.orchil, { k: 1.05, vary: 1, f: 0.8, edge: 0.4, er: 0.8 }).wash(m, pig.bistre, { k: 0.55, edge: 0, by: root }).glaze(m, [[pig.orchil, 0.45, 0.75, 0.35], [pig.bistre, 0.62, 1, 0.28]]).shine(m, 0.94, 0.6, 0.35).cover(p.blur(p.mask(f), 0.8), 0.92).lamps(hair.filter((_, i) => i % 6 === 0).map((q) => [...q.at(-1), 0.9]), 0.8); }
    p.line(p.sketch ? [stem, ...hair.filter((_, i) => i % 2)] : hair.filter((_, i) => i % 3 === 0), pig.orchil, { w: 0.4, k: 1.3, closed: false, dy: 0.7, side: 0 }).line([stem.map(([x, y]) => [x, y + 1.5])], pig.bistre, { w: 0.6, k: 0.8, closed: false, taper: 2 });
  },
};

// ---- the eye, in the order it is laid down: ball, iris, lids. (0,0) is the middle of the ball
const ball = {
  name: 'Eye', box: [-27, -27, 27, 27], seed: 19, lum: MILK,
  paint(p) { const q = oval(0, 0, 21, 20.4, { seed: 2, jit: 0.02 }); p.cover(p.mask(fill(q)), 1); if (!p.sketch) { const m = p.mask(fill(q)); p.body(m, 0.8); p.relief(m, 9, 0.8).light(); p.wash(m, pig.smalt, { k: 0.24, edge: 1.6, er: 4, vary: 0.8 }).wash(m, pig.leadtin, { k: 0.18, vary: 1.4, edge: 0 }).glaze(m, [[pig.warmgrey, 0.4, 0.8, 0.6]]).glow(m, 0.10); } p.line([q], pig.bistre, { w: 0.8 }); },
};
const iris = (big) => ({
  name: 'Iris', box: [-20, -20, 20, 20], seed: 21, lum: big ? [0.62, 1, 0.80] : [0.95, 0.86, 0.50],
  paint(p) {
    const q = oval(0, 0, 15.6, 15.2, { seed: 3, jit: 0.02 }), hole = big ? oval(0, 0, 12, 11.8, { seed: 5, jit: 0.02 }) : spline([[-8.2, 0.4], [-6, -4.8], [0, -6.4], [6, -4.8], [8.2, 0.4], [5.6, 5.4], [0, 6.6], [-5.6, 5.4]], true, 1); p.cover(p.mask(fill(q)), 1);
    if (!p.sketch) {
      const m = p.mask(fill(q)), h = p.mask(fill(hole)); p.relief(m, 6, -0.4).light({ limb: 0.2 }); p.wash(m, pig.leadtin, { k: 0.75, vary: 0.8, edge: 0.6, er: 2 }).wash(m, pig.ochre, { k: 0.85, vary: 1.2, f: 1.6, edge: 1.4, er: 2.6 }).wash(m, pig.redochre, { k: 0.44, vary: 1.2, edge: 0.4, er: 4 }).wash(minus(m, p.blur(p.mask(fill(oval(0, 0, 11.6, 11.2))), 1.6)), pig.azurite, { k: 0.75, vary: 0.8, edge: 0.6 });
      const ray = (x, y) => Math.atan2(y, x); p.strokes(m, pig.bistre, { n: 320, len: 5, w: 0.42, k: 0.75, dir: ray, bend: 0, jit: 0.06, where: () => 0.8 }).strokes(m, pig.redochre, { n: 90, len: 4, w: 0.5, k: 0.6, dir: ray, bend: 0, jit: 0.08, where: () => 0.8 });
      const lines = p.mask((c) => { for (let i = 0; i < 30; i++) { const a = i * 0.2094; c.lineWidth = 0.9; c.beginPath(); c.moveTo(Math.cos(a) * 9.4, Math.sin(a) * 9); c.lineTo(Math.cos(a) * 14, Math.sin(a) * 13.6); c.stroke(); } }); p.glow(minus(lines, h), 0.75).glow(minus(m, h), 0.22);
      p.body(h, 1, pig.lamp, 1.35).wash(h, pig.indigo, { k: 0.5, edge: 0 });
    }
    p.line([q], pig.bistre, { w: 1, k: 1.2 }).line([hole], pig.lamp, { w: 0.7, k: 1 });
  },
});
// the upper lid has given up; the lower one carries the luggage
const LID = [[-23.5, 4.6], [-17, -4.8], [-4, -9.2], [10, -8.0], [21, -1.4], [23.5, 5.4], [16, 13.2], [2, 17], [-13, 14.2]];
const ringed_ = (c, outer, hole) => { c.beginPath(); for (const q of [outer, hole]) { c.moveTo(...q[0]); for (const s of q) c.lineTo(...s); c.closePath(); } c.fill('evenodd'); };
const lids = {
  name: 'Lids', box: [-36, -36, 36, 40], seed: 23, lum: SKIN, lamp: MILK,
  paint(p) {
    const outer = spline([[-29, 2], [-26, -15], [-13, -26], [4, -28.5], [20, -22], [29, -8], [30, 8], [23, 21], [8, 29], [-10, 28], [-24, 18]], true, 2), hole = spline(LID, true, 1.5), f = (c) => ringed_(c, outer, hole), folds = [[[-26, -4], [-14, -14.6], [2, -17], [19, -11.6]], [[-22, -13], [-8, -22], [10, -22.6], [22, -15]], [[-21, 15.6], [-6, 22.4], [11, 21.6], [23, 13.6]], [[-13, 22.6], [1, 26.6], [15, 23.6]]].map((q) => spline(q, false, 1.5));
    if (p.sketch) p.cover(p.mask(f), 0.8);
    else {
      const m = p.mask(f), t = p.mask((c) => { c.save(); band(hole, 6.4, true)(c); c.globalCompositeOperation = 'destination-out'; c.beginPath(); fill(hole)(c); c.restore(); });
      p.relief(m, 7, 0.9).relief(t, 2.6, 1).relief(p.mask((c) => folds.forEach((q) => band(q, 2)(c))), 1.6, -0.8).light({ limb: 0.7, soft: 0.5 });
      const soft = both(p.blur(p.mask(fill(outer.map(([x, y]) => [x * 0.99, y * 0.99]))), 0.5), m); p.cover(soft, 0.98); p.wash(soft, pig.plum, { k: 0.44, vary: 1, edge: 0.4 }).wash(soft, pig.folium, { k: 0.52, vary: 1.3, edge: 0 }).wash(soft, pig.pink, { k: 0.3, vary: 1.3, edge: 0, by: p.mask((c) => c.fillRect(-40, 10, 80, 40)) }).wash(t, pig.pink, { k: 0.5, vary: 1, edge: 0.4 }).wash(t, pig.orchil, { k: 0.20, vary: 1.4, edge: 0.3 });
      p.glaze(soft, [[pig.plum, 0.45, 0.8, 0.40], [pig.bistre, 0.65, 1, 0.45]]).strokes(soft, pig.bistre, { n: 800, len: 5, w: 0.32, k: 0.6, jit: 0.15, where: (s) => smooth(0.38, 0.8, s) * 0.9 + 0.08 }).shine(m, 0.9, 0.6, 0.4);
      const cast = p.mask((c) => { c.save(); c.beginPath(); fill(hole)(c); c.globalCompositeOperation = 'destination-out'; c.translate(1, 5.6); fill(hole)(c); c.restore(); }); p.wash(cast, pig.slate, { k: 0.8, edge: 0 }).cover(cast, 0.5);
      const gl = p.mask(fill(oval(-6.4, -2.2, 3.4, 2.4, { rot: -0.4, seed: 8 }), oval(6, 8.4, 1.6, 1.1, { rot: -0.6 }))); p.body(gl, 1).cover(gl, 1).glow(gl, 0.5);
    }
    p.line([hole], pig.bistre, { w: 1.1, k: 1.15, side: -0.8 }).line([outer], pig.bistre, { w: 0.55, k: 0.7, skip: 0.3 }).line(folds, pig.bistre, { w: 0.65, k: 0.85, closed: false, taper: 1 });
  },
};
const shut = {
  name: 'Lid', box: [-30, -20, 30, 26], seed: 25, lum: SKIN,
  paint(p) { const hole = spline(LID.map(([x, y]) => [x * 1.06, y * 1.08]), true, 1.5), m = p.mask(fill(hole)); p.cover(m, 1); if (p.sketch) return; p.relief(m, 9, 1).light({ limb: 0.6 }); p.wash(m, pig.plum, { k: 0.4, vary: 1 }).wash(m, pig.pink, { k: 0.4 }).wash(m, pig.folium, { k: 0.4, vary: 1.4 }).glaze(m, [[pig.plum, 0.42, 0.8, 0.4]]).strokes(m, pig.bistre, { n: 420, len: 7, w: 0.34, k: 0.6, dir: (x) => x * 0.03, bend: 0, jit: 0.1, where: (s) => 0.3 + s * 0.4 }).shine(m, 0.92, 0.5, 0.3); p.line([spline([[-24, 6], [-13, 14.4], [2, 17.6], [15, 13.8], [23.6, 6]], false, 1.5)], pig.bistre, { w: 1.1, k: 1.2, closed: false }); },
};

// ---- the lure: a stalk along +x, and the small bell of light it carries
const stalk = {
  name: 'Lure', box: [-6, -7, 128, 7], seed: 27, lum: SKIN, lamp: MILK,
  paint(p) {
    const w = (x) => lerp(3.6, 0.9, Math.pow(Math.min(1, Math.max(0, x) / 118), 0.7)), xs = Array.from({ length: 62 }, (_, i) => i * 2 - 3), out = [...xs.map((x) => [x, -w(x)]), ...xs.slice().reverse().map((x) => [x, w(x)])];
    if (!p.sketch) { const b = p.mask(fill(out)); p.relief(b, 2.4, 1).light({ limb: 0.6, soft: 0.4 }); p.wash(b, pig.folium, { k: 0.7, vary: 1, edge: 0.6, er: 1 }).wash(b, pig.pink, { k: 0.3, vary: 1.4 }).glaze(b, [[pig.plum, 0.42, 0.7, 0.4], [pig.bistre, 0.6, 1, 0.4]]).lamps(Array.from({ length: 12 }, (_, i) => [8 + i * 9, 0, 0.95]), 0.8); }
    p.cover(p.mask(fill(out)), 0.95).line([xs.map((x) => [x, -w(x)]), xs.map((x) => [x, w(x)])], pig.bistre, { w: 0.5, k: 0.95, closed: false, side: 0.6 }).line(Array.from({ length: 19 }, (_, i) => { const x = 5 + i * 6; return ell(x, 0, 1.1, w(x), -1.3, 1.3, 4); }), pig.bistre, { w: 0.42, k: 0.7, closed: false, side: 0 });
  },
};
const lamp = {
  name: 'Lure', box: [-24, -10, 24, 46], seed: 29, lum: MILK, lamp: [0.72, 1, 0.90],
  paint(p) {
    const q = spline([[-12, 13], [-13, 5], [-8, -2.6], [0, -5], [8, -2.6], [13, 5], [12, 13], [7, 11], [3.6, 14.4], [0, 11.6], [-4, 14.4], [-7.4, 11]], true, 1.2), core = oval(0, 5.4, 4.6, 4.8, { seed: 3 }), arms = [[-10, 13, -17, 25, -13, 36], [-5.4, 13, -8, 27, -3.6, 39], [0, 13, 1.2, 26, -1.6, 43], [5.2, 13, 7, 27, 5, 37], [10, 13, 16, 24, 14, 34]].map((v) => spline([[v[0], v[1]], [v[2], v[3]], [v[4], v[5]]], false, 1.6)), veins = [[[0, -4], [-7, 2], [-8.6, 11]], [[0, -4], [7, 2], [8.6, 11]]].map((v) => spline(v, false, 1.5));
    if (!p.sketch) { const m = p.brushed(fill(q), { wander: 0.4 }), c = p.mask(fill(core)); p.relief(m, 6, 0.9).relief(c, 2, 1).light({ limb: 0.7 }); p.wash(m, pig.verdigris, { k: 0.55, vary: 0.7, edge: 1, er: 2.6 }).wash(m, pig.smalt, { k: 0.3, vary: 1.2 }).lift(c, 0.8).body(c, 0.5).wash(c, pig.leadtin, { k: 0.8, edge: 1 }).glaze(m, [[pig.copper, 0.5, 0.9, 0.3]]).shine(m, 0.9, 0.7, 0.6).glow(m, 0.45).glow(p.blur(c, 2), 0.8).glow(c, 1).lamps(arms.map((a) => [...a.at(-1), 1.4]), 1); }
    p.cover(p.mask(fill(q)), 0.86).cover(p.mask((c) => arms.forEach((a) => band(a, 1.2)(c))), 0.7).line([q], pig.copper, { w: 0.65, k: 0.95, side: 0.7 }).line([core], pig.ochre, { w: 0.5 }).line(veins, pig.copper, { w: 0.42, k: 0.7, closed: false }).line(arms, pig.copper, { w: 0.62, k: 0.9, closed: false }).dots(arms.map((a) => [...a.at(-1), 1.3]), pig.ochre, { k: 0.9 });
  },
};

// ---- what grows at the edge of the page: alive above it, an inked root below it
const reef = {
  name: 'Sea grass', box: [-4, -128, 128, 26], seed: 33, lum: [0.44, 0.95, 0.50], lamp: MILK,
  paint(p) {
    const r = rng(12), grass = [], roots = []; for (const [x, n, h, l] of [[14, 6, 104, 0.12], [40, 4, 62, 0.2], [96, 4, 40, 0.1]]) for (let i = 0; i < n; i++) { const X = x + (r() - 0.5) * 20, H = h * (0.55 + r() * 0.5), b = (r() - 0.35) * H * 0.34 + l * H; grass.push([spline([[X, 6], [X + b * 0.1, -H * 0.4], [X + b * 0.5, -H * 0.78], [X + b * 1.2, -H]], false, 2), 2.2 + r() * 1.8]); roots.push(spline([[X, 4], [X + (r() - 0.5) * 8, 8], [X + (r() - 0.5) * 18, 10 + r() * 4]], false, 2)); }
    const fan = [], grow = (x, y, a, l, d) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; fan.push([spline([[x, y], [(x + X) / 2 + (r() - 0.5) * 2, (y + Y) / 2], [X, Y]], false, 1.5), 0.9 + d * 0.62]); if (d) for (const s of [-1, 1]) grow(X, Y, a + s * (0.30 + r() * 0.30), l * (0.72 + r() * 0.16), d - 1); }; grow(68, 8, -1.62, 17, 4); roots.push(spline([[68, 6], [61, 10], [54, 12]], false, 2), spline([[68, 6], [70, 11], [68, 15]], false, 2), spline([[68, 6], [77, 9], [84, 11]], false, 2));
    const stones = [[92, 5, 15, 8.4], [112, 8, 9, 5], [30, 8, 9, 5.4]].map(([x, y, a, b], i) => oval(x, y, a, b, { seed: i + 3, jit: 0.1 })), blade = (c) => grass.forEach(([q, z]) => { band(q, z * 0.6)(c); band(q.slice(0, (q.length * 0.72) | 0), z)(c); }), tree = (c) => fan.forEach(([q, z]) => band(q, z)(c));
    if (!p.sketch) {
      const g = p.mask(blade), f = p.mask(tree), t = p.mask(fill(...stones)); p.relief(f, 1.4, 1.1).relief(g, 1.8, 0.8).relief(t, 6, 1).light({ limb: 0.6, soft: 0.4 });
      p.wash(f, pig.orchil, { k: 0.7, vary: 1.1, edge: 0.3, er: 1 }).wash(f, pig.folium, { k: 0.4, vary: 1.6, edge: 0 }).glaze(f, [[pig.plum, 0.44, 0.8, 0.5]]); p.lift(g, 0.9).wash(g, pig.sap, { k: 0.75, vary: 1.1, edge: 0.3 }).wash(g, pig.copper, { k: 0.4, vary: 1.7, f: 0.5 }).glaze(g, [[pig.copper, 0.44, 0.8, 0.5]]); p.lift(t, 1).wash(t, pig.warmgrey, { k: 0.7, vary: 1.2, edge: 0.6 }).wash(t, pig.ochre, { k: 0.3, vary: 1.8 }).glaze(t, [[pig.slate, 0.42, 0.8, 0.6], [pig.bistre, 0.62, 1, 0.4]]).strokes(t, pig.bistre, { n: 400, len: 5, w: 0.34, k: 0.5, where: (s) => smooth(0.4, 0.8, s) });
      p.lamps([...fan.slice(-24).filter((_, i) => i % 3 === 0).map(([q]) => [...q.at(-1), 1.2]), ...grass.filter((_, i) => i % 3 === 0).map(([q]) => [...q.at(-1), 1.2])], 0.8); p.cover(g, 0.95).cover(f, 0.95).cover(t, 0.97);
    }
    p.line(fan.filter((_, i) => i % 2 === 0).map((q) => q[0]), pig.plum, { w: 0.4, k: 0.8, closed: false, dx: 0.7 }).line(grass.map((q) => q[0]), pig.copper, { w: 0.45, k: 0.9, closed: false, dx: 0.8 }).line(stones, pig.bistre, { w: 0.6, k: 0.9 }).line(roots, pig.bistre, { w: 0.6, k: 0.8, closed: false, taper: 2 });
  },
};

// ---- what it may become. Each is a sample for the row below, and an addition in pencil on the animal itself
const teeth2 = { name: 'Second row of teeth', box: [-140, -60, 0, 50], seed: 43, lum: AMBER, paint(p) { teeth(p, [[-120, -10, 40, -1.72, 3.2], [-111, 1, 30, -1.5, 2.8], [-101, 10, 38, -1.62, 3], [-90, 18, 26, -1.44, 2.6], [-79, 25, 32, -1.56, 2.8], [-67, 30, 21, -1.42, 2.4], [-55, 34, 25, -1.5, 2.4], [-42, 37, 16, -1.42, 2.1]].map((q) => tooth(...q))); } };
const hide = { name: 'Thicker skin', box: [-34, -62, 212, 62], seed: 45, lum: SKIN, lamp: MILK, paint(p) {
  const plates = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 17; i++) { const x = 34 + i * 10 + (r % 2) * 5, h = half(x), y = -h * (0.92 - r * 0.27), k = 0.35 + 0.65 * (h / 43); if (x < 186) plates.push(ell(x, y, 6 * Math.max(0.6, k), 6.4 * k, -0.35 - Math.PI / 2, Math.PI / 2 + 0.35, 8)); }
  if (!p.sketch) { const q = p.mask((c) => plates.forEach((s) => band(s, 2.4)(c))), f = p.mask(fill(...plates)); p.relief(p.blur(f, 1.2), 4, 0.35).light(); p.wash(f, pig.umber, { k: 0.5, vary: 1 }).wash(f, pig.plum, { k: 0.5, vary: 1.4, f: 0.5 }).wash(q, pig.bistre, { k: 0.9, vary: 1.2, edge: 0 }).shine(f, 0.93, 0.5, 0.18).cover(f, 0.95); }
  p.line(plates, pig.bistre, { w: 0.62, k: 0.95, closed: false });
} };
const ringed = { name: 'Better night eyes', box: [-42, -42, 42, 42], seed: 47, lum: [0.62, 1, 0.80], paint(p) { const a = oval(0, 0, 32, 31, { seed: 6 }), rays2 = Array.from({ length: 28 }, (_, i) => { const t = i * 0.2244, l = i % 2 ? 40 : 36; return [[Math.cos(t) * 33, Math.sin(t) * 32], [Math.cos(t) * l, Math.sin(t) * (l - 1)]]; }); if (!p.sketch) { const m = p.mask((c) => { band(a, 1.3, true)(c); }), q = p.mask((c) => rays2.forEach((s) => band(s, 0.9)(c))), tip = p.mask((c) => { for (const [, t] of rays2) { c.beginPath(); c.arc(t[0], t[1], 1.25, 0, 7); c.fill(); } }); p.wash(m, pig.copper, { k: 0.8 }).cover(m, 0.7).cover(q, 0.7).cover(tip, 0.95).glow(m, 0.22).glow(q, 0.22).glow(tip, 1); } p.line([a], pig.copper, { w: 0.9 }).line(rays2, pig.copper, { w: 0.8, closed: false, side: 0 }); } };

const icoTeeth = { name: 'Second row of teeth', box: [-40, -26, 40, 30], seed: 49, paint(p) {
  const gum = spline([[-32, 8], [-14, 14], [8, 14], [30, 6], [35, 14], [24, 24], [0, 28], [-24, 25], [-35, 17]], true, 2), back = [], front = []; for (let i = 0; i < 7; i++) back.push(tooth(-25 + i * 8.4, 9 + Math.sin(i * 0.52) * 4, 15 + (i % 3) * 4, -1.62 + i * 0.03, 2.5)); for (let i = 0; i < 6; i++) front.push(tooth(-21 + i * 8.6, 16 + Math.sin(i * 0.6) * 3, 12 + ((i + 1) % 3) * 4, -1.62 + i * 0.03, 2.7));
  p.shadow(fill(gum, ...back), { dx: 2.4, dy: 3.6, r: 2, k: 0.34 }); teeth(p, back); teeth(p, front); const g0 = p.mask(fill(gum)); p.cover(g0, 0.96); if (!p.sketch) { p.lift(g0, 1); const g = p.brushed(fill(gum), { wander: 0.7 }); p.relief(g, 6, 1).light(); p.wash(g, pig.orchil, { k: 0.55, vary: 1, edge: 0.6 }).wash(g, pig.pink, { k: 0.3, edge: 0 }).glaze(g, [[pig.redochre, 0.42, 0.7, 0.4], [pig.bistre, 0.6, 1, 0.45]]).strokes(g, pig.bistre, { n: 500, len: 5, w: 0.34, k: 0.55, where: (s) => smooth(0.4, 0.8, s) }).shine(g, 0.9, 0.7, 0.5); } p.line([gum], pig.bistre, { w: 0.7, k: 0.95, side: 0.6 }); } };
const icoSkin = { name: 'Thicker skin', box: [-40, -26, 40, 30], seed: 51, paint(p) {
  const top = spline([[-33, -8], [-18, -16], [2, -18], [20, -15], [34, -5], [20, 3], [0, 6], [-20, 2]], true, 2), side = spline([[-33, -8], [-20, 2], [0, 6], [20, 3], [34, -5], [33, 9], [19, 19], [0, 23], [-19, 18], [-32, 7]], true, 2), L1 = spline([[-32.6, -2], [-20, 8], [0, 12], [20, 9], [33.6, 0]], false, 2), L2 = spline([[-32.3, 3], [-19, 14], [0, 18], [19, 15], [33.2, 5]], false, 2), bumps = [], r = rng(3); for (let i = 0; i < 22; i++) { const a = r() * 6.3, q = Math.sqrt(r()); bumps.push(oval(1 + Math.cos(a) * q * 27, -6 + Math.sin(a) * q * 8, 2.6, 1.7, { seed: i + 1 })); }
  p.shadow(fill(side, top), { dx: 2.4, dy: 3.6, r: 2, k: 0.36 }); p.cover(p.mask(fill(side, top)), 0.95); if (!p.sketch) { const t = p.brushed(fill(top), { wander: 0.6 }), s = minus(p.brushed(fill(side), { wander: 0.6 }), t), b = p.mask(fill(...bumps)); p.relief(t, 5, 0.6).relief(b, 1.8, 1.2).relief(s, 5, 0.4).light(); p.wash(t, pig.umber, { k: 0.5, vary: 1 }).wash(t, pig.azurite, { k: 0.4, vary: 1.6 }).wash(s, pig.pink, { k: 0.45, vary: 1 }).wash(s, pig.leadtin, { k: 0.5, vary: 1, edge: 0 }); p.wash(p.mask((c) => band(L1, 4)(c)), pig.orchil, { k: 0.36, vary: 1.2 }); p.glaze(t, [[pig.slate, 0.42, 0.75, 0.45], [pig.bistre, 0.6, 1, 0.45]]).glaze(s, [[pig.redochre, 0.45, 0.85, 0.4]]); p.strokes(s, pig.redochre, { n: 400, len: 4, w: 0.36, k: 0.6, dir: () => 1.5, bend: 0, jit: 0.1, where: () => 0.6 }).strokes(t, pig.bistre, { n: 420, len: 4, w: 0.34, k: 0.55, where: (q) => smooth(0.4, 0.8, q) }).shine(t, 0.92, 0.6, 0.45); }
  p.line([side, top], pig.bistre, { w: 0.65, k: 0.95 }).line([L1, L2], pig.bistre, { w: 0.5, k: 0.8, closed: false }).line(bumps, pig.bistre, { w: 0.42, k: 0.7 }); } };
const icoEye = { name: 'Better night eyes', box: [-40, -26, 40, 30], seed: 53, paint(p) {
  const lid = spline([[-34, 2], [-20, -13], [0, -19], [21, -13], [35, 2], [20, 16], [0, 22], [-20, 16]], true, 2), b = oval(0, 1.5, 17.5, 17, { seed: 2, jit: 0.02 }), pup = oval(0, 1.5, 13, 12.8, { seed: 5, jit: 0.03 }), fold = spline([[-34, -5], [-20, -19], [0, -25], [22, -19], [36, -4]], false, 2);
  p.shadow(fill(lid), { dx: 2.4, dy: 3.6, r: 2, k: 0.34 }); p.cover(p.mask(fill(lid)), 0.95); if (!p.sketch) { const l = p.brushed(fill(lid), { wander: 0.6 }), i = p.mask(fill(b)), h = p.mask(fill(pup)); p.relief(l, 7, 0.6).relief(i, 8, 0.8).light(); p.wash(minus(l, i), pig.smalt, { k: 0.34, vary: 1, edge: 0.8 }).glaze(minus(l, i), [[pig.warmgrey, 0.42, 0.8, 0.6]]); p.wash(i, pig.leadtin, { k: 0.9 }).wash(i, pig.ochre, { k: 0.8, vary: 1, edge: 1.2 }).strokes(i, pig.bistre, { n: 320, len: 5, w: 0.42, k: 0.7, dir: (x, y) => Math.atan2(y - 1.5, x), bend: 0, jit: 0.05, where: () => 0.8 }); p.body(h, 1, pig.lamp, 1.15).wash(h, pig.azurite, { k: 1.1, vary: 1, edge: 0, by: p.blur(p.mask(fill(oval(3, 7, 8, 5))), 3).map((v) => 1 - v) }).body(p.mask(fill(oval(-5, -4.5, 3.6, 2.6, { rot: -0.6 }), oval(6, 8, 1.7, 1.1))), 1); }
  p.line([lid], pig.bistre, { w: 0.85, k: 1, side: 0.3 }).line([b, pup], pig.bistre, { w: 0.6, k: 1 }).line([fold], pig.bistre, { w: 0.7, k: 0.8, closed: false, taper: 1 }); } };

// three things the shallows ask for
const small = (draw, seed) => ({ name: '', box: [-17, -17, 17, 17], seed, paint: draw });
const sun = small((p) => { const d = oval(0, 0, 7.6, 7.4, { seed: 3 }), R = Array.from({ length: 12 }, (_, i) => { const a = i * 0.5236, l = i % 2 ? 13 : 15.4, w = 0.13; return spline([[Math.cos(a - w) * 9, Math.sin(a - w) * 9], [Math.cos(a + (i % 2) * 0.16) * l, Math.sin(a + (i % 2) * 0.16) * l], [Math.cos(a + w) * 9, Math.sin(a + w) * 9]], true, 1); }); if (!p.sketch) { const m = p.mask(fill(d)), r = p.mask(fill(...R)); p.relief(m, 4, 0.8).light(); p.wash(m, pig.leadtin, { k: 1 }).wash(m, pig.ochre, { k: 0.4, edge: 1.2 }).glaze(m, [[pig.redochre, 0.45, 0.85, 0.4]]).wash(r, pig.redochre, { k: 0.5, edge: 0.4, er: 0.8 }); } p.line([d, ...R], pig.bistre, { w: 0.5, k: 0.9 }).line([ell(-2.7, -1, 1.2, 0.8, 3.3, 6.1, 4), ell(2.7, -1, 1.2, 0.8, 3.3, 6.1, 4), ell(0, 1.6, 2.6, 2, 0.4, 2.7, 6), [[0, -1], [-0.6, 1.4], [0.4, 1.6]]], pig.bistre, { w: 0.5, k: 0.9, closed: false, side: 0 }); }, 55);
const shrimp = small((p) => { const b = spline([[-11, -6], [-4, -10], [5, -8], [11, 0], [10, 9], [5, 13], [5, 9], [6, 3], [1, -2], [-5, -2]], true, 1.5), legs = [[-3, -2], [0, -1.6], [2.6, 0], [4.6, 2.4], [5.4, 5.4]].map(([x, y]) => spline([[x, y], [x - 2.4, y + 3.6], [x - 1.8, y + 6.4]], false, 1)), an = [[[-11, -6], [-15, -11], [-12, -15]], [[-11, -6], [-16, -5], [-16, 1]]].map((q) => spline(q, false, 1)), seg = [[[-1, -9.4], [-2, -2.2]], [[4, -8.2], [1.4, -1.6]], [[8, -5], [4.4, 0.6]], [[10.8, -0.4], [6, 3.4]], [[11, 4.6], [6, 6.4]]]; if (!p.sketch) { const m = p.brushed(fill(b), { wander: 0.4 }); p.relief(m, 4, 1).light(); p.wash(m, pig.redochre, { k: 0.42, vary: 1, edge: 0.7, er: 1 }).wash(m, pig.pink, { k: 0.4 }).glaze(m, [[pig.redochre, 0.45, 0.85, 0.5]]).shine(m, 0.92, 0.6, 0.4); } p.cover(p.mask(fill(b)), 0.9).line([b], pig.bistre, { w: 0.55, k: 0.9 }).line([...legs, ...an, ...seg], pig.bistre, { w: 0.45, k: 0.85, closed: false }).dots([[-8, -6.6, 1]], pig.lamp, { k: 1.2 }); }, 57);
const claw = small((p) => { const a = spline([[-13, 12], [-12, 2], [-6, -6], [4, -12], [13, -12], [7, -7], [3, -2], [8, -4], [14, -3], [9, 3], [3, 7], [-4, 14]], true, 1.5), th = [[4, -5.6], [1.2, -2.6], [7.6, -6.8]].map(([x, y]) => [[x, y], [x + 0.6, y + 2]]); if (!p.sketch) { const m = p.mask(fill(a)); p.relief(m, 4, 1).light(); p.wash(m, pig.slate, { k: 0.5 }).wash(m, pig.redochre, { k: 0.3 }).glaze(m, [[pig.bistre, 0.45, 0.85, 0.5]]); } p.line([a], pig.bistre, { w: 0.6, k: 0.9 }).line([...th, ...[[[-9, 4], [-4, 8]], [[-6, 0], [-1, 5]]]], pig.bistre, { w: 0.5, closed: false }); }, 59);

export const beast = { trunk, back: ribbon(-1, 14, 182, 27, 11, 17), keel: ribbon(1, 88, 184, 17, 12, 10), tail, head, maw, jaw, fin, gill, ball, iris: iris(false), irisBig: iris(true), lids, shut, stalk, lamp, reef, teeth2, hide, ringed, icoTeeth, icoSkin, icoEye, sun, shrimp, claw };
export const lights = Object.fromEntries(Object.entries(beast).map(([k, p]) => [k, { lum: p.lum, lamp: p.lamp || p.lum }]));
