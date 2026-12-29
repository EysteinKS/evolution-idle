// Five pages of a guide. Each is a function of the size of the phone, and draws one picture; the places to touch lie on top of it.
import * as D from './draw.js';
const { INK, PAPER, BLUE, YELLOW, RED, GREY, ICE, SUIT, WASH, lerp, t, box, line, dash, path, circle, arrow, pic, sign, signs, icon, ground, card, rod, lying, blob, fold, foldBack, wide } = D;
const page = document.querySelector('#page');
const hit = (x, y, w, h, label, to = '', more = '') => `<${to ? `a href="#${to}"` : 'button type="button"'} class="hit" aria-label="${label}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" ${more}></${to ? 'a' : 'button'}>`;

// ---- the body, the same on every page
const PARTS = [
  { k: 'foot', name: 'False foot', n: 7, s: 'TB', d: 3, e: 13, x: .125, y: .53, out: 180 },
  { k: 'skeleton', name: 'Skeleton', n: 9, s: 'T', d: 3, e: 15, x: .315, y: .27, out: 245 },
  { k: 'spindle', name: 'Spindle', n: 4, s: 'CT', d: 5, e: 8, x: .54, y: .265, out: 270 },
  { k: 'skeleton', name: 'Skeleton', n: 9, s: 'T', d: 5, e: 15, x: .765, y: .27, out: 300 },
  null,
  { k: 'nucleus', name: 'Nucleus', n: 7, s: 'C', d: 5, e: 7, x: .675, y: .79, out: 75 },
  { k: 'nucleus', name: 'Nucleus', n: 11, s: 'C', d: 5, e: 10, x: .375, y: .785, out: 100 }];
const EMPTY = { x: .885, y: .61 };
const SHAPE = [[.03, .3], [.14, .1], [.3, .015], [.46, .035], [.6, 0], [.8, .02], [.95, .16], [.985, .42], [.995, .7], [.9, .91], [.74, .975], [.52, 1], [.3, .985], [.12, .89], [.015, .72], [0, .5]];
const at = (B, p) => [B.x + p.x * B.w, B.y + p.y * B.h];
const radius = (n, z) => (22 + 1.3 * n) * z;
const cell = (B, fill, more = '') => path(blob(SHAPE.map(([x, y]) => [B.x + x * B.w, B.y + y * B.h])), fill, more);

// A link is a vessel, and carries the sign that made it.
const vessel = (a, b, s, z = 1) => {
  const [x1, y1] = a, [x2, y2] = b, L = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / L, dy = (y2 - y1) / L;
  let o = line(x1, y1, x2, y2, 13 * z, SUIT[s]), d = '';
  if (s === 'T') { for (let i = 0; i <= L; i++) { const q = Math.sin(i / 14 * Math.PI * 2) * 3 * z; d += `${i ? 'L' : 'M'}${(x1 + dx * i - dy * q).toFixed(1)} ${(y1 + dy * i + dx * q).toFixed(1)}`; } o += path(d, 'none', `stroke="${INK}" stroke-width="${2 * z}"`) + path(d, 'none', `class="flow" stroke="${PAPER}" stroke-width="${5 * z}" stroke-linecap="round" stroke-dasharray="0 42"`); }
  else for (let i = 7; i < L; i += 14) { const X = x1 + dx * i, Y = y1 + dy * i, q = 4 * z; o += path(`M${X} ${Y - q}L${X + q} ${Y}L${X} ${Y + q}L${X - q} ${Y}Z`, INK); }
  if (s !== 'T') o += line(x1, y1, x2, y2, 5 * z, PAPER, 'class="flow" stroke-linecap="round" stroke-dasharray="0 42"');
  return o;
};
const disc = (x, y, r, p) => {
  const f = Math.max(18, r * .58), sz = f * .56, w = wide(String(p.n), f, 'b'), a = r * 1.2, by = y - r * .4, sy = by - f * .36 - sz / 2;
  // two signs stand on either side of the number, one stands behind it
  const nx = p.s.length > 1 ? x - w / 2 : x - (w + 3 + sz) / 2;
  return ground(x, y, r, p.s) + pic(p.k, x - a / 2, y - r * .33, a, WASH[p.s[0]], { pen: 2.3 }) + t(nx, by, f, p.n, 'b k')
    + (p.s.length > 1 ? sign(p.s[0], nx - sz - 2.5, sy + 1.5, sz) + sign(p.s[1], nx + w + 2.5, sy + 1.5, sz) : sign(p.s, nx + w + 3, sy, sz));
};
const pips = (x, y, r, n, out, z) => { let o = ''; for (let i = 0; i < 5; i++) { const a = (out + (i - 2) * 17 / z * (34 / r)) * Math.PI / 180, X = x + Math.cos(a) * (r + 7 * z), Y = y + Math.sin(a) * (r + 7 * z); o += circle(X, Y, 2.7 * z, i < n ? PAPER : 'none', `stroke="${PAPER}" stroke-width="1.3"`); } return o; };

// ---- 1. a turn in the cell
function table(W, H) {
  const k = Math.min(1.35, Math.max(0, (H - 640) / 204)), m = 12;
  let o = '', hits = '';

  // what you have
  const hy = lerp(33, 44, k), hs = lerp(34, 42, k), ew = wide('126', hs, 'n'), gx = W - 66;
  o += icon('energy', m - 4, hy - hs * .76, hs * .8) + t(m + hs * .72, hy, hs, '126', 'n') + t(m + hs * .72 + ew + 7, hy, 15, '+68 a turn', 'b');
  o += t(gx - 11, hy - 16, 14, 'Turn 14, age 3', 'b', { a: 'r' }) + t(gx - 11, hy, 13, 'ends in 2 turns', '', { a: 'r' });
  o += box(gx, 0, 66, hy + 8, INK) + icon('gene', gx + 6, hy - 24, 20, PAPER) + t(gx + 29, hy - 6, 20, '41', 'n', { c: PAPER });
  hits += hit(gx, 0, 66, Math.max(46, hy + 8), '41 genes. Look at this run', 'run');

  // who is out there, drawn to scale beside the card you hold
  const u = Math.min(lerp(6.4, 8.8, k), (W - 24 - 149) / 30), base = hy + lerp(13, 24, k) + 12 * u, ns = lerp(22, 27, k);
  const them = [
    { k: 'hungry', n: 12, s: 'B', name: 'Something hungry', does: 'eats 10% a turn', wash: BLUE, b: [1, 45], l: 4, res: '6 short', go: 'meet' },
    { k: 'cold', n: 10, s: 'F', name: 'Cold', does: '', wash: ICE, b: [3, 45], l: 5, bonus: 4, res: '6 and 4 for its sign: just wins' },
    { k: 'stranger', n: 8, s: 'T', name: 'A lost stranger', does: 'has a gift', wash: YELLOW, b: [5, 45], l: 9, res: '2 short' }];
  const free = (W - 2 * m - 30 * u - 141) / 2; let x = m;
  o += line(0, base + 1, W, base + 1, 2);
  for (const e of them) {
    const h = e.n * u, sc = h / (e.b[1] - e.b[0]), off = { hungry: 52, cold: 51, stranger: 38 }[e.k], w = off + h, y1 = base + lerp(17, 20, k);
    o += rod(x + 1, base, u, e.n, { own: 6, bonus: e.bonus || 0, c2: WASH.F });
    o += pic(e.k, x + off - e.l * sc, base - h - e.b[0] * sc, 48 * sc, e.wash, { pen: lerp(2.6, 3.2, k) });
    o += t(x + 13, base - h + ns * .76, ns, e.n, 'n') + sign(e.s, x + 14, base - h + ns * .76 + 5, 14);
    o += t(x, y1, lerp(13, 14, k), e.name, 'b') + (e.does ? t(x, y1 + 34, 13, e.does) : t(x, y1 + 34, 13, 'halves') + sign('F', x + 43, y1 + 23, 12));
    if (e.bonus) o += box(x, y1 + 4, 70, 17, SUIT.F) + t(x + 6, y1 + 17, 13, 'just wins', 'b') + t(x + 29, base - h + ns * .76 + 17, 13, '+4', 'b');
    else o += t(x, y1 + 17, 13, `<tspan class="b">${e.res}</tspan>`);
    hits += hit(x - 4, base - 12 * u, w + 4, 12 * u + 60, `${e.name} ${e.n}. ${e.res}`, e.go);
    x += w + free;
  }
  const encEnd = base + lerp(17, 20, k) + 40;

  const F = lerp(112, 118, k), handTop = H - lerp(142, 172, k);
  const actH = lerp(48, 60, k), actTop = handTop - actH - lerp(6, 16, k);
  const growH = 30, B = { x: 6, y: encEnd + lerp(6, 14, k), w: W - 12 }; B.h = actTop - growH - lerp(8, 16, k) - B.y;
  o += body(B, k, (i, X, Y, r) => { hits += i === 4 ? hit(X - r, Y - r, 2 * r, 2 * r, 'An empty place. The Enzyme would earn 6 here') : hit(X - r, Y - r, 2 * r, 2 * r, `${PARTS[i].name} ${PARTS[i].n}, earns ${PARTS[i].e}`, i === 2 ? 'part' : ''); });

  // how far it has grown
  const gy = B.y + B.h + lerp(21, 26, k), gw = W - 2 * m;
  o += t(m, gy, 16, 'Crowded cell', 'n') + t(m + wide('Crowded cell', 16, 'n') + 7, gy, 14, '292', 'b') + t(W - m, gy, 13, '<tspan class="b">500</tspan> a gift, a new action', '', { a: 'r' });
  o += lying(m, gy + 6, gw / 500, 500, 292, { h: 6, step: 50 });

  // what you can do, and the sign it asks for
  const q = lerp(36, 42, k), mid = actTop + actH / 2, y = mid - q / 2;
  const say = (tx, a, b2, c) => t(tx, c ? mid - 9 : mid - 1, 15, a, 'n') + t(tx, c ? mid + 6 : mid + 15, c ? 14 : 13, b2, c ? 'b' : '') + (c ? t(tx, mid + 20, 13, c) : '');
  const slot = [100, 88, 88], gap = (W - 2 * m - 276 - q) / 3, ax = [m, m + 100 + gap, m + 188 + 2 * gap, W - m - q];
  o += hole('F', ax[0], y, q, SUIT.F) + say(ax[0] + q + 6, 'Eat', '+18 now', '3 turns');
  o += hole('B', ax[1], y, q) + say(ax[1] + q + 6, 'Store', 'a Bag');
  o += box(ax[2], y - 2, q * .82, q + 4, SUIT.T) + t(ax[2] + 3, y + 12, 15, '5', 'n') + pic('fibre', ax[2] + q * .13, y + q * .3, q * .68, WASH.T, { pen: 2 }) + say(ax[2] + q * .82 + 6, 'Drift', '4 to go');
  o += circle(ax[3] + q / 2, mid, q / 2 - 1, 'none', `stroke="${INK}" stroke-width="1.6" stroke-dasharray="2 5"`) + t(ax[3] + q / 2, mid + 5, 13, '500', '', { a: 'm' });
  ['Eat with the Enzyme: 18 energy now, for 3 turns', 'Store asks for a Bag', 'Drift: Fibre 5 is at work, 4 turns left', 'A new action, at 500 growth'].forEach((l, i) => { hits += hit(ax[i], actTop, i < 3 ? slot[i] : Math.max(44, q), Math.max(44, actH), l); });

  // your hand
  const cw = lerp(82, 94, k), ch = lerp(108, 130, k), sw = lerp(62, 68, k), sh = lerp(80, 94, k), nb = H - 9, cy0 = nb - 18 - ch;
  o += card(m, cy0, cw, ch, 'enzyme', 'F', 6, { pen: 3 }) + t(m, nb, 14, 'Enzyme', 'b');
  o += t(m + cw + 9, cy0 + 8, 14, 'Cuts food into', 'v') + t(m + cw + 9, cy0 + 23, 14, 'smaller food.', 'v');
  hits += hit(m, cy0, cw, ch + 20, 'Enzyme 6, chosen');
  let hx = m + cw + 9;
  for (const [kk, s, n, name] of [['bubble', 'B', 4, 'Bubble'], ['ribosome', 'C', 5, 'Ribosome']]) {
    o += card(hx, nb - 18 - sh, sw, sh, kk, s, n, { pen: 2.4 }) + t(hx, nb, 13, name);
    hits += hit(hx, nb - 18 - sh, sw, sh + 20, `${name} ${n}`);
    hx += sw + 7;
  }
  // the deck: fourteen edges, five of them still to come
  const dx = W - 84, dy = H - F - lerp(28, 42, k);
  o += t(dx, dy, 15, 'Draw', 'n') + icon('energy', dx + 45, dy - 12, 15) + t(dx + 60, dy, 15, '8', 'n');
  for (let i = 0; i < 14; i++) o += box(dx + i * 5.2, dy + 7, 3.2, 13, i < 5 ? INK : GREY);
  hits += hit(dx - 6, dy - 17, 86, 45, 'Draw a card for 8 energy. 5 of 14 left');
  o += fold(W, H, F, { under: YELLOW }) + t(W - F + 9, H - F + 21, 15, 'End turn', 'n', { c: PAPER }) + t(W - F + 9, H - F + 47, 23, '+68', 'n', { c: PAPER }) + t(W - 9, H - 10, 17, '15', 'n', { a: 'r' });
  hits += hit(W - F, H - F, F, F, 'End turn, plus 68 energy');
  return [o, hits];
}

// The whole body: a black shape that shows its inside.
function body(B, k, touch) {
  const z = Math.min(1.26, Math.max(.84, Math.min(B.w / 348, B.h / 212)));
  let o = cell(B, 'none', `stroke="${INK}" stroke-width="9"`) + cell(B, INK, `stroke="${PAPER}" stroke-width="6"`) + cell(B, INK);
  const P = PARTS.map((p) => at(B, p || EMPTY));
  for (const [a, b] of [[3, 4], [4, 5], [6, 0]]) o += line(...P[a], ...P[b], 1.6, '#8d8b96', 'stroke-dasharray="2 5"');
  for (const [a, b, s] of [[0, 1, 'T'], [1, 2, 'T'], [2, 3, 'T'], [5, 6, 'C']]) o += vessel(P[a], P[b], s, z);
  PARTS.forEach((p, i) => {
    const [X, Y] = P[i], r = p ? radius(p.n, z) : 31 * z;
    if (!p) o += circle(X, Y, r, INK) + circle(X, Y, r, 'none', `stroke="${SUIT.F}" stroke-width="2" stroke-dasharray="6 5"`) + t(X, Y + 9, 26, '+6', 'n', { a: 'm', c: SUIT.F });
    else {
      o += disc(X, Y, r, p, z) + pips(X, Y, r, p.d, p.out, z);
      o += i === 0 ? t(X + r + 5, Y + 12, 15, `+${p.e}`, 'b', { c: PAPER }) : i === 6 ? t(X - r - 4, Y - 4, 15, `+${p.e}`, 'b', { a: 'r', c: PAPER }) : t(X, p.y < .5 ? Y + r + 15 : Y - r - 5, 15, `+${p.e}`, 'b', { a: 'm', c: PAPER });
    }
    touch(i, X, Y, Math.max(22, r));
  });
  // the pair nobody has tried
  const [sx, sy] = P[2], qy = sy - radius(4, z) - 13 * z - 26;
  o += box(sx - 33, qy, 66, 18, SUIT.F) + path(`M${sx - 6} ${qy + 17}h12l-6 8z`, SUIT.F) + t(sx - 27, qy + 14.5, 16, '?', 'n') + t(sx - 14, qy + 13.5, 13, '3 ways', 'b');
  // the chains, and what they add
  const cy = P[2][1] + radius(4, z) + 31 + 24 * Math.max(0, z - .86);
  o += t(P[2][0] + (z < .95 ? 4 : 14), cy, z < .95 ? 13 : 14, '4 linked: +6 each', 'b', { c: SUIT.T, a: 'm' }) + t((P[5][0] + P[6][0]) / 2 + 3, P[5][1] + 34 * z, 14, '+2 each', 'b', { c: SUIT.C, a: 'm' });
  return o;
}
// The hole an action leaves for a card: its sign, large.
const hole = (s, x, y, q, fill) => s === 'F' ? path(`M${x + q / 2} ${y + 1}L${x + q - 1} ${y + q - 2}H${x + 1}Z`, fill || INK, `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"`)
  : circle(x + q / 2, y + q / 2, q * .36, 'none', `stroke="${INK}" stroke-width="${q * .24}"`);
// The ground of a card that lies down.
const ground2 = (x, y, w, h, s) => box(x, y, w, h, SUIT[s[0]]) + (s[1] ? path(`M${x + w} ${y}V${y + h}H${x}Z`, SUIT[s[1]]) : '');
// The way back is always the lower left corner, the way on the lower right.
const back = (W, H, s, label = 'Back', flap = GREY, under = INK) => foldBack(W, H, s, { flap, under }) + t(s - 7, H - s + 18, 14, label, 'n', { a: 'r' }) + t(7, H - 8, 14, '14', 'n', { c: PAPER });

// ---- 2. a card over a part: a key with two questions
function part(W, H, { part: pick }) {
  const k = Math.min(1.35, Math.max(0, (H - 640) / 204)), m = 12, S = lerp(62, 70, k);
  let o = '', hits = '';
  // the figure: the whole, and the piece it is about. On a tall phone the piece hangs lower
  const tall = H > 740, top = lerp(28, 40, k), fy = lerp(44, 58, k), R = tall ? Math.min(76, (W - 24) / 4.8) : 50, B = { x: 10, y: fy + (tall ? 0 : 5), w: tall ? 172 : 138 };
  B.h = B.w * .67;
  const fh = tall ? B.h + 2 * R - 12 : 104;
  o += t(m, top, lerp(21, 25, k), 'Enzyme over Spindle', 'n');
  const P = PARTS.map((p) => at(B, p || EMPTY)), z = B.w / 348;
  const cx = W - m - R * 2.52, cy = fy + fh - R, [sx, sy] = P[2], rs = 15 * z / .4;
  const dd = Math.hypot(cx - sx, cy - sy), th = Math.atan2(cy - sy, cx - sx), al = Math.acos((rs - R) / dd);
  o += cell(B, INK);
  for (const [a, b, s] of [[0, 1, 'T'], [1, 2, 'T'], [2, 3, 'T'], [5, 6, 'C']]) o += line(...P[a], ...P[b], 12 * z, SUIT[s]);
  PARTS.forEach((p, i) => { o += p ? ground(...P[i], radius(p.n, z), p.s) : circle(...P[i], 28 * z, 'none', `stroke="${PAPER}" stroke-width="1.2" stroke-dasharray="3 3"`); });
  o += circle(sx, sy, rs, 'none', `stroke="${PAPER}" stroke-width="1.6"`);
  o += circle(cx, cy, R + 5, PAPER);
  for (const g of [th - al, th + al]) o += dash(sx + rs * Math.cos(g), sy + rs * Math.sin(g), cx + R * Math.cos(g), cy + R * Math.sin(g), '#8d8b96');
  const ex = cx + R * 1.52, a = R * 1.15, ts = lerp(22, 26, k);
  o += ground(cx, cy, R, 'CT') + circle(ex, cy, R, SUIT.F, 'class="over"') + pic('spindle', cx - a * .62, cy - a * .32, a * .98, WASH.C, { pen: 2.8 }) + pic('enzyme', ex - a * .42, cy - a * .32, a * .98, WASH.F, { pen: 2.8 });
  o += t(cx - R * .5, cy - R * .42, ts, '4', 'n') + signs('CT', cx - R * .5 + ts * .8, cy - R * .42 - ts * .6, ts * .55) + t(ex - R * .1, cy - R * .42, ts, '6', 'n') + sign('F', ex - R * .1 + ts * .8, cy - R * .42 - ts * .6, ts * .55);

  // the key
  const g = 6, w = (W - 2 * m - 2 * g) / 3, X = [m, m + w + g, m + 2 * (w + g)], y1 = fy + fh + lerp(18, 20, k), y2 = y1 + lerp(108, 118, k), y3 = H - S + 8;
  const swap = pick < 2;
  const col = (on) => on ? PAPER : INK;
  // the way you have chosen is printed in black, down to the button
  o += swap ? box(m, y1, 2 * w + g, y2 - y1, INK) + box(X[pick], y2 - 1, w, y3 - y2 + 1, INK) : box(X[2], y1, w, y3 - y1, INK);
  const chain = (x, y, list, r, step, c) => {
    let q = '';
    list.forEach(([, , l], i) => { if (l) q += line(x + i * step, y, x + (i + 1) * step, y, 6, SUIT.T); else if (i < list.length - 1) q += line(x + i * step + r, y, x + (i + 1) * step - r, y, 1.6, c, 'stroke-dasharray="2 4"'); });
    list.forEach(([n, s], i) => { q += (s ? ground(x + i * step, y, r, s) : circle(x + i * step, y, r, c === PAPER ? INK : PAPER, `stroke="${c}" stroke-width="1.6" stroke-dasharray="3 3"`)) + t(x + i * step, y + 5, 14, n, 'b k', { a: 'm', c: s ? INK : c }); });
    return q;
  };
  const head = (x, no, name, delta, now, c) => t(x, y1 + 21, 17, name, 'n', { c }) + t(x, y2 - 9, 26, delta, 'n', { c }) + t(x + wide(delta, 26, 'n') + 7, y2 - 9, 13, now, '', { c });
  o += head(X[0] + 8, 1, 'Swap them', '−16', 'a turn, 68 to 52', col(swap)) + chain(X[0] + 24, y1 + lerp(48, 54, k), [[7, 'TB', 1], [9, 'T'], [6, 'F'], [9, 'T']], 14, (2 * w - 60) / 3, col(swap));
  o += head(X[2] + 8, 2, 'Combine', '+1', '68 to 69', col(!swap)) + chain(X[2] + 16, y1 + lerp(48, 54, k), [[7, 'TB', 1], [9, 'T', 1], ['?', '', 1], [9, 'T']], 11.5, (w - 32) / 3, col(!swap));
  // for good, and what comes back
  const vh = lerp(46, 60, k), yb = y3 - vh - lerp(30, 34, k), room = yb - y2 - 24 - 80, ph = Math.min(room - 8, lerp(88, 108, k)), pw = ph * .78, py = y2 + 28 + Math.max(0, (room - ph) / 3);
  const ends = [
    ['and send it up', (x, y, h, c) => card(x, y, pw, h, 'eggs', 'CT', ''), '+19 growth', ['292 to 311.', 'Eggs for the', 'creature'], 'gene', 'C', 2, 'Snippet'],
    ['and copy', (x, y, h, c) => box(x + 8, y - 7, pw, h, SUIT.T) + box(x - 2, y - 2, pw + 4, h + 4, c === PAPER ? INK : PAPER) + card(x, y, pw, h, 'skeleton', 'T', 9), '+1 Skeleton', ['A copy of the 9,', 'in your deck'], 'spindle', 'CT', 4, 'Spindle'],
    ['and see', (x, y, h, c) => t(x - 2, y + h * .95, h * 1.2, '?', 'n', { c }), 'Never tried', ['At worst, the', 'Spindle grows', 'by 1'], 'enzyme', 'F', 3, 'Enzyme']];
  ends.forEach(([v, draw, a, b, bk, bs, bn, name], i) => {
    const c = col(pick === i), x = X[i] + 8;
    if (pick !== i) o += line(X[i] + .8, y2, X[i] + .8, y3 - 8, 1.6);
    o += t(x, y2 + 16, W < 380 ? 13 : 14, v, 'v', { c }) + draw(x, py, ph, c) + t(x, py + ph + 20, 14, a, 'b', { c }) + b.map((l, j) => t(x, py + ph + 36 + j * 16, 13, l, '', { c })).join('');
    o += icon('comes', x - 3, yb, 17, c) + t(x + 16, yb + 13, 13, name, 'b', { c }) + ground2(x, yb + 20, w - 16, vh, bs) + t(x + 7, yb + 20 + vh * .7, vh * .62, bn, 'n') + pic(bk, x + w - 16 - vh * .96, yb + 20 + vh * .06, vh * .88, WASH[bs[0]], { pen: 2.4 });
    hits += hit(X[i], i < 2 ? y2 : y1, w, y3 - (i < 2 ? y2 : y1) - 10, ['Swap and send it up', 'Swap and copy', 'Combine'][i], '', `data-pick="part:${i}" aria-pressed="${pick === i}"`);
  });
  const bx = S;
  o += path(`M${bx} ${y3 - 1}H${W}V${H}H${bx}Z`, INK) + t(W - 18, H - S / 2 + 12, 21, ['Swap, send it up', 'Swap, and copy', 'Combine them'][pick], 'n', { c: PAPER, a: 'r' });
  hits += hit(bx, y3, W - bx, H - y3, ['Swap, and send it up', 'Swap, and copy', 'Combine them'][pick], 'table');
  o += back(W, H, S); hits += hit(0, H - S, S, S, 'Back to the table', 'table');
  return [o, hits];
}

// ---- 3. somebody comes: measured against what you hold
const HUNGRY = 'M4 26C4 12 15 4 28 5s19 13 16 23-13 16-23 15S4 38 4 26z';
function meet(W, H, { meet: pick }) {
  const k = Math.min(1.35, Math.max(0, (H - 640) / 204)), m = 12, S = lerp(62, 70, k);
  let o = '', hits = '';
  const top = lerp(34, 44, k);
  o += t(m, top, lerp(31, 34, k), 'Something hungry', 'n') ;
  o += t(m, top + 21, 14, 'A bigger cell. It has seen you too.', 'v');
  const u = Math.min((W - 2 * m - 26) / 18.2, lerp(16.6, 20, k)), base = top + lerp(38, 46, k) + 12 * u, sc = 12 * u / 41;
  o += box(0, base, W, 2, INK) + rod(m, base, u, 12, { w: 10, own: 6 });
  const ex = m + 18, es = 6 * u;
  o += card(ex, base - es, es, es, 'enzyme', 'F', 6, { size: 30, pen: 3.6 });
  o += `<rect x="${ex + 1}" y="${base - es - 4 * u}" width="${es - 2}" height="${4 * u - 2}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-dasharray="5 5"/>`;
  o += t(ex + 9, base - es - 4 * u + 20, 13, 'With a') + sign('B', ex + 53, base - es - 4 * u + 9, 13) + t(ex + 9, base - es - 4 * u + 36, 13, '4 higher.', 'b') + t(ex + 9, base - es - 4 * u + 52, 13, 'It has none.');
  const hx = W - m - 41.5 * sc - 2;
  o += pic('hungry', hx - 3 * sc, base - 44.5 * sc, 48 * sc, PAPER, { pen: 4.4 });
  o += t(m + 17, base - 12 * u + 27, 36, '12', 'n') + sign('B', m + 18 + wide('12', 36, 'n') + 5, base - 12 * u + 11, 16);
  // the marks that decide
  const ly = base + lerp(20, 24, k);
  o += t(m, ly, 13, 'eats', '') + icon('energy', m + 28, ly - 12, 15) + t(m + 43, ly, 13, '7 when the turn ends', 'b') + arrow(m + 172, ly - 5, hx + 12 * sc, base - 8 * sc);
  o += t(W - m, ly, 13, 'grows in 2 turns', 'b', { a: 'r' }) + arrow(W - m - 30, ly - 12, W - m - 30 - 12, base - 26);

  // two ways, to the same scale
  const g = 8, w = (W - 2 * m - g) / 2, X = [m, m + w + g], y1 = ly + lerp(12, 20, k), y3 = H - S + 8, u2 = lerp(5, 7.6, k), bh = lerp(50, 82, k), nt = lerp(34, 46, k);
  o += box(X[pick], y1, w, y3 - y1 + 1, INK);
  const ways = [['Wear it down', 6, ['It shrinks, and stays.'], 5], ['Feed it', 18, ['Beat it later: a card,', 'more energy, and +4', 'on the winner.'], 3]];
  ways.forEach(([name, n, say, back], i) => {
    const c = pick === i ? PAPER : INK, x = X[i] + 10, fb = y1 + 24 + nt + lerp(12, 22, k) + 18 * u2, s2 = n * u2 / 41, s1 = 12 * u2 / 41, yb = y3 - bh - lerp(14, 16, k);
    const ghost = `<g transform="translate(${x - 4 * s1} ${fb - 45 * s1}) scale(${s1})">${path(HUNGRY, 'none', `stroke="${i ? INK : c}" stroke-width="${1.6 / s1}" stroke-dasharray="${4 / s1} ${4 / s1}"`)}</g>`;
    o += t(x, y1 + 23, 18, name, 'n', { c }) + t(x - 1, y1 + 24 + nt * .95, nt, n, 'n', { c }) + t(x + wide(String(n), nt, 'n') + 7, y1 + 24 + nt * .95, 13, 'was 12', '', { c });
    o += (i ? '' : ghost) + pic('hungry', x - 4 * s2, fb - 45 * s2, 48 * s2, pick === i ? BLUE : PAPER, { pen: 2.8 }) + (i ? ghost : '');
    o += say.map((l, j) => t(x, fb + 19 + j * 16, 13, l, '', { c })).join('');
    o += card(x, yb, bh * .8, bh, 'enzyme', 'F', back, { pen: 2.4 }) + t(x + bh * .8 + 9, yb + 14, 13, 'comes back', 'b', { c }) + t(x + bh * .8 + 9, yb + 30, 13, 'to your hand', '', { c });
    hits += hit(X[i], y1, w, y3 - y1 - 6, name, '', `data-pick="meet:${i}" aria-pressed="${pick === i}"`);
  });
  const bx = S;
  o += box(bx, y3, W - bx, H - y3, INK) + t(W - 18, H - S / 2 + 12, 21, ways[pick][0], 'n', { c: PAPER, a: 'r' });
  hits += hit(bx, y3, W - bx, H - y3, ways[pick][0], 'table');
  o += back(W, H, S, 'Back', PAPER); hits += hit(0, H - S, S, S, 'Back to the table', 'table');
  return [o, hits];
}

// Pairs that were found: two inks printed over each other, on a white spot.
const pairs = (x, y, r, list) => `<g style="isolation:isolate">${list.map(([a, b], i) => { const X = x + r + i * r * 3.6, X2 = X + r * 1.15; return circle(X, y + r, r, PAPER) + circle(X2, y + r, r, PAPER) + circle(X, y + r, r, SUIT[a]) + circle(X2, y + r, r, SUIT[b], 'class="over"'); }).join('')}</g>`;

// ---- 4. this run: is it worth going on?
const GENES = [0, 0, 1, 2, 4, 6, 9, 12, 16, 21, 27, 33, 38, 41];
function run(W, H) {
  const k = Math.min(1.35, Math.max(0, (H - 640) / 204)), m = 12, S = lerp(84, 92, k), tab = 56, R = W - tab - 12, E = W - m;
  let o = '', hits = '', y = lerp(18, 26, k);
  o += t(m, y, 13, '<tspan class="b">Crowded cell</tspan>, turn 14, age 3');
  y += lerp(31, 38, k);
  o += t(m, y, lerp(27, 32, k), 'Worth going on?', 'n');
  y += lerp(21, 25, k);
  o += t(m, y, 14, '<tspan class="b">Barely.</tspan> 6 genes a turn at your best, 3 now.');
  // genes a turn, as a guide shows the months in which a bird is seen
  const gain = GENES.map((v, i) => v - (GENES[i - 1] || 0)), dx = (E - m) / 23, f = lerp(8.6, 14, k), ax = y + 3 * f + lerp(16, 24, k), X = (n) => m + (n - .5) * dx;
  const up = gain.map((v, i) => [X(i + 1), ax - Math.max(.7, v * f / 2)]), join = (q) => q.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L');
  o += path(`M${m} ${ax}L${join(up)}L${join(up.map(([a, b]) => [a, 2 * ax - b]).reverse())}Z`, INK);
  o += line(X(14), ax, X(23) - 10, ax, 2, INK, 'stroke-dasharray="2 5"') + line(X(14) + 1, ax - 3.2 * f, X(14) + 1, ax + 3 * f + 6, 2);
  const low = ax + 3 * f + 20;
  o += t(X(10.5), ax + 6, 16, '6', 'n', { a: 'm', c: PAPER }) + t(X(13.3), ax + 5, 14, '3', 'n', { a: 'm', c: PAPER }) + t(m, low, 13, 'genes a turn') + t(X(14) + 3, low, 13, 'now', 'b', { a: 'm' });
  o += icon('gift', X(23) - 11, ax - 12, 24) + t(E, low, 13, 'in 9 turns', 'b', { a: 'r' });
  o += t(m, low + 21, 13, '<tspan class="b">In reach:</tspan> 500 growth, a gift, a fourth action.');
  o += t(m, low + 38, 13, '<tspan class="b">Not in reach:</tspan> a creature, in this life.');
  // what you would keep
  const dh = lerp(54, 66, k), dy = H - S - dh - lerp(8, 14, k), big = lerp(58, 84, k), pr = lerp(12, 15, k);
  const g = Math.max(8, (dy - (low + 38) - big - 34 - 42 - 2 * pr) / 5);
  y = low + 38 + g;
  o += line(0, y, W, y, 1.6);
  const by = y + g * .5 + big * .8, bw = wide('41', big, 'n'), ru = (R - m) / 118;
  o += t(m - 2, by, big, '41', 'n') + t(m + bw + 8, by - 20, 15, 'genes to keep,', 'b') + t(m + bw + 8, by - 1, 15, 'if you stop here', 'b');
  o += lying(m, by + 11, ru, 118, 41, { h: 10, step: 10 }) + t(m, by + 37, 13, '33 growth, 8 goals') + t(R, by + 37, 13, '<tspan class="b">118</tspan> your best', '', { a: 'r' });
  y = by + 37 + g * .9;
  o += line(0, y, R, y, 1.6);
  o += t(m, y + g * .3 + 16, 13, '<tspan class="b">Crowded pond:</tspan> the world draws two cards.') + t(m, y + g * .3 + 34, 14, 'Everybody is somebody’s lunch.', 'v');
  y += g * .3 + 34 + g * .8;
  o += pairs(m, y, pr, ['FB', 'TC', 'CB', 'FT']) + t(m + pr * 14.4 + 4, y + pr + 5, 14, '4 new pairs', 'b');
  // two doors
  const dw = (R - m - 8) / 2;
  o += box(m, dy, dw, dh, PAPER) + t(m + 9, dy + 22, 15, 'Your decks', 'n') + t(m + dw - 9, dy + 22, 14, '14', 'b', { a: 'r' });
  for (let i = 0; i < 14; i++) o += box(m + 9 + i * 7, dy + 31, 4.6, dh - 41, i < 6 ? INK : i === 6 ? SUIT.T : GREY);
  o += box(m + dw + 8, dy, dw, dh, PAPER) + t(m + dw + 17, dy + 22, 15, 'How it works', 'n') + t(m + dw + 17, dy + 41, 14, 'Briefly.', 'v');
  hits += hit(m, dy, dw, dh, 'Your decks: 14 cards, 6 in the body, 1 at work') + hit(m + dw + 8, dy, dw, dh, 'How it works');
  // the other places are thumb tabs
  const th = lerp(68, 84, k), t0 = dy + dh - 3 * th - 8;
  [['tree', 'Trees', SUIT.B], ['goal', 'Goals', BLUE], ['fossil', 'Shelf', SUIT.T]].forEach(([g, n, c], i) => {
    const ty = t0 + i * (th + 4);
    o += box(W - tab, ty, tab, th, INK) + icon(g, W - tab + 15, ty + th / 2 - 25, 26, PAPER) + t(W - tab / 2, ty + th / 2 + 19, 14, n, 'b', { a: 'm', c: PAPER });
    hits += hit(W - tab, ty, tab, th, n);
  });
  o += box(S, H - S + 12, W - S, S - 12, INK) + t(W - 16, H - S / 2 + 6, 22, 'Start over', 'n', { a: 'r', c: PAPER }) + t(W - 16, H - S / 2 + 26, 13, 'with 41 genes', '', { a: 'r', c: PAPER });
  hits += hit(S, H - S + 12, W - S, S - 12, 'Start over with 41 genes', 'end');
  o += foldBack(W, H, S, { flap: PAPER, under: INK }) + t(S - 8, H - S + 22, 17, 'Go on', 'n', { a: 'r' }) + t(8, H - 9, 16, '14', 'n', { c: PAPER });
  hits += hit(0, H - S, S, S, 'Go on: back to turn 14', 'table');
  return [o, hits];
}

// ---- 5. the end: a layer in the ground, 60 deep. You were 41
function end(W, H) {
  const k = Math.min(1.35, Math.max(0, (H - 640) / 204)), m = 12, F = lerp(136, 160, k);
  let o = '', hits = '';
  const y60 = lerp(142, 186, k), v = lerp(5.15, 6.7, k), y0 = y60 + 60 * v, y41 = y0 - 41 * v, big = lerp(47, 54, k);
  o += circle(W - 66, y60, lerp(56, 72, k), '#c9331f');
  o += t(m - 2, lerp(46, 60, k), big, 'The Great', 'n') + t(m - 2, lerp(46, 60, k) + big * .95, big, 'Dying', 'n');
  o += t(m + wide('Dying', big, 'n') + 12, lerp(46, 60, k) + big * .95 - 17, 13, '252 million', 'b') + t(m + wide('Dying', big, 'n') + 12, lerp(46, 60, k) + big * .95 - 1, 13, 'years ago', 'b');
  o += t(m - 1, y60 - 9, lerp(30, 38, k), '60', 'n') + t(m + wide('60', lerp(30, 38, k), 'n') + 6, y60 - 9, 14, 'is what it asked for', 'b');
  o += pic('burrow', W - 90, y60 - 46, 48, PAPER, { pen: 2.2 });
  o += box(0, y60, W, y0 - y60, INK);
  for (const [d, dd2] of [[56.5, 3], [45, 1.6], [33, 4], [21, 1.6], [12, 5]]) o += box(0, y0 - d * v, W, dd2 * v, '#26242d');
  // nine of ten
  const nine = ['fins', 'reef', 'shell', 'cilia', 'toxic', 'jaws', 'many', 'flagellum', 'bones'], nw = (W - 34 - m) / 9;
  nine.forEach((q, i) => { o += pic(q, 34 + i * nw + 2, y60 + lerp(8, 14, k), nw - 7, 'none', { ink: '#a9a6b3', pen: 1.4 }); });
  o += t(34, y60 + lerp(58, 74, k), 14, 'Nine in ten species did not make it.', 'v', { c: PAPER }) + t(34, y60 + lerp(76, 94, k), 14, 'You were in good company.', 'v', { c: PAPER });
  // what is left of you
  const B = { x: 34, y: y41 + 2, w: W - 34 - m, h: 41 * v - 12 }, P = PARTS.map((p) => at(B, p || EMPTY)), z = Math.min(B.w / 348, B.h / 212);
  o += cell(B, INK, `stroke="${PAPER}" stroke-width="2"`);
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [5, 6]]) o += line(...P[a], ...P[b], 1.6, PAPER, 'stroke-dasharray="2 5"');
  PARTS.forEach((p, i) => { if (!p) return; const r = radius(p.n, z) * .92; o += circle(...P[i], r, INK) + pic(p.k, P[i][0] - r, P[i][1] - r, 2 * r, 'none', { ink: PAPER, pen: 2 }) + `<g class="drain" opacity="0">${ground(...P[i], r, p.s)}${pic(p.k, P[i][0] - r, P[i][1] - r, 2 * r, 'none', { pen: 2 })}</g>`; });
  // the measure
  o += box(m, y60, 9, 19 * v, 'none', 'stroke="#8d8b96" stroke-width="1.6"') + box(m - .8, y41, 10.6, 41 * v, PAPER);
  for (let i = 10; i < 60; i += 10) o += line(m, y0 - i * v, m + 9, y0 - i * v, 1.6, i < 41 ? INK : '#8d8b96');
  const cx41 = B.x + B.w * .47, cy41 = B.y + B.h * .57; o += t(cx41, cy41, lerp(30, 38, k), '41', 'n', { c: PAPER, a: 'r' }) + t(cx41 + 6, cy41, 14, 'is what you had', 'b', { c: PAPER });
  // what you keep
  const ky = y0 + lerp(30, 40, k);
  o += t(m, ky, 14, 'You keep', 'b') + t(m - 2, ky + lerp(48, 56, k), lerp(50, 58, k), '112', 'n') + t(m, ky + lerp(70, 80, k), 14, 'genes, and three new', 'b') + t(m, ky + lerp(88, 98, k), 14, 'pairs for the book.', 'b') + (H > 740 ? pairs(m, ky + 116, 14, ['CT', 'FC', 'BT']) : '');
  o += fold(W, H, F, { flap: INK, under: PAPER }) + t(W - F + 11, H - F + 27, 20, 'Begin', 'n', { c: PAPER }) + t(W - F + 11, H - F + 50, 20, 'again', 'n', { c: PAPER }) + t(W - 11, H - 13, 24, '1', 'n', { a: 'r' });
  hits += hit(W - F, H - F, F, F, 'Begin again', 'table');
  return [o, hits];
}

const SCREENS = { table, part, meet, run, end };
const FLOOD = { table: PAPER, part: PAPER, meet: BLUE, run: YELLOW, end: RED };

const state = { part: 2, meet: 0 };
let last = '';
function show() {
  const phone = innerWidth <= 500, W = phone ? innerWidth : 390, H = phone ? innerHeight : Math.min(844, innerHeight);
  const id = SCREENS[location.hash.slice(1)] ? location.hash.slice(1) : 'table';
  page.style.width = `${W}px`; page.style.height = `${H}px`; page.style.background = FLOOD[id];
  const [o, hits] = SCREENS[id](W, H, state);
  page.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" class="${last && last !== id ? 'turn' : ''}">${o}</svg>${hits}`;
  last = id;
}
page.addEventListener('click', (e) => { const b = e.target.closest('[data-pick]'); if (b) { const [a, n] = b.dataset.pick.split(':'); state[a] = +n; show(); } });
addEventListener('hashchange', show); addEventListener('resize', show);
const faces = ['800 20px Besley', 'italic 500 20px Besley', '500 20px "Libre Franklin"', '700 20px "Libre Franklin"'];
await Promise.race([Promise.all(faces.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
show(); document.fonts.ready.then(show);
