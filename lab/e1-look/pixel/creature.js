// The creature: a hunter that carries its dinner as a lamp.
import * as G from './gfx.js';
import { IDX } from './palette.js';
import * as Wd from './world.js';
import { CHECK, CROSS, DONE } from './icons.js';
const { TEXT, TINY, BIG } = Wd, TAU = Math.PI * 2;
const PARTS = {
  jaws: ['Jaws', 'Lit from within by whatever it ate last.'],
  lure: ['Lure', 'Looks like a small helpless cell. It remembers how.'],
  eyes: ['Large eyes', 'They see everything and approve of little.'],
  gills: ['Gills', 'In through the mouth, out through the neck. Elegant.'],
  fins: ['Fins', 'For steering, stopping and expressing doubt.'],
  tail: ['Strong tail', 'Drifts for hours. Then, very suddenly, does not.'],
};
const MUTATE = [
  { id: 'teeth', name: ['Second row', 'of teeth'], title: 'Second row of teeth', say: 'Rivals think twice.' },
  { id: 'skin', name: ['Thicker', 'skin'], title: 'Thicker skin', say: 'Warmth stays in, opinions stay out.' },
  { id: 'night', name: ['Better', 'night eyes'], title: 'Better night eyes', say: 'Hunts while others sleep.' },
];
export function create() { return { sel: 'teeth', part: null, got: null, hit: {}, press: {}, look: [-0.6, 0.2], blink: 0, bite: -9, lit: 0, flash: -9, ph: 0 }; }
const ease = (k) => k * k * (3 - 2 * k);
const I = (c) => IDX[c];

// ---- The place.
const HILL = [0.5, 0.2, 0.9, 0.35, 0.7, 0.15, 0.6, 0.85, 0.3];
function reef(floor, t, roomy) {
  // Far reef towers, then nearer ones, each a step darker.
  for (let layer = 0; layer < 2; layer++) for (let x = 0; x < G.W; x++) {
    const u = x / 17 + layer * 3.4, k = Math.floor(u), f = u - k, a = HILL[k % 9], b = HILL[(k + 1) % 9], m = f < 0.62 ? a : a + (b - a) * ease((f - 0.62) / 0.38);
    const top = Math.round(floor - (layer ? 7 : 16) - m * (layer ? 15 : 30) * (roomy ? 1.25 : 0.8) + G.hash((x >> 1) + layer * 99) * 1.6);
    for (let y = Math.max(20, top); y < floor + 4; y++) { const c = G.at(x, y), want = layer ? I('5') : I('4'); if (y === top) G.dot(x, y, layer ? '4' : '3'); else if (c < want) G.dot(x, y, y - top < 4 && ((x + y) & 1) ? (layer ? '4' : '3') : want); }
  }
}
function weed(x, floor, h, t, c, lite, phase) { // A ribbon that twists: broad where it faces you, thin where it turns.
  for (let k = 0; k < h; k++) { const f = k / h, X = Math.round(x + Math.sin(t * 0.9 + phase - k * 0.11) * (0.5 + k * 0.09)), turn = Math.sin(k * 0.34 + phase * 2 + t * 0.5), w = Math.max(1, Math.round((2.2 + Math.abs(turn) * 2.4) * (f > 0.7 ? (1 - f) / 0.3 : 1))); G.rect(X - (w >> 1), floor - k, w, 1, c); if (w > 2) G.dot(X - (w >> 1) + (turn > 0 ? 0 : w - 1), floor - k, lite); }
}
const TUBES = [G.sprite(`
...rr......
..rppr..R..
..rprr.rrR.
R..RR..rpR.
rR.20...R..
rR.24..20..
.R.24..24..
20.24..24..
24.24..24.2
24.24.024.2
2424402424.
.2424242424
.4564564564`), G.sprite(`
...........
...........
...rr......
...rR...R..
R..20..rR..
rR.24...R..
.R.24..20..
20.24..24..
24.24..24.2
24.24.024.2
2424402424.
.2424242424
.4564564564`)];
function rival(x, y, t, near) { // Only ever a shape in the distance. That is what makes it a rival.
  const p = G.curve([[-20, 0], [-14, -5], [-4, -7], [2, -13, 1], [5, -6], [14, -2], [23, -8, 1], [20, 0], [24, 7, 1], [13, 3], [2, 7], [-10, 6]]).map(([a, b]) => [x + a, y + b + Math.sin(t * 2 - a * 0.12) * (a + 20) * 0.05]);
  G.fill(p, () => '5', '6'); G.rect(x - 14, y - 2, 2, 1, near ? 'Y' : 'r'); for (let k = 0; k < 4; k++) G.dot(x - 18 + k * 3, y + 2, '2');
}
const SHRIMP = [G.sprite(`
.UUU...
UwvvuU.
UvU8uuU
.U.UvUU
..U.U.U`), G.sprite(`
.UUU...
UwvvuU.
UvU8uuU
..UUvU.
.U.U.UU`)];

// ---- The animal. Points are placed by hand around the middle of the body, head to the left.
const BODY = [[-38, -4], [-36, -10], [-29, -15], [-19, -18], [-6, -17], [8, -12], [20, -7], [30, -4], [35, -3, 1], [35, 3, 1], [28, 5], [18, 9], [6, 14], [-8, 17], [-20, 16], [-18, 8], [-24, 4], [-32, 2], [-38, 0]];
const JAW = [[-12, 5, 1], [-21, 5], [-31, 3], [-40, 0], [-46, -5, 1], [-49, 1], [-48, 9], [-42, 17], [-32, 22], [-21, 21], [-12, 15]];
const SAIL = [[-13, -16, 1], [-11, -25, 1], [-6, -23], [-1, -29, 1], [4, -23], [9, -25, 1], [12, -17], [18, -18, 1], [20, -7, 1]];
const PADDLE = [[-7, 6, 1], [0, 5], [9, 9], [18, 17, 1], [13, 17], [14, 22, 1], [8, 20], [6, 25, 1], [-1, 19], [-7, 12]];
const FLUKE = [[31, -4], [38, -7], [45, -14], [53, -20, 1], [51, -10], [46, 0], [51, 10], [53, 19, 1], [44, 14], [37, 7], [31, 4]];
const BELLY = [[13, 10, 1], [19, 7], [27, 14, 1], [20, 16]];
function beast(cx, cy, t, st, still) {
  const kick = Math.max(0, 1 - (t - (st.hit.tail ?? -9)) / 1.5), open = st.open, thick = st.show === 'skin', night = st.show === 'night', teeth = st.show === 'teeth';
  st.ph += still ? 0 : (2.1 + kick * 9) / 30; const amp = 1 + kick * 0.8;
  const bend = (x) => Math.sin(st.ph - x * 0.055) * Math.max(0, (x + 22) / 60) ** 1.4 * 5.2 * amp + Math.sin(st.ph * 0.5) * 0.8;
  const pose = (pts, f) => G.curve(pts.map((p) => { const [x, y] = f ? f(p[0], p[1]) : p; return [cx + x, cy + y + bend(x), p[2]]; }));
  const spin = (ox, oy, a) => { const c = Math.cos(a), s = Math.sin(a); return (x, y) => [ox + (x - ox) * c - (y - oy) * s, oy + (x - ox) * s + (y - oy) * c]; };
  const fat = (x, y) => (thick ? [x, y * 1.1 + Math.sign(y) * 0.8] : [x, y]);
  const at = (x, y) => [Math.round(cx + x), Math.round(cy + y + bend(x))];
  const rays = (ox, oy, gap, off, near, mid) => { const [X, Y] = at(ox, oy); return (x, y) => { const dx = x - X, dy = y - Y, a = Math.atan2(dy, dx) * gap + off, d = Math.hypot(dx, dy); return d > near * 0.6 && a - Math.floor(a) < 0.26 ? 'R' : d < near ? 'p' : d < mid && !((x + y) & 1) ? 'p' : 'r'; }; };
  const glow = st.glow;
  // Far side first: the other eye, the other paddle.
  const flap = Math.sin(st.ph * 0.9 + 0.8) * 0.22 + Math.max(0, 1 - (t - (st.hit.fins ?? -9)) / 0.9) * Math.sin(t * 16) * 0.5;
  G.fill(pose(PADDLE, (x, y) => { const [a, b] = spin(-5, 8, flap * 0.8 - 0.35)(x, y); return [a - 7, b - 1]; }), () => 'R', 'M');
  eye(...at(-33, -14), 5.4, st, t, true, night);
  // Tail, sail, body.
  const lag = (x, y) => [x + Math.cos(st.ph - 2.6) * Math.abs(y) * 0.1, y];
  G.fill(pose(FLUKE, lag), rays(29, 0, 4.4, 0.5, 14, 17), 'M');
  G.fill(pose(SAIL, (x, y) => [x + (y < -15 ? Math.sin(st.ph - 1.5) * 1.2 : 0), y]), rays(2, 14, 5.6, 0.3, 32, 35), 'M');
  G.fill(pose(BELLY), rays(12, 4, 3.4, 0, 8, 10), 'M');
  G.fill(pose(BODY, fat), (x, y, v, a, b) => {
    const X = x - cx, lite = v * 5.2 + (X > 0 ? X * 0.012 : 0), n = G.band(lite, x, y, 0.5);
    const pale = X < 26 ? 6 - Math.max(0, X) * 0.16 : 0; if (b < pale) return b < 2 ? 'c' : b < pale - 1 || (x & 1) ? 'b' : 'd';
    return n <= 0 ? 'b' : n === 1 ? 'c' : n <= 3 ? 'd' : 'e';
  }, (x, y, v) => (x - cx > 32 && v > 0.1 && v < 0.9 ? 'd' : v < 0.4 ? 'e' : 'f'));
  // Freckles, or armour plates once the skin has thickened.
  if (thick) for (let k = 0; k < 8; k++) { const [x, y] = at(-14 + k * 6, -14 + k * 1.35 - (k < 2 ? 2 : 0)); G.disc(x, y, 3.3, 2.6, (a, b, d) => (d > 0.55 ? 'f' : b < y ? 'a' : 'c')); }
  else for (const [x, y, r] of [[-10, -12, 1], [-3, -13, 1], [-6, -9, 0], [4, -9, 1], [11, -6, 0], [16, -5, 1], [0, -5, 0], [24, -2, 0]]) { const [X, Y] = at(x, y); G.rect(X, Y, 2 + r, 1 + r, 'e'); }
  // A string of small lamps: supper travels from the jaw to the tail.
  const run = t * 5 % 9; for (let k = 0; k < 7; k++) { const [x, y] = at(3 + k * 4.6, 1 + (k > 3 ? 0 : -0.5)); const on = Math.abs(run - k) < 1.1; G.rect(x - 1, y - 1, 3, 3, on ? 'o' : 'f'); G.rect(x - (on ? 1 : 0), y, on ? 3 : 1, 1, on ? 'y' : 'Y'); if (on) G.rect(x, y - 1, 1, 3, 'y'); }
  // Gills.
  const puff = Math.max(0, 1 - (t - (st.hit.gills ?? -9)) / 1.2), breath = Math.max(0, Math.sin(t * 1.5)) + puff * 1.4;
  for (let k = 0; k < 3; k++) for (let j = -5 + k; j <= 6 - k; j++) { const [x, y] = at(-5 + k * 4 + Math.round((36 - j * j) / 14), j - 1); G.dot(x, y, 'f'); G.dot(x + 1, y, breath > 0.35 ? 'r' : 'e'); if (breath > 1 && Math.abs(j) < 4) G.dot(x + 2, y, 'p'); G.dot(x - 1, y, 'c'); }
  // The lantern jaw: skin stretched over ribs like paper, with the light inside.
  const hinge = spin(-14, 8, -open * 0.42), jaw = pose(JAW, hinge);
  G.fill([...G.curve([[-37, -2], [-28, 1], [-15, 2]], false).map(([x, y]) => [cx + x, cy + y + bend(x)]), ...[[-13, 7], [-21, 8], [-31, 6], [-40, 3], [-46, -2]].map(([x, y]) => { const [a, b] = hinge(x, y); return [cx + a, cy + b + bend(a)]; })], (x, y, v) => (v > 0.7 && open > 0.4 ? 'R' : 'M'), '8');
  G.fill(jaw, (x, y, v, a, b) => {
    const X = x - cx, Y = y - cy, dx = X + 32, dy = Y - 11 - open * 6, d = dx * dx / 190 + dy * dy / 74;
    if (a < 3) return a < 2 ? 'c' : 'e';
    const ang = Math.atan2(Y - 6, X + 8), rib = Math.abs((ang * 5.4 % 1 + 1) % 1 - 0.5) > 0.4;
    const n = G.band(d * 2.1 + (1 - glow) * 1.3, x, y, 0.5); return rib ? (n < 1 ? 'Y' : n < 2 ? 'o' : 'O') : 'wyYoO'[Math.max(0, Math.min(4, n))];
  }, (x, y, v) => (v < 0.3 ? 'f' : 'O'));
  // Supper, in silhouette.
  if (st.fed > 0) { const [a, b] = hinge(-33 + Math.sin(t * 1.3) * 3, 11 + Math.cos(t * 1.7) * 2); G.blitC(SHRIMP[(t * 6 | 0) & 1], cx + a, cy + b + bend(-33), G.stain('O')); }
  // Teeth rise from the lower jaw over the upper lip. One is missing. It does not talk about it.
  const fang = (x, y, h, c = 'w') => { const [a, b] = hinge(x, y), [X, Y] = at(a, b); for (let k = 0; k < h; k++) { const w = k < h - 2 ? 1 : 0; G.dot(X, Y - k, c); if (w) G.dot(X + 1, Y - k, c === 'w' ? '0' : '3'); if (k < h - 3) G.dot(X + 2, Y - k, c === 'w' ? '2' : '4'); if (y < -2 && c === 'w') { G.dot(X - 1, Y - k, 'f'); if (k === h - 1) G.dot(X, Y - k - 1, 'f'); } } };
  if (teeth) for (const [x, y, h] of [[-42, -2, 7], [-37, 0, 6], [-30, 2, 5], [-22, 4, 4]]) fang(x, y, h, '2');
  for (const [x, y, h] of [[-45, -4, 6], [-39, -1, 5], [-34, 1, 4], [-26, 3, 4], [-19, 5, 3]]) fang(x, y, h);
  { const [x, y] = at(-36, -6); G.rect(x, y, 1, 2, 'f'); G.rect(x + 2, y - 1, 1, 2, 'f'); } // nostrils
  // Near paddle.
  G.fill(pose(PADDLE, spin(-5, 8, flap)), rays(-9, 5, 4.2, flap * -4.2, 11, 14), 'M');
  eye(...at(-21, -9), 8.4, st, t, false, night);
  // The lure: a stalk, and at the end of it something that looks a lot like where it came from.
  const nod = Math.sin(t * 1.4) * 1.6, fl = Math.max(0, 1 - (t - st.flash) / 0.8), stalk = G.curve([[...at(-17, -17)], [cx - 21, cy - 31], [cx - 36, cy - 35 + nod * 0.4], [cx - 48, cy - 28 + nod]], false, 12);
  for (const [x, y] of stalk) { G.dot(x, y + 1, 'f'); G.dot(x + 1, y, 'f'); } for (const [x, y] of stalk) G.dot(x, y, 'c');
  const lx = Math.round(cx - 49), ly = Math.round(cy - 24 + nod); st.bulb = [lx, ly];
  if (fl > 0 || (t * 0.7 % 1) < 0.5) { const r = 8 + (fl * 10 | 0); for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.39; G.dot(lx + Math.cos(a) * r, ly + Math.sin(a) * r, fl ? 'w' : 'y'); if (fl) G.dot(lx + Math.cos(a) * (r - 2), ly + Math.sin(a) * (r - 2), 'y'); } }
  G.disc(lx, ly, 5.4, 5.4, (x, y, d, a, b) => (d > 0.72 ? 'e' : d > 0.5 ? 'a' : fl ? 'w' : a + b < 0 ? 'a' : 'b')); G.rect(lx, ly, 2, 2, 'u'); G.dot(lx - 2, ly + 1, 'r'); G.dot(lx - 1, ly - 2, 'G');
  // Where the taps go.
  const [ex, ey] = at(-22, -10), [jx, jy] = at(-34, 11), [gx, gy] = at(1, 0), [fx, fy] = at(6, 17), [tx, ty] = at(43, 0);
  return { lure: [lx, ly, 17, 17], eyes: [ex - 2, ey - 1, 26, 17], jaws: [jx + 4, jy, 36, 25], gills: [gx, gy, 16, 16], fins: [fx, fy + 1, 20, 16], tail: [tx - 1, ty, 22, 34] };
}
function eye(x, y, r, st, t, far, night) {
  const hot = t - (st.hit.eyes ?? -9), b = t - st.blink, wide = hot < 0.9;
  G.disc(x, y, r + 1, r + 1, far ? 'f' : 'f');
  G.disc(x, y, r, r, (X, Y, d, dx, dy) => { const s = dx * 0.55 + dy * 0.83; return night ? (d > 0.7 ? 'O' : 'wyYo'[Math.max(0, Math.min(3, G.band(1.1 + s * 1.6, X, Y)))]) : d > 0.78 ? 'u' : 'vvVu'[Math.max(0, Math.min(3, G.band(1.3 + s * 1.7, X, Y)))]; });
  const q = r * 0.4, look = far ? st.far : st.look, px = Math.round(x + look[0] * q), py = Math.round(y + look[1] * q * 0.9), pr = r * (night ? 0.56 : wide ? 0.36 : 0.46);
  G.disc(px, py, pr, pr, '8'); G.rect(px - Math.round(pr * 0.5) - 1, py - Math.round(pr * 0.6), far ? 1 : 2, far ? 1 : 2, 'w'); if (!far) G.dot(px + 1, py + 2, night ? 'O' : 'u');
  const lid = b < 0.07 || (b > 0.2 && b < 0.27) ? 0.6 : b > 0 && b < 0.2 ? 1.05 : wide ? -1 : night ? 0.08 : 0.32, cut = -r + lid * r * 2;
  if (lid >= 0) G.disc(x, y, r + 0.5, r + 0.5, (X, Y) => { const j = Y - y, slope = cut + (X - x) * 0.16; return j < slope - 1 ? (j < slope - 4 ? 'b' : 'c') : j < slope ? 'f' : null; });
}

export function draw(st, t, dt, still) {
  const L = Wd.layout(true), hits = [], strip = 15, floor = L.ground - strip, press = (id) => t - (st.press[id] ?? -9) < 0.13, roomy = L.roomy;
  if (st.t0 === undefined) { st.t0 = t; st.fed = 1; st.open = 0; st.glow = 1; st.far = [0.5, 0.2]; st.prey = [0, 1, 2].map((k) => ({ x: G.hash(k) * 30 - 60, y: G.hash(k + 9) * 20 - 30, k })); }
  st.show = st.got || (st.part ? null : st.sel);
  if (still) st.blink = t - 1; else if (t - st.blink > 3.2 + G.hash(st.blink * 10 | 0) * 3) st.blink = t;
  const surface = 22, mid = surface + (floor - surface) * (roomy ? 0.52 : 0.55);
  const kick = Math.max(0, 1 - (t - (st.hit.tail ?? -9)) / 1.5), cx = Math.round(G.W / 2 - 1 + Math.sin(t * 0.33) * 3 - Math.sin(ease(kick) * Math.PI) * 9), cy = Math.round(mid + 3 + Math.sin(t * 0.7) * 2.4);
  Wd.water(floor + 6, t, 0.7, 4.1, 0.8);
  reef(floor, t, roomy);
  const safe = st.show === 'teeth'; st.away = (st.away ?? 0) + ((safe ? 1 : 0) - (st.away ?? 0)) * 0.05;
  rival(G.W * 0.8 + Math.sin(t * 0.21) * 12 + st.away * 60, floor - (roomy ? 30 : 13) + Math.sin(t * 0.6) * 2, t, false);
  // A shoal, far enough away to be left alone.
  for (let k = 0; k < 7; k++) { const x = ((G.W * 1.3 - t * 3.1 + G.hash(k) * 26) % (G.W * 1.6) + G.W * 1.6) % (G.W * 1.6) - 20, y = surface + 14 + G.hash(k + 20) * 18 + Math.sin(t + k) * 1.5 | 0; G.sink(x | 0, y); G.sink((x | 0) + 1, y); G.sink((x | 0) + 2, y); G.sink((x | 0) + 1, y + 1); G.sink((x | 0) + 4 - ((t * 5 + k | 0) & 1), y - 1); G.sink((x | 0) + 3, y); }
  // Warm vents, and the worms that love them.
  for (const [vx, n] of [[0.8, 0], [0.16, 1]]) { const x = Math.round(vx * G.W); for (let k = 0; k < 9; k++) { const q = (t * 0.32 + k / 9) % 1, y = Math.round(floor - 10 - q * (floor - surface - 12)), X = Math.round(x + Math.sin(q * 9 + k) * (1 + q * 3)); if (q > 0.35) { G.dot(X, y - 1, '0'); G.dot(X - 1, y, '0'); G.dot(X + 1, y, '0'); G.dot(X, y + 1, '1'); } else G.dot(X, y, '1'); } G.blit(TUBES[(t * 0.7 + n * 0.5 | 0) % 5 === 4 ? 1 : 0], x - 5, floor - 11); }
  for (const [x, h, p] of [[0.03, 30, 0], [0.07, 22, 1.4], [0.97, 34, 2.1], [0.72, 14, 0.6]]) weed(Math.round(x * G.W), floor + 2, roomy ? h * 1.4 | 0 : h * 0.8 | 0, t, '6', '5', p);
  // The hunt: small things come to look at the light.
  const bite = t - st.bite; st.open += ((bite < 0.45 ? 1 : bite < 0.6 ? 0 : 0.03 + Math.max(0, Math.sin(t * 0.5)) * 0.08) - st.open) * 0.35; st.glow += ((bite > 0.5 && bite < 2 ? 1.5 : 0.75 + Math.sin(t * 2.3) * 0.12) - st.glow) * 0.12;
  // Its own light on the water.
  { const g = 1 + (st.glow - 0.8) * 0.3; G.pool(cx - 32, cy + 14, 27 * g, 21 * g, 0); G.pool(cx - 49, cy - 24, 13, 13, 0); }
  const zones = beast(cx, cy, t, st, still);
  const mouth = [cx - 45, cy - 3], bulb = st.bulb; let near = null;
  for (const p of st.prey) { if (!p.on) { p.on = 1; p.x = -8 - G.hash(p.k + t) * 26; p.y = bulb[1] - 10 + G.hash(p.k * 3 + t) * 26; p.t = 0; } const gx = bite < 0.45 ? mouth[0] - p.x : bulb[0] - 7 + Math.sin(t * 1.3 + p.k * 2) * 6 - p.x, gy = bite < 0.45 ? mouth[1] - p.y : bulb[1] + Math.cos(t * 1.7 + p.k * 2) * 7 - p.y, sp = still ? 0 : bite < 0.45 ? 0.24 : 0.012; p.x += gx * sp; p.y += gy * sp; if (bite < 0.45 && Math.hypot(gx, gy) < 7) { p.on = 0; continue; } G.blitC(SHRIMP[(t * 6 + p.k | 0) & 1], p.x, p.y); if (!near || p.x > near.x) near = p; }
  if (!still && bite > 7 && near && near.x > bulb[0] - 16) st.bite = t;
  // Eyes: one on supper, one on the neighbours.
  const aim = near && !st.part ? [near.x - cx + 21, near.y - cy + 9] : [-10, 4], far = Math.hypot(...aim) || 1; st.look = st.look.map((v, k) => v + (aim[k] / far - v) * 0.12);
  const rv = t % 9 < 4 ? [0.9, 0.5] : [-0.8, -0.2]; st.far = st.far.map((v, k) => v + (rv[k] - v) * 0.1);
  if (t - (st.hit.gills ?? -9) < 1.4) for (let k = 0; k < 5; k++) { const q = (t - st.hit.gills) / 1.4, X = zones.gills[0] + 4 + k * 3 + q * 12, Y = zones.gills[1] - q * (18 + k * 6); G.dot(X, Y - 1, 'w'); G.dot(X - 1, Y, 'w'); G.dot(X + 1, Y, '0'); G.dot(X, Y + 1, '0'); }
  if (st.part) { const [x, y, w, h] = zones[st.part]; const a = x - w / 2 - 2 | 0, b = y - h / 2 - 2 | 0; for (const [px, sx] of [[a, 1], [a + w + 4, -1]]) for (const [py, sy] of [[b, 1], [b + h + 4, -1]]) for (let k = 0; k < 5; k++) { G.dot(px + k * sx, py, 'w'); G.dot(px, py + k * sy, 'w'); } }
  for (const [x, h, p] of [[0.0, 16, 3], [0.91, 11, 4], [1.0, 20, 5]]) weed(Math.round(x * (G.W - 2)), floor + 3, h, t, '7', '6', p);

  Wd.ground(floor, 40);
  sky(surface, t); hud();
  // What this place asks of a species.
  const y0 = floor + 7; Wd.text(TINY, 'Warm shallows', 6, y0, 'Y'); let x = G.W < 128 ? 4 : 6; const gapN = G.W < 128 ? 2 : 4, needs = [['Climate', true], ['Food', true], ['Rivals', st.got === 'teeth']];
  for (const [n, ok] of needs) { const w = Wd.width(TINY, n); G.rect(x - 1, y0 + 7, 9, 7, ok ? 'H' : 'M'); G.blit(ok ? CHECK : CROSS, x + (ok ? 0 : 1), y0 + 8); x = Wd.text(TINY, n, x + 10, y0 + 8, ok ? 'b' : '2') + gapN; if (!ok && safe) { for (let k = 0; k < 3; k++) G.rect(x + k, y0 + 8 + k, 1, 5 - k * 2, 'y'); if (still || (t * 2 | 0) & 1) { G.rect(x + 4, y0 + 7, 8, 7, 'H'); G.blit(CHECK, x + 5, y0 + 8); } } }
  const said = st.part ? PARTS[st.part] : [MUTATE.find((m) => m.id === st.sel).title, MUTATE.find((m) => m.id === st.sel).say]; st.said = said;
  Wd.panel({ ...L, ground: L.ground + 1 }, ...said, t);
  // Three mutations, one choice.
  const ws = G.W >= 128 ? [44, 36, 42] : [43, 33, 41], gap = Math.floor((G.W - ws[0] - ws[1] - ws[2]) / 4), sp = Math.max(1, gap); let X = Math.round((G.W - ws[0] - ws[1] - ws[2] - sp * 2) / 2);
  MUTATE.forEach((m, k) => { const w = ws[k], y = L.cardY, on = !st.part && st.sel === m.id, d = press(m.id) ? 1 : 0, own = st.got === m.id, shut = st.got && !own; Wd.hollow(X, y + d, w, Wd.CARD_H - 1, !shut, on); G.blitC(ICON[m.id], X + w / 2, y + 8.5 + d, shut ? Wd.DULL : null); if (own) G.blit(DONE, X + w - 10, y + 5); m.name.forEach((n, q) => Wd.textC(TINY, n, X + w / 2 - (G.W < 128 && k === 0 ? 0.5 : 0), y + 14 + q * 6 + d, shut ? '1' : '8')); hits.push({ id: m.id, name: `${m.title}. ${m.say}`, x: X, y: y - 1, w, h: Wd.CARD_H + 1, on }); X += w + sp; });
  if (!st.part) { const done = st.got === st.sel, w = done ? 34 : 38; Wd.plaque(G.W - w - 4, floor - 3, w, 16, done ? 'Grown' : 'Mutate', null, !st.got, press('grow'), undefined, t); hits.push({ id: 'grow', name: done ? 'Grown' : `Mutate: ${said[0]}`, x: G.W - w - 4, y: floor - 4, w, h: 17, off: !!st.got }); }
  hits.push(...Wd.tabs(L, 'creature', t, still));
  for (const id of ['tail', 'fins', 'gills', 'jaws', 'eyes', 'lure']) { const [zx, zy, w, h] = zones[id]; hits.unshift({ id, name: PARTS[id][0], x: zx - w / 2, y: zy - h / 2, w, h, on: st.part === id }); }
  return hits;
}
function sky(y0, t) { // The surface, seen from just below the rim of the world.
  for (let x = 0; x < G.W; x++) { const w = Math.round(Math.sin(x * 0.17 + t * 1.3) * 0.8 + Math.sin(x * 0.07 - t * 0.8) * 1.1); for (let y = 0; y <= y0 + w; y++) G.dot(x, y, y === y0 + w ? 'w' : y > y0 + w - 2 && ((x + (t * 3 | 0)) % 7 < 4) ? '1' : y < 9 ? '0' : y < 11 ? ((x + y) & 1 ? '0' : '1') : '1'); if ((x + (t * 4 | 0)) % 13 < 6) G.dot(x, y0 + w + 2, '0'); }
}
function hud() {
  Wd.text(TEXT, 'Lantern-jawed drifter', 4, 3, '8'); Wd.textR(BIG, '48.2k', G.W - 2, 2, '8');
  const x = Wd.text(TINY, 'Species 14', 4, 13, '7'); G.rect(x + 2, 15, 2, 1, '7'); Wd.text(TINY, 'Hunter', x + 6, 13, 'M'); Wd.textR(TINY, 'Population', G.W - 3, 13, '7');
}
const ICON = {
  teeth: G.sprite(`
ffffffffffffffffff
fccccccccccccccccf
f8w8ww8ww8ww8ww8wf
.f8.8w8.8w8.8w8.8.
.w.w.w.w.w.w.w.w..
8w8w8w8w8w8w8w8w8.
fwwwwwwwwwwwwwwwwf
feeeeeeeeeeeeeeeef
.ffffffffffffffff.`),
  skin: G.sprite(`
.ffff.ffff.ffff.
faabcfaabcfaabcf
fabbcfabbcfabbcf
.fccdffccdffccd.
ffffffffffffffff
faabcfaabcfaabcf
fabbcfabbcfabbcf
.fccdffccdffccd.
..ffff.ffff.fff.`),
  night: G.sprite(`
....OOOOOOO....
..OOyyyyyYYOO..
.OyyY88888YYoO.
OyyY8ww8888YYoO
OyYY8ww8888YYoO
OyYY8888888YYoO
.OYYY88888YYoO.
..OOYYYYYooOO..
....OOOOOOO....`),
};
export function tap(st, id, t) {
  st.press[id] = t; if (id === 'grow') { if (!st.got) { st.got = st.sel; st.blink = t; st.flash = t; st.bite = t + 0.2; } return; }
  if (MUTATE.some((m) => m.id === id)) { st.part = null; st.sel = id; st.blink = t; return; }
  st.part = st.part === id ? null : id; st.hit[id] = t; if (id === 'jaws') st.bite = t; if (id === 'lure') st.flash = t; if (id === 'eyes') st.blink = t + 0.9;
}
