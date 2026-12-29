// The end of a life, as layers of rock: ten lines grew up from the bottom, nine stopped. Older is lower, as it should be.
import { INK, BONE, POND, f, mix, T, P, line, pic, blob, gut, lump } from './draw.js';
const { sin, cos, PI, sign: sg, abs } = Math;
const ASH = '#1f1720', ROCK = ['#a83e28', '#973521', '#872d1c'], DRY = '#ecdcc0', OLD = '#d9b48f';

export function end(L, { hit }) {
  const { W, H, u } = L; let s = '', w = '', ui = '';
  const top = 210 + 58 * u, base = H - 146 - 22 * u, Y = (v) => mix(base, top, v / 60);
  const wave = (y, k, a = 3) => [...Array(9)].map((_, i) => `${f((i / 8) * (W + 2))} ${f(y + a * sin(i * 1.3 + k))}`).join('L');
  s += P(`M0 0H${W + 2}V${H}H0Z`, ASH);
  ROCK.forEach((c, i) => { s += P(`M${wave(mix(top, base + 6, [0, 0.4, 0.78][i]), i * 2, i ? 5 : 2.5)}L${W + 2} ${H}H0Z`, c); });
  // the ten: height is how strong each was. One gets through
  const lines = [[0.045, 19], [0.12, 50], [0.49, 30], [0.565, 53], [0.64, 24], [0.71, 45], [0.785, 15], [0.865, 99], [0.945, 37]];
  const me = 0.3 * W, ty = Y(41);
  for (const [x, v] of lines) {
    const X = x * W, y = v > 60 ? -20 : Y(v), alive = v > 60, p = [[X, base + 8], [X - 6, mix(base, y, 0.35)], [X + 7, mix(base, y, 0.7)], [X, y]];
    if (alive) { s += P(gut(p, 12, { fa: 16, fl: 12, n: 110, lumps: [[0.2, 3.5, 9], [0.47, 3.5, 9], [0.74, 3.5, 9]] }), POND) + lump(p, 9.5, POND, 6) + lump(p, 9.5, POND, 6, 3); }
    else s += P(gut(p, 8), OLD, 'opacity=".85"') + line(`M${f(X - 9)} ${f(y)}h18`, OLD, 5);
  }
  const q = [[me, base + 8], [me + 8, mix(base, ty, 0.35)], [me - 8, mix(base, ty, 0.7)], [me, ty]];
  s += P(gut(q, 15), DRY);
  // your fossil: the same map, pressed flat, with nothing moving in it
  const R = 66 + 8 * u, fy = ty + R * 0.86, B = []; for (let i = 0; i < 160; i++) { const t = (i / 160) * 2 * PI, C = cos(t), S = sin(t), e = 2 / 2.7, wob = 1 + 0.02 * sin(t * 3 + 1); B.push([me + sg(C) * abs(C) ** e * R * 1.22 * wob, fy + sg(S) * abs(S) ** e * R * 0.9 * wob]); }
  const d = 'M' + B.map((z) => `${f(z[0])} ${f(z[1])}`).join('L') + 'Z', cut = '#6b2114';
  s += `<g transform="rotate(-7 ${f(me)} ${f(fy)})">` + P(d, DRY) + line(d, cut, 2);
  let ties = '', dots = ''; for (let j = 0; j < 160; j += 2.6) { const i = Math.floor(j + 58) % 160, [x, y] = B[i], k = 0.92, m2 = [me + (x - me) * k, fy + (y - fy) * k]; if (j < 84) ties += `M${f(x)} ${f(y)}L${f(m2[0])} ${f(m2[1])}`; else if (j < 142) dots += `M${f(me + (x - me) * 0.95)} ${f(fy + (y - fy) * 0.95)}h.01`; }
  s += line(dots, cut, 2.4);
  s += line(ties, cut, 1.3) + line('M' + [...B, ...B].slice(58, 142).map(([x, y]) => `${f(me + (x - me) * 0.92)} ${f(fy + (y - fy) * 0.92)}`).join('L'), cut, 1.6);
  const K = ['foot', 'skeleton', 'spindle', 'skeleton', null, 'nucleus', 'nucleus'], A = [-25.7, -77, -129, 180, 129, 77, 25.7];
  K.forEach((k, i) => { const a = (A[i] * PI) / 180, x = me + sin(a) * R * 0.8, y = fy - cos(a) * R * 0.56, r = R * 0.2; s += (k ? line(`M${f(x)} ${f(y)}L${f(me)} ${f(fy)}`, OLD, 3) : '') + P(blob(x, y, r, r, i, 0.03), k ? OLD : 'none', `stroke="${cut}" stroke-width="1.3" ${k ? '' : 'stroke-dasharray="2 3"'}`) + (k ? pic(k, x, y, r * 1.5, cut, OLD) : ''); });
  s += P(blob(me, fy, R * 0.2, R * 0.18, 2, 0.04), OLD, `stroke="${cut}" stroke-width="1.3"`) + '</g>';
  // the pond it all came out of, and goes back to
  s += P(`M${wave(base, 1, 3)}L${W + 2} ${H}H0Z`, POND);
  // words
  const z = 60 + 16 * u; w += T(10, 58 + 16 * u, 'The Great', { s: z, w: 700, f: DRY, st: 80 }) + T(10, 112 + 32 * u, 'Dying', { s: z, w: 700, f: DRY, st: 80 });
  w += T(12, 143 + 36 * u, 'Nine in ten species did not make it.', { s: 15 + 1.5 * u, f: DRY }) + T(12, 162 + 39 * u, 'You were in good company.', { s: 15 + 1.5 * u, f: DRY });
  w += T(12, top - 11, 'It asked for 60', { s: 18 + u, w: 700, f: DRY, st: 80 }) + T(W - 82, top - 11, '252 million years ago', { s: 14, f: DRY, st: 80, a: 'end' });
  w += T(me + 6, ty - 15, 'You had 41', { s: 18 + u, w: 700, f: DRY, st: 80, a: 'middle' });
  const y = base + 48 + 6 * u; w += T(12, y, '112', { s: 46 + 4 * u, w: 700, st: 78 }) + T(76 + 5 * u, y - 18, 'genes you keep, and three', { s: 15 + u }) + T(76 + 5 * u, y, 'new pairs for the book', { s: 15 + u });
  const by = H - 74 - 8 * u, bh = 56; s += P(`M12 ${by}H${W - 34}L${W - 12} ${by + bh / 2}L${W - 34} ${by + bh}H12Z`, INK); w += T(W / 2 - 8, by + 36, 'Begin again', { s: 24, w: 700, f: BONE, a: 'middle', st: 85 });
  ui += hit(12, by, W - 24, bh, 'Begin again', 'table');
  return { svg: s + w, ui };
}
