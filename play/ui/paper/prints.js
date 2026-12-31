// Round four: one old print, laid on paper in any colour and cut out in any way. What comes back can be laid down with `lay`, like every other piece.
// It also draws what engravers drew: ruled water, dots, hatching, and whole scenes in one ink.
import { PARTS, IMG, INK, PALE, DPR, canvas, mix, rng, hash, trace, ragged, toothed, shadowOf, lerp, clamp, rad } from './paper.js?v=0f38818';
export const CREAM = '#f7efdb', WHITE = '#fcfcfa';

// ── hand tinting. Three washes for every print: the top, the lower part, and one that runs into them ──
// The colours of old boxes of watercolour: gamboge, sap green, carmine, Prussian blue, burnt sienna.
const G = '#ffcb3d', SAP = '#9cc750', DEEP = '#57a37a', CAR = '#f0645c', PINK = '#ffb39c', PRU = '#76bfe0', NIGHT = '#5b8ed0', SIEN = '#e88b3e', UMB = '#c09a68', STRAW = '#f6dc84', LILAC = '#c39bdc', GREY = '#bccacb', BONE = '#f8e8bd';
const TINT = {
  enzyme: [G, SIEN, CAR], mito: [CAR, PINK, G], starch: [BONE, STRAW, PRU], chloroplast: [SAP, DEEP, G], gene: [LILAC, NIGHT, CAR], cilia: [PRU, PINK, SAP], nucleus: [LILAC, CAR, NIGHT], bubble: [PRU, SAP, BONE], skeleton: [BONE, UMB, PRU], virus: [CAR, SIEN, G], receptor: [PINK, CAR, G], spore: [SAP, UMB, G], fibre: [STRAW, PINK, SIEN], flagellum: [SAP, PRU, G], membrane: [PINK, STRAW, CAR], vacuole: [PRU, BONE, SAP],
  jaws: [SAP, STRAW, UMB], shell: [SIEN, G, DEEP], gut: [PINK, CAR, BONE], longlegs: [PINK, SIEN, CAR], fins: [PRU, BONE, CAR], teeth: [BONE, STRAW, UMB], claws: [CAR, SIEN, NIGHT], wings: [UMB, STRAW, SIEN], song: [G, CAR, DEEP], eyes: [UMB, G, SIEN], brain: [PINK, CAR, LILAC], fur: [UMB, SIEN, STRAW], neck: [PINK, STRAW, SIEN],
  fat: [BONE, PINK, UMB], memory: [LILAC, UMB, PRU], venom: [G, SAP, CAR], ears: [PINK, BONE, SIEN], trunk: [GREY, PINK, UMB], eggs: [PRU, BONE, G],
  spine: [BONE, GREY, SIEN], beak: [STRAW, SIEN, CAR], heart: [CAR, PINK, NIGHT], scales: [SAP, PRU, UMB], lungs: [PINK, PRU, CAR], placenta: [CAR, LILAC, PINK],
  ribosome: [LILAC, PRU, NIGHT], lysosome: [G, SAP, CAR], plasmid: [NIGHT, LILAC, PINK], foot: [PINK, STRAW, SAP], spindle: [LILAC, CAR, NIGHT], engulf: [G, SIEN, CAR], pump: [PRU, SIEN, UMB],
  slime: [G, SAP, SIEN], breather: [PINK, CAR, UMB], quiet: [GREY, LILAC, NIGHT], stray: [SAP, PRU, LILAC], oxygen: [PRU, NIGHT, BONE], waste: [BONE, UMB, GREY],
  writing: [STRAW, UMB, CAR], sewers: [SIEN, UMB, DEEP], market: [CAR, STRAW, PRU], market2: [SIEN, BONE, CAR], school: [STRAW, PRU, UMB], school2: [GREY, STRAW, UMB],
  bridge: [STRAW, PRU, SAP], bridge2: [GREY, UMB, SIEN], bridge3: [GREY, PRU, NIGHT], fishing: [PRU, SIEN, NIGHT], baths: [PRU, BONE, DEEP],
  smithy: [GREY, UMB, NIGHT], smithy2: [UMB, SIEN, CAR], vaccine: [GREY, PRU, CAR], vaccine2: [PRU, SAP, BONE], bank2: [BONE, GREY, SAP],
  porch: [G, UMB, SIEN], hut: [STRAW, UMB, SAP], dolmen: [GREY, UMB, SAP], block: [GREY, SIEN, PRU], cow: [SIEN, BONE, UMB], post: [SIEN, G, CAR], mine: [UMB, CAR, GREY], furnace: [CAR, SIEN, GREY], tower: [NIGHT, UMB, SIEN], tractor: [DEEP, CAR, G], light: [BONE, CAR, GREY], axe: [GREY, UMB, SIEN], clock: [SIEN, G, NIGHT], dome: [PRU, BONE, GREY],
  winder: [NIGHT, UMB, PINK], porter: [UMB, NIGHT, CAR], gent: [NIGHT, GREY, UMB], angler: [SAP, UMB, PINK], painter: [BONE, PRU, PINK], printer: [CAR, UMB, NIGHT], diver: [G, UMB, NIGHT], fir: [DEEP, SAP, UMB], ship: [SIEN, BONE, NIGHT], smoke: [GREY, BONE, UMB], smoke2: [GREY, BONE, SIEN], wind: [PRU, BONE, GREY] };
const ANY = [[SAP, STRAW, SIEN], [PINK, CAR, G], [PRU, BONE, NIGHT], [SIEN, G, UMB], [LILAC, PINK, NIGHT]];
export const tint = (name) => TINT[name.split('.')[0]] || ANY[hash(name) % ANY.length];

// Ink in any colour. The prints are black on nothing, so this is one pour.
const inks = new Map();
export const inked = (name, col = INK) => { const src = IMG[name]; if (!src?.ok) return null; if (col === INK) return src.im; const id = name + col; if (!inks.has(id)) { const c = canvas(src.im.width, src.im.height), x = c.getContext('2d'); x.drawImage(src.im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); if (inks.size > 60) inks.clear(); inks.set(id, c); } return inks.get(id); };
// Uneven colour: a tile of soft lighter spots, for paint that dried in puddles.
let puddle; const puddles = () => { if (puddle) return puddle; const n = 220, c = canvas(n, n), x = c.getContext('2d'), r = rng(23); for (let i = 0; i < 26; i++) { const a = r() * n, b = r() * n, q = 14 + r() * 40; for (const [dx, dy] of [[0, 0], [n, 0], [-n, 0], [0, n], [0, -n]]) { const f = x.createRadialGradient(a + dx, b + dy, 0, a + dx, b + dy, q); f.addColorStop(0, 'rgba(0,0,0,.42)'); f.addColorStop(0.7, 'rgba(0,0,0,.2)'); f.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = f; x.fillRect(0, 0, n, n); } } return (puddle = c); };
function wash(x, w, h, shape, box, [a, b, c], seed) { const l = canvas(w, h), y = l.getContext('2d'), r = rng(seed), [x0, y0, bw, bh] = box, tilt = (r() - 0.5) * 0.7; y.save(); shape(y); y.clip(); y.fillStyle = a; y.fillRect(0, 0, w, h);
  // the lower half in the second colour, run together while wet
  const f = y.createLinearGradient(x0 + bw * (0.5 - tilt), y0 + bh * 0.3, x0 + bw * (0.5 + tilt), y0 + bh * 0.82), clear = (q, o) => q + Math.round(o * 255).toString(16).padStart(2, '0'); f.addColorStop(0, clear(b, 0)); f.addColorStop(0.55, clear(b, 0.75)); f.addColorStop(1, b); y.fillStyle = f; y.fillRect(0, 0, w, h);
  for (let i = 0; i < 3; i++) { const cx = x0 + bw * (0.15 + r() * 0.7), cy = y0 + bh * (0.15 + r() * 0.7), q = Math.max(bw, bh) * (0.16 + r() * 0.2), e = y.createRadialGradient(cx, cy, 0, cx, cy, q); e.addColorStop(0, clear(c, 0.85)); e.addColorStop(0.6, clear(c, 0.5)); e.addColorStop(1, clear(c, 0)); y.fillStyle = e; y.fillRect(0, 0, w, h); }
  y.globalCompositeOperation = 'destination-out'; y.globalAlpha = 0.8; y.fillStyle = y.createPattern(puddles(), 'repeat'); y.translate(r() * 90 * DPR, r() * 90 * DPR); y.fillRect(-w, -h, w * 3, h * 3); y.restore();
  y.save(); shape(y); y.clip(); shape(y); y.strokeStyle = mix(b, '#4a2f20', 0.35); y.globalAlpha = 0.26; y.lineWidth = 7 * DPR; y.stroke(); y.globalAlpha = 0.4; y.lineWidth = 2.4 * DPR; y.stroke(); y.restore();
  x.save(); x.globalCompositeOperation = 'multiply'; x.drawImage(l, (r() - 0.5) * 2.6 * DPR, (r() - 0.3) * 2.4 * DPR); x.restore(); }

// Fewer, longer cuts, for scissors in a hurry.
export const blunt = (P, e) => { const dp = (a) => { if (a.length < 3) return a; const [x0, y0] = a[0], [x1, y1] = a.at(-1), L = Math.hypot(x1 - x0, y1 - y0) || 1; let m = 0, i = 0; for (let k = 1; k < a.length - 1; k++) { const d = Math.abs((x1 - x0) * (y0 - a[k][1]) - (x0 - a[k][0]) * (y1 - y0)) / L; if (d > m) { m = d; i = k; } } return m > e ? [...dp(a.slice(0, i + 1)).slice(0, -1), ...dp(a.slice(i))] : [a[0], a.at(-1)]; }; let far = 0; P.forEach((p, i) => { if (Math.hypot(p[0] - P[0][0], p[1] - P[0][1]) > Math.hypot(P[far][0] - P[0][0], P[far][1] - P[0][1])) far = i; }); return [...dp(P.slice(0, far + 1)).slice(0, -1), ...dp([...P.slice(far), P[0]]).slice(0, -1)]; };
const RIM = { tight: 1.7, wide: 7, torn: 0 };
// The outline, moved outwards by d. Good enough for paper that is torn anyway.
const wider = (P, d) => { let area = 0; P.forEach(([x, y], i) => { const [a, b] = P[(i + 1) % P.length]; area += x * b - a * y; }); const s = area > 0 ? 1 : -1, n = P.length; return P.map(([x, y], i) => { const [ax, ay] = P[(i - 1 + n) % n], [bx, by] = P[(i + 1) % n], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, q = typeof d === 'function' ? d(i) : d; return [x + (dy / l) * q * s, y - (dx / l) * q * s]; }); };

// ── one print ──
// look: suit (today), hand (tinted by hand), edge (cream with a coloured edge), ink (black on white), one (cols is one colour)
// cut: tight, wide, torn. round: the radius of a round of coloured paper with the print inside it. ink: another ink.
const made = new Map(); export const clear = () => { made.clear(); inks.clear(); };
export function print(name, { cols, look = 'suit', cut = 'tight', k = 0.4, dark = 0, ink, round = 0, rim: rimCol, paper: sheetCol } = {}) {
  const P0 = PARTS[name], src = IMG[name]; if (!P0 || !src?.ok) return null; const id = [name, cols.join(), look, cut, Math.round(k * 400), dark, ink || '', Math.round(round * 2), rimCol || '', sheetCol || '', DPR].join('|'); if (made.has(id)) return made.get(id);
  const r = rng(hash(name) + 3), n = 26, disc = round && { w: 100, h: 100, pin: [[50, 50]], cut: Array.from({ length: n }, (_, i) => { const a = ((i + (r() - 0.5) * 0.4) / n) * 6.283, q = 50 * (0.965 + r() * 0.035); return [50 + Math.cos(a) * q, 50 + Math.sin(a) * q]; }) }, p = disc || P0; if (disc) k = (round * 2) / 100;
  const pad = 18, W = Math.ceil((p.w * k + pad * 2) * DPR), H = Math.ceil((p.h * k + pad * 2) * DPR), K = k * DPR, O = pad * DPR, base = p.cut.map(([a, b]) => [a * K + O, b * K + O]);
  const paper = sheetCol || (look === 'hand' ? CREAM : look === 'edge' ? '#fbf6e8' : look === 'ink' ? WHITE : cols[0]), two = look === 'suit' || round ? cols[1] : null, band = look === 'edge' ? (cut === 'tight' ? 3.6 : 4.2) : 0, grow = look === 'edge' && cut === 'tight' ? 1.2 : RIM[cut];
  ink ||= look === 'hand' ? '#2c211b' : INK; const pale = rimCol || (look === 'suit' || look === 'one' || round ? (cut === 'tight' ? mix(cols[0], '#ffffff', 0.66) : PALE) : look === 'ink' ? '#ffffff' : '#fffaf0');
  // the outline: snipped, snipped in a hurry, or torn a good way outside the drawing
  const tear = (d, seed, fat = 1) => { const q = rng(seed), L = ragged([...wider(blunt(base, 7 * DPR), d * DPR), 0].map((z, i, all) => z || all[0]), q, 4.6 * DPR, 3.4 * DPR); let m = 2.5; return [L, wider(L, () => { m = clamp(m + (q() - 0.5) * 3.4, 0.7, 5.6); return -m * fat * DPR; })]; };
  const [out, inner] = cut === 'wide' ? [blunt(base, 5 * DPR), base] : cut === 'torn' ? tear(6, hash(name)) : [base, base], path = (x, L = out) => { x.beginPath(); L.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); };
  const split = (x) => { const a = lerp(0.42, 0.6, hash(name) % 97 / 97), s = hash(name) % 2 ? 1 : -1, y0 = O + p.h * K * a; x.beginPath(); x.moveTo(-9, H + 9); for (let i = 0; i <= 9; i++) x.lineTo((W * i) / 9, y0 + s * (i / 9 - 0.5) * p.h * K * 0.5 + (((hash(name + i) % 30) / 10) - 1.5) * DPR); x.lineTo(W + 9, H + 9); x.closePath(); };
  const R = canvas(W, H), x = R.getContext('2d'); x.lineJoin = cut === 'wide' ? 'miter' : 'round'; x.miterLimit = 1.7;
  const stroke = (col, px, L = out) => { path(x, L); x.fillStyle = x.strokeStyle = col; x.lineWidth = px * 2 * DPR; x.stroke(); x.fill(); };
  if (band) { const [L, m] = cut === 'torn' ? tear(12.5, hash(name) + 5, 0.4) : [out], px = cut === 'torn' ? 0.5 : grow + band; if (m) stroke(PALE, 0.5, L); stroke(cols[0], px, m || L); if (cols[1]) { x.save(); split(x); x.clip(); stroke(cols[1], px, m || L); x.restore(); } x.globalCompositeOperation = 'source-atop'; toothed(x, W, H, 0.7); x.globalCompositeOperation = 'source-over'; if (cut === 'torn') { x.save(); x.shadowColor = 'rgba(16,14,30,.45)'; x.shadowBlur = 2 * DPR; x.shadowOffsetY = DPR; stroke(pale, 0.5); x.restore(); } }
  stroke(pale, grow); x.globalCompositeOperation = 'source-atop'; if (cut !== 'tight') toothed(x, W, H, 0.5); if (dark) { x.fillStyle = `rgba(23,22,28,${dark})`; x.fillRect(0, 0, W, H); } x.globalCompositeOperation = 'source-over';
  const B = canvas(W, H), y = B.getContext('2d'); y.save(); path(y, inner); y.clip(); y.fillStyle = paper; y.fillRect(0, 0, W, H); if (two) { split(y); y.fillStyle = two; y.fill(); y.strokeStyle = mix(two, '#ffffff', 0.72); y.lineWidth = 2 * DPR; y.stroke(); }
  if (look === 'hand' && !round) wash(y, W, H, (z) => path(z, base), [O, O, p.w * K, p.h * K], tint(name), hash(name)); toothed(y, W, H, look === 'hand' || look === 'edge' ? 0.55 : 0.9); y.imageSmoothingQuality = 'high'; const im = inked(name, ink);
  if (round) { const z = ((round * 1.44 * DPR) / Math.max(P0.w, P0.h)) * (Math.min(P0.w, P0.h) / Math.max(P0.w, P0.h) < 0.6 ? 1.12 : 1), ox = W / 2 - (P0.w * z) / 2, oy = H / 2 - (P0.h * z) / 2; trace(y, P0.cut, z, ox, oy); y.fillStyle = '#fffaf0'; y.globalAlpha = 0.9; y.fill(); y.globalAlpha = 1; y.drawImage(im, ox, oy, P0.w * z, P0.h * z); } else y.drawImage(im, O, O, p.w * K, p.h * K);
  y.restore(); if (dark) { y.globalCompositeOperation = 'source-atop'; y.fillStyle = `rgba(23,22,28,${dark})`; y.fillRect(0, 0, W, H); y.globalCompositeOperation = 'source-over'; }
  const c = canvas(W, H), z = c.getContext('2d'); z.drawImage(R, 0, 0); z.drawImage(B, 0, 0);
  const q = { c, rim: R, body: B, s: shadowOf(c), x: p.pin[0][0] * k + pad, y: p.pin[0][1] * k + pad, w: W / DPR, h: H / DPR, k, p, pad }; if (made.size > 260) made.clear(); made.set(id, q); return q;
}
// One layer of a piece only: 'rim' (the paper under it), 'body' (the print), or 's' (its shadow).
export const layer = (g, q, what, x, y, a = 0, s = 1, fx = 1, alpha = 1) => { if (!q) return; const im = q[what]; g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(a * rad); g.scale(s * fx, s); if (what === 's') g.drawImage(im, -q.x - 20 / DPR, -q.y - 20 / DPR, (im.width / DPR) * 2, (im.height / DPR) * 2); else g.drawImage(im, -q.x, -q.y, im.width / DPR, im.height / DPR); g.restore(); };

// ── what engravers do ──
// Lines from left to right that swell and thin. dark(x, y) says how dark, 0 to 1.
export function ruled(g, x0, y0, w, h, { col = INK, gap = 3.4, wave = 0.8, dark = () => 0.4, seed = 3, step = 7 } = {}) { const r = rng(seed); g.save(); g.fillStyle = col; for (let y = y0 + gap / 2; y < y0 + h; y += gap) { const ph = r() * 6.3, f = 0.02 + r() * 0.02, up = [], dn = []; const flush = () => { if (up.length > 1) { g.beginPath(); up.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); dn.reverse().forEach(([a, b]) => g.lineTo(a, b)); g.fill(); } up.length = dn.length = 0; }; for (let x = x0; x <= x0 + w; x += step) { const d = clamp(dark(x, y) + (r() - 0.5) * 0.12, 0, 0.95), t = d * gap * 0.5, Y = y + Math.sin(x * f + ph) * wave; if (d < 0.05) { flush(); continue; } up.push([x, Y - t]); dn.push([x, Y + t]); } flush(); } g.restore(); }
// Dots, closer where it is darker.
export function stipple(g, n, at, { col = INK, size = 0.75, seed = 5 } = {}) { const r = rng(seed); g.save(); g.fillStyle = col; for (let i = 0; i < n; i++) { const p = at(r); if (!p) continue; g.beginPath(); g.arc(p[0], p[1], size * (0.6 + r() * 0.8), 0, 7); g.fill(); } g.restore(); }
// Short strokes under something that stands: its shadow on the ground.
export function footing(g, x, y, w, { col = INK, seed = 4, h = 9 } = {}) { const r = rng(seed); g.save(); g.strokeStyle = col; g.lineCap = 'round'; for (let i = 0; i < h; i += 2.1) { const l = w * (1 - (i / h) * 0.55), n = 3 + (r() * 3 | 0); for (let j = 0; j < n; j++) { const a = x - l / 2 + ((j + r() * 0.5) / n) * l; g.lineWidth = lerp(1.5, 0.7, i / h) * (0.7 + r() * 0.6); g.beginPath(); g.moveTo(a, y + i + (r() - 0.5)); g.lineTo(a + (l / n) * (0.6 + r() * 0.5), y + i + (r() - 0.5) * 1.2); g.stroke(); } } g.restore(); }
// A whole printed scene in one ink, so that it covers the box. ax, ay: which part of it is kept.
export function scene(g, name, x, y, w, h, { col = INK, ax = 0.5, ay = 0.5, alpha = 1, zoom = 1 } = {}) { const p = PARTS[name], im = inked(name, col); if (!im) return null; const k = Math.max(w / p.w, h / p.h) * zoom, W = p.w * k, H = p.h * k, X = x - (W - w) * ax, Y = y - (H - h) * ay; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.globalAlpha *= alpha; g.imageSmoothingQuality = 'high'; g.drawImage(im, X, Y, W, H); g.restore(); return { X, Y, k }; }
