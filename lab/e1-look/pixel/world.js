// The frame every screen shares: one upright picture from the light at the top to the old ground at the bottom.
// Everything you can press is an object lying in that ground.
import * as G from './gfx.js';
import { IDX, DUSK } from './palette.js';
import { TEXT, TINY, BIG, text, textC, textR, width, wrap } from './font.js';
import { TAB, BOLT_INK, EYE_INK } from './icons.js';
const S = '012345678'.split('').map((c) => IDX[c]);
export const TABS = [['cells', 'Cells'], ['creature', 'Creature'], ['science', 'Science'], ['upgrades', 'Upgrades'], ['goals', 'Goals']];
export const TAB_H = 21, PANEL_H = 37, CARD_H = 28;
export function layout(cards) {
  const roomy = G.H > 230 ? 1 : 0, tabs = G.H - TAB_H, cardY = tabs - CARD_H - 1 - roomy * 5, ground = (cards ? cardY : tabs) - PANEL_H - roomy * 6;
  return { roomy, tabs, cardY, ground };
}

// ---- Light and water: flat bands of the sea ramp with dithered seams, pushed up and down by slow beams.
const wave = (a) => Math.sin(a * Math.PI * 2);
export function beam(u, t) { const v = wave(u / 61 + t * 0.013) * 0.5 + wave(u / 23 - t * 0.021) * 0.32 + wave(u / 11 + t * 0.03) * 0.18; return v > 0.18 ? Math.min(1, (v - 0.18) * 2.4) : 0; }
let beams = new Float32Array(0);
function sweep(bottom, t) { const n = G.W + bottom; if (beams.length < n) beams = new Float32Array(n); for (let u = 0; u < n; u++) beams[u] = beam(u - bottom * 0.6, t); }
let sea = null, seaKey = '', seaAt = -9;
export function water(bottom, t, from = 0.35, to = 4.9, power = 0.75) { // Repainted ten times a second and kept in between.
  const W = G.W, key = `${W} ${bottom} ${from}`; if (key !== seaKey) { seaKey = key; sea = new Uint8Array(W * bottom); seaAt = -9; }
  if (Math.abs(t - seaAt) > 0.095) { seaAt = t; sweep(bottom, t); const cols = Float32Array.from({ length: W }, (_, x) => wave(x / 90 + t * 0.02) * 0.09);
    for (let y = 0; y < bottom; y++) {
      const f = y / bottom, base = 1 + from + (to - from) * Math.sin(f * Math.PI / 2 * 0.98) + wave(y / 70 + t * 0.013) * 0.05, fade = power * (1 - f * 0.7) * Math.min(1, f * 5), lean = bottom * 0.6 - y * 0.6;
      for (let x = 0, k = y * W; x < W; x++, k++) { const v = base + cols[x] - beams[(x + lean) | 0] * fade, n = v | 0, r = (v - n - 0.55) / 0.45; sea[k] = S[Math.max(0, n - 1 + (r > G.D2[(y & 1) * 2 + (x & 1)] ? 1 : 0))]; }
    } }
  G.P.set(sea);
}
// The same beams falling on whatever is already painted.
export function beamsOver(x0, y0, x1, y1, bottom, test) {
  for (let y = Math.max(0, y0); y < Math.min(bottom, y1); y++) for (let x = Math.max(0, x0); x < Math.min(G.W, x1); x++) if (beams[(x + (bottom - y) * 0.6) | 0] > 0.55 + G.D2[(y & 1) * 2 + (x & 1)] * 0.3 && test(x, y)) G.lift(x, y);
}

// ---- The ground.
const edge = (x) => Math.round(G.hash(x >> 2) * 1.4 + wave(x / 47) * 1.3 + wave(x / 19 + 0.3) * 0.7);
const LAYERS = [...'3445556777'].map((c) => IDX[c]);
let soil = [], soilKey = '';
export function ground(y0, seed = 0) {
  const key = `${G.W} ${seed}`; if (key !== soilKey) { soilKey = key; soil = Array.from({ length: G.W }, (_, x) => edge(x + seed)); }
  for (let x = 0; x < G.W; x++) for (let y = y0 + soil[x], d = 0; y < G.H; y++, d++) G.P[y * G.W + x] = d > 7 ? S[7] : d === 2 || d === 4 || d === 6 ? LAYERS[d + (x & 1 ? 0 : 1)] : LAYERS[d];
}

// ---- Text in the ground.
export const note = { title: '', body: '', until: 0 };
export function panel(L, title, body, t = 0) {
  if (t < note.until) ({ title, body } = note);
  const y = L.ground + 7 + L.roomy * 2, max = G.W - 11;
  if (title) text(TEXT, title, 6, y, 'Y');
  wrap(TEXT, body, max).slice(0, 2).forEach((l, k) => text(TEXT, l, 6, y + 10 + L.roomy + k * 10, '0'));
}
// A gold stone standing half out of the ground: the one colour that means "do it".
export function plaque(x, y, w, h, label, price, on, pressed, icon = BOLT_INK, t = 0) {
  if (t < note.until) return;
  const d = pressed ? 2 : 0; y += d;
  const [lite, face, dim, side] = on ? ['y', 'Y', 'o', 'O'] : ['5', '6', '6', '8'];
  G.rect(x + 1, y, w - 2, h, '8'); G.rect(x, y + 1, w, h - 2 - d, '8');
  G.rect(x + 1, y + 1, w - 2, h - 4 - d + (d ? 1 : 0), face); G.rect(x + 1, y + h - 3 - d + (d ? 1 : 0), w - 2, 2 - (d ? 1 : 0), side);
  G.rect(x + 2, y + 1, w - 4, 1, lite); G.rect(x + 1, y + 2, 1, h - 7, lite); G.rect(x + w - 2, y + 2, 1, h - 6 - d, dim);
  const ink = on ? '8' : '1', iw = price ? icon.w + 2 : 0, tw = width(TEXT, label) + (price ? 4 + iw + width(TEXT, price) : 0), tx = Math.round(x + (w - tw) / 2), ty = y + Math.floor((h - 9) / 2);
  const nx = text(TEXT, label, tx, ty, ink); if (price) { G.blit(icon, nx + 3, ty + 1, on ? null : G.stain('1')); text(TEXT, price, nx + 3 + iw, ty, ink); }
}
// A hollow in the ground with something in it. Lit when you can afford it, half filled in when you can't.
export function hollow(x, y, w, h, lit, chosen) {
  const fill = (j) => (lit ? (j < 2 ? '3' : j < 4 ? '2' : '1') : j < 2 ? '8' : '6');
  for (let j = 0; j < h; j++) { const inset = j === 0 || j === h - 1 ? 2 : j === 1 || j === h - 2 ? 1 : 0; G.rect(x + inset, y + j, w - inset * 2, 1, '8'); }
  for (let j = 1; j < h - 1; j++) { const inset = j === 1 || j === h - 2 ? 2 : 1; G.rect(x + inset, y + j, w - inset * 2, 1, fill(j - 1)); }
  G.rect(x + 2, y + h - 1, w - 4, 1, lit ? '4' : '5');
  if (lit) for (let k = x + 2; k < x + w - 2; k++) if (k & 1) G.dot(k, y + 3, '3');
  if (chosen) for (const [cx, sx] of [[x - 1, 1], [x + w, -1]]) for (const [cy, sy] of [[y - 1, 1], [y + h, -1]]) for (let k = 0; k < 6; k++) { G.dot(cx + k * sx, cy, 'y'); G.dot(cx, cy + k * sy, 'y'); }
}

// ---- Tabs: five stones that lock into each other, wide end down and wide end up in turn, so every name fits.
export function tabs(L, active, t, still) {
  const W = G.W, cw = W / 5, y0 = L.tabs, out = [];
  G.rect(0, y0, W, G.H - y0, '8');
  TABS.forEach(([id, name], k) => {
    const on = id === active, up = k % 2 === 1, l = Math.round(k * cw), r = Math.round((k + 1) * cw), h = TAB_H - 1;
    const face = on ? '1' : '7', lite = on ? '0' : '6', low = on ? '2' : '7';
    for (let j = 0; j < h; j++) {
      const s = Math.max(-1, Math.min(1, (j - 10.5) / 2.6)), slant = Math.round((up ? -s : s) * (W < 128 ? 5 : 4));
      const a = k ? l - slant + 1 : 0, b = k < 4 ? r + slant - 1 : W, yy = y0 + 1 + j;
      G.rect(a, yy, b - a, 1, j === 0 ? lite : j > h - 3 ? low : face); G.dot(a, yy, lite);
    }
    const s = TAB[id], cx = Math.round((l + r) / 2), hop = on && !still ? [0, 0, 0, 1][(t * 4 | 0) % 4] : 0, ink = on ? '8' : '2';
    const iy = up ? y0 + 9 : y0 + 3; G.blit(s, cx - (s.w >> 1), iy - hop, on ? null : DULL);
    textC(TINY, name, cx + (k === 0 ? 1 : k === 4 ? 0 : 0.5), up ? y0 + 3 : y0 + 15, ink);
    out.push({ id: `tab-${id}`, name, x: l, y: y0, w: r - l, h: TAB_H, on });
  });
  return out;
}
export const DULL = Uint8Array.from(DUSK, (v, k) => (v === IDX['4'] ? IDX['3'] : v === IDX['5'] ? IDX['4'] : v === IDX['6'] ? IDX['5'] : v === IDX['7'] ? IDX['8'] : v));
export { TEXT, TINY, BIG, text, textC, textR, width, wrap, BOLT_INK, EYE_INK, S };
