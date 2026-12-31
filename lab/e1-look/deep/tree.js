// #tree: science as a coral. Every discovery is a polyp: open when it is known, reaching out when it can be bought, a bud when it can't.
import { Scene, BONE, SEA, LEAF, EMBER, RED, COOL, PRISM, LAMP, MAT, TAU, ellipse, close, curve, resample, pointAt, clamp, ease, lerp } from './gl.js';
import { h, pod } from './ui.js';

// x and y as shares of the space above the panel
const N = {
  fire: { name: 'Fire', x: .30, y: .90, text: 'Warm hands, cooked food, one less eyebrow.' },
  word: { name: 'First word', x: .74, y: .90, text: 'It was "mine". They have not stopped since.' },
  herbs: { name: 'Herbs', x: .125, y: .725, need: ['fire'], price: 8, text: 'Some heal, some kill. A short career in tasting.' },
  tools: { name: 'Tools', x: .37, y: .715, need: ['fire'], price: 8, text: 'A stone, but with intent.' },
  stories: { name: 'Stories', x: .615, y: .715, need: ['word'], price: 15, or: 'counting', text: 'Everyone agrees on things that never happened.' },
  counting: { name: 'Counting', x: .875, y: .725, need: ['word'], price: 15, or: 'stories', text: 'Nobody can claim they brought more fish than that.' },
  medicine: { name: 'Medicine', x: .132, y: .53, need: ['herbs'], price: 12, text: 'Change one thing about a living creature. Ask first.' },
  farming: { name: 'Farming', x: .36, y: .52, need: ['tools'], price: 45, text: 'Food that stays where you left it.' },
  glass: { name: 'Glass', x: .59, y: .52, need: ['tools'], price: 60, text: 'Sand that has been through a lot.' },
  writing: { name: 'Writing', x: .81, y: .525, need: ['stories', 'counting'], any: true, price: 80, text: 'Now arguments can outlive the people having them.' },
  breeding: { name: 'Breeding', x: .27, y: .328, need: ['farming'], price: 140, text: 'Gene editing for the very patient.' },
  lenses: { name: 'Lenses', x: .60, y: .328, need: ['glass'], price: 160, text: 'Things turn out to be made of smaller things.' },
  maps: { name: 'Maps', x: .855, y: .328, need: ['writing'], price: 120, text: 'Being lost, but with confidence.' },
  gene: { name: 'Gene editing', x: .47, y: .115, need: ['medicine', 'breeding', 'lenses'], price: 900, big: true, text: 'Open the creature you already have, and change what it is.' },
};

const GLYPH = {
  fire: (l) => { l([[0, 11], [-7, 7], [-7, 0], [-3, -5], [-1, -12], [4, -5], [7, 1], [6, 7], [0, 11]]); l([[0, 8], [-3, 4], [0, -1], [3, 4], [0, 8]]); },
  word: (l) => { l([[-11, 0], [-5, -4], [0, -2.5], [5, -4], [11, 0], [5, 6], [0, 7], [-5, 6], [-11, 0]]); l([[-10, 0], [0, 1.5], [10, 0]]); },
  herbs: (l) => { l([[0, 12], [0, 4], [1, -11]]); l([[0, 6], [-9, 1], [-8, -7], [1, -11], [8, -5], [8, 2], [0, 6]]); l([[.5, -1], [-5, -4]]); l([[.5, -1], [5, -3]]); },
  tools: (l) => { l([[0, -12], [7, -3], [8, 5], [3, 11], [-4, 11], [-8, 4], [-6, -4], [0, -12]]); l([[0, -12], [1, -2], [-3, 11]], 1); l([[1, -2], [8, 3]], 1); l([[1, -2], [-7, 1]], 1); },
  stories: (l) => l(Array.from({ length: 34 }, (_, i) => { const a = i * .42, r = 1 + i * .32; return [Math.cos(a) * r, Math.sin(a) * r]; })),
  counting: (l) => { for (const x of [-7.5, -2.5, 2.5, 7.5]) l([[x, -9], [x - .6, 9]], 1); l([[-12, 6], [12, -6]], 1); },
  medicine: (l) => { l([[0, 11], [-7, 4], [-10.5, -2], [-9, -8], [-4, -9], [0, -5], [4, -9], [9, -8], [10.5, -2], [7, 4], [0, 11]]); l([[-5, 2.5], [5, -2.5]], 1); for (const d of [-1, 1]) l([[d * 2.8 - 1.4, -d * 1.4 - 2.6], [d * 2.8 + 1.4, -d * 1.4 + 2.6]], 1); },
  farming: (l) => { l([[0, 5], [0, -6]], 1); l([[0, -1], [-8, -3], [-9, -10], [-2, -7], [0, -1]]); l([[0, 1], [7, -1], [9, -8], [2, -6], [0, 1]]); l([[-11, 7], [-5, 5], [0, 7], [5, 5], [11, 7]]); l([[-8, 11], [-3, 9.5], [3, 11], [8, 9.500]]); },
  glass: (l) => { l([[2, -12], [2, -4], [7, 1], [6, 8], [0, 11], [-6, 8], [-7, 2], [-1, -4], [2, -12]]); l([[-3.5, 6], [-3.5, 2.500], [-1.5, 1]]); },
  writing: (l) => { for (const [x, y, d] of [[-8, -8, 0], [-1, -8, 1], [7, -8, 0], [-8, 0, 1], [0, 0, 0], [7, 0, 0], [-7, 8, 0], [1, 8, 1]]) d ? l([[x - 3, y], [x + 3, y - 1.5], [x + 3, y + 1.5], [x - 3, y]], 1) : l([[x, y + 3], [x - 1.5, y - 3], [x + 1.5, y - 3], [x, y + 3]], 1); },
  breeding: (l) => { l(close(ellipse(5.5, 5.500, 18, -5, -5))); l(close(ellipse(5.5, 5.5, 18, 5, -5))); l(close(ellipse(5, 5, 18, 0, 7))); },
  lenses: (l) => { l([[0, -11], [4, -5], [5, 0], [4, 5], [0, 11], [-4, 5], [-5, 0], [-4, -5], [0, -11]]); l([[-13, -5], [0, -5], [12, 0], [0, 5], [-13, 5]], 1); },
  maps: (l) => { l([[-10, -2], [-7, -9], [2, -10], [10, -5], [9, 5], [2, 10], [-7, 8], [-10, -2]]); l([[-5, -1], [-3, -5], [3, -5], [5, 0], [1, 5], [-4, 4], [-5, -1]]); l([[-1.500, -1.5], [1.5, 1.5]], 1); l([[1.5, -1.5], [-1.5, 1.5]], 1); },
  gene: (l) => { for (const d of [-1, 1]) l(Array.from({ length: 26 }, (_, i) => { const y = -24 + i * 1.92; return [d * 10 * Math.sin(y * .131), y]; })); for (let y = -21; y <= 21; y += 4.2) { const w = 10 * Math.sin(y * .131); if (Math.abs(w) > 1.6) l([[-w, y], [w, y]], 1); } },
};

export function mount(ctx, root) {
  const { engine } = ctx, state = { insight: 37, own: new Set(['fire', 'word', 'herbs', 'tools']), sel: 'medicine' };
  root.innerHTML = `<main id="stage" aria-label="The science tree"></main><div class="insight"><span class="k">Insight</span><b class="big num" id="insight">37</b></div><section class="panel" aria-live="polite"><div><h2></h2><p></p></div><button id="buy"></button></section>`;
  const $ = (q) => root.querySelector(q), stage = $('#stage'), buy = $('#buy'); let s, P, geo = {}, box, K, shown = 37;
  for (const [id, n] of Object.entries(N)) { n.id = id; n.el = h(`<button class="node" data-node="${id}"><span class="nm">${n.name}</span><span class="cost num"></span></button>`); stage.append(n.el); }
  const or = h('<span class="or">or</span>'); stage.append(or);
  const closed = (n) => n.or && state.own.has(n.or), met = (n) => !n.need || (n.any ? n.need.some((x) => state.own.has(x)) : n.need.every((x) => state.own.has(x)));
  const status = (n) => state.own.has(n.id) ? 'own' : closed(n) ? 'shut' : !met(n) ? 'locked' : state.insight >= n.price ? 'can' : 'near';

  function panel() {
    const n = N[state.sel], st = status(n); $('.panel h2').textContent = n.name; $('.panel p').textContent = n.text; buy.className = st; buy.disabled = st !== 'can';
    buy.innerHTML = { own: '<b>Known</b>', can: `<b>Learn it</b><span class="num">${n.price} insight</span>`, near: `<b class="num">${n.price - state.insight} to go</b><span class="num">${n.price} insight</span>`, shut: `<b>Closed</b><span>by ${n.or ? N[n.or].name : ''}</span>`, locked: `<b>Locked</b><span>needs ${n.need?.filter((x) => !state.own.has(x)).slice(0, 1).map((x) => N[x].name)[0]}</span>` }[st];
  }

  /** One polyp. Eight feathery arms, like every soft coral. */
  function polyp(p, st, id, big) {
    const R0 = big ? 30 : 16, arms = big ? 12 : 8, kind = st === 'can' ? EMBER : st === 'own' ? SEA : st === 'near' ? BONE : RED, open = st === 'own' || st === 'can';
    s.on(p); if (open) for (let i = 0; i < arms; i++) { const a = (i + .5) / arms * TAU, c = Math.cos(a), d = Math.sin(a), l = big ? 26 : 17, at = (r, o) => [c * r - d * o, d * r + c * o]; s.line([at(R0 - 1, 0), at(R0 + l * .5, 0), at(R0 + l, 0)], 1.15, kind, { ph: [.3, 1], w: 1.25, taper: .5 });
      for (let k = 1; k < 7; k++) { const u = k / 7, w = 5.4 * Math.sin(Math.PI * (u * .72 + .22)); for (const g of [-1, 1]) s.line([at(R0 + l * u, 0), at(R0 + l * u + w * .8, g * w)], .5, kind, { ph: [.3 + u * .6, .4 + u * .6], w: 1.05 }); } s.bead(...at(R0 + l, 0), 1.7, BONE, { ph: 1, w: 1, lum: .9 }); }
    else if (st === 'near') for (let i = 0; i < arms; i++) { const a = (i + .5) / arms * TAU, c = Math.cos(a), d = Math.sin(a), at = (r, o) => [c * r - d * o, d * r + c * o]; s.fan([at(R0 - 2, -4.4), at(R0 + 3, -3.6), at(R0 + 6.5, 0), at(R0 + 3, 3.6), at(R0 - 2, 4.4)], MAT.coral, { c: at(R0 + 1, 0) }); s.bead(...at(R0 + 3, 0), 1.1, BONE, { w: .7, lum: .3 }); }
    if (st === 'locked' || st === 'shut') { const r = big ? 34 : 11.5; s.fan(ellipse(r, r, 40), big ? MAT.wine : MAT.coral); if (!big) { for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; s.line(curve([[0, 0], [Math.cos(a) * r * .5 - Math.sin(a) * 2, Math.sin(a) * r * .5 + Math.cos(a) * 2], [Math.cos(a) * r * .96, Math.sin(a) * r * .96]], 4), .6, RED, { w: 1.2 }); } if (st === 'shut') s.line([[-15, 9], [15, -9]], 1.3, BONE, { w: 1.3 }); return; } }
    else { s.fan(ellipse(R0, R0, 40), st === 'own' ? MAT.wine : st === 'can' ? MAT.mito : MAT.pupil); s.line(close(ellipse(R0 - .8, R0 - .8, 40)), st === 'can' ? 1.5 : .9, kind, { ph: [0, .3], w: 1.4 }); }
    s.layer(5).on(p); GLYPH[id]((pts, straight) => s.line(straight ? pts : curve(pts, 5), big ? 1.2 : .9, st === 'locked' ? BONE : st === 'can' ? BONE : st === 'near' ? BONE : BONE, { w: st === 'locked' ? 2.1 : st === 'near' ? .95 : 1.9 })); s.bead(0, 0, .1, kind, { ph: .1, w: open ? 1.2 : .5, lum: big ? 4 : 3 }); s.layer(4);
  }

  function build() {
    box = ctx.rect(stage); s = new Scene(); s.ui = 6; P = {}; const W = box.w, H = box.h; K = clamp(Math.min(W / 372, H / 440), .84, 1.18); const old = geo; geo = { wave: old.wave || 0, edges: [] };
    engine.blob = [0, 0, 1, 0]; engine.vent = [W * .5, box.y + H + 60, 84 + H * .13, 1.25]; engine.deep = [.012, .017, .020];
    const pos = (n) => [box.x + n.x * W, box.y + n.y * H - (n.y > .3 ? 8 : 0)]; for (const n of Object.values(N)) { [n.px, n.py] = pos(n); n.st = status(n); }
    const branch = (a, b, st, r0, r1, bend = 0) => { const c = curve([a, [lerp(a[0], b[0], .14) + bend * .5, lerp(a[1], b[1], .30)], [lerp(a[0], b[0], .66) + bend, lerp(a[1], b[1], .62)], b], 9); const p = s.part({ base: st === 'live' ? .75 : st === 'wake' ? .5 : .28, dur: .5, blob: 1 }), dead = st === 'dead';
      s.layer(1); s.tube(c, (u) => lerp(r0, r1, u) + .9 * Math.sin(u * 17) * (1 - u * .4), MAT.coral); if (!dead) s.line(c, .7, st === 'live' ? SEA : EMBER, { w: st === 'live' ? 1.5 : 1 });
      resample(c, 6.4).forEach(([x, y], i, all) => { const u = i / (all.length - 1), q = pointAt(c, u)[2], d = i % 2 ? 1 : -1, r = lerp(r0, r1, u) + 1.8; if (u < .04 || u > .95) return; s.bead(x - Math.sin(q) * r * d, y + Math.cos(q) * r * d, dead ? 1 : 1.75, dead ? BONE : st === 'live' ? SEA : u < .55 ? SEA : EMBER, { ph: u, w: dead ? .8 : 1.1, lum: dead ? .1 : 1 }); });
      return p; };
    // a sea fan has far more twigs than it needs
    const twig = (c, w) => { s.layer(0); for (let i = 0; i < 5; i++) { const [x, y, a] = pointAt(c, .15 + s.rnd() * .75), d = s.rnd() < .5 ? -1 : 1, b = a + d * (.5 + s.rnd() * .6), l = (18 + s.rnd() * 30) * K, p = s.part({ base: .3, dur: .6, blob: 1 }); geo.edges.at(-1).twigs.push(p); const q = curve([[x, y], [x + Math.cos(b) * l * .5, y + Math.sin(b) * l * .5], [x + Math.cos(b + d * .4) * l, y + Math.sin(b + d * .4) * l]], 5); s.tube(q, (u) => w * .45 * (1 - u * .6), MAT.coral); resample(q, 6).forEach(([X, Y], k) => k && s.bead(X + (k % 2 ? 1.5 : -1.5), Y, .95, k % 3 ? RED : SEA, { ph: k / 6, w: .8, lum: .25 })); } };
    const path = (a, b, bend) => curve([a, [lerp(a[0], b[0], .5) + bend, lerp(a[1], b[1], .5)], b], 6), foot = [box.x + W * .52, box.y + H + 46];
    for (const id of ['fire', 'word']) { const n = N[id], a = foot, b = [n.px, n.py]; geo.edges.push({ from: null, to: id, twigs: [], p: branch(a, b, 'live', 12 * K, 8 * K, id === 'fire' ? 10 : -8) }); twig(path(a, b, 0), 8); }
    const bends = { 'medicine>gene': -62 * K, 'breeding>gene': -14, 'lenses>gene': 14, 'tools>glass': 16, 'tools>farming': -8, 'word>counting': 14, 'word>stories': -10, 'fire>herbs': -14, 'fire>tools': 8, 'counting>writing': 14, 'stories>writing': 4, 'writing>maps': 8, 'farming>breeding': -12, 'glass>lenses': 10, 'herbs>medicine': -9 };
    for (const n of Object.values(N)) for (const f of n.need || []) { const o = N[f], st = o.st === 'own' && n.st === 'own' ? 'live' : o.st === 'own' && (n.st === 'can' || n.st === 'near') ? 'wake' : 'dead', deep = 1 - n.y, r = (st === 'dead' ? 2.6 : 4.4) * K * (1 - deep * .3), a = [o.px, o.py], b = [n.px, n.py]; geo.edges.push({ from: f, to: n.id, st, twigs: [], p: branch(a, b, st, r * 1.25, r, bends[`${f}>${n.id}`] || 0) }); twig(path(a, b, bends[`${f}>${n.id}`] || 0), r); }
    // either-or: the two arms of the fork are knotted together
    { const a = N.stories, b = N.counting, y = (a.py + b.py) / 2, x = (a.px + b.px) / 2; or.style.left = `${x - box.x}px`; or.style.top = `${y - box.y}px`; or.hidden = a.st === 'own' || b.st === 'own'; const p = s.part({ base: .7, blob: 1 }); s.layer(2).on(p); if (a.st !== 'own' && b.st !== 'own') for (const d of [-1, 1]) for (const g of [-1, 1]) s.line(Array.from({ length: 12 }, (_, i) => [x + d * (13 + i * 1.5), y + g * Math.sin(i * .9) * 2.4]), .7, BONE, { w: 1.1 }); }
    s.layer(4); for (const n of Object.values(N)) { const p = P[n.id] = s.part({ x: n.px, y: n.py, scale: K, def: 2, base: n.st === 'own' ? .85 : n.st === 'can' ? .95 : n.st === 'near' ? .6 : .5, dur: .45, blob: 1 }); polyp(p, n.st, n.id, n.big); if (n.big && n.st !== 'own') { const q = P.crown = s.part({ x: n.px, y: n.py, scale: K, base: state.own.size / 14, sel: 1, dur: 2, blob: 1 }); for (let i = 0; i < 42; i++) { const a = -TAU / 4 + i / 42 * TAU, c = Math.cos(a), d = Math.sin(a); s.line([[c * 38, d * 38], [c * 45, d * 45]], 1.15, PRISM, { ph: [i / 42, i / 42] }); } } }
    s.layer(5); P.ring = s.part({ base: 1.1, dur: .5, blob: 1 }); for (let i = 0; i < 12; i++) s.line(ellipse(1, 1, 7, 0, 0, i / 12 * TAU + .1, (i + 1) / 12 * TAU - .1), .026, BONE, { ph: [i / 12, i / 12], w: 1.6 });
    for (const n of Object.values(N)) { const r = (n.big ? 47 : n.st === 'own' || n.st === 'can' ? 29 : n.st === 'near' ? 23 : 16) * K, w = n.big ? 110 : 82, e = n.el; e.className = `node ${n.st}${n.id === state.sel ? ' sel' : ''}`; e.style.cssText = `width:${w}px;left:${clamp(n.px - box.x - w / 2, 0, W - w)}px;top:${n.py - box.y - r}px;padding-top:${2 * r}px;--dx:${n.px - box.x - w / 2 - clamp(n.px - box.x - w / 2, 0, W - w)}px`; e.querySelector('.cost').textContent = n.st === 'can' || n.st === 'near' ? n.price : ''; e.setAttribute('aria-label', `${n.name}, ${{ own: 'known', can: `can be learned for ${n.price}`, near: `costs ${n.price}, too expensive`, locked: 'locked', shut: 'closed' }[n.st]}`); }
    // every name lies on a dark scale, so that no wave of light can wash it out
    s.layer(6); for (const n of Object.values(N)) { const q = ctx.rect(n.el.querySelector('.nm')), k = ctx.rect(n.el.querySelector('.cost')), x1 = Math.max(q.x + q.w, k.w ? k.x + k.w : 0) + (k.w ? 3 : 7), x0 = q.x - 7, w = (x1 - x0) / 2, hh = 11; s.part({ x: x0 + w, y: q.y + q.h / 2 + .5, base: 0, show: .96 }); s.fan(ellipse(1, 1, 40).map(([x, y]) => [Math.sign(x) * (w - hh) + x * hh, y * hh]), MAT.pupil); }
    s.layer(7); P.panel = pod(s, ctx.rect($('.panel'))); ctx.chrome(s); ctx.finger(s);
    engine.load(s); panel();
  }

  /** A sea pen answers a touch with a wave of light that starts where it was touched. */
  function wave(from, t, all) { const seen = new Set([from]), next = [[from, 0]]; if (P[from]) { P[from].fire2 = P[from].fire; P[from].fire = t; } while (next.length) { const [id, d] = next.shift(); for (const e of geo.edges) { const to = e.from === id ? e.to : all && e.to === id ? e.from : null; if (!to || seen.has(to) || e.st === 'dead') continue; seen.add(to); const at = t + d * .42; e.p.fire2 = e.p.fire; e.p.fire = at; e.twigs.forEach((q, i) => { q.fire = at + .1 * i; }); P[to].fire2 = P[to].fire; P[to].fire = at + .45; if (N[to].st === 'own') next.push([to, d + 1]); } } }

  function frame(t, dt) {
    const m = ctx.motion; if (t > geo.wave) { geo.wave = t + 4.2; for (const e of geo.edges) if (!e.from) { e.p.fire2 = e.p.fire; e.p.fire = t; e.twigs.forEach((q, i) => { q.fire = t + .1 * i; }); } geo.next = t + .4; } if (geo.next && t > geo.next) { geo.next = 0; wave('fire', t); wave('word', t); }
    for (const n of Object.values(N)) { const p = P[n.id], st = n.st; p.open = st === 'own' ? 1 : st === 'can' ? .84 + .12 * Math.sin(t * 2.2 + n.px) * m : 1; p.rot = Math.sin(t * .5 + n.px * .03) * .08 * m; if (geo.grew && geo.grew.id === n.id) { const u = ease((t - geo.grew.t) / .9); p.open = .3 + .7 * u + .12 * Math.sin(u * Math.PI); p.scale = K * (.6 + .4 * u + .18 * Math.sin(u * Math.PI)); } else p.scale = K; }
    const q = N[state.sel], a = P[q.id]; Object.assign(P.ring, { x: a.x, y: a.y, rot: t * .25 * m, scale: (q.big ? 52 : q.st === 'own' || q.st === 'can' ? 37 : 26) * K });
    if (shown !== state.insight) { shown += Math.sign(state.insight - shown) * Math.min(Math.abs(state.insight - shown), Math.max(1, Math.round(dt * 20))); $('#insight').textContent = shown; }
  }
  root.onclick = (e) => { const b = e.target.closest('button'), t = ctx.t; if (!b) return; if (b.dataset.node) { state.sel = b.dataset.node; for (const n of Object.values(N)) n.el.classList.toggle('sel', n.id === state.sel); panel(); P.panel.fire = t; wave(state.sel, t, true); geo.wave = t + 5; }
    if (b.id === 'buy') { const n = N[state.sel]; if (status(n) !== 'can') return; state.insight -= n.price; state.own.add(n.id); build(); geo.grew = { id: n.id, t }; P.panel.fire = t; wave(n.id, t + .3, true); geo.wave = t + 6; } };
  return { build, frame, leave() { root.onclick = null; }, state };
}
