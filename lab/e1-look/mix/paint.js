// The one hand that draws everything, alive or on paper. Paint is kept as optical density (how much light each pigment
// takes away), so glazes multiply over each other. Beside the paint, every piece records its form: which way each spot
// faces, where the ink line runs and where it can shine. The paper shows the paint, the water lights the form.

export const N = 512, M = N - 1;
export const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };

// ---- paper: `grain` is the tooth that catches pigment, `cloud` the slow unevenness of water
export const grain = new Float32Array(N * N), cloud = new Float32Array(N * N);
{
  const r = rng(77), raw = new Float32Array(N * N);
  for (let i = 0; i < raw.length; i++) raw[i] = r() * 2 - 1;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const a = raw[y * N + x], b = raw[y * N + ((x + 1) & M)], c = raw[((y + 1) & M) * N + x], d = raw[((y + 1) & M) * N + ((x + 1) & M)], e = raw[((y - 1) & M) * N + x], f = raw[y * N + ((x - 1) & M)];
    grain[y * N + x] = (a * 0.35 + (b + c + d + e + f) * 0.3) * 1.15;
  }
  // slopes on a lattice that repeats, so the unevenness has no visible grid
  let amp = 0.95;
  for (let cells = 4; cells <= 128; cells *= 2, amp *= 0.6) {
    const gx = new Float32Array(cells * cells), gy = new Float32Array(cells * cells); for (let i = 0; i < gx.length; i++) { const a = r() * 6.2832; gx[i] = Math.cos(a); gy[i] = Math.sin(a); }
    const step = N / cells, w = new Float32Array(step), f = new Float32Array(step); for (let i = 0; i < step; i++) { const t = (f[i] = i / step); w[i] = t * t * t * (t * (t * 6 - 15) + 10); }
    for (let y = 0; y < N; y++) {
      const j = y % step, cy = (y / step) | 0, v = w[j], fy = f[j], r0 = cy * cells, r1 = ((cy + 1) % cells) * cells;
      for (let cx = 0, x = 0; cx < cells; cx++) {
        const x1 = (cx + 1) % cells, a = r0 + cx, b = r0 + x1, c = r1 + cx, d = r1 + x1;
        for (let i = 0; i < step; i++, x++) { const fx = f[i], u = w[i], A = gx[a] * fx + gy[a] * fy, B = gx[b] * (fx - 1) + gy[b] * fy, C = gx[c] * fx + gy[c] * (fy - 1), D = gx[d] * (fx - 1) + gy[d] * (fy - 1), p = A + (B - A) * u, q = C + (D - C) * u; cloud[y * N + x] += amp * (p + (q - p) * v); }
      }
    }
  }
}
const cl = (x, y) => cloud[((y | 0) & M) * N + ((x | 0) & M)];

/** The same, without steps, for wide slow washes. */
const cs = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = (Y & M) * N, b = ((Y + 1) & M) * N, c = X & M, d = (X + 1) & M, p = cloud[a + c] + (cloud[a + d] - cloud[a + c]) * u, q = cloud[b + c] + (cloud[b + d] - cloud[b + c]) * u; return p + (q - p) * v; };

// ---- pigments a miniaturist around 1600 could have owned: colour at full strength, and how much it settles in the grain
const P = (hex, gran = 0.5) => { const n = parseInt(hex.slice(1), 16); return { d: [n >> 16, (n >> 8) & 255, n & 255].map((c) => -Math.log(Math.max(c, 6) / 255)), gran, hex }; };
export const pig = {
  ochre: P('#d6a552', 0.6), leadtin: P('#efd27a', 0.3), redochre: P('#bd6a45', 0.7), madder: P('#c8505a', 0.2), vermilion: P('#d4503a', 0.3), pink: P('#e2a493', 0.3),
  umber: P('#8a6c4e', 0.9), bistre: P('#5d4431', 0.6), ink: P('#4b3524', 0.35), slate: P('#737885', 0.9), lamp: P('#34333a', 0.6), warmgrey: P('#a79a88', 0.8),
  azurite: P('#5b91b8', 1.2), indigo: P('#3d5876', 0.5), smalt: P('#8fb3cf', 1.1), verdigris: P('#69a893', 0.4), terreverte: P('#93a17f', 1), sap: P('#8a9a45', 0.35), copper: P('#4c7a55', 0.5), graphite: P('#8d8880', 1.1), folium: P('#8f6399', 0.35), plum: P('#6b4470', 0.4), orchil: P('#b8588f', 0.25), coral: P('#e0906c', 0.3),
};

// ---- drawing helpers
/** A smooth curve through a few points. */
export const spline = (pts, closed = true, step = 5) => {
  const out = [], n = pts.length, at = (i) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); }
  }
  if (!closed) out.push([...pts[n - 1]]);
  return out;
};
export const oval = (cx, cy, rx, ry, { rot = 0, jit = 0.04, n = 9, seed = 1 } = {}) => { const r = rng(seed * 977), c = Math.cos(rot), s = Math.sin(rot); return spline(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = 1 + (r() - 0.5) * 2 * jit, x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k; return [cx + x * c - y * s, cy + x * s + y * c]; }), true, Math.max(1.2, Math.min(rx, ry) / 5)); };
export const trace = (c, pts, closed = true) => { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); if (closed) c.closePath(); };
export const fill = (...shapes) => (c) => { c.beginPath(); for (const s of shapes) trace(c, s); c.fill(); };
export const band = (pts, w, closed = false) => (c) => { c.lineWidth = w; c.beginPath(); trace(c, pts, closed); c.stroke(); };

let pad, pen;
const scratch = (w, h) => {
  if (!pad) { pad = typeof document === 'undefined' ? new OffscreenCanvas(64, 64) : Object.assign(document.createElement('canvas'), { width: 64, height: 64 }); pen = pad.getContext('2d', { willReadFrequently: true }); }
  if (pad.width < w || pad.height < h) { pad.width = Math.max(pad.width, w); pad.height = Math.max(pad.height, h); }
  pen.setTransform(1, 0, 0, 1, 0, 0); pen.globalAlpha = 1; pen.globalCompositeOperation = 'source-over'; pen.clearRect(0, 0, w, h); pen.lineCap = pen.lineJoin = 'round'; pen.fillStyle = pen.strokeStyle = '#000'; return pen;
};

const box = (a, w, h, r) => {
  const t = new Float32Array(w * h), o = new Float32Array(w * h), k = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) { const q = y * w; let s = 0; for (let x = 0; x <= r && x < w; x++) s += a[q + x]; for (let x = 0; x < w; x++) { t[q + x] = s * k; const p = x + r + 1, m = x - r; if (p < w) s += a[q + p]; if (m >= 0) s -= a[q + m]; } }
  const c = new Float32Array(w);
  for (let y = 0; y <= r && y < h; y++) { const q = y * w; for (let x = 0; x < w; x++) c[x] += t[q + x]; }
  for (let y = 0; y < h; y++) { const q = y * w, p = (y + r + 1) * w, m = (y - r) * w, hp = y + r + 1 < h, hm = y - r >= 0; for (let x = 0; x < w; x++) { o[q + x] = c[x] * k; if (hp) c[x] += t[p + x]; if (hm) c[x] -= t[m + x]; } }
  return o;
};
/** Soft blur; wide ones are done on a smaller copy because nobody can tell. */
const blur = (a, w, h, r) => {
  const f = r >= 24 ? 6 : r >= 10 ? 3 : r >= 6 ? 2 : 1;
  if (f === 1) { const q = Math.max(1, Math.round(r * 0.7)); return box(box(a, w, h, q), w, h, q); }
  const W = Math.ceil(w / f) + 1, H = Math.ceil(h / f) + 1, s = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { const sy = Math.min(h - 1, y * f); for (let x = 0; x < W; x++) s[y * W + x] = a[sy * w + Math.min(w - 1, x * f)]; }
  const q = Math.max(1, Math.round((r / f) * 0.7)), b = box(box(s, W, H, q), W, H, q), o = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { const fy = y / f, y0 = fy | 0, v = fy - y0, r0 = y0 * W, r1 = Math.min(H - 1, y0 + 1) * W; for (let x = 0; x < w; x++) { const fx = x / f, x0 = fx | 0, u = fx - x0, x1 = Math.min(W - 1, x0 + 1), p = b[r0 + x0] + (b[r0 + x1] - b[r0 + x0]) * u, z = b[r1 + x0] + (b[r1 + x1] - b[r1 + x0]) * u; o[y * w + x] = p + (z - p) * v; } }
  return o;
};

export const WHITE = 1.15; // a stored value of 1 is a bit lighter than the paper, for body-white

export class Plate {
  /** A piece of paper from (x0,y0) to (x1,y1) in drawing units, painted at `s` pixels a unit. `sketch`: only the pencil drawing. */
  constructor([x0, y0, x1, y1], s, { seed = 1, sketch = false } = {}) {
    Object.assign(this, { x0, y0, x1, y1, s, sketch, seed }); this.w = Math.ceil((x1 - x0) * s); this.h = Math.ceil((y1 - y0) * s); this.n = this.w * this.h;
    this.R = new Float32Array(this.n); this.G = new Float32Array(this.n); this.B = new Float32Array(this.n); this.C = new Float32Array(this.n); this.L = new Float32Array(this.n); this.E = new Float32Array(this.n); this.Z = null;
    this.rnd = rng(seed * 7919); this.ox = (seed * 131) & M; this.oy = (seed * 277) & M;
  }
  /** Paint a shape in black, get it back as coverage. */
  mask(draw) {
    const { w, h, s } = this, c = scratch(w, h); c.save(); c.setTransform(s, 0, 0, s, -this.x0 * s, -this.y0 * s); draw(c); c.restore();
    const d = c.getImageData(0, 0, w, h).data, m = new Float32Array(this.n); for (let i = 0, j = 3; i < m.length; i++, j += 4) m[i] = d[j] / 255; return m;
  }
  blur(m, r) { return blur(m, this.w, this.h, Math.max(1, Math.round(r * this.s))); }
  /** The edge a loaded brush leaves: it wanders a little and misses the drawing by a hair. */
  brushed(draw, { wander = 0.9, f = 1.6, soft = 0.5, dx = 0, dy = 0 } = {}) {
    if (this.sketch) return null;
    const m = this.mask((c) => { c.translate(dx, dy); draw(c); }), { w, h, s, ox, oy } = this, b = this.blur(m, Math.max(0.5, wander * 1.6)), g = 2.2 / (soft + 0.18), fr = (f * 1.7) / s;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const v = b[i]; if (v < 0.01) { m[i] = 0; continue; } if (v > 0.99) { m[i] = 1; continue; } m[i] = clamp(0.5 + (v - 0.5 + cl(x * fr + ox, y * fr + oy) * 0.24 + grain[((y + oy) & M) * N + ((x + ox) & M)] * 0.05) * g); }
    return m;
  }
  /** Plain pigment, only the grain. */
  add(m, p, k, gran = 1) {
    const { R, G, B, w, h, ox, oy } = this, [a, b, c] = p.d, q = p.gran * gran * 0.42;
    for (let y = 0, i = 0; y < h; y++) { const gy = ((y + oy) & M) * N; for (let x = 0; x < w; x++, i++) { let v = m[i]; if (v <= 0) continue; v *= k * (1 + q * grain[gy + ((x + ox) & M)]); if (v < 0) continue; R[i] += v * a; G[i] += v * b; B[i] += v * c; } }
    return this;
  }
  /** One wash: uneven water, a dark rim where it dried, tide marks, and pigment sitting in the grain. */
  wash(m, p, { k = 1, edge = 0.6, er = 1.6, vary = 0.4, f = 0.9, tide = 0.12, gran = 1, by = null } = {}) {
    if (this.sketch || !m) return this;
    const { R, G, B, w, h, s, ox, oy } = this, [pa, pb, pc] = p.d, b = edge ? this.blur(m, er) : null, q = p.gran * gran * 0.42, fr = f / s;
    for (let y = 0, i = 0; y < h; y++) {
      const gy = ((y + oy) & M) * N;
      for (let x = 0; x < w; x++, i++) {
        const a = m[i]; if (a <= 0.004) continue;
        let v = 1 + vary * cs(x * fr + ox * 3, y * fr + oy * 5);
        if (edge) { let e = (1 - b[i]) * 2; e = e > 1 ? 1 : e < 0 ? 0 : e; v += edge * (e * e - 0.18); }
        if (tide) { const t = 1 - Math.abs(cs(x * fr * 0.55 + oy, y * fr * 0.55 + ox) - 0.06) * 26; if (t > 0) v += tide * t; }
        v *= 1 + q * grain[gy + ((x + ox) & M)];
        if (by) v *= by[i];
        if (v <= 0) continue; v *= a * k; R[i] += v * pa; G[i] += v * pb; B[i] += v * pc;
      }
    }
    return this;
  }
  /** Model the form: every call puts more clay on the sheet. */
  relief(m, r, height = 1) {
    if (this.sketch || !m) return this; if (!this.Z) this.Z = new Float32Array(this.n);
    const Z = this.Z, a = this.blur(m, r), b = this.blur(m, r * 0.45), k = height * r * this.s; for (let i = 0; i < Z.length; i++) if (a[i] > 0) Z[i] += k * (a[i] * 0.6 + b[i] * 0.4) * (0.15 + 0.85 * m[i]); return this;
  }
  /** Turn the clay into light and shade: 0 is lit, about 0.35 is flat, 1 is dark. Keeps the slope too, for strokes that follow the form. */
  light({ limb = 0.55, soft = 0.8, gain = 1 } = {}) {
    if (this.sketch) return null;
    const { w, h, n } = this, Z = blur(this.Z, w, h, Math.max(1, Math.round(soft * this.s))), S = new Float32Array(n), gx = (this.gx = new Float32Array(n)), gy = (this.gy = new Float32Array(n)), H = (this.H = new Float32Array(n));
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, a = (Z[i + 1] - Z[i - 1]) * gain, b = (Z[i + w] - Z[i - w]) * gain; gx[i] = a; gy[i] = b; if (a === 0 && b === 0) { S[i] = 0.35; continue; }
      const l = 1 / Math.sqrt(1 + a * a + b * b), d = (a * 0.46 + b * 0.62 + 0.62) * l; S[i] = clamp(0.35 + (0.62 - d) * 0.8 + limb * (1 - l)); H[i] = d;
    }
    return (this.S = S);
  }
  /** Shade in separate glazes with wet edges instead of one smooth gradient: [pigment, from, to, strength]. */
  glaze(m, list) {
    if (this.sketch || !m) return this;
    const { R, G, B, S, w, h, s, ox, oy } = this;
    for (const [p, from, to, k, f = 1.3] of list) {
      const [a, b, c] = p.d, q = p.gran * 0.44, fr = f / s, inv = 1 / (to - from);
      for (let y = 0, i = 0; y < h; y++) { const gy = ((y + oy) & M) * N; for (let x = 0; x < w; x++, i++) { if (m[i] <= 0.01) continue; const g = grain[gy + ((x + ox) & M)]; let v = (S[i] + cl(x * fr + oy, y * fr + ox) * 0.13 + g * 0.03 - from) * inv; if (v <= 0) continue; v = v > 1 ? 1 : v * v * (3 - 2 * v); v = (v + v * (1 - v) * 0.9) * k * m[i] * (1 + q * g); R[i] += v * a; G[i] += v * b; B[i] += v * c; } }
    }
    return this;
  }
  /** Many small brush strokes that follow the form. where(shade, x, y) says how likely a stroke is there. */
  strokes(m, p, { n = 600, len = 5, w = 0.6, k = 0.6, turn = 0, dir = null, where = (s) => s, bend = 0.5, jit = 0.35, dry = 0.5 } = {}) {
    if (this.sketch || !m) return this;
    const { rnd, gx, gy, S, s, x0, y0 } = this, W = this.w, H = this.h, sets = [[], [], [], []], st = (len * s) / 4, at = (x, y) => clamp(y | 0, 0, H - 1) * W + clamp(x | 0, 0, W - 1);
    for (let t = 0, tries = n * 5; t < n && tries > 0; tries--) {
      let x = rnd() * W, y = rnd() * H, i = at(x, y); if (m[i] < 0.6) continue; t++;
      if (rnd() > where(S ? S[i] : 0.5, x / s + x0, y / s + y0)) continue;
      const a0 = dir ? dir(x / s + x0, y / s + y0) : 0, off = turn + (rnd() - 0.5) * 2 * jit, L = 0.5 + rnd() * 0.9, pts = [x, y]; let pa = null;
      for (let q = 0; q < 4; q++) {
        i = at(x, y); let a = dir ? a0 + q * bend * 0.1 : pa !== null && Math.abs(gx[i]) + Math.abs(gy[i]) < 0.02 ? pa - off : Math.atan2(gx[i], -gy[i]);
        a += off; if (pa !== null && Math.cos(a - pa) < 0) a += Math.PI; pa = a; x += Math.cos(a) * st * L; y += Math.sin(a) * st * L; pts.push(x, y);
      }
      if (m[at(x, y)] < 0.4) continue;
      sets[(rnd() * 4) | 0].push(pts);
    }
    const d = this.mask((c) => { c.setTransform(1, 0, 0, 1, 0, 0); sets.forEach((set, j) => { for (const [lw, al, a, b] of [[0.6, 0.55, 0, 4], [1.15, 0.5, 1, 3]]) { c.lineWidth = Math.max(0.7, w * s * lw * (0.7 + j * 0.2)); c.globalAlpha = al * (0.55 + j * 0.15); c.beginPath(); for (const q of set) { c.moveTo(q[a * 2], q[a * 2 + 1]); for (let e = a + 1; e <= b; e++) c.lineTo(q[e * 2], q[e * 2 + 1]); } c.stroke(); } }); });
    for (let i = 0; i < d.length; i++) d[i] *= m[i];
    return this.add(d, p, k, 1 + dry);
  }
  /** A quill line: presses and lifts, wanders a hair, sometimes skips. Heavier on the side away from the light. */
  line(list, p, { w = 0.9, k = 1, skip = 0.12, wob = 0.35, side = 0.5, press = 0.5, dx = 0, dy = 0, closed = true, twice = 0, taper = 0 } = {}) {
    if (this.sketch) { p = pig.graphite; k = 1.15; w = Math.max(0.55, w * 0.62); dx = dy = 0; twice = 0.7; skip = 0.2; }
    const { rnd } = this, m = this.mask((c) => {
      const go = (pts, off, W, sd) => {
        const n = pts.length, end = closed ? n : n - 1; let L = 0;
        for (let i = 0; i < end; i++) {
          const a = pts[i], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l, u = L; L += l;
          const q = cl(u * 5 + sd, sd * 3), q2 = cl(sd * 7, u * 3 + sd); let ww = 1 + press * q * 2 + side * (nx * 0.55 + ny * 0.8); if (q2 > 1 - skip * 2.4) ww *= 0.25;
          if (taper) ww *= taper === 2 ? 1.1 - i / end : Math.sin(Math.PI * clamp((i + 0.6) / end));
          const ox = q2 * wob * 1.4 + off + dx, oy = q * wob * 1.4 + off * 0.6 + dy; c.lineWidth = Math.max(0.22, W * clamp(ww, 0.18, 2.4)); c.globalAlpha = clamp(0.62 + 0.38 * ww, 0.35, 1);
          c.beginPath(); c.moveTo(a[0] + ox, a[1] + oy); c.lineTo(b[0] + ox, b[1] + oy); c.stroke();
        }
      };
      for (const pts of list) { const sd = (rnd() * 500) | 0; go(pts, 0, w, sd); if (twice && rnd() < twice) go(pts, 0.8, w * 0.55, sd + 91); }
    });
    const L = this.L, q = Math.min(1, k); for (let i = 0; i < L.length; i++) if (m[i] * q > L[i]) L[i] = m[i] * q;
    return this.add(m, p, k, 0.8);
  }
  /** Lift colour out again with a clean damp brush. */
  lift(m, a = 0.6, even = false) { if ((this.sketch && !even) || !m) return this; const { R, G, B } = this; for (let i = 0; i < m.length; i++) if (m[i]) { const k = 1 - m[i] * a; R[i] *= k; G[i] *= k; B[i] *= k; } return this; }
  /** Opaque white, or white with a little pigment in it. */
  body(m, a = 0.85, p = null, k = 0) { if (this.sketch || !m) return this; const { R, G, B } = this, d = p ? p.d : [0, 0, 0]; for (let i = 0; i < m.length; i++) if (m[i]) { const v = m[i] * a; R[i] += (d[0] * k - 0.07 - R[i]) * v; G[i] += (d[1] * k - 0.075 - G[i]) * v; B[i] += (d[2] * k - 0.08 - B[i]) * v; } return this; }
  /** Wet highlights where the form faces the light. */
  shine(m, from = 0.94, a = 0.5, white = 0) { if (this.sketch || !m) return this; const { H, w, h, s } = this, o = new Float32Array(this.n); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (m[i] > 0.5) o[i] = smooth(from, from + 0.05, H[i] + cl((x * 1.5) / s, (y * 1.5) / s) * 0.05) * m[i]; this.lift(o, a); if (white) this.body(o, white); return this; }
  /** Light thrown back from the paper: a thin paler rim inside the dark edge. */
  rim(m, r = 2, a = 0.45) { if (this.sketch || !m) return this; const b = this.blur(m, r), o = new Float32Array(this.n), S = this.S; for (let i = 0; i < o.length; i++) if (m[i] > 0.4) { const e = (1 - b[i]) * 2; o[i] = smooth(0.15, 0.5, e) * smooth(1.05, 0.7, e) * smooth(0.5, 0.8, S[i]); } return this.lift(o, a); }
  dots(list, p, { k = 0.8 } = {}) { return this.add(this.mask((c) => { for (const [x, y, r, a = 1] of list) { c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }), this.sketch ? pig.graphite : p, k); }
  /** Where this piece shines by itself once it is dark. */
  glow(m, k = 1) { if (this.sketch || !m) return this; const E = this.E; for (let i = 0; i < E.length; i++) { const v = m[i] * k; if (v > E[i]) E[i] = v; } return this; }
  lamps(list, k = 1) { return this.sketch ? this : this.glow(this.mask((c) => { for (const [x, y, r] of list) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }), k).glow(this.blur(this.mask((c) => { for (const [x, y, r] of list) { c.beginPath(); c.arc(x, y, r * 1.9, 0, 7); c.fill(); } }), 1.6), k * 0.4); }
  /** How much this piece hides what lies under it. */
  cover(m, a = 1) { if (m) for (let i = 0; i < m.length; i++) if (m[i] * a > this.C[i]) this.C[i] = m[i] * a; return this; }
  /** Soft warm-grey shadow on the paper, below and to the right, and none under the thing itself: its colours stay clear. */
  shadow(draw, { dx = 3, dy = 4, r = 3, k = 0.22, p = pig.warmgrey } = {}) { if (this.sketch) return this; const m = this.blur(this.mask((c) => { c.translate(dx, dy); draw(c); }), r), self = this.mask(draw); for (let i = 0; i < m.length; i++) m[i] *= 1 - self[i]; return this.wash(m, p, { k, edge: 0, vary: 0.5, tide: 0 }); }
  /** Dry it, and let four centuries take the shrillest tenth out of the colour. */
  done(age = 0.14) {
    const { R, G, B, C, n } = this, o = new Uint8Array(n * 4), k = 255 / WHITE, y = 1 - age;
    for (let i = 0, j = 0; i < n; i++, j += 4) { const g = (R[i] * 0.36 + G[i] * 0.42 + B[i] * 0.22) * age; o[j] = Math.min(255, Math.exp(-R[i] * y - g) * k + 0.5); o[j + 1] = Math.min(255, Math.exp(-G[i] * y - g) * k + 0.5); o[j + 2] = Math.min(255, Math.exp(-B[i] * y - g) * k + 0.5); o[j + 3] = C[i] * 255; }
    const out = { w: this.w, h: this.h, data: o, box: [this.x0, this.y0, this.x1, this.y1] };
    if (!this.sketch) { const { gx, gy, L, E } = this, f = (out.form = new Uint8Array(n * 4)); for (let i = 0, j = 0; i < n; i++, j += 4) { const a = gx ? -gx[i] : 0, b = gy ? -gy[i] : 0, l = 127 / Math.sqrt(1 + a * a + b * b); f[j] = 128 + a * l; f[j + 1] = 128 + b * l; f[j + 2] = Math.min(1, L[i]) * 255; f[j + 3] = Math.min(1, E[i]) * 255; } }
    return out;
  }
}
