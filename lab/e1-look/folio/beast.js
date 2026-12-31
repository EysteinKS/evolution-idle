// Species 14, the lantern-jawed drifter, painted from life in separate pieces that share one set of coordinates,
// so that they can be hung on the body and moved. Units are CSS pixels at full size.
import { pig, spline, oval, fill, band, rng, lerp, smooth } from './paint.js';
import { ell, minus, both } from './parts.js';

const BODY = [[-112, 11], [-115, -1], [-109, -15], [-100, -27], [-87, -42], [-68, -51], [-48, -49], [-16, -59], [20, -56], [58, -41], [92, -24], [118, -12], [129, -9], [129, 9], [112, 13], [88, 23], [58, 41], [24, 59], [-10, 70], [-42, 69], [-64, 58], [-71, 45], [-65, 34], [-78, 27], [-93, 22], [-104, 19]];
const JAW = [[-56, 33], [-80, 38], [-101, 37], [-122, 30], [-137, 18], [-147, 22], [-149, 40], [-136, 57], [-110, 67], [-82, 70], [-56, 68], [-44, 52]];
const outline = spline(BODY, true, 3), jawline = spline(JAW, true, 3);
const tooth = (x, y, l, a, w = 2.4) => { const c = Math.cos(a), s = Math.sin(a), q = l * 0.16; return spline([[x - s * w, y + c * w], [x + c * l * 0.5 - s * w * 0.62 + q * s * 0.3, y + s * l * 0.5 + c * w * 0.62], [x + c * l, y + s * l], [x + c * l * 0.5 + s * w * 0.5, y + s * l * 0.5 - c * w * 0.5], [x + s * w, y - c * w]], true, 1.5); };
/** Teeth are nearly the paper itself: a warm root, one shadow, a hard edge. */
const teeth = (p, list) => { const f = fill(...list), m = p.mask(f); p.cover(m, 0.97); if (!p.sketch) { p.body(m, 0.96); p.wash(m, pig.leadtin, { k: 0.3, edge: 0.6, er: 1 }).wash(p.mask((c) => { c.translate(1.1, 0.7); c.beginPath(); c.fill(); }), pig.ochre, { k: 0.1 }); p.strokes(m, pig.umber, { n: 200, len: 4, w: 0.4, k: 0.5, dir: () => 1.5, bend: 0, jit: 0.15, where: () => 0.35 }); } p.line(list, pig.bistre, { w: 0.6, k: 0.95, side: 0.6 }); };
/** 0 at the back, 1 at the belly, column by column. */
const height = (p, m) => { const { w, h } = p, o = new Float32Array(w * h), T = new Float32Array(w), B = new Float32Array(w); for (let x = 0; x < w; x++) { let a = -1, b = 0; for (let y = 0; y < h; y++) if (m[y * w + x] > 0.5) { if (a < 0) a = y; b = y; } T[x] = a; B[x] = b; } for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (T[x] >= 0) o[i] = Math.max(0, Math.min(1, (y - T[x]) / (B[x] - T[x] + 1))); return o; };
const rays = (root, tips, bend = 0) => tips.map(([x, y]) => { const mx = (root[0] + x) / 2 + (y - root[1]) * bend, my = (root[1] + y) / 2 - (x - root[0]) * bend; return spline([root, [mx, my], [x, y]], false, 3); });

const body = {
  name: 'Body', box: [-126, -72, 140, 92], seed: 3,
  paint(p) {
    const r = rng(17), warts = [], spots = [], gillfold = spline([[-44, -30], [-31, -14], [-28, 8], [-36, 30], [-50, 44]], false, 2), brow = spline([[-112, -10], [-104, -26], [-90, -39], [-70, -44], [-56, -36]], false, 2), lip = spline([[-112, 11], [-104, 16], [-92, 19], [-78, 24], [-66, 31], [-61, 38]], false, 2);
    const folds = [[[-58, 60], [-34, 57], [-10, 61]], [[-30, 44], [-6, 50], [22, 46]], [[-22, 58], [6, 57], [30, 50]], [[34, 34], [54, 32], [72, 27]], [[-64, 46], [-52, 52], [-38, 52]], [[-66, 26], [-58, 34], [-60, 44]]].map((q) => spline(q, false, 2));
    for (let i = 0; i < 60; i++) { const x = -44 + r() * 150, y = lerp(-54, -22, r()) + Math.abs(x) * 0.12; warts.push([x, y, 0.8 + r() * 1.5]); }
    for (let i = 0; i < 26; i++) { const x = -40 + r() * 150, k = 1 - Math.max(0, x) / 180; spots.push(oval(x, (-34 + r() * 44) * k, (3 + r() * 6.5) * k, (2.4 + r() * 4) * k, { seed: i + 2, jit: 0.2, rot: r() })); }
    p.shadow(fill(outline), { dx: 4, dy: 9, r: 5, k: 0.34 });
    if (!p.sketch) {
      const b = p.brushed(fill(outline), { dx: 0.8, dy: -0.4, wander: 1.2 }), t = height(p, b), line = (a, w) => p.mask((c) => a.forEach((q) => band(q, w)(c)));
      p.relief(b, 26, 0.62).relief(both(p.mask(fill(oval(-50, 12, 24, 24))), b), 9, 0.42).relief(both(p.mask(fill(oval(-14, 40, 46, 26))), b), 14, 0.3).relief(line([brow], 6), 3, 0.7).relief(line([gillfold], 3.4), 2.4, -1).relief(line(folds, 2.6), 2, -0.9).relief(line([lip], 5), 2.4, 0.8).relief(p.mask((c) => { for (const [x, y, q] of warts) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } }), 1.2, 1).light({ limb: 0.75, soft: 0.6 });
      const back = t.map((v) => smooth(0.62, 0.02, v)), belly = t.map((v) => smooth(0.5, 0.95, v)), mid = t.map((v) => smooth(0.15, 0.4, v) * smooth(0.95, 0.55, v));
      p.wash(b, pig.leadtin, { k: 0.3, vary: 1, edge: 0.2 }).wash(b, pig.ochre, { k: 0.42, vary: 1.1, f: 0.5, edge: 0.5, er: 3, by: mid });
      p.wash(b, pig.umber, { k: 0.5, vary: 0.9, f: 0.6, edge: 0.7, er: 4, by: back, tide: 0.5 }).wash(b, pig.azurite, { k: 0.4, vary: 1.7, f: 0.45, edge: 0.4, er: 4, by: back, tide: 0.6 });
      p.wash(b, pig.pink, { k: 0.3, vary: 1.4, f: 0.5, edge: 0.6, er: 4, by: belly }).wash(both(p.blur(p.mask(fill(oval(-52, 14, 18, 15))), 6), b), pig.madder, { k: 0.2, vary: 1.5, edge: 0 }).wash(line([lip], 6), pig.madder, { k: 0.3, vary: 1.2, edge: 0.4, er: 1.4 });
      const sp = both(p.brushed(fill(...spots), { wander: 1 }), b); p.wash(sp, pig.bistre, { k: 0.26, vary: 1.4, edge: 1.4, er: 1.6 }).wash(sp, pig.indigo, { k: 0.12, vary: 1.5, edge: 0.6 });
      p.glaze(b, [[pig.umber, 0.44, 0.72, 0.26, 0.8], [pig.slate, 0.56, 0.86, 0.3, 0.9], [pig.bistre, 0.74, 1, 0.3]]);
      p.strokes(b, pig.bistre, { n: 3600, len: 8, w: 0.34, k: 0.52, jit: 0.16, where: (s) => smooth(0.42, 0.85, s) * 0.85 + 0.05 });
      p.strokes(b, pig.indigo, { n: 1500, len: 5, w: 0.4, k: 0.42, turn: 1.35, jit: 0.25, where: (s, x, y) => smooth(6, -44, y) * 0.5 });
      p.strokes(b, pig.redochre, { n: 900, len: 5, w: 0.4, k: 0.42, turn: 1.2, jit: 0.3, where: (s, x, y) => smooth(10, 50, y) * 0.5 });
      p.rim(b, 4, 0.4).shine(b, 0.9, 0.5, 0.22);
      p.body(p.mask((c) => { const q = rng(9); c.beginPath(); for (let i = 0; i < 34; i++) { const x = -40 + q() * 130, y = -40 + Math.abs(x + 6) * 0.2 + q() * 12; c.moveTo(x, y); c.lineTo(x + 3 + q() * 5, y + 0.8 + q()); } for (const [x, y, z] of warts) { c.moveTo(x - z * 0.5, y - z * 0.4); c.lineTo(x - z * 0.2, y - z * 0.6); } c.lineWidth = 0.7; c.stroke(); }), 0.7);
      p.cover(p.mask(fill(outline)), 0.97);
    } else p.cover(p.mask(fill(outline)), 0.97);
    p.line([outline.filter(([x]) => x < 128)], pig.bistre, { w: 0.78, k: 0.95, side: 0.7, press: 0.8, closed: false, twice: 0.5 });
    p.line([gillfold, ...folds, brow], pig.bistre, { w: 0.62, k: 0.85, closed: false, taper: 1 }).line([lip], pig.bistre, { w: 0.7, k: 0.9, closed: false });
    p.line([[[-106, -7], [-103.5, -9.5], [-101, -7.5]], [[-108, -2], [-106, -3.6], [-104, -2]]].map((q) => spline(q, false, 1)), pig.bistre, { w: 0.9, closed: false });
    p.line(Array.from({ length: 19 }, (_, i) => { const x = -20 + i * 7.6, y = -8 - Math.sin(i * 0.16) * 6 + i * 0.3; return [[x, y], [x + 3, y + 0.3]]; }), pig.bistre, { w: 0.8, k: 0.75, closed: false, side: 0 });
    // the stalk runs out into the tail fin without an edge
    const end = p.blur(p.mask((c) => c.fillRect(123, -40, 40, 80)), 4.5); p.lift(end, 1, true); for (let i = 0; i < end.length; i++) p.C[i] *= 1 - end[i];
    teeth(p, [[-108, 16, 11, 1.75], [-101, 18, 8, 1.6], [-94, 20.5, 12, 1.72], [-86, 23, 7, 1.55], [-79, 26, 9, 1.7]].map((q) => tooth(...q)));
  },
};

const maw = {
  name: 'Mouth', box: [-150, 0, -40, 72], seed: 5,
  paint(p) {
    const q = spline([[-52, 30], [-88, 14], [-116, 4], [-138, 18], [-134, 38], [-100, 50], [-60, 50]], true, 3); if (p.sketch) return;
    const m = p.brushed(fill(q), { wander: 0.7 }); p.relief(m, 9, -0.7).light(); p.wash(m, pig.madder, { k: 0.9, vary: 0.8, edge: 0.3 }).wash(m, pig.bistre, { k: 0.9, vary: 0.8 }).glaze(m, [[pig.lamp, 0.4, 0.8, 0.4]]);
    p.strokes(m, pig.madder, { n: 260, len: 8, w: 0.7, k: 0.5, dir: () => 0.25, bend: 0, where: () => 0.6 }); p.cover(m, 1);
  },
};

const jaw = {
  name: 'Jaw', box: [-164, -10, -36, 86], seed: 7,
  paint(p) {
    const lip = spline([[-58, 37], [-80, 41], [-101, 40.5], [-121, 34], [-136, 22], [-144, 24]], false, 2), r = rng(5), pits = Array.from({ length: 26 }, () => [-140 + r() * 80, 46 + r() * 18, 0.5 + r() * 0.8]), folds = [[[-140, 38], [-128, 47], [-112, 51]], [[-84, 58], [-70, 60], [-56, 56]], [[-96, 63], [-80, 65], [-64, 63]]].map((q) => spline(q, false, 2));
    const T = [[-139, 21, 19, -1.7, 2.9], [-131, 26, 13, -1.45, 2.5], [-123.5, 30.5, 21, -1.62, 3], [-115, 34, 11, -1.4, 2.3], [-107, 37, 15, -1.55, 2.5], [-98, 38.5, 9, -1.45, 2.1], [-89, 39.5, 12, -1.6, 2.2], [-80, 39.5, 7, -1.5, 2]].map((q) => tooth(...q));
    teeth(p, T); p.shadow(fill(jawline), { dx: 3, dy: 8, r: 4, k: 0.34 });
    const m0 = p.mask(fill(jawline)); p.cover(m0, 0.97);
    if (!p.sketch) {
      p.lift(m0, 1); const b = p.brushed(fill(jawline), { wander: 1 }), line = (a, w) => p.mask((c) => a.forEach((q) => band(q, w)(c)));
      p.relief(b, 14, 0.85).relief(both(line([lip], 6), b), 2.6, 0.9).relief(line(folds, 2.4), 2, -0.8).light({ limb: 0.8, soft: 0.6 });
      p.wash(b, pig.leadtin, { k: 0.26, vary: 1, edge: 0.2 }).wash(b, pig.ochre, { k: 0.26, vary: 1.4, f: 0.5, edge: 0.6, er: 3 }).wash(b, pig.pink, { k: 0.26, vary: 1.4, edge: 0.4 }).wash(both(line([lip], 6), b), pig.madder, { k: 0.38, vary: 1.1, edge: 0.5, er: 1.2 });
      p.wash(both(p.blur(p.mask(fill(oval(-138, 42, 16, 18))), 7), b), pig.azurite, { k: 0.34, vary: 1.6, edge: 0 });
      p.glaze(b, [[pig.redochre, 0.42, 0.7, 0.24], [pig.umber, 0.52, 0.85, 0.4], [pig.slate, 0.72, 1, 0.35]]);
      p.strokes(b, pig.bistre, { n: 1700, len: 7, w: 0.34, k: 0.58, jit: 0.15, where: (s) => smooth(0.42, 0.85, s) * 0.9 + 0.05 });
      p.rim(b, 3.6, 0.45).shine(b, 0.9, 0.6, 0.35);
    }
    p.line([jawline], pig.bistre, { w: 0.8, k: 0.95, side: 0.75, press: 0.8, twice: 0.5 }).line([lip, ...folds], pig.bistre, { w: 0.6, k: 0.85, closed: false, taper: 1 }).dots(pits, pig.bistre, { k: 0.6 });
  },
};

const tail = {
  name: 'Tail', box: [100, -66, 186, 66], seed: 9,
  paint(p) {
    const out = spline([[106, -13], [131, -20], [150, -46], [170, -60], [172, -44], [164, -22], [160, -4], [165, 16], [174, 40], [170, 58], [150, 46], [131, 21], [106, 14]], true, 3), tips = Array.from({ length: 15 }, (_, i) => { const t = i / 14, y = lerp(-54, 54, t); return [lerp(169, 160, 1 - Math.abs(t - 0.5) * 2) - 2, y]; }), R = rays([118, 0], tips, 0).map((q, i) => q.map(([x, y]) => [x, y + Math.sin((x - 118) * 0.05) * (i - 7) * 0.8]));
    p.shadow(fill(out), { dx: 3, dy: 7, r: 3, k: 0.28 });
    if (!p.sketch) {
      const b = p.brushed(fill(out), { wander: 1.6 }); p.relief(b, 8, 0.5).relief(both(p.mask((c) => R.forEach((q) => band(q, 2.2)(c))), b), 1.4, 0.8).light({ limb: 0.6, soft: 0.5 });
      p.wash(b, pig.azurite, { k: 0.4, vary: 1.3, f: 0.6, edge: 1, er: 3, tide: 0.6 }).wash(b, pig.ochre, { k: 0.3, vary: 1.6, f: 0.5, edge: 0 }).wash(both(p.blur(p.mask(fill(oval(172, -52, 15, 15), oval(174, 50, 15, 16))), 5), b), pig.madder, { k: 0.4, vary: 1.2, edge: 0 });
      p.glaze(b, [[pig.slate, 0.42, 0.75, 0.4], [pig.umber, 0.6, 1, 0.4]]).strokes(b, pig.indigo, { n: 900, len: 9, w: 0.34, k: 0.6, dir: (x, y) => Math.atan2(y, x - 112), bend: 0, jit: 0.08, where: (s) => 0.25 + smooth(0.4, 0.8, s) * 0.6 });
    }
    p.cover(p.mask(fill(out)), 0.9).line(R, pig.bistre, { w: 0.55, k: 0.8, closed: false, side: 0.3 }).line([out], pig.bistre, { w: 0.65, k: 0.9, side: 0.6, press: 0.9 });
  },
};

const dorsal = {
  name: 'Back fin', box: [-16, -102, 116, -4], seed: 11,
  paint(p) {
    const base = [[-4, -52], [14, -52], [32, -48], [50, -41], [67, -33], [84, -25], [100, -17]], tip = [[0, -80], [22, -93], [44, -90], [64, -76], [81, -60], [97, -45], [108, -30]], R = base.map((b, i) => spline([b, [(b[0] + tip[i][0]) / 2 + 1, (b[1] + tip[i][1]) / 2], tip[i]], false, 2)), web = []; tip.forEach((t, i) => { web.push(t); if (i < tip.length - 1) { const n = tip[i + 1], b = base[i + 1]; web.push([(t[0] + n[0]) / 2 + (b[0] - n[0]) * 0.25, (t[1] + n[1]) / 2 + 6.5]); } });
    const out = [...spline([base[0], ...web, base.at(-1)], false, 2), [102, -6], [4, -30]];
    if (!p.sketch) {
      const b = p.brushed(fill(out), { wander: 1.1 }); p.relief(b, 6, 0.4).relief(p.mask((c) => R.forEach((q) => band(q, 2)(c))), 1.2, 1).light({ limb: 0.6, soft: 0.4 });
      p.wash(b, pig.ochre, { k: 0.4, vary: 1.2, f: 0.6, edge: 0.9, er: 2.4 }).wash(b, pig.madder, { k: 0.26, vary: 1.8, f: 0.4, edge: 1, er: 3 }).glaze(b, [[pig.umber, 0.44, 0.8, 0.4]]);
      const bars = both(p.brushed((c) => { for (let k = 0; k < 3; k++) band(spline(base.map((q, i) => [lerp(q[0], tip[i][0], 0.3 + k * 0.24), lerp(q[1], tip[i][1], 0.3 + k * 0.24)]), false, 3), 3)(c); }, { wander: 1.2 }), b); p.wash(bars, pig.bistre, { k: 0.3, vary: 1.6, edge: 0.6 });
      p.strokes(b, pig.bistre, { n: 700, len: 6, w: 0.32, k: 0.5, dir: () => -1.4, bend: 0, jit: 0.2, where: (s) => 0.2 + smooth(0.4, 0.8, s) * 0.5 });
    }
    p.cover(p.mask(fill(out)), 0.86).line(R, pig.bistre, { w: 0.9, k: 0.95, closed: false, taper: 2 }).line([out.slice(0, -3)], pig.bistre, { w: 0.5, k: 0.85, closed: false, press: 0.9 });
  },
};

// a fin that is nearly a hand. The far one is the same painting, smaller.
const fin = {
  name: 'Fin', box: [-34, 20, 62, 106], seed: 13,
  paint(p) {
    const tips = [[-22, 62], [-10, 82], [10, 94], [32, 92], [50, 78]], root = [-6, 32], R = rays(root, tips, 0.08), web = []; tips.forEach((t, i) => { web.push(t); const n = tips[i + 1]; if (n) web.push([lerp((t[0] + n[0]) / 2, root[0], 0.2), lerp((t[1] + n[1]) / 2, root[1], 0.2)]); });
    const out = spline([[-16, 34], [-22, 48], ...web, [40, 58], [20, 40], [6, 27], [-8, 24]], true, 2);
    p.shadow(fill(out), { dx: 4, dy: 6, r: 2.6, k: 0.4 });
    if (!p.sketch) {
      const b = p.brushed(fill(out), { wander: 0.9 }); p.relief(b, 8, 0.55).relief(both(p.mask((c) => R.forEach((q) => band(q, 3.6)(c))), b), 2, 1).light({ limb: 0.7, soft: 0.5 });
      p.wash(b, pig.ochre, { k: 0.45, vary: 1, edge: 0.7, er: 2.4 }).wash(b, pig.redochre, { k: 0.24, vary: 1.8, f: 0.5, edge: 0.6 }).wash(both(p.blur(p.mask(fill(...tips.map(([x, y], i) => oval(x, y, 8, 8, { seed: i + 1 })))), 4), b), pig.madder, { k: 0.36, vary: 1, edge: 0 });
      p.glaze(b, [[pig.umber, 0.42, 0.72, 0.42], [pig.slate, 0.62, 1, 0.4]]);
      const bars = both(p.brushed((c) => { for (let k = 0; k < 4; k++) band(spline(tips.map((q) => [lerp(root[0], q[0], 0.4 + k * 0.16), lerp(root[1], q[1], 0.4 + k * 0.16)]), false, 3), 2.6)(c); }, { wander: 1.1 }), b); p.wash(bars, pig.bistre, { k: 0.26, vary: 1.6, edge: 0.6 });
      p.strokes(b, pig.bistre, { n: 1000, len: 7, w: 0.32, k: 0.55, dir: (x, y) => Math.atan2(y - root[1], x - root[0]), bend: 0, jit: 0.12, where: (s) => 0.15 + smooth(0.4, 0.8, s) * 0.7 }).shine(b, 0.93, 0.5, 0.3);
    }
    p.cover(p.mask(fill(out)), 0.93).line(R, pig.bistre, { w: 0.7, k: 0.85, closed: false, taper: 2 }).line([out], pig.bistre, { w: 0.7, k: 0.95, side: 0.7, press: 0.8 });
  },
};

const foot = {
  name: 'Foot', box: [-60, 52, -14, 100], seed: 15,
  paint(p) {
    const out = spline([[-46, 60], [-48, 70], [-53, 78], [-56, 86], [-52, 89], [-47, 83], [-45, 91], [-40, 94], [-38, 86], [-34, 92], [-28, 92], [-30, 83], [-24, 86], [-20, 82], [-26, 76], [-30, 68], [-30, 60]], true, 1.5);
    p.shadow(fill(out), { dx: 2, dy: 4, r: 1.8, k: 0.36 });
    if (!p.sketch) { const b = p.brushed(fill(out), { wander: 0.6 }); p.relief(b, 5, 1).light({ limb: 0.8, soft: 0.5 }); p.wash(b, pig.pink, { k: 0.5, vary: 1, edge: 0.7, er: 1.6 }).wash(b, pig.ochre, { k: 0.24, vary: 1.4, edge: 0 }).glaze(b, [[pig.redochre, 0.42, 0.7, 0.36], [pig.umber, 0.58, 0.95, 0.42]]).strokes(b, pig.bistre, { n: 420, len: 4.5, w: 0.32, k: 0.55, where: (s) => smooth(0.4, 0.8, s) }).shine(b, 0.92, 0.6, 0.4); }
    p.cover(p.mask(fill(out)), 0.96).line([out], pig.bistre, { w: 0.65, k: 0.95, side: 0.6 });
  },
};

// one plume of gill, drawn along +x, hung three times
const gill = {
  name: 'Gills', box: [-6, -24, 68, 24], seed: 17,
  paint(p) {
    const stem = spline([[0, 0], [18, -2], [38, -1], [60, 4]], false, 2), r = rng(6), hair = []; for (let i = 0; i < 74; i++) { const u = 0.06 + (i / 74) * 0.93, q = stem[Math.floor(u * (stem.length - 1))], s = i % 2 ? 1 : -1, l = (18 * Math.sin(Math.PI * (0.12 + u * 0.82)) + 2) * (0.62 + r() * 0.6), a = s * (1.0 - u * 0.52 + (r() - 0.5) * 0.24), c = (r() - 0.3) * 0.5 * s; hair.push(spline([q, [q[0] + Math.cos(a) * l * 0.55, q[1] + Math.sin(a) * l * 0.55], [q[0] + Math.cos(a - c) * l, q[1] + Math.sin(a - c) * l]], false, 2)); }
    const f = (c) => { hair.forEach((q, i) => band(q, 1.1 + (i % 3) * 0.25)(c)); band(stem, 3.4)(c); };
    p.shadow(f, { dx: 2, dy: 4.4, r: 1.8, k: 0.34 });
    if (!p.sketch) { const m = p.mask(f), root = p.blur(p.mask(fill(oval(6, 0, 20, 12))), 7), body = p.blur(p.mask(fill(oval(34, 0, 28, 13))), 4); p.wash(body, pig.madder, { k: 0.24, vary: 1.4, edge: 0 }); p.relief(m, 1.3, 1).light({ limb: 0.6, soft: 0.4 }); p.wash(m, pig.madder, { k: 0.66, vary: 1.2, f: 0.8, edge: 0.4, er: 0.8 }).wash(m, pig.bistre, { k: 0.55, edge: 0, by: root }).glaze(m, [[pig.madder, 0.45, 0.75, 0.35], [pig.bistre, 0.62, 1, 0.28]]).shine(m, 0.94, 0.6, 0.35).cover(p.blur(p.mask(f), 1), 0.75); }
    p.line(p.sketch ? [stem, ...hair.filter((_, i) => i % 2)] : hair.filter((_, i) => i % 3 === 0), pig.madder, { w: 0.4, k: 1.3, closed: false, dy: 0.7, side: 0 }).line([stem.map(([x, y]) => [x, y + 1.5])], pig.bistre, { w: 0.6, k: 0.8, closed: false, taper: 2 });
  },
};

// the eye, in the order it is laid down: ball, iris, lids. (0,0) is the middle of the ball
const ball = {
  name: 'Eye', box: [-24, -24, 24, 24], seed: 19,
  paint(p) { const q = oval(0, 0, 18, 17.4, { seed: 2, jit: 0.02 }); p.cover(p.mask(fill(q)), 1); if (!p.sketch) { const m = p.mask(fill(q)); p.body(m, 0.8); p.relief(m, 9, 0.8).light(); p.wash(m, pig.smalt, { k: 0.24, edge: 1.6, er: 4, vary: 0.8 }).wash(m, pig.leadtin, { k: 0.18, vary: 1.4, edge: 0 }).glaze(m, [[pig.warmgrey, 0.4, 0.8, 0.6]]); } p.line([q], pig.bistre, { w: 0.8 }); },
};
const iris = (big) => ({
  name: 'Iris', box: [-17, -17, 17, 17], seed: 21,
  paint(p) {
    const q = oval(0, 0, 13, 12.6, { seed: 3, jit: 0.02 }), hole = big ? oval(0, 0, 10.6, 10.4, { seed: 5, jit: 0.02 }) : spline([[-6.4, 0], [-4.4, -4.6], [0, -5.8], [4.4, -4.6], [6.4, 0], [4.4, 4.8], [0, 6], [-4.4, 4.8]], true, 1); p.cover(p.mask(fill(q)), 1);
    if (!p.sketch) {
      const m = p.mask(fill(q)), h = p.mask(fill(hole)); p.relief(m, 6, -0.4).light({ limb: 0.2 }); p.wash(m, pig.leadtin, { k: 0.75, vary: 0.8, edge: 0.6, er: 2 }).wash(m, pig.ochre, { k: 0.75, vary: 1.2, f: 1.6, edge: 1.4, er: 2.6 }).wash(m, pig.redochre, { k: 0.34, vary: 1.2, edge: 0.4, er: 4 });
      p.strokes(m, pig.bistre, { n: 260, len: 5, w: 0.42, k: 0.75, dir: (x, y) => Math.atan2(y, x), bend: 0, jit: 0.06, where: () => 0.8 }).strokes(m, pig.madder, { n: 90, len: 4, w: 0.5, k: 0.6, dir: (x, y) => Math.atan2(y, x), bend: 0, jit: 0.08, where: () => 0.8 });
      p.body(h, 1, pig.lamp, 1.35).wash(h, pig.indigo, { k: 0.5, edge: 0 });
    }
    p.line([q], pig.bistre, { w: 1, k: 1.2 }).line([hole], pig.lamp, { w: 0.7, k: 1 });
  },
});
const LID = [[-21, 1], [-14, -9.5], [-1, -13.6], [12, -10.6], [20, -1], [13, 10], [0, 14.4], [-13, 10.6]];
const ring = (c, outer, hole) => { c.beginPath(); for (const q of [outer, hole]) { c.moveTo(...q[0]); for (const s of q) c.lineTo(...s); c.closePath(); } c.fill('evenodd'); };
const lids = {
  name: 'Lids', box: [-32, -30, 32, 32], seed: 23,
  paint(p) {
    const outer = oval(0, 0, 26, 24, { seed: 4, jit: 0.04 }), hole = spline(LID, true, 1.5), f = (c) => ring(c, outer, hole), folds = [[[-25, -7], [-14, -19], [3, -22], [19, -15]], [[-20, 13], [-6, 20.5], [10, 19.5], [21, 11]], [[-23, 6], [-26, 10], [-27, 14]]].map((q) => spline(q, false, 1.5));
    if (p.sketch) p.cover(p.mask(f), 0.8);
    else {
      const m = p.mask(f), t = p.mask((c) => { c.save(); band(hole, 7, true)(c); c.globalCompositeOperation = 'destination-out'; c.beginPath(); fill(hole)(c); c.restore(); });
      p.relief(m, 5, 0.6).relief(t, 2.6, 1).light({ limb: 0.7, soft: 0.5 });
      const soft = both(p.blur(p.mask(fill(oval(0, 0, 21.5, 19.5))), 2.4), m); p.cover(soft, 0.96); p.wash(soft, pig.umber, { k: 0.42, vary: 1, edge: 0 }).wash(soft, pig.azurite, { k: 0.3, vary: 1.5, edge: 0 }).wash(t, pig.pink, { k: 0.5, vary: 1, edge: 0.4 }).wash(t, pig.madder, { k: 0.16, vary: 1.4, edge: 0.3 });
      p.glaze(soft, [[pig.umber, 0.45, 0.8, 0.45], [pig.bistre, 0.65, 1, 0.45]]).strokes(soft, pig.bistre, { n: 700, len: 5, w: 0.32, k: 0.6, jit: 0.15, where: (s) => smooth(0.38, 0.8, s) * 0.9 + 0.08 }).shine(m, 0.9, 0.6, 0.4);
      const cast = p.mask((c) => { c.save(); c.beginPath(); fill(hole)(c); c.globalCompositeOperation = 'destination-out'; c.translate(1.2, 4.4); fill(hole)(c); c.restore(); }); p.wash(cast, pig.slate, { k: 0.7, edge: 0 });
      const gl = p.mask(fill(oval(-5, -5.4, 3.4, 2.5, { rot: -0.6, seed: 8 }), oval(5, 5.6, 1.5, 1, { rot: -0.6 }))); p.body(gl, 1).cover(gl, 1);
    }
    p.line([hole], pig.bistre, { w: 1, k: 1.15, side: -0.7 }).line(folds, pig.bistre, { w: 0.65, k: 0.85, closed: false, taper: 1 });
  },
};
const shut = {
  name: 'Lid', box: [-26, -20, 26, 20], seed: 25,
  paint(p) { const hole = spline(LID.map(([x, y]) => [x * 1.06, y * 1.08]), true, 1.5), m = p.mask(fill(hole)); p.cover(m, 1); if (p.sketch) return; p.relief(m, 9, 1).light({ limb: 0.6 }); p.wash(m, pig.umber, { k: 0.4, vary: 1 }).wash(m, pig.pink, { k: 0.4 }).wash(m, pig.azurite, { k: 0.2, vary: 1.4 }).glaze(m, [[pig.umber, 0.42, 0.8, 0.4]]).strokes(m, pig.bistre, { n: 420, len: 7, w: 0.34, k: 0.6, dir: (x) => x * 0.03, bend: 0, jit: 0.1, where: (s) => 0.3 + s * 0.4 }).shine(m, 0.92, 0.5, 0.3); p.line([spline([[-22, 2], [-12, 11], [0, 14.6], [13, 10.6], [21, 1]], false, 1.5)], pig.bistre, { w: 1.1, k: 1.2, closed: false }); },
};

// the lantern: a barbel from the chin, along +x, and the light it carries
const barbel = {
  name: 'Lantern', box: [-4, -6, 112, 6], seed: 27,
  paint(p) {
    const w = (x) => lerp(3, 0.9, Math.min(1, Math.max(0, x) / 104)), xs = Array.from({ length: 53 }, (_, i) => i * 2 - 2), out = [...xs.map((x) => [x, -w(x)]), ...xs.slice().reverse().map((x) => [x, w(x)])];
    p.shadow(fill(out), { dx: 1, dy: 3.4, r: 1.2, k: 0.34 });
    if (!p.sketch) { const b = p.mask(fill(out)); p.relief(b, 2.4, 1).light({ limb: 0.6, soft: 0.4 }); p.wash(b, pig.pink, { k: 0.6, vary: 1, edge: 0.6, er: 1 }).wash(b, pig.umber, { k: 0.3, vary: 1.4 }).glaze(b, [[pig.redochre, 0.42, 0.7, 0.4], [pig.bistre, 0.6, 1, 0.4]]); }
    p.cover(p.mask(fill(out)), 0.95).line([xs.map((x) => [x, -w(x)]), xs.map((x) => [x, w(x)])], pig.bistre, { w: 0.5, k: 0.95, closed: false, side: 0.6 }).line(Array.from({ length: 15 }, (_, i) => { const x = 6 + i * 6.6; return ell(x, 0, 1.1, w(x), -1.3, 1.3, 4); }), pig.bistre, { w: 0.42, k: 0.7, closed: false, side: 0 });
  },
};
const lamp = {
  name: 'Lantern', box: [-17, -10, 17, 32], seed: 29,
  paint(p) {
    const q = spline([[-3, 0], [-8.6, 6], [-10, 14], [-6, 22], [0, 25], [6.4, 21.6], [10, 13.6], [8.4, 5.6], [3, 0]], true, 1.5), cap = spline([[-4, 2.6], [-3.4, -3], [0, -5], [3.6, -3], [4.2, 2.6], [0, 4]], true, 1), veins = [[[0, 3], [-4, 10], [-3.4, 20]], [[0, 3], [4, 9], [4, 19]], [[0, 3], [0.4, 12], [0, 22]]].map((v) => spline(v, false, 1.5));
    p.shadow(fill(q), { dx: 2, dy: 3.4, r: 1.6, k: 0.3, p: pig.ochre });
    if (!p.sketch) { const m = p.brushed(fill(q), { wander: 0.5 }), k = p.mask(fill(cap)); p.relief(m, 6, 0.9).relief(k, 2, 1).light({ limb: 0.7 }); p.body(m, 0.7); p.wash(m, pig.leadtin, { k: 0.95, vary: 0.6, edge: 0.8, er: 2.6 }).wash(m, pig.ochre, { k: 0.3, vary: 1.2, edge: 1.6, er: 2 }).glaze(m, [[pig.ochre, 0.45, 0.75, 0.4], [pig.redochre, 0.62, 1, 0.4]]).wash(k, pig.madder, { k: 0.6 }).glaze(k, [[pig.bistre, 0.42, 0.8, 0.6]]); const h = p.mask(fill(oval(-1, 14, 3.6, 5.6))); p.body(p.blur(h, 1.4), 0.85); }
    p.cover(p.mask(fill(q, cap)), 0.95).line([q, cap], pig.bistre, { w: 0.65, k: 0.9, side: 0.7 }).line(veins, pig.redochre, { w: 0.45, k: 0.75, closed: false }).body(p.mask(fill(oval(-4.8, 8, 1.7, 2.6, { rot: 0.4 }))), 0.95);
  },
};
const glow = { name: 'Light', box: [-52, -52, 52, 52], seed: 31, paint(p) { if (p.sketch) return; const m = p.blur(p.mask(fill(oval(0, 0, 30, 29, { jit: 0.1 }))), 9); p.wash(m, pig.leadtin, { k: 0.62, vary: 1.2, f: 0.7, edge: 0, tide: 0.8, gran: 1.4 }); } };

// where it lives: a loose wash of warm shallow water over sand
export const shallows = (deep) => ({
  name: 'Warm shallows', box: [-176, -10 - 62 * deep, 176, 62], seed: 33,
  paint(p) {
    const d = 62 * deep, r = rng(12), sand = spline([[-168, 34], [-120, 25], [-64, 30], [-6, 23], [54, 30], [110, 22], [166, 31], [170, 44], [128, 50], [70, 47], [10, 53], [-60, 47], [-124, 52], [-164, 46]], true, 4), sea = spline([[-172, 14 - d * 0.7], [-128, 2 - d], [-70, 9 - d * 0.86], [-20, 1 - d * 0.7], [40, 8 - d * 0.62], [96, 0 - d * 0.8], [150, 9 - d], [172, 20 - d * 0.6], [168, 34], [60, 33], [-60, 33], [-168, 36]], true, 4), grass = [], stones = [[-98, 40, 7, 4.4], [-86, 43, 4, 2.6], [88, 39, 8, 4.6], [101, 42, 4.6, 3], [8, 45, 5, 3]].filter(() => deep > 0.4).map(([x, y, a, b], i) => oval(x, y, a, b, { seed: i + 3, jit: 0.12 }));
    for (const [x, n, u] of (deep > 0.4 ? [[-150, 8, 1], [-136, 5, 0.7], [142, 8, 1], [156, 5, 1.2], [66, 4, 0.5]] : [[-163, 6, 1], [161, 6, 1]])) for (let i = 0; i < n; i++) { const X = x + (r() - 0.5) * 15, h = (15 + r() * 21) * (1 + deep * 1.3 * u), b = (r() - 0.5) * h * 0.55, y = 36 + r() * 5; grass.push([spline([[X, y], [X + b * 0.1, y - h * 0.4], [X + b * 0.5, y - h * 0.78], [X + b * 1.2, y - h]], false, 2), 1.5 + r() * 1.6]); }
    if (!p.sketch) {
      const s = p.brushed(fill(sand), { wander: 3 }), w = p.brushed(fill(sea), { wander: 4, soft: 1.4 }), g = p.mask((c) => grass.forEach(([q, z]) => { band(q, z * 0.7)(c); band(q.slice(0, (q.length * 0.72) | 0), z)(c); })), t = p.mask(fill(...stones)), fade = p.mask((c) => { const q = c.createLinearGradient(0, -8 - d, 0, 34); q.addColorStop(0, 'rgba(0,0,0,.45)'); q.addColorStop(0.35, 'rgba(0,0,0,.7)'); q.addColorStop(1, '#000'); c.fillStyle = q; c.fillRect(-200, -100, 400, 200); });
      p.wash(w, pig.verdigris, { k: 0.24, vary: 1.7, f: 0.42, edge: 0.9, er: 3, tide: 1.2, by: fade }).wash(w, pig.smalt, { k: 0.3, vary: 1.7, f: 0.3, edge: 0.7, er: 3, tide: 0.8, by: fade }).wash(s, pig.leadtin, { k: 0.4, vary: 1, edge: 0.5, er: 2.4 }).wash(s, pig.ochre, { k: 0.24, vary: 1.8, f: 0.6, edge: 0.8, er: 2 });
      p.wash(g, pig.sap, { k: 0.6, vary: 1.2, edge: 0.2 }).wash(g, pig.copper, { k: 0.3, vary: 1.8, f: 0.5 }); p.lift(t, 0.8).relief(t, 3, 1).light(); p.wash(t, pig.warmgrey, { k: 0.7, vary: 1.2, edge: 0.6 }).glaze(t, [[pig.slate, 0.42, 0.8, 0.6]]);
      p.S = null; p.strokes(s, pig.umber, { n: 260, len: 9, w: 0.4, k: 0.4, dir: () => 0.03, bend: 0, jit: 0.08, where: () => 0.8 }).strokes(w, pig.azurite, { n: 150, len: 16, w: 0.36, k: 0.4, dir: () => 0.02, bend: 0, jit: 0.05, where: (q, x, y) => (y < 20 ? 0.5 : 0) });
    }
    p.line(stones, pig.bistre, { w: 0.55, k: 0.85 }).line(grass.map((q) => q[0]), pig.copper, { w: 0.42, k: 0.8, closed: false, taper: 1, dx: 0.6 }).dots(Array.from({ length: 70 }, () => [-160 + r() * 320, 32 + r() * 16, 0.4 + r() * 0.6]), pig.umber, { k: 0.6 });
  },
});

// earlier species: what is left of them, in brown and grey on chips of stone
const chip = (pts, draw, seed) => ({
  name: 'Fossil', box: [-32, -26, 34, 30], seed,
  paint(p) {
    const q = spline(pts, true, 3); p.shadow(fill(q), { dx: 2.4, dy: 3.6, r: 1.8, k: 0.4 }); const L = draw();
    if (!p.sketch) { const m = p.brushed(fill(q), { wander: 1 }), l = p.mask((c) => L.forEach(([s, w]) => band(s, w)(c))); p.relief(m, 5, 0.55).relief(l, 1.3, 1.1).light({ limb: 0.6, soft: 0.4 }); p.wash(m, pig.warmgrey, { k: 0.42, vary: 1.1, edge: 0.7, er: 2 }).wash(m, pig.ochre, { k: 0.2, vary: 1.8, f: 0.7, edge: 0 }).wash(l, pig.umber, { k: 0.5, vary: 1, edge: 0.4, er: 0.8 }).glaze(m, [[pig.slate, 0.44, 0.75, 0.4], [pig.bistre, 0.62, 1, 0.45]]).strokes(m, pig.bistre, { n: 420, len: 5, w: 0.32, k: 0.5, dir: () => -0.7, bend: 0, jit: 0.12, where: (s) => smooth(0.36, 0.8, s) + 0.06 }); }
    p.cover(p.mask(fill(q)), 0.95).line([q], pig.bistre, { w: 0.6, k: 0.85, side: 0.7 }).line(L.map(([s]) => s), pig.bistre, { w: 0.5, k: 0.8, closed: false, dx: 0.7, dy: 0.8 });
  },
});
const coil = chip([[-26, 4], [-23, -13], [-6, -21], [14, -18], [27, -4], [24, 14], [6, 22], [-15, 19]], () => { const s = Array.from({ length: 60 }, (_, i) => { const a = i * 0.26, q = 1 + i * 0.262; return [Math.cos(a) * q, Math.sin(a) * q * 0.94]; }), L = [[s, 2.6]]; for (let i = 26; i < 60; i += 2) { const a = i * 0.26, q = 1 + i * 0.262; L.push([[[Math.cos(a) * (q - 2.6), Math.sin(a) * (q - 2.6) * 0.94], [Math.cos(a) * (q + 1.5), Math.sin(a) * (q + 1.5) * 0.94]], 0.8]); } return L; }, 35);
const comb = chip([[-28, 0], [-20, -16], [2, -20], [22, -15], [29, 2], [20, 16], [-2, 20], [-22, 15]], () => { const L = [[spline([[-21, 1], [-6, -2], [10, 0], [23, 3]], false, 2), 1.8], [spline([[-21, 1], [-16, -6], [-9, -6], [-7, 1], [-13, 5], [-20, 4]], false, 1.5), 1.4]]; for (let i = 0; i < 9; i++) { const x = -4 + i * 2.9, h = 8.5 - i * 0.8, y = -1.6 + i * 0.35; L.push([[[x, y], [x + 2.4, y - h]], 0.8], [[[x, y], [x + 2.6, y + h]], 0.8]); } L.push([[[22, 3], [27, -4]], 1], [[[22, 3], [27, 9]], 1]); return L; }, 37);
const plume = chip([[-20, 14], [-27, -2], [-14, -18], [8, -22], [25, -11], [27, 8], [13, 20], [-6, 21]], () => { const L = []; for (let k = 0; k < 6; k++) { const a = -2.7 + k * 0.42, q = [[-2 + k * 1.2, 15], [Math.cos(a) * 9 + 2, 3 + Math.sin(a) * 7], [Math.cos(a) * 21 + 2, 7 + Math.sin(a) * 23]]; const s = spline(q, false, 2); L.push([s, 1.3]); for (let i = 5; i < s.length - 1; i += 2) L.push([[s[i], [s[i][0] + Math.cos(a - 0.8) * 3.2, s[i][1] + Math.sin(a - 0.8) * 3.2]], 0.6], [[s[i], [s[i][0] + Math.cos(a + 0.8) * 3.2, s[i][1] + Math.sin(a + 0.8) * 3.2]], 0.6]); } return L; }, 39);
const beetle = chip([[-25, 6], [-24, -12], [-8, -22], [12, -20], [26, -7], [25, 12], [9, 22], [-13, 20]], () => { const L = [[ell(0, 0, 11, 16, 0, 6.28, 22), 1.4], [[[-10, -7], [0, -9], [10, -7]], 1.6]]; for (let i = 0; i < 7; i++) { const y = -4 + i * 2.9, h = 10.5 * Math.sqrt(1 - (y / 17) ** 2); L.push([[[-h, y + 1.4], [-3, y], [0, y + 0.8], [3, y], [h, y + 1.4]], 0.9]); } L.push([[[-3, -7], [-3, 15]], 0.7], [[[3, -7], [3, 15]], 0.7], [spline([[-5, -14], [-11, -19], [-17, -18]], false, 1.5), 0.8], [spline([[5, -14], [11, -19], [17, -18]], false, 1.5), 0.8]); return L; }, 41);

// what it may become. Each is a sample for the row below, and an addition in pencil on the animal itself
const ROW2 = [[-135, 29, 19, -1.95, 2.8], [-127, 34, 25, -1.72, 3], [-118.5, 38, 18, -1.6, 2.8], [-110.5, 41, 25, -1.7, 3], [-102, 42.5, 17, -1.55, 2.7], [-93.5, 43.5, 21, -1.62, 2.7], [-85, 43.5, 14, -1.5, 2.4], [-77, 43, 11, -1.5, 2.2]];
const teeth2 = { name: 'Second row of teeth', box: [-160, 0, -60, 60], seed: 43, paint(p) { teeth(p, ROW2.map((q) => tooth(...q))); p.line([spline([[-141, 29], [-126, 37], [-108, 43.5], [-74, 45]], false, 2)], pig.bistre, { w: 0.7, closed: false }); } };
const hide = { name: 'Thicker skin', box: [-126, -78, 140, 84], seed: 45, paint(p) {
  const top = outline.filter(([x, y]) => x > -62 && x < 118 && y < 0), up = top.map(([x, y]) => [x, y - 6 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x + 62) / 180))) ** 0.6]), low = outline.filter(([x, y]) => x > -50 && x < 110 && y > 10), dn = low.map(([x, y]) => [x, y + 5 * Math.sin(Math.PI * Math.min(1, (x + 50) / 160)) ** 0.6]), slab = (a, b) => [...a, ...b.slice().reverse()], plates = [];
  for (let r = 0; r < 5; r++) for (let i = 0; i < 12; i++) { const x = -26 + i * 11 + (r % 2) * 5.5, k = 1 - Math.max(0, x) / 170, y = (-44 + r * 9.5 + Math.abs(x) * 0.1) * k; if (x < 104) plates.push(ell(x, y, 5.8 * k, 5 * k, -0.2, Math.PI + 0.2, 8)); }
  if (!p.sketch) { const m = p.brushed(fill(slab(top, up), slab(low, dn)), { wander: 0.6 }); p.wash(m, pig.umber, { k: 0.55, vary: 1 }).wash(m, pig.slate, { k: 0.35, vary: 1.2 }).cover(p.mask(fill(slab(top, up), slab(low, dn))), 0.95); const q = p.mask((c) => plates.forEach((s) => band(s, 1.6)(c))); p.wash(q, pig.bistre, { k: 0.4, vary: 1.2, edge: 0 }); }
  p.line([up, dn], pig.bistre, { w: 0.8, closed: false }).line(plates, pig.bistre, { w: 0.55, k: 0.9, closed: false });
} };
const ringed = { name: 'Better night eyes', box: [-34, -34, 34, 34], seed: 47, paint(p) { const a = oval(0, 0, 25, 23.6, { seed: 6 }), rays2 = Array.from({ length: 26 }, (_, i) => { const t = i * 0.2417, l = i % 2 ? 31 : 28.6; return [[Math.cos(t) * 26, Math.sin(t) * 24.6], [Math.cos(t) * l, Math.sin(t) * (l - 1.5)]]; }); if (!p.sketch) { const m = p.mask((c) => band(a, 3, true)(c)); p.wash(m, pig.azurite, { k: 0.6, vary: 1, edge: 0.4 }); } p.line([a], pig.indigo, { w: 0.9 }).line(rays2, pig.indigo, { w: 0.7, closed: false, side: 0 }); } };

const icoTeeth = { name: 'Second row of teeth', box: [-40, -26, 40, 30], seed: 49, paint(p) {
  const gum = spline([[-32, 8], [-14, 14], [8, 14], [30, 6], [35, 14], [24, 24], [0, 28], [-24, 25], [-35, 17]], true, 2), back = [], front = []; for (let i = 0; i < 7; i++) back.push(tooth(-25 + i * 8.4, 9 + Math.sin(i * 0.52) * 4, 15 + (i % 3) * 4, -1.62 + i * 0.03, 2.5)); for (let i = 0; i < 6; i++) front.push(tooth(-21 + i * 8.6, 16 + Math.sin(i * 0.6) * 3, 12 + ((i + 1) % 3) * 4, -1.62 + i * 0.03, 2.7));
  p.shadow(fill(gum, ...back), { dx: 2.4, dy: 3.6, r: 2, k: 0.34 }); teeth(p, back); teeth(p, front); const g0 = p.mask(fill(gum)); p.cover(g0, 0.96); if (!p.sketch) { p.lift(g0, 1); const g = p.brushed(fill(gum), { wander: 0.7 }); p.relief(g, 6, 1).light(); p.wash(g, pig.madder, { k: 0.55, vary: 1, edge: 0.6 }).wash(g, pig.pink, { k: 0.3, edge: 0 }).glaze(g, [[pig.redochre, 0.42, 0.7, 0.4], [pig.bistre, 0.6, 1, 0.45]]).strokes(g, pig.bistre, { n: 500, len: 5, w: 0.34, k: 0.55, where: (s) => smooth(0.4, 0.8, s) }).shine(g, 0.9, 0.7, 0.5); } p.line([gum], pig.bistre, { w: 0.7, k: 0.95, side: 0.6 }); } };
const icoSkin = { name: 'Thicker skin', box: [-40, -26, 40, 30], seed: 51, paint(p) {
  const top = spline([[-33, -8], [-18, -16], [2, -18], [20, -15], [34, -5], [20, 3], [0, 6], [-20, 2]], true, 2), side = spline([[-33, -8], [-20, 2], [0, 6], [20, 3], [34, -5], [33, 9], [19, 19], [0, 23], [-19, 18], [-32, 7]], true, 2), L1 = spline([[-32.6, -2], [-20, 8], [0, 12], [20, 9], [33.6, 0]], false, 2), L2 = spline([[-32.3, 3], [-19, 14], [0, 18], [19, 15], [33.2, 5]], false, 2), bumps = [], r = rng(3); for (let i = 0; i < 22; i++) { const a = r() * 6.3, q = Math.sqrt(r()); bumps.push(oval(1 + Math.cos(a) * q * 27, -6 + Math.sin(a) * q * 8, 2.6, 1.7, { seed: i + 1 })); }
  p.shadow(fill(side, top), { dx: 2.4, dy: 3.6, r: 2, k: 0.36 }); p.cover(p.mask(fill(side, top)), 0.95); if (!p.sketch) { const t = p.brushed(fill(top), { wander: 0.6 }), s = minus(p.brushed(fill(side), { wander: 0.6 }), t), b = p.mask(fill(...bumps)); p.relief(t, 5, 0.6).relief(b, 1.8, 1.2).relief(s, 5, 0.4).light(); p.wash(t, pig.umber, { k: 0.5, vary: 1 }).wash(t, pig.azurite, { k: 0.4, vary: 1.6 }).wash(s, pig.pink, { k: 0.45, vary: 1 }).wash(s, pig.leadtin, { k: 0.5, vary: 1, edge: 0 }); p.wash(p.mask((c) => band(L1, 4)(c)), pig.madder, { k: 0.36, vary: 1.2 }); p.glaze(t, [[pig.slate, 0.42, 0.75, 0.45], [pig.bistre, 0.6, 1, 0.45]]).glaze(s, [[pig.redochre, 0.45, 0.85, 0.4]]); p.strokes(s, pig.redochre, { n: 400, len: 4, w: 0.36, k: 0.6, dir: () => 1.5, bend: 0, jit: 0.1, where: () => 0.6 }).strokes(t, pig.bistre, { n: 420, len: 4, w: 0.34, k: 0.55, where: (q) => smooth(0.4, 0.8, q) }).shine(t, 0.92, 0.6, 0.45); }
  p.line([side, top], pig.bistre, { w: 0.65, k: 0.95 }).line([L1, L2], pig.bistre, { w: 0.5, k: 0.8, closed: false }).line(bumps, pig.bistre, { w: 0.42, k: 0.7 }); } };
const icoEye = { name: 'Better night eyes', box: [-40, -26, 40, 30], seed: 53, paint(p) {
  const lid = spline([[-34, 2], [-20, -13], [0, -19], [21, -13], [35, 2], [20, 16], [0, 22], [-20, 16]], true, 2), b = oval(0, 1.5, 17.5, 17, { seed: 2, jit: 0.02 }), pup = oval(0, 1.5, 13, 12.8, { seed: 5, jit: 0.03 }), fold = spline([[-34, -5], [-20, -19], [0, -25], [22, -19], [36, -4]], false, 2);
  p.shadow(fill(lid), { dx: 2.4, dy: 3.6, r: 2, k: 0.34 }); p.cover(p.mask(fill(lid)), 0.95); if (!p.sketch) { const l = p.brushed(fill(lid), { wander: 0.6 }), i = p.mask(fill(b)), h = p.mask(fill(pup)); p.relief(l, 7, 0.6).relief(i, 8, 0.8).light(); p.wash(minus(l, i), pig.smalt, { k: 0.34, vary: 1, edge: 0.8 }).glaze(minus(l, i), [[pig.warmgrey, 0.42, 0.8, 0.6]]); p.wash(i, pig.leadtin, { k: 0.9 }).wash(i, pig.ochre, { k: 0.8, vary: 1, edge: 1.2 }).strokes(i, pig.bistre, { n: 320, len: 5, w: 0.42, k: 0.7, dir: (x, y) => Math.atan2(y - 1.5, x), bend: 0, jit: 0.05, where: () => 0.8 }); p.body(h, 1, pig.lamp, 1.15).wash(h, pig.azurite, { k: 1.1, vary: 1, edge: 0, by: p.blur(p.mask(fill(oval(3, 7, 8, 5))), 3).map((v) => 1 - v) }).body(p.mask(fill(oval(-5, -4.5, 3.6, 2.6, { rot: -0.6 }), oval(6, 8, 1.7, 1.1))), 1); }
  p.line([lid], pig.bistre, { w: 0.85, k: 1, side: 0.3 }).line([b, pup], pig.bistre, { w: 0.6, k: 1 }).line([fold], pig.bistre, { w: 0.7, k: 0.8, closed: false, taper: 1 }); } };

// three things the shallows ask for
const small = (draw, seed) => ({ name: '', box: [-17, -17, 17, 17], seed, paint: draw });
const sun = small((p) => { const d = oval(0, 0, 7.6, 7.4, { seed: 3 }), R = Array.from({ length: 12 }, (_, i) => { const a = i * 0.5236, l = i % 2 ? 13 : 15.4, w = 0.13; return spline([[Math.cos(a - w) * 9, Math.sin(a - w) * 9], [Math.cos(a + (i % 2) * 0.16) * l, Math.sin(a + (i % 2) * 0.16) * l], [Math.cos(a + w) * 9, Math.sin(a + w) * 9]], true, 1); }); if (!p.sketch) { const m = p.mask(fill(d)), r = p.mask(fill(...R)); p.relief(m, 4, 0.8).light(); p.wash(m, pig.leadtin, { k: 1 }).wash(m, pig.ochre, { k: 0.4, edge: 1.2 }).glaze(m, [[pig.redochre, 0.45, 0.85, 0.4]]).wash(r, pig.redochre, { k: 0.5, edge: 0.4, er: 0.8 }); } p.line([d, ...R], pig.bistre, { w: 0.5, k: 0.9 }).line([ell(-2.7, -1, 1.2, 0.8, 3.3, 6.1, 4), ell(2.7, -1, 1.2, 0.8, 3.3, 6.1, 4), ell(0, 1.6, 2.6, 2, 0.4, 2.7, 6), [[0, -1], [-0.6, 1.4], [0.4, 1.6]]], pig.bistre, { w: 0.5, k: 0.9, closed: false, side: 0 }); }, 55);
const shrimp = small((p) => { const b = spline([[-11, -6], [-4, -10], [5, -8], [11, 0], [10, 9], [5, 13], [5, 9], [6, 3], [1, -2], [-5, -2]], true, 1.5), legs = [[-3, -2], [0, -1.6], [2.6, 0], [4.6, 2.4], [5.4, 5.4]].map(([x, y]) => spline([[x, y], [x - 2.4, y + 3.6], [x - 1.8, y + 6.4]], false, 1)), an = [[[-11, -6], [-15, -11], [-12, -15]], [[-11, -6], [-16, -5], [-16, 1]]].map((q) => spline(q, false, 1)), seg = [[[-1, -9.4], [-2, -2.2]], [[4, -8.2], [1.4, -1.6]], [[8, -5], [4.4, 0.6]], [[10.8, -0.4], [6, 3.4]], [[11, 4.6], [6, 6.4]]]; if (!p.sketch) { const m = p.brushed(fill(b), { wander: 0.4 }); p.relief(m, 4, 1).light(); p.wash(m, pig.vermilion, { k: 0.42, vary: 1, edge: 0.7, er: 1 }).wash(m, pig.pink, { k: 0.4 }).glaze(m, [[pig.madder, 0.45, 0.85, 0.5]]).shine(m, 0.92, 0.6, 0.4); } p.cover(p.mask(fill(b)), 0.9).line([b], pig.bistre, { w: 0.55, k: 0.9 }).line([...legs, ...an, ...seg], pig.bistre, { w: 0.45, k: 0.85, closed: false }).dots([[-8, -6.6, 1]], pig.lamp, { k: 1.2 }); }, 57);
const claw = small((p) => { const a = spline([[-13, 12], [-12, 2], [-6, -6], [4, -12], [13, -12], [7, -7], [3, -2], [8, -4], [14, -3], [9, 3], [3, 7], [-4, 14]], true, 1.5), th = [[4, -5.6], [1.2, -2.6], [7.6, -6.8]].map(([x, y]) => [[x, y], [x + 0.6, y + 2]]); if (!p.sketch) { const m = p.mask(fill(a)); p.relief(m, 4, 1).light(); p.wash(m, pig.slate, { k: 0.5 }).wash(m, pig.madder, { k: 0.3 }).glaze(m, [[pig.bistre, 0.45, 0.85, 0.5]]); } p.line([a], pig.bistre, { w: 0.6, k: 0.9 }).line([...th, ...[[[-9, 4], [-4, 8]], [[-6, 0], [-1, 5]]]], pig.bistre, { w: 0.5, closed: false }); }, 59);

export const beast = { body, maw, jaw, tail, dorsal, fin, foot, gill, ball, iris: iris(false), irisBig: iris(true), lids, shut, barbel, lamp, glow, coil, comb, plume, beetle, teeth2, hide, ringed, icoTeeth, icoSkin, icoEye, sun, shrimp, claw };
