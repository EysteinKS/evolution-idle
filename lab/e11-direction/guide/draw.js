// The pens of this book: everything is drawn in one flat picture, in pixels.
import { art, suit, glyph } from '../shared/art.js';

export const INK = '#17161c', PAPER = '#fcfcfa', BLUE = '#63b7e6', YELLOW = '#ffd43a', RED = '#ef5237', GREY = '#d5d9d5', ICE = '#bfe2ee';
export const SUIT = { F: '#f98f36', T: '#f4799b', C: '#9b90f4', B: '#4cbf97' };
export const WASH = { F: '#ffd3a3', T: '#ffc9d6', C: '#d9d3ff', B: '#c2f0dd' };
export const lerp = (a, b, k) => a + (b - a) * k;
const r1 = (v) => Math.round(v * 10) / 10;

// ---- type
const pen = document.createElement('canvas').getContext('2d');
const FACE = { n: '800 1px Besley', h: '800 1px Besley', v: 'italic 500 1px Besley', b: '700 1px "Libre Franklin"', '': '500 1px "Libre Franklin"' };
export const wide = (str, size, cls = '') => { pen.font = FACE[cls].replace('1px', '100px'); return pen.measureText(str).width * size / 100; };
// t(x, y, size, text, class, options): the text's baseline is at y
export const t = (x, y, size, str, cls = '', { a, c, more = '' } = {}) =>
  `<text x="${r1(x)}" y="${r1(y)}" class="${cls}" style="font-size:${size}px${c ? `;fill:${c}` : ''}"${a ? ` text-anchor="${a === 'r' ? 'end' : 'middle'}"` : ''} ${more}>${str}</text>`;

// ---- shapes
export const box = (x, y, w, h, fill, more = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}" ${more}/>`;
export const line = (x1, y1, x2, y2, w = 1.5, c = INK, more = '') => `<path d="M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}" stroke="${c}" stroke-width="${w}" fill="none" ${more}/>`;
export const dash = (x1, y1, x2, y2, c = INK, w = 1.6) => line(x1, y1, x2, y2, w, c, 'stroke-dasharray="6 5"');
export const path = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
export const circle = (x, y, r, fill, more = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" ${more}/>`;
// An arrow points at the one mark that decides, as in a bird guide.
export const arrow = (x1, y1, x2, y2, c = INK, w = 1.8) => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = (d, s) => `${r1(x2 - d * Math.cos(a + s))} ${r1(y2 - d * Math.sin(a + s))}`;
  return line(x1, y1, x2 - 5 * Math.cos(a), y2 - 5 * Math.sin(a), w, c) + path(`M${r1(x2)} ${r1(y2)}L${p(10, .4)}L${p(10, -.4)}Z`, c);
};

const place = (svg, x, y, w, css = '', h = w) => svg.replace('<svg ', `<svg x="${r1(x)}" y="${r1(y)}" `).replace(/ width="18" height="18"/, '')
  .replace('viewBox', `width="${r1(w)}" height="${r1(h)}" style="${css}" viewBox`);
// A picture, w wide. pen: how thick its lines are on the page, at most as thick as in the game.
export const pic = (k, x, y, w, wash, { pen: p, ink = INK } = {}) =>
  place(art(k), x, y, w, `--wash:${wash};--ink:${ink};${p ? `stroke-width:${r1(Math.min(2.5, p * 48 / w) * 10) / 10}` : ''}`).replace(/<path /g, '<path ');
export const sign = (s, x, y, w, c = INK) => place(suit(s), x, y, w, `color:${c}`);
export const signs = (s, x, y, w, c = INK, gap = 2) => [...s].map((q, i) => sign(q, x + i * (w + gap), y, w, c)).join('');
export const icon = (k, x, y, w, c = INK) => place(glyph(k), x, y, w, `color:${c}`);

const half = (x, y, r, first) => { const d = r * Math.SQRT1_2; return `M${r1(x + d)} ${r1(y - d)}A${r} ${r} 0 0 ${first ? 0 : 1} ${r1(x - d)} ${r1(y + d)}Z`; };
export const ground = (x, y, r, s, more = '') => s.length < 2 ? circle(x, y, r, SUIT[s], more) :
  path(half(x, y, r, true), SUIT[s[0]], more) + path(half(x, y, r, false), SUIT[s[1]], more);

// A card is a flat plate without an outline. The number and the sign stand on it, the name under it.
export const card = (x, y, w, h, k, s, n, { size = w * .34, pen: p } = {}) => {
  const a = Math.min(w * .7, h * .62), two = s.length > 1;
  return box(x, y, w, h, SUIT[s[0]]) + (two ? path(`M${x + w} ${y}V${y + h}H${x}Z`, SUIT[s[1]]) : '')
    + pic(k, x + (w - a) / 2, y + h - a - w * .07, a, WASH[s[0]], { pen: p })
    + (n === '' ? '' : t(x + w * .08, y + size * .92, size, n, 'n')) + signs(s, x + w - (size * .55 + 1) * s.length - w * .07, y + size * .3, size * .55, INK, 1);
};

// The rod: one band for one point, as the stick that lies beside a find in a photograph. Everything is drawn to its scale.
export const rod = (x, y0, u, n, { w = 8, own = 0, bonus = 0, c = SUIT.F, c2 = c, ink = INK, paper = PAPER, step = 1 } = {}) => {
  let o = box(x - 1, y0 - n * u - 1, w + 2, n * u + 2, ink);
  for (let i = 0; i < n; i += step) if ((i / step) % 2 || i < own + bonus) o += box(x, y0 - Math.min(n, i + step) * u + .4, w, Math.min(step, n - i) * u - .8, i < own ? c : i < own + bonus ? c2 : paper);
  return o;
};
export const lying = (x, y, u, n, own, { h = 8, step = 1, c = INK, ink = INK, paper = PAPER } = {}) => {
  let o = box(x - 1, y - 1, n * u + 2, h + 2, ink) + box(x, y, n * u, h, paper) + box(x, y, own * u, h, c);
  for (let i = step; i < n; i += step) o += line(x + i * u, y, x + i * u, y + h, 1, i < own ? paper : ink);
  return o;
};

// A closed soft shape through a few points.
export const blob = (pts) => {
  const n = pts.length, q = (i) => pts[(i + n) % n], T = .19;
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    d += `C${r1(b[0] + (c[0] - a[0]) * T)} ${r1(b[1] + (c[1] - a[1]) * T)} ${r1(c[0] - (e[0] - b[0]) * T)} ${r1(c[1] - (e[1] - b[1]) * T)} ${r1(c[0])} ${r1(c[1])}`;
  }
  return d + 'Z';
};

// The next page. It is always under the lower right corner, and the last one under the lower left.
export const fold = (W, H, s, { flap = INK, under = GREY } = {}) => path(`M${W} ${H}V${H - s}L${W - s} ${H}Z`, under) + path(`M${W - s} ${H - s}H${W}L${W - s} ${H}Z`, flap);
export const foldBack = (W, H, s, { flap = INK, under = GREY } = {}) => path(`M0 ${H}V${H - s}L${s} ${H}Z`, under) + path(`M${s} ${H - s}H0L${s} ${H}Z`, flap);
