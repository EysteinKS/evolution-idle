// A piece of the science tree: three sea stacks at dusk. What you know is lit; the rest is still evening.
import * as G from './gfx.js';
import { IDX, DUSK } from './palette.js';
import * as Wd from './world.js';
import { ART, FOLK, FOLK_R, BUBBLE, LOCK, LAMP, BOARDS } from './places.js';
import { EYE, EYE_INK } from './icons.js';
const { TEXT, TINY, BIG } = Wd, TAU = Math.PI * 2;
// id: name, column middle, ledge from and to (on a 120 grid), floor, price, needs, line
const N = {
  fire: ['Fire', 60, 44, 76, 0, 1, [], 'Warm food, warm hands, one burnt shed.'],
  tools: ['Tools', 18, 3, 34, 0, 2, ['fire'], 'The stone was there all along. The idea was not.'],
  herbs: ['Herbs', 102, 87, 118, 0, 3, ['fire'], 'Some heal. Some do not. Now there is a list.'],
  farming: ['Farming', 15, 0, 32, 1, 5, ['tools'], 'Dinner no longer runs away.'],
  word: ['First word', 60, 40, 80, 1, 4, ['fire'], 'It was probably "no".'],
  medicine: ['Medicine', 105, 86, 120, 1, 12, ['herbs'], 'Change one thing about a living creature. Ask first.'],
  maps: ['Maps', 10, 0, 25, 2, 45, ['farming'], 'The world gets smaller. The walks do not.'],
  stories: ['Stories', 40, 26, 54, 2, 18, ['word'], 'Everyone remembers. Closes Counting.'],
  counting: ['Counting', 81, 64, 97, 2, 18, ['word'], 'Everyone agrees. Closes Stories.'],
  glass: ['Glass', 110, 99, 120, 2, 60, ['medicine'], 'Sand, but persuaded.'],
  breeding: ['Breeding', 15, 0, 37, 3, 90, ['maps'], 'Slow gene editing, with feelings.'],
  writing: ['Writing', 60, 46, 75, 3, 70, ['stories|counting'], 'Now arguments outlive their owners.'],
  lenses: ['Lenses', 103, 84, 120, 3, 120, ['glass'], 'Look closer. Something is looking back.'],
  gene: ['Gene editing', 60, 34, 87, 4, 900, ['writing', 'breeding', 'lenses'], 'Rewrite the living. Read it through first.'],
};
const FORK = { stories: 'counting', counting: 'stories' };
// Links: from, to, where the ladder hangs. No x means a bridge.
const LINKS = [['fire', 'tools'], ['fire', 'herbs'], ['fire', 'word', 73], ['tools', 'farming', 29], ['herbs', 'medicine', 90], ['word', 'stories', 47], ['word', 'counting', 73], ['farming', 'maps', 22], ['medicine', 'glass', 101], ['maps', 'breeding', 22], ['glass', 'lenses', 101], ['stories', 'writing', 49], ['counting', 'writing', 71], ['writing', 'gene', 72], ['breeding', 'gene', 35], ['lenses', 'gene', 85]];
export function create() { return { own: new Set(['fire', 'tools', 'herbs', 'word', 'farming']), insight: 37, sel: 'medicine', t0: {}, press: {}, walkers: null }; }
const met = (st, id) => N[id][6].every((n) => n.split('|').some((q) => st.own.has(q)));
const state = (st, id) => (st.own.has(id) ? 'own' : FORK[id] && st.own.has(FORK[id]) ? 'shut' : !met(st, id) ? 'lock' : N[id][5] <= st.insight ? 'buy' : 'near');
const NIGHT = Uint8Array.from(DUSK, (v, k) => (v === IDX['4'] ? IDX['5'] : v === IDX['5'] ? IDX['6'] : v === IDX['6'] ? IDX['7'] : v));

let floors = [], sx = 1;
const X = (x) => Math.round(x * sx);
const SIN = Float32Array.from({ length: 1024 }, (_, k) => Math.sin(k / 1024 * TAU)), sine = (a) => SIN[(a * 162.9746617) & 1023];
let air = null, airAt = -9, glow = null;
function sky(h, t) { // Repainted three times a second: clouds don't need more.
  const S = Wd.S, W = G.W, hor = h - 14, sunX = W * 0.36;
  if (!air || air.length !== W * h) { air = new Uint8Array(W * h); airAt = -9; glow = new Float32Array(W * h); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) glow[y * W + x] = 8.3 - Math.pow(Math.min(1, y / hor), 0.8) * 5.9 - Math.max(0, 1 - Math.hypot((x - sunX) / 1.2, y - hor) / 46) * 1.1; }
  if (Math.abs(t - airAt) > 0.33) { airAt = t;
    for (let y = 0; y < h; y++) { const cloudy = Math.sin(y * 0.21 + 1) + Math.sin(y * 0.083) > 1.1, bend = Math.sin(y * 0.4) * 1.6 + 60, lite = y % 3 === 0 ? -0.9 : 0.55, a = y * 2.4 + t * 1.6 + 90, wide = 10 + (y - hor) * 2.4;
      for (let x = 0; x < W; x++) { const k = y * W + x; let v = glow[k];
        if (y > hor) v = Math.abs(x - sunX) < wide && sine(a + x * 0.35) + sine(x * 0.19 - t + 900) > 0.9 ? 1.2 : 4.6 + (y - hor) * 0.12;
        else if (cloudy && sine((x + t * 0.8) / 23 + bend) + sine(x / 9 + y * 0.3) * 0.25 > 0.55) v += lite;
        const n = v | 0; air[k] = S[Math.max(0, Math.min(8, n - 1 + ((v - n - 0.5) * 2 > G.D2[(y & 1) * 2 + (x & 1)] ? 1 : 0)))]; } } }
  G.P.set(air);
  for (let k = 0; k < 26; k++) { const x = G.hash(k) * G.W | 0, y = 12 + G.hash(k + 50) * h * 0.4 | 0, tw = Math.sin(t * 1.3 + k * 2.1); if (tw > -0.3) G.dot(x, y, tw > 0.7 ? '0' : '4'); }
  // Two moons. Nobody down there finds this strange.
  const mx = G.W - 15, my = 23; G.disc(mx, my, 8.4, 8.4, (x, y, d, dx, dy) => { const q = (dx - 0.52) ** 2 + (dy + 0.34) ** 2; return q > 0.92 ? (d > 0.7 ? '0' : '1') : q > 0.78 ? ((x + y) & 1 ? '3' : null) : null; }); G.disc(G.W - 31, 35, 3.4, 3.4, (x, y, d, dx, dy) => (dx - dy > 0.5 ? '4' : dx < -0.2 ? '1' : '2'));
  G.disc(sunX, hor, 11.4, 11.4, (x, y) => (y > hor ? null : (hor - y) % 4 === 1 && hor - y < 6 ? null : 'w'));
}
function rock(st, h) { // The stacks themselves, narrow behind the ledges.
  for (const [a, b, w] of [[17, 3, 8], [60, 4, 12], [104, 3, 9]]) for (let y = floors[b] + 5; y < h + 6; y++) { const f = (y - floors[b]) / (h - floors[b]), half = w * (0.75 + f * 0.7) * sx + G.hash((y >> 2) + a) * 3; for (let x = Math.round(X(a) - half); x <= X(a) + half; x++) { const e = x - (X(a) - half), q = G.hash((x >> 2) * 7 + (y >> 1) * 131 + a); G.dot(x, y, e < 1 ? '5' : q > 0.86 ? '6' : e > half * 1.45 ? '8' : '7'); } }
}
function ledge(id, s, y, chosen) {
  const n = N[id], a = X(n[2]), b = X(n[3]), lit = s === 'own', top = lit ? 'G' : s === 'buy' ? 'h' : s === 'near' ? 'H' : '6';
  for (let j = 0; j < 9; j++) { const inset = j < 6 ? 0 : (j - 5) * 2 + 1; for (let x = a + inset; x < b - inset; x++) G.dot(x, y + j, j === 0 ? top : j === 1 && ((x * 5 + (x >> 2)) % 7 < 3) ? top : j === 8 ? '8' : j > 6 && ((x + j) & 1) ? '8' : lit ? '7' : '8'); }
  for (let x = a; x < b; x++) if (G.hash(x * 3 + n[4]) > 0.72 && lit) G.dot(x, y - 1, 'g');
  if (chosen) { G.rect(a, y + 8, b - a, 1, 'y'); }
  Wd.textC(TINY, n[0], (a + b) / 2, y + 2, lit ? '0' : s === 'buy' ? 'Y' : s === 'near' ? '1' : '3');
}
function ladder(x, y0, y1, on, next, t) { // y0 is the upper end
  for (let y = y0; y < y1; y++) { if (!on && !next && (y1 - y) % 9 > 6) continue; const c = on ? 'o' : next ? '1' : '6'; G.dot(x - 2, y, c); G.dot(x + 2, y, on ? 'O' : c); if ((y1 - y) % 3 === 1) G.rect(x - 1, y, 3, 1, on ? 'Y' : c); }
}
function bridge(x0, x1, y, on, t) { const w = x1 - x0; for (let x = x0; x < x1; x++) { const f = (x - x0) / w, sag = Math.round(Math.sin(f * Math.PI) * 1.6 + Math.sin(t * 1.4 + x * 0.6) * 0.3); G.dot(x, y + 1 + sag, (x & 1) ? 'o' : 'O'); G.dot(x, y + 2 + sag, 'M'); if (x % 4 === 0) G.rect(x, y - 3 + sag, 1, 4, 'O'); G.dot(x, y - 3 + sag, 'o'); } }

function helix(x, y, h, t, s) { // The big one: a tower that is a molecule.
  const far = s === 'lock', dim = { r: 'u', p: 'V', d: '5', c: '4', y: '6', v: '6', 1: '5', 3: '6' }, c = (k) => IDX[far ? dim[k] : k], w = 9;
  G.pool(x, y - h / 2 - 2, 17 + Math.sin(t * 0.8) * 2, h * 0.62, 0);
  for (let j = 0; j < h; j++) { const a = j * 0.33 + t * 0.9, x1 = Math.sin(a) * w, z = Math.cos(a), Y = y - 3 - j; const put = (X, col, lite) => { G.rect(X - 2, Y, 5, 1, '8'); G.rect(X - 1, Y, 3, 1, c(col)); G.dot(X - 1, Y, c(lite)); };
    const A = Math.round(x + x1), B = Math.round(x - x1); if (z > 0) put(B, 'd', 'c'); else put(A, 'r', 'p');
    if (j % 3 === 1 && Math.abs(x1) > 3) { const l = Math.min(A, B) + 2, r = Math.max(A, B) - 1, m = (l + r) >> 1; G.rect(l, Y, m - l, 1, c('y')); G.rect(m, Y, r - m, 1, c('v')); }
    if (z > 0) put(A, 'r', 'p'); else put(B, 'd', 'c'); }
  G.rect(x - 13, y - 3, 27, 3, '8'); G.rect(x - 12, y - 3, 25, 1, c('1')); G.rect(x - 12, y - 2, 25, 1, c('3'));
  if (s === 'lock') for (let k = 0; k < 5; k++) { const q = (t * 0.25 + k * 0.37) % 1; if (q < 0.5) { const px = x + (G.hash(k * 9 + (t * 0.25 + k * 0.37 | 0)) - 0.5) * 34, py = y - 4 - G.hash(k * 5 + (t * 0.25 + k * 0.37 | 0) * 3) * h; G.dot(px, py, 'w'); if (q > 0.12 && q < 0.35) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) G.dot(px + i, py + j, 'v'); } }
}
// The people. You have met their grandparents.
function walk(st, t, dt, still) {
  if (!st.walkers) st.walkers = ['fire', 'tools', 'herbs', 'farming'].map((at, k) => ({ at, x: X(N[at][1]) + 10 - k * 3, y: floors[N[at][4]], path: [], wait: k * 0.7, dir: 1 }));
  if (!still) for (const w of st.walkers) G.pool(w.x + w.dir * 3, w.y - 3, 6, 5, 0);
  for (const w of st.walkers) {
    if (still) { G.blit(FOLK[0], w.x - 3, w.y - 6); continue; }
    if (w.wait > 0) w.wait -= dt; else if (!w.path.length) { const ways = LINKS.filter(([a, b]) => (a === w.at || b === w.at) && st.own.has(a) && st.own.has(b)); const l = ways[(G.hash((t * 7 | 0) + w.x) * ways.length) | 0]; if (l) { const to = l[0] === w.at ? l[1] : l[0]; if (l[2]) w.path.push([X(l[2]), floors[N[w.at][4]]], [X(l[2]), floors[N[to][4]]]); w.path.push([X(N[to][1]) + (G.hash(t * 13 | 0) - 0.5) * 18, floors[N[to][4]]]); w.next = to; } else w.wait = 1; }
    else { const [tx, ty] = w.path[0], dx = tx - w.x, dy = ty - w.y, sp = 14 * dt; if (Math.abs(dx) > 0.6) { w.x += Math.sign(dx) * Math.min(sp, Math.abs(dx)); w.dir = Math.sign(dx); } else if (Math.abs(dy) > 0.6) w.y += Math.sign(dy) * Math.min(sp * 0.7, Math.abs(dy)); else { w.path.shift(); if (!w.path.length) { w.at = w.next; w.wait = 0.6 + G.hash(t * 3 | 0) * 2.4; } } }
    const f = w.path.length ? (t * 6 | 0) & 1 : 0; G.blit((w.dir < 0 ? FOLK : FOLK_R)[f], w.x - 3, w.y - 6);
  }
}
function tag(x, y, n, gold) { const w = Wd.width(TINY, n) + 4; x = Math.max(0, Math.min(G.W - w, Math.round(x - w / 2))); G.rect(x + 1, y, w - 2, 9, '8'); G.rect(x, y + 1, w, 7, '8'); G.rect(x + 1, y + 1, w - 2, 7, gold ? 'Y' : '6'); if (gold) { G.rect(x + 1, y + 1, w - 2, 1, 'y'); G.rect(x + 1, y + 7, w - 2, 1, 'o'); } Wd.text(TINY, n, x + 2, y + 2, gold ? '8' : '0'); }

export function draw(st, t, dt, still) {
  const L = Wd.layout(false), hits = [], h = L.ground, tall = Math.min(46, 30 + Math.max(0, h - 137) * 0.4) | 0, base = h - 8, top = 12 + tall, press = (id) => t - (st.press[id] ?? -9) < 0.13;
  sx = G.W / 120; floors = [0, 1, 2, 3, 4].map((k) => Math.round(base - (base - top) * k / 4));
  sky(h + 3, t); rock(st, h);
  const s = {}; for (const id of Object.keys(N)) s[id] = state(st, id);
  // Light first: whatever is known throws a warm circle on the evening.
  for (const id of st.own) { const age = Math.min(1, (t - (st.t0[id] ?? -9)) / 1.2), r = (19 + Math.sin(t * 5 + N[id][1]) * 0.7) * age; G.pool(X(N[id][1]), floors[N[id][4]] - 6, r * 1.15, r, 0.35); }
  // The ways between.
  for (const [a, b, lx] of LINKS) { const on = st.own.has(a) && st.own.has(b), next = st.own.has(a) && (s[b] === 'buy' || s[b] === 'near'); if (!lx) { const l = N[a][1] < N[b][1] ? [X(N[a][3]), X(N[b][2])] : [X(N[b][3]), X(N[a][2])]; bridge(l[0], l[1], floors[0], on, t); } }
  for (const id of Object.keys(N)) { const [, cx, , , f] = N[id], x = X(cx), y = floors[f], q = s[id], set = ART[id], sel = st.sel === id;
    if (id === 'gene') helix(x, y, tall - 5, t, q);
    else { const table = q === 'own' || q === 'buy' ? null : q === 'near' ? DUSK : NIGHT; let spr = set[(t * (id === 'fire' ? 9 : 5) | 0) % set.length];
      if (id === 'word') { const lit = table; G.halo(FOLK_R[0], x - 9, y - 6, '8'); G.halo(FOLK[0], x + 4, y - 6, '8'); G.blit(FOLK_R[0], x - 9, y - 6, lit); G.blit(FOLK[(t * 2 | 0) & 1], x + 4, y - 6, lit); if ((t % 3) < 2.2 || still) G.blit(BUBBLE, x - 7, y - 16 + ((t * 3 | 0) & 1), lit); }
      else { const hop = q === 'buy' && !still ? [0, 0, 0, 0, 1, 2, 1, 0][(t * 8 + cx | 0) % 8] : 0, px = Math.round(x - spr.w / 2), py = y - spr.h - hop; if (sel) { G.halo(spr, px, py, '8'); G.halo(spr, px, py, 'w'); } else if (q === 'buy') G.halo(spr, px, py, (t * 2 + cx | 0) & 1 ? 'Y' : 'y'); G.blit(spr, px, py, table); if (q === 'shut' || (FORK[id] === st.sel && s[st.sel] === 'buy' && (still || t % 1.2 < 0.7))) G.blit(BOARDS, x - 7, y - 11); }
    } }
  for (const [a, b, lx] of LINKS) if (lx) { const on = st.own.has(a) && st.own.has(b), next = st.own.has(a) && (s[b] === 'buy' || s[b] === 'near'); ladder(X(lx), floors[N[b][4]] + 8, floors[N[a][4]], on, next, t); }
  for (const id of Object.keys(N)) ledge(id, s[id], floors[N[id][4]], st.sel === id);
  { const x = Math.round((X(54) + X(63)) / 2), y = floors[2] + 1; G.rect(x - 5, y, 10, 7, '8'); Wd.textC(TINY, 'or', x, y + 1, '0'); }
  walk(st, t, dt, still);
  for (const id of Object.keys(N)) { const [n, cx, a, b, f, price] = N[id], y = floors[f], q = s[id], x = X(cx);
    if (q === 'own') G.blit(LAMP, X(a) + 1, y - 7);
    if (q === 'buy' || q === 'near') tag(id === 'gene' ? x : id === 'maps' ? x + 8 : x + 9, y - 9 + (q === 'buy' && !still ? [0, 0, -1, -1][(t * 3 + cx | 0) & 3] : 0), String(price), q === 'buy');
    if (q === 'lock') G.blit(LOCK, id === 'gene' ? x + 14 : x + 5, y - 6);
  }
  Wd.ground(h, 80);
  // Top line.
  G.halo(EYE, 4, 4, '8'); G.blit(EYE, 4, 4); const nx = Wd.text(TEXT, 'Insight', 16, 4, '0', '8'); Wd.text(BIG, String(st.insight), nx + 3, 3, 'y', '8');
  // The panel.
  const n = N[st.sel], q = s[st.sel], can = q === 'buy', label = q === 'own' ? 'Known' : q === 'shut' ? 'Closed' : q === 'lock' ? 'Locked' : 'Learn', price = q === 'buy' || q === 'near' ? String(n[5]) : null, title = n[0]; st.said = [title, n[7]];
  Wd.panel(L, title, n[7], t); const w = Wd.width(TEXT, label) + (price ? 13 + Wd.width(TEXT, price) : 0) + 10;
  Wd.plaque(G.W - w - 4, L.ground + 1, w, 16, label, price, can, press('learn'), EYE_INK, t);
  hits.push({ id: 'learn', name: price ? `${label} ${n[0]} for ${price} insight` : label, x: G.W - w - 4, y: L.ground, w, h: 17, off: !can }, ...Wd.tabs(L, 'science', t, still));
  const WORD = { own: 'known', buy: 'can be learned', near: 'within reach, too expensive', lock: 'locked', shut: 'closed by the other choice' };
  for (const id of Object.keys(N)) { const [name, cx, a, b, f, p] = N[id], y = floors[f], up = id === 'gene' ? tall : Math.min(22, (base - top) / 4 - 7); hits.unshift({ id, name: `${name}, ${WORD[s[id]]}${s[id] === 'buy' || s[id] === 'near' ? `, ${p} insight` : ''}`, x: X(a), y: y - up + 1, w: X(b) - X(a), h: up + 6, on: st.sel === id }); }
  return hits;
}
export function tap(st, id, t) { st.press[id] = t; if (id === 'learn') { if (state(st, st.sel) === 'buy') { st.insight -= N[st.sel][5]; st.own.add(st.sel); st.t0[st.sel] = t; } return; } if (N[id]) st.sel = id; }
