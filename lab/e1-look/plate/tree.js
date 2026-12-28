// Screen three: the sciences, growing. In colour: known. In white with rings of light around it: yours for the price.
// A shut bud: reachable, but dear. A dotted outline: something else has to come first.
import { TAU, lerp, clamp, smooth, spline, ellipse } from './ink.js';
import { INK, WHITE, PAPER } from './gl.js';
import { FLOWERS, bud, seed, pod, stem, leafPair, roots } from './flora.js';
import { C } from './organs.js';

const NODES = { // place across and down, price, what it needs, the line
  fire: ['Fire', .5, .885, 0, [], 'Warm hands, hot dinners, several new problems.'],
  tools: ['Tools', .22, .77, 0, ['fire'], 'A stone, but with a purpose.'], herbs: ['Herbs', .5, .67, 0, ['fire'], 'Most do nothing. A few do everything.'], word: ['First word', .78, .77, 0, ['fire'], 'It was probably “no”.'],
  farming: ['Farming', .115, .585, 0, ['tools'], 'Dinner stays where you left it.'], glass: ['Glass', .335, .545, 30, ['tools'], 'Sand that has learned to pay attention.'],
  counting: ['Counting', .665, .545, 18, ['word'], 'One, two, many. Now with three.'], stories: ['Stories', .885, .585, 18, ['word'], 'Everyone remembers more, less accurately.'],
  medicine: ['Medicine', .5, .42, 12, ['herbs'], 'Change one thing about a living creature. Ask first.'],
  breeding: ['Breeding', .13, .375, 60, ['farming'], 'Gene editing for the patient.'], writing: ['Writing', .87, .375, 80, ['counting', 'stories'], 'Forgetting becomes a choice.'],
  lenses: ['Lenses', .255, .195, 90, ['glass'], 'Small things turn out to be busy.'], maps: ['Maps', .745, .195, 95, ['writing'], 'Know where you are. Argue about it.'],
  gene: ['Gene editing', .5, .165, 400, ['medicine', 'lenses', 'breeding'], 'Rewrite what you are. No pressure.'] };
const EITHER = ['counting', 'stories'], EYE = '<svg viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6Q9-4 17 6 9 16 1 6Z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="6" r="2.9" fill="currentColor"/></svg>';
const START = ['fire', 'tools', 'word', 'herbs', 'farming'];

export const html = `<header class="dark"><small>Insight</small><span class="big">${EYE}<em>37</em></span></header><div class="pic"></div>
<section class="sheet" aria-live="polite"><div class="win"></div><div class="txt"><h2></h2><p></p></div><button class="learn"></button></section>`;

let ui, own, insight, chosen, at = {}, r0, links, now = 0, bought = {}, ring, ringV, sheet, K, pressT = -9, born = {};
export function open(u) { ui = u; own = new Set(START); insight = 37; chosen = 'medicine'; bought = {}; ring = null; ui.$('.learn').onclick = learn; }
const state = (id) => { const [, , , price, need] = NODES[id]; if (own.has(id)) return 'owned'; if (EITHER.includes(id) && EITHER.some((e) => e !== id && own.has(e))) return 'closed'; const ok = id === 'writing' ? need.some((n) => own.has(n)) : need.every((n) => own.has(n)); return !ok ? 'locked' : price <= insight ? 'ready' : 'dear'; };
const WORD = { owned: 'known', ready: 'can be learned', dear: 'too dear', locked: 'locked', closed: 'closed' };
function show() {
  const [name, , , price, need, line] = NODES[chosen], s = state(chosen), b = ui.$('.learn'); ui.$('.sheet h2').textContent = name; ui.$('.sheet p').textContent = line; ui.$('header em').textContent = insight; b.className = `learn ${s}`; b.disabled = s !== 'ready';
  const wait = need.filter((n) => !own.has(n)).map((n) => NODES[n][0]);
  b.innerHTML = s === 'owned' ? 'Known' : s === 'closed' ? 'You chose the other one' : s === 'locked' ? `Needs ${wait.length > 2 ? 'three more' : wait.join(chosen === 'writing' ? ' or ' : ' and ')}` : `<span>Learn</span><em>${EYE}${price}</em>`;
  for (const t of ui.$$('.node')) { const id = t.dataset.p, q = state(id); t.className = `node ${q}${id === chosen ? ' on' : ''}`; t.setAttribute('aria-label', `${NODES[id][0]}, ${WORD[q]}`); t.querySelector('i').textContent = q === 'ready' ? NODES[id][3] : ''; } }
function learn() { if (state(chosen) !== 'ready') return; insight -= NODES[chosen][3]; own.add(chosen); bought[chosen] = now; show(); ui.wake(); }
export function nudge() { pressT = now; }

export function build(k, B, st, { w, rectOf }) {
  const pic = rectOf(ui.$('.pic')), box = ui.$('.pic'); box.innerHTML = ''; r0 = pic; K = Math.min(pic.w / 372, pic.h / 432, 1.3);
  st.scene = 3; st.rect = [0, 0, w, pic.y + pic.h]; st.body[3] = -1; st.harm[9] = 1.1; at = {}; const y = (v) => pic.y + v * pic.h;
  for (const id in NODES) at[id] = [pic.x + NODES[id][1] * pic.w, y(NODES[id][2])];
  k.bone = B.add('roots'); k.scale = K; roots(k, 34);
  // stems: green where the plant is alive, white where it could go next, dotted where it can't yet
  links = []; const R = (id) => (id === 'gene' ? 44 : 19) * K;
  for (const id in NODES) for (const from of NODES[id][4].concat(id === 'gene' ? ['maps'] : [])) { const a = at[from], b = at[id], dy = a[1] - b[1], side = Math.sign(b[0] - a[0]), top = R(from) * .4;
    const p = spline([[a[0], a[1] - top], [a[0] + (b[0] - a[0]) * .14, a[1] - top - (dy - top) * .32], [lerp(a[0], b[0], .5) + side * 2, lerp(a[1] - top, b[1] + R(id) * .4, .55)], [a[0] + (b[0] - a[0]) * .92, b[1] + R(id) * .4 + (dy - top) * .22], [b[0], b[1] + R(id) * .3]], { step: 3 });
    k.scale = 1; const l = { from, id, p, live: B.add(), pale: B.add(), dots: B.add(), sap: [B.add(), B.add()] }; const thick = from === 'fire' ? 4.2 : 3;
    k.bone = l.dots; for (let i = 0; i < p.length; i += 2) k.dot(p[i][0], p[i][1], 1, PAPER, .75);
    k.bone = l.pale; stem(k, p, thick * K, 2.1 * K, WHITE); if (Math.abs(b[0] - a[0]) + dy > 70 * K) leafPair(k, p, .55, 11 * K, WHITE);
    k.bone = l.live; stem(k, p, thick * K, 2.3 * K, C.viridian); leafPair(k, p, .45, 14 * K, C.viridian); if (p.length > 30) leafPair(k, p, .68, 10 * K, C.leaf);
    links.push(l); }
  for (const l of links) for (const s of l.sap) { k.bone = s; k.scale = K; k.dot(0, 0, 3.7); k.dot(0, 0, 2.6, C.live); }
  k.scale = 1; k.bone = B.add('ring'); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.stroke(ellipse(60, 60, { a0: a + .16, a1: a + TAU / 3 - .16, n: 30 }), { w: 8 }); k.stroke(ellipse(60, 60, { a0: a + .2, a1: a + TAU / 3 - .2, n: 30 }), { w: 4.4, col: WHITE }); }
  k.scale = K; for (const id in NODES) { k.bone = B.add('f-' + id); FLOWERS[id](k); if (id !== 'gene') { k.bone = B.add('b-' + id); bud(k); }
    k.bone = B.add('d-' + id); id === 'gene' ? pod(k) : seed(k, id.length % 3);
    const t = document.createElement('button'), big = id === 'gene', h = Math.max(48, id === 'gene' ? R(id) * 2 + 20 : 49 * K + 16), W = Math.max(56, R(id) * 2); t.className = 'node'; t.dataset.p = id; t.innerHTML = `<span>${NODES[id][0]}<i></i></span>`; t.style.cssText = `left:${at[id][0] - pic.x - W / 2}px;top:${at[id][1] - pic.y - (id === 'gene' ? R(id) : 24 * K)}px;width:${W}px;height:${h}px`; t.onclick = () => { chosen = id; pressT = now; show(); ui.wake(); }; box.append(t); }
  const or = document.createElement('b'); or.className = 'or'; or.textContent = 'or'; or.style.cssText = `left:${(at.counting[0] + at.stories[0]) / 2 - pic.x - 13}px;top:${at.counting[1] - pic.y - 22}px`; box.append(or);
  // the open specimen on the sheet below
  k.scale = 1; k.bone = 0; const s = rectOf(ui.$('.sheet')), v = rectOf(ui.$('.sheet .win')); k.flat([[0, s.y], [w, s.y], [w, s.y + s.h + 2], [0, s.y + s.h + 2]], { col: [240, 244, 245] }); k.flat([[v.x, v.y], [v.x + v.w, v.y], [v.x + v.w, v.y + v.h], [v.x, v.y + v.h]], { col: INK });
  sheet = [v.cx, v.cy]; for (const id in NODES) { k.scale = Math.min(v.w, v.h) / (id === 'gene' ? 108 : 60); k.bone = B.add('s-' + id); FLOWERS[id](k); }
  B.reveal(B.names.roots, 1); show(); }

export function frame(t, dt, st, B, calm) {
  now = t; const N = B.names, caps = st.caps, cp = st.capP; let n = 0;
  B.put(N.roots, at.fire[0], at.fire[1] + 12 * K); 
  const grow = (y) => calm ? 1 : smooth(0, .7, t - .15 - (1 - (y - r0.y) / r0.h) * 1.1);
  for (const id in NODES) { const [x, y] = at[id], s = state(id), f = N['f-' + id], b = N['b-' + id], g = grow(y), a = bought[id] === undefined ? 9 : calm ? 9 : t - bought[id], sway = Math.sin(t * .7 + x * .03) * .05, sc = .9 + .1 * g;
    const lock = s === 'locked' || s === 'closed', d = N['d-' + id]; const pop = a < 2 ? Math.exp(-a * 3) * Math.sin(a * 12) * .3 : 0, pulse = s === 'ready' ? .035 * Math.sin(t * 2.6 + x) : 0, shut = s === 'dear' && b;
    B.put(f, x, y, id === 'gene' ? sway * .4 : sway + (a < 3 ? smooth(1.2, 0, a) * -.8 : 0), shut || lock ? 0 : sc * (1 + pop + pulse)); B.put(d, x, y, lock ? sway * .6 : 0, lock ? sc : 0); B.breathe(d, 1.1); B.reveal(d, g); B.breathe(f, 1.1);
    if (b) { B.put(b, x, y, sway * 1.4, shut ? sc : 0); B.breathe(b, 1.1); B.reveal(b, g * .5); }
    B.reveal(f, s === 'owned' ? (a < 2 ? .5 + .5 * smooth(0, .8, a) : g) : g * .5); B.flood(f, 90, 0, 0, a < 3 ? Math.exp(-a * 1.3) : 0);
    if (s === 'ready' || a < 1.4) { const o = n++ * 4; caps.set([x, y, x, y], o); cp[o] = cp[o + 1] = 21 * K; cp[o + 2] = a * 90; cp[o + 3] = a < 1.4 ? 1.6 * Math.exp(-a * 2) : 0; }
    B.put(N['s-' + id], sheet[0], sheet[1], .06 * Math.sin(t * .8), id === chosen ? 1 + .1 * Math.exp(-(t - pressT) * 5) * Math.sin((t - pressT) * 14) : 0); B.reveal(N['s-' + id], 1); }
  st.n = n;
  for (const l of links) { const a = state(l.id), f = own.has(l.from), kind = a === 'owned' ? 'live' : f && (a === 'ready' || a === 'dear') ? 'pale' : 'dots', since = bought[l.id] === undefined || calm ? 9 : t - bought[l.id], g = grow(l.p[l.p.length - 1][1]);
    for (const q of ['live', 'pale', 'dots']) { B.put(l[q], 0, 0, 0, q === kind ? 1 : 0); B.breathe(l[q], 1.1); B.reveal(l[q], q === 'live' ? (since < 2 ? .5 + .5 * smooth(0, .6, since) : g) : g * (q === 'pale' ? .5 : 1)); }
    l.sap.forEach((s, i) => { const u = (t * .22 + i * .5 + (l.p[0][0] % 7) / 7) % 1, q = l.p[Math.floor(u * (l.p.length - 1))], on = (kind === 'live' || a === 'ready' && f) && g > .9; B.put(s, q[0], q[1], 0, on ? smooth(0, .15, u) * smooth(1, .85, u) : 0); B.breathe(s, 1.1); }); }
  const g = [...at[chosen], (chosen === 'gene' ? 58 : 28) * K / 60]; ring ||= g.slice(); ringV ||= [0, 0, 0]; for (let i = 0; i < 3; i++) { ringV[i] += ((g[i] - ring[i]) * 150 - ringV[i] * 15) * dt; ring[i] += ringV[i] * dt; if (calm) ring[i] = g[i]; }
  B.put(N.ring, ring[0], ring[1], t * .35, ring[2]); B.breathe(N.ring, 1.1); }
