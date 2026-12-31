// The cell at work. A drop of sunlight is caught by the chloroplast and handed on; each part changes it and wakes up.
import { LIT, JELLY, LIGHT, BEAM, SKIN, SHADE, FLAT } from './gl.js';
import { Sheet, rng, curve, blob, line, dot, oval, radial, linear, TAU } from './relief.js';

const BODY = [[-158, 14], [-146, -42], [-108, -88], [-54, -112], [-4, -108], [42, -118], [98, -122], [146, -92], [168, -34], [160, 28], [124, 78], [70, 108], [8, 118], [-58, 114], [-116, 96], [-150, 62]];
export const PARTS = {
  chloroplast: { x: 74, y: -66, r: 46, name: 'Chloroplast', line: 'Eats sunlight. Has opinions about shade.' },
  nucleus: { x: -52, y: -38, r: 54, name: 'Nucleus', line: 'Holds the plans. Reads them aloud all day.' },
  mitoA: { x: 104, y: 16, r: 40, name: 'Mitochondrion', line: 'Gets more out of every meal. Never lets you forget it.' },
  mitoB: { x: -88, y: 56, r: 40, name: 'Mitochondrion', line: 'Gets more out of every meal. Never lets you forget it.' },
  ribosomes: { x: 18, y: 14, r: 34, name: 'Ribosomes', line: 'Build whatever the note says. Never read the note.' },
  vacuole: { x: -14, y: 82, r: 32, name: 'Vacuole', line: 'Keeps things. Mostly water. Mostly.' },
  flagellum: { x: -178, y: 34, r: 30, name: 'Flagellum', line: 'Does the travelling. Has never picked the direction.' },
  empty: { x: 58, y: 74, r: 30, name: 'Empty place', line: 'Room for one more. Nobody mentions it.' },
};

const mitoMap = (L, H, k) => (u, v) => [u * L, v * H * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6))) + k * (u * u - .4) * H];
function mito(sheet, name, L, H, k, n, seed) {
  const r = rng(seed), M = mitoMap(L, H, k), I = mitoMap(L - 6, H - 5.5, k);
  const ring = (m) => { const p = []; for (let i = 0; i < 14; i++) p.push(m(-Math.cos(i / 14 * Math.PI) , -1)); for (let i = 0; i < 14; i++) p.push(m(Math.cos(i / 14 * Math.PI), 1)); return p; };
  // the inner membrane: one long line that folds in from both sides
  const fold = []; const step = 1.7 / n, w = step * .27;
  for (let i = 0; i < n; i++) { const u = -.85 + step * (i + .5), d = .12 + r() * .42; fold.push(I(u - w * 1.5, -1), I(u - w, -.5), I(u - w * .8, d - .2), I(u, d), I(u + w * .8, d - .2), I(u + w, -.5), I(u + w * 1.5, -1)); }
  for (let i = 0; i < 4; i++) fold.push(I(Math.min(1, .93 + i * .03), -.5 + i * .33));
  for (let i = n - 1; i >= 1; i--) { const u = -.85 + step * i, d = -(.12 + r() * .4); fold.push(I(u + w * 1.5, 1), I(u + w, .5), I(u + w * .8, d + .2), I(u, d), I(u - w * .8, d + .2), I(u - w, .5), I(u - w * 1.5, 1)); }
  for (let i = 0; i < 4; i++) fold.push(I(-Math.min(1, .93 + i * .03), .5 - i * .33));
  const inner = (g) => { g.beginPath(); curve(g, fold, true); };
  sheet.add(name, { w: L * 2 + 10, h: H * 2.7 + 10, res: 3, dome: H * .95, pow: .65, inflate: 4, soft: .7,
    mask: (g) => { blob(g, ring(M)); g.fill(); },
    color: (g) => {
      blob(g, ring(M)); g.fillStyle = linear(g, 0, -H, 0, H, 'rgba(255,150,96,.86)', 'rgba(240,92,66,.88)', 'rgba(255,132,70,.9)'); g.fill();
      g.save(); g.clip(); inner(g); g.fillStyle = linear(g, 0, -H, 0, H, '#8d1530', '#c42a38', '#a3183a'); g.fill(); g.lineWidth = 3.4; g.strokeStyle = '#f58350'; g.stroke(); g.lineWidth = .9; g.strokeStyle = '#ffd09a'; g.stroke();
      for (let i = 0; i < 26; i++) { const q = I(r() * 1.8 - .9, r() * 1.6 - .8); dot(g, q[0], q[1], .9, 'rgba(255,205,150,.5)'); } g.restore();
      blob(g, ring(M)); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,214,170,.85)'; g.stroke();
    },
    relief: [[(g) => { inner(g); g.lineWidth = 3.4; g.strokeStyle = '#fff'; g.stroke(); }, .9, 1.8]],
    glow: (g) => { inner(g); g.fillStyle = 'rgba(255,255,255,.45)'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff'; g.stroke(); } });
}

export function bakeCell(stage) {
  const S = new Sheet(stage, 2048, 2048), r = rng(7);
  // --- body: jelly with threads and grains in it
  const threads = [], grains = []; for (let i = 0; i < 26; i++) { const a = r() * TAU, b = a + 1.6 + r() * 2.6, k = .93; const P = (t, q) => [Math.cos(t) * 150 * q, Math.sin(t) * 112 * q]; threads.push([P(a, k), P(a + .5 * (r() - .5), .45 + r() * .3), P(b, .4 + r() * .3), P(b, k)]); }
  for (let i = 0; i < 230; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .95; grains.push([Math.cos(a) * 152 * q, Math.sin(a) * 116 * q, .5 + r() * r() * 2.6, r()]); }
  S.add('body', { w: 352, h: 276, res: 2.6, dome: 92, inflate: 9, scales: [[1, .8], [.5, .3]], soft: 1.6,
    mask: (g) => { blob(g, BODY); g.fill(); },
    color: (g) => {
      blob(g, BODY); g.fillStyle = radial(g, 10, 26, 178, '#f7a548', '#f79b44', '#fb9446', '#fb8a4a', '#f47646'); g.fill(); g.save(); g.clip();
      g.globalAlpha = .28; for (const t of threads) line(g, t, '#fff2b8', .8);
      for (const [x, y, q, c] of grains) { g.globalAlpha = .25 + c * .45; dot(g, x, y, q, c > .8 ? '#fff7cf' : c > .4 ? '#e8762f' : '#b9562a'); }
      g.globalAlpha = 1; blob(g, BODY); g.lineWidth = 5; g.strokeStyle = 'rgba(214,92,44,.55)'; g.stroke(); g.lineWidth = 1.7; g.strokeStyle = '#ffe9a8'; g.stroke(); g.restore();
    } });
  // --- nucleus: double skin with pores, thread wound up inside
  const N = 47, coil = []; for (let i = 0; i < 9; i++) { const p = []; let a = r() * TAU, x = Math.cos(a) * 26 * r(), y = Math.sin(a) * 26 * r(); for (let j = 0; j < 9; j++) { a += (r() - .5) * 2.4; x += Math.cos(a) * 9; y += Math.sin(a) * 9; const l = Math.hypot(x, y); if (l > 35) { x *= 35 / l; y *= 35 / l; a += 2; } p.push([x, y]); } coil.push(p); }
  const pores = []; for (let i = 0; i < 46; i++) { const t = i * 2.39996, q = Math.sqrt((i + .5) / 46); pores.push([Math.cos(t) * q * 43, Math.sin(t) * q * 43, q]); }
  S.add('nucleus', { w: N * 2 + 6, h: N * 2 + 6, res: 3, dome: 40, pow: .62, inflate: 5, soft: .8, mask: (g) => dot(g, 0, 0, N, '#fff'),
    color: (g) => {
      dot(g, 0, 0, N, radial(g, 0, 4, N, 'rgba(190,110,214,.93)', 'rgba(150,72,190,.95)', 'rgba(108,44,156,.96)', 'rgba(82,30,132,.97)'));
      coil.forEach((p, i) => { line(g, p, i % 2 ? 'rgba(62,16,104,.55)' : 'rgba(255,170,226,.55)', i % 2 ? 3.4 : 2.2); });
      for (const [x, y, q] of pores) if (q > .55) { const k = Math.sqrt(1 - q * q * .86); g.save(); g.translate(x, y); g.rotate(Math.atan2(y, x)); g.scale(k, 1); g.lineWidth = 1.1; g.strokeStyle = 'rgba(255,205,240,.75)'; g.beginPath(); g.arc(0, 0, 2.5, 0, TAU); g.stroke(); dot(g, 0, 0, 1.3, 'rgba(50,8,86,.9)'); g.restore(); }
      g.lineWidth = 1.4; g.strokeStyle = 'rgba(236,160,232,.7)'; g.beginPath(); g.arc(0, 0, N - 1, 0, TAU); g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(255,190,240,.5)'; g.beginPath(); g.arc(0, 0, N - 5, 0, TAU); g.stroke();
    },
    relief: [[(g) => { for (const [x, y, q] of pores) if (q > .55) dot(g, x, y, 2.8, '#fff'); }, .8, -1.6]], glow: (g) => coil.forEach((p) => line(g, p, '#fff', 3)) });
  S.add('nucleolus', { w: 36, h: 36, res: 4, inflate: 15, color: (g) => { blob(g, [[-15, -2], [-9, -13], [4, -15], [14, -7], [15, 6], [6, 15], [-8, 13]]); g.fillStyle = radial(g, -3, -4, 20, '#5a1660', '#34083f', '#230530'); g.fill(); for (let i = 0; i < 16; i++) dot(g, (r() - .5) * 20, (r() - .5) * 20, 1 + r(), 'rgba(255,150,214,.35)'); }, glow: (g) => dot(g, 0, 0, 13, '#fff') });
  // --- rough ER: folded sheets hugging the nucleus, with the ribosomes on it
  const er = [0, 1, 2].map((k) => { const p = []; for (let i = 0; i <= 9; i++) { const a = -.62 + i / 9 * 1.75, q = 60 + k * 12.5 + Math.sin(i * 1.9 + k * 1.1) * 3.6; p.push([Math.cos(a) * q - 52, Math.sin(a) * q - 38]); } return p; });
  const loops = (g, w, c) => { for (const p of er) line(g, p, c, w); line(g, [er[0][9], [er[0][9][0] - 3, er[0][9][1] + 6], er[1][9]], c, w); line(g, [er[1][0], [er[1][0][0] + 8, er[1][0][1] - 6], er[2][0]], c, w); };
  S.add('er', { w: 200, h: 200, res: 2.6, inflate: 4, scales: [[1, 1]], soft: .6, mask: (g) => loops(g, 7.5, '#fff'), color: (g) => { loops(g, 8, 'rgba(255,176,196,.80)'); loops(g, 4.6, 'rgba(214,86,132,.85)'); loops(g, 1.2, 'rgba(255,214,220,.8)'); }, glow: (g) => loops(g, 5, '#fff') });
  const seats = []; er.forEach((p, k) => p.forEach((q, i) => { if (i % 2 === (k + 1) % 2 && i > 0 && i < 9) seats.push([q[0] + (r() - .5) * 2, q[1] + (r() - .5) * 2, r() * 6]); })); S.seats = seats;
  S.add('ribo', { w: 18, h: 18, res: 5, inflate: 5, soft: .5, color: (g) => { blob(g, [[-7, 1], [-4, -2], [4, -2], [7, 1], [5, 6], [0, 8], [-5, 6]]); g.fillStyle = '#ffe1a8'; g.fill(); blob(g, [[-5.4, -3], [-3, -7], [2, -7.4], [5.6, -4.2], [3, -2.2], [-2, -2]]); g.fillStyle = '#ee4f7e'; g.fill(); }, glow: (g) => dot(g, 0, 0, 7, '#fff') });
  mito(S, 'mitoA', 45, 21, .34, 6, 3); mito(S, 'mitoB', 43, 22, -.3, 6, 11);
  // --- chloroplast: stacks of discs, joined by thin sheets
  const lens = (a, b, k) => { const p = []; for (let i = 0; i < 24; i++) { const t = i / 24 * TAU; p.push([Math.cos(t) * a, Math.sin(t) * b * (1 - .16 * Math.cos(t) * Math.cos(t)) + k * (Math.cos(t) ** 2 - .4)]); } return p; };
  const stacks = [[-34, 0, 4], [-18, -8, 5], [-17, 13, 4], [0, -2, 7], [18, -10, 5], [19, 12, 4], [35, -1, 4]], discs = [];
  for (const [x, y, n] of stacks) for (let i = 0; i < n; i++) discs.push([x + (i % 2 ? .8 : -.6), y - 3 + (i - (n - 1) / 2) * 4.3, 7.6]);
  S.add('chloro', { w: 116, h: 78, res: 3, dome: 26, inflate: 5, soft: .6, mask: (g) => { blob(g, lens(54, 34, -4)); g.fill(); },
    color: (g) => {
      blob(g, lens(54, 34, -4)); g.fillStyle = 'rgba(196,232,92,.88)'; g.fill(); blob(g, lens(49.5, 29.5, -4)); g.fillStyle = radial(g, 0, 0, 52, '#8ed03e', '#58ad34', '#328a34'); g.fill();
      g.strokeStyle = '#2c7d35'; for (const [a, b] of [[0, 1], [1, 3], [3, 4], [4, 6], [0, 2], [2, 3], [3, 5], [5, 6]]) for (const d of [-2.5, 2]) line(g, [[stacks[a][0], stacks[a][1] - 3 + d], [(stacks[a][0] + stacks[b][0]) / 2, (stacks[a][1] + stacks[b][1]) / 2 - 1 + d], [stacks[b][0], stacks[b][1] - 3 + d]], 'rgba(28,110,48,.85)', 1.5);
      for (const [x, y, w] of discs) { oval(g, x, y + .9, w, 2.5, 0, '#0f4f26'); oval(g, x, y, w, 2.1, 0, '#24863a'); oval(g, x, y - .5, w * .80, .9, 0, '#74c944'); }
      oval(g, 9, 21, 5, 3, .2, '#f4f6d0'); oval(g, -31, 13, 3.6, 2.2, -.3, '#f4f6d0');
      blob(g, lens(54, 34, -4)); g.lineWidth = 1.4; g.strokeStyle = 'rgba(244,255,190,.9)'; g.stroke();
    },
    relief: [[(g) => { for (const [x, y, w] of discs) oval(g, x, y - .4, w, 1.7, 0, '#fff'); }, .5, 1.5]], glow: (g) => { for (const [x, y, w] of discs) oval(g, x, y, w, 2.2, 0, '#fff'); } });
  // --- vacuole
  S.add('vacuole', { w: 74, h: 66, res: 3, dome: 28, pow: .6, inflate: 5, soft: 1, color: (g) => { blob(g, [[-34, -4], [-24, -25], [2, -31], [27, -23], [35, 0], [24, 24], [-2, 30], [-26, 22]]); g.fillStyle = '#bff0ff'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#f2ffff'; g.stroke(); }, glow: (g) => dot(g, 0, 0, 30, 'rgba(255,255,255,.5)') });
  const kept = [[-14, 10, 4.6, '#ff7fa6'], [-3, 15, 5.4, '#ffd36b'], [9, 12, 4.4, '#b98cff'], [17, 6, 3.4, '#ff9b5c'], [2, 6, 3.6, '#8fe07a']]; kept.forEach(([, , q, c], i) => S.add('kept' + i, { w: q * 2 + 2, h: q * 2 + 2, res: 4, inflate: q, color: (g) => { blob(g, [[-q, 0], [-q * .6, -q * .8], [q * .3, -q], [q, -q * .2], [q * .7, q * .7], [-q * .3, q]]); g.fillStyle = c; g.fill(); } })); S.kept = kept;
  // --- the empty place: a hollow, not a thing
  S.add('empty', { w: 70, h: 62, res: 3, inflate: -16, scales: [[1, .8], [.4, .5]], mask: (g) => { oval(g, 0, 0, 31, 27, 0, '#fff'); }, color: (g) => { oval(g, 0, 0, 31, 27, 0, 'rgba(122,52,24,.42)'); g.setLineDash([6.4, 6.2]); g.lineWidth = 2.4; g.strokeStyle = '#fff3c4'; g.beginPath(); g.ellipse(0, 0, 30, 26, 0, 0, TAU); g.stroke(); g.setLineDash([]); g.lineWidth = 3; line(g, [[-7, 0], [7, 0]], '#fff3c4', 3); line(g, [[0, -7], [0, 7]], '#fff3c4', 3); } });
  // --- flagellum and its motor
  S.add('whip', { w: 120, h: 14, res: 3, inflate: 7, scales: [[1, 1]], mask: (g) => { g.fillStyle = '#fff'; g.fillRect(-70, -6, 140, 12); }, color: (g) => { g.fillStyle = linear(g, 0, -6, 0, 6, '#ffe79a', '#ffb34a', '#f08a3c'); g.fillRect(-70, -6, 140, 12); for (let i = -60; i < 62; i += 5) { g.fillStyle = 'rgba(150,60,20,.28)'; g.fillRect(i, -6, 1.6, 12); } }, glow: (g) => { g.fillStyle = '#fff'; g.fillRect(-70, -3, 140, 6); } });
  S.add('motor', { w: 34, h: 30, res: 4, inflate: 6, soft: .5, color: (g) => { for (const [x, h, c] of [[9, 12, '#c4562e'], [3, 10, '#ffbe68'], [-3, 8, '#c4562e'], [-9, 6, '#ffbe68']]) { oval(g, x, 0, 3.4, h, 0, c); } }, glow: (g) => oval(g, 0, 0, 10, 9, 0, '#fff') });
  // --- hair on the skin, lit from behind
  S.add('hair', { w: 40, h: 6, res: 2, flat: true, color: (g) => { for (let i = 0; i < 3; i++) { g.fillStyle = linear(g, -20, 0, 20, 0, 'rgba(255,255,255,.5)', 'rgba(255,255,255,.35)', 'rgba(255,255,255,.05)'); g.fillRect(-24, -3 + i, 48, 6 - i * 2); } } });
  // neighbours, far off
  S.add('diatom', { pad: 18, w: 150, h: 34, res: 1.5, inflate: 8, color: (g) => { for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(214,190,84,.9)'; g.beginPath(); g.roundRect(-70 + i * 20, -11 + (i % 2) * 3, 18, 20, 5); g.fill(); g.fillStyle = 'rgba(120,140,40,.9)'; g.fillRect(-66 + i * 20, -5 + (i % 2) * 3, 10, 9); } } });
  S.add('star', { pad: 18, w: 110, h: 110, res: 1.5, inflate: 12, color: (g) => { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; line(g, [[0, 0], [Math.cos(a) * 52, Math.sin(a) * 52]], 'rgba(255,240,190,.8)', 1.6); } dot(g, 0, 0, 18, 'rgba(255,190,120,.95)'); g.lineWidth = 2; g.strokeStyle = 'rgba(255,240,200,.9)'; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.stroke(); } });
  S.add('copepod', { pad: 18, w: 130, h: 74, res: 1.5, inflate: 14, color: (g) => { g.fillStyle = 'rgba(240,150,110,.95)'; blob(g, [[-30, 0], [-18, -15], [10, -16], [30, -6], [34, 2], [18, 13], [-10, 14]]); g.fill(); line(g, [[-26, -6], [-34, -26], [-10, -34], [30, -32]], 'rgba(255,190,150,.9)', 2.4); line(g, [[-26, 4], [-36, 22], [-14, 32], [24, 30]], 'rgba(255,190,150,.9)', 2.4); line(g, [[32, 0], [50, 4], [60, -4]], 'rgba(255,170,130,.9)', 4); line(g, [[50, 4], [60, 10]], 'rgba(255,170,130,.9)', 3); dot(g, -20, -4, 3.4, '#8a1f2c'); } });
  extras(S, r); common(S); return S;
}
/** Parts for sale. They float in their buttons and move into the cell when bought. */
function extras(S, r) {
  S.add('lysosome', { w: 58, h: 54, res: 3, dome: 20, pow: .6, inflate: 4, soft: .7, mask: (g) => { blob(g, [[-25, 0], [-19, -17], [0, -24], [19, -18], [26, 0], [17, 18], [-2, 23], [-20, 16]]); g.fill(); },
    color: (g) => { blob(g, [[-25, 0], [-19, -17], [0, -24], [19, -18], [26, 0], [17, 18], [-2, 23], [-20, 16]]); g.fillStyle = radial(g, 0, 0, 28, 'rgba(214,64,140,.9)', 'rgba(232,84,150,.88)', 'rgba(255,140,180,.9)'); g.fill(); g.lineWidth = 1.8; g.strokeStyle = '#ffd3e2'; g.stroke();
      // half-eaten things, and the small scissors that eat them
      blob(g, [[-13, -3], [-5, -10], [3, -6], [0, 2], [-8, 5]]); g.fillStyle = '#7ec25a'; g.fill(); line(g, [[-10, -3], [-2, -5]], '#2d6d33', 1.4); line(g, [[-8, 1], [-1, -1]], '#2d6d33', 1.4); blob(g, [[5, 4], [12, 2], [14, 9], [7, 12]]); g.fillStyle = '#ff9c5c'; g.fill();
      for (let i = 0; i < 17; i++) { const a = r() * TAU, q = 6 + r() * 13; g.save(); g.translate(Math.cos(a) * q, Math.sin(a) * q * .9); g.rotate(r() * TAU); g.beginPath(); g.arc(0, 0, 2.6, .5, TAU - .5); g.lineTo(0, 0); g.fillStyle = '#ffe9a6'; g.fill(); g.restore(); } }, glow: (g) => dot(g, 0, 0, 20, 'rgba(255,255,255,.7)') });
  const sacs = [[-15, 17, 3.4], [-8, 22, 3.8], [0, 25, 4.1], [8, 23, 3.8], [15.5, 17, 3.2]];
  const sac = (g, w, c) => { for (const [y, l, h] of sacs) { g.beginPath(); g.moveTo(-l, y - 5); g.quadraticCurveTo(0, y + 7, l, y - 5); g.lineWidth = h * 2 * w; g.strokeStyle = c; g.stroke(); dot(g, -l, y - 5, h * 1.12 * w, c); dot(g, l, y - 5, h * 1.12 * w, c); } };
  S.add('golgi', { w: 72, h: 60, res: 3, inflate: 4, scales: [[1, 1]], soft: .6, mask: (g) => { sac(g, 1, '#fff'); for (const [x, y, q] of [[-27, 12, 4], [28, 6, 3.6], [24, 18, 4.2], [-30, -4, 3]]) dot(g, x, y, q, '#fff'); },
    color: (g) => { sac(g, 1.10, '#a83a18'); sac(g, .86, '#ffd995'); sac(g, .50, '#ee7a3a'); sac(g, .16, '#ffe3b0'); for (const [x, y, q] of [[-27, 12, 4], [28, 6, 3.6], [24, 18, 4.2], [-30, -4, 3]]) { dot(g, x, y, q, '#a83a18'); dot(g, x, y, q * .8, '#ffd995'); dot(g, x, y, q * .45, '#ee7a3a'); } }, glow: (g) => sac(g, .8, '#fff') });
  // two barrels of nine triplets at right angles, one seen from the end
  const wheel = (g, k, c) => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; for (let j = 0; j < 3; j++) dot(g, -14 + Math.cos(a + j * .22) * (9.5 + j * 2.7), 2 + Math.sin(a + j * .22) * (9.5 + j * 2.7), 2 * k, c); } };
  const rods = (g, k, c) => { for (let i = 0; i < 5; i++) line(g, [[9, -14 + i * 6.6], [28, -10 + i * 6]], c, 4.6 * k); };
  S.add('centriole', { w: 66, h: 48, res: 3, inflate: 3, scales: [[1, 1]], soft: .5, mask: (g) => { wheel(g, 1.1, '#fff'); rods(g, 1.05, '#fff'); }, color: (g) => { dot(g, -14, 2, 12, 'rgba(190,215,255,.4)'); wheel(g, 1.12, '#8fb0ff'); wheel(g, .62, '#f2f7ff'); rods(g, 1.05, '#8fb0ff'); rods(g, .5, '#f2f7ff'); }, glow: (g) => { wheel(g, 1, '#fff'); rods(g, 1, '#fff'); } });
}
/** Light and small stuff every screen uses. */
export function common(S) {
  S.add('glow', { w: 64, h: 64, res: 2, flat: true, color: (g) => { g.fillStyle = radial(g, 0, 0, 32, 'rgba(255,255,255,1)', 'rgba(255,255,255,.42)', 'rgba(255,255,255,.14)', 'rgba(255,255,255,.03)', 'rgba(255,255,255,0)'); g.fillRect(-32, -32, 64, 64); } });
  S.add('trail', { w: 60, h: 10, res: 2, flat: true, color: (g) => { for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(255,255,255,${.12 + i * .1})`; g.fillRect(-40, -5 + i, 80, 10 - i * 2); } } });
  S.add('beam', { w: 60, h: 60, res: 1, flat: true, color: (g) => { for (let x = -30; x < 30; x++) { const a = Math.pow(Math.cos(x / 30 * Math.PI / 2), 1.4); g.fillStyle = linear(g, 0, -30, 0, 30, `rgba(255,255,255,${a})`, `rgba(255,255,255,${a * .55})`, `rgba(255,255,255,${a * .2})`, 'rgba(255,255,255,0)'); g.fillRect(x, -30, 1.02, 60); } } });
  S.add('dusk', { w: 8, h: 120, res: 1, flat: true, color: (g) => { g.fillStyle = linear(g, 0, -60, 0, 60, 'rgba(255,255,255,0)', 'rgba(255,255,255,.34)', 'rgba(255,255,255,.86)', 'rgba(255,255,255,.96)', 'rgba(255,255,255,.98)'); g.fillRect(-20, -60, 40, 130); } });
  S.add('bokeh', { w: 32, h: 32, res: 2, flat: true, color: (g) => { dot(g, 0, 0, 14, 'rgba(255,255,255,.35)'); g.lineWidth = 1.8; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(0, 0, 13.4, 0, TAU); g.stroke(); } });
  S.add('speck', { w: 8, h: 8, res: 3, pad: 22, flat: true, color: (g) => { g.fillStyle = radial(g, 0, 0, 4, 'rgba(255,255,255,1)', 'rgba(255,255,255,.6)', 'rgba(255,255,255,0)'); g.fillRect(-4, -4, 8, 8); } });
  const hex = (g, q, c) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .52; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = q * .3; g.stroke(); g.fill(); };
  S.add('sugar', { w: 24, h: 24, res: 5, inflate: 7, soft: .4, color: (g) => { hex(g, 8.6, '#b4470c'); hex(g, 7, '#ffc21f'); hex(g, 4, '#fff6bd'); } });
  S.add('spark', { w: 24, h: 24, res: 5, inflate: 4, soft: .4, color: (g) => { for (const [x, q] of [[-6.5, 3.2], [0, 3.2], [6.4, 4.4]]) dot(g, x, 0, q + 1.3, '#a02a12'); for (const [x, q, c] of [[-6.5, 3.2, '#ff8a3c'], [0, 3.2, '#ffb43c'], [6.4, 4.4, '#fff0a8']]) dot(g, x, 0, q, c); } });
  S.add('note', { w: 44, h: 14, res: 4, inflate: 2, scales: [[1, 1]], soft: .4, color: (g) => { const p = []; for (let i = 0; i <= 12; i++) p.push([-19 + i * 3.2, Math.sin(i * 1.05) * 3]); line(g, p, '#ff8fe0', 3); g.lineWidth = 1.3; for (const [x, y] of p) { g.strokeStyle = '#ffe0f6'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 4.4); g.stroke(); } } });
  S.add('bead', { w: 26, h: 24, res: 5, inflate: 3.4, scales: [[1, 1]], soft: .4, color: (g) => { [[-8, 2], [-4.6, -3.4], [1, -5.4], [6, -2], [4.4, 3.6], [-1, 3], [0, 8], [6, 8.4]].forEach(([x, y], i) => dot(g, x, y, 3.4, ['#ffd36b', '#ff8fb0', '#c79bff', '#ffd36b'][i % 4])); } });
}

// ------------------------------------------------------------------ the living cell
const SEL = [1, .90, .50], GOLD = [1, .78, .30], PINK = [1, .5, .8], ROSE = [1, .66, .42];
export class Cell {
  constructor(stage) {
    this.st = stage; this.S = bakeCell(stage); this.m = this.S.map; this.t = 0; this.flash = {}; this.jump = {}; this.squash = { x: 0, v: 0 }; this.beat = 0; this.go = []; this.waves = []; this.next = .2; this.turn = 0; this.gaze = [0, 0, 0]; this.beads = 3; this.sel = 'mitoA';
    for (const k in PARTS) { this.flash[k] = 0; this.jump[k] = { x: 0, v: 0 }; } this.riboWave = 9; this.queue = []; this.onEnergy = () => {};
    const r = rng(21); this.motes = Array.from({ length: 64 }, () => [r(), r(), .25 + r() * r() * 1.2, r() * TAU, r()]);
    this.hairs = []; const P = BODY, n = P.length; for (let i = 0; i < 190; i++) { const f = i / 190 * n, k = Math.floor(f), u = f - k, q = (j) => P[(k + j + n) % n], c = (j) => { const [a, b, d, e] = [q(-1)[j], q(0)[j], q(1)[j], q(2)[j]]; return b + .5 * u * (d - a + u * (2 * a - 5 * b + 4 * d - e + u * (3 * (b - d) + e - a))); }; this.hairs.push([c(0), c(1), 8 + r() * r() * 14, r() * TAU]); }
    this.hairs.forEach((h, i) => { const a = this.hairs[(i + 1) % 190], b = this.hairs[(i + 189) % 190], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy); h.push(dy / l, -dx / l); });
  }
  /** Start in the middle of the work, not before it. */
  warm() { for (let i = 0; i < 150; i++) this.update(.04); this.gaze[0] = 12; }
  place(cx, cy, s, k = 1) { this.cx = cx; this.cy = cy; this.s = s; this.k = k; }
  /** From the cell's own coordinates to the screen, with all the wobble. */
  P(x, y, o = [0, 0]) {
    const t = this.t, r = Math.hypot(x, y) / 150 + 1e-4, a = Math.atan2(y, x), q = this.squash.x;
    const k = 1 + r * r * (.020 * Math.sin(2 * a + t * .9) + .013 * Math.sin(3 * a - t * .7) + .008 * Math.sin(5 * a + t * 1.3)); let X = x * k * (1 + q * .5), Y = y * k * (1 - q * .6);
    for (const w of this.waves) { const dx = x - w[0], dy = y - w[1], d = Math.hypot(dx, dy) + 1, g = Math.exp(-(((d - w[2] * 170) / 34) ** 2)) * w[3] * 7 / d; X += dx * g; Y += dy * g; }
    const lean = this.lean || 0, c = Math.cos(lean), n = Math.sin(lean); o[0] = this.cx + (X * c - Y * n) * this.s + Math.sin(t * .31) * 4 * this.s; o[1] = this.cy + (X * n + Y * c * this.k) * this.s + Math.sin(t * .53) * 5 * this.s; return o;
  }
  fire(k, f = 1) { this.flash[k] = Math.max(this.flash[k], f); this.jump[k].v += 5.5 * f; const p = PARTS[k]; this.waves.push([p.x, p.y, 0, .5 * f]); }
  after(d, f) { this.queue.push([this.t + d, f]); }
  send(kind, a, b, dur, then, side = 1) { const A = PARTS[a] || a, B = PARTS[b] || b, dx = B.x - A.x, dy = B.y - A.y; this.go.push({ kind, x0: A.x, y0: A.y, x1: B.x, y1: B.y, cx: (A.x + B.x) / 2 - dy * .26 * side, cy: (A.y + B.y) / 2 + dx * .26 * side, s: 0, dur, then }); }
  // The engine: light -> sugar -> sparks -> note and beads -> store.
  catchLight(k) { this.charge = 1; this.after(.75, () => { this.fire('chloroplast'); this.send('sugar', { x: PARTS.chloroplast.x - 6, y: PARTS.chloroplast.y + 6 }, k, k === 'mitoA' ? 1.25 : 2.1, () => this.burn(k), k === 'mitoA' ? -1 : 1); }); }
  burn(k) { this.fire(k, 1.25); this.after(.28, () => { this.send('spark', k, 'ribosomes', .95, () => this.build(), k === 'mitoA' ? 1 : -1); }); this.after(.45, () => this.send('spark', k, 'nucleus', 1.15, () => this.read(), 1)); if (k === 'mitoB') this.after(.36, () => this.send('spark', k, { x: -146, y: 26 }, .8, () => this.whip(), -1)); else this.after(.6, () => this.send('spark', k, { x: -146, y: 26 }, 2.1, () => this.whip(), 1)); }
  read() { this.fire('nucleus', .9); this.after(.3, () => this.send('note', 'nucleus', 'ribosomes', .9, () => this.build(), -1)); }
  build() { if (this.t - (this.built || -9) < 1.1) { this.riboWave = Math.min(this.riboWave, 1); return; } this.built = this.t; this.flash.ribosomes = 1; this.riboWave = 0; this.after(.7, () => this.send('bead', 'ribosomes', 'vacuole', 1, () => this.store(), 1)); if (this.seated) this.after(1, () => this.send('spark', 'ribosomes', 'empty', .8, () => this.fire('empty', 1), -1)); }
  store() { this.fire('vacuole', .8); this.beads = 3 + (this.beads - 2) % 3; this.onEnergy(); }
  whip() { this.flash.flagellum = 1; this.beat = 1; this.squash.v += 1.4; }
  touch(k) { this.sel = k; this.gazeAt = k; this.gazeT = this.t; if (k === 'chloroplast') this.catchLight('mitoA'); else if (k === 'mitoA' || k === 'mitoB') this.burn(k); else if (k === 'nucleus') this.read(); else if (k === 'ribosomes') this.build(); else if (k === 'vacuole') this.store(); else if (k === 'flagellum') this.whip(); else this.fire(k, .8); this.squash.v += .5; }
  seat(name) { this.seated = name; this.fire('empty', 1.4); this.squash.v += 2; }
  update(dt) {
    const t = this.t += dt; if (t > this.next) { this.next = t + 2.9; this.catchLight(this.turn++ % 2 ? 'mitoB' : 'mitoA'); }
    this.queue = this.queue.filter(([w, f]) => w > t || (f(), false));
    for (const k in this.flash) { this.flash[k] *= Math.exp(-dt * 2.3); const j = this.jump[k]; j.v += (-90 * j.x - 7 * j.v) * dt; j.x += j.v * dt; }
    this.charge = Math.max(0, (this.charge || 0) - dt * .55); this.riboWave += dt * 1.6; this.beat *= Math.exp(-dt * .9);
    const q = this.squash; q.v += (-60 * q.x - 5 * q.v) * dt; q.x += q.v * dt * .2; for (const w of this.waves) { w[2] += dt * 1.1; w[3] *= Math.exp(-dt * 1.8); } this.waves = this.waves.filter((w) => w[3] > .02);
    this.lean = Math.sin(t * .27) * .035 - .02; this.phase = (this.phase || 0) + dt * (3 + this.beat * 9);
    for (const g of this.go) g.s += dt / g.dur; const done = this.go.filter((g) => g.s >= 1); this.go = this.go.filter((g) => g.s < 1); done.forEach((g) => g.then());
    // the nucleus looks at whatever is on the move, or at what you touched
    let gx = 20, gy = 10; const f = this.go.find((g) => g.kind !== 'bead') || this.go[0]; if (this.gazeAt && t - this.gazeT < 1.8) { gx = PARTS[this.gazeAt].x; gy = PARTS[this.gazeAt].y; } else if (f) [gx, gy] = path(f, f.s); const n = PARTS.nucleus, dx = gx - n.x, dy = gy - n.y, l = Math.hypot(dx, dy) + 40, k = 1 - Math.exp(-dt * 5); this.gaze[0] += (dx / l * 19 - this.gaze[0]) * k; this.gaze[1] += (dy / l * 19 - this.gaze[1]) * k;
  }
  water(W, H, floor) { // everything adrift in the open water, behind and before the cell
    const { st, m, t } = this; for (const [x, y, z, a, c] of this.motes) { const px = ((x + t * .004 * z + .012 * Math.sin(t * .3 + a)) % 1) * W, py = ((y + t * .0035 * (c > .5 ? 1 : -.6) + 1) % 1) * H, w = .5 + .5 * Math.sin(t * 1.3 + a); if (z < .95) st.put(m.speck, px, py, { s: .25 + z * .7, mat: LIGHT, col: [1, .97, .72], alpha: (.25 + .55 * w) * (1 - py / H * .55) }); }
    st.put(m.diatom, W * .15 + Math.sin(t * .1) * 14, H * .155, { s: .40, rot: .5 + Math.sin(t * .2) * .08, lod: .42, fog: .45, alpha: .85 });
    st.put(m.copepod, W * .90 - 30 * Math.sin(t * .13), floor - 66 + Math.sin(t * .5) * 5, { s: .46, rot: -.25 + Math.sin(t * .5) * .1, lod: .42, fog: .45, alpha: .85 });
    st.put(m.star, W * .10, floor - 26 + Math.sin(t * .35) * 4, { s: .5, rot: t * .05, lod: .42, fog: .5, alpha: .8 }); st.put(m.diatom, W * .62 + Math.sin(t * .1) * 9, floor - 78, { s: .3, rot: -.5 + Math.sin(t * .15) * .1, lod: .6, fog: .7, alpha: .5 });
  }
  draw() {
    const { st, m, s, t } = this, o = [0, 0], P = (x, y) => this.P(x, y, o), bend = (sp, nx, ny, opt) => st.bend(sp, nx, ny, (x, y, q) => { P(x, y); q[0] = o[0]; q[1] = o[1]; }, opt);
    // coloured light that has passed through the body
    const reach = Math.max(120, (this.floor - 40 - this.cy) / s - 40), beam = (x, y, w, h, col, a) => { h = Math.min(h, reach * 1.25); P(x, y); st.put(m.beam, o[0] - h * .10, o[1] + h * .5 * s, { sx: w * s / 60, sy: h * s / 60, rot: .08, mat: BEAM, col, alpha: a, flash: o[0], sel: o[1] }); };
    P(-10, 70); st.put(m.beam, o[0] - 14 * s, o[1] + 150 * s, { sx: 6 * s, sy: 5.4 * s, rot: .06, mat: SHADE, col: [0, .10, .16], alpha: .62 });
    beam(0, 60, 330, 330, [1, .42, .06], .55); beam(82, 60, 120, 350, [.14, 1, .10], 1.05 + this.flash.chloroplast * .3); beam(-46, 60, 120, 340, [.60, .10, 1], 1.2 + this.flash.nucleus * .4); beam(-98, 64, 74, 280, [1, .12, .10], .85 + this.flash.mitoB * .22); beam(122, 52, 74, 300, [1, .16, .06], .72 + this.flash.mitoA * .22);
    this.selA = .92; this.tail(o);
    st.put(m.glow, this.cx, this.cy, { sx: 7.4 * s, sy: 6 * s, mat: LIGHT, col: [1, .62, .22], alpha: .22 });
    this.fuzz(o, false);
    bend(m.body, 18, 14, { mat: JELLY, fog: .80, ex: 1 });
    // sunlight landing in the chloroplast
    const J = (k) => this.jump[k].x, part = (k, sp, rot, opt = {}) => { const p = PARTS[k]; P(p.x, p.y); const b = J(k), br = 1 + .012 * Math.sin(t * 1.7 + p.x); const q = { rot: rot + Math.sin(t * .6 + p.x) * .035, sx: s * br * (1 + b * .30), sy: s * br * (1 - b * .24), flash: this.flash[k], ...opt }, S = m[sp || k]; if (this.sel === k && opt.mat !== SKIN) { const g = 5.5 * s; st.put(S, o[0], o[1], { ...q, sx: q.sx + g / S.w * 2 * (1 + .1 * Math.sin(t * 4)), sy: q.sy + g / S.h * 2 * (1 + .1 * Math.sin(t * 4)), mat: SHADE, col: SEL, alpha: this.selA }); } st.put(S, o[0], o[1], q); };
    const shade = (k, w, h) => { const p = PARTS[k]; P(p.x - 5, p.y + 9); st.put(m.glow, o[0], o[1], { sx: w * s / 30, sy: h * s / 30, mat: SHADE, col: [.42, .12, .03], alpha: .5 }); };
    shade('nucleus', 60, 56); shade('chloroplast', 64, 44); shade('mitoA', 54, 30); shade('mitoB', 52, 30);
    if (this.sel === 'ribosomes') for (const [x, y] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) st.bend(m.er, 6, 6, (X, Y, q) => { P(X, Y); q[0] = o[0] + x * 1.6 * s; q[1] = o[1] + y * 1.6 * s; }, { mat: SHADE, col: SEL, alpha: this.selA });
    bend(m.er, 6, 6, { flash: this.flash.ribosomes * .5 });
    part('nucleus', 'nucleus', 0); { const p = PARTS.nucleus; P(p.x + this.gaze[0], p.y + this.gaze[1]); const b = J('nucleus'), bl = 1 - .85 * Math.max(0, 1 - Math.abs((t % 7.3) - .12) / .12); st.put(m.nucleolus, o[0], o[1], { sx: s * (1.12 + b * .4), sy: s * (1.12 - b * .3) * bl, flash: this.flash.nucleus * .4 }); }
    this.S.seats.forEach(([x, y, a], i) => { P(x, y); const w = Math.max(0, 1 - Math.abs(this.riboWave * 9 - i * .55 - 1) * .8), hop = this.sel === 'ribosomes' ? .12 : 0; st.put(m.ribo, o[0], o[1] - w * 5 * s, { s: s * (.92 + w * .55 + hop), rot: a + Math.sin(t * .8 + a) * .2 + w, flash: w * .15 }); });
    if (this.seated) { part('empty', this.seated, .05, { s: 1 }); } else part('empty', 'empty', 0, { ex: .8, alpha: .94 });
    // vacuole: a window of clear water with the day's savings in it
    { const p = PARTS.vacuole; part('vacuole', 'vacuole', 0, { mat: JELLY, fog: .16, ex: 2.6, col: [1, 1, 1] }); this.S.kept.slice(0, this.beads).forEach(([x, y], i) => { P(p.x + x + Math.sin(t * .5 + i) * 1.6, p.y + y - 2 + Math.cos(t * .6 + i * 2) * 1.4); st.put(m['kept' + i], o[0], o[1], { s: s * 1.05, rot: t * .1 + i }); }); part('vacuole', 'vacuole', 0, { mat: SKIN }); }
    part('mitoB', 'mitoB', -.30); part('mitoA', 'mitoA', .72); part('chloroplast', 'chloro', .16, { flash: this.flash.chloroplast * .8 + this.charge * .6 });
    { const p = PARTS.chloroplast; P(p.x, p.y); const c = Math.sin(Math.min(1, this.charge * 1.2) * Math.PI) * .9 + .16; st.put(m.glow, o[0], o[1], { sx: 2.6 * s, sy: 1.8 * s, mat: LIGHT, col: [.8, 1, .25], alpha: c * .24 }); }
    for (const g of this.go) this.traveller(g, o);
    bend(m.body, 18, 14, { mat: SKIN, col: [1, .86, .55] });
    this.fuzz(o, true);
  }
  traveller(g, o) {
    const { st, m, s } = this, e = ease(g.s), tr = [], col = { sugar: GOLD, spark: ROSE, note: PINK, bead: [1, .8, .5] }[g.kind]; const n = 9; for (let i = 0; i < n; i++) { const [x, y] = path(g, Math.max(0, e - .30 * (1 - i / (n - 1)))); this.P(x, y, o); tr.push([o[0], o[1], (2 + 10 * i / n) * s, i / n]); }
    st.ribbon(m.trail, tr, { mat: LIGHT, col, alpha: .62 }); const [x, y] = path(g, e), [x2, y2] = path(g, Math.min(1, e + .02)); this.P(x, y, o); const X = o[0], Y = o[1]; this.P(x2, y2, o); const rot = Math.atan2(o[1] - Y, o[0] - X), pop = 1 + .5 * Math.exp(-g.s * 9);
    st.put(m.glow, X, Y, { s: .95 * s * pop, mat: LIGHT, col, alpha: .75 }); st.put(m[g.kind], X, Y, { s: s * pop * (g.kind === 'sugar' ? 1.3 : 1.15), rot: g.kind === 'sugar' ? this.t * 2 : rot, mat: FLAT });
  }
  fuzz(o, front) { // fine hair that gives way to the water
    const { st, m, s, t } = this; let i = 0; for (const [x, y, l, a, nx, ny] of this.hairs) { if ((i++ % 4 === 0) !== front) continue; this.P(x * .985, y * .985, o); const w = Math.sin(t * 1.5 + x * .035 + y * .03) * .42 + Math.sin(t * .8 + a) * .2, L = l * (front ? .8 : 1.25) * s, up = .5 - .5 * ny, p = []; let an = Math.atan2(ny, nx) + w * .3, X = o[0], Y = o[1];
      for (let j = 0; j < 4; j++) { p.push([X, Y, (2.1 - j * .5) * s, 1 - j * .22]); an += w * .32 + .14 * (nx * .4 + .3); X += Math.cos(an) * L / 3; Y += Math.sin(an) * L / 3; }
      st.ribbon(m.hair, p, { mat: LIGHT, col: [1, .82 + .12 * up, .46 + .34 * up], alpha: (front ? .22 : .30) + .5 * up }); }
  }
  tail(o) { // a slow curl, with a wave running out along it
    const { st, m, s, t } = this, p = [], n = 54, amp = (6.5 + this.beat * 7) * s; this.P(-150, 34, o); const x0 = o[0], y0 = o[1], room = Math.max(.5, Math.min(1.1, x0 / 34)); let x = x0 + 8 * s, y = y0 - 2 * s, a = 2.75;
    for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(this.phase - u * 11) * amp * Math.min(1, u * 2) * (.6 + u * .8); p.push([x - Math.sin(a) * w, y + Math.cos(a) * w, (12.5 * (1 - u) ** .8 + 2.6) * s, 1]); a -= a > 1.2 ? .105 / (.5 + .5 * room) : .012 * Math.sin(t * .4 + u * 3); const L = Math.min(5.4 * s, Math.max(24, this.floor - 58 - y0) / 43); x += Math.cos(a) * L * (a > 2 ? room : 1); y += Math.sin(a) * L; }
    if (this.sel === 'flagellum') st.ribbon(m.whip, p.map((q) => [q[0], q[1], q[2] + 6 * s]), { mat: SHADE, col: SEL, alpha: this.selA });
    st.ribbon(m.whip, p, { flash: this.flash.flagellum * .8 });
    st.put(m.motor, x0 + 3 * s, y0, { s: s * (1 + this.flash.flagellum * .15), rot: Math.PI - .4, flash: this.flash.flagellum });
  }
}
const ease = (s) => s * s * (3 - 2 * s) * .6 + s * .4;
function path(g, u) { const a = 1 - u; return [a * a * g.x0 + 2 * a * u * g.cx + u * u * g.x1, a * a * g.y0 + 2 * a * u * g.cy + u * u * g.y1]; }
