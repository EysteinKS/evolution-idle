// The parts of a cell, painted from their real shapes. `lum` is the colour each one shines in when it is dark or set off.
// Units are CSS pixels at full size, (0,0) is the middle of a part.
import { pig, spline, oval, fill, band, trace, rng, lerp, smooth } from './paint.js';

const mito = {
  name: 'Mitochondrion', box: [-68, -44, 70, 46], lum: [1, 0.60, 0.20],
  paint(p) {
    const out = spline([[-57, 3], [-51, -17], [-29, -30], [3, -33], [33, -28], [53, -12], [57, 7], [47, 23], [23, 28], [0, 25], [-24, 30], [-48, 23]], true, 3);
    const cut = spline([[-48, 0], [-42, -13], [-24, -23], [3, -26], [28, -21], [45, -8], [47, 4], [38, 13], [20, 17], [0, 15], [-22, 19], [-40, 14]], true, 3);
    const mid = (x) => -3 + (x + 4) * (x + 4) * 0.0012, half = (x) => 20.5 * Math.sqrt(Math.max(0, 1 - (x / 49) ** 2)), folds = [], spines = [], r = rng(5);
    for (let i = 0; i < 8; i++) {
      const x = -37 + i * 10.6, s = i % 2 ? 1 : -1, h = half(x), y0 = mid(x) + s * h * 1.02, y1 = mid(x) - s * h * (0.42 + r() * 0.25), b = (r() - 0.5) * 4, w = 2.7 + r() * 0.6, c = [[x, y0], [x + b * 0.7, lerp(y0, y1, 0.45)], [x + b * 0.2 + s, y1]];
      spines.push(spline(c, false, 2));
      folds.push(spline([[x - w - 1.2, y0], [x - w + b * 0.7, lerp(y0, y1, 0.45)], [x - w + b * 0.2, lerp(y0, y1, 0.86)], [x + b * 0.2 + s, y1], [x + w + b * 0.2, lerp(y0, y1, 0.84)], [x + w + b * 0.7, lerp(y0, y1, 0.45)], [x + w + 1.2, y0]], false, 1.6));
    }
    const lip = cut.map(([x, y]) => [x * 0.93 - 0.2, (y + 3) * 0.87 - 3]), inside = (q, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [x, y] = poly[i], [X, Y] = poly[j]; if (y > q[1] !== Y > q[1] && q[0] < ((X - x) * (q[1] - y)) / (Y - y) + x) c = !c; } return c; };
    p.shadow(fill(out), { dx: 3, dy: 5, r: 2.6, k: 0.34 });
    if (!p.sketch) {
      const body = p.brushed(fill(out), { dx: 0.8, dy: -0.4, wander: 1.1 }), hole = p.brushed(fill(lip), { wander: 0.5, soft: 0.3 }), fold = p.brushed(fill(...folds), { wander: 0.5, soft: 0.3, dx: 0.4 });
      const floor = hole.map((v, i) => v * (1 - fold[i])), skin = body.map((v, i) => v * (1 - floor[i])), open = p.mask(fill(cut)), rind = body.map((v, i) => v * (1 - open[i])), flesh = skin.map((v, i) => v * open[i]);
      p.relief(body, 12, 0.62).relief(open, 3, -0.4).relief(floor, 2.2, -0.8).light({ limb: 0.9, soft: 0.6 });
      p.wash(rind, pig.redochre, { k: 0.2, edge: 1, vary: 0.8, er: 2.6 }).wash(rind, pig.ochre, { k: 0.62, vary: 1.2, f: 0.45, edge: 0.5 });
      p.wash(floor, pig.leadtin, { k: 0.5, vary: 0.5, edge: 0.2 }).wash(floor, pig.ochre, { k: 0.18, vary: 1.2, f: 1.3, edge: 1.8, er: 1.1 });
      p.wash(flesh, pig.ochre, { k: 0.34, vary: 1, edge: 0.7, er: 1 });
      p.glaze(rind, [[pig.redochre, 0.4, 0.72, 0.2], [pig.warmgrey, 0.52, 0.85, 0.3], [pig.slate, 0.7, 1, 0.16]]);
      p.glaze(floor, [[pig.redochre, 0.42, 0.8, 0.26]]);
      p.glaze(flesh, [[pig.redochre, 0.42, 0.75, 0.18]]);
      p.strokes(rind, pig.bistre, { n: 520, len: 8, w: 0.32, k: 0.5, jit: 0.14, where: (s) => smooth(0.42, 0.85, s) * 0.85 + 0.02 });
      p.strokes(rind, pig.redochre, { n: 460, len: 4.5, w: 0.42, k: 0.42, turn: 1.45, jit: 0.2, where: (s) => 0.3 + s * 0.4 });
      p.strokes(flesh, pig.redochre, { n: 600, len: 2.6, w: 0.34, k: 0.5, turn: 1.5, where: (s) => smooth(0.3, 0.75, s) + 0.08 });
      p.strokes(floor, pig.redochre, { n: 420, len: 2.4, w: 0.36, k: 0.6, where: (s) => smooth(0.36, 0.8, s) });
      p.rim(body, 3.4, 0.4).shine(rind, 0.9, 0.55, 0.3).glow(floor, 0.62).glow(p.blur(floor, 2), 0.3);
      p.cover(p.mask(fill(out)), 0.92);
    } else p.cover(p.mask(fill(out)), 0.5);
    p.line([out], pig.bistre, { w: 0.62, k: 0.8, side: 0.75, press: 0.8, twice: 0.6 });
    p.line([cut], pig.redochre, { w: 0.5, k: 0.9, side: -0.5 });
    const runs = [[]]; for (const q of lip) { if (folds.some((f) => inside(q, f))) { if (runs.at(-1).length) runs.push([]); } else runs.at(-1).push(q); }
    p.line([...folds.map((f) => f.filter((q) => inside(q, lip))), ...runs.filter((r) => r.length > 1)], pig.bistre, { w: 0.5, k: 0.85, closed: false, side: 0.5, press: 0.7 });
    p.dots([[-30, 6, 0.7], [-9, -13, 0.6], [12, 7, 0.8], [33, -7, 0.6], [1, 4, 0.5], [-20, -8, 0.5], [22, -12, 0.5]], pig.bistre);
  },
};


export const ell = (cx, cy, rx, ry, a0 = 0, a1 = Math.PI * 2, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
export const minus = (a, b) => a && b && a.map((v, i) => v * (1 - b[i]));
export const both = (a, b) => a && b && a.map((v, i) => v * b[i]);

const nucleus = {
  name: 'Nucleus', lum: [0.66, 0.56, 1], box: [-58, -56, 62, 62], seed: 5,
  paint(p) {
    const out = oval(0, 0, 47, 45, { seed: 4, jit: 0.025, n: 11 }), cut = oval(5, 3, 35, 33, { seed: 9, jit: 0.05, n: 10 }), r = rng(21), threads = [];
    for (let i = 0; i < 7; i++) { const a0 = r() * 6.3, n = 9, ph = r() * 6; threads.push(spline(Array.from({ length: n }, (_, j) => { const a = a0 + j * 0.42 * (i % 2 ? 1 : -1), q = 21.5 + Math.sin(j * 1.9 + ph) * 6.5 + (i % 3) * 1.4; return [6 + Math.cos(a) * q, 3 + Math.sin(a) * q * 0.94]; }), false, 1.6)); }
    const pores = Array.from({ length: 13 }, (_, i) => { const a = 0.4 + i * 0.483 + (r() - 0.5) * 0.12, q = 41.5 + (r() - 0.5) * 1.5; return [Math.cos(a) * q * 0.99 + (Math.cos(a) > 0 ? 1.4 : -0.5), Math.sin(a) * q * 0.95]; });
    p.shadow(fill(out), { dx: 3, dy: 5, r: 2.8, k: 0.34 });
    if (!p.sketch) {
      const body = p.brushed(fill(out), { dx: -0.7, dy: 0.5, wander: 1.2 }), open = p.brushed(fill(cut), { wander: 0.5, soft: 0.3 }), rind = minus(body, open), th = both(p.mask((c) => { for (const t of threads) band(t, 3.4)(c); }), open), floor = minus(open, th);
      p.relief(body, 13, 0.75).relief(open, 4, -0.6).relief(th, 1.7, 0.9).light({ limb: 0.8, soft: 0.5 });
      p.wash(rind, pig.folium, { k: 0.62, edge: 0.9, vary: 1.1, er: 2.6 }).wash(rind, pig.azurite, { k: 0.26, vary: 2, f: 0.5, edge: 0 });
      p.wash(open, pig.smalt, { k: 0.13, vary: 1.4, edge: 1.6, er: 2.6 }).wash(open, pig.leadtin, { k: 0.12, vary: 1.4, edge: 0 });
      p.wash(th, pig.indigo, { k: 0.34, vary: 0.8, edge: 0.5, er: 0.8 });
      p.glaze(rind, [[pig.folium, 0.4, 0.7, 0.30], [pig.indigo, 0.55, 0.9, 0.34]]);
      p.glaze(floor, [[pig.smalt, 0.42, 0.8, 0.5]]);
      p.strokes(rind, pig.indigo, { n: 900, len: 7, w: 0.34, k: 0.62, jit: 0.14, where: (s) => smooth(0.36, 0.85, s) * 0.9 + 0.05 });
      p.strokes(th, pig.indigo, { n: 700, len: 2.2, w: 0.42, k: 0.7, turn: 1.5, where: (s) => smooth(0.3, 0.7, s) + 0.1 });
      p.rim(body, 3.2, 0.45).shine(rind, 0.9, 0.7, 0.3).glow(th, 0.6).lamps(pores.map(([x, y]) => [x, y, 1.5]), 0.7);
      p.cover(p.mask(fill(out)), 0.94);
    } else p.cover(p.mask(fill(out)), 0.5);
    p.line([out], p.sketch ? pig.graphite : pig.indigo, { w: 0.72, k: 1, side: 0.75, press: 0.7, twice: 0.6 });
    p.line([cut], pig.indigo, { w: 0.55, k: 0.9, side: -0.5 });
    p.line(threads, pig.indigo, { w: 0.4, k: 0.55, closed: false, dx: 1.3, dy: 1.1, skip: 0.3 });
    p.line(pores.map(([x, y], i) => oval(x, y, 1.9, 1.5, { seed: i + 2 })), pig.indigo, { w: 0.42, k: 0.9 }).dots(pores.map(([x, y]) => [x + 0.2, y + 0.2, 0.8]), pig.indigo, { k: 0.9 });
  },
};

const nucleolus = {
  name: 'Nucleolus', lum: [0.85, 0.6, 1], box: [-18, -18, 20, 20], seed: 6,
  paint(p) {
    const ball = oval(0, 0, 12, 11.4, { seed: 3, jit: 0.05 }); p.shadow(fill(ball), { dx: 1.6, dy: 2.4, r: 1.6, k: 0.5, p: pig.slate });
    if (!p.sketch) {
      const nb = p.brushed(fill(ball), { wander: 0.6 }); p.relief(nb, 6, 1.1).light({ limb: 0.8, soft: 0.5 });
      p.wash(nb, pig.plum, { k: 0.6, vary: 0.8, edge: 0.7, er: 2 }).glaze(nb, [[pig.plum, 0.4, 0.7, 0.45], [pig.bistre, 0.6, 1, 0.5]]);
      p.strokes(nb, pig.bistre, { n: 260, len: 4, w: 0.36, k: 0.6, jit: 0.2, where: (s) => smooth(0.4, 0.8, s) }).rim(nb, 2, 0.4).glow(p.blur(nb, 2), 0.4).body(p.mask(fill(oval(-3.6, -4.4, 2.4, 1.6, { rot: -0.6 }))), 0.8);
    }
    p.cover(p.mask(fill(ball)), 0.97).line([ball], pig.bistre, { w: 0.6, k: 0.95, side: 0.7 });
  },
};

const drop = {
  name: 'Drop', box: [-9, -9, 9, 10], seed: 4,
  paint(p) { const q = oval(0, 0, 5.4, 5.1, { seed: 2, jit: 0.05 }), m = p.mask(fill(q)); p.shadow(fill(q), { dx: 1, dy: 2, r: 1, k: 0.5 }); p.wash(m, pig.smalt, { k: 0.25, edge: 3, er: 1.8 }).cover(m, 0.35).line([q], pig.indigo, { w: 0.5, k: 0.8, side: 0.9 }).body(p.mask(fill(oval(-1.7, -1.9, 1.5, 1.1, { rot: -0.6 }))), 0.95).body(p.mask(band(ell(0, 0, 3.4, 3.2, 0.5, 1.5, 6), 0.9)), 0.5); },
};

const vacant = {
  name: 'Empty place', box: [-36, -34, 36, 34], seed: 7,
  paint(p) { const q = oval(0, 0, 29, 27, { seed: 5, jit: 0.03, n: 10 }), d = []; for (let i = 0; i < q.length; i += 4) d.push(q.slice(i, i + 3)); p.sketch = true; p.cover(p.mask(fill(q)), 0.25).line(d, pig.graphite, { closed: false, w: 1.1 }).line([[[-5, 0], [5, 0.4]], [[0, -5], [0.3, 5]]], pig.graphite, { closed: false, w: 0.9 }); },
};

const chloroplast = {
  name: 'Chloroplast', lum: [0.52, 1, 0.34], box: [-68, -42, 70, 46], seed: 8,
  paint(p) {
    const out = spline([[-58, 2], [-46, -17], [-22, -28], [6, -31], [34, -25], [53, -9], [59, 5], [46, 20], [22, 28], [-6, 30], [-34, 24], [-52, 13]], true, 3);
    const cut = spline([[-48, 1], [-38, -12], [-18, -21], [6, -24], [30, -19], [46, -6], [48, 5], [37, 14], [18, 20], [-6, 22], [-30, 17], [-44, 9]], true, 3);
    const stacks = [[-33, 8, 4, 7.4], [-14.5, 12, 6, 8.2], [5.5, 14, 7, 8.4], [25.5, 11, 5, 8], [40, 6, 3, 5.6]], disc = [], col = [], lam = [], gap = 3.9, r = rng(14);
    for (const [x, y, n, w] of stacks) { col.push([...ell(x, y, w, 2.9, 0, Math.PI), ...ell(x, y - (n - 1) * gap - 1.8, w, 2.9, Math.PI, Math.PI * 2)]); for (let i = 0; i < n; i++) disc.push([x + (r() - 0.5) * 1.1, y - i * gap, w, i === n - 1]); }
    for (let i = 0; i < stacks.length - 1; i++) { const [x, y, n, w] = stacks[i], [X, Y, m, W] = stacks[i + 1]; for (let j = 0; j < Math.min(n, m) - 0; j += 1) lam.push(spline([[x + w * 0.9, y - j * gap - 0.8], [(x + X) / 2 + (w - W) / 2, lerp(y, Y, 0.5) - j * gap + 0.6], [X - W * 0.9, Y - j * gap - 0.8]], false, 2)); }
    p.shadow(fill(out), { dx: 3, dy: 5, r: 2.6, k: 0.32 });
    if (!p.sketch) {
      const body = p.brushed(fill(out), { dx: 0.8, dy: 0.4, wander: 1.1 }), open = p.brushed(fill(cut), { wander: 0.5, soft: 0.3 }), rind = minus(body, open), st = p.brushed(fill(...col), { wander: 0.4, soft: 0.3, dx: 0.4 }), floor = minus(open, st);
      p.relief(body, 12, 0.6).relief(open, 3, -0.45).relief(st, 4.2, 1).light({ limb: 0.8, soft: 0.5 });
      p.wash(rind, pig.sap, { k: 0.4, edge: 0.8, vary: 0.9, er: 2.4 }).wash(rind, pig.leadtin, { k: 0.3, vary: 1.4, edge: 0 });
      p.wash(open, pig.leadtin, { k: 0.34, vary: 0.8, edge: 0.6 }).wash(floor, pig.sap, { k: 0.14, vary: 1.3, edge: 1.2, er: 1.4 });
      p.wash(st, pig.copper, { k: 0.38, vary: 0.8, edge: 0.6, er: 1 }).wash(st, pig.sap, { k: 0.3, vary: 1, edge: 0 });
      p.glaze(rind, [[pig.sap, 0.4, 0.7, 0.35], [pig.copper, 0.52, 0.9, 0.35], [pig.slate, 0.7, 1, 0.2]]);
      p.glaze(st, [[pig.copper, 0.4, 0.75, 0.45], [pig.indigo, 0.6, 1, 0.3]]);
      p.glaze(floor, [[pig.sap, 0.42, 0.8, 0.4]]);
      p.strokes(rind, pig.copper, { n: 760, len: 7.5, w: 0.34, k: 0.75, jit: 0.14, where: (s) => smooth(0.38, 0.85, s) * 0.9 + 0.05 });
      p.strokes(floor, pig.sap, { n: 260, len: 3, w: 0.36, k: 0.7, where: (s) => smooth(0.36, 0.8, s) + 0.05 });
      const tops = p.mask((c) => { c.beginPath(); for (const [x, y, w, top] of disc) if (top) c.ellipse(x, y - 1.9, w * 0.92, 2.4, 0, 0, 7), c.closePath(); c.fill(); }); p.lift(tops, 0.45).wash(tops, pig.leadtin, { k: 0.35, edge: 0 });
      p.rim(body, 3.2, 0.4).shine(rind, 0.9, 0.55, 0.28).glow(st, 0.55).glow(tops, 0.95).cover(p.mask(fill(out)), 0.93);
    } else p.cover(p.mask(fill(out)), 0.5);
    p.line([out], p.sketch ? pig.graphite : pig.copper, { w: 0.75, k: 1.15, side: 0.75, press: 0.7, twice: 0.6 });
    p.line([cut], pig.copper, { w: 0.5, k: 0.9, side: -0.5 });
    p.line(lam, pig.copper, { w: 0.5, k: 0.85, closed: false, side: 0 });
    p.line(disc.map(([x, y, w]) => ell(x, y - 0.4, w, 2.9, 0.05, Math.PI - 0.05, 9)), pig.bistre, { w: 0.42, k: 0.75, closed: false, side: 0.6 });
    p.line(disc.filter((d) => d[3]).map(([x, y, w]) => ell(x, y - 1.9, w, 2.7, 0, 6.28, 14)), pig.copper, { w: 0.42, k: 0.9 });
  },
};

const ribosomes = {
  name: 'Ribosomes', lum: [1, 0.80, 0.46], box: [-46, -34, 48, 36], seed: 11,
  paint(p) {
    const path = spline([[-37, 8], [-26, -9], [-9, -14], [6, -3], [14, 12], [28, 11], [37, -4]], false, 1), n = 7, big = [], small = [], tails = [], r = rng(8);
    for (let i = 0; i < n; i++) { const j = Math.round(lerp(4, path.length - 5, i / (n - 1))), [x, y] = path[j], [X, Y] = path[Math.min(path.length - 1, j + 2)], a = Math.atan2(Y - y, X - x) - Math.PI / 2, c = Math.cos(a), s = Math.sin(a); big.push(oval(x + c * 4.4, y + s * 4.4, 6.5, 5.7, { rot: a + 1.57, seed: i + 3, jit: 0.07 })); small.push(oval(x - c * 2.7, y - s * 2.7, 5, 3.1, { rot: a + 1.57, seed: i + 9, jit: 0.08 }));
      const L = 3 + i * 1.9, q = [[x + c * 10, y + s * 10]]; let aa = a; for (let k = 0; k < 5; k++) { aa += (r() - 0.45) * 1.5; const [u, v] = q.at(-1); q.push([u + (Math.cos(aa) * L) / 3.2, v + (Math.sin(aa) * L) / 3.2]); } tails.push(spline(q, false, 1)); }
    p.shadow(fill(...big, ...small), { dx: 2, dy: 3.4, r: 1.7, k: 0.36 });
    if (!p.sketch) {
      const b = p.brushed(fill(...big), { wander: 0.5, dx: 0.4, dy: -0.3 }), s = minus(p.brushed(fill(...small), { wander: 0.4, dx: 0.4 }), b);
      p.relief(p.mask(fill(...big)), 4, 1.15).relief(p.mask(fill(...small)), 2.4, 1).light({ limb: 0.8, soft: 0.4 });
      p.wash(b, pig.ochre, { k: 0.5, vary: 1, edge: 0.8, er: 1.3 }).wash(b, pig.redochre, { k: 0.2, vary: 1.6, f: 0.7, edge: 0.3 }).wash(s, pig.umber, { k: 0.46, vary: 0.8, edge: 0.7, er: 1 });
      p.glaze(b, [[pig.redochre, 0.42, 0.7, 0.36], [pig.bistre, 0.58, 0.95, 0.4]]).glaze(s, [[pig.bistre, 0.45, 0.85, 0.45]]);
      p.strokes(b, pig.bistre, { n: 520, len: 3.4, w: 0.34, k: 0.65, jit: 0.2, where: (q) => smooth(0.38, 0.8, q) });
      p.shine(b, 0.93, 0.7, 0.45).glow(p.mask(fill(...big)), 0.34).cover(p.mask(fill(...big, ...small)), 0.95);
    } else p.cover(p.mask(fill(...big, ...small)), 0.6);
    p.line([path], pig.bistre, { w: 0.55, k: 0.8, closed: false, side: 0 }).line([...small, ...big], pig.bistre, { w: 0.5, k: 0.95, side: 0.6 }).line(tails, pig.orchil, { w: 0.75, k: 1, closed: false, side: 0, press: 0.8 });
  },
};

const vacuole = {
  name: 'Vacuole', lum: [0.42, 0.90, 1], box: [-46, -44, 50, 50], seed: 13,
  paint(p) {
    const out = spline([[-37, 2], [-32, -20], [-13, -34], [12, -33], [32, -20], [38, 3], [30, 25], [8, 35], [-16, 33], [-33, 19]], true, 3), inner = out.map(([x, y]) => [x * 0.92, y * 0.92]), r = rng(2);
    const needles = Array.from({ length: 6 }, (_, i) => { const a = 0.55 + (r() - 0.5) * 0.5, x = 9 + (r() - 0.5) * 9, y = 13 + (r() - 0.5) * 6, l = 6 + r() * 3; return [[x - Math.cos(a) * l, y - Math.sin(a) * l], [x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]]; }), star = Array.from({ length: 9 }, (_, i) => { const a = i * 0.698, l = 4 + r() * 2.5; return [[-12, 9], [-12 + Math.cos(a) * l, 9 + Math.sin(a) * l]]; });
    p.shadow(fill(out), { dx: 3, dy: 4.6, r: 2.8, k: 0.24 });
    if (!p.sketch) {
      const body = p.brushed(fill(out), { dx: 0.6, dy: 0.5, wander: 1 }), far = p.blur(p.mask(fill(oval(-5, -7, 27, 25))), 6);
      p.relief(body, 14, 0.7).light({ limb: 0.5, soft: 0.6 });
      p.wash(body, pig.smalt, { k: 0.5, edge: 1.5, er: 4, vary: 1, f: 0.7, by: far.map((v) => 1 - v * 0.72) }).wash(body, pig.verdigris, { k: 0.14, edge: 0.6, vary: 1.6, f: 0.5 });
      p.glaze(body, [[pig.smalt, 0.44, 0.75, 0.3], [pig.azurite, 0.56, 0.9, 0.24]]);
      p.strokes(body, pig.azurite, { n: 620, len: 8, w: 0.34, k: 0.6, jit: 0.1, where: (s, x, y) => (Math.hypot(x, y) > 23 ? smooth(0.4, 0.75, s) * 0.8 : 0) });
      p.rim(body, 3.6, 0.6);
      const win = p.mask(fill(spline([[-24, -11], [-20, -20], [-11, -25], [-9, -17], [-15, -12], [-18, -6]], true, 1.5))); p.lift(win, 0.8).body(win, 0.7); p.body(p.mask(band(ell(0, 0, 30, 28, 0.5, 1.25, 10), 2)), 0.45);
      p.cover(p.mask(fill(out)), 0.86).lamps([[-12, 9, 2.2], [9, 13, 2], [18, -8, 1.4], [-3, 20, 1], [2, -15, 1]], 0.9);
    } else p.cover(p.mask(fill(out)), 0.5);
    p.line([out], p.sketch ? pig.graphite : pig.indigo, { w: 0.62, k: 0.9, side: 0.8, press: 0.8 }).line([inner], pig.azurite, { w: 0.42, k: 0.7, side: 0.4, skip: 0.3 });
    p.line(needles, pig.bistre, { w: 0.6, k: 0.8, closed: false, taper: 1 }).line(star, pig.umber, { w: 0.9, k: 0.8, closed: false, taper: 2 });
    p.dots([[18, -8, 1.1], [22, -3, 0.7], [-3, 20, 0.8], [2, -15, 0.7]], pig.umber, { k: 0.6 });
  },
};

const flagellum = {
  name: 'Flagellum', lum: [1, 0.58, 0.34], box: [-8, -13, 214, 13], seed: 17,
  paint(p) {
    const w = (x) => lerp(5.2, 1, Math.pow(Math.max(0, x) / 208, 0.8)), xs = Array.from({ length: 70 }, (_, i) => i * 3), out = [...xs.map((x) => [x, -w(x)]), [210, 0], ...xs.slice().reverse().map((x) => [x, w(x)])], collar = [[-5, 7.4, 5], [1, 8.4, 3.6], [7, 7.2, 3]].map(([x, h, q]) => oval(x + 1, 0, q * 0.72, h, { seed: h | 0, jit: 0.03 }));
    p.shadow(fill(out), { dx: 1, dy: 4.5, r: 1.6, k: 0.28 });
    if (!p.sketch) {
      const b = p.brushed(fill(out), { wander: 0.5, dy: 0.3 }), c = p.brushed(fill(...collar), { wander: 0.4 });
      p.relief(b, 4, 0.8).relief(c, 3, 1).light({ limb: 0.6, soft: 0.4 });
      p.wash(b, pig.ochre, { k: 0.5, vary: 1, edge: 0.6, er: 1.2 }).wash(b, pig.redochre, { k: 0.3, vary: 1.8, f: 0.5, edge: 0.4 }).wash(c, pig.redochre, { k: 0.5, vary: 0.8, edge: 0.8, er: 1 });
      p.glaze(b, [[pig.umber, 0.42, 0.75, 0.45], [pig.bistre, 0.6, 1, 0.3]]).glaze(c, [[pig.bistre, 0.45, 0.9, 0.55]]);
      p.strokes(b, pig.bistre, { n: 700, len: 9, w: 0.3, k: 0.6, dir: () => 0, bend: 0, jit: 0.04, where: (s) => 0.12 + smooth(0.4, 0.8, s) * 0.7 });
      p.shine(c, 0.9, 0.6, 0.3).cover(p.mask(fill(out, ...collar)), 0.95).lamps(Array.from({ length: 17 }, (_, i) => [15.8 + i * 11.2, 0, 1.2]), 0.9);
    } else p.cover(p.mask(fill(out)), 0.5);
    p.line([[...xs.map((x) => [x, -w(x)])], [...xs.map((x) => [x, w(x)])]], pig.bistre, { w: 0.55, k: 0.9, closed: false, side: 0.5 });
    p.line(Array.from({ length: 34 }, (_, i) => { const x = 13 + i * 5.6, h = w(x) * 0.86; return ell(x, 0, 1.6, h, -1.3, 1.3, 5); }), pig.bistre, { w: 0.4, k: 0.65, closed: false, side: 0 });
    p.line(collar, pig.bistre, { w: 0.6, k: 0.95 });
  },
};

const lysosome = {
  name: 'Lysosome', lum: [1, 0.52, 0.80], box: [-38, -34, 40, 38], seed: 19,
  paint(p) {
    const out = oval(0, 0, 27.5, 25.5, { seed: 12, jit: 0.05, n: 9 }), scrap = spline([[-13, 1], [-9, -8], [2, -11], [10, -6], [6, 1], [-3, 4], [-8, 9]], true, 1.5), scrap2 = spline([[6, 9], [13, 6], [16, 12], [9, 16]], true, 1.5), folds = [[[-8, 1], [-6, -5]], [[-3, 0], [-1, -7]], [[2, -2], [4, -8]]], r = rng(31), spots = Array.from({ length: 34 }, () => { const a = r() * 6.3, q = Math.sqrt(r()) * 22; return [Math.cos(a) * q, Math.sin(a) * q * 0.93, 0.5 + r() * 0.9]; });
    p.shadow(fill(out), { dx: 3, dy: 4, r: 2.4, k: 0.34 });
    if (!p.sketch) {
      const b = p.brushed(fill(out), { dx: 0.6, dy: -0.4, wander: 1 }), s = p.brushed(fill(scrap, scrap2), { wander: 0.6 });
      p.relief(b, 11, 0.7).relief(s, 2.5, 1).light({ limb: 0.8, soft: 0.5 });
      p.wash(b, pig.orchil, { k: 0.42, vary: 1.2, edge: 1, er: 2.6, f: 0.6 }).wash(b, pig.slate, { k: 0.26, vary: 1.6, edge: 0.5, f: 0.8 }).wash(s, pig.ochre, { k: 0.5, vary: 1, edge: 0.8, er: 1 }).wash(s, pig.umber, { k: 0.4, vary: 1.2, edge: 0.4 });
      p.glaze(b, [[pig.orchil, 0.42, 0.75, 0.26], [pig.slate, 0.55, 0.9, 0.42]]).glaze(s, [[pig.bistre, 0.42, 0.8, 0.55]]);
      p.strokes(b, pig.bistre, { n: 420, len: 5, w: 0.34, k: 0.55, jit: 0.15, where: (q) => smooth(0.42, 0.85, q) }).strokes(b, pig.madder, { n: 260, len: 4, w: 0.4, k: 0.5, turn: 1.4, where: (q) => 0.4 });
      p.rim(b, 3, 0.45).shine(b, 0.91, 0.7, 0.45).glow(s, 0.7).cover(p.mask(fill(out)), 0.93);
    } else p.cover(p.mask(fill(out)), 0.5);
    p.line([out], pig.bistre, { w: 0.7, k: 0.95, side: 0.7, twice: 0.6 }).line([out.map(([x, y]) => [x * 0.9, y * 0.9])], pig.madder, { w: 0.42, k: 0.8, skip: 0.3 }).line([scrap, scrap2], pig.bistre, { w: 0.5, k: 0.9 }).line(folds, pig.bistre, { w: 0.6, k: 0.8, closed: false }).dots(spots, pig.bistre, { k: 0.75 });
  },
};

const golgi = {
  name: 'Golgi body', lum: [1, 0.80, 0.36], box: [-46, -36, 48, 40], seed: 23,
  paint(p) {
    const sac = (i) => { const R = 58 - i * 3.5, y = 46 - i * 9.4, a = 0.52 - i * 0.045, up = ell(0, y + 0, R, R * 0.95, -Math.PI / 2 - a, -Math.PI / 2 + a, 12), dn = ell(0, y + 0, R - 5.6, (R - 5.6) * 0.95, -Math.PI / 2 + a * 1.02, -Math.PI / 2 - a * 1.02, 12); return spline([...up, [up.at(-1)[0] + 3.6, (up.at(-1)[1] + dn[0][1]) / 2 + 1], ...dn, [up[0][0] - 3.6, (up[0][1] + dn.at(-1)[1]) / 2 + 1]], true, 2).map(([x, yy]) => [x + Math.sin(i * 2.1) * 1.6, yy + 6]); };
    const sacs = [0, 1, 2, 3, 4].map(sac).map((s) => s.map(([x, y]) => [x, y + 2])), buds = [[-36, -4, 3.7], [-33, 12, 4.4], [36, 6, 4.2], [34, -11, 3.4], [12, -28, 3.2], [-14, -27, 3.8], [27, 21, 3.4]].map(([x, y, r], i) => oval(x, y, r, r * 0.94, { seed: i + 4 }));
    p.shadow(fill(...sacs, ...buds), { dx: 2.4, dy: 4, r: 2.2, k: 0.34 });
    if (!p.sketch) {
      const b = p.brushed(fill(...sacs), { wander: 0.5, dx: 0.5 }), v = p.brushed(fill(...buds), { wander: 0.4 });
      p.relief(b, 2.6, 1.1).relief(v, 2.6, 1.2).light({ limb: 0.7, soft: 0.4 });
      p.wash(b, pig.leadtin, { k: 0.6, vary: 0.8, edge: 0.5, er: 1 }).wash(b, pig.redochre, { k: 0.2, vary: 1.8, f: 0.6, edge: 0.6 }).wash(v, pig.redochre, { k: 0.32, vary: 1, edge: 0.8, er: 1 });
      p.glaze(b, [[pig.ochre, 0.38, 0.65, 0.5], [pig.redochre, 0.5, 0.85, 0.4], [pig.bistre, 0.68, 1, 0.35]]).glaze(v, [[pig.redochre, 0.45, 0.8, 0.5]]);
      p.strokes(b, pig.bistre, { n: 900, len: 6, w: 0.32, k: 0.6, jit: 0.1, where: (q) => smooth(0.4, 0.8, q) * 0.9 + 0.04 });
      p.shine(b, 0.92, 0.6, 0.35).shine(v, 0.93, 0.7, 0.5).glow(v, 0.7).cover(p.mask(fill(...sacs, ...buds)), 0.94);
    } else p.cover(p.mask(fill(...sacs, ...buds)), 0.5);
    p.line(sacs, pig.bistre, { w: 0.6, k: 0.95, side: 0.6 }).line(buds, pig.bistre, { w: 0.55, k: 0.9 });
  },
};

const centriole = {
  name: 'Centriole', lum: [0.50, 0.74, 1], box: [-42, -34, 44, 38], seed: 29,
  paint(p) {
    const A = [-6, 7], ax = [Math.cos(-0.42), Math.sin(-0.42)], nx = [-ax[1], ax[0]], at = (u, v) => [A[0] + ax[0] * u + nx[0] * v, A[1] + ax[1] * u + nx[1] * v], R = 11.5, tube = [], ribs = [];
    const cap = (u, a0, a1) => ell(0, 0, 4.6, R, a0, a1, 12).map(([x, y]) => at(u + x, y)); tube.push([...cap(-26, Math.PI / 2, Math.PI * 1.5), ...cap(24, -Math.PI / 2, Math.PI / 2)]);
    for (let i = -4; i <= 4; i++) { const v = R * Math.sin((i / 4.4) * 1.45), k = Math.sqrt(1 - (v / R) ** 2) * 4.6; ribs.push([at(-26 - k * 0.0, v), at(0, v), at(24 + k, v)]); }
    const C = [17, -12], ring = oval(C[0], C[1], 15, 14, { seed: 6, jit: 0.02 }), hole = oval(C[0], C[1], 5.5, 5, { seed: 7 }), trip = []; for (let i = 0; i < 9; i++) { const a = i * 0.698; for (let j = 0; j < 3; j++) { const b = a + j * 0.17, q = 12.2 - j * 2.1; trip.push(oval(C[0] + Math.cos(b) * q, C[1] + Math.sin(b) * q * 0.94, 1.55, 1.5, { n: 6, seed: i + j })); } }
    p.shadow(fill(...tube, ring), { dx: 2.4, dy: 4, r: 2.2, k: 0.34 });
    if (!p.sketch) {
      const r = p.brushed(fill(ring), { wander: 0.6 }), t = minus(p.brushed(fill(...tube), { wander: 0.7 }), r), o = p.mask(fill(...trip));
      p.relief(t, 7, 1).relief(o, 1.2, 1).relief(r, 3, 0.6).light({ limb: 0.7, soft: 0.4 });
      p.wash(t, pig.smalt, { k: 0.4, vary: 1, edge: 0.7 }).wash(t, pig.ochre, { k: 0.2, vary: 1.5, edge: 0 }).wash(r, pig.warmgrey, { k: 0.35, vary: 1, edge: 0.6 }).wash(o, pig.azurite, { k: 0.5, edge: 0.5, er: 0.8 });
      p.glaze(t, [[pig.slate, 0.42, 0.75, 0.5], [pig.indigo, 0.6, 1, 0.4]]).glaze(r, [[pig.slate, 0.42, 0.8, 0.5]]);
      p.strokes(t, pig.indigo, { n: 500, len: 8, w: 0.34, k: 0.6, dir: () => -0.42, bend: 0, jit: 0.05, where: (s) => smooth(0.4, 0.8, s) });
      p.cover(p.mask(fill(...tube, ring)), 0.94).glow(o, 0.8);
    } else p.cover(p.mask(fill(...tube, ring)), 0.5);
    p.line(tube, pig.indigo, { w: 0.65, k: 0.95 }); p.line(ribs.map((q) => q), pig.indigo, { w: 0.45, k: 0.75, closed: false, side: 0 });
    if (p.sketch) { const m = p.mask(fill(ring)); p.lift.call({ sketch: false, R: p.R, G: p.G, B: p.B }, m, 1); }
    p.line([ring, hole], pig.indigo, { w: 0.6, k: 0.95 }).line(trip, pig.indigo, { w: 0.42, k: 0.9 });
  },
};

/** The cell itself: a soft, lopsided thing that is not a dish. `ky` stretches it on tall screens. */
export const cellShape = (ky) => spline([[-156, 18], [-160, -28], [-142, -78], [-104, -116], [-52, -132], [-8, -120], [30, -108], [74, -118], [118, -104], [147, -66], [156, -16], [142, 34], [108, 66], [74, 88], [40, 116], [-8, 130], [-62, 124], [-110, 98], [-142, 62]].map(([x, y]) => [x, y * ky]), true, 4);
export const cell = (ky) => ({
  name: 'Cell', box: [-178, -150 * ky, 176, 150 * ky], seed: 31, lum: [1, 0.46, 0.36],
  paint(p) {
    const out = cellShape(ky), n = out.length, inn = (q) => out.map(([x, y], i) => { const a = out[(i + n - 2) % n], b = out[(i + 2) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - ((b[1] - a[1]) / l) * q, y + ((b[0] - a[0]) / l) * q]; }), in1 = inn(5.2), r = rng(40);
    // short hairs all around, combed by the current; every ninth one carries a lamp
    const hair = [], tip = []; for (let i = 0; i < n; i++) { const a = out[i], b = in1[i], nx = (a[0] - b[0]) / 5.2, ny = (a[1] - b[1]) / 5.2, l = 6.5 + r() * 5, t = 0.35 + r() * 0.3; hair.push([[a[0], a[1]], [a[0] + nx * l * 0.6, a[1] + ny * l * 0.6], [a[0] + nx * l - ny * l * t, a[1] + ny * l + nx * l * t]]); if (i % 9 === 4) tip.push([a[0] - nx * 2.6, a[1] - ny * 2.6, 1.5]); }
    p.shadow(fill(out), { dx: 3, dy: 7, r: 5, k: 0.3 });
    if (!p.sketch) {
      const b = p.brushed(fill(out), { dx: 0.9, dy: 0.7, wander: 1.6 }), m = p.brushed(fill(in1), { wander: 0.8 }), skin = minus(b, m), far = p.blur(p.mask(fill(oval(-10, -10 * ky, 108, 88 * ky))), 26).map((v) => 1 - v * 0.80), rose = p.blur(p.mask(fill(oval(96, -40 * ky, 46, 56 * ky), oval(-96, 60 * ky, 44, 34 * ky))), 20), cool = p.blur(p.mask(fill(oval(-84, -60 * ky, 56, 48 * ky))), 22);
      p.relief(b, 30, 0.42).relief(skin, 2, 0.4).light({ limb: 0.9, soft: 1 });
      p.wash(m, pig.ochre, { k: 0.27, vary: 1.5, f: 0.36, edge: 2.4, er: 6, tide: 1.1, by: far, gran: 0.4 }).wash(m, pig.pink, { k: 0.40, vary: 2.0, f: 0.3, edge: 1.6, er: 11, tide: 1.2, by: far, gran: 0.35 });
      p.wash(m, pig.leadtin, { k: 0.18, vary: 2, f: 0.26, edge: 0, tide: 0.4 }).wash(m, pig.orchil, { k: 0.12, vary: 1.8, f: 0.3, edge: 0, tide: 0.5, by: rose }).wash(m, pig.verdigris, { k: 0.12, vary: 1.8, f: 0.3, edge: 0, tide: 0.5, by: cool });
      p.wash(skin, pig.leadtin, { k: 0.3, vary: 1.6, f: 0.4, edge: 0.3 }).wash(skin, pig.redochre, { k: 0.30, vary: 1, edge: 0.4 });
      p.glaze(b, [[pig.ochre, 0.42, 0.62, 0.18, 0.5], [pig.redochre, 0.52, 0.85, 0.20, 0.7]]);
      p.strokes(m, pig.redochre, { n: 2400, len: 17, w: 0.32, k: 0.42, jit: 0.05, where: (s) => smooth(0.42, 0.72, s) * 0.8 });
      p.strokes(m, pig.bistre, { n: 500, len: 11, w: 0.32, k: 0.3, jit: 0.08, where: (s) => smooth(0.54, 0.8, s) });
      p.cover(p.mask(fill(out)), 0.42).cover(skin, 0.75).lamps(tip, 0.85);
    }
    p.line(hair, p.sketch ? pig.graphite : pig.redochre, { w: 0.6, k: 0.8, closed: false, side: 0, taper: 2 });
    p.line([out], p.sketch ? pig.graphite : pig.bistre, { w: 0.95, k: 0.9, side: 0.7, press: 0.8, twice: 1 }).line([in1], pig.redochre, { w: 0.5, k: 0.8, side: 0.4, press: 0.8 });
    if (!p.sketch) { // the folded sheet beside the nucleus, and the threads that keep everything in its place
      const er = []; for (let i = 0; i < 4; i++) er.push(spline(Array.from({ length: 9 }, (_, j) => { const a = -0.30 + j * 0.145, R = 57 + i * 5 + Math.sin(j * 1.7 + i) * 1.5; return [-6 + Math.cos(a) * R, -8 * ky + Math.sin(a) * R * 0.95]; }), false, 3)); const e = p.mask((c) => er.forEach((q) => band(q, 3.2)(c))); p.wash(e, pig.orchil, { k: 0.42, vary: 1.2, edge: 0.8, er: 1 }).line(er, pig.plum, { w: 0.42, k: 0.6, closed: false, dy: 1.6 }).dots(er.flatMap((q) => q.filter((_, i) => i % 2).map(([x, y]) => [x + 0.6, y - 2.1, 0.7])), pig.bistre, { k: 0.55 }).cover(e, 0.6);
      const web = Array.from({ length: 15 }, (_, i) => { const a = i * 0.4189 + 0.2, q = in1[Math.round((((a / 6.2832) % 1) * n + n * 0.52)) % n], b = [Math.cos(Math.atan2(q[1], q[0])) * 50, -10 + Math.sin(Math.atan2(q[1], q[0])) * 48]; return spline([b, [(b[0] + q[0]) / 2 + (r() - 0.5) * 22, (b[1] + q[1]) / 2 + (r() - 0.5) * 22], q], false, 5); }); p.line(web, pig.redochre, { w: 0.32, k: 0.55, closed: false, side: 0, skip: 0.3 });
      p.dots(Array.from({ length: 90 }, () => { const a = r() * 6.3, q = Math.sqrt(r()); return [Math.cos(a) * q * 138, Math.sin(a) * q * 108 * ky, 0.4 + r() * 0.8, 0.4 + r() * 0.5]; }), pig.umber, { k: 0.6 }); }
  },
});

export const parts = { mito, nucleus, nucleolus, vacant, drop, chloroplast, ribosomes, vacuole, flagellum, lysosome, golgi, centriole, cell: cell(1) };
/** The colour a piece shines in, without painting it. */
export const lumOf = Object.fromEntries(Object.entries(parts).map(([k, p]) => [k, p.lum]));
