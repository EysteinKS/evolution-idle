// Ideas, the way a people of the sea would keep them: drawn in the sand, like the nests some fish build.
// Light runs along the furrows and gathers in what is known.
import { LIGHT, SHADE, LIT, FLAT } from './gl.js';
import { Sheet, blur, rng, blob, line, dot, oval, linear, radial, TAU } from './relief.js';
import { common } from './cell.js';

export const NODES = {
  fire: { name: 'Fire', at: [.12, .878], price: 2, line: 'It burns under water. Please stop asking how.' },
  tools: { name: 'Tools', at: [.45, .885], price: 2, line: 'A rock with a purpose.' },
  word: { name: 'First word', at: [.82, .878], price: 3, line: 'It was “mine”.' },
  herbs: { name: 'Herbs', at: [.285, .708], price: 5, needs: ['fire', 'tools'], line: 'Some of them help. We know which ones now.' },
  farming: { name: 'Farming', at: [.52, .702], price: 18, needs: ['tools'], line: 'Food that waits for you. Most of it.' },
  stories: { name: 'Stories', at: [.708, .680], price: 9, needs: ['word'], fork: 'counting', line: 'Remembers things that never happened.' },
  counting: { name: 'Counting', at: [.912, .690], price: 9, needs: ['word'], fork: 'stories', line: 'One, two, many, taxes.' },
  glass: { name: 'Glass', at: [.085, .562], price: 45, needs: ['fire'], line: 'Sand that has been through something.' },
  medicine: { name: 'Medicine', at: [.325, .518], price: 12, needs: ['herbs'], line: 'Change one thing about a living creature. Ask first.' },
  breeding: { name: 'Breeding', at: [.575, .508], price: 60, needs: ['farming'], line: 'Choosing the parents. Politely.' },
  writing: { name: 'Writing', at: [.835, .500], price: 40, needs: ['stories', 'counting'], any: true, line: 'Now the stories can’t change. Much.' },
  lenses: { name: 'Lenses', at: [.14, .345], price: 90, needs: ['glass'], line: 'Small things become everybody’s problem.' },
  maps: { name: 'Maps', at: [.875, .272], price: 70, needs: ['writing'], line: 'You are here. Here be you.' },
  gene: { name: 'Gene editing', at: [.53, .165], price: 400, needs: ['lenses', 'medicine', 'breeding'], big: true, line: 'Rewrite the body you are still using.' },
};
export const LINKS = []; for (const k in NODES) for (const n of NODES[k].needs || []) LINKS.push([n, k]);

// the drawings, in a box of about 24 by 24
const P = (d) => new Path2D(d), GLYPH = {
  fire: P('M0 12C-9 11-10 3-5-3-4 0-2 1-1-1-3-6 0-11 4-13 3-7 10-3 8 5 7 10 4 12 0 12ZM0 12C-3 9-2 6 1 3 4 6 4 9 0 12'), tools: P('M-9 12L4-5M-3-8L3-13 13-3 8 2ZM-1-6L6 1'),
  word: P('M-12-9H12V5H-1L-7 12V5H-12ZM-1-5V0M-1 2.400V2.500'), herbs: P('M0 13C1 5 0-3-1-12M0 6C-8 6-11 1-11-3-5-3-1 0 0 6M0 1C8 1 11-4 11-8 5-8 1-5 0 1M-1-6C-6-6-8-9-8-12M-1-7C3-7 5-10 5-13'),
  farming: P('M0 13V-3M0-3C-4-5-4-10 0-13 4-10 4-5 0-3M0 3C-6 3-9-1-9-5-4-5 0-2 0 3M0 3C6 3 9-1 9-5 4-5 0-2 0 3M0 9C-6 9-9 5-9 1M0 9C6 9 9 5 9 1'), stories: P('M4-12C-6-12-12-5-10 3-8 11 2 14 9 8 0 9-6 0 4-12ZM9-9V-3M6-6H12'),
  counting: P('M-10-9V9M-4-10V9M2-9V10M8-10V9M-13 5L12-5'), glass: P('M-8-12H8C8-3 5 0 0 0-5 0-8-3-8-12ZM0 0V10M-6 11H6M-7-7C-3-5 3-9 7-7'),
  medicine: P('M0 12C-15 1-13-10-6-10-3-10-1-8 0-5 1-8 3-10 6-10 13-10 15 1 0 12ZM0-3V5M-4 1H4'), breeding: P('M0-13C7-13 11 0 11 4 11 10 6 13 0 13-6 13-11 10-11 4-11 0-7-13 0-13ZM-4-3V-2.900M4 2V2.100M-3 7V7.100M3-6V-5.900'),
  writing: P('M-10-12H10V12H-10ZM-6-6C-3-9-1-3 2-6 4-8 5-6 6-6M-6 0C-3-3-1 3 2 0 4-2 5 0 6 0M-6 6C-4 4-2 8 0 6'), lenses: P('M-3-12A9 9 0 1 1-3 6 9 9 0 1 1-3-12ZM4 3L12 12M-8-3C-6-7-1-8 1-6'),
  maps: P('M-12-9L-4-12 4-9 12-12V9L4 12-4 9-12 12ZM-4-12V9M4-9V12M6-2L10 2M10-2L6 2'), gene: P('M-9-24C-9-12 9-12 9 0 9 12-9 12-9 24M9-24C9-12-9-12-9 0-9 12 9 12 9 24M-7-19H7M-3-14H3M-6-5H6M-8 0H2M-6 5H6M-3 14H3M-7 19H7'),
};

export class Tree {
  constructor(stage) {
    this.st = stage; this.t = 0; this.have = new Set(['fire', 'tools', 'word', 'herbs']); this.gone = new Set(); this.sel = 'medicine'; this.pop = {}; const S = this.S = new Sheet(stage, 1024, 1024); common(S);
    S.add('ring', { w: 72, h: 72, res: 3, flat: true, color: (g) => { for (let k = 0; k < 5; k++) { g.lineWidth = 9 - k * 1.8; g.strokeStyle = `rgba(255,255,255,${.10 + k * .10})`; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.stroke(); } } });
    S.add('arc', { w: 72, h: 72, res: 3, flat: true, color: (g) => { for (let a = 0; a < 40; a++) { g.lineWidth = 1 + a * .12; g.lineCap = 'butt'; g.strokeStyle = `rgba(255,255,255,${a / 42})`; g.beginPath(); g.arc(0, 0, 30, a * .055, a * .055 + .062); g.stroke(); } } });
    S.add('lasso', { w: 72, h: 72, res: 4, flat: true, color: (g) => { for (let i = 0; i < 9; i++) { g.lineWidth = 2.4; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, 30, i / 9 * TAU, (i + .62) / 9 * TAU); g.stroke(); } } });
    S.add('stone', { w: 34, h: 26, res: 4, dome: 8, pow: .6, inflate: 3, color: (g) => { blob(g, [[-15, 1], [-10, -10], [3, -12], [14, -6], [15, 5], [6, 11], [-9, 10]]); g.fillStyle = linear(g, 0, -12, 0, 12, '#fff3da', '#efd9b8'); g.fill(); line(g, [[-13, 4], [0, 7], [13, 2]], 'rgba(190,120,100,.35)', 2); } });
  }
  state(k) { const n = NODES[k]; if (this.have.has(k)) return 'owned'; if (this.gone.has(k)) return 'gone'; const ok = !n.needs || (n.any ? n.needs.some((q) => this.have.has(q)) : n.needs.every((q) => this.have.has(q))); return !ok ? 'locked' : this.insight >= n.price ? 'buy' : 'reach'; }
  /** Where everything lies, for a scene of w by h below y0. */
  place(W, H, top, h) { this.W = W; this.H = H; const s = this.s = Math.min(1.22, h / 430, W / 356); this.R = 22.5 * s; for (const k in NODES) { const [u, v] = NODES[k].at; NODES[k].x = 10 + u * (W - 20); NODES[k].y = top + v * h; NODES[k].r = NODES[k].big ? 40 * s : this.R; } this.bake(); }
  /** How far below its middle a drawing has its name. */
  label(q) { return q.r * (q.big ? 1.24 : 1.40) + 8; }
  link(a, b) { const A = NODES[a], B = NODES[b], dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy), k = ((a.length * 7 + b.length * 3) % 5 - 2) * .05, p = []; for (let i = 0; i <= 10; i++) { const u = i / 10, w = Math.sin(u * Math.PI) * l * k + Math.sin(u * TAU) * 2.5; p.push([A.x + dx * u - dy / l * w, A.y + dy * u + dx / l * w]); } const cut = (p0, q) => Math.hypot(p0[0] - q.x, p0[1] - q.y) > q.r + 3; return p.filter((q) => cut(q, A) && cut(q, B)); }
  bake() {
    const { W, H, s } = this, K = 1.25, w = Math.round(W * K), h = Math.round(H * K), n = w * h, Z = new Float32Array(n), r = rng(9), mk = (k = K) => { const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); const g = c.getContext('2d', { willReadFrequently: true }); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#fff'; return g; };
    const read = (g, b) => { const d = g.getImageData(0, 0, w, h).data, o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = d[i * 4 + 3] / 255; return b ? blur(o, w, h, b * K, 2) : o; }, add = (f, b, amt) => { const g = mk(); f(g); const m = read(g, b); for (let i = 0; i < n; i++) Z[i] += m[i] * amt * K; return m; };
    const each = (f) => { for (const k in NODES) f(k, NODES[k], this.state(k)); }, links = LINKS.map(([a, b]) => ({ a, b, p: this.link(a, b), on: this.have.has(a), both: this.have.has(a) && this.have.has(b), dead: this.gone.has(a) || this.gone.has(b), open: this.state(b) !== 'locked' })); this.links = links;
    const dots = (g, p, d, q) => { let run = 0; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); while (run < l) { const u = run / l; dot(g, p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u, q); run += d; } run -= l; } };
    const glyph = (g, k, x, y, wd) => { const q = NODES[k].big ? 1.06 * s : .96 * s; g.save(); g.translate(x, y); g.scale(q, q); g.lineWidth = wd / q; g.stroke(GLYPH[k]); g.restore(); };
    // furrows with banks; what is not open yet is only a row of dimples
    add((g) => { for (const l of links) if (l.on && !l.dead) line(g, l.p, '#fff', 13 * s); }, 2.6, 2.4); add((g) => { for (const l of links) if (l.on && !l.dead) line(g, l.p, '#fff', 6 * s); }, 1.6, -5.4); add((g) => { for (const l of links) if (!l.on || l.dead) dots(g, l.p, 9.5 * s, 2.3 * s); }, 1, -3);
    // mounds and dishes
    add((g) => each((k, q, st) => { if (st !== 'gone') { g.globalAlpha = st === 'locked' ? (q.big ? .8 : .35) : 1; dot(g, q.x, q.y, q.r * 1.12); } }), 5, 4.6); add((g) => each((k, q, st) => { if (st !== 'gone') { g.globalAlpha = st === 'locked' ? .7 : 1; dot(g, q.x, q.y, q.r * (st === 'owned' ? .70 : .82)); } }), 3.4, -6.4);
    // rings: the pattern says what state it is in
    add((g) => each((k, q, st) => { const ring = (f, wd) => { g.lineWidth = wd * s; g.beginPath(); g.arc(q.x, q.y, q.r * f, 0, TAU); g.stroke(); }, rays = (m, a, b, wd) => { for (let i = 0; i < m; i++) { const t = i / m * TAU + .1; g.lineWidth = wd * s * (.8 + r() * .4); g.beginPath(); g.moveTo(q.x + Math.cos(t) * q.r * a, q.y + Math.sin(t) * q.r * a); g.lineTo(q.x + Math.cos(t) * q.r * (b + (i % 2) * .05), q.y + Math.sin(t) * q.r * (b + (i % 2) * .05)); g.stroke(); } };
      if (st === 'owned') { ring(.76, 2.4); rays(q.big ? 40 : 24, .86, 1.16, 2.5); } else if (st === 'buy') { ring(.86, 2.8); ring(1.08, 2.2); } else if (st === 'reach') ring(.94, 2.8); else if (q.big) { g.globalAlpha = .75; ring(.80, 3); rays(36, .92, 1.16, 2.8); g.globalAlpha = 1; } else if (st === 'gone') for (let i = 0; i < 4; i++) line(g, [[q.x - q.r, q.y - 12 * s + i * 8 * s], [q.x - 6 * s, q.y - 15 * s + i * 8 * s], [q.x + 8 * s, q.y - 10 * s + i * 8 * s], [q.x + q.r, q.y - 13 * s + i * 8 * s]], '#fff', 2.4); }), .9, 4.4);
    add((g) => each((k, q, st) => { if (st === 'gone') return; g.globalAlpha = st === 'locked' ? .75 : 1; glyph(g, k, q.x, q.y, 4 * s); }), .8, -3.6);
    const beads = (q) => { const m = q.big ? 24 : 12, o = []; for (let i = 0; i < m; i++) { const t = (i + .5) / m * TAU + .1; o.push([q.x + Math.cos(t) * q.r * 1.32, q.y + Math.sin(t) * q.r * 1.32, (i % 2 ? 2.7 : 2.1) * s, i % 4]); } return o; }; add((g) => each((k, q, st) => { if (st === 'owned') for (const [x, y, d] of beads(q)) dot(g, x, y, d); }), .7, 3.6);
    const grit = []; for (let i = 0; i < 90; i++) grit.push([r() * W, r() * H, .8 + r() * r() * 3.4, r()]); const free = (x, y, d) => Object.values(NODES).every((q) => Math.hypot(q.x - x, q.y + 6 - y) > q.r * 1.2 + d) && links.every((l) => l.p.every((p) => Math.hypot(p[0] - x, p[1] - y) > d + 5)); const stones = grit.filter(([x, y, q]) => free(x, y, q + 9)); add((g) => { for (const [x, y, q] of stones) dot(g, x, y, q); }, .7, 4);
    const cut = mk(); each((k, q) => { dot(cut, q.x, q.y, q.r * 1.25); const wd = q.name.length * 3.7; cut.fillRect(q.x - wd, q.y + this.label(q) - 10, wd * 2, 20); }); for (const l of links) line(cut, l.p, '#fff', 14 * s); const C = read(cut, 7);
    const lit = mk(); each((k, q, st) => { if (st === 'owned') dot(lit, q.x, q.y, q.r * .8); }); for (const l of links) if (l.both) line(lit, l.p, '#fff', 6 * s); else if (l.on && l.open && !l.dead) { const m = l.p.length; l.p.forEach((q, i) => { lit.globalAlpha = 1 - i / m; dot(lit, q[0], q[1], 3.4 * s); }); lit.globalAlpha = 1; } const A = read(lit, 3);
    const out = new Uint8Array(n * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, gx = (Z[y * w + Math.max(0, x - 1)] - Z[y * w + Math.min(w - 1, x + 1)]) / 2, gy = (Z[Math.max(0, y - 1) * w + x] - Z[Math.min(h - 1, y + 1) * w + x]) / 2, l = Math.sqrt(1 + gx * gx + gy * gy); out[i * 4] = 127.5 + 127 * gx / l; out[i * 4 + 1] = 127.5 + 127 * gy / l; out[i * 4 + 2] = 255 * C[i]; out[i * 4 + 3] = 255 * A[i]; }
    // colour laid into the sand: dark wet lines, shells round what is known, pebbles
    const ink = mk(2); each((k, q) => { ink.save(); ink.translate(q.x, q.y + this.label(q)); ink.scale(q.name.length * 4.9, 17); ink.fillStyle = radial(ink, 0, 0, 1, 'rgba(255,238,196,.80)', 'rgba(255,238,196,.62)', 'rgba(255,236,190,0)'); ink.fillRect(-1, -1, 2, 2); ink.restore(); });
    each((k, q, st) => { if (st === 'gone') return; ink.globalAlpha = 1; ink.strokeStyle = { owned: 'rgba(120,18,56,.95)', buy: 'rgba(4,58,62,.95)', reach: 'rgba(58,46,30,.80)', locked: q.big ? 'rgba(74,36,96,.62)' : 'rgba(74,58,36,.55)' }[st]; glyph(ink, k, q.x, q.y, (st === 'owned' ? 2.9 : 2.5) * s);
      if (st === 'owned') for (const [x, y, d, c] of beads(q)) { ink.fillStyle = 'rgba(70,30,30,.45)'; dot(ink, x + .6, y + 1.1, d + .7); dot(ink, x, y, d, ['#fffaf0', '#e5533f', '#fffaf0', '#8a3f9a'][c]); } });
    for (const [x, y, q, c] of stones) { ink.fillStyle = ['#f7ead2', '#8a5a48', '#d98a70', '#5d6f6a', '#fff8ea'][c * 5 | 0]; oval(ink, x, y, q, q * .8, c * 6); }
    const star = (x, y, R, c, a) => { if (!free(x, y, R * .8)) return; ink.save(); ink.translate(x, y); ink.rotate(a); ink.globalAlpha = 1; const p = []; for (let i = 0; i < 10; i++) { const t = i / 10 * TAU, q = i % 2 ? R * .40 : R; p.push([Math.cos(t) * q, Math.sin(t) * q]); } blob(ink, p); ink.fillStyle = 'rgba(60,40,30,.35)'; ink.translate(1.5, 2.5); ink.fill(); ink.translate(-1.5, -2.5); blob(ink, p); ink.fillStyle = c; ink.fill(); for (let i = 0; i < 5; i++) for (let j = 1; j < 5; j++) { const t = i / 5 * TAU; dot(ink, Math.cos(t) * R * j * .19, Math.sin(t) * R * j * .19, R * .055 + .3, 'rgba(255,240,200,.85)'); } ink.restore(); };
    ink.globalAlpha = 1; star(W * .70, this.H * .30, 13 * s, '#e2553f', .4); star(W * .33, this.H * .315, 9 * s, '#8a3f9a', 1.1); star(W * .30, H * .245, 8 * s, '#e08a2e', .2);
    this.st.setSand(w, h, out, ink.canvas);
  }
  buy(k) { const n = NODES[k]; this.insight -= n.price; this.have.add(k); if (n.fork) this.gone.add(n.fork); this.pop[k] = 1; this.bake(); }
  update(dt) { this.t += dt; for (const k in this.pop) this.pop[k] *= Math.exp(-dt * 1.4); }
  draw() {
    const { st, t, s } = this, m = this.S.map, G = [1, .74, .26];
    for (const l of this.links) if (l.on && l.open && !l.dead) for (let i = 0; i < 2; i++) { const u = (t * .22 + i * .5 + l.p[0][0] * .013) % 1, f = u * (l.p.length - 1), j = f | 0, a = l.p[j], b = l.p[Math.min(l.p.length - 1, j + 1)], q = f - j, x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q, al = Math.sin(u * Math.PI); st.put(m.glow, x, y, { s: .42 * s, mat: LIGHT, col: G, alpha: al * .9 }); st.put(m.speck, x, y, { s: 1.1 * s, mat: LIGHT, col: [1, .95, .75], alpha: al }); }
    for (const k in NODES) { const q = NODES[k], S = this.state(k), z = q.r / 30 / 1.0; if (S === 'buy') { const w = .5 + .5 * Math.sin(t * 2 + q.x); st.put(m.ring, q.x, q.y, { s: z * .97, mat: LIGHT, col: [1, .62, .12], alpha: .30 + .15 * w }); for (const d of [0, Math.PI]) st.put(m.arc, q.x, q.y, { s: z * .97, rot: t * 1.1 + q.x + d, mat: LIGHT, col: [1, .84, .45], alpha: .95 }); }
      if (k === this.sel) { const w = 1 + .025 * Math.sin(t * 3.4), f = (S === 'owned' ? 1.56 : 1.34) * z * w; st.put(m.ring, q.x, q.y, { s: f, mat: SHADE, col: [1, .97, .82], alpha: .95 }); st.put(m.lasso, q.x, q.y, { s: f, rot: t * .5, mat: SHADE, col: [.01, .24, .27], alpha: 1 }); }
      const p = this.pop[k]; if (p > .02) { st.put(m.glow, q.x, q.y, { s: (3 + (1 - p) * 3) * z, mat: LIGHT, col: G, alpha: p }); st.put(m.ring, q.x, q.y, { s: z * (1.2 + (1 - p) * 2.4), mat: LIGHT, col: [1, .9, .6], alpha: p }); } }
    if (!this.gone.size) { const a = NODES.stories, b = NODES.counting; st.put(m.glow, (a.x + b.x) / 2 + 2, (a.y + b.y) / 2 + 3, { sx: .62 * s, sy: .5 * s, mat: SHADE, col: [.20, .12, .05], alpha: .6 }); st.put(m.stone, (a.x + b.x) / 2, (a.y + b.y) / 2, { s: .86 * Math.max(1, s * .95) }); }
  }
}
