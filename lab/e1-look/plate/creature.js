// Screen two: the creature, drawn with complete scientific seriousness.
import { TAU, lerp, clamp, smooth, rot, spline, rnd } from './ink.js';
import { INK } from './gl.js';
import * as A from './beast.js';
import { C } from './organs.js';
import { Notes, cardWindow } from './notes.js';

const PARTS = { // where the leader line ends, reach, the line
  lure: { name: 'Lure', at: [-156, -62], r: 26, line: 'A smaller fish with a nicer face.' },
  eyes: { name: 'Eyes', at: [-43, -59], r: 32, line: 'One for you, one for what is behind you.' },
  jaws: { name: 'Jaws', at: [-152, 46], r: 34, line: 'The lower one is also the lamp.' },
  gills: { name: 'Gills', at: [62, -28], r: 28, line: 'Worn on the outside, like most mistakes.' },
  fins: { name: 'Fins', at: [62, 50], r: 30, line: 'Nearly hands. Nobody is in a hurry.' },
  tail: { name: 'Tail', at: [168, -72], r: 40, line: 'All of the speed, most of the steering.' },
};
const LABELS = { lure: [-174, -34, 'l'], eyes: [-32, -122, 'c'], gills: [116, 6, 'l'], tail: [205, 10, 'r'], jaws: [-174, 108, 'l'], fins: [98, 66, 'l'] }; // in the creature's own space
const MUT = [['teeth', 'Second row of teeth', 'Rivals think twice.', 'cardTeeth'], ['skin', 'Thicker skin', 'Warmth stays in, opinions stay out.', 'cardSkin'], ['eyes', 'Better night eyes', 'Hunts while others sleep.', 'cardEye']];
const NEED = [['climate', 'Climate'], ['food', 'Food'], ['rivals', 'Rivals']];

export const html = `<header class="over"><div><h1>Lantern-jawed drifter</h1><small>Species 14 · Hunter</small></div><div class="pop"><small>Population</small><span class="big">48.2k</span></div></header>
<div class="pic"></div>
<div class="home"><h2>Warm shallows</h2>${NEED.map(([id, n]) => `<div class="need" data-n="${id}"><div class="ico"></div><div><b>${n}</b><span></span></div></div>`).join('')}</div>
<div class="cards mut" role="radiogroup" aria-label="Choose a mutation">${MUT.map(([id, n, l]) => `<button class="card" role="radio" aria-checked="false" data-c="${id}"><div class="win"></div><b>${n}</b><span>${l}</span><div class="price">Choose</div></button>`).join('')}</div>`;

let ui, chosen = 'jaws', picked = null, S, ox, oy, now = 0, ptr = null, ptrT = -9, hit = {}, look = [0, 0], look2 = [0, 0], blink = 2, bones = {}, pickT = 0, cards, icons, bite = 3, phase = 0, swing = 0, swingV = 0, pic, home, glow = 0;
const notes = new Notes();
export function open(u) { ui = u; picked = null; notes.lead = null; hit = {}; blink = 9; needs(); ui.$('.cards').onclick = (e) => { const c = e.target.closest('.card'); if (c) pick(c.dataset.c); }; }
function needs() { for (const e of ui.$$('.need')) { const ok = e.dataset.n !== 'rivals' || picked === 'teeth'; e.classList.toggle('no', !ok); e.querySelector('span').textContent = ok ? 'Met' : 'Not met'; } }
function pick(id) { picked = picked === id ? null : id; pickT = now; for (const c of ui.$$('.card')) { const on = c.dataset.c === picked; c.setAttribute('aria-checked', on); c.querySelector('.price').textContent = on ? 'Chosen' : 'Choose'; } needs(); if (picked === 'teeth') bite = 0; if (picked === 'eyes') blink = 0; const p = { teeth: 'jaws', eyes: 'eyes' }[picked]; if (p) select(p); else hit.skin = now; ui.wake(); }
function say(id) { ui.$('.say').innerHTML = `<b>${PARTS[id].name}.</b> ${PARTS[id].line}`; for (const t of ui.$$('.tag')) t.classList.toggle('on', t.dataset.p === id); }
function select(id) { chosen = id; hit[id] = now; if (id === 'jaws') bite = 0; if (id === 'eyes') blink = 0; if (id === 'lure') swingV += 5; say(id); ui.wake(); }
export function nudge() { blink = 0; swingV += 3; }
export function point(x, y) { ptr = [x, y]; ptrT = now; }

export function build(k, B, st, { w, rectOf }) {
  pic = rectOf(ui.$('.pic')); const head = rectOf(ui.$('header')), tall = pic.h > 330;
  if (!ui.$('.say')) { const s = document.createElement('p'); s.className = 'say'; ui.$('.pic').append(s); }
  S = Math.min((pic.w - 8) / 384, (pic.h - (tall ? 100 : 60)) / 274); ox = pic.x + pic.w / 2 - 15 * S; oy = tall ? pic.y + pic.h * .49 : pic.y + pic.h - 27 - 114 * S;
  st.scene = 2; st.rect = [0, 0, pic.x + pic.w, pic.y + pic.h]; st.washA = [1, .80, .62, 1]; st.washB = [.94, .47, .38, 1]; st.body.fill(0); st.harm.fill(0); st.harm[9] = 1.4;
  k.scale = S; bones = {}; const b = (n, f, ...a) => { k.bone = bones[n] = B.add(n); f?.(k, ...a); };
  // back to front
  home = { tall, k: tall ? 1.08 : .56, y: pic.y + pic.h }; k.scale = home.k; b('reefL', A.reef, -1); b('weed1', A.weed, 92); b('weed2', A.weed, 70); b('weed3', A.weed, 84); b('weed4', A.weed, 58); b('reefR', A.reef, 1); b('shrimp', A.icon.food); k.scale = 1; k.bone = 0; k.flat([[0, pic.y + pic.h], [w, pic.y + pic.h], [w, pic.y + pic.h + 40], [0, pic.y + pic.h + 40]], { col: [238, 242, 243] }); k.scale = S; const first = B.n;
  b('stalk', A.stalk); b('lure', A.dummy); b('eye2', A.eyeball, 15, { tint: C.live }); b('pupil2', A.pupil, 6.6); b('lid2', A.lid, 15);
  b('hand2', A.hand, { L: 44 }); b('leg3', A.leg); b('tail', A.tailFan); b('dorsal', A.dorsal); b('leg1', A.leg); b('leg2', A.leg);
  b('trunk', A.trunk); b('hide', A.hide); b('upper', A.upperTeeth); b('lantern', A.lantern); b('jaw', A.jaw); b('row2', A.secondRow);
  b('plume1', A.plume, 66); b('plume2', A.plume, 62); b('plume3', A.plume, 50); b('cheek', A.cheek); b('hand', A.hand);
  b('eye', A.eyeball, 25); b('pupil', A.pupil, 11.5); b('lid', A.lid, 25); b('shut', A.shut, 25);
  st.bendN = B.n; st.bendFrom = first; st.bendX = [ox - 30 * S, ox + 150 * S];
  notes.build(k, B, ui, pic, Object.keys(PARTS).map((id) => { const p = PARTS[id], [lx, ly0, al] = LABELS[id], ly = id === 'jaws' && !tall ? 92 : ly0, x = clamp((ox + lx * S - pic.x) / pic.w, .025, .975), y = oy + ly * S - pic.y, to = [ox + p.at[0] * S, oy + p.at[1] * S]; return { id, name: p.name, x, y, al, to, hit: to, r: p.r * S }; }), chosen, select);
  cards = ui.$$('.card .win').map((e, i) => { const r = cardWindow(k, rectOf(e)); k.scale = Math.min(r.h / [80, 74, 62][i], r.w / 100); k.bone = B.add(); A[MUT[i][3]](k); return [k.bone, r.cx, r.cy, MUT[i][0]]; });
  icons = ui.$$('.need .ico').map((e, i) => { const r = rectOf(e); k.scale = 1; k.bone = B.add(); A.icon[NEED[i][0]](k); return [k.bone, r.cx, r.cy]; });
  say(chosen); }

export function frame(t, dt, st, B, calm) {
  now = t; const N = bones, since = (id) => hit[id] === undefined ? 9 : t - hit[id], jolt = (id, f = 13, d = 4) => { const a = since(id); return a < 2 ? Math.exp(-a * d) * Math.sin(a * f) : 0; };
  const drift = Math.sin(t * .7) * 3.2, tilt = Math.sin(t * .5) * .02, tailGo = since('tail') < 1.6 ? Math.exp(-since('tail') * 1.6) : 0; phase += dt * (2.6 + tailGo * 9);
  const c = Math.cos(tilt), s = Math.sin(tilt), X = ox + Math.sin(t * .45) * 3 - tailGo * 5, Y = oy + drift;
  st.bend = [(11 + tailGo * 9) * S, .0145 / S, phase, 0];
  const W = (x, y) => [X + (x * c - y * s) * S, Y + (x * s + y * c) * S];
  const put = (n, x, y, a = 0, sx = 1, sy = sx) => { const [px, py] = W(x, y); B.put(N[n], px, py, a + tilt, sx, sy); B.breathe(N[n], .8); B.reveal(N[n], calm ? 1 : smooth(.05, 1.1, t - (n.length % 5) * .09)); return [px, py]; };
  const heat = (n, id, r = 80) => { const a = since(id); B.flood(N[n], smooth(0, .5, a) * r * S, 0, 0, a < 2 ? Math.exp(-Math.max(0, a - .35) * 3) : 0); };

  put('trunk', 0, 0); put('upper', 0, 0); put('cheek', 0, 0, 0, 1 + .014 * Math.sin(t * 1.9)); put('hide', 0, 0); B.reveal(N.hide, picked === 'skin' ? smooth(0, .9, calm ? 9 : t - pickT) : 0);
  // jaws: a slow chew, and now and then a snap
  bite -= dt; if (bite < -.9) bite = 4.5 + 2 * Math.sin(t); const g = bite < 0 ? -bite / .9 : 0, open = calm ? .02 : .05 + .04 * Math.sin(t * 1.25) + (g ? (g < .55 ? smooth(0, .5, g) * .24 : (1 - smooth(.55, .66, g)) * .24) : 0);
  const J = [-40, 30]; put('jaw', ...J, -open); put('row2', ...J, -open); B.reveal(N.row2, picked === 'teeth' ? smooth(0, .8, calm ? 9 : t - pickT) : 0);
  const puff = 1 + .035 * Math.sin(t * 1.25 + 1) + jolt('jaws') * .05; put('lantern', ...J, -open * .8, puff, puff + (open - .05) * .5);
  glow = .30 + .24 * Math.sin(t * 1.25 + 1) + (g > .5 ? .5 * (1 - g) : 0); B.flood(N.lantern, 300, 0, 0, clamp(glow, 0, .9));
  // the long arm of the lure
  swingV += (-swing * 14 - swingV * 1.6) * dt; swing += swingV * dt; const sway = .05 * Math.sin(t * .9) + swing * .05, root = [-76, -54]; put('stalk', ...root, sway); const e = rot([A.STALK[A.STALK.length - 1]], sway, ...root)[0], lure = put('lure', ...e, .16 * Math.sin(t * 1.4 + .7) + swing * .5); heat('lure', 'lure');
  // eyes: one watches you, the other keeps to the lure
  const eye = put('eye', -62, -36), g1 = t - ptrT < 3 && ptr ? ptr : [lure[0] + 90 * S * Math.max(0, Math.sin(t * .37)) ** 6 * 5, lure[1] + 40 * S], f = 1 - Math.exp(-dt * 6); put('eye2', -103, -50);
  const aim = (from, to, r, l) => { const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy) || 1; l[0] += (dx / d * r - l[0]) * f; l[1] += (dy / d * r - l[1]) * f; }; aim(eye, g1, 8, look); aim(W(-103, -50), lure, 4.5, look2);
  const night = picked === 'eyes' ? smooth(0, .7, calm ? 9 : t - pickT) : 0; put('pupil', -62 + look[0], -36 + look[1], 0, 1 + night * .42); put('pupil2', -103 + look2[0], -50 + look2[1], 0, 1 + night * .4); heat('eye', 'eyes', 60); if (night) B.flood(N.eye, night * 70 * S, 0, 0, .95);
  blink -= dt; if (blink < -.16) blink = 2.4 + 1.8 * (Math.sin(t * 5.3) + 1); const droop = (picked === 'eyes' ? .55 : .92) + .05 * Math.sin(t * .6); put('lid', -62, -36 - 28, -.10, 1, droop); put('lid2', -103, -50 - 18, .16, 1, .7); put('shut', -62, -36, 0, blink < 0 ? 1 : 0);
  // gills, fins, legs, tail
  [[-2, -36, -.62], [8, -18, -.24], [8, 4, .16]].forEach(([x, y, a], i) => { const n = 'plume' + (i + 1); put(n, x, y, a + .07 * Math.sin(t * 1.5 + i) + jolt('gills') * .2); B.wave(N[n], 5 * S, .07 / S, t * 3.1 + i, 64 * S); heat(n, 'gills', 110); });
  put('dorsal', 0, -66, .012 * Math.sin(t * 1.3)); B.wave(N.dorsal, 3 * S, .06 / S, t * 2.4, 90 * S); heat('dorsal', 'fins', 160);
  const flap = Math.sin(t * 1.7); put('hand', 20, 24, .62 + .16 * flap + jolt('fins', 11, 2.6) * .5, 1, .92 + .14 * flap); heat('hand', 'fins', 110); put('hand2', -6, 48, .95 + .15 * Math.sin(t * 1.7 + 1));
  [[44, 16, .9], [66, -8, .75], [56, 2, 1.0]].forEach(([x, y, a], i) => put('leg' + (i + 1), x, y, a + .16 * Math.sin(t * 1.9 + i * 1.3), i === 2 ? .9 : 1));
  put('tail', 116, -68, -.46 + .09 * Math.sin(phase - 1.6 * 1.4) ); B.wave(N.tail, 7 * S, .035 / S, phase * 1.0, 90 * S); heat('tail', 'tail', 150);

  // the shallows
  const K = home.k, R = home.y + 3; B.put(N.reefL, 8 * K, R); B.put(N.reefR, pic.w - 14 * K, R); [['weed1', 128, .03], ['weed2', 140, .16], ['weed3', pic.w / K - 104, -.04], ['weed4', pic.w / K - 116, -.16]].forEach(([n, x, a], i) => { B.put(N[n], x * K, R + 4, -Math.PI / 2 + a + .04 * Math.sin(t * .8 + i)); B.wave(N[n], 8 * K, .05 / K, t * 1.5 + i, 80 * K); });
  const sx = W(150 + 14 * Math.sin(t * .31), 0)[0], sy = oy + (home.tall ? 104 : 76) * S + 7 * Math.sin(t * .9), dart = Math.max(0, Math.sin(t * .62)) ** 12; B.put(N.shrimp, sx + dart * 10, sy, .1 * Math.sin(t * 2) - dart * .3, home.tall ? 1.45 / K * 1.08 : 1.7);

  // what the water feels
  const cp = st.capP, caps = st.caps; let n = 0; const bend = (x, y) => { const q = clamp((x - st.bendX[0]) / (st.bendX[1] - st.bendX[0]), 0, 1.3); return [x, y + st.bend[0] * (q * q + .05) * Math.sin(x * st.bend[1] - st.bend[2])]; };
  const cap = (x0, y0, x1, y1, r0, r1 = r0, id = null, lit = 0) => { const a = bend(...W(x0, y0)), b2 = bend(...W(x1, y1)), o = n++ * 4; caps.set([...a, ...b2], o); const age = id ? since(id) : 9; cp[o] = r0 * S; cp[o + 1] = r1 * S; cp[o + 2] = lit ? 12 + (t * 14) % 44 : age * 80; cp[o + 3] = lit || (age < 1.4 ? Math.exp(-age * 2) * smooth(0, .1, age) : 0); };
  cap(-86, -24, -20, -10, 34, 50, 'eyes'); cap(-20, -10, 54, -34, 50, 32, 'gills'); cap(54, -34, 118, -68, 30, 12); cap(116, -68, 134, -146, 9, 11, 'tail'); cap(116, -68, 192, -44, 9, 11, 'tail'); cap(116, -68, 150, -88, 12, 26); cap(-158, 22, -60, 48, 20, 28, 'jaws'); cap(-104, 74, -80, 78, 30, 30, null, .34 * Math.max(0, 1 - (t * 14 % 44) / 44)); cap(-14, -84, 60, -100, 14, 16, 'fins'); cap(20, 24, 74, 42, 9, 9, 'fins'); cap(20, 24, 28, 74, 9, 9); cap(20, 24, 48, 58, 10, 12);
  cap(...e, e[0], e[1] + 18, 4, 15, 'lure'); const top = rot([[-30, -53]], sway, ...root)[0]; cap(...root, ...top, 5, 4); cap(...top, ...e, 4, 4); cap(44, 16, 78, 34, 6, 8); st.n = n;
  B.breathe(B.names.leaders, .8); notes.frame(B, chosen, t, dt, calm);
  for (const [b, x, y, id] of cards) { B.put(b, x, y, Math.sin(t * .8 + x) * .03, picked === id ? 1.06 : 1); } for (const [b, x, y] of icons) B.put(b, x, y, Math.sin(t * .9 + x) * .06);
}
