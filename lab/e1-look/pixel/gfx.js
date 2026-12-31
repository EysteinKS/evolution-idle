// A tiny software renderer: one byte per art pixel, holding a palette index. No browser needed.
import { IDX, UP, DOWN, RGBA } from './palette.js';
export let W = 0, H = 0, P = new Uint8Array(0);
export function resize(w, h) { W = w; H = h; P = new Uint8Array(w * h); }
export function flush(out) { for (let k = P.length; k--;) out[k] = RGBA[P[k]]; }
let cx0 = 0, cy0 = 0, cx1 = 1e4, cy1 = 1e4;
export function clip(x = 0, y = 0, w = 1e4, h = 1e4) { cx0 = x; cy0 = y; cx1 = x + w; cy1 = y + h; }
const C = (c) => (typeof c === 'string' ? IDX[c] : c);
export function dot(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H && x >= cx0 && y >= cy0 && x < cx1 && y < cy1) P[y * W + x] = C(c); }
export function at(x, y) { return x >= 0 && y >= 0 && x < W && y < H ? P[y * W + x] : 0; }
export function rect(x, y, w, h, c) { c = C(c); x = Math.round(x); y = Math.round(y); for (let j = y; j < y + h; j++) for (let k = x; k < x + w; k++) dot(k, j, c); }
export const lift = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) P[y * W + x] = UP[P[y * W + x]]; };
export const sink = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) P[y * W + x] = DOWN[P[y * W + x]]; };
// 2 x 2 ordered dither: only three patterns, so every texture looks chosen.
export const D2 = [0.125, 0.625, 0.875, 0.375];
export const dith = (x, y) => D2[(y & 1) * 2 + (x & 1)];
// Flat bands with a narrow dithered seam. v is a level, the result a whole step.
export function band(v, x, y, seam = 0.45) { const f = Math.floor(v), r = v - f, k = (r - (1 - seam)) / seam; return k > dith(x, y) ? f + 1 : f; }

// A pool of light: what lies inside climbs one step, two near the middle.
export function pool(cx, cy, rx, ry, two = 0.3, test) { for (let y = Math.max(0, Math.ceil(cy - ry)); y <= Math.min(H - 1, cy + ry); y++) for (let x = Math.max(0, Math.ceil(cx - rx)); x <= Math.min(W - 1, cx + rx); x++) { const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy, q = D2[(y & 1) * 2 + (x & 1)]; if (d < 1 - q * 0.45 && (!test || test(x, y))) { lift(x, y); if (d < two - q * two * 0.8) lift(x, y); } } }

// Sprites: rows of palette letters.
export function sprite(text, opts = {}) {
  const rows = (Array.isArray(text) ? text : text.replace(/^\n|\n\s*$/g, '').split('\n').map((r) => r.trimEnd()));
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length, d = new Uint8Array(w * h);
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (!(ch in IDX)) throw Error(`Unknown colour "${ch}" in row ${y}: ${r}`); d[y * w + x] = IDX[ch]; }));
  return { w, h, d, ...opts };
}
export function flipX(s) { const d = new Uint8Array(s.d.length); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) d[y * s.w + x] = s.d[y * s.w + s.w - 1 - x]; return { ...s, d }; }
export function flipY(s) { const d = new Uint8Array(s.d.length); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) d[y * s.w + x] = s.d[(s.h - 1 - y) * s.w + x]; return { ...s, d }; }
// Swapping x and y keeps light from the upper left where it is, so a part can lie or stand.
export function turn(s) { const d = new Uint8Array(s.d.length); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) d[x * s.h + y] = s.d[y * s.w + x]; return { ...s, w: s.h, h: s.w, d, cols: s.rows, rows: s.cols }; }
// Squash and stretch without breaking the grid: whole rows and columns are left out or doubled at hand-picked seams.
export function reseam(s, dx, dy) {
  const pick = (n, seams, k) => { const list = [...Array(n).keys()]; if (k < 0) for (const c of seams.slice(0, -k)) list.splice(list.indexOf(c), 1); else for (const c of seams.slice(0, k)) list.splice(list.indexOf(c), 0, c); return list; };
  const cols = pick(s.w, s.cols, dx), rows = pick(s.h, s.rows, dy), d = new Uint8Array(cols.length * rows.length);
  rows.forEach((r, y) => cols.forEach((c, x) => { d[y * cols.length + x] = s.d[r * s.w + c]; }));
  return { ...s, w: cols.length, h: rows.length, d };
}
export function springy(s) { return { 0: s, 1: reseam(s, 2, -2), 2: reseam(s, -2, 2), 3: reseam(s, 1, -1), 4: reseam(s, -1, 1) }; }
export function blit(s, x, y, table) {
  x = Math.round(x); y = Math.round(y);
  for (let j = 0; j < s.h; j++) { const yy = y + j; if (yy < 0 || yy >= H || yy < cy0 || yy >= cy1) continue;
    for (let k = 0; k < s.w; k++) { const c = s.d[j * s.w + k], xx = x + k; if (c && xx >= 0 && xx < W && xx >= cx0 && xx < cx1) P[yy * W + xx] = table ? table[c] : c; } }
}
export const blitC = (s, x, y, table) => blit(s, Math.round(x - s.w / 2), Math.round(y - s.h / 2), table);
// A one-pixel line around a sprite, drawn before it.
export function halo(s, x, y, c) { c = C(c); x = Math.round(x); y = Math.round(y); for (let j = 0; j < s.h; j++) for (let k = 0; k < s.w; k++) if (s.d[j * s.w + k]) { dot(x + k - 1, y + j, c); dot(x + k + 1, y + j, c); dot(x + k, y + j - 1, c); dot(x + k, y + j + 1, c); } }
export function stain(c) { c = C(c); return new Uint8Array(64).fill(c); }
export function disc(cx, cy, rx, ry, paint) { // paint(x, y, d) with d = 0 in the middle, 1 at the edge
  for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) { const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy; if (d <= 1) { const c = typeof paint === 'function' ? paint(x, y, d, dx, dy) : paint; if (c) dot(x, y, c); } }
}
export function line(x0, y0, x1, y1, c, skip) { x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy, n = 0; for (;;) { if (!skip || skip(n)) dot(x0, y0, c); n++; if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
export const hash = (n) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ h >>> 16) >>> 0) / 4294967296; };

// ---- Bodies. A smooth outline is filled on the coarse grid again for every pose, so a bent body is redrawn, not a rotated picture.
const BASIS = new Map(), basis = (step) => { if (!BASIS.has(step)) BASIS.set(step, Array.from({ length: step }, (_, s) => { const t = s / step, t2 = t * t, t3 = t2 * t; return [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2]; })); return BASIS.get(step); };
export function curve(pts, closed = true, step = 5) { // Catmull-Rom through hand-placed points; a third value of 1 marks a sharp corner.
  const n = pts.length, out = [], B = basis(step), g = (k) => (closed ? pts[(k + n) % n] : pts[Math.max(0, Math.min(n - 1, k))]);
  for (let k = 0; k < (closed ? n : n - 1); k++) { const a = g(k - 1), b = g(k), c = g(k + 1), d = g(k + 2), dx = c[0] - b[0], dy = c[1] - b[1];
    const ux = b[2] ? dx : (c[0] - a[0]) / 2, uy = b[2] ? dy : (c[1] - a[1]) / 2, vx = c[2] ? dx : (d[0] - b[0]) / 2, vy = c[2] ? dy : (d[1] - b[1]) / 2;
    for (let s = 0; s < step; s++) { const q = B[s]; out.push([q[0] * b[0] + q[1] * ux + q[2] * c[0] + q[3] * vx, q[0] * b[1] + q[1] * uy + q[2] * c[1] + q[3] * vy]); } }
  if (!closed) out.push([pts[n - 1][0], pts[n - 1][1]]); return out;
}
const MW = 200, mask = new Uint8Array(MW * 400), topY = new Int16Array(MW), botY = new Int16Array(MW);
// paint(x, y, v, top, bottom): v runs from 0 at the upper edge to 1 at the lower edge of that column.
export function fill(poly, paint, edge) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of poly) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; const w = Math.min(MW, Math.ceil(x1) - x0 + 2), h = Math.ceil(y1) - y0 + 2, n = poly.length, xs = [];
  mask.fill(0, 0, w * h); topY.fill(-1, 0, w);
  for (let j = 0; j < h; j++) { const yc = y0 + j + 0.01; xs.length = 0;
    for (let a = 0, b = n - 1; a < n; b = a++) { const p = poly[a], q = poly[b], ay = p[1], by = q[1]; if (ay <= yc !== by <= yc) { const v = p[0] + (yc - ay) / (by - ay) * (q[0] - p[0]); let k = xs.length; xs.push(v); while (k && xs[k - 1] > v) { xs[k] = xs[k - 1]; k--; } xs[k] = v; } }
    for (let q = 0; q + 1 < xs.length; q += 2) for (let x = Math.round(xs[q]); x <= Math.round(xs[q + 1]); x++) { const i = x - x0; if (i >= 0 && i < w) { mask[j * w + i] = 1; if (topY[i] < 0) topY[i] = j; botY[i] = j; } } }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if (!mask[j * w + i]) continue;
    const rim = !i || !j || i === w - 1 || j === h - 1 || !mask[j * w + i - 1] || !mask[j * w + i + 1] || !mask[(j - 1) * w + i] || !mask[(j + 1) * w + i];
    const X = x0 + i, Y = y0 + j, v = (j - topY[i]) / Math.max(1, botY[i] - topY[i]), c = rim && edge ? (typeof edge === 'function' ? edge(X, Y, v) : edge) : paint(X, Y, v, j - topY[i], botY[i] - j); if (c) dot(X, Y, c); }
}
