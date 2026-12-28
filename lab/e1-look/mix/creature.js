// The creature. Every part hangs on one swimming spine; now and then a wave of light runs through it from the jaw to the tail.
import { smooth, lerp } from './paint.js';
import { lights as LIGHTS, ORBS, AMBER, MILK } from './beast.js';
import { put, piece, draw, light, wetness, sheet, spot, ring, night, turnPage, isRaised } from './main.js';

const PARTS = {
  jaws: { name: 'Jaws', line: 'Lights the room, then closes it.', x: -62, y: 38, hit: [150, 100], tag: [40, 52] },
  lure: { name: 'Lure', line: 'Bait, reading light and only friend.', x: -92, y: -100, hit: [54, 60], tag: [34, 20] },
  eyes: { name: 'Eyes', line: 'Have seen everything. Were not impressed.', x: -34, y: -42, hit: [92, 58], tag: [46, -34] },
  gills: { name: 'Gills', line: 'Breathing, but make it a collar.', x: 66, y: -22, hit: [54, 54], tag: [16, -46] },
  fins: { name: 'Fins', line: 'Hands, in all but paperwork.', x: 70, y: 62, hit: [66, 74], tag: [44, 20] },
  tail: { name: 'Tail', line: 'The part others remember.', x: 176, y: -82, hit: [76, 86], tag: [-62, -14] },
};
const MUT = {
  teeth: { name: 'Second row of teeth', line: 'Rivals think twice.', pic: 'icoTeeth', on: 'teeth2' },
  skin: { name: 'Thicker skin', line: 'Warmth stays in, opinions stay out.', pic: 'icoSkin', on: 'hide' },
  night: { name: 'Better night eyes', line: 'Hunts while others sleep.', pic: 'icoEye', on: 'ringed' },
};
const NEEDS = [['sun', 'Climate', true], ['shrimp', 'Food', true], ['claw', 'Rivals', false]];
export const wants = []; export let scale = 1; export const shore = true;
let el, st, s = 1, cx = 0, cy = 0, sel = 'jaws', chosen = null, seen = 0, born = 0, pics = {}, needs = [], T = 0, lift = 1, stare = -9, blink = 2, beat = 1.2;
const TINT = (c, k) => (c === k ? {} : c ? { painted: false } : { tint: 0.42 }), fired = {}, fire = (k) => { fired[k] = T; }, since = (k) => (k in fired ? T - fired[k] : 99);

export function build(root) {
  el = root; root.innerHTML = `<header><div><h1>Lantern-jawed drifter</h1><small>Species <span class="num">14</span> · Hunter</small></div><div><small>Population</small><span class="big num">48.2k</span></div></header>
  <div class="stage">${Object.entries(PARTS).map(([k, p]) => `<button data-part="${k}" aria-label="${p.name}">${ring}<span class="tag">${p.name}</span></button>`).join('')}</div>
  <div class="sheet three"><div class="note" aria-live="polite"><div><h2></h2><p></p></div><button class="act"></button></div>
  <div class="needs"><b>Warm shallows</b>${NEEDS.map(([k, n, ok]) => `<span><i data-need="${k}"></i><u class="${ok ? 'met' : 'unmet'}">${n}</u><u>${ok ? 'met' : 'not met'}</u></span>`).join('')}</div>
  <div class="row">${Object.entries(MUT).map(([k, m]) => `<button data-mut="${k}" class="can">${ring}<span class="pic"></span><i class="seal" aria-hidden="true">+</i><b>${m.name}</b><small>${m.line}</small></button>`).join('')}</div></div>`;
  root.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; stare = T; if (b.classList.contains('act')) { if (MUT[sel]) choose(); else { turnPage(); pick(sel); } return; } const k = b.dataset.part; if (k) fire(k); pick(k || b.dataset.mut); };
  pick(sel);
}
function pick(k) {
  const m = MUT[k], t = m || PARTS[k]; if (m && k !== chosen) seen = T; sel = k; const act = el.querySelector('.act');
  for (const b of el.querySelectorAll('[data-part],[data-mut]')) b.setAttribute('aria-pressed', (m ? b.dataset.mut : b.dataset.part) === k);
  el.querySelector('h2').textContent = t.name; el.querySelector('.note p').textContent = t.line; act.classList.toggle('quiet', !m); act.disabled = !!(m && chosen); act.textContent = !m ? (isRaised() ? 'Back to water' : 'See its page') : chosen === k ? 'Chosen' : chosen ? 'Next time' : 'Choose';
}
function choose() { chosen = sel; born = T; for (const b of el.querySelectorAll('[data-mut]')) b.classList.toggle('can', false); pick(sel); fire({ teeth: 'jaws', night: 'eyes', skin: 'gills' }[sel]); }

export function place() {
  st = spot(el.querySelector('.stage')); s = Math.min((st.w - 6) / 356, (st.h - 4) / 246, 1.22); scale = Math.round(s * sheet.dpr * 25) / 25; s = scale / sheet.dpr; cx = st.x + st.w / 2 - 33 * s; cy = st.y + Math.max(136 * s, st.h * 0.53);
  lift = 0.62 + 0.56 * smooth(262, 330, st.h / s); wants.length = 0; const all = ['trunk', 'head', 'jaw', 'tail', 'back', 'keel', 'fin', 'gill', 'ball', 'iris', 'lids', 'stalk', 'lamp', 'reef', ...Object.values(MUT).map((m) => m.pic), 'sun', 'shrimp', 'claw'];
  for (const k of [...all, 'teeth2', 'hide', 'ringed']) wants.push([`beast/${k}`, true]); for (const k of ['maw', ...all, 'shut', 'irisBig', 'teeth2', 'hide', 'ringed']) if (k !== 'claw') wants.push([`beast/${k}`, false]);
  for (const b of el.querySelectorAll('[data-part]')) { const p = PARTS[b.dataset.part]; b.style.cssText = `left:${cx - st.x + p.x * s}px;top:${cy - st.y + p.y * s}px;width:${Math.max(46, p.hit[0] * s)}px;height:${Math.max(46, p.hit[1] * s)}px`; b.querySelector('.tag').style.cssText = `left:calc(50% + ${p.tag[0] * s}px);top:calc(50% + ${p.tag[1] * s}px)`; }
  for (const k in MUT) pics[k] = spot(el.querySelector(`[data-mut=${k}] .pic`)); needs = [...el.querySelectorAll('[data-need]')].map((q, i) => ({ k: NEEDS[i][0], ok: NEEDS[i][2], ...spot(q) }));
}

// ---- one spine, everything else hangs on it. x runs from the snout (below zero) over the neck (0) to the tip of the tail
const N = 40, LEN = 296, STEP = LEN / N, px = new Float32Array(N + 1), py = new Float32Array(N + 1), pa = new Float32Array(N + 1);
let hx = 0, hy = 0, ha = 0;
const spine = () => {
  const m = sheet.still ? 0 : sheet.life, kick = since('tail') < 2 ? Math.sin(since('tail') * 9) * Math.exp(-since('tail') * 1.7) * 0.55 * m : 0;
  ha = (0.035 * Math.sin(T * 0.62) - 0.02) * m - 0.02; hx = cx + 3 * Math.sin(T * 0.45) * m * s; hy = cy + 4 * Math.sin(T * 0.83) * m * s; px[0] = hx; py[0] = hy; pa[0] = ha;
  for (let i = 1; i <= N; i++) { const x = i * STEP, u = Math.max(0, (x - 34) / 200), bend = -lift * smooth(0, 1.05, u) + 0.16 * smooth(0.75, 1.3, u), wave = (0.05 + 0.24 * u) * Math.sin(u * 3.9 - T * 2.0) * smooth(0, 0.4, u) * m; pa[i] = ha + bend + wave + kick * smooth(0.35, 1.1, u); const a = (pa[i] + pa[i - 1]) / 2; px[i] = px[i - 1] + Math.cos(a) * STEP * s; py[i] = py[i - 1] + Math.sin(a) * STEP * s; }
};
const body = (x, y, o) => {
  const breath = 1 + (x > 0 && x < 100 && !sheet.still ? 0.016 * Math.sin(T * 1.5) * Math.sin((x / 100) * Math.PI) * sheet.life : 0); y *= breath;
  if (x <= 0) { const c = Math.cos(ha) * s, n = Math.sin(ha) * s; o[0] = hx + x * c - y * n; o[1] = hy + x * n + y * c; return o; }
  const f = Math.min(N - 0.001, x / STEP), i = f | 0, u = f - i, a = lerp(pa[i], pa[i + 1], u); o[0] = lerp(px[i], px[i + 1], u) - Math.sin(a) * y * s; o[1] = lerp(py[i], py[i + 1], u) + Math.cos(a) * y * s; return o;
};
const hang = (qx, qy, ang, k = 1) => { const c = Math.cos(ang) * k, n = Math.sin(ang) * k; return (x, y, o) => body(qx + (x - qx) * c - (y - qy) * n, qy + (x - qx) * n + (y - qy) * c, o); };
const at = (qx, qy, ang, k = 1) => { const c = Math.cos(ang) * k, n = Math.sin(ang) * k; return (x, y, o) => body(qx + x * c - y * n, qy + x * n + y * c, o); };

const SEG = 20, bx = new Float32Array(SEG + 1), by = new Float32Array(SEG + 1), ba = new Float32Array(SEG + 1), o2 = [0, 0], gaze = [0, 0];
const show = (k, warp, o = {}) => put(`beast/${k}`, warp, { ...LIGHTS[k], ...o });
export function frame(t, dt) {
  T = t; const m = sheet.still ? 0 : sheet.life, n = night(); spine(); if (m > 0.5) { beat -= dt; if (beat <= 0) { beat = 5.6; fire('pulse'); } }
  const p = since('pulse'), tap = (k) => since(k), wet = (k, lag, v = 90) => { const a = tap(k), b = p - lag, on = sel === k ? 0.16 : 0; return a < 2.6 ? { wet: Math.max(on, wetness(a)), front: a * v - 8 } : b > 0 && b < 2.6 ? { wet: Math.max(on, wetness(b) * 0.75), front: b * v - 8 } : { wet: on, front: 400 }; };
  // what lives here too, with its roots in the page
  { const z = s * 0.98, X = st.x + 2 * s, Y = st.y + st.h + 1; show('reef', (x, y, o) => { const u = Math.max(0, -y) / 110; o[0] = X + x * z + Math.sin(t * 0.9 + x * 0.05 - u * 1.6) * 7 * u * u * m * s; o[1] = Y + y * z; }, { nx: 4, ny: 10, speed: 260, from: [40, 10] }); }
  for (const q of needs) put(`beast/${q.k}`, (x, y, o) => { const z = q.w / 33; o[0] = q.cx + x * z; o[1] = q.cy + y * z; }, { painted: q.ok });
  // the lamp in the jaw and the bell on the stalk light everything else
  const bite = tap('jaws') < 0.9 ? Math.sin(Math.min(1, tap('jaws') / 0.9) * Math.PI) : 0, jawA = -(0.02 + 0.028 * Math.sin(t * 1.3) * m) - bite * 0.20 * (sheet.still ? 0 : 1), jaw = hang(4, 30, jawA), hot = 0.86 + 0.14 * Math.sin(t * 1.7) * m + 0.7 * wetness(tap('jaws')) + 0.45 * wetness(p);
  jaw(-72, 56, o2); light(o2[0], o2[1], 176 * s, AMBER, (0.86 * n + 0.05) * hot); light(o2[0], o2[1], 78 * s, [1, 0.72, 0.34], 0.40 * n * hot);
  body(8, -50, o2); let x = o2[0], y = o2[1]; const kick = tap('lure') < 3 ? Math.exp(-tap('lure') * 1.6) * Math.sin(tap('lure') * 9) * 0.5 * (sheet.still ? 0 : 1) : 0;
  for (let i = 0; i <= SEG; i++) { const u = i / SEG, a = ha - 1.95 - 1.72 * smooth(0, 1.02, u) + (Math.sin(t * 1.1 - u * 2.4) * 0.15 * m + kick) * u; bx[i] = x; by[i] = y; ba[i] = a; x += Math.cos(a) * (120 / SEG) * s; y += Math.sin(a) * (120 / SEG) * s; }
  const lx = bx[SEG], ly = by[SEG], la = Math.sin(t * 1.1 - 3) * 0.22 * m + kick * 0.8, lc = Math.cos(la) * s, ln = Math.sin(la) * s, bell = 0.85 + 0.15 * Math.sin(t * 2.1) * m + 0.9 * wetness(tap('lure')); light(lx, ly + 8 * s, 104 * s, MILK, (0.62 * n + 0.05) * bell);
  for (const [i, X] of [26, 70, 112, 150, 186].entries()) { body(X, 14, o2); light(o2[0], o2[1], 52 * s, i % 2 ? MILK : [1, 0.50, 0.46], (0.13 + 0.4 * wetness(p - 0.5 - i * 0.22)) * n); }
  // far side first
  const scull = Math.sin(t * 1.9) * m, fk = tap('fins') < 1.6 ? Math.sin(tap('fins') * 9) * Math.exp(-tap('fins') * 2.2) * 0.5 * (sheet.still ? 0 : 1) : 0;
  { const h = at(78, 26, -0.42 + scull * 0.12 - fk, 0.60); show('fin', (X, Y, o) => h(X + 6, Y - 32, o), { nx: 4, ny: 4, press: 1.12, far: 0.16, ...wet('fins', 1.2) }); }
  const flutter = (X, Y, o) => { const u = Math.min(1, Math.max(0, Math.abs(Y) - 14) / 40); body(X + (Math.sin(X * 0.055 - t * 2.6) * 4.2 * m + fk * 8) * u, Y, o); };
  show('keel', flutter, { nx: 14, ny: 3, from: [136, 10], ...wet('fins', 1.0, 120) }); show('back', flutter, { nx: 18, ny: 3, from: [90, -20], ...wet('fins', 0.9, 120), at: [60, -30] });
  show('tail', (X, Y, o) => { const u = Math.max(0, (X - 186) / 90); body(X, Y * (1 + 0.05 * Math.sin(t * 2 - 2) * m * u) + Math.sin(u * 2.6 - t * 2.4 + Math.abs(Y) * 0.01) * 5 * u * m, o); }, { nx: 9, ny: 6, from: [186, 0], ...wet('tail', 1.4, 70), at: [186, 0] });
  show('trunk', body, { nx: 34, ny: 6, speed: 300, from: [20, 0], wet: wetness((p - 0.45) * 0.8) * 0.8, front: (p - 0.45) * 150, at: [10, 0] });
  const extra = (k, warp, o = {}) => { if (chosen) put(`beast/${k}`, warp, { nx: 14, ny: 6, born, speed: 110, from: [-60, 0], ...LIGHTS[k], ...o }); else { const q = piece(`beast/${k}`, true); if (q) draw(null, warp, { pencil: q, nx: 14, ny: 6, fade: smooth(0, 0.4, T - seen) }); } };
  if ((MUT[sel]?.on === 'hide' && !chosen) || chosen === 'skin') extra('hide', body, { nx: 34 });
  const gk = tap('gills') < 2 ? Math.sin(tap('gills') * 12) * Math.exp(-tap('gills') * 2) * 0.3 * (sheet.still ? 0 : 1) : 0; [[45, 0, 0.02, 0.62], [44, -12, -0.32, 0.86], [40, -24, -0.70, 0.98], [33, -36, -1.12, 0.92]].forEach(([X, Y, a, k], i) => { const h = at(X, Y, a + Math.sin(t * 1.5 - i * 0.6) * 0.09 * m + gk, k); show('gill', (q, r, o) => h(q, r + Math.sin(q * 0.08 - t * 3 + i) * q * 0.035 * m, o), { nx: 8, ny: 2, from: [0, 0], ...wet('gills', 0.4, 60) }); });
  // it watches its own light, unless you gave it a reason to look at you
  const you = t - stare < 2.6, gx = you ? 0.1 : (lx - cx) / s + 24, gy = you ? 0.12 : (ly - cy) / s + 44, gl = Math.max(14, Math.hypot(gx, gy)), z = Math.min(1, dt * (you ? 9 : 4)); gaze[0] += ((you ? 0.8 : (gx / gl) * 6.0) - gaze[0]) * z; gaze[1] += ((you ? 3.4 : 2.4 + (gy / gl) * 3) - gaze[1]) * z;
  blink -= dt; if (blink < -0.26) blink = 2.2 + (Math.sin(t * 91) + 1) * 2; const lid = !m || blink > 0 ? 0 : Math.sin((-blink / 0.26) * Math.PI), big = chosen === 'night' && t - born > 0.5;
  const eye = (h, w) => { show('ball', h, { speed: 90 }); const id = big ? 'irisBig' : 'iris', i = piece(`beast/${id}`), k = 1 + 0.05 * Math.sin(t * 0.9) * m; if (i) draw(i, (X, Y, o) => h(X * k + gaze[0], Y * k + gaze[1], o), { fade: smooth(0, 0.3, t - i.born), ...LIGHTS[id], shine: 0.9 }); else put('beast/iris', h); if (lid > 0.02) { const q = piece('beast/shut'); if (q) draw(q, (X, Y, o) => h(X, -9 + (Y + 9) * lid, o), LIGHTS.shut); } show('lids', h, { nx: 4, ny: 4, speed: 90, ...w }); };
  eye(at(-74, -41, -0.10, 0.74), wet('eyes', 0.7));
  { const q = piece('beast/maw'); if (q) draw(q, hang(4, 30, jawA * 0.5), { fade: smooth(0, 0.4, t - q.born), ...LIGHTS.maw, wet: 0.5 * n, front: 400 }); }
  show('head', body, { nx: 8, ny: 6, from: [-20, -10], speed: 300, wet: wetness((p - 0.2) * 0.8) * 0.8, front: (p - 0.2) * 150, at: [-60, 30] });
  const row = MUT[sel]?.on === 'teeth2' && !chosen; if (row || chosen === 'teeth') extra('teeth2', jaw, { nx: 6 });
  show('jaw', jaw, { nx: 6, ny: 5, from: [-70, 40], speed: 300, clear: 1.3, solid: 0.96, shine: 0.8, wet: Math.max(wetness(p) * 0.7, wet('jaws', 9).wet), front: tap('jaws') < 2.6 ? tap('jaws') * 90 : p < 2.6 ? p * 110 : 400, at: [-70, 56] });
  if (n > 0.05) { // the light swims about in there
    for (const [i, [X, Y, r]] of ORBS.slice(0, 3).entries()) { jaw(X + Math.sin(t * 0.9 + i * 2) * 7 * m, Y + Math.cos(t * 0.7 + i * 1.7) * 5 * m, o2); light(o2[0], o2[1], r * 3.4 * s, [1, 0.86, 0.5], 0.42 * n * hot); } }
  eye(at(-24, -40, 0.03, 1.02), wet('eyes', 0.7));
  if ((sel === 'night' && !chosen) || chosen === 'night') extra('ringed', at(-24, -40, 0, 1.02), { nx: 2, ny: 2, from: [0, 0] });
  { const h = hang(54, 28, -0.02 + scull * 0.17 + fk), g = at(60, 26, 0.06 + scull * 0.17 + fk, 0.92); show('fin', (X, Y, o) => g(X + 6 + Math.sin(Y * 0.06 - t * 1.9) * (Y - 34) * 0.06 * m, Y - 32, o), { nx: 5, ny: 6, from: [0, 34], ...wet('fins', 0.7), at: [-4, 34] }); }
  // stalk and bell
  show('stalk', (X, Y, o) => { const f = Math.max(0, Math.min(SEG - 0.001, (X / 120) * SEG)), i = f | 0, u = f - i, a = lerp(ba[i], ba[i + 1], u); o[0] = lerp(bx[i], bx[i + 1], u) - Math.sin(a) * Y * s; o[1] = lerp(by[i], by[i + 1], u) + Math.cos(a) * Y * s; }, { nx: SEG * 2, ny: 1, speed: 160, ...wet('lure', 1.0, 110) });
  show('lamp', (X, Y, o) => { const u = Math.max(0, Y - 12) / 30, w = Math.sin(t * 2.2 + X * 0.2 - u * 3) * 4 * u * m; o[0] = lx + (X + w) * lc - Y * ln; o[1] = ly + X * ln + Y * lc; }, { nx: 4, ny: 6, ...wet('lure', 1.6, 40), clear: 1, solid: 0.9 });
  for (const k in MUT) { const q = pics[k], z2 = Math.min(1, q.h / 56, q.w / 84); put(`beast/${MUT[k].pic}`, (X, Y, o) => { o[0] = q.cx + X * z2; o[1] = q.cy + Y * z2; }, TINT(chosen, k)); }
}
