// #cell: one cell at work. Light travels along the strands and sets the parts off, one after the other.
import { Scene, BONE, SEA, LEAF, EMBER, RED, COOL, LAMP, MAT, TAU, ellipse, close, curve, resample, pointAt, chain, spineAt, clamp, ease, lerp } from './gl.js';
import * as organ from './organs.js';
import { h, fmt, pod, lamps, combBar } from './ui.js';

const PARTS = {
  nucleus: { name: 'Nucleus', text: 'Keeps the plans. Has never once read them aloud.', x: -20, y: -27, r: 47 },
  mitoA: { name: 'Mitochondrion', text: 'Gets more out of every meal. Never lets you forget it.', x: 79, y: -78, rot: .80, r: 34, ring: [1.55, .86] },
  mitoB: { name: 'Mitochondrion', text: 'Gets more out of every meal. Never lets you forget it.', x: -106, y: 30, rot: 1.32, r: 34, ring: [1.55, .86] },
  chloro: { name: 'Chloroplast', text: 'Eats light. Down here that takes patience.', x: -71, y: -105, rot: -.60, r: 40, ring: [1.5, .88] },
  ribo: { name: 'Ribosomes', text: 'Build whatever the note says. No questions.', x: -20, y: 108, rot: -.06, r: 38, ring: [1.6, .78] },
  vacuole: { name: 'Vacuole', text: 'Keeps things for later. Later has not been set.', x: 55, y: 57, r: 43 },
  flagellum: { name: 'Flagellum', text: 'Moves the cell along. Direction is a matter of opinion.', x: 74, y: 124, r: 22 },
  slot: { name: 'Empty place', text: 'Room for one more. The light stops here.', x: 116, y: -2, r: 25 },
};
const SHOP = [
  { id: 'lysosome', name: 'Lysosome', price: 4100, text: 'Eats the leftovers. Somebody has to.' },
  { id: 'golgi', name: 'Golgi body', price: 9800, text: 'Packs things. Ships things. Asks for nothing.' },
  { id: 'centriole', name: 'Centriole', price: 31000, text: 'Pulls the cell apart when it is time. Relax.' },
];
// who sets off whom, along which path, carrying what
const WAYS = [
  ['chloro', 'mitoA', 'sugar', [[-40, -118], [-4, -112], [34, -104], [56, -98]]],
  ['mitoA', 'nucleus', 'atp', [[62, -66], [46, -58], [34, -50], [22, -44]]],
  ['nucleus', 'ribo', 'note', [[-26, 20], [-34, 44], [-34, 66], [-28, 92]]],
  ['ribo', 'slot', 'chain', [[26, 100], [12, 74], [8, 34], [46, 2], [90, -2]]],
  ['vacuole', 'mitoB', 'food', [[14, 62], [-10, 56], [-46, 46], [-84, 34]]],
  ['mitoB', 'flagellum', 'atp', [[-90, 70], [-74, 122], [-14, 143], [36, 132], [70, 122]]],
  ['mitoB', 'chloro', 'atp', [[-112, -14], [-112, -40], [-104, -64], [-92, -84]]],
];
const R = 160;
const rim = (a) => { const d = (x, w) => { const e = Math.atan2(Math.sin(a - x), Math.cos(a - x)) / w; return Math.exp(-e * e); }; return R * (1 + .018 * Math.cos(2 * a + .8) + .008 * Math.cos(3 * a)) - 26 * d(1.02, .13) + 5 * d(1.02 - .32, .16) + 5 * d(1.02 + .32, .16); };

export function mount(ctx, root) {
  const { engine } = ctx, state = { energy: 12400, sel: 'mitoA', fitted: null };
  root.innerHTML = `<header class="two"><div><span class="k">Energy</span><b class="big num" id="energy">12.4k</b><span class="rate num">+86/s</span></div>
    <div class="grow"><p class="row"><span>Growth <b class="num">64%</b></span><span class="dim">Ready to divide</span></p><i id="growth" role="img" aria-label="Growth 64%"></i></div></header>
    <main id="stage" aria-label="The cell"></main><p id="cap" aria-live="polite"></p>
    <section class="pods">${SHOP.map((p) => `<button class="pod" data-buy="${p.id}"><i class="pic"></i><b>${p.name}</b><small>${p.text}</small><span class="price num"></span></button>`).join('')}</section>`;
  const $ = (q) => root.querySelector(q), stage = $('#stage'), cap = $('#cap');
  for (const [id, p] of Object.entries(PARTS)) { const b = h(`<button class="hit" data-part="${id}" aria-label="${p.name}"></button>`); stage.append(b); p.el = b; }

  let s, P, geo, runners, S, cx, cy, timers, kick = 0, look = { x: 0, y: 0, tx: 0, ty: 0, until: 0 }, blink = 4, fit = null;
  const speak = () => { const p = PARTS[state.sel] || SHOP.find((x) => x.id === state.sel), more = p.price && p.price > state.energy && state.fitted !== p.id ? ` <span class="num need">${fmt(p.price - state.energy)} to go.</span>` : ''; const full = state.sel === 'slot' && state.fitted ? SHOP.find((x) => x.id === state.fitted) : p; cap.innerHTML = `<b>${full.name}</b>${full.text}${more}`; };
  const shop = () => { for (const p of SHOP) { const b = $(`[data-buy=${p.id}]`), can = state.energy >= p.price, own = state.fitted === p.id; b.classList.toggle('can', can && !own); b.classList.toggle('own', own); b.querySelector('.price').textContent = own ? 'Fitted' : fmt(p.price); b.setAttribute('aria-label', `${p.name}, ${own ? 'fitted' : fmt(p.price) + ' energy' + (can ? '' : ', too expensive')}. ${p.text}`); } };

  function build() {
    const box = ctx.rect(stage); s = new Scene(); s.ui = 7; P = {}; geo = {}; const small = box.h < 340;
    S = Math.min((box.w - 14) / (2 * 170), (box.h - (small ? 2 : 66)) / (2 * 166)); cx = box.x + box.w * (small ? .44 : .492); cy = box.y + (small ? -4 : 8) + 166 * S;
    engine.blob = [cx, cy, R * S, 1]; engine.vent = [cx, box.y + box.h + 210, 150 + box.h * .20, 1]; engine.deep = [.017, .016, .020];
    const at = (o = {}) => s.part({ x: cx, y: cy, scale: S, blob: 1, ...o });

    // a long way off, somebody else is having a night out
    s.layer(0); geo.farSpine = s.spine(); P.far = s.part({ def: 1, spine: geo.farSpine, sx: 200, base: .5, dur: 5 }); for (let i = 0; i < 34; i++) s.bead(i * 6, Math.sin(i * 2.1) * 2.5, i % 5 ? .8 : 1.5, i % 5 ? COOL : EMBER, { ph: i / 34, w: .45, lum: .1 }); s.line([[0, 0], [100, 0], [200, 0]], .4, COOL, { w: .35 });

    // flagellum, behind the cell
    s.layer(1); const len = small ? 290 : 430; geo.len = len; geo.turn = small ? (u) => .55 - 2.5 * ease(u * 1.5) + 1.3 * ease(u * 1.8 - .8) : (u) => .35 + 2.85 * ease(u * 2.7) + 1.5 * ease(u * 1.7 - .7); geo.tail = s.spine(); P.flagellum = s.part({ def: 1, spine: geo.tail, sx: len, scale: S, base: .5, dur: .9 });
    const along = Array.from({ length: 40 }, (_, i) => [len * i / 39, 0]), rad = (u) => 7.5 * (1 - u) ** .7 + 1.6; s.tube(along, rad, MAT.body, { capB: true });
    for (let x = 12; x < len - 8; x += 6.2) { const u = x / len, r = rad(u) * .78; s.line([[x - 1, -r], [x + 1.200, 0], [x - 1, r]], .7, EMBER, { ph: [u, u], w: .95 }); if ((x / 6.2 | 0) % 3 === 0) s.bead(x + 1.2, 0, 1.5 - u * .5, BONE, { ph: u, w: .8, lum: 1.1 }); }
    s.bead(len, 0, 2.6, BONE, { ph: 1, w: 1.2, lum: 1.6 });

    // the body: one soft bag with a dent in it, like a sea sparkle
    s.layer(2); P.body = at({ base: .5, dur: 1.6 }); const out = ellipse(1, 1, 150).map((_, i) => { const a = i / 150 * TAU; return [Math.cos(a) * rim(a), Math.sin(a) * rim(a)]; }); s.fan(out, MAT.cell, { rings: [0, .35, .65, .85, 1] });
    const inset = (d) => out.map(([x, y]) => { const l = Math.hypot(x, y); return [x * (1 - d / l), y * (1 - d / l)]; });
    s.line(close(inset(1)), .7, SEA, { w: 1 }); s.line(close(inset(6)), .55, SEA, { w: .8 }); resample(close(inset(2.800)), 9.5).forEach(([x, y], i, all) => { const u = i / all.length; if (i % 4) s.bead(x, y, .75, BONE, { ph: u, w: .55, lum: 0 }); else s.bead(x, y, 2, SEA, { ph: u, w: 1.25, lum: 1.3 }); });
    s.line(curve([[72, 118], [58, 124], [40, 132], [16, 146]], 8), .7, RED, { w: .8, taper: .9 }); s.line(curve([[72, 118], [86, 104], [98, 88], [122, 66]], 8), .7, RED, { w: .8, taper: .9 });
    // the strands that hold everything in place
    P.web = at({ base: .5, dur: 1.2 }); const n0 = PARTS.nucleus; for (let i = 0; i < 19; i++) { const a = i / 19 * TAU + (s.rnd() - .5) * .2, c = Math.cos(a), d = Math.sin(a), end = rim(a) - 7, e1 = [Math.cos(a + .10) * end, Math.sin(a + .10) * end], e2 = [Math.cos(a - .09) * end, Math.sin(a - .09) * end], st = [n0.x + c * 48, n0.y + d * 48], m = [lerp(st[0], c * end, .55) + (s.rnd() - .5) * 16, lerp(st[1], d * end, .55) + (s.rnd() - .5) * 16];
      for (const e of [e1, e2]) { const q = curve([st, m, [lerp(m[0], e[0], .6), lerp(m[1], e[1], .6)], e], 7); s.line(q, .5, SEA, { w: .42, taper: .3 }); } s.bead(m[0], m[1], 1.2, SEA, { ph: .4, w: .8, lum: .8 }); }
    for (const [x, y, k] of [[-60, -40, 4], [40, -110, 4], [110, -40, 4], [-60, 90, 4], [20, 30, 4], [110, 60, 4], [-120, 90, 3], [-20, -130, 4], [40, 130, 4]]) s.bead(x, y, .1, BONE, { ph: .3, w: .42, lum: k * 1.3 });
    for (let i = 0; i < 70; i++) { const a = s.rnd() * TAU, r = Math.sqrt(s.rnd()) * 146; s.bead(Math.cos(a) * r, Math.sin(a) * r, .5 + s.rnd() * .5, s.rnd() < .3 ? EMBER : BONE, { ph: r / 150, w: .42, lum: 0 }); }

    // the ways between the parts
    s.layer(3); geo.ways = WAYS.map(([from, to, load, pts]) => { const c = curve(pts, 12), L = resample(c, 4).length * 4; const p = at({ base: .5, dur: L / 105 }); s.line(c, .55, SEA, { w: .55 }); s.beads(c, 7.5, 1.15, SEA, { w: 1, lum: .6 }); return { from, to, load, c, p, dur: L / 105 }; });

    s.layer(4); const place = (id, o = {}) => { const q = PARTS[id]; return P[id] = at({ x: cx + q.x * S, y: cy + q.y * S, rot: q.rot || 0, base: .5, dur: .55, ...o }); };
    place('mitoA'); organ.mitochondrion(s); place('mitoB'); organ.mitochondrion(s); place('chloro', { dur: .8 }); organ.chloroplast(s); place('ribo', { dur: .9 }); organ.ribosomes(s);
    place('nucleus', { dur: .5 }); P.iris = at({ base: .5, dur: .5 });
    s.layer(5); place('vacuole', { dur: .5 }); P.vacIn = at({ x: P.vacuole.x, y: P.vacuole.y, base: .55, dur: .5 }); organ.vacuole(s, { shell: P.vacuole, inside: P.vacIn });
    s.layer(4); P.pupil = at({ base: .55, dur: .3 }); organ.nucleus(s, { shell: P.nucleus, iris: P.iris, pupil: P.pupil });
    // the socket: unlit lamps in a ring
    place('slot', { base: .5, dur: .5 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; s.bead(Math.cos(a) * 24, Math.sin(a) * 24, 2.4, LAMP + SEA, { ph: 2, w: 1, lum: .8 }); s.line(ellipse(24, 24, 4, 0, 0, a + .12, a + TAU / 14 - .12), .5, SEA, { ph: [i / 14, i / 14], w: .4 }); }
    s.bead(0, 0, .1, SEA, { w: .8, lum: 1.6 });

    // things that travel: sugar is a ring of six, ATP a head with three beads, a note is a wavy strip
    s.layer(6); runners = []; const run = (load, n, draw) => { for (let i = 0; i < n; i++) { const p = at({ base: 1.3, show: 0 }); draw(); runners.push({ load, p, on: false }); } };
    run('sugar', 3, () => { for (let i = 0; i < 6; i++) s.bead(Math.cos(i / 6 * TAU) * 6, Math.sin(i / 6 * TAU) * 6, 2.1, LEAF, { w: 1.2, lum: 1 }); s.line(close(ellipse(6, 6, 6)), .7, LEAF, { w: 1.3 }); });
    run('atp', 6, () => { s.bead(3, 0, 4, EMBER, { w: 1.4, lum: 2 }); [-5, -10.5, -16].forEach((x, i) => s.bead(x, 0, 2.3 - i * .3, i === 2 ? RED : EMBER, { w: 1.3, lum: 1 })); s.line([[3, 0], [-16, 0]], .7, EMBER, { w: 1.2 }); });
    run('note', 3, () => { const w = Array.from({ length: 24 }, (_, i) => [10 - i * 1.4, Math.sin(i * .75) * 3.4]); s.line(w, .8, BONE, { w: 1.4 }); s.beads(w, 5.500, 1.5, BONE, { w: 1.3, lum: 1.2 }); });
    run('chain', 3, () => { const w = [[6, 0], [2, -4], [-3, -2], [-1, 3], [-6, 4], [-9, -1], [-14, 1]]; s.line(curve(w, 5), .8, SEA, { w: 1.3 }); w.forEach(([x, y], i) => s.bead(x, y, i ? 1.9 : 2.8, SEA, { w: 1.3, lum: 1.2 })); });
    run('food', 3, () => { [[0, 0, 4], [-7, 3, 2.4], [-6, -4, 1.9], [-13, 0, 1.4]].forEach(([x, y, r]) => s.bead(x, y, r, COOL, { w: 1.4, lum: 1.3 })); });

    // selection: a ring of small lights that walks round the part, and a tentacle down to its name
    P.ring = at({ base: 1, dur: .6 }); for (let i = 0; i < 12; i++) s.line(ellipse(1, 1, 8, 0, 0, i / 12 * TAU + .09, (i + 1) / 12 * TAU - .09), .022, BONE, { ph: [i / 12, i / 12], w: 1.7 });
    geo.ringBeads = Array.from({ length: 6 }, () => { const p = s.part({ base: 1 }); s.bead(0, 0, 1.5, BONE, { w: 1, lum: .5 }); return p; });

    s.layer(7); const pics = [...root.querySelectorAll('.pod')].map((el, i) => { const r = ctx.rect(el), q = ctx.rect(el.querySelector('.pic')), id = SHOP[i].id, x = q.x + q.w / 2, y = q.y + q.h / 2; P['pod' + id] = pod(s, r); return { id, x, y, w: q.w }; });
    s.layer(8); for (const { id, x, y, w } of pics) { P['lamps' + id] = lamps(s, x, y, w * .60, clamp(state.energy / SHOP.find((q) => q.id === id).price), 12); }
    s.layer(9); for (const { id, x, y, w } of pics) { P[id] = s.part({ x, y, scale: w / 68, base: .6, dur: .6 }); organ[id](s); geo[id] = { x, y, scale: w / 68 }; }
    combBar(s, ctx.rect($('#growth')), .64); ctx.chrome(s);
    P.finger = ctx.finger(s);
    timers = { chloro: .4, vacuole: 1.5 }; springs = Object.fromEntries(Object.keys(PARTS).map((k) => [k, { a: 0, v: 0 }])); if (state.fitted) springs[state.fitted] = { a: 0, v: 0 };
    for (const [id, q] of Object.entries(PARTS)) { const w = Math.max(48, q.r * 2 * S * (q.ring ? 1.15 : 1)), e = q.el.style; e.width = e.height = `${w}px`; e.left = `${cx - box.x + q.x * S - w / 2}px`; e.top = `${Math.min(box.h - w, cy - box.y + q.y * S - w / 2 + (id === 'flagellum' ? 12 * S : 0))}px`; }
    engine.load(s); speak(); shop();
  }
  let springs = {}; const pending = [];

  /** Sets a part off: it lights up, swells, and hands something on. */
  function fire(id, t) {
    const p = P[id]; if (!p) return; p.fire2 = p.fire; p.fire = t; if (springs[id]) springs[id].v += 3.2; if (id === 'nucleus') { P.iris.fire = P.pupil.fire = t; } if (id === 'vacuole') P.vacIn.fire = t; if (id === 'flagellum') kick = 1; if (id === 'slot' && state.fitted) { P[state.fitted].fire = t; springs[state.fitted].v += 3; }
    if (t > look.until) { const q = PARTS[id]; if (q && id !== 'nucleus') { look.tx = q.x + 20; look.ty = q.y + 27; } }
    for (const w of geo.ways) if (w.from === id) pending.push({ at: t + p.dur * .7, w });
  }
  function launch(w, t) { const r = runners.find((q) => q.load === w.load && !q.on); w.p.fire = t; if (r) { r.on = true; r.w = w; r.t = t; } else pending.push({ at: t + w.dur, land: w }); }

  function frame(t, dt) {
    const m = ctx.motion; state.energy = Math.min(30000, state.energy + 86 * dt);
    for (const k in timers) if (t > timers[k]) { timers[k] = t + (k === 'chloro' ? 4.4 : 5.6); fire(k, t); }
    for (let i = pending.length; i--;) if (t >= pending[i].at) { const [q] = pending.splice(i, 1); q.land ? fire(q.land.to, t) : launch(q.w, t); }
    const bx = Math.sin(t * .5) * 3 * m, by = Math.sin(t * .37 + 1) * 5 * m - kick * 3 * m; kick *= Math.exp(-dt * 1.6); engine.blob[0] = cx + bx; engine.blob[1] = cy + by;
    for (const r of runners) { if (!r.on) { r.p.show = 0; continue; } const u = (t - r.t) / r.w.dur; if (u >= 1) { r.on = false; r.p.show = 0; fire(r.w.to, t); continue; } const e = u < .5 ? 2 * u * u * .5 + u * .5 : 1 - (2 * (1 - u) * (1 - u) * .5 + (1 - u) * .5), [x, y, a] = pointAt(r.w.c, lerp(u, e, .3)); Object.assign(r.p, { x: cx + bx + x * S, y: cy + by + y * S, rot: a + (r.load === 'sugar' ? t * 2.500 : Math.sin(t * 9) * .15), show: ease(u * 8) * ease((1 - u) * 10), scale: S * 1.3 }); }
    for (const w of geo.ways) { w.p.x = cx + bx; w.p.y = cy + by; } for (const k of ['body', 'web']) { P[k].x = cx + bx; P[k].y = cy + by; }
    for (const id in PARTS) { const q = PARTS[id], p = P[id], g = springs[id]; g.v += (-g.a * 150 - g.v * 9) * dt; g.a += g.v * dt; if (id === 'flagellum') continue; const i = q.x * .05; p.x = cx + bx + (q.x + Math.sin(t * .7 + i * 3) * 2.2 * m) * S; p.y = cy + by + (q.y + Math.cos(t * .6 + i * 5) * 2.4 * m) * S; p.rot = (q.rot || 0) + Math.sin(t * .5 + i) * .05 * m; p.scale = S * (1 + g.a * .5 * m); p.sx = 1 + g.a * .25; p.sy = 1 - g.a * .25; p.sel = state.sel === id ? .8 : 0; }
    // the nucleus keeps an eye on things
    if (ctx.pointer.down || t - ctx.pointer.t < 1.2) { look.tx = (ctx.pointer.x - P.nucleus.x) / S; look.ty = (ctx.pointer.y - P.nucleus.y) / S; look.until = t + .6; }
    const l = Math.hypot(look.tx, look.ty) || 1, reach = Math.min(1, l / 60); look.x += (look.tx / l * reach - look.x) * Math.min(1, dt * 7); look.y += (look.ty / l * reach - look.y) * Math.min(1, dt * 7);
    if (t > blink) blink = t + 2.5 + Math.random() * 4; const b = blink - t < .16 ? Math.abs((blink - t) / .08 - 1) : 1, lid = m < 1 ? 1 : .08 + .92 * b, N = P.nucleus;
    Object.assign(P.iris, { x: N.x + look.x * 5 * S, y: N.y + look.y * 5 * S, scale: N.scale, sy: lid, sx: 1 + (1 - lid) * .12, rot: t * .02 * m }); if (lid < 1) P.iris.rot = 0; Object.assign(P.pupil, { x: N.x + look.x * 15 * S, y: N.y + look.y * 15 * S, scale: N.scale * (1 + springs.nucleus.a * 1.2), sy: lid });
    Object.assign(P.vacIn, { x: P.vacuole.x, y: P.vacuole.y, scale: P.vacuole.scale, rot: t * .10 * m + springs.vacuole.a * 1.5, sel: 0 });
    // flagellum
    const f = PARTS.flagellum, F = s.spines[geo.tail], beat = 1 + kick * 1.4, w0 = geo.phase = (geo.phase || 0) + dt * (3.2 + kick * 6) * m; chain(F, cx + bx + (f.x - 12) * S, cy + by + (f.y - 24) * S, geo.len * S, (u) => geo.turn(u) + Math.sin(u * 8.5 - w0) * .40 * beat * u ** .6 * m); P.flagellum.sel = state.sel === 'flagellum' ? .8 : 0;
    if (m) for (const u of [.55, .8, 1]) { const [x, y] = spineAt(F, u); engine.disturb(x, y, 10 + kick * 8, .55 + kick * .6, t); }
    chain(s.spines[geo.farSpine], engine.w * (1.25 - ((t * .012) % 1.7)), cy - R * S * .98 + Math.sin(t * .2) * 6, 170, (u) => 0.25 + Math.sin(u * 5 + t * .5) * .35, 1);
    // selection ring
    const sel = PARTS[state.sel], q = sel && P[state.sel]; geo.ringBeads.forEach((p, i, all) => { if (!sel || state.sel === 'flagellum') { p.show = 0; return; } const a = i / all.length * TAU + t * .35 * m, [ex, ey] = sel.ring || [1, 1], rr = (sel.r + 9) * S, X = Math.cos(a) * rr * ex, Y = Math.sin(a) * rr * ey, c = Math.cos(q.rot), d = Math.sin(q.rot); p.x = q.x + c * X - d * Y; p.y = q.y + d * X + c * Y; p.show = 1; p.blob = 1; }); P.ring.show = sel && state.sel !== 'flagellum' ? 1 : 0; if (P.ring.show) { const [ex, ey] = sel.ring || [1, 1]; Object.assign(P.ring, { x: q.x, y: q.y, rot: q.rot, scale: (sel.r + 9) * S, sx: ex, sy: ey }); }
    // a new part on its way in
    for (const { id } of SHOP) { const p = P[id], g = geo[id]; if (state.fitted === id) { const u = fit ? ease((t - fit.t) / .8) : 1, sl = P.slot; p.x = lerp(g.x, sl.x, u); p.y = lerp(g.y, sl.y, u) - Math.sin(u * Math.PI) * 50; p.scale = lerp(g.scale, S * .95, u) * (1 + Math.sin(u * Math.PI) * .5 + (springs[id]?.a || 0) * .5); p.blob = u > .9 ? 1 : 0; const k = springs[id]; k.v += (-k.a * 150 - k.v * 9) * dt; k.a += k.v * dt; if (fit && u >= 1) { fit = null; fire('slot', t); fire('body', t); P.body.fire = t; } } else { p.x = g.x; p.y = g.y + Math.sin(t * 1.1 + g.x) * 1.2 * m; p.rot = Math.sin(t * .6 + g.x) * .08 * m; p.scale = g.scale; p.blob = 0; } P['lamps' + id].base = clamp(state.energy / SHOP.find((x) => x.id === id).price) * .999; P['lamps' + id].show = state.fitted === id ? 0 : 1; } P.slot.show = state.fitted && !fit ? 0 : 1;
    if (t - (geo.txt || 0) > .25) { geo.txt = t; $('#energy').textContent = fmt(state.energy, true); if ((geo.k = (geo.k || 0) + 1) % 4 === 0) { shop(); if (state.sel === 'centriole') speak(); } }
  }

  root.onclick = (e) => { const t = ctx.t, b = e.target.closest('button'); if (!b) return; if (b.dataset.part) { state.sel = b.dataset.part; fire(b.dataset.part, t); P.body.fire = t; speak(); }
    if (b.dataset.buy) { const p = SHOP.find((x) => x.id === b.dataset.buy); state.sel = p.id; P['pod' + p.id].fire = t; P['lamps' + p.id].fire = t; P[p.id].fire = t; if (state.fitted === p.id) { state.fitted = null; state.energy += p.price; } else if (state.energy + (state.fitted ? SHOP.find((x) => x.id === state.fitted).price : 0) >= p.price) { if (state.fitted) state.energy += SHOP.find((x) => x.id === state.fitted).price; state.fitted = p.id; state.energy -= p.price; springs[p.id] = { a: 0, v: 0 }; fit = { t }; } else { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } shop(); speak(); $('#energy').textContent = fmt(state.energy, true); } };
  return { build, frame, leave() { root.onclick = null; }, state };
}
