// The drawing kit: curves in, inked and hatched meshes out. Positions are scaled by `scale`, line widths never are,
// so a part keeps the same line weight on a card, in a tab and in the cell.
import { INK } from './gl.js';

export const TAU = Math.PI * 2;
export const rnd = (seed) => { let s = seed >>> 0; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 >>> 0) / 4294967296); };
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const rot = (pts, a, ox = 0, oy = 0) => { const c = Math.cos(a), s = Math.sin(a); return pts.map(([x, y]) => [ox + x * c - y * s, oy + x * s + y * c]); };

/** Points along a smooth curve through `p`, about `step` apart. */
export function spline(p, { closed = false, step = 2.5 } = {}) {
  const n = p.length, at = (i) => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)], out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), m = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < m; k++) { const t = k / m, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); }
  }
  if (!closed) out.push(p[n - 1].slice());
  return out;
}
export const ellipse = (rx, ry = rx, { x = 0, y = 0, n = 0, a0 = 0, a1 = TAU, p = 1 } = {}) => {
  const m = n || Math.max(14, Math.ceil((rx + ry) * Math.abs(a1 - a0) / 5)), full = Math.abs(a1 - a0) > TAU - .01, out = [];
  for (let i = 0; i < m + (full ? 0 : 1); i++) { const a = a0 + (a1 - a0) * i / m, c = Math.cos(a), s = Math.sin(a);
    out.push([x + rx * Math.sign(c) * Math.abs(c) ** p, y + ry * Math.sign(s) * Math.abs(s) ** p]); }
  return out;
};
const normals = (p, closed) => p.map((_, i) => { const n = p.length, a = closed ? p[(i - 1 + n) % n] : p[Math.max(0, i - 1)], b = closed ? p[(i + 1) % n] : p[Math.min(n - 1, i + 1)];
  const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; });
const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);

export class Ink {
  constructor() { this.cap = 1 << 15; this.f = new Float32Array(this.cap * 10); this.b = new Uint8Array(this.f.buffer); this.idx = []; this.n = 0; this.scale = 1; this.bone = 0; this.wide = 1; }
  vert(x, y, s, t, nx, ny, w, k, col, str, mode, tone, dark) {
    if (this.n === this.cap) { this.cap *= 2; const f = new Float32Array(this.cap * 10); f.set(this.f); this.f = f; this.b = new Uint8Array(f.buffer); }
    const o = this.n * 10, q = o * 4 + 32, f = this.f, b = this.b;
    f[o] = x * this.scale; f[o + 1] = y * this.scale; f[o + 2] = s; f[o + 3] = t; f[o + 4] = nx; f[o + 5] = ny; f[o + 6] = w; f[o + 7] = k;
    b[q] = col[0]; b[q + 1] = col[1]; b[q + 2] = col[2]; b[q + 3] = clamp(str) * 255; b[q + 4] = mode; b[q + 5] = this.bone; b[q + 6] = clamp(tone) * 255; b[q + 7] = clamp(dark) * 255;
    return this.n++;
  }
  tri(a, b, c) { this.idx.push(a, b, c); }
  finish() { return { vertices: this.f.subarray(0, this.n * 10), indices: new Uint32Array(this.idx), count: this.idx.length }; }

  /** A line. `w` is a width in px or a function of 0..1; `taper` thins the ends; `mode` 5 makes a leader line. */
  stroke(p, { w = 1.1, col = INK, a = 1, closed = false, taper = 0, mode = 1, from = 0, to = 1 } = {}) {
    if (p.length < 2) return; const S = this.scale; let q = closed ? [...p, p[0]] : p; const N = normals(q, false); if (closed) { const a0 = normals(p, true)[0]; N[0] = a0; N[N.length - 1] = a0; }
    const f = typeof w === 'function' ? w : () => w, d = [0]; for (let i = 1; i < q.length; i++) d.push(d[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]) * S);
    const len = d[d.length - 1] || 1, tp = Array.isArray(taper) ? taper : [taper, taper]; let last = -1;
    q.forEach(([x, y], i) => { const u = d[i] / len; let h = f(u, i) * .5 * this.wide; if (tp[0]) h *= smooth(0, tp[0], u) * .85 + .15; if (tp[1]) h *= smooth(0, tp[1], 1 - u) * .85 + .15;
      const e = h + .8, [nx, ny] = N[i], k = lerp(from, to, u);
      const A = this.vert(x + nx * e / S, y + ny * e / S, d[i], e, 0, 0, h, k, col, a, mode, 0, 0), B = this.vert(x - nx * e / S, y - ny * e / S, d[i], -e, 0, 0, h, k, col, a, mode, 0, 0);
      if (last >= 0) { this.tri(last, last + 1, A); this.tri(last + 1, B, A); } last = A; });
  }
  /** An outline the way an engraver draws it: fine on the lit side, heavy in the shade. */
  outline(p, { w = 1.2, col = INK, closed = true, a = 1, from = 0, to = 1, heavy = 1.15, turn = 0 } = {}) {
    const N = normals(p, closed), s = closed ? Math.sign(area(p)) || 1 : 1, c = Math.cos(turn), z = Math.sin(turn);
    const W = N.map(([x, y]) => { const X = x * c - y * z, Y = x * z + y * c; return w * (.62 + heavy * Math.max(0, (X * .52 + Y * .7) * s) ); }); if (closed) W.push(W[0]);
    this.stroke(p, { w: (u, i) => W[i], col, closed, a, from, to });
  }
  /** A solid seen from the side. `core` maps an outline point to the point inside that it belongs to (a centre or a spine). */
  blob(p, { core = null, tint = [255, 255, 255], a = .8, hatch = 'lin', dir = .9, gap = 3.1, bulge = 5, tone = .5, dark = 1, mode = 0, flat = 1.4, rings = 5, rays = 40, scaly = null } = {}) {
    const N = normals(p, true), s = Math.sign(area(p)) || 1, n = p.length; let cx = 0, cy = 0; for (const q of p) { cx += q[0] / n; cy += q[1] / n; }
    const at = core || (() => [cx, cy]), S = this.scale, dc = Math.cos(dir), ds = Math.sin(dir), base = this.n; let size = 0; for (const q of p) size = Math.max(size, Math.hypot(q[0] - cx, q[1] - cy));
    for (let j = 0; j <= rings; j++) { const f = j / rings, m = f ** flat * .995;
      for (let i = 0; i <= n; i++) { const o = p[i % n], c = at(o), x = lerp(c[0], o[0], f), y = lerp(c[1], o[1], f), nx = N[i % n][0] * s * m, ny = N[i % n][1] * s * m;
        let u, v; if (hatch === 'ring') { u = f * size * S / gap; v = i / n * rays; } else if (hatch === 'ray') { u = i / n * rays; v = f * size * S / gap; } else { u = (x * dc + y * ds) * S / gap; v = (-x * ds + y * dc) * S / gap; }
        this.vert(x, y, u, v, nx, ny, scaly ? scaly(x, y) : 0, hatch === 'lin' ? bulge : 0, typeof tint === 'function' ? tint(x, y, nx, ny) : tint, a, mode, tone, dark); } }
    const R = n + 1; for (let j = 0; j < rings; j++) for (let i = 0; i < n; i++) { const A = base + j * R + i; this.tri(A, A + R, A + 1); this.tri(A + 1, A + R, A + R + 1); }
  }
  /** A tube along a spine. `l` and `r` are half-widths as functions of 0..1. Hatching runs across it, or along it. */
  tube(p, { l = () => 5, r = null, tint = [255, 255, 255], a = .8, gap = 3.1, along = false, bulge = 0, tone = .5, dark = 1, mode = 0, cross = 5, line = 1.2, col = INK, round = .995, toneAt = null, ends = true, heavy = 1.15, turn = 0, skew = 0 } = {}) {
    r ||= l; const N = normals(p, false), S = this.scale, d = [0]; for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) * S);
    const len = d[d.length - 1] || 1, base = this.n, A = [], B = [];
    p.forEach(([x, y], i) => { const u = d[i] / len, L = l(u), R = r(u), [nx, ny] = N[i]; A.push([x + nx * L, y + ny * L]); B.push([x - nx * R, y - ny * R]);
      for (let j = 0; j <= cross; j++) { const v = 1 - 2 * j / cross, h = v > 0 ? L * v : R * v, tw = (L + R) * .5 * S; const s = d[i] / gap + skew * v * tw / gap, t = v * tw / gap;
        this.vert(x + nx * h, y + ny * h, along ? t : s, along ? s : t, nx * v * round, ny * v * round, 0, along ? 0 : bulge, tint, a, mode, toneAt ? toneAt(u, v) : tone, dark); } });
    const R = cross + 1; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < cross; j++) { const k = base + i * R + j; this.tri(k, k + R, k + 1); this.tri(k + 1, k + R, k + R + 1); }
    if (line) { const o = ends ? [...A, ...B.slice().reverse()] : null; if (o) this.outline(o, { w: line, col, heavy, turn }); else { this.outline(A, { w: line, col, closed: false, heavy, turn }); this.outline(B.slice().reverse(), { w: line, col, closed: false, heavy, turn }); } }
    return { a: A, b: B };
  }
  /** Skin stretched between rays: fins, tails, petals, pleats. `from` and `to` give the two edges as functions of 0..1. */
  web(from, to, { rays = 8, tint = [255, 255, 255], a = 1, bow = 0, scallop = .06, tone = .5, dark = 1, lines = 3, line = 1.2, ray = 1.3, col = INK, pleat = .55, rows = 9, over = 0 } = {}) {
    const nu = rays * 5, base = this.n, R = rows + 1, S = this.scale, E = [], at = (u, v) => { const A = from(u), B = to(u), s = 1 - scallop * Math.abs(Math.sin(Math.PI * rays * u)), w = v * s, dx = B[0] - A[0], dy = B[1] - A[1], b = bow * Math.sin(Math.PI * v * .9); return [A[0] + dx * w - dy * b, A[1] + dy * w + dx * b]; };
    for (let i = 0; i <= nu; i++) { const u = i / nu, p0 = at(Math.max(0, u - .01), .9), p1 = at(Math.min(1, u + .01), .9), l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, f = Math.cos(u * rays * TAU + .8) * pleat, nx = (p1[0] - p0[0]) / l * f, ny = (p1[1] - p0[1]) / l * f, len = Math.hypot(to(u)[0] - from(u)[0], to(u)[1] - from(u)[1]) * S;
      for (let j = 0; j <= rows; j++) { const v = j / rows, [x, y] = at(u, v); this.vert(x, y, u * rays * lines, v * len / 3.4, nx, ny, 0, 0, typeof tint === 'function' ? tint(u, v) : tint, a, 0, tone, dark); } E.push(at(u, 1)); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < rows; j++) { const k = base + i * R + j; this.tri(k, k + R, k + 1); this.tri(k + 1, k + R, k + R + 1); }
    for (let i = 0; i <= rays; i++) { const u = i / rays, p = []; for (let j = 0; j <= 10; j++) p.push(at(u, j / 10 * (1 + over))); this.stroke(p, { w: (t) => ray * (1.25 - .7 * t) * (i === 0 || i === rays ? 1.25 : 1), col }); }
    if (line) this.outline(E, { w: line, closed: false, col });
    return at; }
  /** Any flat shape, filled. */
  flat(p, { col = INK, a = 1 } = {}) {
    const q = area(p) < 0 ? p.slice().reverse() : p, id = q.map(([x, y]) => this.vert(x, y, 0, 0, 0, 0, 0, 0, col, a, 2, 0, 0)), l = q.map((_, i) => i);
    const X = (a, b, c) => (q[b][0] - q[a][0]) * (q[c][1] - q[a][1]) - (q[b][1] - q[a][1]) * (q[c][0] - q[a][0]); let guard = 0;
    while (l.length > 3 && guard++ < 4000) { let cut = false;
      for (let i = 0; i < l.length; i++) { const a0 = l[(i + l.length - 1) % l.length], b0 = l[i], c0 = l[(i + 1) % l.length]; if (X(a0, b0, c0) <= 1e-9) continue;
        if (l.some((k) => k !== a0 && k !== b0 && k !== c0 && X(a0, b0, k) >= 0 && X(b0, c0, k) >= 0 && X(c0, a0, k) >= 0)) continue;
        this.tri(id[a0], id[b0], id[c0]); l.splice(i, 1); cut = true; break; }
      if (!cut) l.splice(0, 1); }
    if (l.length === 3) this.tri(id[l[0]], id[l[1]], id[l[2]]);
  }
  dot(x, y, r, col = INK, a = 1) { this.flat(ellipse(r, r, { x, y, n: Math.max(8, Math.ceil(r * this.scale * 3)) }), { col, a }); }
  /** A solid with its outline, the usual case. */
  solid(p, o = {}) { this.blob(p, o); if (o.line !== 0) this.outline(p, { w: o.line || 1.2, col: o.col || INK, turn: o.turn || 0, heavy: o.heavy ?? 1.15 }); }
}

/** The moving parts: position, turn, scale, breathing, how far it has been drawn, heat from the pulse, and a travelling wave. */
export class Bones {
  constructor(max) { this.d = new Float32Array(max * 16); this.n = 1; this.names = {}; for (let i = 0; i < max; i++) this.put(i, 0, 0); }
  add(name) { const i = this.n++; if (name) this.names[name] = i; return i; }
  put(i, x, y, a = 0, sx = 1, sy = sx) { const d = this.d, o = i * 16, c = Math.cos(a), s = Math.sin(a); d[o] = c * sx; d[o + 1] = s * sx; d[o + 2] = -s * sy; d[o + 3] = c * sy; d[o + 4] = x; d[o + 5] = y; if (!d[o + 15]) { d[o + 7] = 1; d[o + 15] = 1; } }
  breathe(i, v) { this.d[i * 16 + 6] = v; }
  reveal(i, v) { this.d[i * 16 + 7] = v; }
  flood(i, r, x, y, heat) { const o = i * 16 + 8; this.d[o] = r; this.d[o + 1] = x; this.d[o + 2] = y; this.d[o + 3] = heat; }
  wave(i, amp, k, phase, len) { const o = i * 16 + 12; this.d[o] = amp; this.d[o + 1] = k; this.d[o + 2] = phase; this.d[o + 3] = len || 1; }
}
