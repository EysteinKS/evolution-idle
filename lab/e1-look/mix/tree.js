// What we know so far, on paper. Painted: yours. A pencil drawing with a red seal: you could learn it now. Pencil and a
// pencilled price: soon. Faint pencil: something else comes first.
import { pig, smooth } from './paint.js';
import { put, piece, order, draw, run, wetness, sheet, spot, ring } from './main.js';
import { NODES, LINKS, code, course, point, label } from './things.js';

const INFO = {
  fire: ['Warm evenings, soft food and the first burnt eyebrow.'], tools: ['A stone, improved until it had an opinion.'], word: ['It was “no”.'], farming: ['Stay in one place and argue with the weather.'], herbs: ['Eat it and see. Somebody has to write it down.'],
  medicine: ['Change one thing about a living creature. Ask first.', 12], stories: ['Everything that happened, only better.', 18], counting: ['Everything that happened, only exact.', 18], glass: ['Sand that has been told off by fire.', 26], breeding: ['Choose the parents. Pretend it was nature.', 55],
  writing: ['For telling people off who are not here yet.', 80], lenses: ['The small things were looking at us all along.', 140], maps: ['Where we have been, and where we say we have been.', 160], gene: ['Rewrite the living thing itself. Mind the spelling.', 900],
};
const FORK = { stories: 'counting', counting: 'stories' }, keys = Object.keys(NODES), owned = new Set(['fire', 'tools', 'word', 'farming', 'herbs']), closed = new Set(), when = {};
const needs = (k) => { const ps = LINKS.filter((l) => l[1] === k).map((l) => l[0]); return k === 'writing' ? ps.some((p) => owned.has(p)) : ps.every((p) => owned.has(p)); };
const state = (k) => (owned.has(k) ? 'own' : closed.has(k) ? 'shut' : !needs(k) ? 'lock' : INFO[k][1] <= insight ? 'can' : 'dear');
export const wants = []; export let scale = 1; export const shore = false;
let el, st, insight = 37, sel = 'medicine', s = 1, w = 0, h = 0, now = '', before = '', from = [0, 0], T = 0, zk = 1, sap = [], next = 0.6, turn = 0, came = 0, seenAt = -9; const fired = {};
const DARK = [0, 0, 0];

export function build(root) {
  el = root; root.classList.add('whole'); root.innerHTML = `<header><div><small>Insight</small><span class="big num">37</span></div></header><div class="stage"><span class="or">or</span>${keys.map((k) => `<button data-node="${k}">${ring}<span class="tag">${NODES[k].name}</span><span class="price num">${INFO[k][1] || ''}</span></button>`).join('')}</div>
  <div class="sheet"><div class="note" aria-live="polite"><div><h2></h2><p></p></div><button class="act"></button></div></div>`;
  root.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('act')) return learn(); sel = b.dataset.node; if (state(sel) === 'own') fired[sel] = T; show(); }; show();
}
function show() {
  el.querySelector('header .big').textContent = insight;
  for (const b of el.querySelectorAll('[data-node]')) { const k = b.dataset.node, q = state(k); b.className = q; b.setAttribute('aria-pressed', k === sel); b.setAttribute('aria-label', `${NODES[k].name}, ${{ own: 'known', can: `${INFO[k][1]} insight, can be learned`, dear: `${INFO[k][1]} insight, not enough yet`, lock: 'needs something else first', shut: 'closed by your choice' }[q]}`); }
  const q = state(sel), a = el.querySelector('.act'), cost = INFO[sel][1]; el.querySelector('h2').textContent = NODES[sel].name; el.querySelector('.note p').textContent = INFO[sel][0]; a.disabled = q !== 'can'; a.innerHTML = q === 'can' ? `Learn <span class="num">${cost}</span>` : q === 'own' ? 'Known' : q === 'shut' ? 'Closed' : q === 'dear' ? `Needs ${cost}` : 'Not yet';
}
function learn() {
  if (state(sel) !== 'can') return; insight -= INFO[sel][1]; before = now; owned.add(sel); when[sel] = T; if (FORK[sel]) closed.add(FORK[sel]); const l = LINKS.find((q) => q[1] === sel && owned.has(q[0])); from = point(l[0], w, h); now = id(); order(now); sap = [{ l, t: T, d: 1.1, big: 1 }]; next = 2.4; show();
}
const id = () => `things/vine/${Math.round(w)}x${Math.round(h)}x${code(owned)}`;

export function place() {
  st = spot(el.querySelector('.stage')); w = st.w; h = st.h; s = Math.min(1.12, Math.max(0.78, Math.min(w / 360, h / 500))); scale = sheet.dpr; now = id();
  const k = Math.round(s * sheet.dpr * 25) / 25; wants.length = 0; wants.push([now, true]); for (const n of keys) wants.push([`things/${n}`, true, k]); wants.push([now, false]); for (const n of keys) wants.push([`things/${n}`, false, k]); zk = k; s = k / sheet.dpr;
  for (const b of el.querySelectorAll('[data-node]')) { const n = b.dataset.node, [x, y] = point(n, w, h), g = n === 'gene'; b.style.cssText = `left:${x}px;top:${y}px;width:${g ? 108 * s : Math.max(48, 56 * s)}px;height:${g ? 104 * s : Math.max(46, 54 * s)}px`; const [a, c] = label(n); b.querySelector('.tag').style.cssText = `left:calc(50% + ${a}px);top:calc(50% + ${c}px)`; }
  const a = point('stories', w, h), b = point('counting', w, h), o = el.querySelector('.or'); o.style.left = `${(a[0] + b[0]) / 2}px`; o.style.top = `${(a[1] + b[1]) / 2 - 6}px`;
}
const o2 = [0, 0], lean = (x, y, o) => { const u = sheet.still ? 0 : Math.max(0, 1 - y / h), q = u * u; o[0] = st.x + x + (Math.sin(T * 0.7 + y * 0.006) * 3 + Math.sin(T * 1.7 + x * 0.02) * 0.6) * q; o[1] = st.y + y + Math.sin(T * 0.9 + x * 0.02) * 1.1 * q * (sheet.still ? 0 : 1); return o; };

export function frame(t, dt) {
  T = t; if (t - seenAt > 0.5) came = t; seenAt = t; const v = piece(now), old = before && piece(before), grown = sheet.still ? 999 : (t - came) * 900;
  if (before && old) { if (v) { const a = sheet.still ? 999 : (t - Math.max(v.born, when[sel] || 0)) * 170; draw(v, lean, { nx: 14, ny: 18, pencil: old, show: a, from }); if (a > 900) before = ''; } else draw(old, lean, { nx: 14, ny: 18 }); }
  else put(now, lean, { nx: 14, ny: 18, speed: 700, born: Math.max(v?.born || 0, came), from: point('fire', w, h) });
  // sap climbs to what could be learned next
  if (!sheet.still) {
    next -= dt; if (next <= 0) { const L = LINKS.filter((l) => owned.has(l[0]) && (owned.has(l[1]) || state(l[1]) === 'can')); const l = L[turn++ % L.length]; sap.push({ l, t, d: 1.5 }); next = 1.6; }
    sap = sap.filter((q) => t - q.t < q.d + 1.8);
    for (const q of sap) { q.P ??= course(q.l, w, h).filter((_, i) => i % 2 === 0); q.L ??= q.P.reduce((a, p, i) => a + (i ? Math.hypot(p[0] - q.P[i - 1][0], p[1] - q.P[i - 1][1]) : 0), 0); const a = (t - q.t) / q.d, out = Math.max(0, (t - q.t - q.d) / 1.8), c = q.big ? pig.coral : pig.verdigris; if (a > 0.92 && !q.hit) { q.hit = 1; fired[q.l[1]] = t; } run(q.P.map((p) => [...lean(p[0], p[1], o2)]), c, c, DARK, DARK, { head: smooth(0, 1, Math.min(1, a)) * q.L, dry: q.big ? 160 : 80, width: q.big ? 8 : 4.6, k: (q.big ? 1.7 : 1.05) * (1 - out) }); }
  }
  keys.forEach((k, i) => {
    const q = state(k), [x, y] = point(k, w, h), a = t - (fired[k] ?? -99), kick = a < 1.4 && !sheet.still ? Math.sin(a * 11) * Math.exp(-a * 3) * 0.12 : 0, r = (sheet.still ? 0 : Math.sin(t * 0.8 + i * 1.7) * 0.02) + kick, c = Math.cos(r) * s * (1 + Math.abs(kick) * 0.5), n = Math.sin(r) * s, warp = (X, Y, o) => { lean(x, y, o2); o[0] = o2[0] + X * c - Y * n; o[1] = o2[1] + X * n + Y * c; }, pid = `things/${k}`, pc = piece(pid, true, zk), p = piece(pid, false, zk), m = k === 'gene' ? 6 : 3, late = sheet.still ? 1 : smooth(0, 0.3, t - came - (1 - y / h) * 0.35);
    if (q === 'own') { if (p) draw(p, warp, { nx: m, ny: m, fade: late, pencil: pc, show: sheet.still || !pc ? 999 : (t - Math.max(p.born, when[k] || 0)) * 90, from: [0, 14], wet: wetness(a), front: a * 60 - 8, at: [0, 18] }); else if (pc) draw(null, warp, { pencil: pc, fade: late }); }
    else if (pc) { draw(null, warp, { pencil: pc, nx: m, ny: m, fade: late * (q === 'shut' ? 0.4 : q === 'lock' && k !== 'gene' ? 0.7 : 1) }); if (p && q === 'can') draw(p, warp, { press: 0.42, bare: 1, fade: late }); }
  });
}
