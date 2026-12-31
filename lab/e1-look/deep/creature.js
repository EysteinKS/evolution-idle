// #creature: the lantern-jawed drifter. The outline is mostly told by its own lights; the lure and the jaw light the rest.
import { Scene, BONE, SEA, LEAF, EMBER, RED, COOL, PRISM, LAMP, MAT, TAU, ellipse, close, curve, resample, pointAt, chain, spineAt, clamp, ease, lerp } from './gl.js';
import * as organ from './organs.js';
import { h, pod } from './ui.js';

const PARTS = {
  jaws: { name: 'Lantern jaw', text: 'Lights the room, then closes it.', r: 40 },
  lure: { name: 'Lure', text: 'Built to fascinate prey. Fascinates the owner.', r: 26 },
  eyes: { name: 'Eyes', text: 'See everything. Understand some of it.', r: 28 },
  gills: { name: 'Gills', text: 'Worn on the outside, for the look.', r: 26 },
  belly: { name: 'Stomach', text: 'Last meal still blinking. Give it a minute.', r: 26 },
  fins: { name: 'Fins', text: 'For steering, and for waving goodbye.', r: 30 },
  tail: { name: 'Tail', text: 'All the hurry in this animal is back here.', r: 34 },
};
const MUTATIONS = [
  { id: 'teeth', name: 'Second row of teeth', text: 'Rivals think twice.' },
  { id: 'skin', name: 'Thicker skin', text: 'Warmth stays in, opinions stay out.' },
  { id: 'eyes', name: 'Better night eyes', text: 'Hunts while others sleep.' },
];
const DEMANDS = [['Climate', true], ['Food', true], ['Rivals', false]];
const BODY = 282, LEN = 350, girth = (u) => { const k = [[0, 40], [.08, 47], [.2, 50], [.36, 43], [.55, 28], [.72, 16], [.86, 9], [1, 6.5]]; for (let i = 1; i < k.length; i++) if (u <= k[i][0]) return lerp(k[i - 1][1], k[i][1], ease((u - k[i - 1][0]) / (k[i][0] - k[i - 1][0]))); return 6.5; };

/** A needle with a slight hook. */
const tooth = (s, x, y, len, a, w, ph) => { const p = Array.from({ length: 7 }, (_, i) => { const u = i / 6, b = a + u * .35 * Math.sign(Math.cos(a) || 1); return [x + Math.cos(b) * len * u, y + Math.sin(b) * len * u]; }); s.tube(p, (u) => w * (1 - u) ** .8 + .25, MAT.bone, { ph: [ph, ph] }); };

export function mount(ctx, root) {
  const { engine } = ctx, state = { sel: 'jaws', pick: null };
  root.innerHTML = `<header class="who"><div><h1>Lantern-jawed drifter</h1><p>Species 14<span class="dim"> · </span>Hunter</p></div><div class="right"><span class="k">Population</span><b class="mid num">48.2k</b></div></header>
    <main id="stage" aria-label="The creature"></main><p id="cap" aria-live="polite"></p>
    <section class="home"><h2>Warm shallows</h2>${DEMANDS.map(([n, ok]) => `<div class="${ok ? 'met' : 'unmet'}"><i></i><span><b>${n}</b><small>${ok ? 'met' : 'not met'}</small></span></div>`).join('')}</section>
    <section class="pods">${MUTATIONS.map((m) => `<button class="pod" data-pick="${m.id}" aria-pressed="false"><i class="pic"></i><b>${m.name}</b><small>${m.text}</small></button>`).join('')}</section>`;
  const $ = (q) => root.querySelector(q), stage = $('#stage'), cap = $('#cap'); for (const [id, p] of Object.entries(PARTS)) { const b = h(`<button class="hit" data-part="${id}" aria-label="${p.name}"></button>`); stage.append(b); p.el = b; }
  let s, P, geo, S, ax, ay, box, look = { x: 0, y: 0 }, blink = 3, snap = 0, snapAt = 6, extra = { teeth: 0, skin: 0, eyes: 0 }, beat = 0, swim = 0, kick = 0;
  const speak = () => { const p = PARTS[state.sel]; cap.innerHTML = `<b>${p.name}</b>${p.text}`; };

  function eye(at, shell, iris, pupil) { P[shell] = at({ base: .7, dur: .4 }); P[iris] = at({ base: .8, dur: .4 }); P[pupil] = at({ base: .8, dur: .3 }); const z = s.z; organ.eye(s, { shell: P[shell], iris: P[iris], pupil: P[pupil] }); s.layer(z); }
  function build() {
    box = ctx.rect(stage); s = new Scene(); s.ui = 15; P = {}; geo = {}; const tall = box.h > 330; geo.tall = tall;
    S = tall ? Math.min(box.w / 440, box.h / 440) : Math.min(box.w / 492, box.h / 326); ax = box.x + box.w * (tall ? .42 : .365); ay = box.y + box.h * (tall ? .665 : .655);
    engine.blob = [ax, ay, 200 * S, 0]; engine.vent = [box.x + box.w * .5, box.y + box.h + 120, 90 + box.h * .16, 1]; engine.deep = [.014, .018, .021];
    const at = (o = {}) => s.part({ x: ax, y: ay, scale: S, blob: 1, ...o }), on = (o = {}) => at({ def: 1, spine: geo.back, sx: LEN, ...o }); geo.back = s.spine();

    // the shallows at night: the surface from below, a rippled floor, grass that glows when brushed
    s.layer(0); geo.waves = []; for (let i = 0; i < 4; i++) { const y = box.y + 2 + i * i * 4.5 + i * 7, p = s.part({ base: .5, dur: 3.2 - i * .3 }); geo.waves.push(p); for (let k = 0; k < 7; k++) { const x0 = s.rnd() * engine.w * 1.1 - 30, l = 40 + s.rnd() * 110; s.line(curve(Array.from({ length: 6 }, (_, j) => [x0 + l * j / 5, y + Math.sin(j * 1.6 + k) * (1.4 + i)]), 5), .55, i % 2 ? COOL : SEA, { ph: [x0 / engine.w, (x0 + l) / engine.w], w: .34 - i * .06 }); } }
    const floor = box.y + box.h + 26, sand = s.part({ base: .4, dur: 2 }), ground = (x, k) => floor - k * 9 + Math.sin(x * .021 + k * 2) * 5 + Math.sin(x * .05 + k) * 2; geo.sand = sand; s.loft(Array.from({ length: 30 }, (_, i) => [i * 16 - 10, ground(i * 16, 3.4)]), Array.from({ length: 30 }, (_, i) => [i * 16 - 10, engine.h + 500]), MAT.sand);
    for (let k = 0; k < 4; k++) s.line(Array.from({ length: 60 }, (_, i) => [i * 8 - 10, ground(i * 8, 3 - k * 1.3)]), .6, EMBER, { w: .30 });
    geo.grass = []; const blade = (x, l, w) => { const sp = s.spine(), p = s.part({ def: 1, spine: sp, sx: l, base: .5, dur: .6 }); s.tube(Array.from({ length: 12 }, (_, i) => [l * i / 11, 0]), (u) => w * (1 - u) ** .6 + .4, MAT.chloro); s.line(Array.from({ length: 12 }, (_, i) => [l * i / 11, 0]), .4, LEAF, { w: .4 }); s.bead(l, 0, 1.5, LEAF, { ph: 1, w: .7, lum: .8 }); geo.grass.push({ sp, p, x, l, seed: s.rnd() * 9 }); };
    for (const [x, l] of [[.03, 74], [.07, 108], [.12, 62], [.90, 58], [.95, 96], [.985, 70]]) blade(engine.w * x, l * (tall ? 1 : .72), 4);

    // far side
    s.layer(1); fin(P.farFin = at({ base: .35, dur: .4 }), 58, 7, .5); s.layer(1); eye(at, 'eye2', 'iris2', 'pupil2');
    // fins along the back
    s.layer(3); P.ribbon = on({ open: .11, base: .5, dur: 1 }); const ribbon = (from, to, side, hgt) => { const n = 40, A = [], B = []; for (let i = 0; i < n; i++) { const u = lerp(from, to, i / (n - 1)), x = u * BODY, k = Math.sin(Math.PI * Math.min(1, (i / (n - 1)) * .96 + .03)) ** .7, r = girth(u) * .9; A.push([x, side * r]); B.push([x + 9 * k, side * (r + hgt * k * (1 + .07 * Math.sin(i * .8)))]); } s.loft(A, B, MAT.fin); for (let i = 1; i < n - 1; i += 2) { const u = i / n; s.line([A[i], [lerp(A[i][0], B[i][0], .4), lerp(A[i][1], B[i][1], .5)], [B[i][0] + 2, B[i][1] + side * 3]], .55, i % 4 === 1 ? BONE : RED, { ph: [u, u], w: .85, taper: .5 }); if (i % 4 === 1) s.bead(B[i][0] + 2, B[i][1] + side * 4, 1.7, SEA, { ph: u, w: 1.1, lum: 1.1 }); } };
    ribbon(.12, .84, -1, 31); ribbon(.50, .88, 1, 24);
    // tail
    P.tail = on({ open: .10, base: .55, dur: .5 }); const lobe = (d) => { const root = Array.from({ length: 12 }, (_, i) => [BODY - 6 + i * .8, d * (1 + i * .45)]), rays = root.map(([x, y], i) => { const a = d * (.10 + i * .098), l = 40 + i * 4.4 + (i > 9 ? 4 : 0); return [x + Math.cos(a) * l, y + Math.sin(a) * l * 1.08]; }); const edge = curve(rays, 4); s.loft(curve(root, 4), edge, MAT.fin); rays.forEach((q, i) => { const p = root[i], m = [lerp(p[0], q[0], .55) + 3, lerp(p[1], q[1], .55) - d * 2]; s.line(curve([p, m, q], 5), .75, i % 3 ? RED : BONE, { ph: [0, .9], w: .95, taper: .5 }); s.bead(q[0], q[1], i === 11 ? 3 : 1.7 + (i % 3 ? 0 : .5), i === 11 ? BONE : SEA, { ph: 1, w: 1.1, lum: 1.2 }); }); }; lobe(-1); lobe(1);

    // the body
    s.layer(4); P.body = on({ base: .55, dur: 1.1 }); const mid = Array.from({ length: 50 }, (_, i) => [BODY * i / 49, 0]); s.tube(mid, girth, MAT.body, { capB: true }); s.on(P.body);
    for (let i = 0; i < 16; i++) { const u = .05 + i * .052, r = girth(u), x = u * BODY; s.line(curve([[x, -r * .06], [x + 7, r * .3], [x + 6, r * .66]], 5), .5, RED, { ph: [u, u], w: .55, taper: .5 }); s.line(curve([[x, -r * .06], [x + 7, -r * .42], [x + 11, -r * .78]], 5), .5, RED, { ph: [u, u], w: .5, taper: .5 }); s.bead(x, -r * .06, 1.3, RED, { ph: u, w: .8, lum: .4 }); }
    P.lamps = on({ base: .8, dur: 1.1 }); for (let i = 0; i < 19; i++) { const u = .03 + (i / 18) * .92, r = girth(u); s.bead(u * BODY, r * .80, 3.3 - u * 2, SEA, { ph: u, w: 1.05, lum: 1.5 }); if (i < 15) s.bead(u * BODY + 5, r * .60, 1.2, BONE, { ph: u, w: .8, lum: .2 }); }
    P.combs = on({ base: 1, dur: 1.1 }); for (const [k, from] of [[-.56, .09], [-.02, .40]]) { const a = Array.from({ length: 40 }, (_, i) => { const u = lerp(from, .86, i / 39); return [u * BODY, girth(u) * (k + (k < 0 ? .1 : -.02) * Math.sin(u * 5))]; }); const q = resample(a, 4.3), n = q.length; q.forEach(([x, y], i) => { const u = i / (n - 1), l = 12 * (.35 + .65 * Math.sin(Math.PI * Math.min(1, .14 + u * .84))); s.line([[x, y - l / 2], [x + 1.2, y + l / 2]], 1, PRISM, { ph: [u, u] }); }); }
    P.skin = on({ base: 1, show: 0, dur: 1 }); for (const d of [-1, 1]) for (const [o, w] of [[1.6, 1.2], [5.5, .7]]) s.line(mid.map(([x]) => { const u = x / BODY; return [x, d * (girth(u) + o)]; }), w, EMBER, { w: 1.3 });
    // last meal
    s.layer(5); P.stomach = on({ base: .6, dur: .5 }); const st = [.30 * BODY, 12]; const sac = ellipse(31, 19, 40, st[0], st[1]); s.fan(sac, MAT.wine, { c: st }); s.line(close(sac), .7, RED, { w: 1.1 }); P.meal = at({ base: .5, dur: .25 }); s.on(P.meal); const fish = curve([[-13, 0], [-6, -4.5], [3, -4.5], [9, 0], [14, -4.5], [14, 4.5], [9, 0], [3, 4.5], [-6, 4.5], [-13, 0]], 4); s.line(fish, .75, COOL, { w: 2 }); s.bead(-8, -1, 1.5, BONE, { w: 1.3, lum: .8 }); for (let i = 0; i < 4; i++) s.bead(-3 + i * 3.6, 1.500, 1, COOL, { ph: i / 4, w: 1.3, lum: 1 });

    // head
    s.layer(6); P.head = at({ base: .55, dur: .5 }); const skull = curve([[52, -26], [26, -50], [-8, -58], [-42, -48], [-72, -30], [-92, -14], [-88, -3], [-58, 2], [-24, 8], [4, 20], [30, 38], [54, 26], [60, 0]], 7, true); s.fan(skull, MAT.body, { c: [-6, -16] }); P.skinHead = at({ base: 1, show: 0, dur: .5 }); s.on(P.skinHead).line(close(skull.map(([x, y]) => [(x + 6) * 1.03 - 6, (y + 16) * 1.05 - 16])), 1.2, EMBER, { w: 1.3 }); s.on(P.head);
    const lip = curve([[-92, -13], [-86, -3], [-58, 2], [-24, 8], [2, 18]], 8); s.line(lip, .9, RED, { w: 1.3 }); s.beads(curve([[-84, -20], [-62, -34], [-58, -20], [-30, -8], [6, -4], [38, -8]], 8), 8.500, 1.35, SEA, { w: .95, lum: .7 }); s.bead(-83, -14, 1.2, BONE, { w: .5, lum: 0 }); s.line(ellipse(2.400, 1.6, 10, -80, -17), .6, RED, { w: 1.2 });
    [[-80, 13], [-66, 17], [-50, 12], [-37, 15], [-24, 9]].forEach(([x, l], i) => { const y = pointAt(lip, (x + 92) / 94)[1]; tooth(s, x, y - 1, l, 1.45, 2.2, i / 6); });
    // the red headlight under the eye, for finding things that think red is dark
    s.bead(-51, -13, 3.6, RED, { w: 1.6, lum: 1.8 }); s.line(ellipse(6.500, 4, 18, -51, -13), .6, RED, { w: 1 });
    // gills, worn outside
    s.layer(7).on(P.head); const cleft = curve([[34, -44], [54, -34], [66, -4], [56, 26], [38, 36], [50, 14], [54, -6], [48, -26]], 6, true); s.fan(cleft, MAT.pupil, { c: [57, -5] }); for (const [x, y] of [[60, -20], [61, 8]]) s.bead(x, y, .1, RED, { w: 1.6, lum: 3 }); geo.plumes = [[42, -38, -1.25], [55, -25, -.72], [57, 17, .62], [46, 30, 1.10]].map(([x, y, a], k) => { const sp = s.spine(), L = 72 - Math.abs(k - 1) * 8, p = at({ def: 1, spine: sp, sx: L, base: .55, dur: .4 }); s.layer(7); const c = Array.from({ length: 14 }, (_, i) => [L * i / 13, 0]); s.line(c, 1.6, RED, { w: 1.6, taper: .6 }); for (let i = 1; i < 13; i++) for (const d of [-1, 1]) { const u = i / 13, l = 15 * Math.sin(Math.PI * (u * .8 + .16)); s.line(curve([[L * u, 0], [L * u + l * .5, d * l * .55], [L * u + l * .7, d * l]], 4), .8, RED, { ph: [u, u + .1], w: 1.7, taper: .4 }); s.bead(L * u + l * .7, d * l, 1.15, i % 2 ? RED : BONE, { ph: u, w: 1.25, lum: .8 }); } s.bead(L, 0, 1.7, BONE, { ph: 1, w: .9, lum: .5 }); return { sp, p, x, y, a, L }; });
    // near fin
    s.layer(8); fin(P.fin = at({ base: .55, dur: .4 }), 78, 9, 1);

    // the lantern jaw: a paper lantern with teeth
    s.layer(9); P.jaw = at({ base: .8, dur: .4 }); const top = curve([[30, -6], [6, 0], [-26, 9], [-62, 12], [-96, 2], [-118, -18], [-127, -39]], 7), low = curve([[33, -4], [30, 26], [8, 54], [-34, 73], [-84, 66], [-119, 30], [-131, -38]], 7); s.loft(top, low, MAT.lantern, { capB: false });
    for (let i = 1; i < 9; i++) { const u = i / 9, a = pointAt(top, u * .97), b = pointAt(low, .08 + u * .87), m = [lerp(a[0], b[0], .55) - 5 + u * 3, lerp(a[1], b[1], .55) + 3]; s.line(curve([a, m, b], 6), .8, RED, { ph: [u, u], w: 1.25, taper: .3 }); }
    s.line(top, 1.3, EMBER, { w: 1.2 }); s.line(low, .9, EMBER, { w: 1 }); s.beads(low, 11, 1.7, EMBER, { w: 1, lum: .6 });
    P.lantern = at({ base: 1, dur: .5 }); [[-58, 40, 6], [-42, 45, 4.2], [-74, 34, 4.2], [-56, 29, 3], [-30, 38, 2.8], [-88, 24, 2.8], [-66, 50, 2.6], [-48, 56, 2.2]].forEach(([x, y, r], i) => s.bead(x, y, r, i % 3 === 1 ? BONE : EMBER, { ph: i / 8, w: 1.15, lum: 1.7 })); s.bead(-60, 36, .1, EMBER, { w: 1.4, lum: 7 }); s.bead(-100, 6, .1, EMBER, { w: 1, lum: 4 }); s.bead(-20, 26, .1, EMBER, { w: 1, lum: 4 });
    s.on(P.head); const joint = [26, 13]; s.layer(10).on(P.cheek = at({ base: .6, dur: .4 })); s.fan(ellipse(21, 19, 40, ...joint), MAT.body, { c: joint }); s.line(close(ellipse(12, 11, 30, ...joint)), .6, RED, { w: 1 }); for (let i = 0; i < 9; i++) s.bead(joint[0] + Math.cos(i / 9 * TAU) * 16.5, joint[1] + Math.sin(i / 9 * TAU) * 15, 1.3, SEA, { ph: i / 9, w: 1, lum: .4 }); s.bead(...joint, 2.6, BONE, { w: 1, lum: 1 });
    s.layer(10); P.fangs = at({ base: .7, dur: .4 }); const gum = resample(top, 4); [[.975, 40, 4], [.83, 25, 3], [.75, 39, 3.6], [.67, 20, 2.7], [.56, 30, 3], [.46, 15, 2.4], [.36, 11, 2]].forEach(([u, l, w], i) => { const [x, y] = pointAt(gum, u); tooth(s, x, y + 2, l, -1.80 + (1 - u) * .42, w, i / 7); });
    P.fangs2 = at({ base: .7, show: 0, dur: .4 }); s.layer(9); s.on(P.fangs2); [.93, .82, .72, .615, .51, .41].forEach((u, i) => { const [x, y] = pointAt(gum, u); tooth(s, x + 4, y + 2, 21 - i * 1.6, -1.5, 2.6, i / 6); });
    // the eye that watches the lure
    s.layer(11); eye(at, 'eye', 'iris', 'pupil'); s.layer(13); const lid = (k) => { const n = 26, A = ellipse(48.5, 48.5, n, 0, 0, Math.PI, TAU), B = A.map(([x], i) => { const u = i / (n - 1) * 2 - 1, y = lerp(-48.5, 48.5, k); return [x, Math.max(A[i][1], y + (k > .9 ? 1 : 10) * u * (k > .9 ? 0 : 1) + (1 - u * u) * 5 * (k > .5 ? 1 : -1))]; }); return [A, k > .9 ? A.map(([x, y]) => [x, -y]) : B]; };
    for (const [n, k] of [['lid0', .25], ['lid1', .62], ['lid2', 1]]) { P[n] = at({ base: .6, show: 0 }); const [A, B] = lid(k); s.loft(A, B, MAT.body); s.line(B, 1, RED, { w: 1.2 }); }
    // the lure
    s.layer(10); geo.rod = s.spine(); geo.rodL = 128; P.rod = at({ def: 1, spine: geo.rod, sx: geo.rodL, base: .5, dur: .5 }); const rod = Array.from({ length: 30 }, (_, i) => [geo.rodL * i / 29, 0]); s.tube(rod, (u) => 3.6 * (1 - u) + 1.1, MAT.body); s.beads(rod, 9, 1.15, SEA, { w: .9, lum: .4 });
    s.layer(14); P.bulb = at({ base: 1, dur: .3 }); s.fan(ellipse(11, 12.5, 30), MAT.glass); s.line(close(ellipse(11, 12.5, 30)), .8, SEA, { w: 1.1 }); s.bead(0, 1, 5.6, SEA, { w: 1.5, lum: 2.6 }); s.bead(0, 0, .1, SEA, { w: 1.2, lum: 6 }); for (let i = 0; i < 5; i++) { const a = .5 + i * .53, x = Math.cos(a), y = Math.sin(a); s.line(curve([[x * 10, y * 11], [x * 17, y * 19], [x * 19 + 3, y * 27], [x * 24, y * 33]], 5), .6, SEA, { ph: [.2, 1], w: 1.1, taper: .5 }); s.bead(x * 24, y * 33, 1.4, SEA, { ph: 1, w: 1.1, lum: .8 }); }

    // controls
    s.layer(15); root.querySelectorAll('.home div').forEach((el, i) => { const r = ctx.rect(el.querySelector('i')), ok = DEMANDS[i][1], p = s.part({ x: r.x + r.w / 2, y: r.y + r.h / 2, base: 1, dur: .5 }); if (ok) { s.bead(0, 0, 4.6, LAMP + SEA, { w: 1.35, lum: 1.5 }); for (let k = 0; k < 8; k++) s.bead(Math.cos(k / 8 * TAU) * 9.5, Math.sin(k / 8 * TAU) * 9.5, 1, SEA, { ph: k / 8, w: .9, lum: 0 }); } else { P.rival = p; for (let k = 0; k < 9; k++) { if (k % 3 === 2) continue; s.line(ellipse(8.500, 8.5, 5, 0, 0, k / 9 * TAU, (k + .9) / 9 * TAU), 1.1, RED, { w: 1.5 }); } s.bead(0, 0, 3.4, LAMP + RED, { ph: 9, w: 1 }); } });
    const pics = [...root.querySelectorAll('.pod')].map((el, i) => { const q = ctx.rect(el.querySelector('.pic')), id = MUTATIONS[i].id; P['pod_' + id] = pod(s, ctx.rect(el)); return { id, x: q.x + q.w / 2, y: q.y + q.h / 2, k: q.w / 60 }; });
    s.layer(16); for (const { id, x, y, k } of pics) { const p = P['pic_' + id] = s.part({ x, y, scale: k, base: .8, dur: .5 });
      if (id === 'teeth') { const gum = curve([[-32, 8], [-12, 14], [12, 14], [32, 8]], 6); s.tube(gum, 5, MAT.body, { capA: true, capB: true }); [-24, -8, 8, 24].forEach((x, i) => tooth(s, x, 12, 34, -1.57, 4.2, i / 4)); s.bead(0, 10, .1, EMBER, { w: 1.5, lum: 3.4 }); s.on(p); [-16, 0, 16].forEach((x, i) => tooth(s, x, 13, 20, -1.57, 3.2, i / 4)); s.line(gum, 1, RED, { w: 1.4 }); }
      if (id === 'skin') { for (let i = 0; i < 4; i++) { const r = 30 - i * 7.5, a = ellipse(r, r * .84, 40); s.fan(a, i % 2 ? MAT.wine : MAT.body, { ph: i / 4 }); s.line(close(a), 1.1, i === 3 ? BONE : EMBER, { ph: [i / 4, i / 4], w: 1.2 - i * .12 }); } s.bead(0, 0, 3, BONE, { w: 1.2, lum: 2.4 }); }
      if (id === 'eyes') { s.fan(ellipse(28, 28, 44), MAT.wine); s.line(close(ellipse(28, 28, 44)), 1.2, SEA, { w: 1.2 }); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, c = Math.cos(a), d = Math.sin(a); s.line([[c * 16, d * 16], [c * (22 + i % 2 * 3), d * (22 + i % 2 * 3)]], 1, SEA, { w: 1.4 }); } s.bead(-15, 15, .1, SEA, { w: 1.2, lum: 2 }); } }
    s.layer(17); s.on(P.pic_eyes); s.fan(ellipse(14, 14, 36), MAT.pupil); s.bead(-5, -5, 3, BONE, { w: 1.4, lum: .5 }); ctx.chrome(s); ctx.finger(s);
    if (state.pick) extra[state.pick] = 1; engine.load(s); speak();
  }
  // a fan of rays, root at 0,0, opening down and back
  function fin(p, len, n, w) { const rays = Array.from({ length: n }, (_, i) => { const a = .25 + i / (n - 1) * 1.55, l = len * (.72 + .28 * Math.sin(Math.PI * (i / (n - 1) * .8 + .1))); return [Math.cos(a) * l, Math.sin(a) * l]; }), root = rays.map((_, i) => [6 - i * 1.4, i * .6 - 2]); s.on(p); const edge = curve(rays, 5); s.loft(edge.map((_, i) => { const u = i / (edge.length - 1); return [lerp(root[0][0], root[n - 1][0], u), lerp(root[0][1], root[n - 1][1], u)]; }), edge, MAT.fin); rays.forEach((q, i) => { s.line(curve([root[i], [q[0] * .5 + 4, q[1] * .5 - 3], q], 5), .85, i % 2 ? RED : BONE, { ph: [0, .9], w, taper: .5 }); s.bead(q[0], q[1], i % 2 ? 1.6 : 2.2, SEA, { ph: 1, w: w * 1.1, lum: 1.1 }); }); }

  const eyeAt = (names, x, y, sc, lx, ly, wide) => { const [a, b, c] = names.map((n) => P[n]); Object.assign(a, { x, y, scale: sc }); Object.assign(b, { x: x + lx * 5 * sc, y: y + ly * 5 * sc, scale: sc * (1 + wide * .10) }); Object.assign(c, { x: x + lx * 17 * sc, y: y + ly * 17 * sc, scale: sc * (1 + wide * .35) }); };
  function fire(id, t) { const go = (...n) => n.forEach((k) => { P[k].fire2 = P[k].fire; P[k].fire = t; }); if (id === 'jaws') { go('jaw', 'lantern', 'fangs'); snap = 1; } if (id === 'lure') go('rod', 'bulb'); if (id === 'eyes') { go('eye', 'iris', 'pupil', 'eye2', 'iris2'); blink = t; } if (id === 'gills') geo.plumes.forEach((g, i) => { g.p.fire = t + i * .12; }); if (id === 'belly') { go('stomach', 'meal'); } if (id === 'fins') { go('ribbon', 'fin', 'farFin'); beat = 1; } if (id === 'tail') { go('tail', 'body', 'lamps', 'combs'); kick = 1; } }

  function frame(t, dt) {
    const m = ctx.motion, tall = geo.tall; kick *= Math.exp(-dt * 1.3); beat *= Math.exp(-dt * 1.5); snap *= Math.exp(-dt * 2.4); swim += dt * (2.5 + kick * 7) * m; if (t > snapAt) { snapAt = t + 7 + Math.random() * 6; fire('jaws', t); if (m) kick = .6; }
    if (t > (geo.pulse || 0)) { geo.pulse = t + 3.4; for (const k of ['body', 'lamps', 'combs']) { P[k].fire2 = P[k].fire; P[k].fire = t; } P.tail.fire = P.ribbon.fire = t + .5; geo.plumes.forEach((g, i) => { g.p.fire2 = g.p.fire; g.p.fire = t + i * .16; }); }
    if (t > (geo.mealAt || 0)) { geo.mealAt = t + 1.3 + Math.random() * 1.6; P.meal.fire2 = P.meal.fire; P.meal.fire = t; }
    for (const [i, w] of geo.waves.entries()) if (t - w.fire > 5 + i) w.fire = t; for (const k in extra) extra[k] += ((state.pick === k ? 1 : 0) - extra[k]) * Math.min(1, dt * 6);
    const x = ax + (Math.sin(t * .42) * 5 - kick * 12) * S * m, y = ay + Math.sin(t * .8) * 6 * S * m, tilt = Math.sin(t * .8 - .6) * .035 * m - snap * .06, B = s.spines[geo.back];
    // the body follows a curve; the wave of the swim grows towards the tail
    chain(B, x + 26 * S, y - 6 * S, LEN * S, (u) => tilt + (tall ? .10 - 2.35 * u ** 1.1 : .12 - 1.45 * ease(u * 1.05)) + Math.sin(u * 4.6 - swim) * (.10 + .42 * u * u) * (1 + kick) * m);
    const c = Math.cos(tilt), d = Math.sin(tilt), at = (lx, ly) => [x + (c * lx - d * ly) * S, y + (d * lx + c * ly) * S], put = (p, lx, ly, r = 0, k = 1) => { const [X, Y] = at(lx, ly); p.x = X; p.y = Y; p.rot = tilt + r; p.scale = S * k; };
    put(P.head, 0, 0); put(P.cheek, 0, 0); put(P.skinHead, 0, 0); const gape = .10 + .055 * Math.sin(t * 1.15) * m + Math.sin(Math.min(1, snap * 1.05) * Math.PI) * .40; for (const k of ['jaw', 'lantern', 'fangs', 'fangs2']) put(P[k], 10, 16, -gape); P.lantern.base = 1 + .12 * Math.sin(t * 2.1) + snap * .4;
    P.fangs2.show = ease(extra.teeth); P.fangs2.sy = .3 + .7 * extra.teeth; P.skin.show = P.skinHead.show = ease(extra.skin); const wide = extra.eyes;
    // lure
    const L = s.spines[geo.rod], [rx, ry] = at(-14, -62), sway = Math.sin(t * .9) * .12 * m + Math.sin(swim) * .05; chain(L, rx, ry, geo.rodL * S, (u) => tilt - 1.35 - 1.62 * ease(u * 1.02) + sway * u * 2 - .55 * Math.max(0, u - .6)); const [bx, by] = spineAt(L, 1), hang = Math.sin(t * 1.4) * .22 * m; Object.assign(P.bulb, { x: bx - Math.sin(hang) * 10 * S, y: by + 9 * S, rot: hang, scale: S * (1 + .05 * Math.sin(t * 3)) });
    // eyes: on the lure, unless something more interesting touches the water
    const [ex, ey] = at(-24, -48), seen = ctx.pointer.down || t - ctx.pointer.t < 1.6, gx = seen ? ctx.pointer.x : P.bulb.x, gy = seen ? ctx.pointer.y : P.bulb.y, l = Math.hypot(gx - ex, gy - ey) || 1, reach = Math.min(1, l / 40); look.x += ((gx - ex) / l * reach - look.x) * Math.min(1, dt * 6); look.y += ((gy - ey) / l * reach - look.y) * Math.min(1, dt * 6);
    eyeAt(['eye', 'iris', 'pupil'], ex, ey, S * .64 * (1 + wide * .16), look.x, look.y, wide); const [fx, fy] = at(-74, -46); eyeAt(['eye2', 'iris2', 'pupil2'], fx, fy, S * .46 * (1 + wide * .16), look.x, look.y, wide); P.iris.base = .8 + wide * .9; P.iris.rot = t * .03 * m;
    if (t > blink + .3) blink = t + 2 + Math.random() * 4.5; const k = blink - t, now = m && k < 0 && k > -.26 ? (k > -.07 || k < -.19 ? 'lid1' : 'lid2') : 'lid0'; for (const n of ['lid0', 'lid1', 'lid2']) { const p = P[n]; Object.assign(p, { x: ex, y: ey, rot: tilt - .16, scale: S * .655 * (1 + wide * .16), show: n === now ? 1 - (n === 'lid0' ? wide * .999 : 0) : 0 }); }
    // gills breathe, fins row
    for (const [i, g] of geo.plumes.entries()) { const [X, Y] = at(g.x, g.y); chain(s.spines[g.sp], X, Y, g.L * S, (u) => tilt + g.a * (1 + .15 * Math.sin(t * 1.15 + i)) + Math.sin(u * 3 - t * 2.2 + i * .9) * .30 * u * m + u * .45 * (g.a < 0 ? 1 : -1)); }
    const row = Math.sin(t * 1.7) * .22 * m + Math.sin(t * 13) * beat * .5 * m, [px, py, pa] = spineAt(B, .2); Object.assign(P.fin, { x: px - Math.sin(pa) * 24 * S, y: py + Math.cos(pa) * 24 * S, rot: pa + .25 + row, scale: S }); const [qx, qy, qa] = spineAt(B, .13); Object.assign(P.farFin, { x: qx - Math.sin(qa) * 34 * S, y: qy + Math.cos(qa) * 34 * S, rot: qa + .75 - row, scale: S * .9 });
    const [mx, my, ma] = spineAt(B, (.30 * BODY) / LEN), wig = Math.sin(t * 2.3) * .3 * m; Object.assign(P.meal, { x: mx - Math.sin(ma) * 13 * S + Math.sin(t * .9) * 4 * S * m, y: my + Math.cos(ma) * 13 * S, rot: ma + wig, scale: S * 1.2 });
    if (P.rival) P.rival.base = 1.15 + .3 * Math.sin(t * 2.4);
    for (const g of geo.grass) { const y0 = box.y + box.h + 8; chain(s.spines[g.sp], g.x, y0, g.l, (u) => -Math.PI / 2 + Math.sin(t * .8 + g.seed) * .16 * m * (1 + u * 1.5) + (g.x < engine.w / 2 ? .1 : -.12) * u * 2); }
    // whatever moves, wakes the water
    if (m) { for (const u of [.8, .9, 1]) { const [X, Y] = spineAt(B, u); engine.disturb(X, Y, (16 + 12 * (u - .8) * 5 + kick * 16) * S * 1.2, .55 + kick * .7, t); } engine.disturb(P.bulb.x, P.bulb.y + 14 * S, 10, .5, t); const a = P.fin.rot + 1.2; engine.disturb(P.fin.x + Math.cos(a) * 66 * S, P.fin.y + Math.sin(a) * 66 * S, 9, .5, t); }
    if (t - (geo.txt || -1) > .2) { geo.txt = t; const [tx, ty] = spineAt(B, .93), [nx, ny] = spineAt(B, .5), [gx2, gy2] = at(74, -30), [jx, jy] = at(-62, 48), pos = { jaws: [jx, jy], lure: [P.bulb.x, P.bulb.y], eyes: [ex, ey], gills: [gx2, gy2], belly: [mx, my + 14 * S], fins: [nx, ny], tail: [tx, ty] }; for (const id in PARTS) { const q = PARTS[id], w = Math.max(46, q.r * 2 * S), [X, Y] = pos[id]; q.el.style.cssText = `width:${w}px;height:${w}px;left:${clamp(X - box.x - w / 2, 0, box.w - w).toFixed(0)}px;top:${clamp(Y - box.y - w / 2, 0, box.h - w).toFixed(0)}px`; } }
  }
  root.onclick = (e) => { const b = e.target.closest('button'), t = ctx.t; if (!b) return; if (b.dataset.part) { state.sel = b.dataset.part; fire(state.sel, t); speak(); }
    if (b.dataset.pick) { const id = b.dataset.pick; state.pick = state.pick === id ? null : id; for (const x of root.querySelectorAll('.pod')) x.setAttribute('aria-pressed', x.dataset.pick === state.pick); P['pod_' + id].fire = P['pic_' + id].fire = t; for (const n of MUTATIONS) P['pod_' + n.id].sel = state.pick === n.id ? 1 : 0; fire({ teeth: 'jaws', skin: 'tail', eyes: 'eyes' }[id], t);
      const last = root.querySelector('.home > div:last-of-type'), ok = state.pick === 'teeth'; last.className = ok ? 'met' : 'unmet'; last.querySelector('small').textContent = ok ? 'met' : 'not met'; } };
  return { build, frame, leave() { root.onclick = null; }, state };
}
