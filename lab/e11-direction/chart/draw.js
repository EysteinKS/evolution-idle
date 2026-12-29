// How things are drawn on the chart: guts, blobs, spines, pencil. Everything returns an SVG string in real pixels.
import { art, suit, glyph } from '../shared/art.js';
export const COL = { F: '#f98f36', T: '#f4799b', C: '#9b90f4', B: '#4cbf97' }, WASH = { F: '#ffd3a3', T: '#ffc9d6', C: '#d9d3ff', B: '#c2f0dd' };
export const INK = '#221a2c', BONE = '#fffdf3', POND = '#d3dc78', DEEP = '#c2cd60', PEN = '#1a3fd6', YOLK = '#ffc31f';
export const f = (v) => Math.round(v * 10) / 10, mix = (a, b, t) => a + (b - a) * t, late = (v) => Math.max(0, v * 2 - 1), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const { PI, sin, cos, hypot, atan2, exp, abs, sqrt } = Math;

export const T = (x, y, s, o = {}) => `<text x="${f(x)}" y="${f(y)}" class="${o.h ? 'h' : ''}" text-anchor="${o.a || 'start'}" style="font-size:${o.s || 14}px;font-weight:${o.h ? 400 : o.w || 400};font-stretch:${o.h ? 100 : o.st || 88}%;${o.f ? `fill:${o.f};` : ''}${o.o != null ? `opacity:${f(o.o * 10) / 10};` : ''}"${o.r ? ` transform="rotate(${o.r} ${f(x)} ${f(y)})"` : ''}>${s}</text>`;
export const G = (o, s, extra = '') => (o <= 0.01 ? '' : `<g opacity="${f(o * 10) / 10}" ${extra}>${s}</g>`);
export const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const line = (d, c = INK, w = 2, extra = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const pic = (k, x, y, s, ink = INK, wash = '#fff', extra = '') => `<g style="--ink:${ink};--wash:${wash};color:${ink}" ${extra}>${art(k).replace('<svg class="art"', `<svg class="art" x="${f(x - s / 2)}" y="${f(y - s / 2)}" width="${f(s)}" height="${f(s)}" style="width:${f(s)}px;height:${f(s)}px"`)}</g>`;
export const sign = (k, x, y, s, c = INK) => `<g style="color:${c}">${suit(k).replace(/<svg class="suit (s.)"/, `<svg class="suit $1" x="${f(x - s / 2)}" y="${f(y - s / 2)}" width="${f(s)}" height="${f(s)}" style="width:${f(s)}px;height:${f(s)}px"`)}</g>`;
export const mark = (k, x, y, s, c = INK) => `<g style="color:${c}">${glyph(k).replace('width="18" height="18"', `x="${f(x - s / 2)}" y="${f(y - s / 2)}" width="${f(s)}" height="${f(s)}"`)}</g>`;
export const fillOf = (s) => (s.length > 1 ? `url(#d${s})` : COL[s]);
export const DEFS = `<defs>${['TB', 'CT'].map((s) => `<linearGradient id="d${s}" x1="0" y1="0" x2="1" y2="1"><stop offset=".5" stop-color="${COL[s[0]]}"/><stop offset=".5" stop-color="${COL[s[1]]}"/></linearGradient>`).join('')}
<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><path d="M0 1.5h6" stroke="${PEN}" stroke-width="1.7"/></pattern>
<filter id="rough" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter></defs>`;

// ---- smooth closed shapes
export const smooth = (p) => { const n = p.length; let d = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 0; i < n; i++) { const [a, b, c, e] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]]; d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d + 'Z'; };
export const blob = (x, y, rx, ry = rx, seed = 1, amp = 0.04, n = 14) => smooth([...Array(n)].map((_, i) => { const t = (i / n) * 2 * PI, r = 1 + amp * (sin(t * 2 + seed) + 0.7 * sin(t * 3 + seed * 2.3)); return [x + cos(t) * rx * r, y + sin(t) * ry * r]; }));

// ---- guts: a tube along a curve, with its own width at every point
export const at = (p, t) => { let q = p; while (q.length > 1) q = q.slice(1).map((b, i) => [mix(q[i][0], b[0], t), mix(q[i][1], b[1], t)]); return q[0]; };
export const curve = (p) => (p.length === 3 ? `M${f(p[0][0])} ${f(p[0][1])}Q${p.slice(1).flat().map(f).join(' ')}` : p.length === 4 ? `M${f(p[0][0])} ${f(p[0][1])}C${p.slice(1).flat().map(f).join(' ')}` : `M${p.flat().map(f).join(' ')}`);
export const bend = (a, b, k) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = b[0] - a[0], dy = b[1] - a[1]; return [a, [m[0] - dy * k, m[1] + dx * k], b]; };
export function gut(p, w, o = {}) {
  const { t0 = 0, t1 = 1, fa = 0, fb = 0, fl = 9, lumps = [], jagA, jagB, n = 30 } = o, L = [], R = [];
  const len = hypot(p[p.length - 1][0] - p[0][0], p[p.length - 1][1] - p[0][1]) * 1.05;
  for (let i = 0; i <= n; i++) {
    const t = mix(t0, t1, i / n), a = at(p, max0(t - 0.01)), b = at(p, min1(t + 0.01)), c = at(p, t), d = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
    let h = (typeof w === 'function' ? w(t) : w) / 2 + fa * exp(-(t * len) / fl) + fb * exp(-((1 - t) * len) / fl);
    for (const [lt, lh, lw = 7] of lumps) h += lh * exp(-(((t - lt) * len) ** 2) / (2 * lw * lw));
    L.push([c[0] + nx * h, c[1] + ny * h]); R.push([c[0] - nx * h, c[1] - ny * h]);
  }
  const cap = (A, B, dir) => { const dx = B[0] - A[0], dy = B[1] - A[1], l = hypot(dx, dy) || 1, ux = (-dy / l) * dir, uy = (dx / l) * dir; return [0.2, 0.36, 0.52, 0.7, 0.85].map((t, i) => [A[0] + dx * t + ux * [7, 1, 9, 2, 5][i], A[1] + dy * t + uy * [7, 1, 9, 2, 5][i]]); };
  const pts = [...L, ...(jagB ? cap(L[n], R[n], jagB) : []), ...R.reverse(), ...(jagA ? cap(R[n], L[0], jagA) : [])];
  return 'M' + pts.map((q) => `${f(q[0])} ${f(q[1])}`).join('L') + 'Z';
}
const max0 = (v) => Math.max(0, v), min1 = (v) => Math.min(1, v);
export const still = matchMedia('(prefers-reduced-motion: reduce)');
// A swallowed lump on its way. It has the colour of the gut, so the gut itself seems to bulge.
export const lump = (p, r, c, dur, begin = 0, back) => (still.matches ? (back ? [0.3, 0.62].map((t) => `<circle cx="${f(at(p, t)[0])}" cy="${f(at(p, t)[1])}" r="${f(r)}" fill="${c}"/>`).join('') : '') : `<circle class="lump" r="${f(r)}" fill="${c}"><animateMotion dur="${dur}s" begin="${-begin}s" repeatCount="indefinite" path="${curve(p)}" calcMode="spline" keyTimes="0;.5;1" keyPoints="${back ? '1;.45;0' : '0;.55;1'}" keySplines=".5 0 .5 1;.5 0 .5 1"/></circle>`);

// ---- what comes to you: a dark body with as many spines as its number
export function beast(kind, x, y, R, n, o = {}) {
  const { paint = 0, col = COL.F, body = INK, len = kind === 'cold' ? 0.42 : 0.3, drop = 0, edge = '' } = o, r = R * 0.93; let s = '';
  for (let i = 0; i < n; i++) {
    const a = -PI / 2 + ((i + 0.5) / n) * 2 * PI, hw = (PI / n) * (kind === 'cold' ? 0.42 : 0.86), l = R * (1 + len), on = i < paint, dd = on ? drop : 0;
    const q = (rr, aa) => `${f(x + cos(aa) * (rr + dd) + (on ? drop * 0.5 * sin(i * 2.1) : 0))} ${f(y + sin(aa) * (rr + dd) + (on ? drop * drop * 0.02 : 0))}`;
    const d = kind === 'stranger' ? `M${q(r, a - hw)}C${q(l * 1.06, a - hw * 1.05)} ${q(l * 1.06, a + hw * 1.05)} ${q(r, a + hw)}`
      : kind === 'cold' ? `M${q(r, a - hw)}L${q(R * 1.16, a - hw * 0.7)}L${q(R * 1.24, a - hw * 1.9)}L${q(R * 1.29, a - hw * 0.6)}L${q(l, a)}L${q(R * 1.29, a + hw * 0.6)}L${q(R * 1.24, a + hw * 1.9)}L${q(R * 1.16, a + hw * 0.7)}L${q(r, a + hw)}`
      : `M${q(r, a - hw)}Q${q(R * 1.1, a - hw * 0.1)} ${q(l, a + hw * 0.75)}Q${q(R * 1.12, a + hw * 0.75)} ${q(r, a + hw)}`;
    s += P(d, on ? col : body, edge);
  }
  return s + P(blob(x, y, R, R, n, 0.018), body);
}

// ---- pencil
export const pen = (d, w = 2.2, extra = '') => line(d, PEN, w, extra);
export const loop = (x, y, rx, ry = rx, w = 2.2) => pen(`M${f(x + rx * 0.5)} ${f(y - ry * 1.02)}C${f(x - rx * 0.6)} ${f(y - ry * 1.3)} ${f(x - rx * 1.25)} ${f(y - ry * 0.2)} ${f(x - rx * 0.95)} ${f(y + ry * 0.45)}C${f(x - rx * 0.5)} ${f(y + ry * 1.3)} ${f(x + rx * 0.9)} ${f(y + ry * 1.15)} ${f(x + rx * 1.02)} ${f(y + ry * 0.1)}C${f(x + rx * 1.08)} ${f(y - ry * 0.75)} ${f(x + rx * 0.2)} ${f(y - ry * 1.15)} ${f(x - rx * 0.35)} ${f(y - ry * 0.98)}`, w);
export const arrow = (p, w = 2.4, c = PEN, h = 8) => { const e = p[p.length - 1], b = at(p, 0.94), a = atan2(e[1] - b[1], e[0] - b[0]), q = (d) => `${f(e[0] - cos(a + d) * h)} ${f(e[1] - sin(a + d) * h)}`; return line(curve(p), c, w) + line(`M${q(0.55)}L${f(e[0])} ${f(e[1])}L${q(-0.5)}`, c, w); };
export const strike = (x, y, w, c = PEN) => line(`M${f(x)} ${f(y + 2)}C${f(x + w * 0.3)} ${f(y - 2)} ${f(x + w * 0.6)} ${f(y + 2)} ${f(x + w)} ${f(y - 3)}`, c, 2.4);

// ---- a card: flat colour, square, no frame
export function card(x, y, w, h, c, o = {}) {
  const { rot = 0, pencil, name = true } = o, k = w / 66, big = clamp(Math.min(w * 0.82, h - 40 * k - (name ? 18 : 0)), 20, 90);
  const d = `M${f(x)} ${f(y)}h${f(w)}v${f(h - 9 * k)}l${f(-9 * k)} ${f(9 * k)}h${f(-w + 9 * k)}z`;
  return `<g ${rot ? `transform="rotate(${rot} ${f(x + w / 2)} ${f(y + h / 2)})"` : ''}>${P(d, fillOf(c.s))}${pencil ? pen(d, 2.2, 'filter="url(#rough)"') : ''}
${T(x + 6 * k, y + Math.max(15, 21 * k), c.n, { s: Math.max(14, 20 * k), w: 700 })}${[...c.s].map((s, i) => sign(s, x + w - 13 * k - i * 14 * k, y + 14 * k, 13 * k)).join('')}${pic(c.k, x + w / 2, y + 26 * k + big / 2, big, INK, WASH[c.s[0]])}${name ? T(x + w / 2, y + h - 7, c.name, { s: 14, w: 700, a: 'middle', st: 80 }) : ''}</g>`;
}
