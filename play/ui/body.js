// The body on the table: where the parts sit, what they sit in, and the threads between them.
// The parts are buttons on top. This draws the cell itself and every link, in one picture behind them.
import { suit } from './art.js?v=0963581'; import { el, calm } from './util.js?v=0963581';

const DEEP = { F: '#a9480c', T: '#a01c5c', C: '#4338a8', B: '#0d6656' }, WASH = { F: '#f0b981', T: '#ecaccb', C: '#c1b9f0', B: '#a6d8c6' }, INK = '#2a1a10';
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
  const k = layer ? 4 : 2.7, g = layer ? 1 : 0.76 + 0.24 * size, high = (t) => (layer ? cy - t / 2 - 11 : min((cy - t / 2 - 15) * (0.86 + 0.14 * size), (cx - t / 2 - 13) * g * 1.12)); let q; for (;;) { q = along(n, (cx - t / 2 - (layer ? 3 : 13)) * g, high(t), k, n % 2 === 0); if (q.len / n > t + 9 || t < 40) break; t -= 2; }
  return { t, at: q.at.map(([x, y]) => [cx + x, cy + y]), rx: (cx - t / 2 - 13) * g + t / 2 + 10, ry: high(t) + t / 2 + 11, lift: layer ? 0 : n % 2 ? h * 0.075 : 6, pic: layer ? [t + 10, t * 0.72, w - 2 * t - 20, h - t * 1.5] : null }; }

// ── the cell: a skin that never quite holds still, and a face ──
const blob = (cx, cy, rx, ry, ph, amp) => { const n = 14, P = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, [x, y] = soft(a, rx, ry, 2.7), z = 1 + amp * sin(i * 2.4 + ph) * (i % 2 ? 1 : -0.6); return [cx + x * z, cy + y * z]; });
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let d = `M${m(P[n - 1], P[0]).map(r1)}`; for (let i = 0; i < n; i++) d += `Q${P[i].map(r1)} ${m(P[i], P[(i + 1) % n]).map(r1)}`; return d + 'Z'; };
function skin(w, h, S, stage) {
  const cx = w / 2, cy = h / 2, move = (q, dur, f) => (calm() ? '' : `<animate attributeName="d" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.33;.66;1" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1" values="${[0, 2.1, 4.2, 0].map((p) => f(p + q)).join(';')}"/>`);
  const body = (p) => blob(cx, cy, S.rx, S.ry, p, 0.02), inner = (p) => blob(cx, cy, S.rx - 5, S.ry - 5, p, 0.02);
  let hair = ''; if (stage > 2) { const n = stage > 3 ? 44 : 26; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, [x, y] = soft(a, S.rx, S.ry, 2.7), l = Math.hypot(x, y), u = x / l, v = y / l, b = sin(i * 1.7) * 2.5; hair += `M${r1(cx + x)} ${r1(cy + y)}q${r1(u * 4 - v * b)} ${r1(v * 4 + u * b)} ${r1(u * 7 - v * b * 0.4)} ${r1(v * 7 + u * b * 0.4)}`; } }
  return `<defs><radialGradient id="cy" cx="42%" cy="34%" r="75%"><stop offset="0" stop-color="#fbfff2"/><stop offset=".55" stop-color="#d9f2e2"/><stop offset="1" stop-color="#9fd3c3"/></radialGradient><radialGradient id="halo"><stop offset=".6" stop-color="#eafff0" stop-opacity=".34"/><stop offset="1" stop-color="#eafff0" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="${cx}" cy="${cy}" rx="${S.rx * 1.17}" ry="${S.ry * 1.24}" fill="url(#halo)"/>${hair ? `<path d="${hair}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` : ''}
    <path class="mem" d="${body(0)}" fill="url(#cy)" stroke="${INK}" stroke-width="3.2">${move(0, 9, body)}</path><path d="${inner(0)}" fill="none" stroke="#5f9c8c" stroke-width="1.3" opacity=".75">${move(0, 9, inner)}</path>
    ${[[-0.5, -0.2, 3], [0.36, -0.42, 2.2], [0.2, 0.52, 3.4], [-0.28, 0.46, 2]].map(([x, y, r]) => `<circle cx="${r1(cx + x * S.rx)}" cy="${r1(cy + y * S.ry)}" r="${r}" fill="none" stroke="#5f9c8c" stroke-width="1.1" opacity=".7"/>`).join('')}`; }
const face = (cx, cy, k) => `<g class="face" transform="translate(${r1(cx)} ${r1(cy)}) scale(${k})"><g class="eyes"><ellipse cx="-13" cy="0" rx="4.6" ry="5.6" fill="${INK}"/><ellipse cx="13" cy="0" rx="4.6" ry="5.6" fill="${INK}"/><circle cx="-11.500" cy="-2" r="1.700" fill="#fff"/><circle cx="14.500" cy="-2" r="1.700" fill="#fff"/></g><path d="M-6 9.500q6 6 12 0" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linecap="round"/><ellipse cx="-21" cy="8" rx="4.500" ry="2.600" fill="#eda5a0" opacity=".7"/><ellipse cx="21" cy="8" rx="4.500" ry="2.600" fill="#eda5a0" opacity=".7"/></g>`;

// ── links ──
const bend = (a, b, c, k) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [c[0] - m[0], c[1] - m[1]], l = Math.hypot(...d) || 1; return [m[0] + (d[0] / l) * k, m[1] + (d[1] / l) * k]; };
const mid = (a, q, b) => [(a[0] + 2 * q[0] + b[0]) / 4, (a[1] + 2 * q[1] + b[1]) / 4];
function thread(layer, a, b, c, s, ghost, w) {
  const far = layer && abs(a[0] - b[0]) > w * 0.45, stack = layer && abs(a[0] - b[0]) < 30, q = bend(a, b, c, far ? -26 : stack ? 74 : 9), d = `M${a.map(r1)}Q${q.map(r1)} ${b.map(r1)}`, m = mid(a, q, b);
  if (ghost) return `<path d="${d}" fill="none" stroke="#fffbe8" stroke-width="8" stroke-linecap="round" opacity=".55"/><path class="maybe" d="${d}" fill="none" stroke="${DEEP[s]}" stroke-width="4.500" stroke-dasharray="7 6"/>`;
  const line = layer === 2 ? `<path d="${d}" fill="none" stroke="#e9d3a2" stroke-width="8.500"/><path d="${d}" fill="none" stroke="${DEEP[s]}" stroke-width="2" stroke-dasharray="6 5"/>` : `<path d="${d}" fill="none" stroke="${WASH[s]}" stroke-width="7"/><path class="flow" d="${d}" fill="none" stroke="${DEEP[s]}" stroke-width="2.400" stroke-dasharray="3 7" stroke-linecap="round"/>`;
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${layer === 2 ? 12 : 10.5}" stroke-linecap="round"/>${line}<circle cx="${r1(m[0])}" cy="${r1(m[1])}" r="9.500" fill="#fff8e4" stroke="${INK}" stroke-width="1.800"/><g transform="translate(${r1(m[0] - 6.5)} ${r1(m[1] - 6.5)})" style="color:${DEEP[s]}">${suit(s).replace('<svg class="suit s' + s + '"', `<svg class="suit s${s}" x="0" y="0" width="13" height="13" style="width:13px;height:13px"`)}</g>`; }

// Draws everything behind the parts. links: [{ i, j, s, ghost }], calls: where on the picture each part is.
export function body(host) {
  const svg = el('<svg class="under" aria-hidden="true"><g class="skin"></g><g class="call"></g><g class="threads"></g><g class="top"></g></svg>'); host.prepend(svg); const $ = (q) => svg.querySelector(q); let drawn = '';
  return {
    show({ layer, stage, S, w, h, links, calls }) {
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`); const c = [w / 2, h / 2], key = [layer, stage, w, h, S.t, S.at.length].join();
      if (key !== drawn) { drawn = key; $('.skin').innerHTML = layer ? '' : skin(w, h, S, stage); $('.top').innerHTML = layer ? '' : face(c[0], c[1] - 9 - (S.lift || 0), min(1.35, S.ry / 74)); }
      $('.threads').innerHTML = links.map((x) => thread(layer, S.at[x.i], S.at[x.j], c, x.s, x.ghost, w)).join('');
      this.calls(S, calls || []); },
    // somebody touched it
    poke() { if (calm()) return; for (const q of ['.skin', '.top']) $(q).animate([{ transform: 'none' }, { transform: 'scale(1.04,.95)' }, { transform: 'scale(.975,1.035)' }, { transform: 'scale(1.01,.99)' }, { transform: 'none' }], { duration: 620, easing: 'ease-out' }); },
    // thin lines from a part to where it sits on the creature, as in an old plate
    calls(S, calls) { $('.call').innerHTML = calls.map((p, i) => { const a = S.at[i]; if (!p || !a) return ''; const d = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, u = (p[0] - a[0]) / d, v = (p[1] - a[1]) / d, k = S.t / 2 + 2; return d < k + 8 ? '' : `<path d="M${r1(a[0] + u * k)} ${r1(a[1] + v * k)}L${r1(p[0])} ${r1(p[1])}" stroke="#f6eed8" stroke-width="1.300" opacity=".75"/><circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="2.400" fill="#f6eed8" stroke="${INK}" stroke-width="1"/>`; }).join(''); } };
}
