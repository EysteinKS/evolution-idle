// Shapes shared by the three directions. Everything is a string of SVG, so the same drawing works on the table, on the shelf and in a tab.
export const INK = '#17161c', PAPER = '#fcfcfa', BLUE = '#63b7e6', YELLOW = '#ffd43a', RED = '#ef5237', GREY = '#d5d9d5', MIST = '#eceeea', SOFT = '#55565e';
export const S = { F: '#f98f36', T: '#f4799b', C: '#9b90f4', B: '#4cbf97' }, W = { F: '#ffd3a3', T: '#ffc9d6', C: '#d9d3ff', B: '#c2f0dd' };
export const WAYINK = { hunter: 'F', swarm: 'T', herd: 'C', rooted: 'B' };
export const TAU = Math.PI * 2, { sin, cos, abs, min, max, sqrt, PI, round, hypot, atan2 } = Math;
export const f = (x) => Math.round(x * 10) / 10, rad = (d) => (d * PI) / 180, lerp = (a, b, t) => a + (b - a) * t;
export const at = (x, y, r, a) => [x + r * cos(a), y + r * sin(a)];
export const P = (...pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)} ${f(y)}`).join('');
// paint: a path, a disc, an oval, a line
export const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more ? ` ${more}` : ''}/>`;
export const c = (x, y, r, fill, more = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(max(0.1, r))}" fill="${fill}"${more ? ` ${more}` : ''}/>`;
export const e = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(max(0.1, rx))}" ry="${f(max(0.1, ry))}" fill="${fill}"${more ? ` ${more}` : ''}/>`;
export const l = (d, w, ink = INK, more = '') => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}"${more ? ` ${more}` : ''}/>`;
export const g = (s, more = '') => (s ? `<g${more ? ` ${more}` : ''}>${s}</g>` : '');
export const mv = (x, y, a, k, s) => (s ? `<g transform="translate(${f(x)} ${f(y)})${a ? ` rotate(${f(a)})` : ''}${k !== 1 ? ` scale(${typeof k === 'number' ? f(k * 100) / 100 : k})` : ''}">${s}</g>` : '');
// outlines as data
export const D = {
  disc: (x, y, r, s = r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(s)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(s)} 0 1 0 ${f(-2 * r)} 0z`,
  hole: (x, y, r, s = r) => `M${f(x - r)} ${f(y)}a${f(r)} ${f(s)} 0 1 1 ${f(2 * r)} 0a${f(r)} ${f(s)} 0 1 1 ${f(-2 * r)} 0z`,
  // where two circles overlap: a leaf from a to b, `k` how fat (half its width over its length)
  leaf: (x1, y1, x2, y2, k = 0.22) => { const L = hypot(x2 - x1, y2 - y1), r = (L * (0.25 + k * k)) / (2 * k); return `M${f(x1)} ${f(y1)}A${f(r)} ${f(r)} 0 0 1 ${f(x2)} ${f(y2)}A${f(r)} ${f(r)} 0 0 1 ${f(x1)} ${f(y1)}Z`; },
  // a slice of a disc, angles in degrees, 0 is right, clockwise
  slice: (x, y, r, a, b, r0 = 0) => { const [ax, ay] = at(x, y, r, rad(a)), [bx, by] = at(x, y, r, rad(b)), big = abs(b - a) > 180 ? 1 : 0; if (!r0) return `M${f(x)} ${f(y)}L${f(ax)} ${f(ay)}A${f(r)} ${f(r)} 0 ${big} 1 ${f(bx)} ${f(by)}Z`; const [cx, cy] = at(x, y, r0, rad(b)), [dx, dy] = at(x, y, r0, rad(a)); return `M${f(ax)} ${f(ay)}A${f(r)} ${f(r)} 0 ${big} 1 ${f(bx)} ${f(by)}L${f(cx)} ${f(cy)}A${f(r0)} ${f(r0)} 0 ${big} 0 ${f(dx)} ${f(dy)}Z`; },
  arc: (x, y, r, a, b) => { const [ax, ay] = at(x, y, r, rad(a)), [bx, by] = at(x, y, r, rad(b)); return `M${f(ax)} ${f(ay)}A${f(r)} ${f(r)} 0 ${abs(b - a) > 180 ? 1 : 0} 1 ${f(bx)} ${f(by)}`; },
  dia: (x, y, r, s = r) => `M${f(x)} ${f(y - s)}L${f(x + r)} ${f(y)}L${f(x)} ${f(y + s)}L${f(x - r)} ${f(y)}Z`,
  box: (x, y, w, h) => `M${f(x)} ${f(y)}h${f(w)}v${f(h)}h${f(-w)}z`,
  // a row of teeth from a to b, `h` high, to the left of the way you walk
  saw: (x1, y1, x2, y2, n, h) => { const dx = (x2 - x1) / n, dy = (y2 - y1) / n, L = hypot(dx, dy) || 1, nx = (dy / L) * h, ny = (-dx / L) * h; let d = `M${f(x1)} ${f(y1)}`; for (let i = 0; i < n; i++) d += `L${f(x1 + dx * (i + 0.5) + nx)} ${f(y1 + dy * (i + 0.5) + ny)}L${f(x1 + dx * (i + 1))} ${f(y1 + dy * (i + 1))}`; return d + 'Z'; },
  // a band that narrows along a curve: points with a half width each
  band: (pts) => { const n = pts.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], h = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / h, ny = (b[0] - a[0]) / h; L.push([pts[i][0] + nx * pts[i][2], pts[i][1] + ny * pts[i][2]]); R.unshift([pts[i][0] - nx * pts[i][2], pts[i][1] - ny * pts[i][2]]); } return `${P(...L, ...R)}Z`; },
};
// a curve through three points (quadratic), as points with a width that goes from w0 to w1
export const bend = (a, b, d, w0, w1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1], lerp(w0, w1, t)]; });
let ids = 0; export const clip = (d, s, more = '') => { const id = `b${++ids}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${more ? ` ${more}` : ''}>${s}</g>`; };
export const times = (n, fn) => Array.from({ length: max(0, n) }, (_, i) => fn(i)).join('');
export const rnd = (n) => { const x = sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
// how much of a thing a number gives you: from 0.6 for a small card to 1.3 for a large one
export const amount = (v) => max(0.6, min(1.3, 0.55 + 0.24 * Math.log2(max(1, v) / 2 + 0.6)));
// a part of the body: it knows its kind, so that it can jump out when its card is placed
export const ft = (k, x, y, s, cls = '') => (s ? `<g class="ft ${cls}" data-k="${k}" style="transform-origin:${f(x)}px ${f(y)}px">${s}</g>` : '');
// the cell as the other layers see it: black, round, two eyes. The same little fellow in all three directions
export const you = (x, y, r, look = 0) => c(x, y, r, INK) + `<g class="look">${c(x - r * 0.36 + look, y - r * 0.06, r * 0.25, PAPER)}${c(x + r * 0.36 + look, y - r * 0.06, r * 0.25, PAPER)}</g>`;
export const eyes = (x, y, k) => `<g class="blink" style="transform-origin:${f(x)}px ${f(y)}px">${c(x - 9 * k, y, 6.5 * k, PAPER)}${c(x + 9 * k, y, 6.5 * k, PAPER)}<g class="look">${c(x - 9 * k, y, 2.9 * k, INK)}${c(x + 9 * k, y, 2.9 * k, INK)}</g></g>`;
// the signs, small, to print on a band
export const STAMP = { F: (x, y, k = 1) => `M${f(x)} ${f(y - 3.4 * k)}l${3.4 * k} ${6.2 * k}h${-6.8 * k}z`, C: (x, y, k = 1) => D.dia(x, y, 3.8 * k), B: (x, y, k = 1) => D.disc(x, y, 3 * k), T: (x, y, k = 1) => `M${f(x - 5 * k)} ${f(y + 1.5 * k)}c${1.6 * k}${-5 * k} ${3.3 * k}${-5 * k} ${5 * k}${-1.5 * k}s${3.4 * k} ${3.5 * k} ${5 * k}${-1.5 * k}` };
export const stamp = (s, x, y, ink = INK, k = 1) => (s === 'F' || s === 'C' ? p(STAMP[s](x, y, k), ink) : l(STAMP[s](x, y, k), 1.9 * k, ink, 'stroke-linecap="round"'));
// a soft outline round a middle: `lump(angle)` moves it in and out
export const blob = (cx, cy, rx, ry, k = 2.6, lump = () => 1, n = 72) => { const Q = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, C = cos(a), Z = sin(a), q = (abs(C) ** k + abs(Z) ** k) ** (-1 / k) * lump(a); return [cx + C * q * rx, cy + Z * q * ry]; }); return `${P(...Q)}Z`; };
// a card's own picture, placed inside a drawing. inner: its paths, without the frame
export const pic = (art, x, y, w, wash = GREY, ink = INK) => `<g class="art" transform="translate(${f(x - w / 2)} ${f(y - w / 2)}) scale(${f((w / 48) * 1000) / 1000})" style="--wash:${wash};stroke:${ink}">${art.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
export const soot = '#3a3843';
