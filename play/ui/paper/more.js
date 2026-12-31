// Round four, second helping. The owner asked for more options for five choices: what joins the parts of a cell, where the creature
// stands, where the society stands, what changes with the ages, and the smoke. The first options of each are in cell.js, creature.js and society.js.
import { PARTS, lay, string, sheet, torn, ring, smooth, trace, mix, rng, INK, PAPER, DPR, lerp, clamp, rad, toothed, canvas } from './paper.js?v=0f38818';
import { print, layer, ruled, stipple, scene, CREAM } from './prints.js?v=0f38818';

const TAU = Math.PI * 2;
// Turn the page so that a lies at zero and b lies straight to the right of it.
const along = (g, a, b, f) => { g.save(); g.translate(...a); g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); f(Math.hypot(b[0] - a[0], b[1] - a[1])); g.restore(); };
const drop = (g, y = 2.2) => { g.shadowColor = 'rgba(16,14,30,.5)'; g.shadowBlur = 2.6 * DPR; g.shadowOffsetY = y * DPR; };
const flat = (g) => { g.shadowColor = 'transparent'; };
const foot = (g, q, x, y, a = 0, o) => q && lay(g, q, x, y - (q.h - q.pad - q.y), a, 1, o);

// ───────────── the cell: what joins two parts ─────────────

// A line that gets thinner, as a closed shape.
const taper = (P, w0, w1) => {
  const n = P.length, up = [], low = [];
  P.forEach(([x, y], i) => { const [ax, ay] = P[Math.max(0, i - 1)], [bx, by] = P[Math.min(n - 1, i + 1)], d = Math.hypot(bx - ax, by - ay) || 1, w = lerp(w0, w1, i / (n - 1)) / 2; up.push([x - ((by - ay) / d) * w, y + ((bx - ax) / d) * w]); low.push([x + ((by - ay) / d) * w, y - ((bx - ax) / d) * w]); });
  return [...up, ...low.reverse()];
};
const bend = ([x0, y0], [cx, cy], [x1, y1], n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1]; });

/** All of these go from the edge of one part to the edge of the next, and are drawn before the parts, so their ends lie under the paper. */
const under = 7;
const shades = (col) => ({ c: col, hi: mix(col, '#ffffff', 0.34), lo: mix(col, INK, 0.3) });

/** A blood vessel: one trunk in the gap, split in three towards each part. */
export function vessel(g, a, b, col, t, seed) {
  along(g, a, b, (l) => {
    const m = l / 2, W = 9.5, L = [[bend([m - l * 0.2, 0], [m, 1.6 * (seed % 2 ? 1 : -1)], [m + l * 0.2, 0]), W, W]];
    for (const s of [-1, 1]) for (const q of [-1, 0, 1]) L.push([bend([m + s * l * 0.12, 0], [m + s * l * 0.3, q * 3], [m + s * (m + under + 3), q * 15.5]), W * 0.74, q ? 4 : 5.4]);
    const all = (d, c) => { g.fillStyle = c; for (const [P, w0, w1] of L) { trace(g, taper(P, w0 + d, w1 + d)); g.fill(); } };
    g.save(); drop(g, 1.8); all(6, '#fffaf0'); g.restore(); all(2.6, INK); all(0, mix(col, '#ffffff', 0.08));
    // a swelling that travels along it, as when something is pumped
    const x = (((t * 0.45 + seed * 0.3) % 1) + 1) % 1 * l; g.fillStyle = shades(col).hi; g.beginPath(); g.ellipse(x, 0, 4.4, 3, 0, 0, TAU); g.fill();
    g.strokeStyle = INK; g.lineWidth = 0.75; for (let i = 2; i < l - 2; i += 2.8) { g.beginPath(); g.moveTo(i, W * 0.46); g.quadraticCurveTo(i + 1.5, W * 0.24, i + 1, W * 0.02); g.stroke(); }
  });
}

/** Two strands that wind round each other, with rungs between them. It turns slowly. */
export function helix(g, a, b, col, t, seed) {
  along(g, a, b, (l) => {
    const H = 9.6, x0 = -under, x1 = l + under, turn = clamp(l / Math.max(1, Math.round(l / 38)), 33, 48), th = (x) => (x / turn) * TAU + t * 0.7 + seed, Y = (x, k) => H * Math.sin(th(x) + (k ? Math.PI : 0)), Z = (x, k) => Math.cos(th(x) + (k ? Math.PI : 0)), { hi, lo } = shades(col), C = [col, hi];
    const run = (k, front, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); let on = 0; for (let x = x0; x <= x1; x += 1) { if (front === null || (Z(x, k) >= -0.04) === front) { on ? g.lineTo(x, Y(x, k)) : g.moveTo(x, Y(x, k)); on = 1; } else on = 0; } g.stroke(); };
    g.lineCap = 'butt'; g.lineJoin = 'round';
    // the paper it is cut from
    g.save(); drop(g, 2); g.fillStyle = '#fffaf0'; g.beginPath(); for (let x = x0; x <= x1; x += 1.5) g.lineTo(x, -Math.abs(Y(x, 0)) - 4.4); for (let x = x1; x >= x0; x -= 1.5) g.lineTo(x, Math.abs(Y(x, 0)) + 4.4); g.closePath(); g.fill(); g.restore();
    for (const k of [0, 1]) { run(k, false, 5.6, INK); run(k, false, 3.2, lo); }
    for (let x = x0 + 2; x < x1; x += 5) { const y = Y(x, 0); if (Math.abs(y) < 3.4) continue; g.lineWidth = 1.9; g.strokeStyle = INK; g.beginPath(); g.moveTo(x, y); g.lineTo(x, -y); g.stroke(); g.lineWidth = 0.9; g.strokeStyle = hi; g.beginPath(); g.moveTo(x, y); g.lineTo(x, 0); g.stroke(); }
    for (const k of [0, 1]) { run(k, true, 6.4, INK); run(k, true, 4, C[k]); }
    // hatching on the strand that lies in front
    g.strokeStyle = INK; g.lineWidth = 0.75; for (const k of [0, 1]) for (let x = x0; x < x1; x += 2.7) { if (Z(x, k) < 0.25) continue; const y = Y(x, k); g.beginPath(); g.moveTo(x - 0.8, y + 2); g.lineTo(x + 0.6, y - 0.2); g.stroke(); }
  });
}

/** A tube of the cell's own skin: two rows of fat on each side, wide where it meets the parts, with small things passing through. */
export function neck(g, a, b, col, t, seed) {
  along(g, a, b, (l) => {
    const x0 = -under - 3, x1 = l + under + 3, E = (x) => { const q = Math.abs((x - l / 2) / (l / 2 + under + 3)); return 11.5 + 8.5 * q ** 2.6; }, side = (d, s) => { const L = []; for (let x = x0; x <= x1; x += 2) L.push([x, s * (E(x) - d)]); return L; }, shape = (d) => trace(g, [...side(d, -1), ...side(d, 1).reverse()]);
    g.save(); drop(g, 2.4); shape(-1.8); g.fillStyle = '#fffaf0'; g.fill(); g.restore(); shape(0); g.fillStyle = '#f6ecd3'; g.fill(); shape(7.6); g.fillStyle = mix(col, '#ffffff', 0.16); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.9; g.stroke();
    g.save(); shape(7.8); g.clip(); for (let i = 0; i < 4; i++) { const x = ((((i / 4 + t * 0.16 + seed * 0.13) % 1) + 1) % 1) * (l + 24) - 12, y = 1.8 * Math.sin(i * 2.3 + t * 1.3), q = 1.9 + (i % 3) * 0.55; g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 0.9; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); g.stroke(); } g.restore();
    g.lineCap = 'round'; for (const s of [-1, 1]) for (let x = x0; x <= x1; x += 3.5) { const e = s * E(x); g.strokeStyle = INK; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, e - s * 2); g.lineTo(x + 0.3, e - s * 6); g.stroke(); for (const d of [0.6, 7.2]) { g.fillStyle = s > 0 && d < 1 ? '#4d463c' : '#fffaf0'; g.lineWidth = 0.85; g.beginPath(); g.arc(x, e - s * d, 1.6, 0, TAU); g.fill(); g.stroke(); } }
  });
}

/** A rail of small balls with a walking protein on it that carries a bag. Kinesin does this inside every cell of yours. */
export function porter(g, a, b, col, t, seed) {
  along(g, a, b, (l) => {
    const x0 = -under, x1 = l + under, { hi } = shades(col), R = 2.35;
    g.save(); drop(g, 2); g.fillStyle = '#fffaf0'; g.fillRect(x0, -1.6, x1 - x0, 12.6); g.restore(); g.fillStyle = INK; g.fillRect(x0, -0.6, x1 - x0, 10.6);
    for (let j = 0; j < 3; j++) for (let x = x0 + (j % 2) * R; x < x1; x += R * 2) { g.fillStyle = (Math.round((x - x0) / (R * 2)) + j) % 3 ? hi : '#fff3d6'; g.beginPath(); g.arc(x, 1.4 + j * 3.4, R - 0.35, 0, TAU); g.fill(); }
    // two feet that take turns, a stalk, and the bag
    const n = 7, S = (l + 34) / n, p = ((((t * 0.11 + seed * 0.37 + 0.28) % 1) + 1) % 1) * n, i = Math.floor(p), f = p - i, e = f < 0.6 ? (f / 0.6) ** 2 * (3 - 2 * (f / 0.6)) : 1, X = (k) => -17 + k * S, back = X(i - 1) + e * 2 * S, still = X(i), up = Math.sin(Math.min(1, f / 0.6) * Math.PI) * 4, hip = (back + still) / 2, sw = Math.sin(t * 2.1 + seed) * 1.1;
    const leg = (x, y, c) => { for (const [w, q] of [[3.6, INK], [1.7, c]]) { g.strokeStyle = q; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(hip, -10); g.quadraticCurveTo((hip + x) / 2 + 1.6, -5 - y, x, -2.6 - y); g.stroke(); } g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x + 0.8, -2.4 - y, 3.9, 2.5, 0, 0, TAU); g.fill(); g.stroke(); };
    const top = [hip + sw - 1.4, -25]; g.save(); drop(g, 1.8); g.strokeStyle = '#fffaf0'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(hip, -10); g.lineTo(...top); g.stroke(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(...top, 11.4, 0, TAU); g.fill(); g.restore();
    leg(back, up, '#fff3d6'); leg(still, 0, '#fff3d6'); for (const [w, q] of [[3.8, INK], [1.8, '#fff3d6']]) { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(hip, -9); g.quadraticCurveTo(hip - 2, -13, ...top); g.stroke(); }
    g.fillStyle = INK; g.beginPath(); g.arc(...top, 9.7, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(...top, 8.3, 0, TAU); g.fill(); g.strokeStyle = '#fffaf0'; g.lineWidth = 1.1; g.beginPath(); g.arc(...top, 6.3, 3.4, 5.2); g.stroke(); g.strokeStyle = INK; g.lineWidth = 0.8; for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(...top, 7.4 - j * 1.35, 0.25 + j * 0.1, 1.75 - j * 0.12); g.stroke(); }
  });
}

/** A nerve ending that nearly reaches the next part. What it says crosses the gap as small dots. */
export function nerve(g, a, b, col, t, seed) {
  along(g, a, b, (l) => {
    const { hi } = shades(col), gap = clamp(l * 0.24, 8, 12), e = l - gap, B = Math.min(11, e * 0.5), arm = (d) => { const L = []; const top = [[-under - 2, -7.5], [e * 0.18, -3.8], [Math.max(e - B - 5, e * 0.3), -3.4], [e - B * 0.75, -9.5], [e - 1.5, -12.5], [e, -10]]; top.forEach(([x, y]) => L.push([x, y - d])); [...top].reverse().forEach(([x, y]) => L.push([x + (x === e ? d : 0), -y + d])); return smooth(L); };
    // the dish that listens
    const dish = (d) => { g.beginPath(); g.moveTo(l + under + 4, -15 - d); g.quadraticCurveTo(l - 3 - d, -14 - d, l - 2.5 - d, 0); g.quadraticCurveTo(l - 3 - d, 14 + d, l + under + 4, 15 + d); g.closePath(); };
    g.save(); drop(g, 2); g.fillStyle = '#fffaf0'; g.strokeStyle = '#fffaf0'; trace(g, arm(2.6)); g.fill(); dish(2.6); g.fill(); g.restore();
    for (const [d, c] of [[1.2, INK], [0, col]]) { g.fillStyle = c; trace(g, arm(d)); g.fill(); dish(d); g.fill(); }
    g.fillStyle = hi; g.strokeStyle = INK; g.lineWidth = 0.9; for (const [x, y, q] of [[e - 4.2, -5.2, 2.2], [e - 4, 4.8, 2.4], [e - B * 0.8, 0, 2.5]]) { g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); g.stroke(); }
    g.lineWidth = 0.75; for (let x = 0; x < e - B; x += 2.6) { g.beginPath(); g.moveTo(x, 3.4); g.quadraticCurveTo(x + 1.4, 1.6, x + 0.8, 0.2); g.stroke(); } for (let y = -9; y < 10; y += 3) { g.beginPath(); g.moveTo(l + 1.5, y); g.lineTo(l + 7, y * 1.06); g.stroke(); }
    const r = rng(seed * 7 + 3); for (let i = 0; i < 7; i++) { const q = (((r() + t * (0.5 + r() * 0.4)) % 1) + 1) % 1, y = -9 + i * 3 + Math.sin(t * 2 + i) * 0.8; g.fillStyle = i % 2 ? INK : mix(col, INK, 0.25); g.beginPath(); g.arc(lerp(e + 1.6, l - 4, q), y, 1.35, 0, TAU); g.fill(); }
  });
}

/** Small bags that leave one part and sink into the next. */
export function bubbles(g, a, b, col, t, seed) {
  along(g, a, b, (l) => {
    const n = Math.max(3, Math.round((l + 16) / 14.5)), Q = Array.from({ length: n + 1 }, (_, i) => { const z = (((t * 0.12) % 1) + 1) % 1, u = (i + z) / (n + 1), k = (i + Math.floor(t * 0.12)) * 5 + seed; return [lerp(-13, l + 13, u), Math.sin(u * 7 + seed * 2) * 2.6, 6.6 + 2 * Math.sin(u * 9.3 + seed)]; }), { hi } = shades(col), each = (f) => Q.forEach(([x, y, q]) => { g.beginPath(); g.arc(x, y, f(q), 0, TAU); g.fill(); });
    g.save(); drop(g, 2); g.fillStyle = '#fffaf0'; each((q) => q + 2.6); g.restore();
    for (const [x, y, q] of Q) { g.fillStyle = INK; g.beginPath(); g.arc(x, y, q + 0.9, 0, TAU); g.fill(); g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(x, y, q - 0.3, 0, TAU); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(x, y, q - 1.8, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(x, y, q - 2.7, 0, TAU); g.fill(); g.fillStyle = hi; g.beginPath(); g.arc(x - q * 0.2, y - q * 0.24, q * 0.24, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.6; for (let j = 0; j < 10; j++) { const w = (j / 10) * TAU; g.beginPath(); g.moveTo(x + Math.cos(w) * (q - 0.3), y + Math.sin(w) * (q - 0.3)); g.lineTo(x + Math.cos(w) * (q - 1.8), y + Math.sin(w) * (q - 1.8)); g.stroke(); } }
  });
}

/** One skin around all the parts that belong together. Drawn before the parts, so they lie in it. */
export function pocket(g, J, r) {
  const R = r * 1.2 + 7, run = (w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); J.forEach((j) => { g.moveTo(...j.a); g.lineTo(...j.b); }); g.stroke(); };
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.save(); drop(g, 3); run(R * 2, INK); g.restore(); run(R * 2 - 3, '#fffaf0'); run(R * 2 - 9, INK);
  // every link keeps the colour of its suit, up to the middle of the part they share
  for (const j of J) { g.lineWidth = R * 2 - 11; g.strokeStyle = mix(j.c, '#ffffff', 0.34); g.beginPath(); g.moveTo(...j.a); g.lineTo(...j.b); g.stroke(); }
  g.restore();
  // hatching inside, on the side away from the light
  for (const j of J) along(g, j.a, j.b, (l) => { const flip = j.b[0] < j.a[0] ? -1 : 1, H = (R - 6) * flip; g.strokeStyle = 'rgba(23,22,28,.55)'; g.lineWidth = 0.85; for (let x = l * 0.08; x < l * 0.92; x += 3.1) { g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x + 2.4, H * 0.86, x + 2, H * (0.7 + 0.08 * Math.sin(x))); g.stroke(); } });
}

// ───────────── earth, cut open ─────────────

// What engravers used for each kind of ground.
const GRAIN = {
  dots: (g, x0, y0, x1, y1, r) => { for (let i = 0; i < ((x1 - x0) * (y1 - y0)) / 26; i++) { g.beginPath(); g.arc(lerp(x0, x1, r()), lerp(y0, y1, r()), 0.6 + r() * 0.7, 0, TAU); g.fill(); } },
  dash: (g, x0, y0, x1, y1, r) => { for (let y = y0 + 3; y < y1; y += 4.6) for (let x = x0 + r() * 20; x < x1; x += 14 + r() * 20) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5 + r() * 12, y + (r() - 0.5)); g.stroke(); } },
  slant: (g, x0, y0, x1, y1, r) => { for (let x = x0 - 60; x < x1; x += 4.4) { if (r() < 0.12) continue; g.beginPath(); g.moveTo(x, y1); g.lineTo(x + (y1 - y0) * 0.7, y0); g.stroke(); } },
  brick: (g, x0, y0, x1, y1, r) => { let n = 0; for (let y = y0; y < y1 + 9; y += 10, n++) { g.beginPath(); g.moveTo(x0, y); for (let x = x0; x < x1 + 20; x += 20) g.lineTo(x, y + (r() - 0.5) * 1.6); g.stroke(); for (let x = x0 + (n % 2) * 13; x < x1; x += 26) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 2, y + 10); g.stroke(); } } },
  stones: (g, x0, y0, x1, y1, r) => { for (let y = y0 + 5; y < y1; y += 9) for (let x = x0 + r() * 12; x < x1; x += 13 + r() * 9) { const a = 3 + r() * 3.4; g.beginPath(); g.ellipse(x, y + (r() - 0.5) * 4, a, a * 0.62, r(), 0, TAU); g.stroke(); } } };
/** Layers of torn paper, one over the other. L: [height of its top, colour, grain]. */
export function layers(g, w, h, L, { ink = INK, seed = 4, amp = 6, alpha = 0.6 } = {}) {
  L.forEach(([y, c, k], i) => {
    const r = rng(seed + i * 7), P = Array.from({ length: 7 }, (_, j) => [lerp(-14, w + 14, j / 6), y + (i ? (r() - 0.5) * amp * 2 : (r() - 0.5) * 2)]), low = L[i + 1]?.[0] ?? h;
    sheet(g, P, h, c, { seed: seed + i, W: w, lip: i ? 3.4 : 2.4, shade: 0.42, up: 1.6, tooth: 0.7 });
    g.save(); g.beginPath(); smooth(P).forEach(([a, b]) => g.lineTo(a, b + 6)); g.lineTo(w + 14, h); g.lineTo(-14, h); g.clip(); g.strokeStyle = g.fillStyle = ink; g.globalAlpha = alpha; g.lineWidth = 0.9; GRAIN[k](g, 0, y + 4, w, low + amp + 4, r); g.restore();
  });
}
/** Something that lies in the ground: the print alone, on paper of nearly the same colour. */
export function buried(g, n, x, y, s, a, col, ink = INK, fx = 1) { const p = PARTS[n]; if (!p) return; const q = print(n, { cols: [col], look: 'one', k: s / Math.max(p.w, p.h), ink, rim: mix(col, '#ffffff', 0.5) }); if (!q) return; const X = q.x, Y = q.y; q.x = q.w / 2; q.y = q.h / 2; layer(g, q, 'rim', x, y, a, 1, fx); layer(g, q, 'body', x, y, a, 1, fx); q.x = X; q.y = Y; }
const tufts = (g, x0, x1, y, n, seed, col, s = 1) => { const r = rng(seed); g.save(); g.strokeStyle = col; g.lineCap = 'round'; for (let k = 0; k < n; k++) { const x = lerp(x0, x1, (k + 0.2 + r() * 0.6) / n), Y = typeof y === 'function' ? y(x) : y; for (let i = 0; i < 5; i++) { g.lineWidth = 1.2; const a = -1.57 + (i - 2) * 0.24 + (r() - 0.5) * 0.2, l = (6 + r() * 7) * s; g.beginPath(); g.moveTo(x + (i - 2) * 1.6, Y); g.quadraticCurveTo(x + (i - 2) * 2 + Math.cos(a) * l * 0.4, Y - l * 0.6, x + (i - 2) * 2 + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke(); } } g.restore(); };

// ───────────── the creature: where it stands ─────────────

/** For room() in creature.js: how much of the height is above the floor, and what to keep free at the sides and at the top. */
export const FLOOR = { strata: { foot: 0.735, side: 16, top: 24 }, dome: { foot: 0.83, side: 54, top: 58 }, box: { foot: 0.8, side: 44, top: 40 }, ice: { foot: 0.87, side: 20, top: 34 }, night: { foot: 0.86, side: 20, top: 34 } };
export const STAND = {
  strata(g, w, h, y) {
    g.fillStyle = '#eee7d2'; g.fillRect(0, 0, w, h); toothed(g, w, h, 0.6); ruled(g, 0, 0, w, y, { col: '#5f7f86', gap: 5, wave: 0.8, seed: 3, dark: (a, b) => 0.3 * (1 - b / y) + 0.05 * Math.sin(a * 0.03) });
    const d = h - y, L = [[y + 1, '#b7bf7f', 'dash'], [y + d * 0.15, '#c79a63', 'dots'], [y + d * 0.42, '#d9c9a0', 'brick'], [y + d * 0.74, '#a58a6c', 'slant']]; layers(g, w, h, L); tufts(g, 0, w, y + 3, 11, 5, INK);
    const s = d * 0.46; buried(g, 'skull.fossil', w * 0.17, y + d * 0.35, s * 1.25, 12, '#f1e6cc'); buried(g, 'ammonite.fossil', w * 0.44, y + d * 0.58, s, -20, '#efe2c2'); buried(g, 'trilobite.fossil', w * 0.68, y + d * 0.42, s * 1.05, 64, '#f1e6cc'); buried(g, 'scorpion.fossil', w * 0.89, y + d * 0.63, s * 1.25, 140, '#efe2c2'); buried(g, 'crozier.fossil', w * 0.24, y + d * 0.82, s * 0.8, 8, '#dccdb0'); buried(g, 'spiny.fossil', w * 0.64, y + d * 0.86, s * 0.85, -72, '#dccdb0');
  },
  dome(g, w, h, y) {
    // a wall with striped paper, a table, and the turned foot of the glass
    g.fillStyle = '#cfd9cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#c1cec4'; for (let x = 6; x < w; x += 30) g.fillRect(x, 0, 14, h); toothed(g, w, h, 0.8); const T = lerp(y, h, 0.34);
    sheet(g, [[-14, T], [w / 2, T - 1], [w + 14, T]], h, '#8a5c34', { W: w, seed: 9, lip: 2.4 }); ruled(g, 0, T + 6, w, h - T, { col: '#2e1a0c', gap: 4.4, wave: 2.2, seed: 8, dark: (a, b) => 0.3 + 0.18 * Math.sin(a * 0.03 + b * 0.11) });
    const X = w / 2, rx = w / 2 - 22, b = h - 13, W = [[-rx, y + 4], [-rx - 3, y + 11], [-rx + 5, y + 17], [-rx + 1, b - 4], [-rx - 5, b], [rx + 5, b], [rx - 1, b - 4], [rx - 5, y + 17], [rx + 3, y + 11], [rx, y + 4]].map(([a, c]) => [X + a, c]);
    g.save(); drop(g, 4); trace(g, W); g.fillStyle = '#3a2314'; g.fill(); g.restore(); g.save(); trace(g, W); g.clip(); g.strokeStyle = '#c98f52'; g.lineWidth = 0.9; for (let i = 0; i < 90; i++) { const a = -1 + (i / 89) * 2, q = Math.sin(a * 1.5) * rx; g.globalAlpha = 0.25 + 0.5 * Math.max(0, 1 - Math.abs(a + 0.45) * 1.5); g.beginPath(); g.moveTo(X + q, y); g.lineTo(X + q * 1.01, b); g.stroke(); } g.globalAlpha = 1; g.strokeStyle = '#1c1009'; g.lineWidth = 1.4; for (const Y of [y + 11, y + 17, b - 4]) { g.beginPath(); g.moveTo(0, Y); g.lineTo(w, Y); g.stroke(); } g.restore();
    g.fillStyle = INK; g.beginPath(); g.ellipse(X, y + 4, rx, 12, 0, 0, TAU); g.fill(); g.fillStyle = '#c9cf9a'; g.beginPath(); g.ellipse(X, y + 2.5, rx - 6, 10, 0, 0, TAU); g.fill(); g.save(); g.clip(); g.fillStyle = '#4a5a2c'; GRAIN.dots(g, X - rx, y - 8, X + rx, y + 14, rng(3)); g.restore();
    g.fillStyle = 'rgba(255,255,255,.3)'; bell(g, w, y); g.fill(); tufts(g, X - rx + 20, X + rx - 20, y + 5, 7, 8, '#33401c', 0.8);
  },
  box(g, w, h, y) {
    const m = 19, b = h - 44, IN = [m, m, w - m, b]; g.fillStyle = '#9a6a38'; g.fillRect(0, 0, w, h); ruled(g, 0, 0, w, h, { col: '#3a200c', gap: 3.6, wave: 2, seed: 12, dark: (a, c) => 0.26 + 0.2 * Math.sin(a * 0.025 + c * 0.08) }); toothed(g, w, h, 0.8);
    const [x0, y0, x1, y1] = IN, D = 17, fl = lerp(y0, y1, 0.74); g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.fillStyle = '#e6dfc4'; g.fillRect(x0, y0, x1 - x0, y1 - y0); scene(g, 'shore.scene', x0 + D, y0 + 8, x1 - x0 - D * 2, fl - y0 - 4, { col: '#517d86', ax: 0.36, ay: 0.72 });
    // the floor, and two walls that lean towards you
    sheet(g, [[x0 - 14, fl], [w / 2, fl - 3], [x1 + 14, fl]], y1, '#cdbd84', { W: w, seed: 6, lip: 3 }); g.fillStyle = INK; g.globalAlpha = 0.5; GRAIN.dots(g, x0, fl + 5, x1, y1, rng(6)); g.globalAlpha = 1;
    for (const s of [0, 1]) { const X = (q) => (s ? x1 - q : x0 + q); g.beginPath(); g.moveTo(X(0), y0); g.lineTo(X(D), y0 + 8); g.lineTo(X(D), fl); g.lineTo(X(0), y1); g.closePath(); g.fillStyle = s ? '#7d5328' : '#6a4420'; g.fill(); g.save(); g.clip(); g.strokeStyle = '#2a1608'; g.lineWidth = 0.8; for (let q = 0; q < D; q += 2.6) { g.beginPath(); g.moveTo(X(q), y0); g.lineTo(X(q), y1); g.stroke(); } g.restore(); }
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + D, y0 + 8); g.lineTo(x1 - D, y0 + 8); g.lineTo(x1, y0); g.closePath(); g.fillStyle = '#4e3115'; g.fill();
    const tree = (x, Y, H, fx) => { const p = PARTS['fir.town'], q = print('fir.town', { cols: ['#8bb8a0'], look: 'one', k: H / p.h }); foot(g, q, x, Y, 0, { fx }); }; tree(x0 + 28, fl + 12, h * 0.33, 1); tree(x1 - 26, fl + 8, h * 0.26, -1); tufts(g, x0 + 10, x1 - 10, y + 7, 9, 7, INK); g.restore();
    // the edge of the frame, and a plate of brass with a name on it
    g.lineWidth = 2.6; g.strokeStyle = INK; g.strokeRect(x0, y0, x1 - x0, y1 - y0); g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,226,170,.75)'; g.strokeRect(5, 5, w - 10, h - 10); g.strokeStyle = INK; g.lineWidth = 1.4; for (const [a, c, d, e] of [[0, 0, x0, y0], [w, 0, x1, y0], [0, h, x0, y1], [w, h, x1, y1]]) { g.beginPath(); g.moveTo(a, c); g.lineTo(d, e); g.stroke(); }
    const by = (h + b) / 2, P = [[w / 2 - 74, by - 13], [w / 2 + 74, by - 13], [w / 2 + 74, by + 13], [w / 2 - 74, by + 13]]; g.save(); drop(g, 1.6); const f = g.createLinearGradient(0, by - 13, 0, by + 13); f.addColorStop(0, '#f7dc8c'); f.addColorStop(0.5, '#dcb14e'); f.addColorStop(1, '#b98a2c'); g.fillStyle = f; trace(g, P); g.fill(); g.restore(); g.strokeStyle = INK; g.lineWidth = 1.2; trace(g, P); g.stroke(); g.fillStyle = INK; g.font = 'italic 700 16px Besley,Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Testudo rapax', w / 2, by + 1); for (const s of [-1, 1]) { g.beginPath(); g.arc(w / 2 + s * 67, by, 1.9, 0, TAU); g.fill(); }
  },
  ice(g, w, h, y) { g.fillStyle = '#e2edf0'; g.fillRect(0, 0, w, h); toothed(g, w, h, 0.6); scene(g, 'ice.scene', 0, 0, w, h, { col: '#4d7f9b', ax: 0.36, ay: 1 }); const f = g.createLinearGradient(0, y - 30, 0, h); f.addColorStop(0, 'rgba(232,242,245,0)'); f.addColorStop(0.45, 'rgba(232,242,245,.82)'); f.addColorStop(1, 'rgba(232,242,245,.5)'); g.fillStyle = f; g.fillRect(0, y - 30, w, h - y + 30); const r = rng(8); g.fillStyle = '#ffffff'; for (let i = 0; i < 46; i++) { g.beginPath(); g.arc(r() * w, r() * y, 1 + r() * 2, 0, TAU); g.fill(); } },
  night(g, w, h, y) {
    g.fillStyle = '#1c2947'; g.fillRect(0, 0, w, h); toothed(g, w, h, 0.5); ruled(g, 0, 0, w, h, { col: '#93a9d6', gap: 4, wave: 0.9, seed: 5, dark: (a, b) => 0.1 + 0.34 * (b / y) ** 2 + 0.07 * Math.sin(a * 0.02 + b * 0.04) });
    const r = rng(21); g.fillStyle = '#fff6da'; for (let i = 0; i < 70; i++) { const x = r() * w, Y = r() * y * 0.8, s = r() ** 3 * 2.4 + 0.7; g.beginPath(); if (s > 1.9) { for (let j = 0; j < 8; j++) { const a = (j / 8) * TAU, q = j % 2 ? s * 0.8 : s * 2.4; g.lineTo(x + Math.cos(a) * q, Y + Math.sin(a) * q); } } else g.arc(x, Y, s * 0.7, 0, TAU); g.fill(); }
    // the moon, with its seas hatched
    const X = w * 0.46, Y = h * 0.17, R = Math.min(w, h) * 0.085; torn(g, ring(X, Y, R, R, 26, 0.01, 3), '#fbf0cf', { lip: 1.6, shade: 0.5 }); g.save(); g.beginPath(); g.arc(X, Y, R - 1, 0, TAU); g.clip(); g.strokeStyle = '#6b6250'; g.lineWidth = 0.8; for (const [a, b, s] of [[-0.35, -0.25, 0.32], [0.28, 0.05, 0.4], [-0.1, 0.5, 0.26]]) for (let i = 0; i < 9; i++) { const q = (i / 8 - 0.5) * 2, l = Math.sqrt(1 - q * q) * s * R; g.beginPath(); g.moveTo(X + a * R - l, Y + b * R + q * s * R); g.lineTo(X + a * R + l, Y + b * R + q * s * R); g.stroke(); } g.restore();
    const far = [[-14, y - h * 0.13], [w * 0.2, y - h * 0.2], [w * 0.42, y - h * 0.11], [w * 0.7, y - h * 0.17], [w + 14, y - h * 0.1]]; sheet(g, far, h, '#2d4167', { W: w, seed: 4, lip: 2.4, white: '#8fa2c9' }); sheet(g, [[-14, y - 10], [w * 0.5, y - 14], [w + 14, y - 9]], h, '#3d5566', { W: w, seed: 6, lip: 3, white: '#c9d6e4' }); g.fillStyle = '#d6e4ee'; g.globalAlpha = 0.6; GRAIN.dots(g, 0, y, w, h, rng(4)); g.globalAlpha = 1; tufts(g, 0, w, (x) => y - 9 + 3 * Math.sin(x * 0.05), 12, 5, '#dbe7f2'); g.save(); g.globalAlpha = 0.45; g.fillStyle = '#0d1424'; g.beginPath(); g.ellipse(w / 2, y + 2, w * 0.36, 9, 0, 0, TAU); g.fill(); g.restore();
  } };
const bell = (g, w, y) => { const x = w / 2, r = w / 2 - 30, t = 26, c = Math.min(r, (y - t) * 0.42); g.beginPath(); g.moveTo(x - r, y + 3); g.lineTo(x - r, t + c); g.bezierCurveTo(x - r, t + c * 0.3, x - r * 0.62, t, x, t); g.bezierCurveTo(x + r * 0.62, t, x + r, t + c * 0.3, x + r, t + c); g.lineTo(x + r, y + 3); };
/** The glass in front of the animal. */
export function glass(g, w, h, y) { const x = w / 2, r = w / 2 - 30, t = 26, c = Math.min(r, (y - t) * 0.42); g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; bell(g, w, y); g.lineWidth = 5; g.stroke(); g.strokeStyle = INK; g.lineWidth = 1.7; bell(g, w, y); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.78)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - r + 15, y - 34); g.lineTo(x - r + 15, t + c + 8); g.quadraticCurveTo(x - r + 17, t + c * 0.52, x - r * 0.6, t + c * 0.3); g.stroke(); g.lineWidth = 3.4; g.beginPath(); g.moveTo(x - r + 28, y - 60); g.lineTo(x - r + 28, t + c + 22); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + r - 11, y - 26); g.lineTo(x + r - 11, y - 92); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.85)'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(x, t - 9, 8, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 6, t + 1); g.quadraticCurveTo(x, t - 4, x + 6, t + 1); g.stroke(); g.restore(); }

// ───────────── the society: the ground follows the ages ─────────────

export const SOIL = ['#bfc692', '#ecd36c', '#e8d6aa', '#cdc6ba', '#aea59a', '#7f8790'];
/** Paint what an age does to the ground into a shape. path() draws the shape; box is what it lies in, far edge first. */
export function soil(g, path, [x0, y0, x1, y1], age, { ink = INK, tone = (c) => c, alpha = 1, seed = 3, how } = {}) {
  const r = rng(seed + age * 9), W = x1 - x0, H = y1 - y0, cx = (x0 + x1) / 2, at = (u, v) => [cx + u * W * lerp(0.36, 0.78, v), y0 + H * (0.35 * v + 0.65 * v * v)], base = tone(SOIL[age]);
  g.save(); path(); g.clip(); if (how) g.globalCompositeOperation = how; g.globalAlpha = alpha; g.fillStyle = base; g.fillRect(x0 - 20, y0 - 20, W + 40, H + 40); g.strokeStyle = g.fillStyle = ink; g.lineCap = 'round';
  const quad = (u0, v0, u1, v1, c) => { g.beginPath(); for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]) g.lineTo(...at(u, v)); g.closePath(); g.fillStyle = c; g.fill(); }, seg = (u0, v0, u1, v1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(...at(u0, v0)); g.lineTo(...at(u1, v1)); g.stroke(); }, sz = (v) => lerp(0.45, 1.15, v);
  if (age === 0) { // moss, stones, and the tracks of something that walked by
    for (let i = 0; i < 90; i++) { const v = r(), [x, y] = at(r() * 2.6 - 1.3, v), s = sz(v); if (i % 3) { g.lineWidth = 1; for (let j = -1; j < 2; j++) { g.beginPath(); g.moveTo(x + j * 2 * s, y); g.lineTo(x + j * 4 * s, y - (6 + r() * 4) * s); g.stroke(); } } else { g.fillStyle = tone('#ddd6c0'); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 6 * s, 3.6 * s, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - 2 * s, y + 2 * s); g.lineTo(x + 4 * s, y + 1.4 * s); g.stroke(); } }
    g.fillStyle = ink; for (let i = 0; i < 26; i++) { const t = i / 25, v = 0.95 - t * 0.85, [x, y] = at(-0.5 + t * 1.1 + 0.12 * Math.sin(t * 7) + (i % 2 ? 0.035 : -0.035), v), s = sz(v); g.beginPath(); g.ellipse(x, y, 2.6 * s, 1.7 * s, -0.5, 0, TAU); g.fill(); }
  } else if (age === 1) { // fields, ploughed this way and that
    const U = [-1.5, -0.62, 0.08, 0.72, 1.5], V = [0, 0.3, 0.62, 1.05]; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const k = (i * 2 + j * 3) % 4, [a, b, c, d] = [U[i], V[j], U[i + 1], V[j + 1]]; quad(a, b, c, d, tone(['#efd76d', '#c9d27d', '#dcae5b', '#f3e6a4'][k])); g.strokeStyle = g.fillStyle = ink; if (k === 0) for (let n = 0; n < 12; n++) seg(lerp(a, c, n / 12), b, lerp(a, c, n / 12), d, 0.9); else if (k === 2) for (let n = 1; n < 7; n++) seg(a, lerp(b, d, n / 7), c, lerp(b, d, n / 7), 0.9); else for (let n = 0; n < 34; n++) { const u = lerp(a, c, ((n % 8) + 0.5) / 8), v = lerp(b, d, (Math.floor(n / 8) + 0.6) / 4.4), [x, y] = at(u, v), s = sz(v); g.lineWidth = 0.9; g.beginPath(); if (k === 1) { g.moveTo(x, y); g.lineTo(x, y - 6 * s); g.moveTo(x - 2.4 * s, y - 4 * s); g.lineTo(x, y - 1.6 * s); g.lineTo(x + 2.4 * s, y - 4 * s); } else g.arc(x, y, 1.8 * s, 0, TAU); g.stroke(); } }
    for (const u of U.slice(1, -1)) seg(u, 0, u, 1.05, 2); for (const v of V.slice(1, -1)) seg(-1.5, v, 1.5, v, 1.8);
  } else if (age === 2) { // large slabs, worn and uneven
    let n = 0; for (let v = 0; v < 1.05; v += 0.115, n++) { const o = (n % 2) * 0.17; for (let u = -1.6 + o; u < 1.6; u += 0.34) { const c = r(); if (c < 0.42) quad(u, v, u + 0.34, v + 0.115, tone(c < 0.2 ? '#f4e8c8' : '#d6bf8c')); } } n = 0; g.strokeStyle = ink; for (let v = 0; v < 1.05; v += 0.115, n++) { seg(-1.6, v, 1.6, v + (r() - 0.5) * 0.01, 1.1); const o = (n % 2) * 0.17; for (let u = -1.6 + o; u < 1.6; u += 0.34) seg(u, v, u + (r() - 0.5) * 0.03, v + 0.115, 1.1); } for (let i = 0; i < 16; i++) { const u = r() * 2.4 - 1.2, v = r(); g.lineWidth = 0.7; const [x, y] = at(u, v), s = sz(v); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 * s, y + 3 * s); g.lineTo(x + 8 * s, y + 8 * s); g.stroke(); }
  } else if (age === 3) { // cobbles
    let s = 4.4, y = y0 + 2; while (y < y1 + 8) { for (let x = x0 - r() * s * 2; x < x1 + 8; x += s * 2.1) { if (r() < 0.14) { g.fillStyle = tone('#e9e4d8'); g.beginPath(); g.ellipse(x, y + s, s * 0.9, s * 0.6, 0, 0, TAU); g.fill(); } g.lineWidth = 1; g.beginPath(); g.ellipse(x, y + s, s * 0.92, s * 0.62, 0, 3.2, 6.2); g.stroke(); } y += s * 1.06; s = Math.min(10, s * 1.12); }
  } else if (age === 4) { // rails and coal
    g.fillStyle = ink; for (let i = 0; i < 260; i++) { const v = r(), [x, y] = at(r() * 2.8 - 1.4, v), s = sz(v); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2.4 * s, y - 1.2 * s); g.lineTo(x + 3 * s, y + 1.2 * s); g.fill(); } for (const [v0, v1] of [[0.2, 0.31], [0.66, 0.82]]) { quad(-1.6, v0 - 0.04, 1.6, v1 + 0.05, tone('#cfc4b2')); for (let u = -1.5; u < 1.5; u += 0.085) { quad(u, v0 - 0.03, u + 0.036, v1 + 0.035, tone('#8a6238')); g.strokeStyle = ink; g.lineWidth = 0.8; g.stroke(); } g.strokeStyle = ink; for (const v of [v0, v1]) { const lw = 4 * sz(v); seg(-1.6, v, 1.6, v, lw); g.strokeStyle = '#f2efe6'; seg(-1.6, v - 0.006, 1.6, v - 0.006, lw * 0.36); g.strokeStyle = ink; } }
  } else { // a road with its lines, and a pavement on both sides
    g.globalAlpha = alpha * 0.4; GRAIN.dots(g, x0, y0, x1, y1, r); g.globalAlpha = alpha; for (const [a, b] of [[-0.02, 0.2], [0.84, 1.1]]) { quad(-1.6, a, 1.6, b, tone('#c9ccce')); g.strokeStyle = ink; for (let u = -1.5; u < 1.6; u += 0.13) seg(u, a, u, b, 0.8); seg(-1.6, a < 0 ? b : a, 1.6, a < 0 ? b : a, 2.4); } for (let u = -1.5; u < 1.5; u += 0.24) quad(u, 0.485, u + 0.13, 0.515, '#fbfaf2'); for (let v = 0.24; v < 0.8; v += 0.075) quad(0.36, v, 0.6, v + 0.036, '#fbfaf2'); const [x, y] = at(-0.3, 0.68); g.fillStyle = tone('#5d646c'); g.lineWidth = 1.4; g.strokeStyle = ink; g.beginPath(); g.ellipse(x, y, 10, 5, 0, 0, TAU); g.fill(); g.stroke(); for (let i = -2; i < 3; i++) { g.lineWidth = 0.8; g.beginPath(); g.moveTo(x + i * 3.4, y - 3.6); g.lineTo(x + i * 3.4, y + 3.6); g.stroke(); }
  } g.restore(); }

// ───────────── the society: where it stands ─────────────

/** The same table as GROUND in society.js. A place can have a third number: how far the house leans, in degrees. */
export const PLACE = {
  earth: { top: 0.4, size: 0.325, at: [[0.165, 0.565], [0.405, 0.575], [0.635, 0.565], [0.86, 0.57]], folk: [[0.285, 0.605], [0.525, 0.615], [0.75, 0.605], [0.05, 0.61]], big: 0.175 },
  isles: { top: 0.265, size: 0.255, at: [[0.21, 0.56], [0.6, 0.475], [0.36, 0.87], [0.805, 0.765]], folk: [[0.315, 0.585], [0.715, 0.5], [0.475, 0.89], [0.685, 0.785]], big: 0.165 },
  book: { top: 0.32, size: 0.285, at: [[0.2, 0.575], [0.36, 0.865], [0.665, 0.875], [0.8, 0.585]], folk: [[0.375, 0.6], [0.63, 0.61], [0.86, 0.87], [0.155, 0.83]], big: 0.165 },
  globe: { top: 0.47, size: 0.235, big: 0.15, spin: (w, h) => { const R = Math.min(w * 0.37, h * 0.43), cx = w / 2, cy = h * 1.03 - Math.max(0, h - w * 0.95) * 0.3, on = (a, d = 0) => [(cx + Math.sin(a * rad) * (R - d)) / w, (cy - Math.cos(a * rad) * (R - d)) / h, a]; return { R, cx, cy, at: [on(-49, 2), on(-16, 3), on(17, 3), on(49, 2)], folk: [on(-32, -1), on(0.5, -1), on(33, -1), on(-69, -1)] }; } } };
const sea = (g, w, h, y0, blue, ink, L, C) => { sheet(g, [[-14, y0], [w * 0.5, y0 - 1], [w + 14, y0]], h, blue, { W: w, seed: 8, tooth: 0.6, lip: 3 }); ruled(g, 0, y0 + 5, w, h - y0, { col: ink, gap: 4.2, wave: 1, seed: 4, dark: (x, y) => { let d = 9; for (const [cx, cy, rx, ry] of L) d = Math.min(d, Math.hypot((x - cx) / rx, (y - cy) / ry)); return d < 1.25 ? 0 : 0.2 + 0.16 * Math.sin(x * 0.06 + y * 0.21) + 0.1 * ((y - y0) / h); } }); };
const lump = (g, cx, cy, rx, ry, seed, top, side, C) => { const P = ring(cx, cy, rx, ry, 40, 0.03, seed), low = P.map(([x, y]) => [x, y + 12]); torn(g, low, side, { lip: 2, seed, tooth: 0.5 }); g.save(); trace(g, low); g.clip(); g.strokeStyle = C.i; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI, x = cx + Math.cos(a) * rx; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, cy + Math.sin(a) * ry * 0.9); g.lineTo(x + 1, cy + Math.sin(a) * ry + 18); g.stroke(); } g.restore(); torn(g, P, top, { lip: 3, seed, shade: 0.2, tooth: 0.6 }); return P; };
// A bridge of rope and planks, hanging a little.
const bridge = (g, [x0, y0], [x1, y1], C, wood) => { const n = 11, sag = 13, P = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [lerp(x0, x1, t), lerp(y0, y1, t) + Math.sin(t * Math.PI) * sag]; }), line = (d, lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); P.forEach(([x, y]) => g.lineTo(x, y + d)); g.stroke(); }; g.save(); g.lineCap = 'round'; line(4, 5, 'rgba(16,14,30,.3)'); for (const [x, y] of P) { g.strokeStyle = C.i; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 1.5, y + 5); g.stroke(); g.strokeStyle = wood; g.lineWidth = 3.8; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x + 1.5, y + 5); g.stroke(); } line(-5, 1.6, C.i); line(5, 1.6, C.i); g.restore(); };
const firAt = (g, w, h, x, y, s, q) => { const p = PARTS['fir.town']; foot(g, print('fir.town', { ...q, k: (h * s) / p.h }), x, y); };
// What is left of each age, for the layers under the town.
const LEFT = [['axe.town', 'pot.town', 'dolmen.town'], ['cow.town', 'hut.town', 'pot.town'], ['light.town', 'furnace.town', 'axe.town'], ['press.town', 'clock.town', 'post.town'], ['engine.town', 'wheel.town', 'kettle.town']];
const DUST = [['#b98f5c', 'dots'], ['#d8bd74', 'dash'], ['#e2d2ab', 'brick'], ['#bcae9a', 'stones'], ['#8d8378', 'slant']];

/** (g, w, h, { C: paper and ink, tone, tree: how a fir is printed, plain: only ink, soil(path, box), age, old: how many ages lie below }) */
export const LAND = {
  // cut open like a cake: what came before lies under the town
  earth(g, w, h, { C, tone, soil: S, age, old }) {
    const y = h * 0.565, G = y + h * 0.055, d = h - G, n = old ? age : 3, own = ((d * 0.3) / Math.max(1, n)) | 0, each = Math.min(d * 0.2, Math.max(own, d * 0.17)), L = [[y - 2, tone('#cdd795'), 'dash']], T = [];
    for (let i = n - 1, k = 0; i >= 0; i--, k++) { const top = G + k * each; L.push([top, tone(DUST[i][0]), DUST[i][1]]); T.push([i, top]); }
    const rock = G + n * each; L.push([rock, tone('#a98a68'), 'dots'], [Math.max(rock + 14, lerp(rock, h, 0.5)), tone('#cbbd9c'), 'brick']); layers(g, w, h, L, { ink: C.i, amp: 3, alpha: 0.5 });
    if (S) S(() => { g.beginPath(); g.moveTo(-9, y + 2); g.lineTo(w + 9, y + 2); g.lineTo(w + 9, G); g.lineTo(-9, G); g.closePath(); }, [0, y, w, G + 2]);
    const s = each * 1.28, pale = tone('#f0e6cc'); T.forEach(([i, top], k) => LEFT[i].forEach((q, j) => buried(g, q, w * ([0.12, 0.48, 0.8][j] + (k % 2 ? 0.09 : -0.03)), top + each * 0.55, s * (q === 'engine.town' ? 1.8 : 1.15), [-24, 78, 14][j] * (k % 2 ? -1 : 1), pale, C.i)));
    const D = h - rock, z = Math.min(46, D * 0.72); if (D > 26) { buried(g, 'ammonite.fossil', w * 0.13, rock + D * 0.52, z, 20, pale, C.i); buried(g, 'trilobite.fossil', w * 0.42, rock + D * 0.55, z, 70, pale, C.i); buried(g, 'skull.fossil', w * 0.88, rock + D * 0.56, z * 1.2, -8, pale, C.i, -1); }
    // the shaft of the mine goes down through all of it
    const X = w * 0.635, a = y + 6, b = Math.min(h - 8, rock + D * 0.55); g.fillStyle = C.i; g.fillRect(X - 8, a, 16, b - a); g.fillRect(X - 8, b - 13, 44, 13); g.strokeStyle = tone('#c8904c'); g.lineWidth = 2; for (const q of [-5, 5]) { g.beginPath(); g.moveTo(X + q, a); g.lineTo(X + q, b - 1); g.stroke(); } g.lineWidth = 1.6; for (let Y = a + 6; Y < b - 3; Y += 7) { g.beginPath(); g.moveTo(X - 5, Y); g.lineTo(X + 5, Y); g.stroke(); } g.fillStyle = '#ffd65c'; g.beginPath(); g.arc(X + 27, b - 7, 3, 0, TAU); g.fill();
    tufts(g, 0, w, y + 2, 13, 5, C.i, 0.8);
  },
  // an island for each house, and a bridge when there is something to say to each other
  isles(g, w, h, { C, tone, tree, plain, soil: S }) {
    const P = PLACE.isles, rx = w * 0.172, ry = h * 0.06, L = P.at.map(([x, y], i) => [x * w + (i === 3 ? -6 : 8), y * h - 1, rx * (i === 2 ? 1.12 : 1), ry * (i === 2 ? 1.12 : 1)]); sea(g, w, h, h * 0.265, plain ? '#e9e6da' : tone('#a9cfd6'), plain ? INK : mix(C.i, '#1f8aa6', 0.45), L, C);
    g.save(); g.strokeStyle = plain ? INK : mix(C.i, '#1f8aa6', 0.45); for (const [cx, cy, a, b] of L) for (let i = 0; i < 3; i++) { g.lineWidth = 1.4 - i * 0.3; g.globalAlpha = 0.85 - i * 0.2; trace(g, ring(cx, cy + 8, a + 6 + i * 6, b + 5 + i * 4.4, 40, 0.03, 4)); g.stroke(); } g.restore();
    const tops = L.map(([cx, cy, a, b], i) => lump(g, cx, cy, a, b, 4 + i, plain ? '#fbf8ee' : tone('#d3dc9f'), tone('#8f7650'), C)); if (S) L.forEach(([cx, cy, a, b], i) => S(() => trace(g, ring(cx, cy, a - 2.6, b - 2.4, 40, 0.03, 4 + i)), [cx - a, cy - b, cx + a, cy + b])); else tops.forEach((_, i) => { const [cx, cy, a, b] = L[i]; stipple(g, 90, (r) => { const q = r() * TAU, d = Math.sqrt(r()) * 0.92; return [cx + Math.cos(q) * a * d, cy + Math.sin(q) * b * d]; }, { col: C.i, size: 0.8 }); });
    const wood = tone('#d7a665'), edge = (i, q) => { const [cx, cy, a, b] = L[i]; return [cx + Math.cos(q) * a * 0.93, cy + Math.sin(q) * b * 0.9]; }; bridge(g, edge(0, 0.1), edge(1, 2.9), C, wood); bridge(g, edge(0, 1.35), edge(2, -1.95), C, wood); bridge(g, edge(1, 1.1), edge(3, -1.5), C, wood); bridge(g, edge(2, -0.25), edge(3, 2.75), C, wood);
    for (const [i, q, s] of [[0, 3.5, 0.1], [1, 5.9, 0.105], [2, 3.4, 0.1], [3, 6, 0.1]]) { const [x, y] = edge(i, q); firAt(g, w, h, x, y + 2, s, tree); } const p = PARTS['ship.town']; foot(g, print('ship.town', { ...tree, cols: [CREAM], k: (w * 0.15) / p.w }), w * 0.88, h * 0.34, -2);
  },
  // a book that you open, and there is a town in it
  book(g, w, h, { C, tone, plain, soil: S }) {
    const x = w / 2, y0 = h * 0.43, y1 = h * 0.945, a = w * 0.415, b = w * 0.485, r = rng(5); g.fillStyle = plain ? '#e2dccb' : tone('#b9895a'); sheet(g, [[-14, h * 0.4], [w + 14, h * 0.4]], h, g.fillStyle, { W: w, seed: 3, lip: 2.4 }); ruled(g, 0, h * 0.42, w, h * 0.6, { col: C.i, gap: 5, wave: 2.4, seed: 8, dark: (p, q) => 0.17 + 0.13 * Math.sin(p * 0.03 + q * 0.09) });
    const cover = [[x - a - 9, y0 - 3], [x + a + 9, y0 - 3], [x + b + 11, y1 + 12], [x - b - 11, y1 + 12]]; torn(g, cover, plain ? '#d9d2c0' : tone('#a8382c'), { lip: 1.5, seed: 4, shade: 0.55, tooth: 0.6 });
    // the pages: a fan of edges, and the uppermost one on each side
    const page = (s, d) => { const P = [[x, y0 + 5 - d]]; for (let i = 1; i <= 8; i++) { const t = i / 8; P.push([x + s * a * t, y0 + 5 - d - Math.sin(t * Math.PI) * 9]); } for (let i = 8; i >= 0; i--) { const t = i / 8; P.push([x + s * b * t, y1 + 3 - d - Math.sin(t * Math.PI) * 11]); } return P; };
    for (let i = 4; i >= 0; i--) for (const s of [-1, 1]) { trace(g, page(s, -i * 2.2 + 2)); g.fillStyle = i ? '#efe6cd' : plain ? '#fbf8ee' : mix(C.p, '#fffaf0', 0.55); g.fill(); g.strokeStyle = C.i; g.lineWidth = i ? 0.7 : 1.3; g.stroke(); }
    for (const s of [-1, 1]) { const P = page(s, 2); if (S) S(() => trace(g, P), [s < 0 ? x - b : x, y0, s < 0 ? x : x + b, y1], 0.62); g.save(); trace(g, P); g.clip(); g.strokeStyle = g.fillStyle = C.i; for (let k = 0; k < 26; k++) { const v = k / 26, Y = lerp(y0 + 16, y1 - 6, v), z = lerp(a, b, v), last = k % 7 === 6; g.lineWidth = lerp(1, 1.7, v); g.globalAlpha = S ? 0.24 : 0.34; let q = z * 0.1; const end = z * (last ? 0.5 : 0.92); while (q < end) { const l = (8 + r() * 20) * lerp(0.7, 1.15, v); g.beginPath(); const t0 = q / z, t1 = Math.min(end, q + l) / z; g.moveTo(x + s * q, Y - Math.sin(t0 * Math.PI) * 10); g.lineTo(x + s * Math.min(end, q + l), Y - Math.sin(t1 * Math.PI) * 10); g.stroke(); q += l + 4; } } g.globalAlpha = 1; const f = g.createLinearGradient(x, 0, x + s * 46, 0); f.addColorStop(0, 'rgba(50,34,10,.42)'); f.addColorStop(1, 'rgba(50,34,10,0)'); g.fillStyle = f; g.fillRect(Math.min(x, x + s * 46), y0 - 20, 46, y1 - y0 + 40); g.restore(); }
    g.strokeStyle = C.i; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y0 + 3); g.lineTo(x, y1 + 2); g.stroke(); g.strokeStyle = tone('#c33c26'); g.lineWidth = 5; g.beginPath(); g.moveTo(x + 3, y1 - 2); g.quadraticCurveTo(x + 6, y1 + 9, x - 2, h + 4); g.stroke();
  },
  // a world that is small enough to walk around
  globe(g, w, h, { C, tone, plain, soil: S }) {
    const { R, cx, cy } = PLACE.globe.spin(w, h), P = ring(cx, cy, R, R, 72, 0.004, 4), r = rng(9), ink = C.i; torn(g, P, plain ? '#eeeadc' : tone('#a9cfd6'), { lip: 2, seed: 4, shade: 0.55, tooth: 0.7 }); g.save(); trace(g, ring(cx, cy, R - 2, R - 2, 60, 0.004, 4)); g.clip();
    // land
    const land = plain ? '#fbf8ee' : tone('#d3dc9f'); for (const [a, d, s, k] of [[-120, 0.62, 0.42, 3], [-20, 0.45, 0.5, 5], [70, 0.62, 0.4, 7], [150, 0.5, 0.34, 9], [20, 0.95, 0.3, 11]]) { const X = cx + Math.sin(a * rad) * R * d, Y = cy - Math.cos(a * rad) * R * d; torn(g, ring(X, Y, R * s, R * s * 0.72, 22, 0.13, k), land, { lip: 2, seed: k, shade: 0, tooth: 0.5 }); }
    // the green rim everybody lives on, with the ages in it
    const rim = R * 0.2; g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.arc(cx, cy, R - rim, 0, TAU, true); g.clip(); g.fillStyle = land; g.fillRect(cx - R, cy - R, R * 2, R * 2); g.restore(); if (S) for (let k = -4; k < 5; k++) { g.save(); g.translate(cx, cy); g.rotate(k * 22 * rad); const u = Math.tan(11.4 * rad) * R; S(() => { g.beginPath(); g.moveTo(-u, -R - 2); g.lineTo(u, -R - 2); g.lineTo(u * (1 - rim / R), -R + rim); g.lineTo(-u * (1 - rim / R), -R + rim); g.closePath(); }, [-u, -R, u, -R + rim], 1, k + 20); g.restore(); } g.strokeStyle = ink; g.lineWidth = 1.3; g.beginPath(); g.arc(cx, cy, R - rim, 0, TAU); g.stroke();
    // darker towards the lower right, ring by ring
    for (let q = R - rim - 3; q > 4; q -= 3.4) for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU, x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q, d = 0.5 + 0.5 * Math.cos(a - 0.8), v = (d * (q / R)) ** 1.5; if (v < 0.13) continue; g.lineWidth = 0.35 + v * 1.7; g.beginPath(); g.arc(cx, cy, q, a, a + TAU / 90 + 0.01); g.stroke(); } g.restore();
    if (!S) { g.save(); g.translate(cx, cy); for (let i = 0; i < 26; i++) { g.save(); g.rotate((-100 + i * 8 + r() * 5) * rad); tufts(g, -4, 4, -R + 2, 1, i + 3, ink, 0.7); g.restore(); } g.restore(); }
  } };

// ───────────── the society: the sky follows the ages ─────────────

const DAWN = ['#ffd98a', '#cfe8ee', '#e3f0ee', '#f6e2b4', '#d9a777', '#7487b3'];
export const dawn = (g, w, y, age, tone) => { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = tone(DAWN[age]); g.fillRect(0, 0, w, y); g.restore(); };
const birds = (g, w, h, L, col) => { g.strokeStyle = col; g.lineCap = 'round'; for (const [x, y, s] of L) { g.lineWidth = 1.5; g.beginPath(); g.moveTo(x * w - s, y * h - s * 0.35); g.quadraticCurveTo(x * w - s * 0.4, y * h - s * 0.7, x * w, y * h); g.quadraticCurveTo(x * w + s * 0.5, y * h - s * 0.7, x * w + s, y * h - s * 0.2); g.stroke(); } };
const kite = (g, x, y, s, a, c1, c2, ink, to) => { g.strokeStyle = ink; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(lerp(x, to[0], 0.4), lerp(y, to[1], 0.75), ...to); g.stroke(); g.save(); g.translate(x, y); g.rotate(a); const P = [[0, -s], [s * 0.7, 0], [0, s * 1.35], [-s * 0.7, 0]]; g.save(); drop(g, 1.6); trace(g, P); g.fillStyle = c1; g.fill(); g.restore(); g.fillStyle = c2; trace(g, [[0, -s], [s * 0.7, 0], [0, 0]]); g.fill(); trace(g, [[0, 0], [0, s * 1.35], [-s * 0.7, 0]]); g.fill(); g.lineWidth = 1.2; trace(g, P); g.stroke(); g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s * 1.35); g.moveTo(-s * 0.7, 0); g.lineTo(s * 0.7, 0); g.stroke(); g.beginPath(); g.moveTo(0, s * 1.35); g.bezierCurveTo(s, s * 2, -s, s * 2.6, s * 0.4, s * 3.4); g.stroke(); for (const q of [1.9, 2.5, 3.1]) { g.fillStyle = c2; const X = Math.sin(q * 3) * s * 0.24; trace(g, [[X - 4, q * s - 3], [X, q * s], [X - 4, q * s + 3]]); g.fill(); g.stroke(); trace(g, [[X + 4, q * s - 3], [X, q * s], [X + 4, q * s + 3]]); g.fill(); g.stroke(); } g.restore(); };
/** Birds, then kites, then a balloon, then wires. y: where the ground begins. */
export function air(g, w, h, y, age, { C, tone, tree }) {
  const Y = y / h, ink = C.i, balloon = (x, b, s, c) => { const p = PARTS['balloon.town'], q = print('balloon.town', { ...tree, cols: [c], k: (h * s) / p.h }); if (q) lay(g, q, x * w, b * h, 3); }; g.save();
  if (age === 0) { const X = w * 0.78, b = y * 0.5, R = Math.min(30, y * 0.24); g.strokeStyle = ink; for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; g.lineWidth = i % 2 ? 0.9 : 1.4; g.beginPath(); g.moveTo(X + Math.cos(a) * (R + 5), b + Math.sin(a) * (R + 5)); g.lineTo(X + Math.cos(a) * (R + (i % 2 ? 13 : 22)), b + Math.sin(a) * (R + (i % 2 ? 13 : 22))); g.stroke(); } torn(g, ring(X, b, R, R, 20, 0.02, 3), tone('#ffcf3f'), { lip: 1.6 }); birds(g, w, h, [[0.18, Y * 0.42, 12], [0.29, Y * 0.3, 9], [0.36, Y * 0.52, 8], [0.12, Y * 0.68, 7]], ink); }
  if (age === 1) birds(g, w, h, [[0.12, Y * 0.3, 11], [0.2, Y * 0.44, 13], [0.29, Y * 0.34, 10], [0.4, Y * 0.46, 9], [0.52, Y * 0.28, 9], [0.62, Y * 0.42, 12], [0.73, Y * 0.3, 8], [0.84, Y * 0.46, 10], [0.92, Y * 0.32, 8]], ink);
  if (age === 2) { kite(g, w * 0.3, y * 0.34, 15, 0.3, tone('#f98f36'), tone('#fff2cf'), ink, [w * 0.18, y + 30]); kite(g, w * 0.7, y * 0.26, 12, -0.35, tone('#4cbf97'), tone('#fff2cf'), ink, [w * 0.8, y + 26]); birds(g, w, h, [[0.5, Y * 0.3, 8], [0.92, Y * 0.5, 9]], ink); }
  if (age === 3) { balloon(0.74, 0.12, 0.2, tone('#f98f36')); birds(g, w, h, [[0.2, Y * 0.36, 9], [0.28, Y * 0.46, 8]], ink); }
  if (age >= 4) { if (age === 5) { const r = rng(6); g.fillStyle = '#fff6da'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(r() * w, r() * y * 0.8, 0.8 + r() * 1.1, 0, TAU); g.fill(); } g.globalAlpha = 0.34; g.fillStyle = '#fff3c4'; for (const [x, a, b] of [[0.3, -0.12, 0.07], [0.72, 0.1, 0.3]]) { g.beginPath(); g.moveTo(x * w, y + 30); g.lineTo((x + a) * w, -4); g.lineTo((x + b) * w, -4); g.fill(); } g.globalAlpha = 1; } else balloon(0.5, 0.1, 0.13, tone('#f4799b'));
    const X = [-0.02, 0.33, 0.68, 1.03], top = y * 0.42; for (const x of X) { g.strokeStyle = ink; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x * w, y + 34); g.lineTo(x * w, top - 6); g.stroke(); for (const d of [0, 9]) { g.lineWidth = 2.4; g.beginPath(); g.moveTo(x * w - 12, top + d); g.lineTo(x * w + 12, top + d); g.stroke(); } } for (let i = 0; i < 3; i++) for (const [d, s] of [[-11, 0], [11, 0], [-11, 9], [11, 9]]) { g.lineWidth = 1; g.beginPath(); g.moveTo(X[i] * w + d, top + s - 2); g.quadraticCurveTo(((X[i] + X[i + 1]) / 2) * w + d, top + s + 13, X[i + 1] * w + d, top + s - 2); g.stroke(); } g.fillStyle = ink; for (const t of [0.42, 0.47, 0.56, 0.82]) { const q = t < 0.68 ? (t - 0.33) / 0.35 : (t - 0.68) / 0.35, b = top - 2 + 13 * 2 * q * (1 - q) * 0.98; g.beginPath(); g.ellipse(t * w, b - 4.4, 3, 4.6, 0.3, 0, TAU); g.fill(); g.beginPath(); g.arc(t * w + 1.6, b - 9, 2.2, 0, TAU); g.fill(); }
    if (age === 5) { g.save(); g.translate(w * 0.78, y * 0.2); g.rotate(-0.08); g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 1.4; drop(g, 1.5); for (const P of [[[-24, 2], [-18, -9], [-13, -8], [-13, 0], [20, -3], [27, 0], [21, 4], [-14, 6]], [[-4, 2], [9, 2], [-5, 17], [-11, 17]], [[2, -3], [8, -3], [0, -13], [-5, -13]]]) { trace(g, P); g.fill(); g.stroke(); } g.restore(); } }
  g.restore(); }

// ───────────── smoke ─────────────

/** Clouds cut from the woodcuts, or the whole plumes, hung from the top as in a toy theatre. */
export function hung(g, w, h, t, S, print4, whole, most = 4) {
  const L = whole ? [['smoke.town', 0.24, 0.0, 0.3, 1], ['smoke2.town', 0.8, 0.0, 0.33, -1], ['smoke2.town', 0.53, 0.03, 0.22, 1]] : [['cloud.town', 0.21, 0.055, 0.36, 1], ['cloud2.town', 0.79, 0.05, 0.33, 1], ['cloud.town', 0.53, 0.15, 0.26, -1], ['cloud2.town', 0.955, 0.215, 0.2, -1]];
  L.slice(0, most).forEach(([n, x, y, s, fx], i) => { const p = PARTS[n], q = print4(n, whole ? Math.min((h * s) / p.h, (w * 0.3) / p.w) : (w * s) / p.w, i); if (!q) return; const X = x * w + S(t, 0.06, i * 0.3) * 6, Y = y * h + 13 + S(t, 0.13, i * 0.23) * 2, a = S(t, 0.1, i * 0.2) * 2.2, mid = ((p.w / 2 - p.pin[0][0]) * q.k) * fx, up = (q.y - q.pad) * 1; for (const d of [-0.22, 0.22]) string(g, X + d * p.w * q.k, -10, X + d * p.w * q.k, Y + p.h * q.k * 0.12, 'rgba(23,22,28,.7)', 1.2); lay(g, q, X - mid, Y + up, a, 1, { fx }); });
}
const dirt = new Map();
/** Soot: the engraver has put line over line until the day went out. */
export function soot(w, h) { const id = [w, h, DPR].join(); if (!dirt.has(id)) { const c = canvas(w * DPR, h * DPR), g = c.getContext('2d'), H = h * 0.52; g.scale(DPR, DPR); const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, 'rgba(40,36,48,.62)'); f.addColorStop(0.5, 'rgba(40,36,48,.28)'); f.addColorStop(1, 'rgba(40,36,48,0)'); g.fillStyle = f; g.fillRect(0, 0, w, H); ruled(g, 0, 0, w, H, { col: INK, gap: 3.1, wave: 1.6, seed: 17, dark: (x, y) => { const v = 1 - y / H; return clamp(0.95 * v ** 1.15 + 0.16 * Math.sin(x * 0.035 + y * 0.05) * v + 0.1 * Math.sin(x * 0.013 - y * 0.03) - 0.03, 0, 0.95); } }); const r = rng(12); g.fillStyle = INK; for (let i = 0; i < 150; i++) { const y = r() ** 1.4 * h * 0.92, s = 0.7 + r() * 1.9; g.globalAlpha = 0.85 - y / h * 0.5; g.beginPath(); g.ellipse(r() * w, y, s, s * 0.6, r() * 3, 0, TAU); g.fill(); } dirt.set(id, c); } return dirt.get(id); }
