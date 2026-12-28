// The cell at work.
import * as G from './gfx.js';
import { IDX } from './palette.js';
import * as Wd from './world.js';
import * as O from './organs.js';
import { BOLT, TWO, DONE } from './icons.js';
const { TEXT, TINY, BIG } = Wd, TAU = Math.PI * 2;
const PARTS = {
  nucleus: ['Nucleus', 'Reads the instructions aloud. Nobody asked.'],
  mitoA: ['Mitochondrion', 'Gets more out of every meal. Never lets you forget it.'],
  mitoB: ['Mitochondrion', 'Gets more out of every meal. Never lets you forget it.'],
  chloro: ['Chloroplast', 'Eats sunlight. Calls it work.'],
  ribo: ['Ribosomes', 'Build whatever the note says. Never read the note.'],
  vacuole: ['Vacuole', 'Mostly water. Holds its own in a crisis.'],
  tail: ['Flagellum', 'Goes places. Has never once picked the place.'],
  empty: ['Empty place', 'Room for one more. It is getting impatient.'],
};
const SHOP = [
  { id: 'lyso', name: 'Lysosome', price: '4.1k', cost: 4.1, say: 'Eats the leftovers. Somebody has to.' },
  { id: 'golgi', name: 'Golgi body', price: '9.8k', cost: 9.8, say: 'Packs things. Ships things. Asks for nothing.' },
  { id: 'centri', name: 'Centriole', price: '31k', cost: 31, say: 'Pulls the cell apart when it is time. Relax.' },
];
// Where parts sit, as shares of the cell's radius.
const SEAT = { nucleus: [-0.04, -0.03], chloro: [-0.4, -0.55], mitoA: [0.3, -0.62], mitoB: [0.68, -0.03], vacuole: [-0.64, 0.14], ribo: [-0.16, 0.62], empty: [0.44, 0.5] };
// One round of the engine: what leaves where, when, and what it sets off.
const LOOP = 6.6, ROUND = [
  [0.2, 0.9, 'chloro', 'mitoA', 'SUGAR'], [1.8, 0.9, 'mitoA', 'nucleus', 'SPARK'], [2.9, 0.9, 'nucleus', 'ribo', 'NOTE'], [4.4, 1.1, 'ribo', 'skin', 'PROTEIN'],
  [2.2, 1.2, 'chloro', 'mitoB', 'SUGAR'], [4.1, 0.9, 'mitoB', 'tail', 'SPARK'], [3.7, 1, 'mitoA', 'vacuole', 'SPARK'], [5.3, 0.9, 'chloro', 'vacuole', 'SUGAR'],
];
const NEXT = { chloro: ['mitoB', 'SUGAR'], mitoA: ['nucleus', 'SPARK'], mitoB: ['tail', 'SPARK'], nucleus: ['ribo', 'NOTE'], ribo: ['skin', 'PROTEIN'], vacuole: ['chloro', 'SUGAR'], tail: null };
const EXTRA = { lyso: [[2.5, 0.9, 'mitoB', 'empty', 'CRUMB'], [4, 1, 'empty', 'mitoA', 'SPARK']], golgi: [[5, 0.8, 'ribo', 'empty', 'PROTEIN'], [6.2, 1, 'empty', 'skin', 'SPARK']], centri: [] };

export function create() { return { sel: 'mitoA', fly: [], hit: {}, energy: 12.4, growth: 64, fitted: null, press: {}, last: -1, look: [0, 0], say: null, swim: 0, ring: -9, blink: 0 }; }
const ease = (k) => k * k * (3 - 2 * k);

let seat = {}, shape = null;
function place(st, L) {
  const floor = L.ground, slim = floor < 147, top = slim ? 25 : 22, room = floor - top;
  const rx = Math.min(slim ? 46 : 60, Math.round(G.W / 2 - (slim ? 14 : 11))), ry = Math.min(Math.round(room / 2 - (slim ? 3 : 18)), rx - 2);
  const cx = Math.round(G.W / 2 - (slim ? 12 : 3)), cy = Math.round(top + (slim ? room / 2 + 1 : ry + 7 + (room - ry * 2 - 14) * 0.25));
  if (!shape || shape.rx !== rx || shape.ry !== ry) {
    const w = rx * 2 + 13, h = ry * 2 + 13, ang = new Uint8Array(w * h), far = new Float32Array(w * h), sun = new Float32Array(w * h), dim = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x - (w >> 1)) / rx, dy = (y - (h >> 1)) / ry; ang[y * w + x] = Math.round((Math.atan2(dy, dx) / TAU + 1) * 256) & 255; far[y * w + x] = Math.hypot(dx, dy); const s = sun[y * w + x] = -(dx * 0.55 + dy * 0.83); dim[y * w + x] = Math.max(0, 1.35 - s * 1.35 + (dx * dx + dy * dy) * 0.55); }
    shape = { rx, ry, w, h, ang, far, sun, dim, lab: new Uint8Array(w * h).fill(9), rim: Int32Array.from([...far.keys()].filter((k) => far[k] > 0.8)) };
  }
  return { cx, cy, rx, ry, slim, floor };
}
const FAR = [[0.09, 0.2, 2], [0.82, 0.42, 1], [0.95, 0.12, 0], [0.12, 0.72, 0], [0.7, 0.9, 2], [0.36, 0.95, 1]];
function drifters(floor, t) { // Glassy algae far behind: one step lighter than the water they float in.
  FAR.forEach(([fx, fy, kind], k) => {
    const x = ((fx * G.W + t * (0.9 + k * 0.23)) % (G.W + 40)) - 20, y = 26 + fy * (floor - 40) + Math.sin(t * 0.3 + k * 2) * 2.4;
    if (kind === 0) G.disc(x, y, 6.5, 6.5, (a, b, d, dx, dy) => { if (d > 0.72 || d < 0.08 || (Math.abs(Math.atan2(dy, dx) * 8 / Math.PI % 2) < 0.7 && d < 0.6)) G.lift(a, b); });
    if (kind === 1) G.disc(x, y, 11.5, 3.6, (a, b, d) => { if (d > 0.6 || (a - Math.round(x)) % 3 === 0) G.lift(a, b); });
    if (kind === 2) for (let q = 0; q < 6; q++) G.line(x, y, x + Math.cos(q * TAU / 6 + 0.3) * 7, y + Math.sin(q * TAU / 6 + 0.3) * 7, 0, (n) => { const a = x + Math.cos(q * TAU / 6 + 0.3) * n, b = y + Math.sin(q * TAU / 6 + 0.3) * n; if (n > 1 && n < 8) { G.lift(Math.round(a), Math.round(b)); } return false; });
  });
}
function flagellum(B, t, power, sel) {
  const a0 = B.slim ? 0.2 : 0.98, bx = B.cx + Math.cos(a0) * (B.rx - 1), by = B.cy + Math.sin(a0) * (B.ry - 1), len = B.slim ? 44 : 66, pts = [];
  let x = bx, y = by, dir = a0 + (B.slim ? 0.25 : -0.1);
  const amp = 0.55 + power * 0.5, sp = 3.2 + power * 7; seat.phase = (seat.phase || 0) + sp / 30;
  for (let s = 0; s < len; s += 0.5) { const k = s / len, turnTo = B.slim ? 1.3 * k : 2.3 * Math.min(1, k * 1.7); const d = dir + turnTo + Math.sin(k * 9 - seat.phase) * amp * Math.min(1, k * 3); x += Math.cos(d) * 0.5; y += Math.sin(d) * 0.5; pts.push([x, y, k < 0.12 ? 2.6 : 2.1 - k * 1.5]); }
  const brush = (px, py, r, c) => { const q = Math.round(px), w = Math.round(py); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= r * r + 0.3) G.dot(q + i, w + j, c); };
  if (sel) for (const [px, py, r] of pts) brush(px, py, r + 2, 'w');
  for (const [px, py, r] of pts) brush(px, py, r + 1, 'f');
  for (const [px, py, r] of pts) brush(px, py, r, 'd');
  pts.forEach(([px, py, r], n) => { if (r > 0.8) brush(px - 0.6, py - 0.6, r - 0.9, (n >> 3) % 3 ? 'c' : 'b'); });
  G.disc(bx + 1, by, 4.5, 4.5, (a, b, d) => (d > 0.62 ? 'f' : d > 0.3 ? 'o' : 'y'));
  seat.tail = [pts[30][0], pts[30][1]]; seat.tailMid = [pts[Math.min(56, pts.length - 1)][0], pts[Math.min(56, pts.length - 1)][1]];
}
const LIFE = [...'abcdef'].map((q) => IDX[q]), inv = new Float32Array(256);
function body(B, t, st) {
  const { w, h, ang, far, lab, sun, dim, rim } = shape, ringAge = t - st.ring, P = G.P, W = G.W;
  for (let a = 0; a < 256; a++) { const q = a / 256 * TAU; let r = 1 + Math.sin(q * 2 + t * 0.9) * 0.016 + Math.sin(q * 3 - t * 1.2) * 0.014 + Math.sin(q + 1) * 0.012;
    if (ringAge < 1.2) { const d = Math.abs(((q - st.ringAt + TAU * 1.5) % TAU) - Math.PI); r += Math.max(0, 0.055 - Math.abs(d - ringAge * 3.4) * 0.09) * (1.2 - ringAge); }
    inv[a] = r; }
  for (let q = 0; q < rim.length; q++) { const k = rim[q]; lab[k] = far[k] <= inv[ang[k]] ? 9 : 0; }
  // Peel the shape like an onion: outline, heads of the outer layer, tails, heads of the inner layer.
  peel(lab, w, rim, 0, 1, false); peel(lab, w, rim, 1, 2, true); peel(lab, w, rim, 2, 3, false); peel(lab, w, rim, 3, 4, true);
  const [a_, b_, c_, d_, e_, f_] = LIFE, ox = B.cx - (w >> 1), oy = B.cy - (h >> 1);
  for (let y = 0, k = 0; y < h; y++) { const Y = oy + y, row = Y * W; for (let x = 0; x < w; x++, k++) { const l = lab[k], X = ox + x; if (l === 0 || X < 0 || X >= W) continue; const s = sun[k]; let c;
    if (l === 9) { const v = dim[k], m = v | 0; c = a_ + Math.min(3, (v - m - 0.65) / 0.35 > G.D2[(Y & 1) * 2 + (X & 1)] ? m + 1 : m); }
    else if (l === 1) c = s > 0.55 ? e_ : f_;
    else if (l === 2) c = (x + y) & 1 ? (s > -0.25 ? a_ : b_) : s > 0.2 ? b_ : s > -0.45 ? c_ : d_;
    else if (l === 3) c = s > 0.3 ? d_ : e_;
    else c = s > 0 ? a_ : s > -0.5 ? b_ : c_;
    P[row + X] = c; } }
}
function peel(lab, w, rim, from, to, round) { for (let q = 0; q < rim.length; q++) { const k = rim[q]; if (lab[k] === 9 && (lab[k - 1] === from || lab[k + 1] === from || lab[k - w] === from || lab[k + w] === from || (round && (lab[k - w - 1] === from || lab[k - w + 1] === from || lab[k + w - 1] === from || lab[k + w + 1] === from)))) lab[k] = to; } }
// Small bubbles and grains adrift in the cytoplasm.
function specks(B, t) {
  for (let k = 0; k < (B.slim ? 9 : 16); k++) { const a = G.hash(k * 5) * TAU + t * 0.03 * (k & 1 ? 1 : -1), r = 0.25 + G.hash(k * 5 + 1) * 0.6, x = Math.round(B.cx + Math.cos(a) * r * B.rx + Math.sin(t * 0.5 + k)), y = Math.round(B.cy + Math.sin(a) * r * B.ry + Math.cos(t * 0.4 + k * 2));
    if (k % 3) { for (const [i, j] of [[1, 0], [0, 1], [2, 1], [1, 2]]) G.sink(x + i, y + j); G.lift(x + 1, y + 1); } else { G.sink(x, y); G.sink(x + 1, y); G.sink(x, y + 1); G.sink(x + 1, y + 1); } }
}
function folds(B, x, y, r, t) { // Endoplasmic reticulum: sheets folded round the nucleus, one step darker than the cell's inside.
  for (let n = 0; n < 3; n++) { const R = r + 4 + n * 4; for (let a = -0.4 + n * 0.12; a < 1.9 - n * 0.16; a += 0.6 / R) { const q = a + 0.15, rr = R; const X = Math.round(x + Math.cos(q) * rr), Y = Math.round(y + Math.sin(q) * rr); const c = G.at(X, Y); if (c === IDX.a || c === IDX.b || c === IDX.c) { G.dot(X, Y, (Math.round(a * R / 3) % 4) ? 'd' : 'e'); } } }
}
function nucleus(x, y, r, st, t, hot, sel) {
  const pop = hot < 0.12 ? 1 : hot < 0.24 ? -1 : hot < 0.36 ? 1 : 0, rx = r + pop, ry = r - pop;
  if (sel) G.disc(x, y, rx + 1.4, ry + 1.4, 'w');
  G.disc(x, y, rx + 0.4, ry + 0.4, 'U');
  G.disc(x, y, rx - 0.7, ry - 0.7, (X, Y, d, dx, dy) => { const s = dx * 0.55 + dy * 0.83, a = Math.atan2(dy, dx); if (d > 0.8) { const pore = ((a / TAU * 14 + 14) % 1) < 0.24; return pore ? 'U' : s < -0.3 ? 'v' : s < 0.45 ? 'V' : 'u'; } if (d > 0.62) return 'U'; const v = 1.2 + s * 1.3; return 'vVuU'[Math.max(0, Math.min(3, G.band(v, X, Y, 0.4)))]; });
  const lx = Math.round(st.look[0] * 3.4), ly = Math.round(st.look[1] * 2.6), px = Math.round(x) + lx, py = Math.round(y) + ly;
  G.disc(px, py, 5.4, 5.4, (X, Y, d) => (d > 0.66 ? 'v' : '8')); G.disc(px, py, 3.3, 3.3, '8');
  G.rect(px - 2, py - 2, 2, 2, 'w'); G.dot(px + 1, py + 2, 'u');
  // The lid. It is never quite open, unless something just happened.
  const b = t - st.blink, lid = b < 0.07 || (b > 0.21 && b < 0.28) ? 0.55 : b < 0.21 ? 1 : hot < 0.7 ? 0 : 0.3, cut = Math.round(-ry + 3 + lid * (ry * 1.7));
  if (lid) G.disc(x, y, rx - 1.6, ry - 1.6, (X, Y, d) => { const j = Y - Math.round(y); const arc = cut + Math.round(((X - x) / rx) ** 2 * -2.4 + 1); return j < arc - 1 ? (j < arc - 5 ? 'v' : 'V') : j < arc ? 'U' : null; });
}
function vacuole(x, y, r, t, hot, sel) {
  const pop = hot < 0.12 ? 1 : hot < 0.24 ? -1 : 0, rx = r + pop + (Math.sin(t * 1.7) > 0.6 ? 0.5 : 0), ry = r - pop;
  if (sel) G.disc(x, y, rx + 1.4, ry + 1.4, 'w');
  G.disc(x, y, rx + 0.4, ry + 0.4, 'J');
  G.disc(x, y, rx - 0.7, ry - 0.7, (X, Y, d, dx, dy) => { const s = dx * 0.55 + dy * 0.83, lvl = -0.28 + Math.sin(dx * 3 + t * 3.1) * (hot < 1 ? 0.16 : 0.06); if (d > 0.76) return s < 0.2 ? 'i' : 'I'; if (dy < lvl) return 'i'; if (dy < lvl + 0.12) return 'w'; return G.band(1.1 + s * 0.9, X, Y) > 1 ? 'j' : 'I'; });
  G.rect(x - 5, y - 6, 3, 1, 'w'); G.rect(x - 6, y - 5, 1, 2, 'w');
  for (const [a, b] of [[-2, 3], [3, 1]]) { const bob = Math.round(Math.sin(t * 1.3 + a) * 1); G.rect(x + a, y + b + bob, 2, 2, 'y'); G.dot(x + a + 1, y + b + bob + 1, 'Y'); }
}
function ribosomes(x, y, t, hot, sel) {
  const run = hot < 1.5 ? t * 14 : t * 1.6, strand = (k) => Math.round(Math.sin(k / 5.2) * 1.8);
  const all = []; for (let n = 0; n < 5; n++) { const k = -17 + ((n * 8 + run) % 40); if (k > -18 && k < 19) all.push(k); }
  if (sel) for (const k of all) G.halo(O.RIBO[0], x + k - 2, y + strand(k) - 4, 'w');
  for (let k = -20; k <= 20; k++) G.dot(x + k, y + strand(k), (k + Math.round(run) & 3) ? 'U' : 'v');
  for (const k of all) { const f = hot < 1.5 && (t * 12 + k | 0) & 1; G.blit(O.RIBO[f ? 1 : 0], x + k - 2, y + strand(k) - 4); const n = Math.round((k + 18) / 9); for (let q = 0; q < n; q++) { const X = x + k + [0, 1, 1, 0][q & 3], Y = y + strand(k) - 5 - q; G.dot(X + 1, Y, 'R'); G.dot(X, Y, q & 1 ? 'r' : 'p'); } }
}
// The eye sees everything, but nothing crosses it: travellers start and stop at the edge of the nucleus.
function rim(pos, id, other, r) { const [x, y] = pos[id]; if (id !== 'nucleus') return [x, y]; const dx = pos[other][0] - x, dy = pos[other][1] - y, n = Math.hypot(dx, dy) || 1; return [x + dx / n * r, y + dy / n * r]; }
const beat = (hot, seq) => seq[Math.min(seq.length - 1, (hot * 14) | 0)] ?? 0;
const SPRINGS = [1, 1, 2, 2, 3, 4, 0];

export function draw(st, t, dt, still) {
  const L = Wd.layout(true), B = place(st, L), hits = [], press = (id) => t - (st.press[id] ?? -9) < 0.13;
  st.B = B; const since = (id) => (still ? 9 : t - (st.hit[id] ?? -9));
  // The engine's clock.
  const now = t % LOOP, was = st.last < 0 ? -1 : st.last % LOOP;
  if (!still) for (const [at, dur, from, to, kind] of [...ROUND, ...(st.fitted ? EXTRA[st.fitted] : [])]) if (st.last >= 0 && (was <= now ? at > was && at <= now : at > was || at <= now)) st.fly.push({ t0: t, dur, from, to, kind });
  st.last = t;
  for (const f of st.fly) if (!f.done && t >= f.t0 + f.dur) { f.done = 1; st.hit[f.to] = t; if (f.to === 'tail') st.swim = t; if (f.to === 'skin') { st.ring = t; st.ringAt = f.ang; st.growth = Math.min(99, st.growth + 0.25); st.energy = Math.min(99, st.energy + 0.02); } }
  st.fly = st.fly.filter((f) => !f.done);
  const surge = Math.max(0, 1 - since('tail') / 1.8); B.cy += Math.round(Math.sin(t * 0.8) * 1.4 - ease(Math.min(1, surge * 1.4)) * 3); B.cx += Math.round(Math.sin(t * 0.5 + 1) * 1.2);
  if (still) st.blink = t - 1; else if (t - st.blink > 3.7 + G.hash(st.blink * 10 | 0) * 3) st.blink = t;

  Wd.water(B.floor + 6, t); drifters(B.floor, t);
  flagellum(B, t, surge, st.sel === 'tail');
  body(B, t, st);
  specks(B, t);
  const pos = {}; for (const [k, [a, b]] of Object.entries(SEAT)) { const sw = Math.sin(t * 0.9 + a * 9) * 0.7, sv = Math.cos(t * 0.7 + b * 7) * 0.7; pos[k] = [Math.round(B.cx + a * B.rx + sw), Math.round(B.cy + b * B.ry + sv)]; }
  pos.tail = seat.tail; pos.skin = [B.cx + Math.cos(2.2) * B.rx, B.cy + Math.sin(2.2) * B.ry];
  const nr = B.slim ? 12 : 15; folds(B, ...pos.nucleus, nr, t);
  // Parts.
  const sprung = (set, id, p) => { const h = since(id), s = set[beat(h, SPRINGS)]; if (st.sel === id) G.halo(s, Math.round(p[0] - s.w / 2), Math.round(p[1] - s.h / 2), 'w'); G.blitC(s, p[0], p[1]); };
  { const h = since('chloro'), lit = h < 0.6 ? Math.ceil(h * 9) : 0; sprung(O.CHLORO_F[Math.min(5, lit)], 'chloro', pos.chloro); }
  for (const [id, set] of [['mitoA', O.MITO_F], ['mitoB', O.MITO_T]]) { const h = since(id), f = h < 1 ? (h * 8 | 0) & 1 : (t * 1.2 | 0) & 1; sprung(set[f], id, pos[id]); }
  vacuole(...pos.vacuole, B.slim ? 9.5 : 12, t, since('vacuole'), st.sel === 'vacuole');
  ribosomes(...pos.ribo, t, since('ribo'), st.sel === 'ribo');
  socket(st, pos.empty, t, since('empty'));
  // The eye follows the work.
  const seen = st.fly[st.fly.length - 1]; let aim = st.gaze && t - st.gaze.t < 1.6 ? pos[st.gaze.id] : seen ? seen.at : null; const want = aim ? [aim[0] - pos.nucleus[0], aim[1] - pos.nucleus[1]] : [-20, -30], far = Math.hypot(...want) || 1;
  st.look = st.look.map((v, k) => v + (want[k] / far - v) * 0.22);
  nucleus(...pos.nucleus, nr, st, t, since('nucleus'), st.sel === 'nucleus');
  // Sunlight on its way to the chloroplast.
  if (!still) { const k = ((t % LOOP) + 1.1) % (LOOP / 3) / 0.9; if (k < 1) for (let n = 0; n < 3; n++) { const q = Math.min(1, k * 1.15 + n * 0.09 - 0.1); if (q > 0 && q < 1) { const sx = pos.chloro[0] - 26, sy = pos.chloro[1] - 44; const X = Math.round(sx + (pos.chloro[0] - sx) * q + n * 3 - 3), Y = Math.round(sy + (pos.chloro[1] - 4 - sy) * q); G.dot(X, Y, 'w'); G.dot(X - 1, Y - 1, 'y'); G.dot(X - 1, Y - 2, 'Y'); } } else if (k < 1.1 && since('chloro') > 1) st.hit.chloro = t; }
  // Travellers.
  for (const f of st.fly) { const k = ease(Math.min(1, (t - f.t0) / f.dur)), a = rim(pos, f.from, f.to, nr), b = rim(pos, f.to, f.from, nr), mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.22, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.22 - 5;
    const q = (k) => [a[0] * (1 - k) ** 2 + 2 * mx * k * (1 - k) + b[0] * k * k, a[1] * (1 - k) ** 2 + 2 * my * k * (1 - k) + b[1] * k * k];
    for (let kk = k + 0.12; kk < 0.94; kk += 4 / (Math.hypot(b[0] - a[0], b[1] - a[1]) + 12)) { const [x, y] = q(kk); G.dot(Math.round(x), Math.round(y), 'e'); } // Where it is going.
    for (let n = 1; n < 6; n++) { const kk = k - n * 0.045; if (kk > 0 && (n < 4 || n & 1)) { const [x, y] = q(kk); G.dot(Math.round(x), Math.round(y), n < 3 ? 'w' : f.kind === 'NOTE' ? 'v' : f.kind === 'PROTEIN' || f.kind === 'CRUMB' ? 'p' : 'y'); } }
    const set = O[f.kind], [x, y] = q(k); f.at = [x, y]; f.ang = Math.atan2((y - B.cy) / B.ry, (x - B.cx) / B.rx); G.blitC(set[(t * 9 | 0) % set.length], x, y); }
  // Rings where something landed.
  for (const id of Object.keys(st.hit)) { const h = since(id), p = pos[id]; if (h < 0.34 && p && id !== 'skin') { const r = 13 + (h * 14 | 0) * 2; for (let n = 0; n < 8; n++) { const a = n * TAU / 8 + 0.4; G.dot(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.85, h < 0.2 ? 'w' : 'y'); G.dot(p[0] + Math.cos(a) * (r - 1), p[1] + Math.sin(a) * (r - 1) * 0.85, h < 0.2 ? 'w' : 'Y'); } } }
  { const X = B.cx - (shape.w >> 1), Y = B.cy - (shape.h >> 1); Wd.beamsOver(X, Y, X + shape.w, Y + shape.h, B.floor + 6, (x, y) => { const c = G.P[y * G.W + x]; return c >= IDX.b && c <= IDX.d && shape.lab[(y - Y) * shape.w + x - X] === 9; }); }
  if (st.drop) { const k = Math.min(1, (t - st.drop.t0) / 0.7), e = ease(k), [x0, y0] = st.drop.from, s = O.SPRING[st.drop.id][0][k < 0.2 ? 2 : 0]; G.blitC(s, x0 + (pos.empty[0] - x0) * e, y0 + (pos.empty[1] - y0) * e - Math.sin(k * Math.PI) * 16); if (k >= 1) { st.fitted = st.drop.id; st.drop = null; st.hit.empty = t; st.ring = t; st.ringAt = 0.7; } }

  Wd.ground(L.ground);
  hud(st, t);
  // Bottom.
  const shop = SHOP.find((s) => s.id === st.sel), said = shop ? [shop.name, shop.say] : st.sel === 'empty' && st.fitted ? [SHOP.find((s) => s.id === st.fitted).name, SHOP.find((s) => s.id === st.fitted).say] : PARTS[st.sel];
  Wd.panel(L, ...said, t); st.said = said;
  const cw = Math.floor((G.W - 2 - L.roomy * 4) / 3), cx0 = Math.round((G.W - cw * 3 - 2 - L.roomy * 2) / 2);
  SHOP.forEach((s, k) => { const x = cx0 + k * (cw + 1 + L.roomy), y = L.cardY, can = s.cost <= st.energy, own = st.fitted === s.id || st.drop?.id === s.id, on = st.sel === s.id, d = press(s.id) ? 1 : 0;
    Wd.hollow(x, y + d, cw, Wd.CARD_H - 1, can || own, on);
    const spr = O.SPRING[s.id][0], hop = on && !still ? [0, 3, 0, 4, 0, 0, 0, 0][(t * 7 | 0) % 8] : 0;
    G.blit(spr[hop], x + 2 + L.roomy, y + 3 + d - (hop === 4 ? 1 : 0), can || own ? null : Wd.DULL);
    const tx = x + cw - 2 - L.roomy; if (own) G.blit(DONE, tx - 11, y + 8); else { Wd.textR(TEXT, s.price, tx, y + 8 + d, can ? '8' : '1'); if (!can) { G.rect(tx - 14, y + 17, 14, 2, '8'); G.rect(tx - 14, y + 17, Math.max(1, Math.round(14 * st.energy / s.cost)), 2, 'o'); } }
    Wd.textC(TINY, s.name, x + cw / 2 + 0.5, y + 20 + d, can || own ? '8' : '1');
    hits.push({ id: s.id, name: `${s.name}, ${s.price}. ${s.say}`, x, y: y - 1, w: cw, h: Wd.CARD_H + 1, on });
  });
  if (shop) { const own = st.fitted === shop.id || st.drop?.id === shop.id, can = shop.cost <= st.energy && !own, label = own ? 'Fitted' : can ? 'Add' : 'Too dear', w = own ? 32 : 46; Wd.plaque(G.W - w - 4, L.ground - 5, w, 16, can ? 'Add' : label, can ? shop.price : null, can, press('buy'), undefined, t); hits.push({ id: 'buy', name: can ? `Add ${shop.name} for ${shop.price}` : label, x: G.W - w - 4, y: L.ground - 6, w, h: 17, off: !can }); }
  hits.push(...Wd.tabs(L, 'cells', t, still));
  const area = (id, w, h) => hits.unshift({ id, name: id === 'empty' && st.fitted ? 'Fitted part' : PARTS[id][0], x: pos[id][0] - w / 2, y: pos[id][1] - h / 2, w, h, on: st.sel === id });
  area('nucleus', nr * 2, nr * 2); area('chloro', 27, 17); area('mitoA', 26, 17); area('mitoB', 17, 26); area('vacuole', 20, 20); area('ribo', 38, 16); area('empty', 18, 18); pos.tailhit = seat.tailMid; hits.unshift({ id: 'tail', name: 'Flagellum', x: Math.min(G.W - 18, seat.tailMid[0] - 9), y: seat.tailMid[1] - 10, w: 18, h: 20, on: st.sel === 'tail' });
  return hits;
}
function socket(st, p, t, hot) {
  if (st.fitted) { const set = O.SPRING[st.fitted], f = set.length > 1 && hot < 0.9 ? (hot * 8 | 0) & 1 : 0, s = set[f][beat(hot, SPRINGS)]; if (st.sel === 'empty') G.halo(s, Math.round(p[0] - s.w / 2), Math.round(p[1] - s.h / 2), 'w'); G.blitC(s, ...p); return; }
  const want = SHOP.some((s) => s.id === st.sel), step = (t * 3 | 0);
  G.disc(p[0], p[1], 8.4, 8.4, (X, Y, d, dx, dy) => { if (d < 0.74) { G.sink(X, Y); return null; } const a = Math.floor((Math.atan2(dy, dx) / TAU + 1) * 12 + step * 0.25) & 1; return a ? (st.sel === 'empty' || want ? 'w' : 'f') : null; });
  const c = want || st.sel === 'empty' ? 'w' : 'a', big = (t * 1.5 | 0) & 1; G.rect(p[0] - 2 - big, p[1] - (0), 5 + big * 2, 1, c); G.rect(p[0], p[1] - 2 - big, 1, 5 + big * 2, c);
}
function hud(st, t) {
  G.halo(BOLT, 4, 3, '8'); G.blit(BOLT, 4, 3); Wd.text(BIG, `${st.energy.toFixed(1)}k`, 12, 3, '8'); Wd.text(TINY, 'Energy +86/s', 4, 14, '7');
  const r = G.W - 4; Wd.textR(TEXT, `Growth ${Math.floor(st.growth)}%`, r, 3, '8'); Wd.textR(TINY, 'Ready to divide', r, 22, '7');
  // The bar is a row of cells; the last one is already pinching in two.
  const n = Math.floor((G.W / 2 - 14) / 6), full = st.growth / 100 * n, y = 14, x0 = r - 11 - n * 6;
  for (let k = 0; k < n; k++) { const X = x0 + k * 6, on = k < Math.floor(full), half = k === Math.floor(full) && (t * 2 | 0) & 1; G.rect(X + 1, y, 4, 5, '8'); G.rect(X, y + 1, 6, 3, '8'); if (on || half) { G.rect(X + 1, y + 1, 4, 3, 'c'); G.rect(X + 1, y + 1, 2, 1, 'a'); G.dot(X + 3, y + 2, 'U'); } else G.rect(X + 1, y + 1, 4, 3, '3'); }
  G.blit(TWO, r - 9, y - 1);
}

export function tap(st, id, t) {
  st.press[id] = t; const shop = SHOP.find((s) => s.id === st.sel);
  if (id === 'buy') { if (shop && shop.cost <= st.energy && st.fitted !== shop.id && !st.drop) { const k = SHOP.indexOf(shop); st.energy -= shop.cost; st.drop = { id: shop.id, t0: t, from: [22 + k * 40, G.H - 40] }; st.fitted = null; st.gaze = { id: 'empty', t }; } return; }
  st.sel = id; if (!PARTS[id]) { st.gaze = { id: 'empty', t }; return; }
  st.hit[id] = t; st.gaze = { id, t }; const n = NEXT[id]; if (n) st.fly.push({ t0: t + 0.25, dur: 0.9, from: id, to: n[0], kind: n[1] }); if (id === 'tail') st.swim = t; if (id === 'nucleus') st.blink = t + 0.4;
}
