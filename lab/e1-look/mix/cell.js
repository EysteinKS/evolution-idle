// The cell at work. Each part passes something on to the next; where it arrives, that part lights up (or, on paper, its paint
// gets wet again). Nothing here knows about sun, dark or paper: that is decided per point in world.js.
import { pig, smooth, lerp } from './paint.js';
import { lumOf } from './parts.js';
import { piece, put, draw, run, light, wetness, sheet, spot, ring, night, turnPage, isRaised } from './main.js';

const PARTS = {
  nucleus: { name: 'Nucleus', line: 'Keeps the plans. Will not say what they are for.', x: -14, y: -14, r: 0, k: 1, hit: [98, 94], tag: [0, 52], p: pig.folium },
  chloro: { id: 'chloroplast', name: 'Chloroplast', line: 'Sits in the sun and calls it work.', x: -88, y: -76, r: -0.42, k: 0.94, hit: [108, 72], tag: [4, 41], p: pig.copper },
  mitoA: { id: 'mito', name: 'Mitochondrion', line: 'Gets more out of every meal. Never lets you forget it.', x: 78, y: -70, r: 0.36, k: 0.90, hit: [104, 72], tag: [2, 47], p: pig.ochre },
  vacuole: { name: 'Vacuole', line: 'Water, salts and things it means to sort out.', x: 106, y: 8, r: 0, k: 0.78, hit: [66, 66], tag: [-2, 38], p: pig.azurite },
  ribo: { id: 'ribosomes', name: 'Ribosomes', line: 'Read the recipe aloud and build what they hear.', x: 34, y: 70, r: -0.34, k: 0.95, hit: [86, 62], tag: [-12, 31], p: pig.redochre },
  mitoB: { id: 'mito', name: 'Mitochondrion', line: 'Gets more out of every meal. Never lets you forget it.', x: -58, y: 78, r: -0.12, k: 0.86, hit: [100, 64], tag: [-8, -39], p: pig.ochre },
  flagel: { id: 'flagellum', name: 'Flagellum', line: 'One long opinion about where to go.', x: -116, y: 88, r: 0, k: 1, hit: [70, 56], hx: -132, hy: 118, tag: [52, 24], p: pig.ochre },
};
const PLACE = { x: -112, y: 4, k: 0.86 }, RING = ['chloro', 'mitoA', 'vacuole', 'ribo', 'mitoB', 'flagel', 'nucleus'];
const SHOP = {
  lysosome: { name: 'Lysosome', cost: '4.1k', price: 4.1, line: 'Eats the leftovers. Somebody has to.', p: pig.orchil },
  golgi: { name: 'Golgi body', cost: '9.8k', price: 9.8, line: 'Packs things. Ships things. Asks for nothing.', p: pig.ochre },
  centriole: { name: 'Centriole', cost: '31k', price: 31, line: 'Pulls the cell apart when it is time. Relax.', p: pig.indigo },
};
const lum = (k) => lumOf[k === 'place' ? placed || 'vacant' : PARTS[k]?.id || k] || [0.9, 0.8, 0.6];
export const wants = []; export let scale = 1; export const shore = false;
let el, sel = 'mitoA', energy = 12.4, ky = 1, s = 1, cx = 0, cy = 0, st, placed = null, seen = {}, strokes = [], pics = {}, swim = 0, swimV = 1, T = 0; const runners = [{ i: 0, t: 0.2 }, { i: 4, t: 0.7 }];
const fired = {};

export function build(root) {
  el = root; root.innerHTML = `<header><div><small>Energy</small><span class="big num" id="en">12.4k</span> <span class="by num">+86/s</span></div><div><small>Growth <b class="num">64%</b></small><span class="rule"><i></i></span><small>Ready to divide</small></div></header>
  <div class="stage">${Object.entries(PARTS).map(([k, p]) => `<button data-part="${k}" aria-label="${p.name}">${ring}<span class="tag">${k === 'mitoB' ? '' : p.name}</span></button>`).join('')}<button data-part="place" aria-label="Empty place">${ring}<span class="tag">Empty place</span></button></div>
  <div class="sheet"><div class="note" aria-live="polite"><div><h2></h2><p></p></div><button class="act"></button></div>
  <div class="row">${Object.entries(SHOP).map(([k, p]) => `<button data-shop="${k}" class="${p.price <= energy ? 'can' : ''}">${ring}<span class="pic"></span><b>${p.name}</b><small>${p.line}</small><span class="price num">${p.cost}</span></button>`).join('')}</div></div>`;
  root.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('act')) { if (SHOP[sel]) buy(); else { turnPage(); pick(sel); } return; } const k = b.dataset.part || b.dataset.shop; if (PARTS[k]) fire(k, -20, -10); pick(k); };
  pick(sel);
}
function pick(k) {
  sel = k; const shop = SHOP[k], own = PARTS[k], act = el.querySelector('.act'), t = shop || own || (placed ? SHOP[placed] : { name: 'Empty place', line: 'Room for one more part.' });
  for (const b of el.querySelectorAll('[data-part],[data-shop]')) b.setAttribute('aria-pressed', (b.dataset.part || b.dataset.shop) === k);
  el.querySelector('h2').textContent = t.name; el.querySelector('.note p').textContent = t.line;
  act.classList.toggle('quiet', !shop); if (!shop) { act.disabled = false; act.textContent = isRaised() ? 'Back to water' : 'See its page'; } else { const poor = shop.price > energy, full = placed && placed !== k; act.disabled = poor || !!placed; act.innerHTML = placed === k ? 'Added' : full ? 'No room' : poor ? 'Not yet' : 'Add'; if (!placed) seen[k] = sheet.now; }
}
function buy() {
  placed = sel; energy -= SHOP[sel].price; el.querySelector('#en').textContent = energy.toFixed(1) + 'k'; SHOP[sel].born = sheet.now; RING.splice(6, 0, 'place'); fired.place = { t: sheet.now + 1.2, x: 0, y: 0 };
  const b = el.querySelector('[data-part=place]'); b.setAttribute('aria-label', SHOP[sel].name); b.querySelector('.tag').textContent = SHOP[sel].name;
  for (const q of el.querySelectorAll('[data-shop]')) q.classList.remove('can'); el.querySelector(`[data-shop=${sel}] .price`).textContent = 'added'; pick(sel);
}
const fire = (k, x, y) => { fired[k] = { t: sheet.now, x, y }; if (k === 'flagel') swimV = 3.2; };

export function place() {
  st = spot(el.querySelector('.stage')); const w = st.w - 24; s = w / 350; ky = Math.min(1.34, Math.max(0.92, Math.round(((st.h - 30 * s) / (272 * s)) * 25) / 25)); const tight = st.h < 320; if (st.h < (272 * ky + 22) * s) s = st.h / (272 * ky + 22); if (tight) s = Math.min(s, w / 378);
  scale = Math.round(s * sheet.dpr * 25) / 25; s = scale / sheet.dpr; cx = tight ? st.x + 6 + 164 * s : st.x + st.w / 2 - 9 * s; cy = st.y + Math.max(142 * ky * s, st.h * 0.485);
  wants.length = 0; const c = `parts/cell/${ky.toFixed(2)}`, ids = new Set(Object.entries(PARTS).map(([k, p]) => `parts/${p.id || k}`)); wants.push([c, true]); for (const i of ids) wants.push([i, true]); wants.push(['parts/vacant', true]); for (const i in SHOP) wants.push([`parts/${i}`, true]);
  wants.push([c, false]); for (const i of ids) wants.push([i, false]); wants.push(['parts/nucleolus', false], ['parts/lysosome', false], ['parts/golgi', false], ['parts/centriole', false]);
  for (const b of el.querySelectorAll('[data-part]')) { const p = PARTS[b.dataset.part] || { ...PLACE, hit: [60, 58], tag: [0, 34] }, [x, y] = pos(p.hx ? { x: p.hx, y: p.hy } : p); b.style.cssText = `left:${x - st.x}px;top:${y - st.y}px;width:${Math.max(46, p.hit[0] * s)}px;height:${Math.max(46, p.hit[1] * s)}px`; b.querySelector('.tag').style.cssText = `left:calc(50% + ${p.tag[0] * s}px);top:calc(50% + ${p.tag[1] * s}px)`; }
  for (const k in SHOP) pics[k] = spot(el.querySelector(`[data-shop=${k}] .pic`));
}
const pos = (p) => [cx + p.x * s, cy + p.y * ky * s];

// ---- movement. Alive things move; a drawing of them hardly does (sheet.life)
const look = [0, 0], o2 = [0, 0], calm = () => (sheet.still ? 0 : sheet.life);
const wobble = (x, y, o) => { const a = Math.atan2(y, x), r = Math.min(1.2, Math.hypot(x, y / ky) / 150), m = calm(), d = r * r * (2.6 * Math.sin(2 * a + T * 0.75) + 1.9 * Math.sin(3 * a - T * 0.95) + 1.5 * Math.sin(T * 0.6)) * m, q = 0.018 * Math.sin(T * 0.31) * m, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; o[0] = cx + (X - Y * q + 2.4 * Math.sin(T * 0.23) * m) * s; o[1] = cy + (Y + X * q + 3.2 * Math.sin(T * 0.37) * m) * s; return o; };
const since = (k) => (fired[k] ? T - fired[k].t : 99);
/** Moves a part with the current, and lets it squirm in its own way when it is set off. */
const mover = (p, k) => (x, y, o) => {
  const m = calm(), D = sheet.still ? 0 : T, e = since(k), kick = e < 1.6 ? Math.exp(-e * 2.6) * smooth(0, 0.08, e) * m : 0, ph = p.x * 0.7; let X = x, Y = y;
  if (p.id === 'mito') { Y *= 1 + Math.sin(x * 0.075 - D * 9) * 0.13 * kick; Y += Math.sin(x * 0.03 + D * 1.1 + ph) * 1.6 * m; X *= 1 + 0.05 * kick * Math.sin(D * 14); }
  else if (k === 'vacuole') { const q = Math.sin(D * 1.3) * 0.025 * m + Math.sin(e * 13) * 0.09 * kick; X *= 1 + q; Y *= 1 - q; }
  else if (k === 'ribo') { Y += Math.sin(x * 0.11 - D * 1.8) * 1.3 * m + Math.sin(x * 0.16 - D * 13) * 2.6 * kick; }
  else if (k === 'nucleus') { const q = 1 + Math.sin(D * 0.9) * 0.012 * m + kick * 0.05; X *= q; Y *= q; }
  else { const q = 1 + kick * 0.07; X *= q; Y *= q; Y += Math.sin(x * 0.035 + D * 0.9 + ph) * 1.2 * m; }
  const r = (p.r || 0) + Math.sin(D * 0.5 + ph) * 0.035 * m, c = Math.cos(r) * p.k, n = Math.sin(r) * p.k;
  wobble(p.x + Math.sin(D * 0.37 + ph) * 2.2 * m + X * c - Y * n, p.y * ky + Math.cos(D * 0.43 + ph) * 2 * m + X * n + Y * c, o);
};
for (const k in PARTS) PARTS[k].warp = mover(PARTS[k], k); const PM = { ...PLACE, r: 0 }; PM.warp = mover(PM, 'place');

// the tail: a travelling wave along a curve that leaves the cell, dips under the edge of the page and is ink there
const SEG = 28, tx = new Float32Array(SEG + 1), ty = new Float32Array(SEG + 1), ta = new Float32Array(SEG + 1);
const swimming = (dt) => {
  swimV += (1 - swimV) * Math.min(1, dt * 0.9); swim += dt * 3.1 * swimV; const p = PARTS.flagel, l = (208 * p.k) / SEG, m = calm(), low = st.y + st.h - 9; wobble(p.x, p.y * ky, o2); let x = o2[0], y = o2[1];
  for (let i = 0; i <= SEG; i++) { const u = i / SEG, a = 2.35 - 2.75 * smooth(0, 0.62, u) + 0.5 * u + Math.sin(u * 8.6 - swim) * (0.1 + 0.42 * u) * (0.75 + 0.12 * swimV) * lerp(0.35, 1, m) * (sheet.still ? 0.6 : 1); const deep = y - low; tx[i] = x; ty[i] = deep > 0 ? low + 12 * Math.tanh(deep / 12) : y; ta[i] = a; x += Math.cos(a) * l * s; y += Math.sin(a) * l * s; }
};
const tail = (x, y, o) => { const f = Math.max(0, Math.min(SEG - 0.001, (x / 208) * SEG)), i = f | 0, u = f - i, a = lerp(ta[i], ta[i + 1], u), b = x < 0 ? x * s : 0; o[0] = lerp(tx[i], tx[i + 1], u) + Math.cos(a) * b - Math.sin(a) * y * s; o[1] = lerp(ty[i], ty[i + 1], u) + Math.sin(a) * b + Math.cos(a) * y * s; };

const at = (k) => (k === 'place' ? PM : PARTS[k]), hue = (k) => (k === 'place' ? SHOP[placed].p : PARTS[k].p);
const path = (a, b) => { const A = at(a), B = at(b), ax = A.x, ay = A.y * ky, bx = B.x, by = B.y * ky, mx = (ax + bx) / 2, my = (ay + by) / 2, l = Math.hypot(mx, my + 14) || 1, L = Math.hypot(bx - ax, by - ay), q = 0.2 * L, X = mx + (mx / l) * q, Y = my + ((my + 14) / l) * q; return Array.from({ length: 15 }, (_, i) => { const t = i / 14, u = 1 - t; return [u * u * ax + 2 * u * t * X + t * t * bx, u * u * ay + 2 * u * t * Y + t * t * by]; }); };

export function frame(t, dt) {
  T = t; swimming(dt); const n = night(), m = calm();
  { const a = since('flagel'); put('parts/flagellum', tail, { nx: SEG * 2, ny: 1, speed: 260, lum: lum('flagel'), wet: Math.max(wetness(a), sel === 'flagel' ? 0.2 : 0), front: a < 3 ? a * 190 - 6 : 400 }); }
  put(`parts/cell/${ky.toFixed(2)}`, wobble, { nx: 14, ny: 12, speed: 420, from: [-60, -50], lum: lum('cell'), shine: 0.35, clear: 1, solid: 1.45 });
  light(cx, cy, 230 * s, [1, 0.40, 0.26], 0.30 * n);
  // on their way from part to part
  for (const r of runners) { r.t -= dt * m; if (r.t <= 0 && m > 0.5) { const a = RING[r.i % RING.length]; r.i = (r.i + 1) % RING.length; const b = RING[r.i], P = path(a, b), L = P.reduce((q, p, i) => q + (i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0), d = 0.45 + L / 210; strokes.push({ a, b, P, L, d, t }); r.t = d + 0.42; } }
  strokes = strokes.filter((q) => t - q.t < q.d + 1.6);
  for (const q of strokes) { const a = (t - q.t) / q.d, h = smooth(0, 1, Math.min(1, a) * 0.96 + 0.02) * q.L * s; if (a >= 0.93 && !q.hit) { q.hit = true; const p = at(q.b), [x0, y0] = q.P[11], dx = x0 - p.x, dy = y0 - p.y * ky, c = Math.cos(-(p.r || 0)) / p.k, w = Math.sin(-(p.r || 0)) / p.k, l = Math.hypot(dx, dy) || 1, z = Math.min(l, 40) / l; fire(q.b, (dx * c - dy * w) * z, (dx * w + dy * c) * z); }
    const out = Math.max(0, (t - q.t - q.d) / 1.6); run(q.P.map((p) => [...wobble(p[0], p[1], o2)]), hue(q.a), hue(q.b), lum(q.a), lum(q.b), { head: h, dry: (90 + 50 * a) * s, width: 8 * s, k: 2 * (1 - out) * (1 - out) });
    if (a < 1) { const g = q.P, z = (h / s / q.L) * 14, i = Math.min(13, z | 0), u = z - i; wobble(lerp(g[i][0], g[i + 1][0], u), lerp(g[i][1], g[i + 1][1], u), o2); light(o2[0], o2[1], 74 * s, lum(q.a), 0.55 * n + 0.08); } }
  for (const k in PARTS) { if (k === 'flagel') continue; const p = PARTS[k], a = since(k), f = fired[k], w = wetness(a), L = lum(k); wobble(p.x, p.y * ky, o2); light(o2[0], o2[1], (74 + 40 * w) * s, L, (0.16 + 0.62 * w) * n + 0.10 * w); put(`parts/${p.id || k}`, p.warp, { nx: 9, ny: 5, delay: 0.05, from: [-20, -14], lum: L, wet: Math.max(w, sel === k ? 0.22 : 0), front: a < 3 ? a * 74 - 8 : 400, at: f ? [f.x, f.y] : [0, 0], shine: k === 'vacuole' ? 0.9 : 0.5, clear: k === 'vacuole' ? 1 : 0.45, solid: k === 'vacuole' ? 0.72 : 1 }); }
  // the nucleus keeps an eye on whatever is being set off
  { const q = piece('parts/nucleolus'), b = strokes.at(-1), g = b ? at(b.b) : null, N = PARTS.nucleus; if (g && m > 0.5) { const dx = g.x - N.x, dy = (g.y - N.y) * ky, l = Math.hypot(dx, dy) || 1, z = Math.min(1, dt * 3.2); look[0] += ((dx / l) * 9 - look[0]) * z; look[1] += ((dy / l) * 8 - look[1]) * z; }
    if (q) draw(q, (x, y, o) => N.warp(x + 6 + look[0], y + 2.5 + look[1], o), { fade: smooth(0.3, 0.8, t - q.born), lum: lum('nucleolus') }); }
  { const v = piece('parts/vacant', true); if (v) draw(null, PM.warp, { pencil: v, fade: placed ? 1 - smooth(0.4, 1.4, t - SHOP[placed].born) : SHOP[sel] ? 0.35 : 1 }); }
  // the empty place: a pencil note until something comes alive there
  const ghost = placed || (SHOP[sel] ? sel : null);
  if (ghost) { const id = `parts/${ghost}`, pc = piece(id, true), a = since('place'), f = fired.place; if (placed) put(id, PM.warp, { nx: 8, ny: 6, born: SHOP[placed].born, speed: 60, from: [18, -16], lum: lum('place'), wet: wetness(a), front: a * 74 - 8, at: f ? [f.x, f.y] : [0, 0] }); else if (pc) draw(null, PM.warp, { pencil: pc, nx: 4, ny: 4, fade: smooth(0, 0.35, t - (seen[sel] || 0)) }); }
  for (const k in SHOP) { const p = pics[k], z = Math.min(1.05, p.h / 66, p.w / 92) * (sheet.dpr / scale) * scale / sheet.dpr, warp = (x, y, o) => { o[0] = p.cx + x * z; o[1] = p.cy + 1 + y * z; }, can = placed ? placed === k : SHOP[k].price <= energy; put(`parts/${k}`, warp, placed === k ? {} : can ? { tint: 0.42 } : { painted: false }); }
}
