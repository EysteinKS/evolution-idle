// Screen one: the cell at work. A grain of energy walks round the parts; each one it reaches floods with colour,
// swells, and sends rings out through the black.
import { TAU, rnd, lerp, clamp, smooth, spline, ellipse, rot } from './ink.js';
import { INK, WHITE, PAPER } from './gl.js';
import * as O from './organs.js';
import { Notes, SUN, cardWindow } from './notes.js';
const { C } = O;

const PARTS = { // place in the cell, turn, reach, the line under the plate
  ribosomes: { name: 'Ribosomes', at: [-41, -99], r: 34, line: 'Read the recipe. Follow the recipe. Never ask why.' },
  nucleus: { name: 'Nucleus', at: [-41, -38], r: 47, line: 'Keeps the plans. Watches everybody else carry them out.' },
  mitoA: { name: 'Mitochondrion', at: [63, -66], turn: .42, r: 34, line: 'Gets more out of every meal. Never lets you forget it.' },
  mitoB: { name: 'Mitochondrion', at: [-63, 67], turn: .86, r: 34, line: 'Gets more out of every meal. Never lets you forget it.' },
  chloro: { name: 'Chloroplast', at: [38, 82], turn: -.24, r: 38, line: 'Eats light. Has never once done the dishes.' },
  vacuole: { name: 'Vacuole', at: [97, 14], r: 34, line: 'Holds water. Lets go of water. That is the job.' },
  flagellum: { name: 'Flagellum', at: [0, 0], r: 26, line: 'Goes places. Has no idea which.' },
  empty: { name: 'Empty place', at: [30, 16], r: 27, line: 'Room for one more. Choose a part below.' },
};
const ROUTE = ['chloro', 'mitoA', 'ribosomes', 'nucleus', 'mitoB', 'vacuole', 'flagellum'];
const CARDS = [['lysosome', 'Lysosome', '4.1k', 'Eats the leftovers. Somebody has to.'], ['golgi', 'Golgi body', '9.8k', 'Packs things. Ships things. Asks for nothing.'], ['centriole', 'Centriole', '31k', 'Pulls the cell apart when it is time. Relax.']];
const LABELS = { // [across 0..1, px from top (negative: from the bottom), align, where on the part the line ends]
  tall: { ribosomes: [.04, 20, 'l', [-14, -9]], nucleus: [.03, 74, 'l', [-36, -22]], mitoA: [.97, 24, 'r', [10, -12]], vacuole: [.98, 92, 'r', [13, -22]], mitoB: [.03, -46, 'l', [-6, 22]], chloro: [.05, -14, 'l', [-18, 16]], flagellum: [.68, -10, 'l', [0, 0]], empty: [.50, 14, 'c', [-3, -23]] },
  short: { ribosomes: [.03, 14, 'l', [-14, -9]], nucleus: [.03, 56, 'l', [-42, -4]], mitoA: [.97, 14, 'r', [12, -12]], vacuole: [.98, 54, 'r', [18, -18]], mitoB: [.03, -8, 'l', [-14, 16]], chloro: [.62, -8, 'l', [20, 14]], flagellum: [.98, -36, 'r', [0, 0]], empty: [.98, 92, 'r', [23, -7]] } };
const HARM = [.035, -.02, .012, .03, .012, .008, 2.86, .17, .125, 1.6, 0, 0];
const outlineR = (a) => { let r = 1 + HARM[0] * Math.cos(2 * a) + HARM[1] * Math.sin(2 * a) + HARM[2] * Math.cos(3 * a) + HARM[3] * Math.sin(3 * a) + HARM[4] * Math.cos(4 * a) + HARM[5] * Math.sin(4 * a); let m = a - HARM[6]; m = Math.atan2(Math.sin(m), Math.cos(m)); return r - HARM[8] * Math.exp(-m * m / HARM[7] ** 2); };

export const html = `<header><div><small>Energy</small><div style="display:flex;align-items:baseline;gap:8px"><span class="big" id="en">12.4k</span><b style="font-size:15px">+86/s</b></div></div>
<div class="scale"><div class="row"><small>Growth</small><b>64%</b></div><div class="bar" role="img" aria-label="Growth 64 percent"></div><div style="text-align:right;font-size:12.5px;font-style:italic">Ready to divide</div></div></header>
<div class="pic"></div><div class="cap" id="say" aria-live="polite"><b></b><span></span></div>
<div class="cards">${CARDS.map(([id, n, p, l]) => `<button class="card" aria-checked="false" role="checkbox" data-c="${id}"><div class="win"></div><b>${n}</b><span>${l}</span><div class="price"><em style="font-style:normal;display:flex;gap:4px;align-items:center">${SUN}${p}</em></div></button>`).join('')}</div>`;

let ui, chosen = 'mitoA', placed = null, ghost = null, energy = 12400, part, S, cx, cy, home, ptr = null, ptrT = -9, motes, kick = 0, kickV = 0, brow = 0, blink = 3, look = [0, 0], shownE = '', now = 0, grown = 0, pathOf;
const notes = new Notes();
export function open(u) {
  ui = u; placed = ghost = null; energy = 12400; chosen = 'mitoA'; PARTS.empty.name = 'Empty place'; PARTS.empty.line = 'Room for one more. Choose a part below.'; shownE = ''; motes = [{ i: 0, u: 0 }, { i: 3, u: .5 }]; notes.lead = null;
  ui.$('.cards').onclick = (e) => { const c = e.target.closest('.card'); if (c) choose(c.dataset.c); };
}
function say(id) { const p = PARTS[id] || {}; ui.$('#say b').textContent = p.name; ui.$('#say span').textContent = p.line; for (const t of ui.$$('.tag')) t.classList.toggle('on', t.dataset.p === id); }
function select(id) { chosen = id; say(id); if (id !== 'empty') fire(id, [0, 0], .8); ui.wake(); }
const costOf = (id) => parseFloat(CARDS.find((c) => c[0] === id)[2]) * 1000, can = (id) => id === placed || costOf(id) <= energy;
function choose(id) {
  const card = CARDS.find((c) => c[0] === id), cost = costOf(id), dear = !can(id);
  if (dear) { ghost = placed ? null : id; brow = 1.6; } else if (placed !== id) { energy -= cost; placed = id; ghost = null; grown = now; shownE = ''; }
  chosen = 'empty'; PARTS.empty.name = card[1]; PARTS.empty.line = card[3]; say('empty');
  ui.$('[data-p=empty]').textContent = placed ? CARDS.find((c) => c[0] === placed)[1] : 'Empty place';
  for (const e of ui.$$('.card')) { const on = e.dataset.c === placed, em = e.querySelector('em'); e.setAttribute('aria-checked', on); em.innerHTML = on ? 'In place' : SUN + CARDS.find((c) => c[0] === e.dataset.c)[2]; }
  ui.wake(); }
export function nudge() { brow = 1.3; blink = 0; }
export function point(x, y) { ptr = [x, y]; ptrT = now; }
function fire(id, from = [-20, 0], power = 1) { const p = part[id]; if (!p) return; p.t = now; p.from = from; p.power = power; if (id === 'flagellum') kickV -= 46 * power; if (id === 'ribosomes') brow = Math.max(brow, 1); if (id === 'nucleus') blink = 0; }

export function build(k, B, st, { rectOf }) {
  const pic = rectOf(ui.$('.pic')), tall = pic.h > 372, L = LABELS[tall ? 'tall' : 'short'];
  S = tall ? Math.min((pic.w - 58) / 300, (pic.h - 108) / 300) : Math.min((pic.w - 126) / 296, (pic.h - 24) / 300);
  cx = pic.x + (tall ? pic.w * .475 : pic.w * .445); cy = pic.y + (tall ? pic.h * .505 : pic.h * .49); home = { pic, tall };
  st.scene = 1; st.rect = [0, 0, pic.x + pic.w, pic.y + pic.h + 40]; st.body.set([cx, cy, 150 * S, 1]); st.harm.set(HARM);
  part = {}; const seen = Object.keys(PARTS);
  // the tail leaves from the lower right
  const ta = tall ? .92 : .5, tl = tall ? 124 : 122, tr = tall ? 1.02 : .12, curl = tall ? -.42 : -.45, R = 148 * outlineR(ta);
  PARTS.flagellum.at = [Math.cos(ta) * R, Math.sin(ta) * R]; PARTS.flagellum.turn = tr;
  for (const id of seen) part[id] = { t: -9, from: [0, 0], power: 1, at: PARTS[id].at, turn: PARTS[id].turn || 0, r: PARTS[id].r };

  k.scale = 1; k.bone = 0;
  // cards: a black window each, cut from the same cell
  const cards = ui.$$('.card .win').map((e) => cardWindow(k, rectOf(e)));

  const body = k.bone = B.add('body'); k.scale = S;
  // the skin: two layers of beads with their tails between them
  const ring = (d, n = 220) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * TAU, r = 150 * outlineR(a) + d; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const tail = B.add('tail'); 
  const mem = k.bone = B.add('membrane');
  k.tube(ring(-1), { l: () => 6.2, tint: C.rose, a: .95, gap: 2.9, tone: .5, line: 0, cross: 5, round: .9 });
  k.outline(ring(5.4).slice(0, -1), { w: 2, heavy: 1.3 }); k.outline(ring(-7.4).slice(0, -1), { w: 1.2 });
  for (const [d, r, gap] of [[2.3, 1.55, 5.4], [-4.5, 1.35, 5.2]]) { const n = Math.round(TAU * 150 * S / gap); ring(d, n).slice(0, -1).forEach(([x, y]) => { k.dot(x, y, r / S + .55 / S, INK); k.dot(x, y, r / S, WHITE); }); }

  // the groove it eats with, which gives it an expression
  const lip = spline([[-131, 37], [-119, 36], [-108, 31], [-100, 22]], { step: 2 }); k.stroke(lip, { w: 9, taper: [0, .5] }); k.stroke(lip, { w: 6, col: C.rose, taper: [0, .6] }); k.stroke(lip, { w: 2.2, taper: [0, .4] });
  // the road the grain walks: a dotted line
  const road = k.bone = B.add('road'); pathOf = ROUTE.map((id, i) => { const a = part[id].at, b = part[ROUTE[(i + 1) % ROUTE.length]].at, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], side = [.0, -.16, 0, .22, .1, -.12, .3][i];
    return spline([a, [m[0] - (b[1] - a[1]) * side, m[1] + (b[0] - a[0]) * side], b], { step: 4 }); });
  for (const p of pathOf) for (let i = 1; i < p.length; i += 2) k.dot(p[i][0], p[i][1], .95 / S, PAPER, .9);

  // the vacant place: a dotted socket
  const em = k.bone = B.add('empty'); k.stroke(ellipse(27, 25, { n: 60 }), { w: 1.6, col: WHITE, closed: true, mode: 1 }); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.stroke([[Math.cos(a) * 24, Math.sin(a) * 22], [Math.cos(a) * 30, Math.sin(a) * 28]], { w: 3.2, col: INK }); }
  const hint = k.bone = B.add('hint'); k.stroke([[-7, 0], [7, 0]], { w: 1.8, col: C.live }); k.stroke([[0, -7], [0, 7]], { w: 1.8, col: C.live });
  for (const id of ['lysosome', 'golgi', 'centriole']) { k.bone = B.add('new-' + id); k.scale = S * (id === 'golgi' ? .94 : 1); O[id](k); }
  k.scale = S;
  k.bone = tail; O.flagellum(k, { len: tl, curl }); 
  k.bone = B.add('canals'); O.canals(k); k.bone = B.add('vacuole'); O.vacuole(k);
  k.bone = B.add('chloro'); O.chloro(k, { turn: part.chloro.turn });
  k.bone = B.add('mitoB'); O.mito(k, { L: 92, W: 45, seed: 2, turn: part.mitoB.turn });
  k.bone = B.add('mitoA'); O.mito(k, { L: 100, W: 49, seed: 1, turn: part.mitoA.turn });
  k.bone = B.add('nucleus'); O.nucleus(k); k.bone = B.add('nucleolus'); O.nucleolus(k); k.bone = B.add('ribosomes'); O.ribosomes(k);
  k.scale = 1; motes.forEach((m, j) => { for (let i = 5; i > 0; i--) { k.bone = B.add(`trail${j}${i}`); k.dot(0, 0, 3.9 - i * .5, INK); k.dot(0, 0, 3 - i * .42, C.live); } }); motes.forEach((m, j) => { k.bone = B.add('mote' + j); O.mote(k, { r: Math.min(5.6, 2 + 3.6 * S) }); });

  // labels, their leader lines and the needle that swings to whatever was touched
  notes.build(k, B, ui, pic, seen.map((id) => { const p = part[id], [fx, py, al, end] = L[id], tail = id === 'flagellum', u = tall ? .52 : .5, q = tail ? rot([[u * tl, curl * u * u * tl]], tr, ...p.at)[0] : [p.at[0] + end[0], p.at[1] + end[1]], to = [cx + q[0] * S, cy + q[1] * S];
    return { id, name: PARTS[id].name, x: fx, y: py, al, to, dot: id !== 'empty', hit: tail ? to : [cx + p.at[0] * S, cy + p.at[1] * S], r: p.r * S * .85 }; }), chosen, select);

  // card art
  home.cards = CARDS.map(([id], i) => { const r = cards[i]; k.scale = Math.min(r.h / 68, 1.15); const b = k.bone = B.add('card-' + id); O[id](k); return [b, r.cx, r.cy, id]; });
  st.n = 9; say(chosen);
}

export function frame(t, dt, st, B, calm) {
  now = t; const N = B.names, E = energy += 86 * dt, shown = `${(Math.floor(E / 100) / 10).toFixed(1)}k`; if (shown !== shownE) { ui.$('#en').textContent = shownE = shown; for (const e of ui.$$('.card')) e.classList.toggle('dear', !can(e.dataset.c)); }
  kickV += (-kick * 60 - kickV * 7) * dt; kick += kickV * dt; const ox = kick * (home.tall ? .7 : 1), oy = kick * .7; st.body[0] = cx + ox; st.body[1] = cy + oy;
  const amp = HARM[9]; for (const id of ['body', 'membrane', 'road', 'empty']) { B.put(N[id], cx + ox, cy + oy); B.breathe(N[id], amp); }
  const caps = st.caps, cp = st.capP; let n = 0;
  const cap = (ax, ay, bx, by, r, p) => { const o = n++ * 4; caps[o] = ax; caps[o + 1] = ay; caps[o + 2] = bx; caps[o + 3] = by; cp[o] = cp[o + 1] = r; const age = p ? t - p.t : 9; cp[o + 2] = age * 74; cp[o + 3] = age < 1.4 ? p.power * Math.exp(-age * 2.2) * smooth(0, .12, age) : 0; };
  const drawn = (i) => smooth(.1 + i * .1, 1.1 + i * .1, calm ? 9 : t);
  // each part: a push when it is set off, then it settles
  let order = 0; const place = (id, bone, extra = 0, sx = 1, sy = sx, dx = 0, dy = 0) => { const p = part[id], a = t - p.t, sw = a < 2 ? p.power * Math.exp(-a * 4.2) * Math.sin(a * 15) : 0, b = N[bone];
    const x = cx + ox + (p.at[0] + dx) * S, y = cy + oy + (p.at[1] + dy) * S; B.put(b, x, y, p.turn + extra + sw * .05, sx * (1 + sw * .13), sy * (1 - sw * .06 + (sw > 0 ? sw * .12 : 0))); B.breathe(b, amp);
    const c = Math.cos(-p.turn), s = Math.sin(-p.turn), h = a < 2 ? Math.exp(-Math.max(0, a - .45) * 3.2) : 0; B.flood(b, smooth(0, .55, a) * p.r * 3.4 * S, (p.from[0] * c - p.from[1] * s) * S, (p.from[0] * s + p.from[1] * c) * S, h * Math.min(1, p.power)); B.reveal(b, drawn(order)); return [x, y]; };
  const seg = (id, half, r) => { const p = part[id], c = Math.cos(p.turn) * half * S, s = Math.sin(p.turn) * half * S, x = cx + ox + p.at[0] * S, y = cy + oy + p.at[1] * S; cap(x - c, y - s, x + c, y + s, r * S, p); };

  place('nucleus', 'nucleus'); seg('nucleus', 0, 48); order++; place('mitoA', 'mitoA', Math.sin(t * .8) * .02); seg('mitoA', 26, 25); order++; place('chloro', 'chloro', Math.sin(t * .6 + 2) * .02); seg('chloro', 28, 28); order++;
  place('mitoB', 'mitoB', Math.sin(t * .7 + 4) * .02); seg('mitoB', 24, 23); order++;
  const v = t - part.vacuole.t, sq = v < 1.6 ? Math.sin(Math.min(1, v / 1.6) * Math.PI) ** .7 * .42 : 0, fill = .06 * Math.sin(t * 1.3); place('vacuole', 'canals', t * .05, .96 + sq * .45); place('vacuole', 'vacuole', 0, 1 - sq + fill); seg('vacuole', 0, 33); order++;
  brow = Math.max(0, brow - dt * 1.1); const b = smooth(0, 1, brow); place('ribosomes', 'ribosomes', -.03 - b * .13, 1 + b * .03, 1, 0, -b * 7 + Math.sin(t * .9) * .8); B.wave(N.ribosomes, 0, 0, 0, 1);
  { const p = part.ribosomes, x = cx + ox + p.at[0] * S, y = cy + oy + (p.at[1] - b * 7) * S; cap(x - 30 * S, y + 7 * S, x, y - 3 * S, 7 * S, p); cap(x, y - 3 * S, x + 30 * S, y + 7 * S, 7 * S, p); }
  // the empty place
  const e = part.empty, ex = cx + ox + e.at[0] * S, ey = cy + oy + e.at[1] * S; B.put(N.empty, ex, ey, t * .12); cap(ex, ey, ex, ey, 27 * S, e); B.put(N.hint, ex, ey, 0, placed || ghost ? 0 : 1 + .12 * Math.sin(t * 3)); B.breathe(N.hint, amp);
  for (const [id] of CARDS) { const k = N['new-' + id]; B.put(k, ex, ey, Math.sin(t * .7) * .04, placed === id || ghost === id ? .94 : 0); B.breathe(k, amp); if (placed === id) { const a = calm ? 9 : t - grown; B.reveal(k, smooth(0, 1.3, a)); B.flood(k, 90 * S, 0, 0, Math.exp(-a * 1.4)); } else B.reveal(k, -1); }

  // the grains
  motes.forEach((m, j) => {
    m.u += calm ? 0 : dt / .95; const p = pathOf[m.i]; if (m.u >= 1.12) { m.u = 0; m.i = (m.i + 1) % ROUTE.length; }
    else if (m.u >= .86 && !m.hit) { m.hit = 1; const q = p[Math.floor((p.length - 1) * .72)], z = p[p.length - 1], id = ROUTE[(m.i + 1) % ROUTE.length], l = Math.hypot(q[0] - z[0], q[1] - z[1]) || 1; fire(id, [(q[0] - z[0]) / l * part[id].r * .8, (q[1] - z[1]) / l * part[id].r * .8]); }
    if (m.u < .5) m.hit = 0;
    const pos = (u) => { const f = smooth(0, 1, clamp(u)) * (pathOf[m.i].length - 1), i = Math.floor(f), a = pathOf[m.i][i], b = pathOf[m.i][Math.min(i + 1, pathOf[m.i].length - 1)]; return [cx + ox + lerp(a[0], b[0], f - i) * S, cy + oy + lerp(a[1], b[1], f - i) * S]; };
    const [x, y] = m.at = pos(m.u), s = smooth(-.02, .16, m.u) * smooth(1.06, .9, m.u); B.put(N['mote' + j], x, y, t * 2.2, .75 + .5 * s); B.breathe(N['mote' + j], amp);
    for (let i = 1; i < 6; i++) { const q = pos(m.u - i * .045); B.put(N[`trail${j}${i}`], q[0], q[1], 0, m.u - i * .045 > 0 ? s : 0); B.breathe(N[`trail${j}${i}`], amp); } });

  // the nucleus keeps an eye on things
  const nx = cx + ox + part.nucleus.at[0] * S, ny = cy + oy + part.nucleus.at[1] * S, g = t - ptrT < 2.5 && ptr ? ptr : motes[0].at, dx = g[0] - nx, dy = g[1] - ny, dl = Math.hypot(dx, dy) || 1, reach = Math.min(12, dl * .2);
  const f = 1 - Math.exp(-dt * 7); look[0] += (dx / dl * reach - look[0]) * f; look[1] += (dy / dl * reach - look[1]) * f;
  blink -= dt; if (blink < -.24) blink = 2.6 + (Math.sin(t * 7.7) + 1) * 1.8; const lid = blink < 0 ? Math.abs(Math.cos(Math.min(1, -blink / .24) * Math.PI)) : 1;
  place('nucleus', 'nucleolus', 0, 1, Math.max(.12, lid), look[0], look[1]); 

  // the tail
  const p = part.flagellum, a = t - p.t, go = a < 2 ? Math.exp(-a * 1.8) : 0; p.phase = (p.phase || 0) + dt * (4.2 + go * 11); B.put(N.tail, cx + ox + p.at[0] * S, cy + oy + p.at[1] * S, p.turn + Math.sin(t * .8) * .05); B.breathe(N.tail, amp); B.wave(N.tail, (13 + go * 13) * S, .056 / S, p.phase, 150 * S); B.flood(N.tail, smooth(0, .8, a) * 260 * S, 0, 0, a < 2 ? Math.exp(-Math.max(0, a - .6) * 3) : 0);
  B.breathe(N.leaders, amp); notes.frame(B, chosen, t, dt, calm);
  for (const [k, x, y, id] of home.cards) { const on = ghost === id || placed === id; B.put(k, x, y, Math.sin(t * .9 + x) * .05, on ? .9 : 1); B.reveal(k, can(id) ? 1 : .5); }
  st.n = n;
}
