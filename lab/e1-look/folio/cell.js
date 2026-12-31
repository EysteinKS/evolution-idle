// The cell at work. Water carries colour from part to part; where it arrives the paint gets wet again and blooms.
import { pig, smooth, spline, lerp } from './paint.js';
import { piece, put, wetness, sheet, spot, digits } from './main.js';

// where each part lies in the cell, its number on the sheet, and where that is written
const PARTS = {
  nucleus: { n: 1, name: 'Nucleus', line: 'Keeps the plans. Will not say what they are for.', x: 0, y: -14, r: 0, k: 1, hit: [96, 92], tag: [2, 56], p: pig.azurite },
  chloro: { id: 'chloroplast', n: 2, name: 'Chloroplast', line: 'Sits in the sun and calls it work.', x: -88, y: -76, r: -0.38, k: 0.94, hit: [104, 70], tag: [-6, 43], p: pig.copper },
  mitoA: { id: 'mito', n: 3, name: 'Mitochondrion', line: 'Gets more out of every meal. Never lets you forget it.', x: 92, y: -74, r: 0.4, k: 0.84, hit: [96, 66], tag: [2, 43], p: pig.madder },
  vacuole: { n: 4, name: 'Vacuole', line: 'Water, salts and things it means to sort out.', x: 112, y: 18, r: 0, k: 0.86, hit: [66, 66], tag: [-4, 41], p: pig.azurite },
  ribo: { id: 'ribosomes', n: 5, name: 'Ribosomes', line: 'Read the recipe aloud and build what they hear.', x: 32, y: 76, r: -0.1, k: 0.95, hit: [84, 58], tag: [0, 33], p: pig.redochre },
  mitoB: { id: 'mito', n: 6, name: 'Mitochondrion', line: 'Gets more out of every meal. Never lets you forget it.', x: -74, y: 74, r: -0.3, k: 0.84, hit: [98, 62], tag: [-2, 38], short: 1, p: pig.madder },
  flagel: { id: 'flagellum', n: 7, name: 'Flagellum', line: 'One long opinion about where to go.', x: 112, y: 101, r: 0.7, k: 1, hit: [70, 60], hx: 128, hy: 132, tag: [-52, 6], p: pig.ochre },
};
const PLACE = { x: -116, y: -2, k: 0.86 }, RING = ['chloro', 'mitoA', 'vacuole', 'flagel', 'ribo', 'mitoB', 'nucleus'];
const SHOP = {
  lysosome: { name: 'Lysosome', cost: '4.1k', price: 4.1, line: 'Eats the leftovers. Somebody has to.', p: pig.madder },
  golgi: { name: 'Golgi body', cost: '9.8k', price: 9.8, line: 'Packs things. Ships things. Asks for nothing.', p: pig.ochre },
  centriole: { name: 'Centriole', cost: '31k', price: 31, line: 'Pulls the cell apart when it is time. Relax.', p: pig.indigo },
};
// in a flat cell (short screens) things have to move together a little
const FLAT = { nucleus: { y: -6, k: 0.86, tag: [0, 47] }, chloro: { tag: [-12, 39] }, mitoA: { tag: [8, 39] }, vacuole: { tag: [-9, 38] }, ribo: { tag: [-6, 30] }, place: { tag: [13, 33] } };
for (const k in FLAT) if (PARTS[k]) FLAT[k] = [Object.fromEntries(Object.keys(FLAT[k]).map((q) => [q, PARTS[k][q]])), FLAT[k]];
export const wants = []; export let scale = 1;
let curl = 2.15, bar, el, sel = 'mitoA', energy = 12.4, ky = 1, s = 1, cx = 0, cy = 0, st, placed = null, seen = {}, strokes = [], runners = [{ i: 0, t: 0.2 }, { i: 4, t: 0.7 }], pics = {}, swim = 0, swimV = 1;
const fired = {};

export function build(root) {
  el = root; root.innerHTML = `<header><div><span class="lab">Energy</span><span class="big num" id="en">${digits('12.4k')}</span> <span class="by num">+${digits('86')}/s</span></div><div class="grow"><span class="lab">Growth towards “Ready to divide”</span><span class="bar"></span> <span class="big num">${digits('64')}%</span></div></header>
  <div class="stage">${Object.entries(PARTS).map(([k, p]) => `<button data-part="${k}" aria-label="${p.name}"><span class="tag">${p.n}.${p.short ? '' : ' ' + p.name}</span></button>`).join('')}<button data-part="place" aria-label="Empty place"><span class="tag">8. Empty place</span></button></div>
  <div class="note" aria-live="polite"><div><h2></h2><p></p></div><button class="act" hidden></button></div>
  <div class="row">${Object.entries(SHOP).map(([k, p]) => `<button data-shop="${k}" class="${p.price <= energy ? 'can' : ''}"><span class="pic"></span><b>${p.name}</b><small>${p.line}</small><span class="price num">${p.cost}</span></button>`).join('')}</div>`;
  root.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('act')) return buy(); const k = b.dataset.part || b.dataset.shop; if (PARTS[k] && !sheet.still) fire(k, -20, -10); pick(k); };
  pick(sel);
}
function pick(k) {
  sel = k; const shop = SHOP[k], own = PARTS[k], act = el.querySelector('.act'), t = shop || own || (placed ? SHOP[placed] : { name: 'Empty place', line: 'Room for one more part.' });
  for (const b of el.querySelectorAll('[data-part],[data-shop]')) b.setAttribute('aria-pressed', (b.dataset.part || b.dataset.shop) === k);
  el.querySelector('h2').textContent = `${own ? own.n + '. ' : k === 'place' ? '8. ' : ''}${t.name}`; el.querySelector('.note p').textContent = t.line;
  act.hidden = !shop; if (shop) { const poor = shop.price > energy, full = placed && placed !== k; act.disabled = poor || !!placed; act.innerHTML = placed === k ? 'Added' : full ? 'No room' : poor ? 'Not yet' : `Add <span class="num">${shop.cost}</span>`; if (!placed) seen[k] = sheet.now; }
}
function buy() {
  placed = sel; energy -= SHOP[sel].price; el.querySelector('#en').innerHTML = digits(energy.toFixed(1) + 'k'); SHOP[sel].born = sheet.now; RING.splice(6, 0, 'place'); fired.place = { t: sheet.now + 1.2, x: 0, y: 0 };
  el.querySelector('[data-part=place]').setAttribute('aria-label', SHOP[sel].name); el.querySelector('[data-part=place] .tag').textContent = `8. ${SHOP[sel].name}`;
  for (const b of el.querySelectorAll('[data-shop]')) b.classList.toggle('can', false); el.querySelector(`[data-shop=${sel}] .price`).textContent = 'added'; pick(sel);
}
const fire = (k, x, y) => { fired[k] = { t: sheet.now, x, y }; if (k === 'flagel') swimV = 3.2; };

export function place() {
  st = spot(el.querySelector('.stage')); s = st.w / 356; ky = Math.min(1.46, Math.max(0.88, Math.round(((st.h - 68 * s) / (276 * s)) * 25) / 25)); if (st.h < (276 * ky + 56) * s) s = st.h / (276 * ky + 56);
  curl = 2.75 - 0.5 * smooth(70, 130, st.h / s - 276 * ky); scale = Math.round(s * sheet.dpr * 25) / 25; s = scale / sheet.dpr; cx = st.x + st.w / 2 - 1; cy = st.y + 137 * ky * s + Math.min(14, (st.h - (276 * ky + 44) * s) * 0.3) + 2;
  wants.length = 0; wants.push([`parts/cell/${ky.toFixed(2)}`, true]); const ids = new Set(Object.entries(PARTS).map(([k, p]) => `parts/${p.id || k}`)); for (const i of ids) wants.push([i, true]); wants.push(['parts/vacant', true]); for (const i in SHOP) wants.push([`parts/${i}`, true]);
  wants.push([`parts/cell/${ky.toFixed(2)}`, false]); for (const i of ids) wants.push([i, false]); wants.push(['parts/nucleolus', false], ['parts/drop', false]); wants.push(['parts/lysosome', false], ['parts/golgi', false], ['parts/centriole', false]);
  for (const k in PARTS) if (FLAT[k]) Object.assign(PARTS[k], FLAT[k][ky < 1.1 ? 1 : 0]);
  for (const b of el.querySelectorAll('[data-part]')) { const p = PARTS[b.dataset.part] || { ...PLACE, hit: [62, 58], tag: ky < 1.1 ? FLAT.place.tag : [6, 36] }, [x, y] = pos(p.hx ? { x: p.hx, y: p.hy } : p); b.style.cssText = `left:${x - st.x}px;top:${y - st.y}px;width:${Math.max(46, p.hit[0] * s)}px;height:${Math.max(46, p.hit[1] * s)}px`; b.firstChild.style.cssText = `left:calc(50% + ${p.tag[0] * s}px);top:calc(50% + ${p.tag[1] * s}px)`; }
  bar = spot(el.querySelector('.bar'));
  for (const k in SHOP) pics[k] = spot(el.querySelector(`[data-shop=${k}] .pic`));
}
const pos = (p) => [cx + p.x * s, cy + p.y * ky * s];

// ---- movement
let T = 0; const look = [0, 0], o2 = [0, 0];
const wobble = (x, y, o) => { const a = Math.atan2(y, x), r = Math.min(1.2, Math.hypot(x, y / ky) / 150), d = sheet.still ? 0 : r * r * (2.3 * Math.sin(2 * a + T * 0.75) + 1.7 * Math.sin(3 * a - T * 0.95) + 1.3 * Math.sin(T * 0.6)); o[0] = cx + (x + Math.cos(a) * d) * s; o[1] = cy + (y + Math.sin(a) * d) * s; return o; };
const since = (k) => (fired[k] ? T - fired[k].t : 99);
/** Moves a part with the current, and lets it squirm in its own way when it is set off. */
const mover = (p, k) => (x, y, o) => {
  const D = sheet.still ? 0 : T, e = since(k), kick = e < 1.6 ? Math.exp(-e * 2.6) * smooth(0, 0.08, e) : 0, ph = p.x * 0.7; let X = x, Y = y;
  if (p.id === 'mito') { Y *= 1 + Math.sin(x * 0.075 - D * 9) * 0.13 * kick; Y += Math.sin(x * 0.03 + D * 1.1 + ph) * 1.6; X *= 1 + 0.05 * kick * Math.sin(D * 14); }
  else if (k === 'vacuole') { const q = Math.sin(D * 1.3) * 0.025 + Math.sin(e * 13) * 0.09 * kick; X *= 1 + q; Y *= 1 - q; }
  else if (k === 'ribo') { Y += Math.sin(x * 0.11 - D * 1.8) * 1.3 + Math.sin(x * 0.16 - D * 13) * 2.6 * kick; }
  else if (k === 'nucleus') { const q = 1 + Math.sin(D * 0.9) * 0.012 + kick * 0.05; X *= q; Y *= q; }
  else { const q = 1 + kick * 0.07; X *= q; Y *= q; Y += Math.sin(x * 0.035 + D * 0.9 + ph) * 1.2; }
  const r = p.r + (sheet.still ? 0 : Math.sin(D * 0.5 + ph) * 0.035), c = Math.cos(r) * p.k, n = Math.sin(r) * p.k;
  wobble(p.x + Math.sin(D * 0.37 + ph) * 2.2 + X * c - Y * n, p.y * ky + Math.cos(D * 0.43 + ph) * 2 + X * n + Y * c, o);
};
for (const k in PARTS) PARTS[k].warp = mover(PARTS[k], k); const PM = { ...PLACE, r: 0 }; PM.warp = mover(PM, 'place');

// the tail: a travelling wave along a curve that leaves the cell and trails below it
const SEG = 26, tx = new Float32Array(SEG + 1), ty = new Float32Array(SEG + 1), ta = new Float32Array(SEG + 1);
const swimming = (dt) => {
  swimV += (1 - swimV) * Math.min(1, dt * 0.9); swim += dt * 3.1 * swimV; const p = PARTS.flagel, l = (208 * p.k) / SEG; wobble(p.x, p.y * ky, o2); let x = o2[0], y = o2[1];
  for (let i = 0; i <= SEG; i++) { const u = i / SEG, a = 0.75 + curl * smooth(0, 0.62, u) - 0.35 * u + (sheet.still ? 0 : Math.sin(u * 8.6 - swim) * (0.1 + 0.42 * u) * (0.75 + 0.12 * swimV)); tx[i] = x; ty[i] = y; ta[i] = a; x += Math.cos(a) * l * s; y += Math.sin(a) * l * s; }
};
const tail = (x, y, o) => { const f = Math.max(0, Math.min(SEG - 0.001, (x / 208) * SEG)), i = f | 0, u = f - i, a = lerp(ta[i], ta[i + 1], u), b = x < 0 ? x * s : 0; o[0] = lerp(tx[i], tx[i + 1], u) + Math.cos(a) * b - Math.sin(a) * y * s; o[1] = lerp(ty[i], ty[i + 1], u) + Math.sin(a) * b + Math.cos(a) * y * s; };

const at = (k) => (k === 'place' ? PM : PARTS[k]), hue = (k) => (k === 'place' ? SHOP[placed].p : PARTS[k].p);
const path = (a, b) => { const A = at(a), B = at(b), ax = A.x, ay = A.y * ky, bx = B.x, by = B.y * ky, mx = (ax + bx) / 2, my = (ay + by) / 2, l = Math.hypot(mx, my + 14) || 1, L = Math.hypot(bx - ax, by - ay), q = 0.2 * L, X = mx + (mx / l) * q, Y = my + ((my + 14) / l) * q; return Array.from({ length: 15 }, (_, i) => { const t = i / 14, u = 1 - t; return [u * u * ax + 2 * u * t * X + t * t * bx, u * u * ay + 2 * u * t * Y + t * t * by]; }); };

export function frame(e, t, dt) {
  T = t; swimming(dt);
  // tail first, it is fixed under the skin
  { const a = since('flagel'); put('parts/flagellum', tail, { nx: SEG * 2, ny: 1, speed: 260, wet: wetness(a), front: a * 190 - 6 }); }
  put(`parts/cell/${ky.toFixed(2)}`, wobble, { nx: 14, ny: 12, speed: 320, from: [-60, -50] });
  // washes on their way
  if (!sheet.still) {
    for (const r of runners) { r.t -= dt; if (r.t <= 0) { const a = RING[r.i % RING.length]; r.i = (r.i + 1) % RING.length; const b = RING[r.i], P = path(a, b), L = P.reduce((q, p, i) => q + (i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0), d = 0.45 + L / 210; strokes.push({ b, P, L, d, t, ca: hue(a), cb: hue(b) }); r.t = d + 0.42; } }
    strokes = strokes.filter((q) => t - q.t < q.d + 2.2);
    for (const q of strokes) { const a = (t - q.t) / q.d, h = smooth(0, 1, Math.min(1, a) * 0.96 + 0.02) * q.L * s; if (a >= 0.93 && !q.hit) { q.hit = true; const p = at(q.b), [x0, y0] = q.P[11], dx = x0 - p.x, dy = y0 - p.y * ky, c = Math.cos(-p.r) / p.k, n = Math.sin(-p.r) / p.k, l = Math.hypot(dx, dy) || 1, z = Math.min(l, 40) / l; fire(q.b, (dx * c - dy * n) * z, (dx * n + dy * c) * z); }
      const out = Math.max(0, (t - q.t - q.d) / 2.2); e.wash(q.P.map((p) => [...wobble(p[0], p[1], o2)]), q.ca, q.cb, { head: h, dry: (120 + 70 * a) * s, width: 10 * s, k: 2.3 * (1 - out) });
      if (a < 1.02) { const g = q.P, z = (h / s / q.L) * 14, i = Math.min(13, z | 0), u = z - i, [X, Y] = wobble(lerp(g[i][0], g[i + 1][0], u), lerp(g[i][1], g[i + 1][1], u), o2), r = s * 1.15 * smooth(0, 0.12, a) * (1 - smooth(0.93, 1.02, a)); e.draw(piece('parts/drop'), (x, y, o) => { o[0] = X + x * r; o[1] = Y + y * r; }); } }
  }
  for (const k in PARTS) { if (k === 'flagel') continue; const p = PARTS[k], a = since(k), f = fired[k]; put(`parts/${p.id || k}`, p.warp, { nx: 9, ny: 5, delay: 0.15 + p.n * 0.05, from: [-20, -14], wet: wetness(a), front: a * 74 - 8, at: f ? [f.x, f.y] : [0, 0] }); }
  // the nucleus keeps an eye on whatever is being set off
  { const q = piece('parts/nucleolus'), b = strokes.at(-1), g = b ? at(b.b) : null; if (g && !sheet.still) { const dx = g.x - PARTS.nucleus.x, dy = (g.y - PARTS.nucleus.y) * ky, l = Math.hypot(dx, dy) || 1, z = Math.min(1, dt * 3.2); look[0] += ((dx / l) * 9 - look[0]) * z; look[1] += ((dy / l) * 8 - look[1]) * z; }
    if (q) e.draw(q, (x, y, o) => PARTS.nucleus.warp(x + 6 + look[0], y + 2.5 + look[1], o), { fade: smooth(0.5, 1.1, t - q.born), wet: wetness(since('nucleus') - 0.25) * 0.7, front: 60, at: [0, 0] }); }
  { const v = piece('parts/vacant', true); if (v) e.draw(v, PM.warp, { fade: placed ? 1 - smooth(0.4, 1.4, t - SHOP[placed].born) : SHOP[sel] ? 0.25 : 1 }); }
  // growth: a wet stroke of blue along a pencil rule
  { const L = bar.w - 4, h = L * (0.64 + (sheet.still ? 0 : Math.sin(t * 0.7) * 0.004)), P = Array.from({ length: 9 }, (_, i) => [bar.x + 2 + (L * i) / 8, bar.cy + Math.sin(i * 1.3) * 0.5]); e.wash(P, pig.azurite, pig.azurite, { head: h, dry: 4000, width: bar.h * 0.52, k: 0.85 }); }
  // the empty place: a pencil note until something is painted there
  const ghost = placed || (SHOP[sel] ? sel : null);
  if (ghost) { const id = `parts/${ghost}`, pc = piece(id, true), a = since('place'), f = fired.place; if (placed) put(id, PM.warp, { nx: 8, ny: 6, born: SHOP[placed].born, speed: 46, from: [18, -16], wet: wetness(a), front: a * 74 - 8, at: f ? [f.x, f.y] : [0, 0] }); else if (pc) e.draw(pc, PM.warp, { nx: 4, ny: 4, ghost: 0, fade: smooth(0, 0.35, t - (seen[sel] || 0)) }); }
  for (const k in SHOP) { const p = pics[k], z = Math.min(1, p.h / (62 * s)) * s, w = Math.sin(t * 0.8 + p.x) * (sheet.still ? 0 : 0.03), c = Math.cos(w) * z, n = Math.sin(w) * z, warp = (x, y, o) => { o[0] = p.cx + x * c - y * n; o[1] = p.cy + 1 + x * n + y * c; }, can = !placed && SHOP[k].price <= energy; put(`parts/${k}`, warp, { delay: 0.5, painted: can }); }
}
