// The sheet: one canvas with paper and paint, plain HTML text and buttons on top of it.
import { Easel } from './easel.js';
import { Plate, pig, spline, fill, band, rng, smooth, WHITE, cloud, N } from './paint.js';
import * as cell from './cell.js';
import * as creature from './creature.js';
import * as tree from './tree.js';

const $ = (s) => document.querySelector(s), root = $('#sheet'), canvas = $('#paper');
const SCENES = { cell, creature, tree }, built = {};
export const digits = (s) => String(s).replace(/\d/g, '<i>$&</i>'); // tabular figures for a hand that has none

export const sheet = { W: 0, H: 0, dpr: 1, now: 0, still: matchMedia('(prefers-reduced-motion: reduce)').matches, pieces: {}, stats: { frames: 0, ms: 0, worst: 0, ready: {} } };
let easel, screen, scene, ink;

// ---- the painter works beside us; without workers we paint ourselves, one piece a frame
const orders = [], busy = new Set(); let crew = [], self_ = null;
const hire = () => {
  const lose = (w) => { crew = crew.filter((x) => x !== w); orders.unshift(...w.jobs.splice(0)); if (!crew.length) alone(); else hand(); };
  crew = (window.painters || []).filter((w) => !w.lost); if (!crew.length) alone();
  for (const w of crew) { w.jobs = []; w.onmessage = (e) => { if (e.data.ready) w.ready = true; else { w.jobs.shift(); deliver(e.data.job, e.data.d); } hand(); }; w.onerror = () => lose(w); }
};
const alone = () => { if (!self_) import('./painter.js').then((m) => { self_ = m; }); };
const keyOf = (id, scale, sketch) => `${id}@${scale.toFixed(2)}${sketch ? 's' : ''}`;
// each painter gets a few orders ahead, so that none of them waits for a frame of ours between two paintings
const hand = () => { for (let n = 0; n < 5; n++) for (const w of crew) if (w.ready && w.jobs.length <= n && orders.length) { const j = orders.shift(); w.jobs.push(j); w.postMessage(j); } };
const deliver = (job, d) => { const k = keyOf(job.id, job.scale, job.sketch); busy.delete(k); const p = easel.piece(d); p.raw = d; p.born = sheet.now; sheet.pieces[k] = p; if (scene && !sheet.stats.ready[screen] && scene.wants.every(([id, sk, k]) => piece(id, sk, k))) sheet.stats.ready[screen] = performance.now(); };
/** Ask for a painting; it shows up in `piece` when it is done. */
export const order = (id, { sketch = false, scale = scene.scale, first = false } = {}) => { const k = keyOf(id, scale, sketch); if (sheet.pieces[k] || busy.has(k)) return; busy.add(k); orders[first ? 'unshift' : 'push']({ id, scale, sketch }); hand(); };
export const piece = (id, sketch = false, scale = scene.scale) => sheet.pieces[keyOf(id, scale, sketch)];

// ---- ruled frame and caption boxes, drawn with a ruler and a tired quill
const ruled = (c, x0, y0, x1, y1, w, col, seed) => {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L / 4), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, cl = (i, j) => cloud[((j * 37) & (N - 1)) * N + ((i * 5) & (N - 1))], A = [], B = [];
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, o = cl(i, seed + 5) * 0.55, h = (w / 2) * (1 + cl(i * 3, seed) * 0.55); A.push([x + nx * (o + h), y + ny * (o + h)]); B.unshift([x + nx * (o - h), y + ny * (o - h)]); }
  c.fillStyle = col; c.beginPath(); for (const [i, p] of [...A, ...B].entries()) i ? c.lineTo(...p) : c.moveTo(...p); c.fill();
};
const rule = () => {
  const { W, H, dpr } = sheet, cv = document.createElement('canvas'); cv.width = W * dpr; cv.height = H * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr); c.lineCap = 'butt';
  const box = (i, w, col, s, y1 = H - i) => { ruled(c, i, i - w / 2, i, y1 + w / 2, w, col, s); ruled(c, W - i, i - w / 2, W - i, y1 + w / 2, w, col, s + 1); ruled(c, i, i, W - i, i, w, col, s + 2); ruled(c, i, y1, W - i, y1, w, col, s + 3); };
  box(4.6, 2.7, '#2c3344', 1); box(9, 0.8, '#6d5a43', 9);
  const nav = $('nav').getBoundingClientRect(), o = root.getBoundingClientRect(), y = nav.top - o.top - 1; ruled(c, 5, y - 1.8, W - 5, y - 1.8, 2.4, '#2c3344', 21); ruled(c, 9, y + 1.8, W - 9, y + 1.8, 0.7, '#6d5a43', 23);
  [...$('nav').children].slice(1).forEach((b, i) => { const x = b.getBoundingClientRect().left - o.left; ruled(c, x, y + 1.8, x, H - 9, 0.8, '#6d5a43', 31 + i); });
  if (ink) easel.drop({ tex: ink }); ink = easel.upload(cv);
};
/** The madder dab behind everything that can be bought: the one precious red on the sheet. */
const dab = () => {
  const p = new Plate([0, 0, 112, 46], 2, { seed: 41 }), s = spline([[4, 9], [30, 4.5], [70, 5.5], [101, 3.5], [109, 13], [106, 27], [108, 38], [84, 42], [44, 40.5], [14, 43], [3, 34], [6, 21]], true, 3), m = p.brushed(fill(s), { wander: 1.6, soft: 0.4 });
  p.wash(m, pig.madder, { k: 1.55, vary: 0.35, edge: 0.4, er: 2.4 }).wash(m, pig.bistre, { k: 0.34, vary: 0.8, edge: 0.7, f: 0.6 });
  p.S = null; p.strokes(m, pig.madder, { n: 260, len: 26, w: 0.6, k: 0.35, dir: () => 0.02, bend: 0, jit: 0.03, where: () => 0.6 });
  const d = p.done(), c = Object.assign(document.createElement('canvas'), { width: d.w, height: d.h }), x = c.getContext('2d'), im = x.createImageData(d.w, d.h), pp = [241, 235, 220];
  for (let i = 0; i < d.data.length; i += 4) { const T = [0, 1, 2].map((q) => (d.data[i + q] / 255) * WHITE), a = 1 - Math.min(1, ...T); im.data[i + 3] = a * 255; if (a > 0) for (let q = 0; q < 3; q++) im.data[i + q] = (pp[q] * (T[q] - (1 - a))) / a; }
  x.putImageData(im, 0, 0); root.style.setProperty('--dab', `url(${c.toDataURL()})`);
};

const go = (name) => {
  name = SCENES[name] ? name : 'cell'; if (name === screen) return; screen = name; scene = SCENES[name];
  for (const k of ['cell', 'creature', 'tree']) $('#s-' + k).hidden = k !== name;
  for (const b of $('nav').children) b.toggleAttribute('aria-current', b.dataset.go === name);
  if (!built[name]) { scene.build($('#s-' + name)); built[name] = 1; } lay();
};
const lay = () => {
  const r = root.getBoundingClientRect(), dpr = Math.min(2, Math.max(1, devicePixelRatio || 1)), fresh = r.width !== sheet.W || r.height !== sheet.H || dpr !== sheet.dpr; Object.assign(sheet, { W: r.width, H: r.height, dpr });
  easel.size(r.width, r.height, dpr); if (fresh || !ink) rule(); scene.place(); for (const q of [true, false]) for (const [id, sk, k] of scene.wants) if (sk === q) order(id, { sketch: sk, scale: k });
};
/** Lay a piece on the sheet: first its pencil drawing, then, when the painter delivers, the paint runs into it. */
export const put = (id, warp, { delay = 0, speed = 150, from, painted = true, born, ...o } = {}) => { const p = painted && piece(id), k = piece(id, true); if (!p) return k && easel.draw(k, warp, { ...o, wet: 0 }); const show = sheet.still ? 999 : (sheet.now - (born ?? p.born) - delay) * speed; easel.draw(p, warp, { ...o, show: k && show < 420 ? show : 999, pencil: k, from }); };
put.easel = () => easel;
/** How wet something is, `a` seconds after water reached it. */
export const wetness = (a) => (a < 0 || a > 2.6 ? 0 : smooth(0, 0.12, a) * (1 - smooth(0.9, 2.6, a)));
/** Where an element sits on the sheet. */
export const spot = (el) => { const o = root.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height, cx: r.left - o.left + r.width / 2, cy: r.top - o.top + r.height / 2 }; };

/** After a change of size: forget what was ordered for the old one, and throw those paintings away once the new ones hang. */
const relay = () => { orders.length = 0; busy.clear(); const old = { ...sheet.pieces }; lay(); const keep = new Set(scene.wants.map(([id, sk, k]) => keyOf(id, k || scene.scale, sk))); for (const k in old) if (!keep.has(k)) { easel.drop(old[k]); delete sheet.pieces[k]; } };

let raf = 0, last = 0;
const frame = (ms) => {
  raf = requestAnimationFrame(frame); const t0 = performance.now(), dt = Math.min(0.05, (ms - last) / 1000 || 0.016); last = ms; sheet.now += dt;
  if (self_ && orders.length) { const j = orders.shift(); deliver(j, self_.paint(j)); }
  easel.begin(sheet.now); scene.frame(easel, sheet.now, dt); easel.ink(ink, 0, 0, sheet.W, sheet.H);
  const d = performance.now() - t0; sheet.stats.frames++; sheet.stats.ms += d; sheet.stats.worst = Math.max(sheet.stats.worst, d);
};
const run = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

try { easel = new Easel(canvas); } catch (e) { root.insertAdjacentHTML('beforeend', '<p class="sorry">This sheet is painted with WebGL 2, and this browser does not offer it.</p>'); throw e; }
hire(); dab(); go(location.hash.slice(1)); run();
addEventListener('hashchange', () => go(location.hash.slice(1))); let wait = 0; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(relay, 140); }); document.addEventListener('visibilitychange', run); document.fonts?.ready.then(lay);
$('nav').onclick = (e) => { const b = e.target.closest('[data-go]'); if (b) location.hash = b.dataset.go; };
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); });
canvas.addEventListener('webglcontextrestored', () => { easel.init(); easel.w = 0; ink = null; for (const p of Object.values(sheet.pieces)) p.tex = easel.upload(p.raw.data, p.w, p.h); lay(); run(); });
window.folio = sheet;
