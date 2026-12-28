// Species 14, the lantern-jawed drifter. A hunter that carries sunlight in its jaw and lets a small, friendly lure do the talking.
// Every part is its own sprite on a socket: head, jaw, eyes, gills, fins, tail and lure can be swapped one by one.
import { LIT, JELLY, LIGHT, SKIN, SHADE, FLAT } from './gl.js';
import { Sheet, rng, curve, blob, line, dot, oval, radial, linear, TAU } from './relief.js';
import { common } from './cell.js';

export const PARTS = {
  tail: { name: 'Tail', line: 'Drifts by choice. This is the other choice.' },
  fins: { name: 'Fins', line: 'For steering. Mostly for being looked at.' },
  gills: { name: 'Gills', line: 'Worn on the outside this season.' },
  jaws: { name: 'Jaws', line: 'Swallowed some sunlight once. Kept it for the company.' },
  eyes: { name: 'Eyes', line: 'Have seen everything. Were not impressed.' },
  lure: { name: 'Lure', line: 'Says hello first. The jaws say the rest.' },
};
const BACK = '#4c1f72', SIDE = '#b8347c', LOW = '#ff7f6c', BELLY = '#ffd0a0';
const skin = (g, y0, y1) => linear(g, 0, y0, 0, y1, BACK, '#8a2c80', SIDE, LOW, BELLY);

/** A fin: skin stretched between rays, like a window with its lead. */
function fin(S, name, w, h, rays, cols, o = {}) {
  const n = rays.length, edge = (g, k = 1) => { const [b0, t0] = rays[0]; g.beginPath(); g.moveTo(...b0); g.lineTo(...t0); for (let i = 1; i < n; i++) { const a = rays[i - 1], b = rays[i], mx = (a[1][0] + b[1][0]) / 2, my = (a[1][1] + b[1][1]) / 2, bx = (a[0][0] + b[0][0]) / 2, by = (a[0][1] + b[0][1]) / 2, q = o.dip ?? .14; g.quadraticCurveTo(mx + (bx - mx) * q * 2 * k, my + (by - my) * q * 2 * k, ...b[1]); } g.lineTo(...rays[n - 1][0]); g.closePath(); };
  const ray = (g, wd, c) => rays.forEach(([b, t, c1]) => { const m = c1 || [(b[0] + t[0]) / 2 + (t[1] - b[1]) * .05, (b[1] + t[1]) / 2 - (t[0] - b[0]) * .05]; for (let k = 0; k < 6; k++) { const q = (u) => [(1 - u) ** 2 * b[0] + 2 * u * (1 - u) * m[0] + u * u * t[0], (1 - u) ** 2 * b[1] + 2 * u * (1 - u) * m[1] + u * u * t[1]]; g.lineWidth = wd * (1 - k * .13); g.strokeStyle = c; g.beginPath(); g.moveTo(...q(k / 6)); g.lineTo(...q((k + 1) / 6)); g.stroke(); } });
  const r = rng(w + h), [cx, cy] = o.from || rays[n >> 1][0], R = o.reach || Math.max(w, h) * .95;
  S.add(name, { w, h, res: 2.6, inflate: 3, scales: [[1, .8]], soft: .7, mask: (g) => { edge(g); g.fillStyle = '#fff'; g.fill(); },
    color: (g) => { edge(g); g.fillStyle = radial(g, cx, cy, R, ...cols); g.fill(); g.save(); g.clip();
      for (let i = 0; i < (o.spots ?? 16); i++) { const k = Math.floor(r() * (n - 1)), u = .45 + r() * .5, v = .5 + (r() - .5) * .3, A = rays[k], B = rays[k + 1], P = (q) => [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u], a = P(A), b = P(B); dot(g, a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, 1.6 + r() * 3 * u, o.spot || 'rgba(255,244,170,.75)'); }
      edge(g); g.lineWidth = 5; g.strokeStyle = o.rim || 'rgba(70,16,96,.65)'; g.stroke(); g.restore(); ray(g, 3.6, 'rgba(110,24,70,.55)'); ray(g, 1.9, o.ray || '#ffdca0'); },
    relief: [[(g) => ray(g, 3, '#fff'), .7, 1.5]], glow: (g) => { edge(g); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill(); } });
}
function bake(stage) {
  const S = new Sheet(stage, 2048, 2048), r = rng(5); common(S);
  // ---- trunk, drawn straight; the swimming bends it
  const TOP = [[-108, -30], [-80, -45], [-40, -46], [0, -38], [40, -25], [76, -13], [108, -9]], BOT = [[108, 9], [76, 12], [40, 23], [0, 38], [-40, 47], [-80, 48], [-108, 34]], trunk = [...TOP, ...BOT];
  const bones = (g, k, c) => { for (let i = 0; i < 17; i++) { const x = -88 + i * 11.6, y = -8 + i * .42, q = 4.6 * (1 - i * .034); oval(g, x, y, q * k, q * .86 * k, 0, c); line(g, [[x, y - 2], [x + 5, y - 9 - 9 * (1 - i / 17)], [x + 9, y - 13 - 13 * (1 - i / 17)]], c, 1.7 * k); if (i < 10) line(g, [[x, y + 2], [x + 6, y + 13], [x + 3, y + 30 * (1 - i / 14)]], c, 1.6 * k); } };
  S.add('trunk', { w: 222, h: 108, res: 2.8, dome: 36, pow: .62, inflate: 4, soft: 1, mask: (g) => { blob(g, trunk); g.fill(); },
    color: (g) => { blob(g, trunk); g.fillStyle = skin(g, -46, 44); g.fill(); g.save(); g.clip();
      g.globalAlpha = .55; bones(g, 1, '#ffe3c2'); g.globalAlpha = 1; dot(g, -62, 20, 17, radial(g, -62, 20, 17, 'rgba(255,60,40,.85)', 'rgba(255,60,60,.35)', 'rgba(255,60,60,0)'));
      for (let i = 0; i < 44; i++) { const x = -100 + r() * 200, y = -46 + r() * 26 + Math.max(0, x) * .24; oval(g, x, y, 2.4 + r() * 6, 2 + r() * 3.6, r(), 'rgba(48,12,84,.55)'); }
      for (let i = 0; i < 60; i++) { const x = -100 + r() * 196, y = -4 + r() * 40 * (1 - (x + 100) / 260); dot(g, x, y, .7 + r() * 1.3, 'rgba(255,238,190,.55)'); }
      for (let i = 0; i < 9; i++) { dot(g, -58 + i * 18.5, 9 - i * .5, 4.6 - i * .28, '#7a1f5a'); dot(g, -58 + i * 18.5, 9 - i * .5, 3.3 - i * .2, '#ffe98a'); } g.restore(); },
    relief: [[(g) => { for (let i = 0; i < 9; i++) dot(g, -58 + i * 18.5, 9 - i * .5, 4.4 - i * .28, '#fff'); }, .6, 1.8]], glow: (g) => { for (let i = 0; i < 9; i++) dot(g, -58 + i * 18.5, 9 - i * .5, 5 - i * .28, '#fff'); oval(g, -62, 20, 9, 9, 0, 'rgba(255,255,255,.8)'); } });
  // ---- fins
  const fan = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1), i));
  const hot = ['#ff5a5f', '#ff7a45', '#ffa63c', '#ffd35c'], wine = ['#a5237a', '#e0406e', '#ff7a4a', '#ffc04e'];
  fin(S, 'dorsal', 156, 90, fan(11, (u) => { const x = -64 + u * 116, l = 74 * (u < .22 ? .62 + u * 1.75 : 1 - Math.pow((u - .22) / .78, .8) * .74), a = -1.22 + u * .72; return [[x, 40 - Math.sin(u * 3) * 2], [x + Math.cos(a) * l, 40 + Math.sin(a) * l]]; }), wine, { from: [-10, 48], reach: 92, dip: .15 });
  fin(S, 'caudal', 104, 150, fan(11, (u) => { const a = (u - .5) * 2.35, k = .50 + .50 * Math.pow(Math.abs(u - .5) * 2, 1.35); return [[-44, (u - .5) * 15], [-46 + Math.cos(a * .82) * 104 * k, Math.sin(a) * 80 * Math.min(1, k * 1.05)]]; }), ['#6d1f7c', '#c42f78', '#ff6a50', '#ffb13e', '#ffd86a'], { from: [-46, 0], reach: 104, dip: .1, spots: 22 });
  fin(S, 'pec', 110, 92, fan(9, (u) => { const a = .18 + u * 1.5; return [[-46 + u * 5, -36 + u * 9], [-48 + Math.cos(a) * (100 - u * 26), -38 + Math.sin(a) * (84 - u * 4)]]; }), hot, { from: [-46, -34], reach: 104, dip: .13, spots: 20 });
  fin(S, 'veil', 70, 60, fan(5, (u) => [[-28 + u * 10, -24], [-4 + u * 8 + 24 * (1 - u), 10 + u * 16]]), wine, { from: [-28, -26], reach: 64, dip: .2, spots: 6 });
  // ---- gill plumes
  S.add('plume', { w: 78, h: 34, res: 3, inflate: 2.4, scales: [[1, 1]], soft: .5, color: (g) => { const st = (u) => [-36 + u * 70, 6 - Math.sin(u * 2.4) * 9]; for (let i = 0; i < 24; i++) { const u = .10 + i / 24 * .88, [x, y] = st(u), l = 13 * Math.sin(Math.min(1, u * 1.25 + .18) * Math.PI * .86) + 2.5; for (const d of [-1, 1]) { line(g, [[x, y], [x + l * .34, y + d * l * .55], [x + l * .8, y + d * l * .95]], '#ff4a50', 2.4); line(g, [[x + l * .3, y + d * l * .5], [x + l * .8, y + d * l * .95]], '#ffa08a', 1.1); } } line(g, [0, .25, .5, .75, 1].map(st), '#b01f4e', 4.2); line(g, [0, .25, .5, .75, .95].map(st), '#ff8a7a', 1.5); }, glow: (g) => line(g, [[-36, 6], [0, -3], [34, 1]], '#fff', 9) });
  // ---- head
  const skull = [[-70, 6], [-73, -8], [-62, -25], [-38, -35], [-8, -42], [28, -46], [56, -38], [72, -12], [70, 20], [52, 42], [24, 44], [4, 32], [-20, 20], [-46, 14]];
  S.add('head', { w: 158, h: 104, res: 2.8, dome: 34, pow: .6, inflate: 4, soft: 1, mask: (g) => { blob(g, skull); g.fill(); },
    color: (g) => { blob(g, skull); g.fillStyle = skin(g, -46, 42); g.fill(); g.save(); g.clip();
      for (let i = 0; i < 30; i++) { const x = -60 + r() * 126, y = -44 + r() * 30; oval(g, x, y, 2 + r() * 5, 1.6 + r() * 3, r(), 'rgba(48,12,84,.5)'); }
      for (let i = 0; i < 46; i++) dot(g, -60 + r() * 120, -14 + r() * 46, .7 + r() * 1.2, 'rgba(255,238,190,.6)');
      line(g, [[-70, 8], [-46, 15], [-20, 21], [4, 33]], 'rgba(90,14,60,.95)', 5); line(g, [[-68, 3], [-46, 10], [-20, 16], [2, 27]], 'rgba(255,190,150,.8)', 2.4); // the lip
      oval(g, -60, -10, 3, 1.9, -.5, '#3a0c4c'); oval(g, -51, -15, 2.4, 1.5, -.5, '#3a0c4c');
      line(g, [[52, -34], [66, -8], [60, 22], [42, 40]], 'rgba(80,16,80,.7)', 4.4); line(g, [[49, -34], [62, -8], [56, 21], [40, 38]], 'rgba(255,190,150,.65)', 1.8); g.restore(); },
    relief: [[(g) => { line(g, [[52, -34], [66, -8], [60, 22], [42, 40]], '#fff', 4); line(g, [[-70, 8], [-46, 15], [-20, 21], [4, 33]], '#fff', 4); }, .8, -2.4], [(g) => { oval(g, -60, -10, 3.4, 2.2, -.5, '#fff'); oval(g, -51, -15, 2.8, 1.9, -.5, '#fff'); }, .6, -2]] });
  // ---- the lantern: a lower jaw that is mostly bag
  const jaw = [[36, 20], [22, 22], [-2, 20], [-32, 13], [-62, 1], [-84, -14], [-97, -17], [-103, -2], [-101, 24], [-88, 52], [-62, 73], [-28, 80], [4, 72], [28, 54], [42, 34]];
  S.add('jaw', { w: 156, h: 106, res: 2.8, dome: 44, pow: .6, inflate: 5, soft: 1.1, mask: (g) => { g.translate(30, -31); blob(g, jaw); g.fill(); },
    color: (g) => { g.translate(30, -31); blob(g, jaw); g.fillStyle = radial(g, -34, 40, 92, '#ffc53a', '#ffb02e', '#ff8a34', '#f0593e', '#c43866'); g.fill(); g.save(); g.clip();
      for (const [a, b, c] of [[[-90, 6], [-70, 44], [-30, 74]], [[-60, 6], [-48, 40], [-14, 72]], [[-30, 15], [-22, 42], [6, 66]], [[0, 22], [6, 42], [24, 54]]]) { line(g, [a, b, c], 'rgba(200,60,50,.55)', 2.2); line(g, [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [b[0] - 14, b[1] + 12]], 'rgba(200,60,50,.4)', 1.3); line(g, [b, [b[0] + 14, b[1] + 10]], 'rgba(200,60,50,.4)', 1.2); }
      for (let i = 0; i < 26; i++) dot(g, -96 + r() * 130, 4 + r() * 70, 1 + r() * 2.6, i % 3 ? 'rgba(150,30,70,.35)' : 'rgba(255,246,190,.6)');
      line(g, [[36, 20], [22, 22], [-2, 20], [-32, 13], [-62, 1], [-84, -14], [-97, -17], [-104, -2]], '#8a2458', 13); line(g, [[36, 21], [22, 23], [-2, 21], [-32, 14], [-62, 2], [-84, -13], [-97, -15]], '#ff9c78', 3.4); g.restore(); },
    relief: [[(g) => { g.translate(30, -31); line(g, [[36, 20], [22, 22], [-2, 20], [-32, 13], [-62, 1], [-84, -14], [-97, -17], [-104, -2]], '#fff', 9); }, 1.4, 4]], glow: (g) => { g.translate(30, -31); blob(g, jaw); g.fill(); } });
  S.add('gape', { w: 120, h: 50, res: 2, inflate: -8, color: (g) => { blob(g, [[-56, -4], [-30, -18], [10, -16], [52, 6], [30, 20], [-10, 18], [-44, 10]]); g.fillStyle = '#5a0f3c'; g.fill(); } });
  S.add('tooth', { w: 14, h: 32, res: 4, inflate: 5, soft: .5, color: (g) => { g.beginPath(); g.moveTo(-5.4, 14); g.quadraticCurveTo(-4.6, -4, 1.6, -15); g.quadraticCurveTo(5, -2, 5.4, 14); g.closePath(); g.fillStyle = linear(g, 0, -15, 0, 14, '#fffef0', '#fff3cf', '#ffd3a0'); g.fill(); } });
  // ---- eyes: gold, with the crooked pupil of a cuttlefish
  S.add('socket', { w: 72, h: 72, res: 2.6, dome: 20, pow: .6, inflate: 5, color: (g) => { dot(g, 0, 0, 34, linear(g, 0, -34, 0, 34, BACK, '#7a2a80', '#a43280')); for (let i = 0; i < 14; i++) { const a = -2.8 + r() * 2.6, q = 24 + r() * 8; dot(g, Math.cos(a) * q, Math.sin(a) * q, 1 + r() * 1.6, 'rgba(255,190,150,.45)'); } } });
  S.add('eye', { w: 60, h: 60, res: 4, dome: 24, pow: .56, inflate: 3, color: (g) => { dot(g, 0, 0, 28, '#2a0b3a'); dot(g, 0, 0, 25.4, radial(g, 0, 2, 26, '#fff0a0', '#ffd24a', '#f79a28', '#2fa79a', '#0f5f74')); for (let i = 0; i < 64; i++) { const a = i / 64 * TAU + r() * .06, q = 18 + r() * 6.5; line(g, [[Math.cos(a) * 8, Math.sin(a) * 8], [Math.cos(a + .05) * q, Math.sin(a + .05) * q]], i % 2 ? 'rgba(255,250,200,.5)' : 'rgba(150,60,20,.35)', .8); } g.lineWidth = 1.6; g.strokeStyle = 'rgba(20,50,70,.8)'; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.stroke(); }, glow: (g) => dot(g, 0, 0, 25, '#fff') });
  S.add('pupil', { w: 36, h: 28, res: 4, flat: true, color: (g) => { blob(g, [[-14, -5.4], [-7, -5.8], [0, -4.4], [7, -5.8], [14, -5.4], [16, 0], [13, 5.6], [6, 5.4], [0, 6.4], [-6, 5.4], [-13, 5.6], [-16, 0]]); g.fillStyle = '#1a0626'; g.fill(); } });
  S.add('lid', { w: 66, h: 66, res: 2.6, dome: 22, pow: .6, inflate: 4, color: (g) => { dot(g, 0, 0, 30, linear(g, 0, -30, 0, 30, '#5a2478', '#8a2c80', '#b03a80')); for (let i = 0; i < 12; i++) dot(g, (r() - .5) * 44, -26 + r() * 24, 1 + r() * 2, 'rgba(48,12,84,.5)'); } });
  S.add('lash', { w: 70, h: 8, res: 3, inflate: 3, color: (g) => { line(g, [[-31, 0], [0, 0], [31, 0]], '#ff9f86', 5); } });
  // ---- the lure: a stalk, and at the end of it somebody much nicer
  S.add('stalk', { w: 100, h: 10, res: 2.6, inflate: 5, scales: [[1, 1]], mask: (g) => g.fillRect(-60, -4, 120, 8), color: (g) => { g.fillStyle = linear(g, -50, 0, 50, 0, '#6a2578', '#c23a78', '#ff9a5e'); g.fillRect(-60, -4, 120, 8); for (let i = -48; i < 50; i += 8) { g.fillStyle = 'rgba(60,10,80,.35)'; g.fillRect(i, -4, 2.4, 8); } } });
  const pal = [[-17, 1], [-11, -9], [1, -12], [12, -8], [17, 1], [11, 9], [0, 12], [-11, 9]];
  S.add('pal', { w: 66, h: 40, res: 4, dome: 11, pow: .6, inflate: 3, soft: .5, mask: (g) => { g.translate(-8, 0); blob(g, pal); g.fill(); blob(g, [[14, 0], [26, -9], [35, -11], [31, 0], [35, 11], [26, 8]]); g.fill(); },
    color: (g) => { g.translate(-8, 0); blob(g, [[14, 0], [26, -9], [35, -11], [31, 0], [35, 11], [26, 8]]); g.fillStyle = linear(g, 14, 0, 36, 0, '#ffb02e', '#ff6f8a'); g.fill(); blob(g, pal); g.fillStyle = linear(g, 0, -12, 0, 12, '#ffe45c', '#ffd23a', '#ff9a4a'); g.fill(); for (const x of [2, 8]) line(g, [[x, -9], [x + 3, 0], [x, 9]], 'rgba(255,90,80,.75)', 2.6); dot(g, -7, -3.4, 3.4, '#fff'); dot(g, -7.8, -3.2, 2, '#241032'); line(g, [[-14, 3.6], [-10.6, 5.8], [-7, 4.6]], '#a02a3a', 1.5); }, glow: (g) => dot(g, -8, 0, 12, '#fff') });
  // ---- mutations
  S.add('m_teeth', { w: 92, h: 48, res: 3, inflate: 3, soft: .5, color: (g) => { const t = (x, y, w, h, c) => { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .8, y - h * .5, x + w * .2, y - h); g.quadraticCurveTo(x + w * .9, y - h * .4, x + w, y); g.fillStyle = c; g.fill(); }; for (let i = 0; i < 6; i++) t(-34 + i * 14, 6, 6, 20 + (i % 2) * 6, '#ffc9a4'); line(g, [[-42, 8], [0, 12], [42, 8]], '#8a2458', 9); for (let i = 0; i < 5; i++) t(-28 + i * 14.4, 18, 7, 20 + (i % 2 ? 0 : 7), '#fffbe2'); line(g, [[-44, 18], [0, 22], [44, 18]], '#e0506a', 8); } });
  S.add('m_skin', { w: 92, h: 48, res: 3, inflate: 7, soft: .6, color: (g) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j % 2; i++) { const x = -36 + i * 14.4 + (j % 2) * 7.2, y = -13 + j * 12; oval(g, x, y, 9, 9.4, 0, '#5a1c5e'); oval(g, x, y - 1, 7.6, 7.8, 0, ['#c9508c', '#ee6f72', '#ff9d6a'][j]); } } });
  S.add('m_eyes', { w: 92, h: 48, res: 3, dome: 14, inflate: 3, color: (g) => { for (const x of [-21, 21]) { dot(g, x, 0, 20, '#2a0b3a'); dot(g, x, 0, 17.6, radial(g, x, 0, 18, '#1a0626', '#1a0626', '#3df0c0', '#c8ffb0', '#2aa07a')); dot(g, x, 0, 10, '#1a0626'); } }, glow: (g) => { for (const x of [-21, 21]) dot(g, x, 0, 18, '#fff'); } });
  S.add('plate', { w: 34, h: 26, res: 3, inflate: 3.4, scales: [[1, .8]], soft: .5, color: (g) => { blob(g, [[-14, -9], [-2, -12], [10, -8], [15, 0], [10, 8], [-2, 12], [-14, 9]]); g.fillStyle = linear(g, -14, 0, 15, 0, 'rgba(120,30,90,.95)', 'rgba(236,110,120,.96)', 'rgba(255,190,150,.98)'); g.fill(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(80,16,70,.8)'; g.stroke(); } });
  // ---- neighbours and plants
  S.add('kin', { pad: 18, w: 74, h: 40, res: 1.6, inflate: 8, color: (g) => { blob(g, [[-34, 4], [-30, -6], [-12, -12], [12, -7], [24, -2], [35, -14], [31, 0], [35, 12], [22, 4], [6, 10], [-14, 14], [-28, 14]]); g.fillStyle = '#a34a86'; g.fill(); dot(g, -22, 6, 7, '#ffc24a'); dot(g, -16, -8, 3.4, '#ffe9a0'); } });
  S.add('blade', { w: 200, h: 16, res: 1.6, inflate: 6, scales: [[1, 1]], mask: (g) => { g.beginPath(); g.moveTo(-104, -6); g.quadraticCurveTo(20, -8, 98, 0); g.quadraticCurveTo(20, 8, -104, 6); g.fill(); }, color: (g) => { g.beginPath(); g.moveTo(-104, -6); g.quadraticCurveTo(20, -8, 98, 0); g.quadraticCurveTo(20, 8, -104, 6); g.fillStyle = linear(g, -100, 0, 100, 0, '#0d5a4a', '#2f8a3a', '#a6cf3c', '#f0e06a'); g.fill(); line(g, [[-100, 0], [0, 0], [90, 0]], 'rgba(240,255,170,.5)', 1.4); } });
  S.add('coral', { w: 120, h: 96, res: 2, inflate: 5, scales: [[1, 1]], color: (g) => { const br = (x, y, a, l, w, d) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; line(g, [[x, y], [(x + X) / 2 + (r() - .5) * 5, (y + Y) / 2], [X, Y]], ['#e8566a', '#f3705f', '#ff9a6a', '#ffd19a'][3 - d] || '#e8566a', w); if (d) for (let i = 0; i < 2 + (d > 1); i++) br(X, Y, a + (i - (d > 1 ? 1 : .5)) * .62 + (r() - .5) * .2, l * .76, w * .72, d - 1); }; br(0, 42, -1.57, 24, 12, 3); br(-9, 42, -2.3, 20, 10, 2); br(10, 42, -.8, 20, 10, 2); } });
  S.add('fan', { w: 130, h: 120, res: 2, inflate: 2.6, scales: [[1, 1]], color: (g) => { const br = (x, y, a, l, w, d) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; line(g, [[x, y], [X, Y]], d > 3 ? '#6a2a8a' : d > 1 ? '#9a3fb0' : '#d06ad0', w); if (d) { br(X, Y, a - .30 - r() * .14, l * .84, w * .74, d - 1); br(X, Y, a + .30 + r() * .14, l * .84, w * .74, d - 1); } }; br(0, 60, -1.57, 25, 8, 6); } });
  S.add('brain', { w: 90, h: 56, res: 2, dome: 30, pow: .6, inflate: 4, mask: (g) => { blob(g, [[-42, 26], [-38, -2], [-18, -22], [10, -24], [34, -8], [42, 26]]); g.fill(); }, color: (g) => { blob(g, [[-42, 26], [-38, -2], [-18, -22], [10, -24], [34, -8], [42, 26]]); g.fillStyle = linear(g, 0, -24, 0, 26, '#e6c94a', '#c98a34', '#7a4a3a'); g.fill(); g.save(); g.clip(); for (let i = 0; i < 13; i++) { const p = []; for (let j = 0; j < 9; j++) p.push([-46 + j * 11.5, -26 + i * 5 + Math.sin(j * 1.9 + i * 1.3) * 2.6 + Math.abs(j - 4) * 1.6]); line(g, p, i % 2 ? 'rgba(120,60,30,.55)' : 'rgba(255,240,150,.5)', 1.8); } g.restore(); } });
  return S;
}

export class Creature {
  constructor(stage) { this.st = stage; this.S = bake(stage); this.m = this.S.map; this.t = 0; this.ph = 0; this.fl = {}; this.sel = 'jaws'; for (const k in PARTS) this.fl[k] = 0; this.look = [0, 0]; this.want = [-.7, .2]; this.nextLook = 2; this.open = 0; this.openV = 0; this.dash = 0; this.blink = 0; this.nextBlink = 2.4; this.mut = null; this.mutA = 0; this.gulp = 0; this.sp = new Float32Array(26 * 3); this.pos = {}; const r = rng(3); this.shoal = Array.from({ length: 13 }, () => [r(), r(), r() * TAU, .5 + r() * .7]); this.bits = Array.from({ length: 46 }, () => [r(), r(), .25 + r() * r(), r() * TAU]); this.nextSnap = 5; }
  place(cx, cy, s) { this.cx = cx; this.cy = cy; this.s = s; }
  P(x, y, o) { const c = Math.cos(this.tilt), n = Math.sin(this.tilt); o[0] = this.X + (x * c - y * n) * this.s; o[1] = this.Y + (x * n + y * c) * this.s; return o; }
  touch(k) { this.sel = k; this.fl[k] = 1; if (k === 'jaws') { this.openV = 9; this.gulp = 1; } if (k === 'tail') this.dash = 1; if (k === 'eyes') { this.blink = 1.2; this.want = [0, .1]; this.nextLook = this.t + 1.6; } if (k === 'lure') { this.want = [-.9, -.5]; this.nextLook = this.t + 1.6; } if (k === 'fins') this.fan = 1; }
  update(dt) {
    const t = this.t += dt; this.dash *= Math.exp(-dt * 1.6); this.fan = (this.fan || 0) * Math.exp(-dt * 1.5); this.ph += dt * (2.5 + this.dash * 9); for (const k in this.fl) this.fl[k] *= Math.exp(-dt * 2); this.gulp *= Math.exp(-dt * .9);
    if (t > this.nextLook) { const r = Math.random(); this.want = r < .45 ? [-.85, -.25] : r < .7 ? [0, .15] : [Math.random() * 1.6 - .9, Math.random() * .9 - .45]; this.nextLook = t + 1.4 + Math.random() * 2.6; } for (let i = 0; i < 2; i++) this.look[i] += (this.want[i] - this.look[i]) * (1 - Math.exp(-dt * 9));
    if (t > this.nextBlink) { this.blink = 1; this.nextBlink = t + 2.6 + Math.random() * 3.4; } this.blink = Math.max(0, this.blink - dt * 4.2);
    if (t > this.nextSnap) { this.openV += 5; this.gulp = Math.max(this.gulp, .6); this.nextSnap = t + 6 + Math.random() * 4; } this.openV += (-70 * this.open - 8 * this.openV) * dt; this.open += this.openV * dt; this.mutA += ((this.mut ? 1 : 0) - this.mutA) * (1 - Math.exp(-dt * 6));
    this.X = this.cx + (Math.sin(t * .41) * 5 - this.dash * 20) * this.s; this.Y = this.cy + (Math.sin(t * .83) * 5) * this.s; this.tilt = .05 + Math.sin(t * .83 - .9) * .035 - this.dash * .06;
    // the spine: a wave that grows towards the tail
    const sp = this.sp, N = 25, L = 144 / N; let x = -22, y = 4; for (let i = 0; i <= N; i++) { const u = i / N, a = -.04 - u * .24 + (.10 + this.dash * .16) * (.25 + u * 1.3) * Math.sin(this.ph - u * 2.9) + .30 * u * u * Math.sin(this.ph - 2.6) * .5; sp[i * 3] = x; sp[i * 3 + 1] = y; sp[i * 3 + 2] = a; x += Math.cos(a) * L; y += Math.sin(a) * L; }
  }
  /** Straight trunk coordinates (-108..108) to the bent body. */
  B(x, y, o) { const f = Math.max(0, Math.min(24.999, (x + 108) / 216 * 25)), i = f | 0, u = f - i, s = this.sp, k = i * 3, a = s[k + 2] + (s[k + 5] - s[k + 2]) * u, over = (x + 108) / 216 * 25 - f; const px = s[k] + (s[k + 3] - s[k]) * u + over * 6 * Math.cos(a), py = s[k + 1] + (s[k + 4] - s[k + 1]) * u + over * 6 * Math.sin(a); return this.P(px - Math.sin(a) * y, py + Math.cos(a) * y, o); }
  H(x, y, o) { const a = this.nod = Math.sin(this.t * .83 + .4) * .03 - this.open * .05, c = Math.cos(a), n = Math.sin(a); return this.P(-66 + x * c - y * n, 2 + x * n + y * c, o); }
  water(W, H, floor) {
    const { st, m, t } = this; for (const [x, y, z, a] of this.bits) st.put(m.speck, ((x + t * .006 * z + .01 * Math.sin(t * .4 + a)) % 1) * W, ((y + .004 * t) % 1) * floor, { s: .3 + z * .8, mat: LIGHT, col: [1, .98, .8], alpha: .2 + .4 * z });
    for (const [x, y, a, z] of this.shoal) { const px = (1.15 - ((x * .42 + t * .006 + .02 * Math.sin(t * .3 + a)) % 1.3)) * W, py = this.top + (floor - this.top) * (.05 + y * .20) + Math.sin(t * .7 + a) * 3; st.put(m.kin, px, py, { sx: .26 * z, sy: .26 * z * (1 + .06 * Math.sin(t * 6 + a)), rot: .05 * Math.sin(t + a), lod: .3, fog: .62, alpha: .85 }); }
  }
  weeds(W, floor, front) {
    const { st, m, t } = this, b = (x, y, h, w, a, o) => { const p = []; let X = x, Y = y, an = -1.57 + a; for (let i = 0; i <= 9; i++) { p.push([X, Y, w * Math.min(1.05 - i * .04, .25 + i * .5)]); an += Math.sin(t * .9 + x * .05 - i * .5) * .055 + a * .03; X += Math.cos(an) * h / 9; Y += Math.sin(an) * h / 9; } st.ribbon(m.blade, p, o); };
    if (!front) { const k = Math.min(1, this.s); st.put(m.fan, W * .80, floor - 32 * k, { s: .74 * k, fog: .34, rot: .08 + Math.sin(t * .6) * .02 }); st.put(m.fan, W * .16, floor - 24 * k, { s: .60 * k, fog: .46, rot: -.12 + Math.sin(t * .6 + 1) * .02 }); st.put(m.coral, W * .905, floor - 20 * k, { s: .86 * k, fog: .10 }); st.put(m.brain, W * .73, floor + 1, { s: .56 * k, fog: .20 }); st.put(m.brain, W * .075, floor + 2, { s: .86 * k, fog: .06 }); st.put(m.coral, W * .24, floor - 10 * k, { s: .44 * k, fog: .34, rot: -.1 }); return; }
    [[.985, 98, 9, -.14], [.95, 74, 8, -.05], [1.01, 126, 10, -.2], [.015, 112, 10, .16], [.05, 78, 8, .06], [-.01, 140, 10, .10]].forEach(([x, h, w, a]) => b(W * x, floor + 26, h * this.s, w, a, {}));
  }
  draw() {
    const { st, m, s, t, S } = this, o = [0, 0], tk = this.mut === 'skin' ? this.mutA : 0, night = this.mut === 'eyes' ? this.mutA : 0, SELC = [1, .97, .74];
    const on = (sp, nx, ny, f, opt) => st.bend(sp, nx, ny, (x, y, q) => { f(x, y, o); q[0] = o[0]; q[1] = o[1]; }, opt);
    const halo = (k, sp, nx, ny, f) => { if (this.sel !== k) return; const d = 3.2 * s; for (const [x, y] of [[d, 0], [-d, 0], [0, d], [0, -d]]) st.bend(sp, nx, ny, (X, Y, q) => { f(X, Y, o); q[0] = o[0] + x; q[1] = o[1] + y; }, { mat: SHADE, col: SELC, alpha: .9 }); };
    const part = (k, sp, nx, ny, f, opt) => { halo(k, sp, nx, ny, f); on(sp, nx, ny, f, opt); };
    // far fin
    const flap = (d) => Math.sin(t * 1.9 + d) * (.30 + (this.fan || 0) * .4) + (this.fan || 0) * .2; const pec = (ox, oy, f, k) => (x, y, q) => { const u = (x + 46) / 100, a = .10 + f * (.35 + u * .5), c = Math.cos(a), n = Math.sin(a), X = (x + 46) * k, Y = (y + 36) * k; return this.P(ox + X * c - Y * n, oy + X * n + Y * c, q); };
    on(m.pec, 6, 6, pec(2, 28, flap(-1) + .55, .78), { fog: .22, flash: .05, alpha: .92 });
    // tail, sail, trunk
    const e = 25 * 3, tail = (x, y, q) => { const d = (x + 46) / 100, a = this.sp[e + 2] + (.20 + this.dash * .4) * Math.sin(this.ph - 3.7) * (.3 + d * 1.1), c = Math.cos(a), n = Math.sin(a), X = (x + 48) * .98; return this.P(this.sp[e] - 4 + X * c - y * n, this.sp[e + 1] + X * n + y * c, q); };
    part('tail', m.caudal, 7, 8, tail, { flash: .16 + this.fl.tail * .5 });
    const sail = (x, y, q) => { const h = Math.max(0, 40 - y) / 74; return this.B(x + 10 + h * h * (7 * Math.sin(this.ph - x * .03 - .8)), y - 75 + h * 3 * Math.sin(this.ph * .7 + x * .05) + (x > 0 ? x * .21 : 0) + 2, q); };
    part('fins', m.dorsal, 9, 5, sail, { flash: .14 + this.fl.fins * .5 }); on(m.veil, 4, 4, (x, y, q) => this.B(x + 34 + Math.max(0, y + 24) * .16 * Math.sin(this.ph - 1), y + 44, q), { flash: .12 + this.fl.fins * .5 });
    halo('tail', m.trunk, 1, 1, () => {}); on(m.trunk, 18, 6, (x, y, q) => this.B(x, y * (1 + tk * .07 + .012 * Math.sin(t * 2.2)), q), { flash: .35 + .35 * Math.sin(t * 2.2) + this.dash * .6 });
    if (tk > .02) for (let i = 13; i >= 0; i--) for (let j = 0; j < 4; j++) { const x = -66 + i * 12.4 + (j % 2) * 6.2, q = 1 - (x + 66) / 230, y = (-26 + j * 16) * q + (x + 66) * .02; this.B(x, y, o); st.put(m.plate, o[0], o[1], { s: s * tk * .80 * q, rot: this.sp[Math.max(0, Math.min(24, Math.round((x + 108) / 8.64))) * 3 + 2], col: [[.55, .40, .92], [.82, .52, .92], [1, .78, .86], [1.05, .98, .86]][j] }); }
    // gills
    for (let i = 0; i < 3; i++) { const a = -.98 + i * .50 + Math.sin(t * 1.5 + i * .9) * .10 - this.fl.gills * .3 * (1 - i), f = (x, y, q) => { const X = (x + 36) * (.92 + this.fl.gills * .12), b = a + (x + 36) * .004 * Math.sin(t * 1.7 - x * .04 + i), c = Math.cos(b), n = Math.sin(b); return this.H(48 + X * c - (y - 5) * n, -14 + i * 13 + X * n + (y - 5) * c, q); }; part('gills', m.plume, 6, 2, f, { flash: .10 + .08 * Math.sin(t * 2.2 - .5) + this.fl.gills * .7 }); }
    // far eye, mouth, skull
    const eye = (x, y, k, far) => this.eye(x, y, k, far, night, o);
    if (this.sel === 'eyes') for (const [x, y, k] of [[-28, -42, .80], [16, -38, 1.04]]) { this.H(x, y, o); st.put(m.socket, o[0], o[1], { s: s * k * 1.09, mat: SHADE, col: SELC, alpha: .95 }); }
    eye(-28, -42, .80, true);
    this.H(-22, 24 + this.open * 4, o); st.put(m.gape, o[0], o[1], { s: s, sy: s * (1 + this.open), rot: this.tilt + .28 });
    on(m.head, 8, 6, (x, y, q) => this.H(x * (1 + tk * .02), y * (1 + tk * .03), q), { flash: 0 });
    // the lantern
    const J = (x, y, q, puff = 1) => { const a = -this.open * .55, c = Math.cos(a), n = Math.sin(a), X = x - 26, br = Math.max(0, y - 6) / 74, k = 1 + (.05 * Math.sin(t * 1.25) + this.gulp * .13) * br * puff, Y = (y - 26) * k; return this.H(26 + X * c * (1 + (k - 1) * .5) - Y * n * -1, 26 + X * -n + Y * c, q); }, jf = (x, y, q) => J(x - 30, y + 31, q);
    if (this.mut === 'teeth') this.teeth(J, o, 1, this.mutA);
    halo('jaws', m.jaw, 9, 7, jf); const heat = .30 + .10 * Math.sin(t * 1.25) + this.gulp * .55 + this.fl.jaws * .3; on(m.jaw, 9, 7, jf, { mat: JELLY, fog: .56, ex: 1.2, flash: heat * .55 });
    J(-42, 38, o); st.put(m.glow, o[0], o[1], { s: 2.5 * s * (1 + this.gulp * .3), mat: LIGHT, col: [1, .74, .24], alpha: .55 + heat * .5 });
    for (let i = 0; i < 4; i++) { const a = t * (.5 + i * .11) + i * 1.7; J(-40 + Math.cos(a) * (26 - i * 3), 40 + Math.sin(a * 1.3) * 17, o); st.put(m.glow, o[0], o[1], { s: (.40 + i * .07) * s, mat: LIGHT, col: [1, .95, .7], alpha: .95 }); st.put(m.speck, o[0], o[1], { s: (1.5 + i * .35) * s, mat: LIGHT, col: [1, 1, .9], alpha: 1 }); }
    on(m.jaw, 9, 7, jf, { mat: SKIN, col: [1, .8, .5] }); this.teeth(J, o, 0, 1);
    eye(16, -38, 1.04, false);
    this.lure(o, SELC); part('fins', m.pec, 7, 7, pec(-24, 26, flap(0), .90), { flash: .16 + this.fl.fins * .5, alpha: .95 });
    this.H(-128, -20, o); this.pos.lure = this.tip; this.pos.jaws = [...this.H(-44, 40, o)]; this.pos.eyes = [...this.H(2, -42, o)]; this.pos.gills = [...this.H(78, -26, o)]; this.pos.fins = [...this.P(14, 58, o)]; this.pos.tail = [...tail(4, 0, o)];
  }
  teeth(J, o, row, a) { const { st, m, s } = this; const T = row ? [[-78, -8, .62], [-64, -1, .74], [-48, 6, .60], [-32, 12, .70], [-16, 16, .5]] : [[-93, -14, 1.02], [-81, -9, .56], [-70, -3, .84], [-56, 3, .48], [-42, 9, .70], [-27, 14, .42], [-12, 18, .52], [2, 21, .34]]; for (const [x, y, k] of T) { J(x, y - 9 * k - row * 9 * a, o, 0); st.put(m.tooth, o[0], o[1], { s: s * k * (row ? a * 1.15 : 1), rot: this.tilt + .30 + (x + 50) * .003 + this.open * .5, col: row ? [1, .84, .70] : [1, 1, 1] }); } }
  eye(x, y, k, far, night, o) {
    const { st, m, s, t } = this, R = s * k * (1 + night * .13), rot = this.tilt + this.nod, fog = far ? .10 : 0; this.H(x, y, o); const X = o[0], Y = o[1]; st.put(m.socket, X, Y, { s: R, rot, fog });
    st.put(m.eye, X, Y, { s: R, rot, fog, flash: this.fl.eyes * .2 + night * .5, col: night ? [1 - night * .55, 1, 1 - night * .1] : undefined }); const px = X + this.look[0] * 9.5 * R, py = Y + (this.look[1] * 8 + 2.5) * R; st.put(m.pupil, px, py, { s: R * (.98 + night * .32), rot, mat: FLAT }); if (night > .02) st.put(m.glow, X, Y, { s: R * 1.5, mat: LIGHT, col: [.3, 1, .7], alpha: night * .4 });
    st.put(m.eye, X, Y, { s: R, rot, mat: SKIN, col: [1, .9, .6] }); st.put(m.speck, X + 7.5 * R, Y - 11 * R, { sx: 1.9 * R, sy: 1.5 * R, mat: LIGHT, col: [1, 1, .96], alpha: 1 }); st.put(m.speck, X - 9 * R, Y + 10 * R, { s: .8 * R, mat: LIGHT, col: [1, .95, .8], alpha: .7 });
    // heavy lids. They close when it blinks, and never open all the way.
    const cl = Math.sin(Math.min(1, this.blink) * Math.PI), yl = -9 + cl * 32 + this.look[1] * 5 - night * 9 + (far ? 1 : 0), c = Math.cos(rot), n = Math.sin(rot), sl = far ? -.10 : .16, edge = (x) => yl + sl * x - (x * x) * .0055 * (1 - cl * 1.6); st.bend(m.lid, 8, 8, (x, y, q) => { const Yy = Math.min(y, edge(x)); q[0] = X + (x * c - Yy * n) * R; q[1] = Y + (x * n + Yy * c) * R; }, { fog });
    const p = []; for (let i = 0; i <= 8; i++) { const w = Math.min(29.5, Math.sqrt(Math.max(9, 900 - yl * yl))), x = (i / 8 * 2 - 1) * w, y = edge(x); p.push([X + (x * c - y * n) * R, Y + (x * n + y * c) * R, 5.4 * R]); } st.ribbon(m.lash, p, { fog });
  }
  lure(o, SELC) {
    const { st, m, s, t } = this, p = [], n = 16; let [x, y] = this.H(-6, -56, o), a = -1.75 + this.tilt; const gust = Math.sin(t * .9) * .035; for (let i = 0; i <= n; i++) { const u = i / n; p.push([x, y, (6.4 - u * 3.6) * s]); a -= .088 + u * u * .17 + gust * u + Math.sin(t * 1.7 - u * 4) * .02 + this.dash * .03 * u; x += Math.cos(a) * 7.8 * s; y += Math.sin(a) * 7.8 * s; }
    const sel = this.sel === 'lure', w = Math.sin(t * 5.2) * .16 + Math.sin(t * 1.1) * .16 + this.fl.lure * Math.sin(t * 16) * .4, k = 1.0 * s * (1 + this.fl.lure * .2), X = x + 6 * k * Math.cos(w) - 12 * k * Math.sin(w), Y = y + 11.5 * k; if (sel) { st.ribbon(m.stalk, p.map((q) => [q[0], q[1], q[2] + 4.5 * s]), { mat: SHADE, col: SELC, alpha: .95 }); st.put(m.pal, X, Y, { s: k * 1.16, rot: w, mat: SHADE, col: SELC, alpha: .95 }); } st.ribbon(m.stalk, p, { flash: this.fl.lure * .3 });
    st.put(m.glow, X, Y, { s: 1.4 * s, mat: LIGHT, col: [1, .86, .4], alpha: .5 }); st.bend(m.pal, 6, 2, (x, y, q) => { const b = w + Math.max(0, x + 2) * .030 * Math.sin(t * 9), c = Math.cos(b), n = Math.sin(b); q[0] = X + (x * c - y * n) * k; q[1] = Y + (x * n + y * c) * k; }, { flash: .12 + this.fl.lure * .4 }); this.tip = [X, Y];
  }
}
