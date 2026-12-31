// The page and the water above it. This file owns the edge between them, the depth, the painters and the way from one
// screen to the next; the three scenes only say what is where.
import { World } from './world.js';
import { smooth, lerp } from './paint.js';
import * as cell from './cell.js';
import * as creature from './creature.js';
import * as tree from './tree.js';

const $ = (s) => document.querySelector(s), app = $('#app'), canvas = $('canvas'), line = $('#line');
const SCENES = { cell, creature, tree };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const sheet = { W: 0, H: 0, dpr: 1, now: 0, still: matchMedia('(prefers-reduced-motion: reduce)').matches, pieces: {}, life: 1, stats: { frames: 0, ms: 0, worst: 0, all: [], ready: {} } };

// ---- the three depths. z: how far down the top of the screen is, page: the light that reaches the paper
const PLACES = [{ z: 0, span: 0.72, night: 0, page: [1, 0.995, 0.985] }, { z: 1.62, span: 1.5, night: 0.56, page: [0.86, 0.855, 0.80] }, { z: 6.4, span: 2.2, night: 1, page: [0.76, 0.645, 0.505] }];
const place = (d) => { const i = Math.min(1, Math.floor(d)), u = d - i, a = PLACES[i], b = PLACES[i + 1], q = i ? u * u * 0.6 + u * 0.4 : u; return { z: lerp(a.z, b.z, q), span: lerp(a.span, b.span, u), night: lerp(a.night, b.night, u), page: a.page.map((v, k) => lerp(v, b.page[k], u)) }; };
const want = { cell: 0, creature: 1 }; // where each of them lives; the owner can move them
let world, screen, scene, gone = null, depth = 0, edge = 0, trip = null, raised = {};

// ---- the painters work beside us; without workers we paint ourselves, one piece a frame
const orders = [], busy = new Set(); let crew = [], self_ = null;
const hire = () => {
  const lose = (w) => { crew = crew.filter((x) => x !== w); orders.unshift(...w.jobs.splice(0)); if (!crew.length) alone(); else hand(); };
  crew = (window.painters || []).filter((w) => !w.lost); if (!crew.length) alone();
  for (const w of crew) { w.jobs = []; w.onmessage = (e) => { if (e.data.ready) w.ready = true; else { w.jobs.shift(); deliver(e.data.job, e.data.d); } hand(); }; w.onerror = () => lose(w); }
};
const alone = () => { if (!self_) import('./painter.js').then((m) => { self_ = m; }); };
const keyOf = (id, scale, sketch) => `${id}@${scale.toFixed(2)}${sketch ? 's' : ''}`;
const hand = () => { for (let n = 0; n < 4; n++) for (const w of crew) if (w.ready && w.jobs.length <= n && orders.length) { const j = orders.shift(); w.jobs.push(j); w.postMessage(j); } };
const deliver = (job, d) => { const k = keyOf(job.id, job.scale, job.sketch); busy.delete(k); const p = world.piece(d); p.raw = d; p.born = sheet.now; sheet.pieces[k] = p; if (scene && !sheet.stats.ready[screen] && scene.wants.every(([id, sk, s]) => piece(id, sk, s))) sheet.stats.ready[screen] = performance.now(); };
/** Ask for a painting; it shows up in `piece` when it is done. */
export const order = (id, { sketch = false, scale = scene.scale, first = false } = {}) => { const k = keyOf(id, scale, sketch); if (sheet.pieces[k] || busy.has(k)) return; busy.add(k); orders[first ? 'unshift' : 'push']({ id, scale, sketch }); hand(); };
let drawing = null, fade = 1;
export const piece = (id, sketch = false, scale = (drawing || scene).scale) => sheet.pieces[keyOf(id, scale, sketch)];
/** Draw a piece: first its pencil drawing, then, when the painter delivers, the paint runs into it. */
export const put = (id, warp, { delay = 0, speed = 230, from, painted = true, born, scale, tint = 0, fade: f = 1, ...o } = {}) => {
  const p = painted && piece(id, false, scale), k = piece(id, true, scale); if (!p) return k && world.draw(null, warp, { ...o, pencil: k, wet: 0, fade: f * fade });
  if (tint) { world.draw(null, warp, { ...o, pencil: k, wet: 0, fade: f * fade }); return world.draw(p, warp, { ...o, press: tint, bare: 1, wet: 0, fade: f * fade * smooth(0, 0.5, sheet.now - p.born) }); } // not yours yet: pencil with a first thin wash
  const show = sheet.still ? 999 : (sheet.now - (born ?? p.born) - delay) * speed; world.draw(p, warp, { ...o, show: k && show < 420 ? show : 999, pencil: k, from, fade: f * fade });
};
export const draw = (p, warp, o = {}) => world.draw(p, warp, { ...o, fade: (o.fade ?? 1) * fade });
export const run = (P, a, b, la, lb, o) => world.run(P, a, b, la, lb, { ...o, k: (o.k ?? 1) * fade });
export const light = (x, y, r, tone, k = 1) => world.light(x, y, r, tone, k * fade * (1 - smooth(-20, 26, y - edge)) * (1 - 0.85 * raisedNow()));
export const isPaper = (y) => y > edge;
export const night = () => place(depth).night;
const raisedNow = () => (screen === 'tree' && !trip ? 1 : clamp(1 - edge / home()));
/** How wet or how lit something is, `a` seconds after it was set off. */
export const wetness = (a) => (a < 0 || a > 2.6 ? 0 : smooth(0, 0.12, a) * (1 - smooth(0.9, 2.6, a)));
/** Where an element sits on the screen. */
export const spot = (el) => { const o = app.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height, cx: r.left - o.left + r.width / 2, cy: r.top - o.top + r.height / 2 }; };
export const ring = '<svg class="ring" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M24 10C44-3 73-1 88 17c15 19 14 48 0 65-16 18-49 21-70 9C-2 79-4 45 8 24 15 11 34 1 55 1"/></svg>';

// ---- the tabs, drawn with the same pen everywhere
const TABS = [['cell', 'Cells', '<path d="M4 13C3 6 9 2 15 3s9 5 8 11-6 8-11 8-8-3-8-9Z"/><path d="M10 11a3.2 3.2 0 1 1 .1 3"/><path d="M17 15.5l1.6.6M9 18l1.4.7"/>'], ['creature', 'Creature', '<path d="M2 12c3-6 10-8 16-4l6-4c-1.500 3-1.700 9 .5 14l-6.300-4C12 18.500 5 18 2 12Z"/><path d="M8 10.600v.1"/><path d="M12.500 9c1.300 2 1.300 4.500-.2 6.500"/>'], ['tree', 'Science', '<path d="M13 23c.4-5-.2-8 0-11"/><path d="M13 16c-3-.4-5.500-2-6.300-5"/><path d="M13 14c3.400-.5 5.600-2.200 6.200-5"/><circle cx="6" cy="8" r="2.700"/><circle cx="20" cy="6" r="2.700"/><circle cx="13" cy="8" r="3.200"/>'], [0, 'Upgrades', '<path d="M13 22c-1-6-.6-10 .3-13"/><path d="M13 14C8 15 4.500 12 4 6.500 9 6 12.600 9 13 14Z"/><path d="M13.500 10c0-5 3-8 8-8 .6 5-2.500 8.500-8 8Z"/>'], [0, 'Goals', '<path d="M13 2.500c1.200 2.700 2 4.800 3 6.500 2.500.1 4.600.3 7.500.7-2.300 1.900-4 3.300-5.500 5 .5 2.500 1 4.600 1.500 7.300-2.500-1.300-4.400-2.400-6.500-3.300-2.200 1-4 2-6.500 3.300.6-2.700 1-4.800 1.400-7.300-1.600-1.600-3.200-3-5.400-5 2.800-.4 5-.6 7.400-.7 1.200-1.800 2-3.800 3.100-6.500Z"/>']];
$('nav').innerHTML = TABS.map(([id, n, d]) => `<button ${id ? `data-go="${id}"` : 'data-soon'}><svg viewBox="0 0 26 24">${d}</svg>${n}</button>`).join('');

// ---- layout
const home = () => sheet.H - sheet.foot - 8; // where the paper ends while there is water above it
const rest = () => (screen === 'tree' || raised[screen] ? -90 : home());
const measure = () => { const r = app.getBoundingClientRect(); Object.assign(sheet, { W: r.width, H: r.height, dpr: Math.min(2, Math.max(1, devicePixelRatio || 1)), foot: parseFloat(getComputedStyle(app).getPropertyValue('--sheet')) }); };
const lay = () => { measure(); world.size(sheet.W, sheet.H, sheet.dpr); drawing = scene; scene.place(); drawing = null; for (const q of [true, false]) for (const [id, sk, s] of scene.wants) if (sk === q) order(id, { sketch: sk, scale: s }); };
/** After a change of size: forget what was ordered for the old one, and throw those paintings away once the new ones hang. */
const relay = () => { orders.length = 0; busy.clear(); gone = null; trip = null; const old = { ...sheet.pieces }; lay(); edge = rest(); const keep = new Set(scene.wants.map(([id, sk, k]) => keyOf(id, k || scene.scale, sk))); for (const k in old) if (!keep.has(k)) { world.drop(old[k]); delete sheet.pieces[k]; } };

// ---- from one screen to the next
const go = (name) => {
  name = SCENES[name] ? name : 'cell'; if (name === screen) return; const before = screen; finish(); gone = before ? SCENES[before] : null; screen = name; scene = SCENES[name];
  const el = $('#s-' + name); if (!el.firstChild) scene.build(el); el.hidden = false;
  for (const b of $('nav').children) b.toggleAttribute('aria-current', b.dataset.go === name);
  if (name !== 'tree') for (const b of line.children) b.setAttribute('aria-pressed', +b.dataset.depth === want[name]);
  lay(); travel(before);
};
const travel = (before) => {
  const from = edge, to = rest(), d0 = depth, d1 = want[screen] ?? depth, flat = before && before !== 'tree' && screen !== 'tree' && from > 0 && to > 0;
  trip = { t: 0, d: !before ? 0.001 : flat ? 0.62 : 0.82, from, to, d0, d1, flat, rise: to < from, before }; if (sheet.still || !before) return finish();
  for (const k in SCENES) $('#s-' + k).classList.toggle('away', true); line.classList.add('away'); words(); step(0);
};
/** End the way at once: a tap anywhere skips it, and people who want less motion never see it. */
const finish = () => {
  if (!trip) return; edge = trip.to; depth = trip.d1; trip = null; gone = null;
  for (const k in SCENES) { const e = $('#s-' + k); e.hidden = k !== screen; e.classList.remove('away'); } line.classList.toggle('away', screen === 'tree' || !!raised[screen]); words();
};
const words = () => { const paper = trip ? (trip.to < 0 ? true : trip.t > 0.5 ? false : trip.from < 0) : rest() < 0; app.dataset.light = !paper && (trip ? trip.d1 : depth) > 1.4 ? 'low' : 'full'; app.dataset.ink = paper ? 'page' : (trip ? trip.d1 : depth) < 0.45 ? 'dark' : 'light'; app.classList.toggle('drawn', rest() < 0); };
let slide = null; // the depth, moved by hand
const step = (dt) => {
  if (trip) {
    trip.t = Math.min(1, trip.t + dt / trip.d); const u = trip.t, e = trip.rise ? smooth(0, 0.80, u) : smooth(0.12, 1, u); edge = trip.flat ? lerp(trip.from, trip.to, smooth(0, 1, u)) : lerp(Math.min(trip.from, sheet.H), trip.to, e); depth = trip.flat ? lerp(trip.d0, trip.d1, smooth(0, 1, u)) : trip.rise ? (u < 0.9 ? trip.d0 : trip.d1) : trip.d1;
    if (u > 0.55 && !trip.told) { trip.told = 1; words(); const e = $('#s-' + screen); for (const k in SCENES) $('#s-' + k).hidden = k !== screen; e.classList.remove('away'); if (screen !== 'tree' && !raised[screen]) line.classList.remove('away'); }
    if (u >= 1) finish();
  } else if (slide) { slide.t = Math.min(1, slide.t + dt / 1.1); depth = lerp(slide.a, slide.b, smooth(0, 1, slide.t)); if (slide.t >= 1) slide = null; words(); }
};
line.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const d = +b.dataset.depth; want[screen] = d; for (const q of line.children) q.setAttribute('aria-pressed', q === b); if (sheet.still) { depth = d; words(); } else slide = { t: 0, a: depth, b: d }; };
/** Lift the page over the water, so that whatever lives there is drawn on it; or let the water back in. */
export const turnPage = () => { if (trip) return finish(); raised[screen] = !raised[screen]; const from = edge, to = rest(); trip = { t: 0, d: 0.75, from, to, d0: depth, d1: depth, rise: to < from, before: screen, told: 1 }; line.classList.toggle('away', raised[screen]); if (sheet.still) finish(); else words(); return raised[screen]; };
export const isRaised = () => !!raised[screen];

// ---- frames
let raf = 0, last = 0;
const frame = (ms) => {
  raf = requestAnimationFrame(frame); const t0 = performance.now(), dt = Math.min(0.05, (ms - last) / 1000 || 0.016); last = ms; sheet.now += dt; step(dt);
  if (self_ && orders.length) { const j = orders.shift(); deliver(j, self_.paint(j)); }
  const p = place(depth), up = raisedNow(), move = trip && !trip.flat ? Math.sin(Math.PI * trip.t) : 0, dry = smooth(0.25, 1, up); sheet.life = 1 - 0.9 * smooth(0.5, 1, up);
  const place_ = { edge, ragged: 13 + 85 * move, wet: 13 + 34 * move, ...p, dry, page: p.page.map((v) => lerp(v, 1, dry)), floor: [home(), scene.shore ? 1 : 0] };
  if (trip && trip.flat) place_.floor[1] = lerp(gone?.shore ? 1 : 0, scene.shore ? 1 : 0, trip.t); else if (trip && screen === 'tree') place_.floor[1] = gone?.shore ? 1 : 0;
  world.begin(sheet.now, place_); if (up < 0.98) world.motes();
  if (gone && trip) { fade = trip.flat ? 1 - smooth(0, 0.55, trip.t) : trip.rise ? 1 - smooth(0.62, 0.86, trip.t) : 1 - smooth(0, 0.16, trip.t); drawing = gone; gone.frame(sheet.now, dt); }
  fade = trip && trip.before && trip.before !== screen ? (trip.flat ? smooth(0.35, 1, trip.t) : trip.rise ? smooth(0.68, 1, trip.t) : smooth(0.08, 0.26, trip.t)) : 1; drawing = scene; scene.frame(sheet.now, dt); drawing = null; fade = 1;
  const d = performance.now() - t0; sheet.stats.frames++; sheet.stats.ms += d; sheet.stats.worst = Math.max(sheet.stats.worst, d); if (sheet.stats.all.length < 4000) sheet.stats.all.push(d);
};
const run_ = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

try { world = new World(canvas); } catch (e) { app.insertAdjacentHTML('beforeend', '<p class="sorry">This world is drawn with WebGL 2, and this browser does not offer it.</p>'); throw e; }
measure(); hire(); go(location.hash.slice(1)); run_();
addEventListener('hashchange', () => go(location.hash.slice(1))); let wait = 0; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(relay, 140); }); document.addEventListener('visibilitychange', run_); document.fonts?.ready.then(() => { if (!trip) lay(); });
app.addEventListener('pointerdown', () => { if (trip && trip.t > 0.12) finish(); }, true);
$('nav').onclick = (e) => { const b = e.target.closest('[data-go]'); if (b) location.hash = b.dataset.go; };
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); });
canvas.addEventListener('webglcontextrestored', () => { world.init(); world.w = 0; for (const p of Object.values(sheet.pieces)) { p.tex = world.upload(p.raw.data, p.w, p.h); if (p.raw.form) p.form = world.upload(p.raw.form, p.w, p.h); } lay(); run_(); });
window.look = { sheet, depth: (d) => { want[screen] = d; depth = d; words(); }, go, turnPage };
