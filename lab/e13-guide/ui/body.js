// The body on the table: where the parts sit, what they sit in, and the vessels between them. The parts are buttons on top; this draws what is behind them.
// Three layers, three kinds of plate. The cell is a black silhouette and you look into it. The creature stands on paper with a pointer from every part. The society is a map with roads.
import { el, calm } from './util.js?v=b6c934c';

const FILL = { F: '#f98f36', T: '#f4799b', C: '#9b90f4', B: '#4cbf97' }, INK = '#17161c', PAPER = '#fcfcfa';
const TAU = Math.PI * 2, { sin, cos, abs, max, min, round } = Math, r1 = (x) => round(x * 10) / 10;

// A soft rectangle: the ring the parts lie on. Points are spread evenly along it.
const soft = (a, rx, ry, k) => { const c = cos(a), s = sin(a), f = (abs(c) ** k + abs(s) ** k) ** (-1 / k); return [c * f * rx, s * f * ry]; };
function along(n, rx, ry, k, half) {
  const N = 240, P = Array.from({ length: N + 1 }, (_, i) => soft((i / N) * TAU + Math.PI / 2, rx, ry, k)), L = [0]; for (let i = 1; i <= N; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { len: L[N], at: Array.from({ length: n }, (_, i) => { const d = (((i + (half ? 0.5 : 0)) / n) % 1) * L[N]; let j = L.findIndex((x) => x >= d); if (j < 1) j = 1; const t = (d - L[j - 1]) / (L[j] - L[j - 1] || 1); return [P[j - 1][0] + (P[j][0] - P[j - 1][0]) * t, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * t]; }) }; }

// Where n parts sit in a box of w by h. `size` is how grown the cell is, from 0 to 1.
export function seats(layer, n, w, h, size = 1) {
  const cx = w / 2, cy = h / 2; let t = min(h > 300 ? 76 : 64, h / 3.1);
  if (layer && n <= 6) {                                       // beside the creature or the town: up the left side, down the right
    const left = Math.ceil(n / 2), right = n - left, t2 = min(68, h / max(left, 1) - 22), col = (k, x, up) => Array.from({ length: k }, (_, i) => { const y = ((i + 0.5) / k) * (h - 8) + 4, b = k > 2 ? abs(i - (k - 1) / 2) / ((k - 1) / 2) : 0; return [x + (x < cx ? 1 : -1) * 13 * b, up ? h - y : y]; });
    return { t: t2, at: [...col(left, t2 / 2 + 5, true), ...col(right, w - t2 / 2 - 5, false)], pic: [t2 + 22, 0, w - 2 * t2 - 44, h] }; }
  const k = layer ? 4 : 2.7, g = layer ? 1 : 0.76 + 0.24 * size, high = (t) => (layer ? cy - t / 2 - 11 : min((cy - t / 2 - 21) * (0.86 + 0.14 * size), (cx - t / 2 - 21) * g * 1.12)); let q; for (;;) { q = along(n, (cx - t / 2 - (layer ? 3 : 21)) * g, high(t), k, n % 2 === 0); if (q.len / n > t + 9 || t < 40) break; t -= 2; }
  return { t, at: q.at.map(([x, y]) => [cx + x, cy + y]), rx: (cx - t / 2 - 21) * g + t / 2 + 14, ry: high(t) + t / 2 + 15, lift: layer ? 0 : n % 2 ? h * 0.075 : 6, pic: layer ? [t + 10, t * 0.72, w - 2 * t - 20, h - t * 1.5] : null }; }

// How wide each part is drawn: the higher its number, the larger, but never so small that you can't read it. By its own number only, so that no part changes because of another.
export const widths = (t, vals) => vals.map((v) => (v ? round(t * (0.76 + 0.24 * Math.sqrt(v / (v + 6)))) : round(t * 0.86)));

const outline = (cx, cy, rx, ry, ph, amp) => { const n = 11, P = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + 0.2, [x, y] = soft(a, rx, ry, 2.8), z = 1 + amp * (sin(i * 2.4 + ph) + 0.7 * sin(i * 1.1 + 2)) ; return [cx + x * z, cy + y * z]; });
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let d = `M${m(P[n - 1], P[0]).map(r1)}`; for (let i = 0; i < n; i++) d += `Q${P[i].map(r1)} ${m(P[i], P[(i + 1) % n]).map(r1)}`; return d + 'Z'; };
// a silhouette, printed once in black, with one thin line around it
function silhouette(w, h, S, stage) {
  const cx = w / 2, cy = h / 2, rx = min(S.rx * 1.1, w / 2 - 3), ry = min(S.ry * 1.13, h / 2 - 3), f = (k) => (p) => outline(cx, cy, rx - k, ry - k, p, 0.016), move = (g) => (calm() ? '' : `<animate attributeName="d" dur="11s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.33;.66;1" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1" values="${[0, 2.1, 4.2, 0].map(g).join(';')}"/>`), a = f(0), b = f(5);
  return `<path d="${a(0)}" fill="none" stroke="${INK}" stroke-width="1.6">${move(a)}</path><path d="${b(0)}" fill="${INK}">${move(b)}</path>`; }
// It has eyes, and they are on you.
const eyes = (cx, cy, k) => `<g class="eyes" transform="translate(${r1(cx)} ${r1(cy)}) scale(${k})"><g class="look"><circle cx="-9" cy="0" r="6.500" fill="${PAPER}"/><circle cx="9" cy="0" r="6.500" fill="${PAPER}"/><g class="pupil"><circle cx="-9" cy="0" r="2.900" fill="${INK}"/><circle cx="9" cy="0" r="2.900" fill="${INK}"/></g></g></g>`;

// ── vessels: a band of the sign's own ink, printed with the sign ──
const STAMP = { F: (x, y) => `M${r1(x)} ${r1(y - 3.4)}l3.4 6.200h-6.800z`, C: (x, y) => `M${r1(x)} ${r1(y - 3.800)}l3.800 3.800-3.800 3.800-3.800-3.800z`, B: (x, y) => `M${r1(x - 3)} ${r1(y)}a3 3 0 1 0 6 0 3 3 0 1 0-6 0z`, T: (x, y) => `M${r1(x - 5)} ${r1(y + 1.500)}c1.600-5 3.300-5 5-1.500s3.400 3.500 5-1.500` };
const bend = (a, b, c, k) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [c[0] - m[0], c[1] - m[1]], l = Math.hypot(...d) || 1; return [m[0] + (d[0] / l) * k, m[1] + (d[1] / l) * k]; };
function vessel(layer, a, b, c, s, ghost, w, ra, rb) {
  const far = layer && abs(a[0] - b[0]) > w * 0.45, stack = layer && abs(a[0] - b[0]) < 30, q = bend(a, b, c, far ? -20 : stack ? 40 : 5), d = `M${a.map(r1)}Q${q.map(r1)} ${b.map(r1)}`;
  if (ghost) return `<path class="maybe" d="${d}" fill="none" stroke="${FILL[s]}" stroke-width="5" stroke-dasharray="4 5"/>`;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), free = L - ra - rb, n = max(1, round(free / 15)), at = (t) => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * q[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * q[1] + t * t * b[1]];
  const dots = free < 4 ? '' : Array.from({ length: n }, (_, i) => STAMP[s](...at((ra + (free * (i + 0.5)) / n) / L))).join(''), road = layer === 2;
  return `<path d="${d}" fill="none" stroke="${road ? INK : FILL[s]}" stroke-width="${road ? 19 : 15}"/>${road ? `<path d="${d}" fill="none" stroke="${FILL[s]}" stroke-width="13"/>` : ''}<path d="${dots}" fill="${s === 'F' || s === 'C' ? INK : 'none'}" stroke="${INK}" stroke-width="${s === 'F' || s === 'C' ? 0 : 1.900}" stroke-linecap="round"/>`; }

// Draws everything behind the parts. links: [{ i, j, s, ghost }], calls: where on the picture each part is, wide: how wide each part is.
export function body(host) {
  const svg = el('<svg class="under" aria-hidden="true"><g class="skin"></g><g class="call"></g><g class="threads"></g><g class="top"></g></svg>'); host.prepend(svg); const $ = (q) => svg.querySelector(q); let drawn = '';
  return {
    show({ layer, stage, S, w, h, links, calls, wide }) {
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`); const c = [w / 2, h / 2], key = [layer, stage, w, h, S.t, S.at.length].join();
      if (key !== drawn) { drawn = key; $('.skin').innerHTML = !layer ? silhouette(w, h, S, stage) : !S.pic ? '' : layer === 1 ? `<path d="M${r1(S.pic[0] - 6)} ${r1(h * 0.93)}H${r1(S.pic[0] + S.pic[2] + 6)}" stroke="${INK}" stroke-width="2"/>` : ''; $('.top').innerHTML = layer ? '' : eyes(c[0], c[1] - 13 - (S.lift || 0), min(1.3, S.ry / 80)); }
      $('.threads').innerHTML = links.map((x) => `<g class="link" data-k="${x.i}-${x.j}" data-a="${S.at[x.i].map(r1).join('px ')}px" data-b="${S.at[x.j].map(r1).join('px ')}px">${vessel(layer, S.at[x.i], S.at[x.j], c, x.s, x.ghost, w, wide[x.i] / 2, wide[x.j] / 2)}</g>`).join('');
      this.calls(S, calls || []); },
    // the same body without its parts, to print somewhere else
    html: () => ($('.skin').innerHTML + $('.threads').innerHTML).replace(/<animate[^>]*\/>/g, ''),
    // where it looks: at a point in the box, or at you
    gaze(x, y, w, h) { const p = $('.pupil'); if (!p) return; const u = x === undefined ? 0 : x - w / 2, v = x === undefined ? 0 : y - h / 2, l = Math.hypot(u, v) || 1; p.style.transform = `translate(${r1((u / l) * 3)}px,${r1((v / l) * 3)}px)`; },
    // somebody touched it
    poke() { if (calm()) return; for (const q of ['.skin', '.top']) $(q).animate([{ transform: 'none' }, { transform: 'scale(1.04,.95)' }, { transform: 'scale(.975,1.035)' }, { transform: 'scale(1.01,.99)' }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }); },
    // the guide's own arrows: from a part to where it sits on the creature
    calls(S, calls) { $('.call').innerHTML = calls.map((p, i) => { const a = S.at[i]; if (!p || !a) return ''; const d = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, u = (p[0] - a[0]) / d, v = (p[1] - a[1]) / d, k = S.t / 2 + 1; return d < k + 10 ? '' : `<path d="M${r1(a[0] + u * k)} ${r1(a[1] + v * k)}L${r1(p[0] - u * 5)} ${r1(p[1] - v * 5)}" stroke="${INK}" stroke-width="1.600"/><path d="M${r1(p[0])} ${r1(p[1])}l${r1(-u * 9 - v * 3.500)} ${r1(-v * 9 + u * 3.500)}l${r1(v * 7)} ${r1(-u * 7)}z" fill="${INK}"/>`; }).join(''); } };
}

// The cell by itself, for the pages: a black silhouette with its parts in the inks of their signs, and two eyes.
export function cellOf(suits, w, h) { const cx = w / 2, cy = h / 2, rx = w / 2 - 3, ry = h / 2 - 3, n = suits.length, r = min(ry * 0.29, 17), P = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + ((i + 0.5) / n) * TAU, [x, y] = soft(a, rx - r * 1.9, ry - r * 1.9, 2.6); return [cx + x, cy + y]; }), k = ry / 62;
  return `<svg class="cellof" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${outline(cx, cy, rx, ry, 0, 0.016)}" fill="none" stroke="${INK}" stroke-width="1.500"/><path d="${outline(cx, cy, rx - 4, ry - 4, 0, 0.016)}" fill="${INK}"/>${n > 1 && r > 8 ? `<path d="M${P.map((p) => p.map(r1)).join('L')}Z" fill="none" stroke="#5b5b63" stroke-width="4"/>` : ''}${suits.map((s, i) => `<circle cx="${r1(P[i][0])}" cy="${r1(P[i][1])}" r="${r1(r)}" fill="${FILL[s[0]]}"/>${s[1] ? `<path d="M${r1(P[i][0] + r * 0.707)} ${r1(P[i][1] - r * 0.707)}A${r1(r)} ${r1(r)} 0 0 1 ${r1(P[i][0] - r * 0.707)} ${r1(P[i][1] + r * 0.707)}Z" fill="${FILL[s[1]]}"/>` : ''}`).join('')}${eyes(cx, cy, k)}</svg>`; }
