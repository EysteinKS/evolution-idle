// The unlock trees: where every node goes, how it is drawn, touch, and the panel at the bottom.
// The rules come in through `api`. Nothing here knows what a node does.
import * as Mo from './motion.js?v=b6c934c';
import * as pics from './art.js?v=b6c934c';

const P = 112, Q = 106;                       // room for one node with its name, in world units (1 unit = 1 px at zoom 1)
const SIZE = { small: 26, card: 33, key: 39 };
const WASH = { F: '#f98f36', T: '#f4799b', C: '#9b90f4', B: '#4cbf97', '': '#b9c5c8' };
const DEEP = { F: '#a84300', T: '#b01a52', C: '#4636b4', B: '#08614a', '': '#475467' };
const INK = '#17161c', PAPER = '#fcfcfa', EDGE = '#c4c8c4', ACT = '#ffd43a', LIGHT = '#fcfcfa', PALE = '#d5d9d5';
const MOOD = { rings: '#fcfcfa', branches: '#17161c', web: '#17161c' };
const TAU = Math.PI * 2, { min, max, abs, hypot, round, floor, ceil, sin, cos, exp } = Math;
const clamp = (v, a, b) => max(a, min(b, v));
const rng = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ---------- Where everything goes ----------
   Every branch gets a region with more places than nodes, and an empty spot for its sign. Places are far enough apart for a
   node and its name, so nodes can't overlap. Which node takes which place is settled by trying many swaps, with a fixed seed,
   so the same data always gives the same tree. */
const STEP = 900;                             // tries per node
const SIGN = { w: 180, h: 84 };               // half the size of the empty spot around a sign
const clash = (a, b) => { const x = abs(a.x - b.x), y = abs(a.y - b.y); return y < 88 && x < (y < 36 ? 101 : 82) || hypot(x, y) < 98; };
const thin = (slots, sign) => slots.reduce((out, s) => {
  if (abs(s.x - sign.x) < SIGN.w + 22 && s.y > sign.y - SIGN.h - 40 && s.y < sign.y + SIGN.h + 26) return out;
  return out.some((o) => clash(o, s)) ? out : [...out, s];
}, []);

// Which branch sits where: linked branches side by side, otherwise in the order they were given.
function seat(tree, spots, apart) {
  const n = tree.branches.length, by = new Map(tree.nodes.map((k) => [k.id, k])), w = Array.from({ length: n }, () => new Float64Array(n));
  for (const k of tree.nodes) for (const [p] of k.from) { const q = by.get(p); if (q && q.b !== k.b) { w[q.b][k.b]++; w[k.b][q.b]++; } }
  let best = null, low = 1e9; const p = [...Array(n).keys()], used = [];
  const go = (i, cost) => {
    if (cost >= low) return;
    if (i === n) { low = cost; best = [...used]; return; }
    for (const s of p) if (!used.includes(s)) {
      let c = cost + abs(s - i) * .01; for (let j = 0; j < i; j++) if (w[i][j]) c += w[i][j] * apart(s, used[j]);
      used.push(s); go(i + 1, c); used.pop();
    }
  };
  if (n <= 8) go(0, 0);
  return best || p;                           // best[branch] = spot
}

const FRAMES = {
  // Sectors around a nucleus, with the names on the rim. The cell is a little taller than wide, like the phone.
  rings(tree, counts) {
    const n = counts.length, sy = 1.26, r0 = 200, step = 106, order = seat(tree, n, (a, b) => { const d = abs(a - b); return min(d, n - d); });
    const at = []; order.forEach((s, b) => { at[s] = b; });
    const total = counts.reduce((a, c) => a + c + 7, 0), xy = (r, t) => ({ x: r * cos(t), y: r * sin(t) * sy });
    for (let K = 4; ; K++) {
      const regions = [], kept = []; let t0 = -Math.PI / 2 - Math.PI * (counts[at[0]] + 7) / total, ok = true;
      for (const b of at) {
        const w = TAU * (counts[b] + 7) / total, t1 = t0 + w, slots = [];
        for (let k = 0; k < K; k++) {
          const r = r0 + k * step, pts = Array.from({ length: 41 }, (_, i) => xy(r, t0 + w * i / 40)), len = [0];
          for (let i = 1; i < 41; i++) len.push(len[i - 1] + hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
          const m = max(1, floor(len[40] / 110 + .3));
          for (let j = 0; j < m; j++) { const want = len[40] * (j + .5) / m; let i = 1; while (len[i] < want) i++; const f = (want - len[i - 1]) / (len[i] - len[i - 1]), s = { ...xy(r, t0 + w * (i - 1 + f) / 40), far: k }; if (!kept.some((o) => clash(o, s))) { kept.push(s); slots.push(s); } }
        }
        if (slots.length < counts[b] + 2) ok = false;
        regions[b] = { slots, gate: xy(110, (t0 + t1) / 2), t0, t1 }; t0 = t1;
      }
      if (ok || K > 14) { const R = r0 + (K - 1) * step + 76; return { regions, R, rim: R + 86, sy, r0: 118, xy }; }
    }
  },
  // Limbs left and right of a trunk, each with its own cloud of leaves, tilted more the higher it grows.
  branches(tree, counts) {
    const n = counts.length, pairs = n >> 1, odd = n % 2, D = 118, foot = 250;
    const spot = (s) => (odd && s === n - 1 ? { side: 0, l: pairs } : { side: s % 2 ? 1 : -1, l: s >> 1 });
    const order = seat(tree, n, (a, b) => { const p = spot(a), q = spot(b); return abs(p.l - q.l) + (p.side && q.side ? abs(p.side - q.side) * .35 : 0); });
    const at = []; order.forEach((s, b) => { at[s] = b; });
    const regions = []; let below = [], topGate = -foot;
    for (let l = 0; l < pairs + odd; l++) {
      const row = l < pairs ? [l * 2, l * 2 + 1] : [n - 1], size = max(...row.map((s) => counts[at[s]])), B = Math.sqrt((size + 13) * D * D * .87 / Math.PI / 1.22), A = B * 1.22;
      const tilt = l === pairs ? Math.PI / 2 : (10 + 46 * (l / max(1, pairs - 1)) ** 1.3) * Math.PI / 180, ct = cos(tilt), st = sin(tilt), hw = hypot(A * ct, B * st), hh = hypot(A * st, B * ct);
      const cx = l === pairs ? 0 : 40 + hw - 12 * l, up = { x: (A * A - B * B) * st * ct / hh * .8, y: -hh + 92 }, cloud = [];
      for (let i = -6; i <= 6; i++) for (let j = -7; j <= 7; j++) { const u = (i + (j % 2 ? .5 : 0)) * D, v = j * D * .872; cloud.push({ x: cx + u * ct + v * st, y: -u * st + v * ct, far: (u + A) / D + abs(v) / D * .15, o: hypot(u / A, v / B) }); }
      cloud.sort((p, q) => p.o - q.o); const sign = { x: cx + up.x, y: up.y }, inner = thin(cloud.filter((q) => l === pairs || q.x > 78), sign);
      let y = l ? regions[at[row[0] - (l === pairs ? 1 : 2)]].cy - 60 : -foot + 30 - hh * .72; const mine = inner.slice(0, size + 7), ends = [...mine, { x: sign.x - 120, y: sign.y }, { x: sign.x + 120, y: sign.y }, sign];
      while (l && ends.some((p) => below.some((q) => hypot(abs(p.x) - abs(q.x), p.y + y - q.y) < 156))) y -= 12;
      row.forEach((s) => {
        const { side } = spot(s), f = side || 1, b = at[s], gy = l === pairs ? y + A + 20 : y + cx * Math.tan(tilt) * .92, gate = { x: side * 18, y: min(gy, topGate + (l ? 40 : 0)) };
        regions[b] = { slots: inner.slice(0, counts[b] + 7).map((q) => ({ ...q, x: q.x * f, y: q.y + y })), sign: { x: sign.x * f, y: sign.y + y }, gate, side, cy: y };
      });
      topGate = regions[at[row[0]]].gate.y; below = [...below, ...ends.map((q) => ({ x: q.x, y: q.y + y }))];
    }
    return { regions, foot, top: topGate };
  },
  // Quarters of a town, each with its own street grid.
  web(tree, counts) {
    const n = counts.length, cols = { 1: [1], 2: [2], 3: [1, 2], 4: [2, 2], 5: [2, 3], 6: [3, 3], 7: [2, 3, 2], 8: [3, 2, 3] }[n] || Array.from({ length: ceil(n / 3) }, (_, i) => min(3, n - i * 3));
    const wide = cols.length > 2 ? 4 : 5, spots = cols.flatMap((m, c) => Array.from({ length: m }, (_, r) => ({ c, r, m, y: r - (m - 1) / 2 })));
    spots.sort((a, b) => a.y - b.y || a.c - b.c);
    const order = seat(tree, n, (a, b) => hypot(spots[a].c - spots[b].c, spots[a].y - spots[b].y) ** 1.5);
    const tilt = [-5, 4, 6, -4, 5, -6, 3, -3], head = 176, box = [];
    order.forEach((s, b) => { const rows = ceil((counts[b] + 3) / wide); box[s] = { b, rows, h: head + rows * Q, w: wide * P }; });
    const regions = [], gapX = 128, gapY = 112, tall = cols.map((m, c) => spots.reduce((a, q, s) => a + (q.c === c ? box[s].h + gapY : 0), -gapY));
    const pen = tall.map((h) => -h / 2);
    spots.forEach((q, s) => {
      const { b, rows, h, w } = box[s], a = tilt[s % 8] * Math.PI / 180, cx = (q.c - (cols.length - 1) / 2) * (w + gapX), cy = pen[q.c] + h / 2; pen[q.c] += h + gapY;
      const put = (x, y) => ({ x: cx + x * cos(a) - y * sin(a), y: cy + x * sin(a) + y * cos(a) }), slots = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < wide; c++) slots.push(put((c - (wide - 1) / 2) * P, -h / 2 + head + (r + .42) * Q));
      const gate = slots.reduce((g, o) => (hypot(o.x, o.y * .8) < hypot(g.x, g.y * .8) ? o : g));
      for (const o of slots) o.far = hypot(o.x - gate.x, o.y - gate.y) / P * .3;
      regions[b] = { slots, sign: put(0, -h / 2 + 74), gate, a, cx, cy, w, h, put, rows, wide, head };
    });
    return { regions };
  },
};

// Swaps nodes between the places of their region until the paths are short, outward, and clear of each other and of other nodes.
function* settle(tree, frame, links, ors) {
  const N = tree.nodes.length, R = frame.regions, rand = rng(hash(tree.id) + 11), M = N + R.length, X = new Float64Array(M), Y = new Float64Array(M), F = new Float64Array(M), at = new Int32Array(N), reg = Int32Array.from(tree.nodes, (k) => k.b);
  const occ = R.map((r) => new Int32Array(r.slots.length).fill(-1)), clear = Float64Array.from(tree.nodes, (k) => ((SIZE[k.kind] || 26) + 15) ** 2);
  R.forEach((r, b) => { X[N + b] = r.gate.x; Y[N + b] = r.gate.y; F[N + b] = -1; });
  // every link, every either-or pair, and the path from the nucleus, trunk or gate to the first node of a branch
  const all = [...links.map((l) => [l.a, l.b, l.cross ? 1 : 0]), ...ors.map(([a, b]) => [a, b, reg[a] !== reg[b] ? 1 : 2]), ...tree.nodes.flatMap((k, i) => (k.from.length ? [] : [[N + k.b, i, 3]]))];
  const A = Int32Array.from(all, (l) => l[0]), B = Int32Array.from(all, (l) => l[1]), kind = Int32Array.from(all, (l) => l[2]), L = all.length;
  const ofReg = R.map((_, b) => Int32Array.from([...Array(N).keys()].filter((i) => reg[i] === b))), linkReg = R.map((_, b) => Int32Array.from([...Array(L).keys()].filter((j) => kind[j] === 1 || reg[B[j]] === b))), everyN = Int32Array.from({ length: N }, (_, i) => i), everyL = Int32Array.from({ length: L }, (_, j) => j);
  const inc = Array.from({ length: N }, (_, i) => Int32Array.from([...Array(L).keys()].filter((j) => A[j] === i || B[j] === i)));
  const put = (i, s) => { const q = R[reg[i]].slots[s]; at[i] = s; X[i] = q.x; Y[i] = q.y; F[i] = q.far; occ[reg[i]][s] = i; };
  const gap = (px, py, ax, ay, dx, dy, q) => { let t = ((px - ax) * dx + (py - ay) * dy) / q; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = ax + dx * t - px, ey = ay + dy * t - py; return ex * ex + ey * ey; };
  const linkCost = (j) => {
    const a = A[j], b = B[j], w = kind[j], cross = w === 1, ax = X[a], ay = Y[a], bx = X[b], by = Y[b], dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy + .01, d = Math.sqrt(q) / P, over = d > 1.12 ? d - 1.12 : 0;
    let e = cross ? d * .5 : w === 3 ? d * 1.2 : over * over * 6 + over * (w ? 6 : 3) + (w || F[a] <= F[b] ? 0 : (F[a] - F[b]) * 1.1);
    const ns = cross ? everyN : ofReg[reg[b]], ls = cross ? everyL : linkReg[reg[b]];
    for (let i = 0; i < ns.length; i++) { const k = ns[i]; if (k !== a && k !== b) { const g = gap(X[k], Y[k], ax, ay, dx, dy, q), c = clear[k]; if (g < c) e += 8 - 4 * g / c; } }
    for (let i = 0; i < ls.length; i++) {
      const m = ls[i], c = A[m], o = B[m]; if (c === a || c === b || o === a || o === b) continue;
      const cx = X[c], cy = Y[c], ox = X[o], oy = Y[o], s1 = dx * (cy - ay) - dy * (cx - ax), s2 = dx * (oy - ay) - dy * (ox - ax); if (s1 * s2 >= 0) continue;
      const ex = ox - cx, ey = oy - cy; if ((ex * (ay - cy) - ey * (ax - cx)) * (ex * (by - cy) - ey * (bx - cx)) < 0) e += cross || kind[m] === 1 ? 3 : 10;
    }
    return e;
  };
  const cost = (i) => {
    let e = F[i] * .06; const js = inc[i], ls = linkReg[reg[i]], c = clear[i], x = X[i], y = Y[i];
    for (let n = 0; n < js.length; n++) e += linkCost(js[n]);
    for (let n = 0; n < ls.length; n++) { const j = ls[n], a = A[j], b = B[j]; if (a !== i && b !== i) { const dx = X[b] - X[a], dy = Y[b] - Y[a], g = gap(x, y, X[a], Y[a], dx, dy, dx * dx + dy * dy + .01); if (g < c) e += 8 - 4 * g / c; } }
    return e;
  };
  // a first guess: every node beside its parent
  const done = new Set(), free = (r, x, y, f) => { let b = -1, low = 1e9; R[r].slots.forEach((q, s) => { if (occ[r][s] < 0) { const d = hypot(q.x - x, q.y - y) + (q.far < f ? 60 : 0); if (d < low) { low = d; b = s; } } }); return b; };
  for (let left = [...everyN]; left.length;) {
    const now = left.filter((i) => !links.some((l) => l.b === i && !l.cross && !done.has(l.a))), go = now.length ? now : left;
    for (const i of go) { const l = links.find((q) => q.b === i && !q.cross && done.has(q.a)), a = l ? l.a : N + reg[i]; put(i, free(reg[i], X[a], Y[a], F[a])); }
    for (const i of go) done.add(i);
    left = left.filter((i) => !done.has(i));
  }
  const close = R.map((r) => r.slots.map((q) => r.slots.map((o, s) => [hypot(o.x - q.x, o.y - q.y), s]).filter(([d]) => d > 1 && d < P * 1.7).map(([, s]) => s)));
  const move = (T) => {
    const i = floor(rand() * N), r = reg[i], js = inc[i]; let s = -1;
    if (js.length && rand() < .75) { const j = js[floor(rand() * js.length)], o = A[j] === i ? B[j] : A[j]; if (o < N && reg[o] === r) { const c = close[r][at[o]]; s = c[floor(rand() * c.length)]; } }
    if (s < 0) s = floor(rand() * R[r].slots.length);
    const was = at[i], j = occ[r][s]; if (s === was) return;
    const before = cost(i) + (j >= 0 ? cost(j) : 0); occ[r][was] = -1; put(i, s); if (j >= 0) put(j, was);
    const d = cost(i) + (j >= 0 ? cost(j) : 0) - before;
    if (d > 0 && rand() >= exp(-d / T)) { occ[r][s] = -1; put(i, was); if (j >= 0) put(j, s); }
  };
  const steps = N * STEP;
  for (let q = 0; q < steps; q++) { move(q < steps * .92 ? 6 * (.016 ** (q / steps)) : .001); if (q % 300 === 299) yield; }
  return [...at];
}

const bend = (a, b, k) => ({ x: (a.x + b.x) / 2 + (b.y - a.y) * k, y: (a.y + b.y) / 2 - (b.x - a.x) * k });
const curve = (a, c, b, n = 22) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }; });

function trim(l, pts, a, b) {
  const cut = pts.filter((p) => hypot(p.x - a.x, p.y - a.y) > a.r + 3 && hypot(p.x - b.x, p.y - b.y) > b.r + 3); l.pts = cut.length > 1 ? cut : pts; l.full = [pts[0], ...pts.slice(1, -1).filter((_, i) => i % 4 === 3), pts[pts.length - 1]]; l.len = 0;
  for (let i = 1; i < l.pts.length; i++) l.len += hypot(l.pts[i].x - l.pts[i - 1].x, l.pts[i].y - l.pts[i - 1].y);
}
// Everything about a tree that does not depend on what was bought.
function* build(tree, store = true) {
  const idx = new Map(tree.nodes.map((k, i) => [k.id, i])), links = [], ors = [], counts = tree.branches.map((_, b) => tree.nodes.filter((k) => k.b === b).length);
  tree.nodes.forEach((k, i) => {
    for (const [p, need] of k.from) if (idx.has(p)) links.push({ a: idx.get(p), b: i, need, cross: tree.nodes[idx.get(p)].b !== k.b });
    if (idx.has(k.or) && idx.get(k.or) > i) ors.push([i, idx.get(k.or)]);
  });
  const frame = FRAMES[tree.shape](tree, counts);
  const key = 'tree-places-' + tree.id, sum = hash(JSON.stringify([tree.shape, tree.nodes.map((k) => [k.id, k.b, k.kind, k.from, k.or]), frame.regions]));
  let at = null;
  try { const s = store && JSON.parse(localStorage.getItem(key)); if (s && s.sum === sum) at = s.at; } catch { /* no storage, no harm */ }
  if (!at) { at = yield* settle(tree, frame, links, ors); try { if (store) localStorage.setItem(key, JSON.stringify({ sum, at })); } catch { /* same */ } }
  const nodes = tree.nodes.map((k, i) => ({ k, i, ...frame.regions[k.b].slots[at[i]], r: SIZE[k.kind] || 26, s: tree.branches[k.b].s || '', links: [] }));
  links.forEach((l) => {
    const a = nodes[l.a], b = nodes[l.b]; a.links.push(l); b.links.push(l);
    const pol = tree.shape === 'rings' && (() => { const f = (q) => [hypot(q.x, q.y / frame.sy), Math.atan2(q.y / frame.sy, q.x)], [ra, ta] = f(a), [rb, tb] = f(b); let d = tb - ta; d -= TAU * round(d / TAU); if (abs(d) > 1.3) return null; const r = (ra + rb) / 2, t = ta + d / 2, m = { x: r * cos(t), y: r * sin(t) * frame.sy }; return { x: 2 * m.x - (a.x + b.x) / 2, y: 2 * m.y - (a.y + b.y) / 2 }; })();
    const first = pol || (tree.shape === 'branches' ? { x: (a.x + b.x) / 2 + (b.x - a.x) * .06, y: (a.y + b.y) / 2 + abs(b.x - a.x) * .16 } : bend(a, b, 0));
    let best, room = -1e9;
    for (const c of [first, ...[0, .12, -.12, .24, -.24, .36, -.36, .5, -.5, .65, -.65].map((k) => bend(a, b, k)), ...[.3, -.3, .55, -.55, .8, -.8].flatMap((k) => [.2, .8].map((t) => ({ x: a.x + (b.x - a.x) * t + (b.y - a.y) * k, y: a.y + (b.y - a.y) * t - (b.x - a.x) * k })))]) {
      const pts = curve(a, c, b); let m = 99;
      for (const o of nodes) if (o !== a && o !== b) for (const p of pts) m = min(m, hypot(p.x - o.x, p.y - o.y) - o.r);
      if (m > room + (best ? 3 : 0)) { room = m; best = pts; l.mid0 = c; } if (m >= 9) break;
    }
    l.room = room; trim(l, best, a, b);
  });
  let spare = 0; const tint = tree.branches.map((b) => WASH[b.s || '-'] || SPARE[spare++ % SPARE.length]);
  for (const q of nodes) { q.tint = tint[q.k.b]; q.wash = tint[q.k.b]; }
  // the first node of a branch hangs on the nucleus or on the trunk
  const roots = tree.shape === 'web' ? [] : nodes.filter((q) => !q.k.from.length).map((q) => { const from = frame.regions[q.k.b].gate, c = tree.shape === 'rings' ? bend(from, q, 0) : { x: from.x + (q.x - from.x) * .5, y: from.y + (q.y - from.y) * .2 }, l = { b: q.i, from, c, root: true }; trim(l, curve(from, c, q), { ...from, r: 0 }, q); return l; });
  const xs = nodes.map((q) => q.x), ys = nodes.map((q) => q.y), box = { x0: min(...xs) - 70, x1: max(...xs) + 70, y0: min(...ys) - 60, y1: max(...ys) + 80 };
  for (const r of frame.regions) if (r.sign) { box.y0 = min(box.y0, r.sign.y - 90); box.x0 = min(box.x0, r.sign.x - 150); box.x1 = max(box.x1, r.sign.x + 150); }
  if (tree.shape === 'rings') Object.assign(box, { x0: -frame.rim - 8, x1: frame.rim + 8, y0: -frame.rim * frame.sy - 8, y1: frame.rim * frame.sy + 8 });
  if (tree.shape === 'branches') box.y1 = 70;
  return { tree, frame, nodes, links, roots, tint, ors, idx, box, spare: frame.regions.map((r, b) => r.slots.filter((_, s) => !nodes.some((q) => q.k.b === b && at[q.i] === s))) };
}
// For checks: the finished layout, without a screen.
export const layout = (tree) => { const g = build(tree, false); let s; do s = g.next(); while (!s.done); return s.value; };

/* ---------- Pictures and shapes ---------- */
const mixed = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const soil = (t, light) => (light ? mixed(t, '#ffffff', .5) : mixed(t, '#17161c', .62));      // the ground of a region: its own ink, thin on white paper, or deep in the black
const LIT = '#ffffff', DARK = '#17161c', NEAR = .42, NAMES = .84;   // below NEAR nodes are dots, from NAMES on they carry their name
const SPARE = ['#e8c95a', '#63b7e6', '#c4c8c4', '#9bd15c'];           // regions without a suit
const svgOf = (key, kind) => {
  const g = () => { try { return pics.glyph?.(key) || ''; } catch { return ''; } }, a = () => { try { return pics.art?.(key) || ''; } catch { return ''; } };
  const known = (s) => s && (key === 'idea' || s !== safeIdea()); const x = a();
  if (kind === 'card') return x;
  return known(x) ? x : g() || x;
};
let ideaArt; const safeIdea = () => ideaArt ??= (() => { try { return pics.art('no such picture'); } catch { return ''; } })();
// An SVG string as shapes a canvas can draw. Understands what our pictures use: paths and circles.
const parsed = new Map();
function shapes(key, kind) {
  const id = kind === 'card' ? 'c:' + key : key; if (parsed.has(id)) return parsed.get(id);
  const out = [], src = svgOf(key, kind), root = src.match(/<svg[^>]*>/)?.[0] || '', at = (t, n) => t.match(new RegExp(`[\\s"]${n}="([^"]*)"`))?.[1];
  const box = (at(root, 'viewBox') || '0 0 48 48').split(/[ ,]+/).map(Number), solid = at(root, 'fill') === 'currentColor';
  for (const [t, tag] of src.matchAll(/<(path|circle|ellipse|rect|line)\b[^>]*>/g)) {
    let p; const n = (k) => +(at(t, k) || 0);
    if (tag === 'path') p = new Path2D(at(t, 'd') || ''); else { p = new Path2D(); if (tag === 'circle') p.arc(n('cx'), n('cy'), n('r'), 0, TAU); else if (tag === 'ellipse') p.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, TAU); else if (tag === 'rect') p.rect(n('x'), n('y'), n('width'), n('height')); else { p.moveTo(n('x1'), n('y1')); p.lineTo(n('x2'), n('y2')); } }
    const f = at(t, 'fill') ?? (solid ? 'currentColor' : ''), wash = /\bwash\b/.test(at(t, 'class') || '');
    out.push({ p, wash, fill: !wash && !!f && f !== 'none', line: !wash && at(t, 'stroke') !== 'none' && !(solid && !at(t, 'stroke')), w: +(at(t, 'stroke-width') || at(root, 'stroke-width') || 2.3) });
  }
  const r = { box, out }; parsed.set(id, r); return r;
}
const sprites = new Map(), STEPS = [28, 40, 56, 80, 112, 160, 224, 320];
function sprite(key, kind, tone, wash, px) {
  const s = STEPS.find((x) => x >= px) || 320, id = `${key}|${kind}|${tone}|${wash}|${s}`; let c = sprites.get(id); if (c) return c;
  if (sprites.size > 700) sprites.clear();
  c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d'), { box, out } = shapes(key, kind); g.scale(s / box[2], s / box[3]); g.translate(-box[0], -box[1]); g.lineCap = g.lineJoin = 'round';
  for (const o of out) { if (o.wash) { if (wash) { g.fillStyle = wash; g.fill(o.p); } continue; } g.fillStyle = g.strokeStyle = tone; g.lineWidth = o.w; if (o.fill) g.fill(o.p); if (o.line) g.stroke(o.p); }
  sprites.set(id, c); return c;
}
const ROSE = Array.from({ length: 72 }, (_, i) => { const a = i / 72 * TAU, r = 1 + .055 * cos(a * 9); return [cos(a) * r, sin(a) * r]; });
function outline(c, kind, r) {
  c.beginPath();
  if (kind === 'card') c.roundRect(-r * .82, -r * 1.06, r * 1.64, r * 2.12, r * .24);
  else if (kind === 'key') { ROSE.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * r, y * r)); c.closePath(); }
  else c.arc(0, 0, r, 0, TAU);
}
let FACE = 'serif';      // the lettering of the page around it
const tops = { small: 1, card: 1.06, key: 1.04 };
// One node around 0, 0. q: { k, r, tint }, s: state, f: how full (0 to 1), beat: 0 to 1 for the pulse.
function node(c, q, s, f, z, dpr, beat = 0) {
  const { kind, icon } = q.k, r = q.r, tall = tops[kind] || 1;
  if (z < NEAR) {
    const R = max(r, (kind === 'key' ? 6.6 : kind === 'card' ? 5.4 : 4.2) / z), px = 1 / z;
    if (s === 'locked' || s === 'dark') { outline(c, kind, R * .66); c.fillStyle = '#8d8d95'; c.globalAlpha *= .8; c.fill(); c.globalAlpha = 1; return; }
    if (s === 'shut') { const a = R * .55; c.beginPath(); c.moveTo(-a, -a); c.lineTo(a, a); c.moveTo(a, -a); c.lineTo(-a, a); c.strokeStyle = '#8d8d95'; c.lineWidth = 1.8 * px; c.stroke(); return; }
    outline(c, kind, s === 'can' ? R * 1.12 : R); c.fillStyle = s === 'max' ? LIT : s === 'can' ? ACT : '#17161c'; c.fill();
    if (s === 'poor' && f > 0) { c.save(); c.clip(); c.fillStyle = LIT; c.fillRect(-R * 1.1, R * tall * (1 - 2 * f), R * 2.2, R * 2.2); c.restore(); outline(c, kind, R); }
    if (s !== 'max') { c.strokeStyle = s === 'can' ? INK : LIT; c.lineWidth = (s === 'can' ? 1.8 + beat * .8 : 1.5) * px; c.stroke(); }
    return;
  }
  const dark = s === 'dark', off = s === 'locked' || s === 'shut' || dark;      // dark: too far off to tell what it is, only how large
  if (s === 'can') { outline(c, kind, r + 7 + beat * 4); c.fillStyle = `rgba(255,224,190,${.3 - beat * .16})`; c.fill(); outline(c, kind, r + 5); c.fillStyle = ACT; c.fill(); }
  if (s === 'max') { outline(c, kind, r + 5); c.fillStyle = LIT; c.fill(); }
  outline(c, kind, r); c.fillStyle = off ? '#2f2e37' : s === 'poor' ? '#d5d9d5' : PAPER; c.fill();
  if (f > 0 && !off) {
    c.save(); c.clip(); const y = r * tall * (1 - 2 * f); c.fillStyle = q.tint; c.beginPath(); c.moveTo(-r * 1.2, y);
    if (f < 1) c.bezierCurveTo(-r * .4, y - 5, r * .4, y + 5, r * 1.2, y); else c.lineTo(r * 1.2, y - 4);
    c.lineTo(r * 1.2, r * 1.3); c.lineTo(-r * 1.2, r * 1.3); c.closePath(); c.fill(); c.restore(); outline(c, kind, r);
  }
  c.lineWidth = kind === 'key' ? 3 : 2.4; c.strokeStyle = off ? '#a3a3ab' : INK; if (off) c.setLineDash(s === 'locked' ? [5, 5] : dark ? [2, 7] : []); c.stroke(); c.setLineDash([]);
  if (kind === 'key' && !off) { c.beginPath(); c.arc(0, 0, r * .84, 0, TAU); c.lineWidth = 1.3; c.strokeStyle = '#17202e88'; c.stroke(); }
  if (dark) { c.globalAlpha *= .8; c.fillStyle = '#c9c9cf'; c.font = `800 ${kind === 'small' ? 24 : 34}px ${FACE}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 2); c.globalAlpha = 1; return; }
  const size = kind === 'key' ? 48 : kind === 'card' ? 46 : 36, img = sprite(icon, kind, off ? '#c9c9cf' : INK, off ? '' : kind === 'card' ? q.wash : f > 0 && f < 1 ? '#ffffff' : q.wash, size * z * dpr);
  if (off) c.globalAlpha *= s === 'shut' ? .4 : .8; c.drawImage(img, -size / 2, -size / 2 - (kind === 'card' ? 1 : 0), size, size); c.globalAlpha = 1;
  if (s === 'shut') { const a = r * .74; c.beginPath(); c.moveTo(-a, -a); c.lineTo(a, a); c.moveTo(a, -a); c.lineTo(-a, a); c.strokeStyle = '#c9c9cf'; c.lineWidth = 4.5; c.stroke(); }
  if (s === 'max' || s === 'can') {
    const x = r * (kind === 'small' ? .78 : .84), y = -r * (kind === 'card' ? .98 : .76); c.beginPath(); c.arc(x, y, 10.5, 0, TAU); c.fillStyle = s === 'max' ? INK : ACT; c.fill(); c.lineWidth = 2; c.strokeStyle = s === 'max' ? LIT : INK; c.stroke();
    c.beginPath(); if (s === 'max') { c.moveTo(x - 4.6, y + .4); c.lineTo(x - 1.2, y + 3.8); c.lineTo(x + 4.8, y - 3.4); } else { c.moveTo(x - 5, y); c.lineTo(x + 5, y); c.moveTo(x, y - 5); c.lineTo(x, y + 5); } c.lineWidth = 2.6; c.stroke();
  }
  if (s === 'locked') { c.beginPath(); c.arc(r * .72, -r * .8, 8.5, 0, TAU); c.fillStyle = DARK; c.fill(); c.strokeStyle = '#c9c9cf'; c.lineWidth = 1.8; c.beginPath(); c.roundRect(r * .72 - 4.5, -r * .8 - 1, 9, 6.5, 1.5); c.moveTo(r * .72 - 2.6, -r * .8 - 1); c.arc(r * .72, -r * .8 - 2, 2.6, Math.PI, 0); c.lineTo(r * .72 + 2.6, -r * .8 - 1); c.stroke(); }
}

/* ---------- The ground under each tree ---------- */
const poly = (pts, close = true) => { const p = new Path2D(); pts.forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](q.x, q.y)); if (close) p.closePath(); return p; };
const fillA = (c, p, col, a, rule) => { c.globalAlpha = a; c.fillStyle = col; rule ? c.fill(p, rule) : c.fill(p); c.globalAlpha = 1; };
const lineA = (c, p, col, w, a = 1) => { c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.stroke(p); c.globalAlpha = 1; };
const GROUND = {
  rings(G) {
    const { regions, R, rim, sy, r0, xy } = G.frame, mood = MOOD.rings, el = (...rs) => { const p = new Path2D(); for (const r of rs) { p.moveTo(r, 0); p.ellipse(0, 0, r, r * sy, 0, 0, TAU); } return p; };
    const wedge = (g) => { const pts = [], a = (r) => 9 / r; for (let i = 0; i <= 30; i++) { const r = R - 16; pts.push(xy(r, g.t0 + a(r) + (g.t1 - g.t0 - 2 * a(r)) * i / 30)); } for (let i = 14; i >= 0; i--) { const r = r0 + 14; pts.push(xy(r, g.t0 + a(r) + (g.t1 - g.t0 - 2 * a(r)) * i / 14)); } return poly(pts); };
    const W = regions.map(wedge), inside = el(R), band = el(R, rim), edge = el(R, rim), core = el(r0), rings = el(...[...new Set(regions.flatMap((r) => r.slots.map((s) => s.far)))].map((k) => 200 + k * 106));
    const beads = new Path2D(); for (let i = 0; i < 150; i++) for (const r of [R + 9, rim - 9]) { const p = xy(r, i / 150 * TAU); beads.moveTo(p.x + 4, p.y); beads.arc(p.x, p.y, 4, 0, TAU); }
    return (c, z) => {
      fillA(c, inside, INK, 1); G.tint.forEach((t, b) => fillA(c, W[b], soil(t), 1)); lineA(c, rings, mood, 2, .13);
      fillA(c, band, INK, 1, 'evenodd'); lineA(c, edge, INK, z < NEAR ? 9 : 5, 1); if (z > .3) fillA(c, beads, mood, 1);
      fillA(c, core, '#d8d2f0', .3); lineA(c, core, '#d8d2f0', 6, .75); const s = 176; c.globalAlpha = .9; c.drawImage(sprite('nucleus', 'card', '#efeaff', '#8f86c6', s * z * G.dpr), -s / 2, -s / 2, s, s); c.globalAlpha = 1;
    };
  },
  branches(G) {
    const { regions, foot, top } = G.frame, leaf = regions.map((r, b) => { const p = new Path2D(); for (const q of [...G.nodes.filter((n) => n.k.b === b), r.sign, { x: r.sign.x - 95, y: r.sign.y }, { x: r.sign.x + 95, y: r.sign.y }]) { p.moveTo(q.x + 92, q.y); p.arc(q.x, q.y, 92, 0, TAU); } return p; });
    const kids = G.nodes.map(() => []), first = new Map(); for (const l of G.links) if (!l.cross && !first.has(l.b)) { first.set(l.b, l); kids[l.a].push(l.b); }
    const heavy = G.nodes.map(() => 0), weigh = (i, seen = new Set()) => { if (seen.has(i)) return 0; seen.add(i); return heavy[i] = 1 + kids[i].reduce((a, k) => a + weigh(k, seen), 0); }; G.nodes.forEach((q) => { if (!first.has(q.i)) weigh(q.i); });
    const thick = (i) => 8 + 7.2 * Math.sqrt(heavy[i]), wood = new Path2D(), limb = (pts, w0, w1) => { const L = [], R = []; pts.forEach((p, i) => { const a = pts[max(0, i - 1)], b = pts[min(pts.length - 1, i + 1)], d = hypot(b.x - a.x, b.y - a.y) || 1, w = (w0 + (w1 - w0) * i / (pts.length - 1)) / 2, nx = -(b.y - a.y) / d * w, ny = (b.x - a.x) / d * w; L.push({ x: p.x + nx, y: p.y + ny }); R.unshift({ x: p.x - nx, y: p.y - ny }); }); const p = poly([...L, ...R]); wood.addPath(p); const e = pts[pts.length - 1]; const o = new Path2D(); o.arc(e.x, e.y, w1 / 2, 0, TAU); wood.addPath(o); };
    for (const [b, l] of first) limb(curve(G.nodes[l.a], l.mid0, G.nodes[b], 12), thick(b) + 5, thick(b));
    for (const r of G.roots) { const q = G.nodes[r.b]; limb(curve(r.from, r.c, q, 14), thick(r.b) + 22, thick(r.b) + 2); }
    const h = top - 12, trunk = new Path2D(`M-74 34C-52 ${-foot * .5} -50 ${-foot} -40 ${h * .6}L-17 ${h}L17 ${h}L40 ${h * .6}C50 ${-foot} 52 ${-foot * .5} 74 34Z`);
    const roots = new Path2D('M-60 20C-110 30 -170 26 -250 62M-30 30C-60 60 -90 66 -120 104M10 34C14 70 0 90 8 130M46 26C90 50 110 60 150 100M64 18C130 26 190 30 268 56'), hill = new Path2D('M-4000 420C-1500 60 -500 10 0 10S1500 60 4000 420V2600H-4000Z');
    return (c) => {
      fillA(c, hill, PAPER, 1); lineA(c, new Path2D('M-4000 420C-1500 60 -500 10 0 10S1500 60 4000 420'), INK, 5, 1);
      G.tint.forEach((t, b) => fillA(c, leaf[b], soil(t, 1), 1)); lineA(c, roots, INK, 20); fillA(c, trunk, INK, 1); fillA(c, wood, INK, 1);
      lineA(c, new Path2D(`M-18 -20C-14 ${-foot} -14 ${h * .5} -4 ${h * .8}M16 -60C20 ${-foot} 14 ${h * .4} 6 ${h * .6}`), '#5b5b63', 4, 1);
    };
  },
  web(G) {
    const { regions } = G.frame, cut = 46, shape = (r, m) => { const x = r.w / 2 + m, y = r.h / 2 + m; return [[-x + cut, -y], [x - cut, -y], [x, -y + cut], [x, y - cut], [x - cut, y], [-x + cut, y], [-x, y - cut], [-x, -y + cut]].map(([a, b]) => r.put(a, b)); };
    const land = regions.map((r) => poly(shape(r, 10))), wall = regions.map((r) => poly(shape(r, 26))), streets = new Path2D(), houses = new Path2D(), plaza = new Path2D();
    regions.forEach((r, b) => {
      const x = r.w / 2, y = r.h / 2, line = (a, d, e, f) => { const p = r.put(a, d), q = r.put(e, f); streets.moveTo(p.x, p.y); streets.lineTo(q.x, q.y); };
      for (let i = 0; i < r.rows; i++) line(-x + 4, -y + r.head + (i + .42) * Q, x - 4, -y + r.head + (i + .42) * Q); for (let i = 0; i < r.wide; i++) line((i - (r.wide - 1) / 2) * P, -y + r.head - 20, (i - (r.wide - 1) / 2) * P, y - 4);
      const home = (cx, cy, w, h) => { const p = [[-w, -h], [w, -h], [w, h], [-w, h]].map(([a, d]) => { const s = sin(r.a), k = cos(r.a); return { x: cx + a * k - d * s, y: cy + a * s + d * k }; }); houses.addPath(poly(p)); };
      G.spare[b].forEach((s, i) => { home(s.x - 26, s.y - 24, 13, 10); home(s.x + 24, s.y - 22, 9, 14); home(s.x - 22, s.y + 26, 10, 13); if (i % 2) home(s.x + 26, s.y + 26, 14, 9); });
    });
    for (const q of G.nodes) if (!q.k.from.length) { plaza.moveTo(q.x + 56, q.y); plaza.arc(q.x, q.y, 56, 0, TAU); plaza.moveTo(q.x + 46, q.y); plaza.arc(q.x, q.y, 46, 0, TAU); }
    return (c) => { G.tint.forEach((t, b) => { fillA(c, wall[b], PAPER, 1); fillA(c, land[b], soil(t, 1), 1); lineA(c, wall[b], INK, 5, 1); }); lineA(c, streets, PAPER, 15, 1); fillA(c, houses, INK, 1); lineA(c, plaza, INK, 3, 1); };
  },
};

/* ---------- The screen ---------- */
const fmt = (n) => { n = Math.floor(n + 1e-9); if (n < 1e4) return n.toLocaleString('en-US'); const u = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'k']].find(([v]) => n >= v), v = n / u[0]; return (v < 100 ? floor(v * 10) / 10 : floor(v)) + u[1]; };
const out = (t) => 1 - (1 - t) ** 3.4, ease = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), later = globalThis.requestIdleCallback || ((f) => setTimeout(() => f({ timeRemaining: () => 5 }), 40));
const I = {
  all: '<svg class="tv-i" viewBox="0 0 24 24"><path d="M5 13l5-5 5 5M5 19l5-5 5 5M19 5v14"/></svg>',
  ask: '<svg class="tv-i" viewBox="0 0 24 24"><path d="M8 9a4 4 0 1 1 5.500 3.700c-1 .5-1.500 1.200-1.500 2.300M12 18.700v.1"/></svg>',
  whole: '<svg class="tv-i" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><circle cx="12" cy="12" r="2.600"/></svg>', minus: '<svg class="tv-i" viewBox="0 0 24 24"><path d="M5 12h14"/></svg>', plus: '<svg class="tv-i" viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg>',
  x: '<svg class="tv-i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', go: '<svg class="tv-i" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>', back: '<svg class="tv-i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', lock: '<svg class="tv-i" viewBox="0 0 24 24"><path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/></svg>', up: '<svg class="tv-i" viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
};

const BUILT = new WeakMap(), PLACE = new Map();     // finished layouts and the last camera, kept when the screen is made again
// Working out where every node goes takes a while. It is done in small pieces while nothing moves, so that the page opens at once later.
export function warm(trees) { const jobs = trees.map((t) => [t, build(t)]), go = (d) => { const end = performance.now() + 8; while (jobs.length) { const [t, w] = jobs[0]; if (BUILT.has(t.nodes)) { jobs.shift(); continue; } const s = w.next(); if (s.done) { BUILT.set(t.nodes, s.value); jobs.shift(); } else if (d.timeRemaining() < 3 || performance.now() > end || Mo.busy()) { setTimeout(() => later(go), 30); return; } } }; setTimeout(() => later(go), 1500); }
export function treeView(host, { trees, api, onBack }) {
  const HIT = Mo.real(Mo.HIT), MOVE = Mo.real(Mo.MOVE), PAGE = Mo.real(Mo.PAGE), slow = Mo.real(1);      // the same three lengths as everywhere
  if (!document.querySelector('link[href*="tree.css"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('tree.css', import.meta.url).href; l.onload = () => { if (on) { size(); tab(T); } }; document.head.append(l); }
  const el = document.createElement('div'); el.className = 'tv'; el.hidden = true;
  el.innerHTML = `<div class="tv-map" tabindex="0" role="application" aria-label="The tree. Arrow keys move between nodes, plus and minus zoom."><canvas></canvas><div class="tv-glow"></div></div>
<div class="tv-top">${onBack ? `<button class="tv-back" data-act="back" aria-label="Back">${I.back}</button>` : ''}<div class="tv-tabs" role="tablist"></div></div><div class="tv-veil" hidden></div>
<div class="tv-foot"><div class="tv-tools"><button data-act="whole" aria-label="Whole tree">${I.whole}</button><button data-act="out" aria-label="Zoom out">${I.minus}</button><button data-act="in" aria-label="Zoom in">${I.plus}</button><button data-act="sum" aria-label="What the signs mean, and what you have">${I.ask}</button><button class="tv-next" data-act="next"></button></div><section class="tv-panel" hidden></section></div><p class="tv-live" aria-live="polite"></p>`;
  host.append(el);
  const $ = (s) => el.querySelector(s), map = $('.tv-map'), sheet = $('.tv-map canvas'), glow = $('.tv-glow'), c = sheet.getContext('2d'), panel = $('.tv-panel'), foot = $('.tv-foot'), top = $('.tv-top'), live = $('.tv-live');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, dpr = 1, on = false, T = 0, sel = -1, want = null, view = null, name = 'serif', text = 'sans-serif', frame = 0, stale = true, last = 0, growing = 0, seenTree = -1, labels = new Map();
  const jobs = trees.map((t) => build(t)), G = trees.map((t) => BUILT.get(t.nodes) || null), cams = trees.map((t) => PLACE.get(t.id) || null), snap = trees.map(() => null);
  const cam = { x: 0, y: 0, z: 1 }, shot = { x: 0, y: 0, z: 1 }, M = 100;   // shot: the camera the sheet was last drawn for. The sheet is M larger on every side, so most dragging only moves it

  /* layouts are worked out while the player is elsewhere, or at once when a tree is opened */
  const ready = (i, until) => { while (!G[i]) { const s = jobs[i].next(); if (s.done) { G[i] = s.value; BUILT.set(trees[i].nodes, s.value); } else if (until && until()) return false; } return true; };
  const ahead = (d) => { const end = performance.now() + 8; for (let i = 0; i < trees.length; i++) if (!ready(i, () => d.timeRemaining() < 3 || performance.now() > end)) { later(ahead); return; } };
  setTimeout(() => later(ahead), 500);      // not while the page is still opening

  /* what the rules say */
  const read = (i) => {
    const t = trees[i], s = t.nodes.map((k) => (t.locked ? 'locked' : api.hidden?.(k) ? 'dark' : api.state(k))), lv = t.nodes.map((k) => (t.locked ? 0 : api.level(k.id)));
    return { s, lv, can: s.reduce((a, x) => a + (x === 'can'), 0), got: s.reduce((a, x) => a + (x === 'max'), 0) };
  };
  const share = (l, S) => min(1, S.lv[l.a] / min(l.need, trees[T].nodes[l.a].max));
  const fx = { fill: new Map(), pop: new Map(), flow: new Map(), box: null };

  /* the camera: x, y is what sits in the middle of the canvas, z the zoom */
  const freeTop = () => top.offsetHeight + 4, freeBottom = () => H - foot.offsetHeight - 14, freeMid = () => (freeTop() + freeBottom()) / 2;
  const fit = () => { const b = G[T].box, h = H - freeTop() - 78; return min((W - 8) / (b.x1 - b.x0), h / (b.y1 - b.y0)); };
  const whole = () => { const b = G[T].box, z = fit(), mid = freeTop() + (H - freeTop() - 78) / 2; return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 - (mid - H / 2) / z, z }; };
  const home = () => clamp(min(W, 560) / 400, .88, 1.2);
  const zmin = () => fit(), zmax = 2;
  const tame = (q) => {                        // the tree can't be pushed off the screen
    const b = G[T].box, z = clamp(q.z, zmin(), zmax), lead = panel.hidden ? .8 : .22, mid = (freeTop() + H - 78) / 2 - H / 2, hw = W / 2 / z * lead, hh = (H - freeTop() - 78) / 2 / z * lead;
    const one = (v, a, d) => (a > d ? (a + d) / 2 : clamp(v, a, d)), y = one(q.y + mid / z, b.y0 + hh, b.y1 - hh) - mid / z, x = one(q.x, b.x0 + hw, b.x1 - hw);
    const o = { x, y, z }; if (z < NEAR) return o;
    let d = 1e9, n = null; const cy = y + mid / z; for (const p of G[T].nodes) { const e = hypot(p.x - x, p.y - cy); if (e < d) { d = e; n = p; } }
    const reach = min(W, H * .7) * .4 / z; if (d > reach) { const f = 1 - reach / d; o.x += (n.x - x) * f; o.y += (n.y - cy) * f; } return o;
  };
  let trip = null, glide = null;
  const fly = (to, ms = PAGE) => {      // the camera leaves fast and stops dead, like everything that is put down

    glide = null; const from = { ...cam }, far = hypot(to.x - from.x, to.y - from.y) * min(from.z, to.z) / max(W, H * .6);
    if (calm.matches || !on) { Object.assign(cam, to); trip = null; ask(); return; }
    trip = { from, to, t0: performance.now(), ms: ms + min(far, 3) * HIT, dip: far > 1 ? min(.55, (far - 1) * .22) : 0 }; ask();
  };
  const spotOf = (q, z = cam.z < NAMES ? home() : cam.z) => ({ x: q.x, y: q.y + (q.k.kind === 'small' ? 8 : 10) - (freeMid() - H / 2) / z, z });
  const zoomAt = (px, py, z, soft) => { z = clamp(z, zmin(), zmax); const wx = cam.x + (px - W / 2) / cam.z, wy = cam.y + (py - H / 2) / cam.z, to = tame({ x: wx - (px - W / 2) / z, y: wy - (py - H / 2) / z, z }); if (soft) fly(to); else { trip = glide = null; Object.assign(cam, to); last = performance.now(); ask(); } };

  /* drawing */
  const lines = (q) => {
    let l = labels.get(q.k.id); if (l) return l; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = `500 15px ${text}`; const w = (s) => c.measureText(s).width, words = String(q.k.n).split(' '); let best = [q.k.n], low = w(q.k.n);
    if (low > 84 && words.length > 1) for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), m = max(w(a), w(b)); if (m < low) { low = m; best = [a, b]; } }
    best = best.map((s) => { if (w(s) <= 112) return s; while (w(s + '…') > 112) s = s.slice(0, -1); return s + '…'; });
    l = { t: best, w: max(...best.map(w)) }; c.restore(); labels.set(q.k.id, l); return l;
  };
  const tracePart = (pts, len, f) => { c.beginPath(); c.moveTo(pts[0].x, pts[0].y); let left = len * f; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = hypot(b.x - a.x, b.y - a.y); if (d >= left) { const t = left / (d || 1); c.lineTo(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t); break; } c.lineTo(b.x, b.y); left -= d; } };
  const arrow = (l, f, z) => { const n = l.pts.length, i = max(1, min(n - 1, round(n * .56))), a = l.pts[i - 1], b = l.pts[i], t = Math.atan2(b.y - a.y, b.x - a.x); c.save(); c.translate(b.x, b.y); c.rotate(t); c.beginPath(); c.moveTo(-7, -8); c.lineTo(5, 0); c.lineTo(-7, 8); c.lineWidth = 9; c.strokeStyle = DARK; c.stroke(); c.lineWidth = 4; c.strokeStyle = f >= 1 ? LIT : '#a3a3ab'; c.stroke(); c.restore(); };
  const near = (l, v) => { const p = l.pts, a = p[0], b = p[p.length - 1]; return max(a.x, b.x) > v.x0 - 60 && min(a.x, b.x) < v.x1 + 60 && max(a.y, b.y) > v.y0 - 60 && min(a.y, b.y) < v.y1 + 60; };
  const wave = (t, t0, ms) => clamp((t - t0) / ms, 0, 1);
  // Draws the sheet for `shot`, or only the part of it inside `box`.
  function draw(t, box) {
    const g = G[T], S = snap[T], z = shot.z, dots = z < NEAR, hw = W / 2 + M, hh = H / 2 + M, v = { x0: shot.x - hw / z, x1: shot.x + hw / z, y0: shot.y - hh / z, y1: shot.y + hh / z }, tree = trees[T], ghost = !!tree.locked;
    g.dpr = dpr; g.paint ||= GROUND[tree.shape](g); c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    if (box) {
      v.x0 = max(v.x0, box.x0); v.x1 = min(v.x1, box.x1); v.y0 = max(v.y0, box.y0); v.y1 = min(v.y1, box.y1); if (v.x0 >= v.x1 || v.y0 >= v.y1) { c.restore(); return; }
      const px = (x) => ((x - shot.x) * z + hw) * dpr, py = (y) => ((y - shot.y) * z + hh) * dpr, a = floor(px(v.x0)), b = floor(py(v.y0)), w = ceil(px(v.x1)) - a, h = ceil(py(v.y1)) - b; c.beginPath(); c.rect(a, b, w, h); c.clip(); c.clearRect(a, b, w, h);
    } else c.clearRect(0, 0, sheet.width, sheet.height);
    c.setTransform(dpr * z, 0, 0, dpr * z, (hw - shot.x * z) * dpr, (hh - shot.y * z) * dpr); c.lineCap = c.lineJoin = 'round';
    c.globalAlpha = 1; g.paint(c, z);
    const seen = [...g.roots, ...g.links].filter((l) => near(l, v)), part = (l) => { if (l.root) return ghost ? 0 : 1; const e = fx.flow.get(l); return e ? e.from + (e.to - e.from) * ease(wave(t, e.t0, e.ms)) : share(l, S); };
    // the dark bed of every path, then the light that has come through it
    const way = (l) => { const p = dots ? l.full : l.pts; c.moveTo(p[0].x, p[0].y); for (let i = 1; i < p.length; i++) c.lineTo(p[i].x, p[i].y); };
    c.beginPath(); for (const l of seen) way(l);
    if (!dots) { c.strokeStyle = tree.shape === 'web' ? '#17161c' : '#17161c'; c.lineWidth = tree.shape === 'web' ? 14 : 12; c.globalAlpha = .82; c.stroke(); c.globalAlpha = 1; }
    c.beginPath(); for (const l of seen) if (!l.cross) way(l);
    c.strokeStyle = '#a3a3ab'; c.lineWidth = dots ? 1.3 / z : 4; c.globalAlpha = dots ? .75 : .62; c.stroke();
    c.beginPath(); for (const l of seen) if (l.cross) way(l); c.setLineDash(dots ? [3 / z, 4 / z] : [3, 11]); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
    c.strokeStyle = LIT; c.lineWidth = dots ? 2.4 / z : 5.5; for (const l of seen) { const f = part(l); if (f > 0) { tracePart(l.pts, l.len, f); c.stroke(); } }
    if (!dots) for (const l of seen) if (l.len > 22) arrow(l, part(l), z);
    for (const [l, e] of fx.flow) { const k = wave(t, e.t0, e.ms); if (k > 0 && k < 1) { const p = l.pts[min(l.pts.length - 1, floor(ease(k) * (e.to) * (l.pts.length - 1)))]; c.beginPath(); c.arc(p.x, p.y, max(9, 4 / z), 0, TAU); c.fillStyle = '#ffd43a'; c.fill(); } }
    // either-or
    for (const [a, b] of g.ors) {
      const p = g.nodes[a], q = g.nodes[b], m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; if (dots || ghost || m.x < v.x0 - 80 || m.x > v.x1 + 80 || m.y < v.y0 - 80 || m.y > v.y1 + 80) continue;
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.strokeStyle = LIGHT; c.lineWidth = 3; c.setLineDash([2, 9]); c.stroke(); c.setLineDash([]);
    }
    const vis = g.nodes.filter((q) => q.x > v.x0 - 60 && q.x < v.x1 + 60 && q.y > v.y0 - 90 && q.y < v.y1 + 60);
    if (sel >= 0 && view) { const q = g.nodes[sel], r = q.r * (tops[q.k.kind] || 1) + 13; c.beginPath(); c.arc(q.x, q.y, r + 6, 0, TAU); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(); c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; c.moveTo(q.x + cos(a - .55) * r, q.y + sin(a - .55) * r); c.arc(q.x, q.y, r, a - .55, a + .55); } c.strokeStyle = '#ffffff'; c.lineWidth = max(4.5, 2.5 / z); c.stroke(); }
    const dim = (q) => { const e = fx.pop.get(q.i); return S.s[q.i] === 'dark' || (e?.was === 'dark' && t < e.t0 + MOVE / 2); };      // its name comes when it has turned over
    // names go under the nodes, on small dark plates
    if (z >= NAMES && !ghost) {
      c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const fs = max(14, 13 / z), lh = fs + .5;
      for (const q of vis) { if (dim(q)) continue; const l = lines(q), s = S.s[q.i], y0 = q.r * (tops[q.k.kind] || 1) + (q.k.max > 1 && s !== 'max' && s !== 'shut' ? 13 : 7), w = l.w * fs / 15 + 10; c.fillStyle = 'rgba(23,22,28,.92)'; c.beginPath(); c.roundRect(q.x - w / 2, q.y + y0, w, lh * l.t.length + 3, 0); c.fill(); }
      c.font = `500 ${fs}px ${text}`; for (const q of vis) { if (dim(q)) continue; const l = lines(q), s = S.s[q.i], y0 = q.r * (tops[q.k.kind] || 1) + (q.k.max > 1 && s !== 'max' && s !== 'shut' ? 13 : 7); c.fillStyle = s === 'locked' || s === 'shut' ? '#d5d5da' : LIGHT; l.t.forEach((w, i) => c.fillText(w, q.x, q.y + y0 + lh * (i + .8) + 1)); }
    }
    for (const q of vis) {
      const e = fx.pop.get(q.i), f = fx.fill.get(q.i), s = e && t < e.t0 ? e.was : S.s[q.i], full = f ? f.from + (f.to - f.from) * out(wave(t, f.t0, PAGE)) : S.lv[q.i] / q.k.max; let k = 1, flip = 1;
      if (e && t >= e.t0) { const u = wave(t, e.t0, MOVE); if (e.was === 'dark') flip = u; else k = e.kind === 'buy' ? (u < .55 ? 1 + .1 * (1 - u / .55) : 1 - .14 * (1 - (u - .55) / .45)) : u < .5 ? 1.5 - 1.1 * u : .9 + .2 * (u - .5); if (e.kind === 'buy') ring(q, u, z); }
      c.save(); c.translate(q.x, q.y); c.scale(k * max(.04, abs(1 - 2 * flip)), k); if (ghost) c.globalAlpha = .7; node(c, q, flip < .5 ? e.was : s, full, z, dpr); c.restore(); c.globalAlpha = 1;
      if (z >= NAMES && q.k.max > 1 && s !== 'max' && s !== 'shut' && s !== 'dark' && !ghost) { const fs = max(13.5, 13 / z), y = q.y + q.r * (tops[q.k.kind] || 1) - 1, txt = `${S.lv[q.i]}/${q.k.max}`, w = txt.length * fs * .5 + 11; c.beginPath(); c.roundRect(q.x - w / 2, y - fs * .6, w, fs * 1.25, 7); c.fillStyle = s === 'locked' ? DARK : INK; c.fill(); if (s === 'locked') { c.strokeStyle = '#a3a3ab'; c.lineWidth = 1.3; c.stroke(); } c.fillStyle = s === 'locked' ? '#d5d5da' : PAPER; c.font = `600 ${fs}px ${name}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, q.x, y + fs * .04); }
    }
    if (!dots && !ghost) for (const [a, b] of g.ors) { const p = g.nodes[a], q = g.nodes[b], m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; if (hypot(p.x - q.x, p.y - q.y) > 190 || m.x < v.x0 - 30 || m.x > v.x1 + 30 || m.y < v.y0 - 30 || m.y > v.y1 + 30) continue; c.beginPath(); c.roundRect(m.x - 14, m.y - 11, 28, 22, 11); c.fillStyle = LIGHT; c.fill(); if (z > .7) { c.fillStyle = INK; c.font = `700 ${max(14, 13 / z)}px ${text}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('or', m.x, m.y - .5); } }
    signs(g, S, z, v, ghost); c.restore();
  }
  // the press comes down on a node: one flat ring that closes on it
  const ring = (q, u, z) => { if (u >= .55) return; c.beginPath(); c.arc(q.x, q.y, q.r + 8 + 26 * (1 - u / .55), 0, TAU); c.strokeStyle = LIT; c.lineWidth = max(5, 2 / z); c.stroke(); };
  function signs(g, S, z, v, ghost) {
    if (ghost) return; const dots = z < NEAR, big = dots ? 17 : clamp(17 + (z - NEAR) * 14, 17, 25), small = dots ? 15 : clamp(15 + (z - NEAR) * 6, 15, 18), tree = trees[T];
    tree.branches.forEach((b, i) => {
      let has = 0, all = 0, can = 0; tree.nodes.forEach((k, j) => { if (k.b === i) { has += S.lv[j]; all += k.max; can += S.s[j] === 'can'; } }); const r = g.frame.regions[i], n = b.name, p = `${has} / ${all}`;
      if (r.sign) {
        const { x, y } = r.sign; if (x < v.x0 - 220 || x > v.x1 + 220 || y < v.y0 - 100 || y > v.y1 + 100) return;
        c.save(); c.translate(x, y); c.scale(1 / z, 1 / z); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `800 ${big}px ${name}`; const w1 = c.measureText(n).width; c.font = `500 ${small}px ${text}`; const w2 = c.measureText(p).width, w = max(w1, w2 + (can ? 16 : 0)) + 16, h = big + small + 7;
        c.fillStyle = 'rgba(23,22,28,.95)'; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 0); c.fill(); c.fillStyle = LIGHT; c.font = `800 ${big}px ${name}`; c.fillText(n, 0, -h / 2 + big * .92 + 1); c.font = `500 ${small}px ${text}`; c.fillStyle = has === all ? LIT : PALE; c.fillText(p, can ? 7 : 0, h / 2 - small * .3 - 1); if (can) { c.fillStyle = ACT; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.arc(7 - w2 / 2 - 9, h / 2 - small * .3 - small * .32, 4.5, 0, TAU); c.fill(); c.stroke(); } c.restore(); return;
      }
      // on the rim of the cell, letter by letter
      const f = g.frame, R = (f.R + f.rim) / 2, tm = (r.t0 + r.t1) / 2, mid = f.xy(R, tm); if (z > .6 && (mid.x < v.x0 - 330 || mid.x > v.x1 + 330 || mid.y < v.y0 - 330 || mid.y > v.y1 + 330)) return;
      const under = sin(tm) > .12, size = dots ? 17 / z : clamp(17 / z, 40, 60) , font = (k) => (k ? `500 ${size * .9}px ${text}` : `800 ${size}px ${name}`), bits = [...n].map((ch) => [ch, 0]).concat([[' ', 0]], [...p.replace(/ /g, '')].map((ch) => [ch, 1])); if (can) bits.push([' ', 0], ['•', 2]);
      const ws = bits.map(([ch, k]) => { if (k === 2) return size * .5; c.font = font(k); return c.measureText(ch).width; }), sum = ws.reduce((a, x) => a + x, 0), dir = under ? -1 : 1; let along = -sum / 2, t = tm; const speed = (a) => hypot(R * sin(a), R * f.sy * cos(a));
      t = tm; for (let k = 0; k < 24; k++) t -= dir * (sum / 2 / 24) / speed(t);
      c.textAlign = 'center'; c.textBaseline = 'middle'; bits.forEach(([ch, k], j) => { const half = ws[j] / 2; t += dir * half / speed(t); const q = f.xy(R, t), a = Math.atan2(R * f.sy * cos(t), -R * sin(t)) + (under ? Math.PI : 0); if (ch !== ' ') { c.save(); c.translate(q.x, q.y); c.rotate(a); if (k === 2) { c.beginPath(); c.arc(0, 0, 4.5 / z, 0, TAU); c.fillStyle = ACT; c.fill(); c.lineWidth = 1.5 / z; c.strokeStyle = INK; c.stroke(); } else { c.font = font(k); c.fillStyle = k ? (has === all ? LIT : PALE) : LIGHT; c.fillText(ch, 0, size * .06); } c.restore(); } t += dir * half / speed(t); });
    });
  }
  /* the clock runs only while something moves */
  const ask = () => { if (on && !frame) frame = requestAnimationFrame(tick); };
  function tick(t) {
    frame = 0; if (!on || !G[T]) return; let busy = false;
    if (trip) { const u = wave(t, trip.t0, trip.ms), e = out(u), { from: a, to: b } = trip, z = exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * e - trip.dip * sin(e * Math.PI)); cam.x = a.x + (b.x - a.x) * e; cam.y = a.y + (b.y - a.y) * e; cam.z = u < 1 ? z : b.z; if (u >= 1) trip = null; busy = true; }
    if (glide) { const u = 1 - exp(-(t - glide.t0) / 130); cam.x = glide.a.x + (glide.b.x - glide.a.x) * u; cam.y = glide.a.y + (glide.b.y - glide.a.y) * u; if (hypot(glide.b.x - cam.x, glide.b.y - cam.y) * cam.z < .4) glide = null; busy = true; }
    for (const [m, ms] of [[fx.fill, PAGE], [fx.pop, MOVE], [fx.flow, 0]]) for (const [k, e] of m) if (t > e.t0 + (ms || e.ms)) m.delete(k); else busy = true;
    // most frames only move the sheet. It is drawn again when it no longer covers the screen, gets too coarse, or something changed
    const k = cam.z / shot.z, w = (W / 2 + M) * k, h = (H / 2 + M) * k, ox = (shot.x - cam.x) * cam.z, oy = (shot.y - cam.y) * cam.z, still = !trip && !glide && !fingers.size && t - last > 90;
    if (stale || ox - w > -W / 2 || ox + w < W / 2 || oy - h > -H / 2 || oy + h < H / 2 || k > 1.5 || k < .7 || (still && abs(k - 1) > .001)) {
      const lead = (d) => (still || abs(k - 1) > .001 ? 0 : clamp(d * 16, -(M - 12) / cam.z, (M - 12) / cam.z));   // draw ahead of the finger
      Object.assign(shot, { x: cam.x + lead(cam.x - went.x), y: cam.y + lead(cam.y - went.y), z: cam.z }); stale = false; draw(t); shine();
    } else if (fx.box) draw(t, fx.box);
    if (fx.box && !fx.fill.size && !fx.pop.size && !fx.flow.size) fx.box = null; else if (fx.box) busy = true;
    const s = cam.z / shot.z, snapTo = (v) => round(v * dpr) / dpr, at = `translate(${snapTo((shot.x - cam.x) * cam.z + (W / 2 + M) * (1 - s))}px,${snapTo((shot.y - cam.y) * cam.z + (H / 2 + M) * (1 - s))}px) scale(${s})`; sheet.style.transform = glow.style.transform = at; went.x = cam.x; went.y = cam.y;
    if (busy) ask(); else if (abs(s - 1) > .001) { clearTimeout(nap); nap = setTimeout(ask, 100); }
  }
  let nap = 0; const went = { x: 0, y: 0 }, redraw = () => { stale = true; ask(); };
  // a slow ring around everything you can buy, on its own layer so that it costs no drawing
  function shine() {
    const g = G[T], S = snap[T], list = calm.matches || shot.z < NEAR || trees[T].locked ? [] : g.nodes.filter((q) => S.s[q.i] === 'can' && abs(q.x - shot.x) * shot.z < W / 2 + M && abs(q.y - shot.y) * shot.z < H / 2 + M).slice(0, 16);
    while (glow.children.length < list.length) glow.append(document.createElement('i')); while (glow.children.length > list.length) glow.lastChild.remove();
    list.forEach((q, i) => { const e = glow.children[i], r = (q.r * (tops[q.k.kind] || 1) + 6) * shot.z, w = q.k.kind === 'card' ? r * .82 : r; e.className = 'tv-' + q.k.kind; e.style.cssText = `left:${(q.x - shot.x) * shot.z + W / 2 + M - w}px;top:${(q.y - shot.y) * shot.z + H / 2 + M - r}px;width:${2 * w}px;height:${2 * r}px`; });
  }

  /* the panel */
  const cost = (k) => { const p = api.price(k); return { ...p, t: coin(p.n, p.cur) }; };
  const coin = (n, cur) => `${fmt(ceil(n))} ${ceil(n) === 1 ? cur.replace(/s$/, '') : cur}`;
  const bulk = (k) => { const m = api.many?.(k); return m ? `${m.times} level${m.times === 1 ? '' : 's'}, ${fmt(ceil(m.n))}` : 'all you can pay for'; };
  const byId = (id) => { for (let i = 0; i < trees.length; i++) { const j = trees[i].nodes.findIndex((k) => k.id === id); if (j >= 0) return { i, j, k: trees[i].nodes[j] }; } return null; };
  const fill = (html, e = panel) => { if (e.was !== html) e.was = e.innerHTML = html; };       // leaves a button alone while a finger is on it
  function show() {
    const focus = document.activeElement?.closest?.('.tv-panel [data-act]')?.dataset.act, k = trees[T].nodes[sel]; panel.hidden = !view; panel.dataset.view = view === 'node' ? k.id : view || ''; el.classList.toggle('tv-open', !!view); if (!view) { fill(''); return; }
    if (view === 'sum' || view === 'reset') { sumPanel(); return; }
    const s = snap[T].s[sel], l = snap[T].lv[sel], one = k.max === 1, b = trees[T].branches[k.b], now = api.now(k) || '', next = s === 'max' ? '' : api.next(k) || '', other = k.or && byId(k.or), said = { small: b.name, card: 'Unlocks a card', key: 'Changes a rule' }[k.kind];
    const what = s === 'max' ? (one ? '' : `Level ${l}, the last`) : one ? '' : `Level ${l} of ${k.max}`;
    const dim = s === 'dark', nameOf = (id) => (snap[byId(id).i].s[byId(id).j] === 'dark' ? 'Something further off' : null);
    let body = dim ? `<p class="tv-does">Too far off to tell. Buy something next to it, and you see what it does.</p>` : one || s === 'max' ? `<p class="tv-does">${esc(s === 'max' ? now || api.next(k) : next)}</p>` : `<div class="tv-steps"><p><small>${l ? 'Now' : 'Now, level 0'}</small>${esc(now) || 'Nothing yet'}</p>${I.go}<p class="tv-new"><small>Level ${l + 1}</small>${esc(next)}</p></div>`;
    if (other && !dim && s !== 'shut' && s !== 'max') body += `<p class="tv-or">Buying this shuts <button data-act="to" data-id="${esc(k.or)}">${esc(other.k.n)}</button></p>`;
    if (s === 'locked' || s === 'shut' || dim) {
      const needs = (api.needs(k) || []).filter(Boolean), goal = (x) => x.goal || !x.id, way = needs.filter((x) => !goal(x)), done = s === 'locked' && way.some((x) => x.ok), goals = needs.filter((x) => goal(x) && !x.ok);
      const row = (x) => (x.id && byId(x.id) ? `<button data-act="to" data-id="${esc(x.id)}"><span>${esc(nameOf(x.id) || x.text)}</span>${I.go}</button>` : `<p>${I.lock}<span>${esc(x.text)}</span></p>`);
      const open = s === 'shut' ? (way.some((x) => x.id === k.or) || !other ? way : [{ id: k.or, text: `You chose ${other.k.n}` }]) : done ? [] : way;
      body += `<div class="tv-needs"><h3>${s === 'shut' ? 'Shut by your choice' : open.length > 1 ? 'Opens with any one of these' : 'Opens with'}</h3>${open.map(row).join('')}${s === 'shut' ? (api.reset ? '<button data-act="ask"><span>Take the tree back, and choose again</span>' + I.go + '</button>' : '<p><span>Between runs you can take the tree back, and choose again.</span></p>') : (open.length > 1 && goals.length ? '<h3>And this</h3>' : '') + goals.map(row).join('')}</div>`;
    } let buy = s === 'max' ? '<div class="tv-buy"><button class="tv-act" disabled><b>Yours</b></button></div>' : '';       // the way to buy is the last thing in the panel, and as wide as before, so that you can tap it again and again
    if (['can', 'poor'].includes(s)) {
      const p = cost(k), has = api.money(p.cur), later = p.n <= has, many = !one && k.max - l > 1, can = s === 'can', short = later ? esc(api.note || 'Not now') : `${coin(p.n - has, 'more ' + p.cur)} needed`;
      buy = `<div class="tv-buy${one ? '' : ' tv-two'}">${can ? `<button class="tv-act" data-act="buy"><b>Buy</b><span>${p.t}</span></button>` : `<button class="tv-act" disabled><b>${p.t}</b><span>${short}</span></button>`}${one ? '' : can && many ? `<button class="tv-act tv-soft" data-act="max"><b>Buy max</b><span>${bulk(k)}</span></button>` : `<button class="tv-act tv-soft" disabled><b>Buy max</b><span>${can ? 'one level left' : 'nothing yet'}</span></button>`}</div>`;
    }
    if (s === 'can' && k.kind === 'small') body += allSmall();
    const w = want && want !== k.id && byId(want); if (w) body += `<button class="tv-want" data-act="want">${I.back}<span>Back to <b>${esc(nameOf(w.k.id) || w.k.n)}</b></span></button>`; body += buy;
    fill(`<header><span class="tv-pic tv-${k.kind} tv-is-${s}" style="--wash:${G[T].tint[k.b]}">${dim ? '<b class="tv-q">?</b>' : svgOf(k.icon, k.kind)}</span><div><h2>${dim ? 'Not known yet' : esc(k.n)}</h2><p>${esc(dim ? b.name : said)}${what && !dim ? ` · <b>${what}</b>` : ''}</p></div><button class="tv-x" data-act="close" aria-label="Close">${I.x}</button></header>${body}`);
    if (focus && !panel.contains(document.activeElement)) panel.querySelector(`[data-act="${focus}"]`)?.focus();
  }
  // many small steps are one tap, not forty
  const allSmall = () => { const r = api.small?.(trees[T].id) || { times: 0 }; if (r.times < 5) return ''; const all = Object.entries(r.what || {}).sort((a, b) => b[1] - a[1]), some = all.slice(0, 3).map(([n, x]) => esc(n) + (x > 1 ? ` x${x}` : '')).join(', '); return `<button class="tv-want tv-all" data-act="small">${I.all}<span>Buy every small step: <b>${r.times} levels, ${coin(r.n, trees[T].cur)}</b>${some ? `<small>${some}${all.length > 3 ? `, and ${all.length - 3} more` : ''}</small>` : ''}</span></button>`; };
  function sumPanel() {
    const t = trees[T], S = snap[T], spent = api.spent?.(t.id) || 0;
    if (view === 'reset') { fill(`<header><div><h2>Take everything back?</h2><p>You get ${coin(spent, t.cur)}${api.also?.(t.id) ? ` and ${api.also(t.id)}` : ''} back. Every node in this tree closes, and you choose again.</p></div></header><div class="tv-buy tv-two"><button class="tv-act tv-soft" data-act="sum"><b>Keep it</b></button><button class="tv-act" data-act="reset"><b>Take it back</b></button></div>`); return; }
    fill(`<header><div><h2>${esc(t.name)}</h2><p>${S.got} of ${t.nodes.length} nodes full · ${coin(spent, t.cur)} spent</p></div><button class="tv-x" data-act="close" aria-label="Close">${I.x}</button></header><ul class="tv-signs">${[['max', 'Full', 'small'], ['can', 'Buy now', 'small'], ['poor', 'Too dear', 'small'], ['locked', 'Not open yet', 'small'], ['dark', 'Too far off', 'small'], ['shut', 'Shut by a choice', 'small'], ['poor', 'Unlocks a card', 'card'], ['poor', 'Changes a rule', 'key']].map(([s, n, k]) => `<li><canvas data-s="${s}" data-k="${k}"></canvas>${n}</li>`).join('')}</ul>${allSmall()}${api.reset && spent ? `<button class="tv-act tv-soft" data-act="ask"><b>Take it all back</b><span>${fmt(spent)} ${t.cur}</span></button>` : ''}`);
    for (const x of panel.querySelectorAll('canvas')) { const g = x.getContext('2d'), r = 1.5 * dpr / 2; x.width = x.height = 44 * dpr; g.scale(dpr * .5, dpr * .5); g.translate(44, 46); g.lineCap = g.lineJoin = 'round'; const k = x.dataset.k; node(g, { k: { kind: k, icon: k === 'card' ? 'mito' : k === 'key' ? 'nucleus' : 'enzyme' }, r: SIZE[k], tint: WASH.F, wash: WASH[k === 'small' ? 'F' : k === 'card' ? 'F' : 'C'] }, x.dataset.s, x.dataset.s === 'max' ? 1 : 0, r * 1.2, 1); }
  }
  function frameUi() {
    el.dataset.shape = trees[T].shape; const tabs = $('.tv-tabs'), S = snap[T], html = trees.map((t, i) => `<button role="tab" aria-selected="${i === T}" data-act="tab" data-i="${i}" class="${t.locked ? 'tv-far' : ''}"><b>${esc(t.name)}</b><small>${t.locked ? I.lock + 'not yet' : coin(api.money(t.cur), t.cur)}</small>${!t.locked && snap[i].can ? '<i class="tv-dot" aria-label="Something to buy"></i>' : ''}</button>`).join('');
    if (tabs.was !== html) { const f = document.activeElement?.closest?.('.tv-tabs [data-i]')?.dataset.i; tabs.was = tabs.innerHTML = html; if (f) tabs.querySelector(`[data-i="${f}"]`)?.focus(); }
    const t = trees[T], list = S.can ? advised() : [], best = list[(list.findIndex((x) => x.q.i === sel) + 1) % (list.length || 1)] || null, lock = $('.tv-veil'), nx = $('.tv-next'); lock.hidden = !t.locked; if (t.locked) lock.innerHTML = `${I.lock}<p>${esc(t.lockedText || 'You have not come this far yet.')}</p>`;
    $('.tv-tools').hidden = !!t.locked; const c = t.locked ? null : cheapest(), reach = t.locked || S.can ? 0 : t.nodes.filter((k, i) => S.s[i] === 'poor' && within(k)).length; nx.classList.toggle('tv-go', S.can > 0); nx.disabled = !S.can && !c;
    fill(best ? `<b${best.q.k.n.length > 12 ? ' class="long"' : ''}>${esc(best.q.k.n)}</b><small>${esc((W < 480 ? best.why?.replace('Leads to ', '→ ') : best.why) || `${S.can} ready`)}</small>` : reach ? `<b>In reach</b><small>${reach} to buy later</small>` : c ? `<b>Closest</b><small>${fmt(ceil(api.price(c.k).n - api.money(api.price(c.k).cur)))} more ${esc(api.price(c.k).cur)}</small>` : '<b>All done</b>', nx);
  }
  const within = (k) => { const p = api.price(k); return p.n <= api.money(p.cur); };      // paid for, but not now: the host says so in `note`
  const cheapest = () => { if (!G[T]) return null; let b = null, low = Infinity; snap[T].s.forEach((s, i) => { if (s === 'poor') { const p = api.price(trees[T].nodes[i]), d = p.n - api.money(p.cur); if (d < low) { low = d; b = G[T].nodes[i]; } } }); return b; };

  /* doing things */
  function pick(i, go = true) { sel = i; view = 'node'; stale = true; show(); frameUi(); if (go) fly(spotOf(G[T].nodes[i])); live.textContent = ''; }
  function unpick() { sel = -1; view = null; want = null; show(); frameUi(); const q = tame(cam); if (hypot(q.x - cam.x, q.y - cam.y) * cam.z > 1) fly(q, MOVE); redraw(); }
  function travel(id) { const q = byId(id); if (!q || trees[q.i].locked) return; if (q.i !== T) { want = null; tab(q.i, q.j); } else pick(q.j); }
  // what is ready, the best advice first. The host may say why: api.advice(node) gives { at, why }, and the lowest `at` wins
  function advised() { if (!G[T]) return []; const S = snap[T]; return G[T].nodes.filter((q) => S.s[q.i] === 'can').map((q) => ({ q, at: q.i, ...api.advice?.(q.k) })).sort((a, b) => a.at - b.at); }
  function next() {
    const g = G[T], S = snap[T]; if (S.can && api.advice) { const a = advised(), i = a.findIndex((x) => x.q.i === sel); want = null; return pick(a[(i + 1) % a.length].q.i); }
    const list = g.nodes.filter((q) => (S.can ? S.s[q.i] === 'can' : S.s[q.i] === 'poor' && within(q.k))); if (!list.length) { const c = cheapest(); if (c) { want = null; pick(c.i); } return; }
    // round the regions in a fixed order, starting from where you are
    const at = sel >= 0 ? sel : list.reduce((a, q) => (hypot(q.x - cam.x, q.y - cam.y) < hypot(a.x - cam.x, a.y - cam.y) ? q : a)).i - 1; want = null; pick((list.find((q) => q.i > at) || list[0]).i);
  }
  function refresh(first) {
    const old = snap[T]; trees.forEach((_, i) => { snap[i] = read(i); }); if (!on) return; const S = snap[T], g = G[T];
    if (g && old && !first && !calm.matches) {
      const t = performance.now(); let wait = 0;
      S.lv.forEach((l, i) => { if (l > old.lv[i]) { fx.fill.set(i, { t0: t, from: old.lv[i] / trees[T].nodes[i].max, to: l / trees[T].nodes[i].max }); fx.pop.set(i, { t0: t, kind: 'buy', was: old.s[i] }); } });
      const lit = new Map(); for (const l of g.links) { const a = share(l, old), b = share(l, S); if (b > a) { const ms = min(PAGE, MOVE + l.len * .3 * slow); fx.flow.set(l, { t0: t + HIT, ms, from: a, to: b }); wait = max(wait, ms); if (b >= 1) lit.set(l.b, t + HIT + ms - 20 * slow); } }
      let turned = 0; S.s.forEach((s, i) => { if (old.s[i] === 'dark' && s !== 'dark') fx.pop.set(i, { t0: t + HIT + PAGE + 40 * slow * turned++, kind: 'open', was: 'dark' }); else if (old.s[i] === 'locked' && s !== 'locked') fx.pop.set(i, { t0: lit.get(i) || t + PAGE, kind: 'open', was: 'locked' }); else if (s === 'shut' && old.s[i] !== 'shut') fx.pop.set(i, { t0: t + 200, kind: 'shut', was: old.s[i] }); });
      const fresh = trees[T].nodes.filter((_, i) => old.s[i] === 'locked' && S.s[i] !== 'locked').map((k) => k.n); if (fresh.length) live.textContent = `Now open: ${fresh.join(', ')}`;
    }
    for (const [i, m] of [[0, fx.fill], [0, fx.pop], [1, fx.flow]]) for (const k of m.keys()) for (const q of i ? [k.pts[0], k.pts[k.pts.length - 1], k.pts[k.pts.length >> 1]] : [g.nodes[k]]) { const b = fx.box ||= { x0: q.x, x1: q.x, y0: q.y, y1: q.y }, r = i ? 24 : 96; b.x0 = min(b.x0, q.x - r); b.x1 = max(b.x1, q.x + r); b.y0 = min(b.y0, q.y - r); b.y1 = max(b.y1, q.y + r); }
    const same = old && !first && S.s.every((x, i) => x === old.s[i]) && S.lv.every((x, i) => x === old.lv[i]); frameUi(); if (view) show(); if (!same) redraw();
  }
  function purchase(times) { const k = trees[T].nodes[sel]; if (!k || snap[T].s[sel] !== 'can') return 0; const n = api.buy(k, times === 1 ? 1 : k.max - snap[T].lv[sel]); refresh(); return n; }
  let shownTree = -1;
  function tab(i, at = -1) {
    if (seenTree >= 0 && G[seenTree] && !trees[seenTree].locked) cams[seenTree] = { ...cam }; seenTree = -1; const was = shownTree; shownTree = i; T = i; sel = -1; view = null; fx.fill.clear(); fx.pop.clear(); fx.flow.clear(); fx.box = null; stale = true; trip = glide = null; snap[i] = read(i); clearTimeout(growing);
    if (!G[i]) { const end = performance.now() + 24; if (!ready(i, () => performance.now() > end)) { frameUi(); show(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, sheet.width, sheet.height); glow.textContent = ''; const w = $('.tv-veil'); w.hidden = false; w.innerHTML = '<p>The tree is still growing…</p>'; growing = setTimeout(() => { if (on && T === i) tab(i, at); }, 0); return; } }
    frameUi(); show();
    seenTree = i; el.dataset.shape = trees[i].shape; Object.assign(cam, whole()); if (trees[i].locked) { ask(); return; }
    if (at >= 0) { pick(at); return; }
    const S = snap[i], g = G[i], from = cams[i] || { ...(g.roots[0] ? g.nodes[g.roots[0].b] : g.nodes.find((q) => !q.k.from.length) || g.nodes[0]) }, can = g.nodes.filter((q) => S.s[q.i] === 'can'), soon = cheapest();
    const q = can.length ? can.reduce((a, b) => (hypot(b.x - from.x, b.y - from.y) < hypot(a.x - from.x, a.y - from.y) ? b : a)) : soon || g.nodes.find((n) => !n.k.from.length) || g.nodes[0], by = g.nodes.filter((n) => hypot(n.x - q.x, n.y - q.y) < 330), mid = { x: q.x * .35 + .65 * by.reduce((a, n) => a + n.x, 0) / by.length, y: q.y * .35 + .65 * by.reduce((a, n) => a + n.y, 0) / by.length, k: q.k }, bare = !cams[i] && g.roots.length > 2 && S.lv.every((x) => !x), to = tame(bare ? spotOf({ x: 0, y: 50, k: q.k }, NAMES + .02) : spotOf(mid, home()));   // the first time, you see the middle and the roads out of it
    Object.assign(cam, to); ask(); if (was >= 0 && was !== i) Mo.wipe(map, { side: i > was ? 'right' : 'left', s: 40, ms: Mo.PAGE });      // another tree is laid over the last one, from the side it is on
  }

  /* fingers, mouse, keys */
  const fingers = new Map(); let trail = [], grab = null, moved = 0, tapped = null;
  const at = (e) => { const r = map.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const hold = () => { const f = [...fingers.values()], m = f.length > 1 ? { x: (f[0].x + f[1].x) / 2, y: (f[0].y + f[1].y) / 2, d: hypot(f[0].x - f[1].x, f[0].y - f[1].y) } : { ...f[0], d: 0 }; grab = { m, cam: { ...cam } }; };
  map.addEventListener('pointerdown', (e) => { if (trees[T].locked || !G[T] || e.button > 0) return; map.setPointerCapture(e.pointerId); if (!fingers.size) moved = 0; fingers.set(e.pointerId, at(e)); trip = glide = null; trail = []; hold(); });
  map.addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, at(e)); const f = [...fingers.values()], g = grab.cam;
    if (f.length > 1) { const m = { x: (f[0].x + f[1].x) / 2, y: (f[0].y + f[1].y) / 2, d: hypot(f[0].x - f[1].x, f[0].y - f[1].y) }, z = clamp(g.z * m.d / (grab.m.d || 1), zmin(), zmax); moved = 99; const wx = g.x + (grab.m.x - W / 2) / g.z, wy = g.y + (grab.m.y - H / 2) / g.z; Object.assign(cam, tame({ x: wx - (m.x - W / 2) / z, y: wy - (m.y - H / 2) / z, z })); ask(); return; }
    const p = f[0]; moved = max(moved, hypot(p.x - grab.m.x, p.y - grab.m.y)); if (moved < 7) return;
    const raw = { x: g.x - (p.x - grab.m.x) / g.z, y: g.y - (p.y - grab.m.y) / g.z, z: g.z }, ok = tame(raw); cam.x = ok.x + (raw.x - ok.x) * .28; cam.y = ok.y + (raw.y - ok.y) * .28; trail.push({ ...p, t: e.timeStamp }); if (trail.length > 8) trail.shift(); ask();
  });
  const lift = (e) => {
    if (!fingers.has(e.pointerId)) return; const p = fingers.get(e.pointerId); fingers.delete(e.pointerId); if (fingers.size) { hold(); trail = []; return; }
    if (e.type === 'pointercancel') { settleDown(0, 0); return; } if (moved < 7) { tap(p, e.timeStamp); return; }
    const tl = trail.filter((q) => e.timeStamp - q.t < 90), a = tl[0], b = tl[tl.length - 1], dt = a && b.t - a.t; settleDown(dt > 8 ? (b.x - a.x) / dt : 0, dt > 8 ? (b.y - a.y) / dt : 0);
  };
  // a flick goes a little further and stops inside the tree, never past it
  const settleDown = (vx, vy) => { const k = 150, d = hypot(vx, vy) * k, cap = min(W, H) * .8, f = d > cap ? cap / d : 1, to = tame({ x: cam.x - vx * k * f / cam.z, y: cam.y - vy * k * f / cam.z, z: cam.z }); if (hypot(to.x - cam.x, to.y - cam.y) * cam.z < .5) return; if (calm.matches) { Object.assign(cam, tame(cam)); ask(); return; } glide = { a: { ...cam }, b: to, t0: performance.now() }; ask(); };
  const hit = (p) => { const x = cam.x + (p.x - W / 2) / cam.z, y = cam.y + (p.y - H / 2) / cam.z; let b = null, low = 1e9; for (const q of G[T].nodes) { const d = hypot(q.x - x, (q.y + 6) - y), r = max(q.r + 16, 23 / cam.z); if (d < r && d < low) { low = d; b = q; } } return b; };
  function tap(p, t) {
    const x = cam.x + (p.x - W / 2) / cam.z, y = cam.y + (p.y - H / 2) / cam.z, twice = tapped && t - tapped.t < 320 && hypot(tapped.x - p.x, tapped.y - p.y) < 34; tapped = { ...p, t };
    if (cam.z < NEAR) { const q = G[T].nodes.reduce((a, b) => (hypot(b.x - x, b.y - y) < hypot(a.x - x, a.y - y) ? b : a)); if (view) unpick(); tapped = null; fly(tame(spotOf({ x: (x + q.x) / 2, y: (y + q.y) / 2, k: q.k }, home()))); return; }
    const q = hit(p); if (q && !(twice && q.i === sel)) { if (q.i !== sel && want !== q.k.id) want = null; pick(q.i); return; }
    if (twice) { tapped = null; if (cam.z < 1.35) zoomAt(p.x, p.y, max(home(), cam.z * 1.5), true); else fly(whole()); return; }
    if (view && !q) unpick();
  }
  // The panel opens under the finger that tapped a node, and the same tap would press whatever button lands there.
  el.addEventListener('click', (e) => { if (e.detail && tapped && e.timeStamp - tapped.t < 350 && !map.contains(e.target)) { e.stopPropagation(); e.preventDefault(); } }, true);
  map.addEventListener('pointerup', lift); map.addEventListener('pointercancel', lift);
  map.addEventListener('wheel', (e) => { e.preventDefault(); if (trees[T].locked || !G[T]) return; const p = at(e); zoomAt(p.x, p.y, cam.z * exp(-clamp(e.deltaY * (e.deltaMode ? 24 : 1), -240, 240) * (e.ctrlKey ? .008 : .0016))); }, { passive: false });
  map.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (trees[T].locked || !G[T]) return;
    if (d) { e.preventDefault(); const o = sel >= 0 ? G[T].nodes[sel] : { x: cam.x, y: cam.y + (freeMid() - H / 2) / cam.z, i: -1 }; let b = null, low = 1e9; for (const q of G[T].nodes) if (q.i !== o.i) { const a = (q.x - o.x) * d[0] + (q.y - o.y) * d[1], s = abs((q.x - o.x) * d[1]) + abs((q.y - o.y) * d[0]); if (o.i < 0 ? a + s < low : a > 12 && a + s * 1.8 < low) { low = o.i < 0 ? hypot(a, s) : a + s * 1.8; b = q; } } if (b) pick(b.i); }
    else if (e.key === '+' || e.key === '=') act('in'); else if (e.key === '-') act('out'); else if (e.key === '0') act('whole'); else if (e.key === 'n') act('next'); else if (e.key === 'Enter' && sel >= 0) purchase(1);
  });
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && view) { e.stopPropagation(); unpick(); map.focus(); } });
  function act(a, b) {
    if (a === 'back') onBack?.(); else if (!G[T] && a !== 'tab') return; else if (a === 'tab') { if (+b.dataset.i !== T) { want = null; tab(+b.dataset.i); } } else if (a === 'whole') { if (view) unpick(); fly(whole()); }
    else if (a === 'in' || a === 'out') zoomAt(W / 2, view === 'node' ? H / 2 + (G[T].nodes[sel].y - cam.y) * cam.z : freeMid(), a === 'in' ? (cam.z < .6 ? home() : cam.z * 1.45) : cam.z / 1.45, true);
    else if (a === 'next') next(); else if (a === 'close') unpick(); else if (a === 'sum') { sel = -1; view = view === 'sum' ? null : 'sum'; show(); redraw(); } else if (a === 'ask') { view = 'reset'; show(); }
    else if (a === 'reset') { api.reset(trees[T].id); view = null; refresh(true); show(); fly(whole()); } else if (a === 'buy') purchase(1); else if (a === 'max') purchase(Infinity); else if (a === 'small') { api.small(trees[T].id, true); refresh(); show(); }
    else if (a === 'to') { const id = trees[T].nodes[sel]?.id; if ('locked dark'.includes(snap[T].s[sel])) want ||= id; travel(b.dataset.id); } else if (a === 'want') { const w = want; want = null; travel(w); }
  }
  let held = 0, quiet = false; const drop = () => { clearInterval(held); clearTimeout(held); held = 0; };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; if (quiet) { quiet = false; return; } act(b.dataset.act, b); });
  // hold Buy to keep buying
  el.addEventListener('pointerdown', (e) => { quiet = false; if (!e.target.closest('[data-act=buy]')) return; drop(); held = setTimeout(() => { quiet = true; held = setInterval(() => { if (!purchase(1)) drop(); }, 170); }, 420);
    const end = () => { drop(); for (const n of ['pointerup', 'pointercancel']) removeEventListener(n, end); setTimeout(() => { quiet = false; }, 60); }; for (const n of ['pointerup', 'pointercancel']) addEventListener(n, end); });

  const size = () => {
    if (!on) return; const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; const before = W, d = min(2.5, devicePixelRatio || 1); if (w === W && h === H && d === dpr) return; dpr = d; W = w; H = h; sheet.width = round((W + 2 * M) * dpr); sheet.height = round((H + 2 * M) * dpr); sheet.style.cssText = `left:${-M}px;top:${-M}px;width:${W + 2 * M}px;height:${H + 2 * M}px`; glow.style.cssText = `left:${-M}px;top:${-M}px`; stale = true;
    if (before && G[T]) { if (trees[T].locked || cam.z <= zmin() * 1.02) Object.assign(cam, whole()); else if (sel >= 0) Object.assign(cam, spotOf(G[T].nodes[sel], cam.z)); else Object.assign(cam, tame(cam)); trip = null; tick(performance.now()); }
  };
  new ResizeObserver(size).observe(el);
  return {
    open(id, nodeId) {
      const was = on; on = true; el.hidden = false; const st = getComputedStyle(el); FACE = name = st.getPropertyValue('--name').trim() || "'Londrina Solid', Palatino, Georgia, serif"; text = st.getPropertyValue('--text').trim() || "'Alegreya Sans', 'Gill Sans', 'Segoe UI', sans-serif"; size();
      const fonts = document.fonts; if (fonts?.load) Promise.all([fonts.load(`600 17px ${name}`), fonts.load(`500 15px ${text}`)]).then(() => { labels.clear(); redraw(); }, () => {});
      trees.forEach((_, i) => { snap[i] = read(i); }); const n = nodeId && byId(nodeId); let i = n ? n.i : id ? trees.findIndex((t) => t.id === id) : was || cams[T] ? T : max(0, trees.findIndex((t, j) => !t.locked && snap[j].can)); if (i < 0) i = 0; want = null; tab(i, n ? n.j : -1);
    },
    refresh() { refresh(); },
    close() { if (on && G[T] && !trees[T].locked) { cams[T] = { ...cam }; PLACE.set(trees[T].id, cams[T]); } on = false; el.hidden = true; view = null; sel = -1; show(); cancelAnimationFrame(frame); clearTimeout(nap); frame = 0; drop(); },
    // for tests and for pointing at a node: where it is on the screen
    where(id) { const q = byId(id), n = q && q.i === T && G[T]?.nodes[q.j]; if (!n) return null; const r = map.getBoundingClientRect(); return { x: r.left + W / 2 + (n.x - cam.x) * cam.z, y: r.top + H / 2 + (n.y - cam.y) * cam.z, r: n.r * cam.z }; },
    get state() { return { tree: trees[T].id, node: sel >= 0 ? trees[T].nodes[sel].id : null, zoom: cam.z, x: cam.x, y: cam.y, moving: !!(trip || glide) }; },
  };
}
