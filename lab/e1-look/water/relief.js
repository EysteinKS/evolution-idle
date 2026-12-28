// Turns a flat drawing into something the light can work with: a colour picture, and a relief with the slope (r, g),
// the thickness (b) and the places that light up when the part fires (a). Done once, when a screen is first opened.
const PAD = 8;
const surf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export function blur(src, w, h, r, passes = 3) { // three box blurs make a soft round one
  let a = src, b = new Float32Array(src.length); const R = Math.max(0, Math.round(r / 1.7)); if (!R) return Float32Array.from(src);
  const d = 1 / (2 * R + 1); a = Float32Array.from(src);
  for (let k = 0; k < passes; k++) {
    for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -R; x <= R; x++) s += x >= 0 && x < w ? a[o + x] : 0; for (let x = 0; x < w; x++) { b[o + x] = s * d; s += (x + R + 1 < w ? a[o + x + R + 1] : 0) - (x - R >= 0 ? a[o + x - R] : 0); } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -R; y <= R; y++) s += y >= 0 && y < h ? b[y * w + x] : 0; for (let y = 0; y < h; y++) { a[y * w + x] = s * d; s += (y + R + 1 < h ? b[(y + R + 1) * w + x] : 0) - (y - R >= 0 ? b[(y - R) * w + x] : 0); } }
  }
  return a;
}
/** A smooth dome over any outline: the shape a skin takes when it is blown up. Solved on a small grid. */
function dome(mask, w, h, amt, pow) {
  const k = Math.max(1, Math.ceil(Math.max(w, h) / 64)), W = Math.ceil(w / k) + 2, H = Math.ceil(h / k) + 2, m = new Float32Array(W * H), z = new Float32Array(W * H), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[(Math.floor(y / k) + 1) * W + Math.floor(x / k) + 1] += mask[y * w + x] / (k * k);
  for (let n = 0; n < 130; n++) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (m[i] < .35) continue; z[i] += 1.86 * ((z[i - 1] + z[i + 1] + z[i - W] + z[i + W] + 1) / 4 - z[i]); }
  let top = .001; for (const v of z) if (v > top) top = v;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const fx = Math.max(0, (x + .5) / k + .5), fy = Math.max(0, (y + .5) / k + .5), ix = Math.min(W - 2, fx | 0), iy = Math.min(H - 2, fy | 0), u = fx - ix, v = fy - iy, i = iy * W + ix; out[y * w + x] = amt * Math.pow(Math.max(0, (z[i] * (1 - u) + z[i + 1] * u) * (1 - v) + (z[i + W] * (1 - u) + z[i + W + 1] * u) * v) / top, pow); }
  return blur(out, w, h, k * 1.2);
}
const alphaOf = (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, o = new Float32Array(c.width * c.height); for (let i = 0; i < o.length; i++) o[i] = d[i * 4 + 3] / 255; return o; };

export class Sheet {
  constructor(stage, W, H) { this.stage = stage; this.W = W; this.H = H; this.col = stage.tex(W, H, null, null, true); this.rel = stage.tex(W / 2, H / 2, null, null, true); this.x = this.y = this.row = 0; this.dirty = false; this.map = {}; }
  clear() { this.x = this.y = this.row = 0; for (const k in this.map) delete this.map[k]; }
  ready() { if (!this.dirty) return; const gl = this.stage.gl; for (const t of [this.col, this.rel]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); } this.dirty = false; }
  /** o: w, h, res (pixels per unit), color(ctx), mask(ctx), inflate (how round, in units), relief [[draw, blur, height]], glow(ctx), flat */
  add(name, o) {
    const gl = this.stage.gl, res = o.res || 2, pad = o.pad || PAD, w = 2 * Math.ceil((o.w * res) / 2 + pad), h = 2 * Math.ceil((o.h * res) / 2 + pad), w2 = w / 2, h2 = h / 2, r2 = res / 2;
    if (this.x + w > this.W) { this.x = 0; this.y += this.row; this.row = 0; }
    if (this.y + h > this.H) throw new Error('sheet full at ' + name);
    const X = this.x, Y = this.y; this.x += w; this.row = Math.max(this.row, h);
    const draw = (cw, ch, k, f) => { const c = surf(cw, ch), g = c.getContext('2d', { willReadFrequently: true }); g.translate(cw / 2, ch / 2); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; f(g); return c; };
    const col = draw(w, h, res, o.color);
    const out = new Uint8Array(w2 * h2 * 4), H_ = new Float32Array(w2 * h2);
    if (!o.flat) {
      const mask = alphaOf(draw(w2, h2, r2, o.mask || o.color)); if (!o.mask) for (let i = 0; i < mask.length; i++) mask[i] = Math.min(1, mask[i] * 1.6);
      const R = (o.inflate ?? 10) * r2, sgn = Math.sign(R) || 1, A = Math.abs(R);
      for (const [k, f] of o.scales || [[1, .62], [.5, .4], [.22, .3]]) { const b = blur(mask, w2, h2, A * k); for (let i = 0; i < b.length; i++) { const v = 2 * b[i] - 1; if (v > 0) H_[i] += sgn * Math.sqrt(v * (2 - v)) * A * k * f * 1.5; } }
      if (o.dome) { const d = dome(mask, w2, h2, o.dome * r2, o.pow || .8); for (let i = 0; i < d.length; i++) H_[i] += d[i]; }
      let top = .001; for (const v of H_) if (v * sgn > top) top = v * sgn;
      for (const [f, b, amt] of o.relief || []) { const m = blur(alphaOf(draw(w2, h2, r2, f)), w2, h2, b * r2); for (let i = 0; i < m.length; i++) H_[i] += m[i] * amt * r2; }
      const S = blur(H_, w2, h2, (o.soft ?? .8) * r2), at = (x, y) => S[Math.min(h2 - 1, Math.max(0, y)) * w2 + Math.min(w2 - 1, Math.max(0, x))];
      for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) {
        const gx = (at(x - 1, y) - at(x + 1, y)) / 2, gy = (at(x, y - 1) - at(x, y + 1)) / 2, l = Math.sqrt(1 + gx * gx + gy * gy), i = (y * w2 + x) * 4;
        out[i] = 127.5 + 127 * gx / l; out[i + 1] = 127.5 + 127 * gy / l; out[i + 2] = 255 * Math.min(1, Math.max(0, S[i / 4] * sgn / top));
      }
    } else for (let i = 0; i < out.length; i += 4) out[i] = out[i + 1] = 128;
    if (o.glow) { const m = blur(alphaOf(draw(w2, h2, r2, o.glow)), w2, h2, .8 * r2); for (let i = 0; i < m.length; i++) out[i * 4 + 3] = 255 * m[i]; }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, this.col); gl.texSubImage2D(gl.TEXTURE_2D, 0, X, Y, gl.RGBA, gl.UNSIGNED_BYTE, col);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.bindTexture(gl.TEXTURE_2D, this.rel); gl.texSubImage2D(gl.TEXTURE_2D, 0, X / 2, Y / 2, w2, h2, gl.RGBA, gl.UNSIGNED_BYTE, out);
    this.dirty = true;
    const uw = (w - 2) / res, uh = (h - 2) / res; // the sprite in units, most of the padding included
    return this.map[name] = { sheet: this, w: uw, h: uh, u0: (X + 1) / this.W, v0: (Y + 1) / this.H, du: res / this.W, dv: res / this.H };
  }
}

// ---- small drawing helpers shared by the bodies ----
export const TAU = Math.PI * 2;
export const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** A smooth line through points. */
export function curve(g, p, closed) {
  const n = p.length, at = (i) => closed ? p[(i + n) % n] : p[Math.min(n - 1, Math.max(0, i))]; g.moveTo(...p[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  if (closed) g.closePath();
}
export const blob = (g, p) => { g.beginPath(); curve(g, p, true); };
export const line = (g, p, c, w) => { g.beginPath(); curve(g, p); if (c) g.strokeStyle = c; if (w) g.lineWidth = w; g.stroke(); };
export const dot = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (c) g.fillStyle = c; g.fill(); };
export const oval = (g, x, y, a, b, rot, c) => { g.beginPath(); g.ellipse(x, y, a, b, rot || 0, 0, TAU); if (c) g.fillStyle = c; g.fill(); };
export const radial = (g, x, y, r, ...stops) => { const f = g.createRadialGradient(x, y, 0, x, y, r); stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c)); return f; };
export const linear = (g, x0, y0, x1, y1, ...stops) => { const f = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => f.addColorStop(i / (stops.length - 1), c)); return f; };
/** A pebble: a rectangle worn round by the sea. */
export function pebble(g, w, h, seed, wear = 1) {
  const r = rng(seed), W = w / 2, H = h / 2, k = Math.min(H, h > 90 ? 38 : 26), n = 64, p = [], f = [r() * TAU, r() * TAU, r() * TAU];
  for (let i = 0; i < n; i++) { // a squarish oval at each end, a long side between, and a slow uneven wear
    const t = i / n * TAU, c = Math.cos(t), s = Math.sin(t), e = .62, x = Math.sign(c) * (W - k) * Math.min(1, Math.abs(c) * 3) + Math.sign(c) * k * Math.pow(Math.abs(c), e), y = Math.sign(s) * (H - k) * Math.min(1, Math.abs(s) * 3) + Math.sign(s) * k * Math.pow(Math.abs(s), e);
    const d = 1.1 * wear * Math.min(1, h / 44) * (Math.sin(t * 2 + f[0]) + Math.sin(t * 3 + f[1]) * .8 + Math.sin(t * 5 + f[2]) * .5 + 1.4), l = Math.hypot(x / W, y / H); p.push([x - x / W / l * d, y - y / H / l * d]);
  }
  blob(g, p);
}
