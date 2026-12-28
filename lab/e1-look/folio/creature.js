// The creature. Every part hangs on one swimming body; now and then water runs through it from the gills to the tail.
import { pig, smooth, lerp } from './paint.js';
import { put, piece, wetness, sheet, spot, digits } from './main.js';

const PARTS = {
  jaws: { n: 1, name: 'Jaws', line: 'Arrive first. The rest of it follows.', x: -112, y: 46, hit: [92, 50], tag: [-14, 44] },
  lantern: { n: 2, name: 'Lantern', line: 'Bait, reading light and only friend.', x: -146, y: -30, hit: [48, 74], tag: [14, -52] },
  eyes: { n: 3, name: 'Eyes', line: 'Have seen everything. Were not impressed.', x: -86, y: -20, hit: [56, 52], tag: [-6, -43] },
  gills: { n: 4, name: 'Gills', line: 'Breathing, but make it a collar.', x: -16, y: -46, hit: [60, 56], tag: [-16, -50] },
  fins: { n: 5, name: 'Fins', line: 'Hands, in all but paperwork.', x: 22, y: 60, hit: [80, 74], tag: [44, 24] },
  tail: { n: 6, name: 'Tail', line: 'The part others remember.', x: 146, y: 0, hit: [62, 110], tag: [-14, 74] },
};
const MUT = {
  teeth: { name: 'Second row of teeth', line: 'Rivals think twice.', pic: 'icoTeeth', on: 'teeth2' },
  skin: { name: 'Thicker skin', line: 'Warmth stays in, opinions stay out.', pic: 'icoSkin', on: 'hide' },
  night: { name: 'Better night eyes', line: 'Hunts while others sleep.', pic: 'icoEye', on: 'ringed' },
};
const NEEDS = [['sun', 'Climate', true], ['shrimp', 'Food', true], ['claw', 'Rivals', false]], PAST = [['comb', 13], ['coil', 12], ['beetle', 11], ['plume', 10]];
export const wants = []; export let scale = 1;
let tall = 0, sea = '', el, st, s = 1, cx = 0, cy = 0, ground = 0, sel = 'teeth', chosen = null, seen = 0, born = 0, pics = {}, needs = [], past = [], T = 0, stare = -9, blink = 2, beat = 1.2;
const fired = {}, fire = (k) => { fired[k] = T; }, since = (k) => (k in fired ? T - fired[k] : 99);

export function build(root) {
  el = root; root.innerHTML = `<header><div><h1 class="hand">Lantern-jawed drifter</h1><span class="lab">Species ${digits(14)} · Way of life: hunter</span></div><div class="grow"><span class="lab">Population</span><span class="big num">${digits('48.2k')}</span></div></header>
  <div class="stage"><div class="needs"><b class="hand">Warm shallows</b>${NEEDS.map(([k, n, ok]) => `<span><i class="em" data-need="${k}"></i><u>${n}</u><u>${ok ? 'met' : 'not met'}</u></span>`).join('')}</div>${Object.entries(PARTS).map(([k, p]) => `<button data-part="${k}" aria-label="${p.name}"><span class="tag">${p.n}. ${p.name}</span></button>`).join('')}${PAST.map(([, n]) => `<span class="tag old" aria-label="Species ${n}">${n}.</span>`).join('')}</div>
  <div class="note" aria-live="polite"><div><h2></h2><p></p></div><button class="act" hidden>Choose</button></div>
  <div class="row">${Object.entries(MUT).map(([k, m]) => `<button data-mut="${k}" class="can"><span class="pic"></span><b>${m.name}</b><small>${m.line}</small></button>`).join('')}</div>`;
  root.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; stare = T; if (b.classList.contains('act')) return choose(); const k = b.dataset.part; if (k) fire(k); pick(k || b.dataset.mut); };
  pick(sel);
}
function pick(k) {
  const m = MUT[k], t = m || PARTS[k]; if (m && k !== chosen) seen = T; sel = k; const act = el.querySelector('.act');
  for (const b of el.querySelectorAll('[data-part],[data-mut]')) b.setAttribute('aria-pressed', (m ? b.dataset.mut : b.dataset.part) === k);
  el.querySelector('h2').textContent = (m ? '' : t.n + '. ') + t.name; el.querySelector('.note p').textContent = t.line; act.hidden = !m; act.disabled = !!chosen; act.textContent = chosen === k ? 'Chosen' : chosen ? 'Next time' : 'Choose';
}
function choose() { chosen = sel; born = T; pick(sel); fire(sel === 'teeth' ? 'jaws' : sel === 'night' ? 'eyes' : 'gills'); }

export function place() {
  st = spot(el.querySelector('.stage')); const top = st.h < 360 ? 30 : 40, h = st.h - top; s = Math.min(st.w / 362, (h - 26) / 250); scale = Math.round(s * sheet.dpr * 25) / 25; s = scale / sheet.dpr;
  // short screens: everything close together. Tall ones: deeper water, and one of the ancestors moves up beside the tail fin
  const free = Math.max(0, h - 262 * s); tall = Math.round(Math.min(1.7, free / (150 * s)) * 10) / 10; cx = st.x + st.w / 2 - 6 * s; cy = st.y + top + (116 + 48 * tall) * s; ground = Math.min(cy + (94 + 34 * tall) * s, st.y + st.h - 62 * s); sea = `beast/shallows/${tall}`;
  wants.length = 0; const all = ['body', 'jaw', 'tail', 'dorsal', 'fin', 'foot', 'gill', 'ball', 'iris', 'lids', 'shut', 'barbel', 'lamp', ...PAST.map((p) => p[0]), ...Object.values(MUT).map((m) => m.pic), 'sun', 'shrimp', 'claw'];
  for (const k of [...all, 'teeth2', 'hide', 'ringed']) wants.push([`beast/${k}`, true]); wants.push([sea, true], [sea, false]); for (const k of ['maw', 'glow', ...all, 'irisBig', 'teeth2', 'hide', 'ringed']) if (k !== 'claw') wants.push([`beast/${k}`, false]);
  for (const b of el.querySelectorAll('[data-part]')) { const p = PARTS[b.dataset.part]; b.style.cssText = `left:${cx - st.x + p.x * s}px;top:${cy - st.y + p.y * s}px;width:${Math.max(46, p.hit[0] * s)}px;height:${Math.max(46, p.hit[1] * s)}px`; b.firstChild.style.cssText = `left:calc(50% + ${p.tag[0] * s}px);top:calc(50% + ${p.tag[1] * s}px)`; }
  const up = tall > 0.6; past = PAST.map(([k], i) => ({ k, x: st.x + st.w * (up ? [0.2, 0.5, 0.79, 0.87] : [0.21, 0.43, 0.65, 0.87])[i], y: up && i === 3 ? st.y + top + 40 * s : Math.min(ground + (up ? [94, 80, 96][i] : 58 + [6, 14, 8, 12][i]) * s, st.y + st.h - 27 * s), r: [0.12, -0.2, 0.1, -0.08][i] }));
  [...el.querySelectorAll('.old')].forEach((q, i) => { q.style.left = `${past[i].x - st.x - 34 * s}px`; q.style.top = `${past[i].y - st.y - 17 * s}px`; });
  for (const k in MUT) pics[k] = spot(el.querySelector(`[data-mut=${k}] .pic`)); needs = [...el.querySelectorAll('.em')].map((q, i) => ({ k: NEEDS[i][0], ok: NEEDS[i][2], ...spot(q) }));
}

// ---- one body, everything else hangs on it
const swim = (x, y, o) => {
  const m = sheet.still ? 0 : 1, a = smooth(-70, 170, x), A = a * Math.sqrt(a) * 13 * m, k = x * 0.023 - T * 2.0, dy = A * Math.sin(k), belly = y > 0 && x > -70 && x < 70 ? 1 + 0.022 * Math.sin(T * 1.5) * m * Math.cos((x / 70) * 1.4) : 1;
  const X = x - a * a * 5 * (1 + Math.cos(k)) * m, Y = y * belly + dy, r = 0.022 * Math.sin(T * 0.62) * m; o[0] = cx + (X - Y * r + 2.5 * Math.sin(T * 0.45) * m) * s; o[1] = cy + (Y + X * r + 3.4 * Math.sin(T * 0.83) * m) * s; return o;
};
const hang = (px, py, ang, k = 1) => { const c = Math.cos(ang) * k, n = Math.sin(ang) * k; return (x, y, o) => swim(px + (x - px) * c - (y - py) * n, py + (x - px) * n + (y - py) * c, o); };
const at = (px, py, ang, k = 1) => { const c = Math.cos(ang) * k, n = Math.sin(ang) * k; return (x, y, o) => swim(px + x * c - y * n, py + x * n + y * c, o); };

const SEG = 18, bx = new Float32Array(SEG + 1), by = new Float32Array(SEG + 1), ba = new Float32Array(SEG + 1), o2 = [0, 0], gaze = [0, 0];
export function frame(e, t, dt) {
  T = t; const m = sheet.still ? 0 : 1; if (m) { beat -= dt; if (beat <= 0) { beat = 5.4; fire('pulse'); } }
  const p = since('pulse'), tap = (k) => since(k), wet = (k, lag, v = 90) => { const a = Math.min(tap(k), 99), b = p - lag; return a < 2.6 ? { wet: wetness(a), front: a * v - 8 } : { wet: wetness(b) * 0.75, front: b * v - 8 }; };
  // the place, and those who were here before
put(sea, (x, y, o) => { o[0] = cx + 6 * s + x * s; o[1] = ground + y * s + (y < 20 ? Math.sin(x * 0.04 + t * 0.8) * 1.6 * m * s : 0); }, { nx: 20, ny: 5, speed: 260, from: [-120, 20] });
  for (const [i, q] of past.entries()) { const c = Math.cos(q.r) * s * 0.86, n = Math.sin(q.r) * s * 0.86; put(`beast/${q.k}`, (x, y, o) => { o[0] = q.x + x * c - y * n; o[1] = q.y + x * n + y * c; }, { delay: 0.3 + i * 0.12 }); }
  for (const q of needs) put(`beast/${q.k}`, (x, y, o) => { const z = q.w / 32; o[0] = q.cx + x * z; o[1] = q.cy + y * z; }, { painted: q.ok, speed: 60 });
  // lantern: where it hangs decides what the light falls on
  const bite = tap('jaws') < 0.9 ? Math.sin(Math.min(1, tap('jaws') / 0.9) * Math.PI) * 0.3 : 0, jawA = -(0.035 + 0.03 * Math.sin(t * 1.5) * m + bite + (p > 1.9 && p < 2.7 ? Math.sin(((p - 1.9) / 0.8) * Math.PI) * 0.13 : 0)), jaw = hang(-58, 42, jawA);
  jaw(-143, 27, o2); let x = o2[0], y = o2[1]; const kick = tap('lantern') < 3 ? Math.exp(-tap('lantern') * 1.6) * Math.sin(tap('lantern') * 9) * 0.5 : 0;
  for (let i = 0; i <= SEG; i++) { const u = i / SEG, a = -2.75 + jawA * 0.6 + 3.05 * smooth(0, 1.06, u) + (Math.sin(t * 1.1 - u * 2.4) * 0.17 * m + kick) * u; bx[i] = x; by[i] = y; ba[i] = a; x += Math.cos(a) * (106 / SEG) * s; y += Math.sin(a) * (106 / SEG) * s; }
  const lx = bx[SEG], ly = by[SEG], la = Math.sin(t * 1.1 - 3) * 0.22 * m + kick * 0.8, lc = Math.cos(la) * s * 1.06, ln = Math.sin(la) * s * 1.06, bright = 0.8 + 0.2 * Math.sin(t * 1.7) * m + 0.9 * wetness(tap('lantern'));
  { const g = piece('beast/glow'); if (g) e.draw(g, (x, y, o) => { const z = s * (1 + 0.05 * Math.sin(t * 1.7) * m); o[0] = lx - ln * 14 + x * z; o[1] = ly + lc * 14 + y * z; }, { press: bright, fade: smooth(0, 1, t - g.born) }); }
  // far side first
  const scull = Math.sin(t * 1.9) * m, fk = tap('fins') < 1.6 ? Math.sin(tap('fins') * 9) * Math.exp(-tap('fins') * 2.2) * 0.5 : 0;
  put('beast/fin', (() => { const h = at(24, 44, -0.38 + scull * 0.12 - fk, 0.62); return (x, y, o) => h(x + 6, y - 32, o); })(), { nx: 4, ny: 4, press: 1.12, ...wet('fins', 1.2) });
  put('beast/dorsal', (x, y, o) => { swim(x + (Math.sin(x * 0.05 - t * 2.4) * 2.2 * m + fk * 6) * Math.max(0, (-34 - y) / 40), y, o); }, { nx: 12, ny: 3, from: [0, -50], ...wet('fins', 0.9, 120), at: [0, -50] });
  // it watches its own light, unless you gave it a reason to look at you
  const you = t - stare < 2.8, gx = you ? 0.1 : (lx - cx) / s + 86, gy = you ? 0.12 : (ly - cy) / s + 34, gl = Math.max(14, Math.hypot(gx, gy)), z = Math.min(1, dt * (you ? 9 : 4)); gaze[0] += ((you ? 0.6 : (gx / gl) * 6.4) - gaze[0]) * z; gaze[1] += ((you ? 0.4 : (gy / gl) * 4.6) - gaze[1]) * z;
  blink -= dt; if (blink < -0.24) blink = 2.2 + (Math.sin(t * 91) + 1) * 2; const lid = !m || blink > 0 ? 0 : Math.sin((-blink / 0.24) * Math.PI), big = chosen === 'night' && t - born > 0.5;
  const eye = (h, w) => { put('beast/ball', h, { speed: 60 }); const i = piece(big ? 'beast/irisBig' : 'beast/iris'), k = 1 + 0.05 * Math.sin(t * 0.9) * m; if (i) e.draw(i, (x, y, o) => h(x * k + gaze[0], y * k + gaze[1], o), { fade: smooth(0.1, 0.6, t - i.born) }); else put('beast/iris', h); if (lid > 0.02) { const q = piece('beast/shut'); if (q) e.draw(q, (x, y, o) => h(x, -15 + (y + 15) * lid, o)); } put('beast/lids', h, { nx: 4, ny: 4, speed: 60, ...w }); };
  eye(at(-104, -29, -0.12, 0.66), wet('eyes', 1.7));
  // mouth, jaw, body, tail
  { const q = piece('beast/maw'); if (q) e.draw(q, hang(-58, 42, jawA * 0.6), { fade: smooth(0.1, 0.7, t - q.born) }); }
  const row = MUT[sel]?.on === 'teeth2' && !chosen, mw = wet('jaws', 1.5);
  put('beast/jaw', jaw, { nx: 6, ny: 4, from: [-120, 40], delay: 0.2, ...mw, at: [-60, 44] });
  const tk = tap('tail') < 2 ? Math.sin(tap('tail') * 10) * Math.exp(-tap('tail') * 1.8) * 16 : 0; put('beast/tail', (x, y, o) => { const u = Math.max(0, (x - 116) / 60); swim(x, y + tk * u - 9 * u * Math.sin(118 * 0.023 - t * 2 - 0.7 * u) * m * u, o); }, { nx: 8, ny: 6, from: [118, 0], delay: 0.2, ...wet('tail', 1.1, 70), at: [116, 0] });
  put('beast/body', swim, { nx: 26, ny: 8, speed: 210, from: [-60, -20], wet: wetness((p - 0.25) * 0.8) * 0.8, front: (p - 0.25) * 150, at: [-30, -4] });
  if ((MUT[sel]?.on === 'hide' && !chosen) || chosen === 'skin') extra('hide', swim);
  if (row || chosen === 'teeth') extra('teeth2', jaw);
  // gills, eye, feet and the near fin
  const gk = tap('gills') < 2 ? Math.sin(tap('gills') * 12) * Math.exp(-tap('gills') * 2) * 0.3 : 0; [[-33, -4, -0.24, 0.78], [-34, -16, -0.68, 0.92], [-39, -27, -1.12, 0.98]].forEach(([x, y, a, k], i) => { const h = at(x, y, a + Math.sin(t * 1.5 - i * 0.6) * 0.09 * m + gk, k); put('beast/gill', (x, y, o) => h(x, y + Math.sin(x * 0.08 - t * 3 + i) * x * 0.035 * m, o), { nx: 8, ny: 2, delay: 0.5 + i * 0.1, ...wet('gills', 0, 60) }); });
  eye(at(-82, -17, 0, 1), wet('eyes', 1.7));
  if ((sel === 'night' && !chosen) || chosen === 'night') { extra('ringed', at(-82, -17, 0, 1)); }
  put('beast/foot', hang(-38, 62, 0.1 + Math.sin(t * 1.3) * 0.16 * m), { nx: 2, ny: 3, delay: 0.5, ...wet('fins', 1.0) });
  put('beast/fin', (() => { const h = hang(-4, 34, 0.05 + scull * 0.17 + fk); return (x, y, o) => h(x + Math.sin(y * 0.06 - t * 1.9) * (y - 34) * 0.06 * m, y, o); })(), { nx: 5, ny: 6, from: [0, 34], delay: 0.4, ...wet('fins', 0.7), at: [-4, 34] });
  // barbel and lamp
  put('beast/barbel', (x, y, o) => { const f = Math.max(0, Math.min(SEG - 0.001, (x / 106) * SEG)), i = f | 0, u = f - i, a = lerp(ba[i], ba[i + 1], u); o[0] = lerp(bx[i], bx[i + 1], u) - Math.sin(a) * y * s; o[1] = lerp(by[i], by[i + 1], u) + Math.cos(a) * y * s; }, { nx: SEG * 2, ny: 1, speed: 160, ...wet('lantern', 1.9, 110) });
  put('beast/lamp', (x, y, o) => { o[0] = lx + x * lc - y * ln; o[1] = ly + x * ln + y * lc; }, { nx: 2, ny: 2, delay: 0.4, ...wet('lantern', 2.6, 40) });
  for (const k in MUT) { const q = pics[k], z = Math.min(1, q.h / 56), w = Math.sin(t * 0.7 + q.x) * 0.025 * m; put(`beast/${MUT[k].pic}`, (x, y, o) => { o[0] = q.cx + (x - y * w) * z; o[1] = q.cy + (y + x * w) * z; }, { delay: 0.4, painted: !chosen || chosen === k }); }
}
/** A mutation is pencilled on while you consider it, and painted in once you have chosen. */
const extra = (k, warp) => { if (chosen) put(`beast/${k}`, warp, { nx: 14, ny: 6, born, speed: 90, from: [-60, 0] }); else { const q = piece(`beast/${k}`, true); if (q) drawPencil(q, warp); } };
const drawPencil = (q, warp) => put.easel().draw(q, warp, { nx: 14, ny: 6, ghost: 1, fade: smooth(0, 0.4, T - seen) });
