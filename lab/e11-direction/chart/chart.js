// In plain sight: five pictures of one map. Print is what is, pencil is what would be.
import { COL, WASH, INK, BONE, POND, PEN, YOLK, DEFS, f, mix, late, clamp, T, G, P, line, pic, sign, mark, blob, gut, beast, pen, loop, arrow, strike, card, still, at } from './draw.js';
import { layout, camera, body, CARD } from './body.js';
import { run } from './run.js';
import { end } from './end.js';

const $ = (q) => document.querySelector(q), sheet = $('#sheet'), svg = $('#map'), ui = $('#ui');
const ways = { part: ['up', 'copy', 'comb'], meet: ['wear', 'feed'] }, chosen = { part: 0, meet: 0 };
const S = { part: 0, meet: 0, up: 0, copy: 0, comb: 0, wear: 0, feed: 0, tab: 1 };
const screen = () => { const h = location.hash.slice(1); return ['table', 'part', 'meet', 'run', 'end'].includes(h) ? h : 'table'; };
const want = () => { const h = screen(), o = { part: 0, meet: 0, up: 0, copy: 0, comb: 0, wear: 0, feed: 0, tab: h === 'table' ? 1 : 0 }; if (ways[h]) { o[h] = 1; o[ways[h][chosen[h]]] = 1; } return o; };
const hit = (x, y, w, h, name, to, extra = '') => `<button class="hit" ${to ? `data-to="${to}"` : ''} aria-label="${name}" style="left:${f(x)}px;top:${f(y)}px;width:${f(w)}px;height:${f(h)}px" ${extra}></button>`;
const note = (x, y, w, s, o = '') => `<p class="note" style="left:${f(x)}px;top:${f(y)}px;width:${f(w)}px;${o}">${s}</p>`;

// ---- out there
function outside(L, c, S) {
  const { W, u } = L, side = W / 2 - 58 - 2 * u; let s = '', p = '', w = '', u0 = '';
  const base = c.er, y = c.ey, lx = W / 2 - side, rx = W / 2 + side, far = late(1 - S.part - S.meet);
  // the stranger: soft, and keeps its present on a string
  s += G(far, line(`M${lx + base * 0.9} ${y - 8}Q${lx + base * 1.5} ${y - 34} ${lx + base * 1.72} ${y - 12}`, INK, 1.8) + mark('gift', lx + base * 1.76, y - 1, 22) + beast('stranger', lx, y, base * 0.88, 8, { paint: 6 * S.tab }) + pic('stranger', lx, y, base * 1.25, BONE, '#5b4e68'));
  s += G(far, beast('cold', rx, y, base * 0.95, 10, { paint: 10 * S.tab }) + pic('cold', rx, y, base * 1.25, BONE, '#5b4e68'));
  // Something hungry, on the table and close up
  const r12 = c.hr * mix(1.12, 1, S.meet), r6 = r12 * sqrt(0.5), r18 = r12 * sqrt(1.5), wear = S.wear, feed = S.feed, now = mix(r12, r6, wear);
  if (S.part < 0.98) {
    if (S.meet) {
      u0 += G(feed, beast('hungry', c.hx, c.hy, r18, 18, { body: 'url(#hatch)', edge: `stroke="${PEN}" stroke-width="2" stroke-linejoin="round"` }));
      u0 += G(wear, P(blob(c.hx, c.hy, r12, r12, 12, 0.018), 'url(#hatch)')); p += G(wear, pen(blob(c.hx, c.hy, r12, r12, 12, 0.018), 2, 'stroke-dasharray="7 6"'));
    }
    if (wear > 0.02) s += beast('hungry', c.hx, c.hy, r12, 12, { paint: 6, drop: 15 * wear, body: 'none' }).replace(/<path[^>]*fill="none"[^>]*>/g, '');
    s += wear > 0.5 ? beast('hungry', c.hx, c.hy, now, 6) : beast('hungry', c.hx, c.hy, now, 12, { paint: wear > 0.02 ? 0 : 6 * Math.max(S.tab, S.meet) });
    s += pic('hungry', c.hx, c.hy, now * 1.32, BONE, '#5b4e68');
  }
  // names above, numbers first. The soft spot is the sign that helps
  const name = (x, n, a, b, r) => { const wd = n > 9 ? 27 : 15, yy = y - r * 1.33 - 5, l = x - (wd + 56) / 2; return T(l, yy, n, { s: 28, w: 700, st: 80 }) + T(l + wd + 3, yy - 13, a, { s: 14, w: 700, st: 80 }) + (b.length ? T(l + wd + 3, yy, b, { s: 14, w: 700, st: 80 }) : ''); };
  const soft = (x, yy, R, k) => { const X = x - R * 0.82, Y = yy + R * 0.62, r = Math.max(9, R * 0.17); return P(blob(X, Y, r + 1, r, 2, 0.04), COL[k]) + sign(k, X, Y, r * 1.25); };
  w += G(far, name(lx + 4, 8, 'A lost', 'stranger', base) + name(W / 2 + 2, 12, 'Something', 'hungry', c.hr * 1.1) + name(rx + 4, 10, 'Cold', '\u2007\u2007earns \u00bd', base) + sign('F', rx - 4, y - base * 1.33 - 9.5, 11)
    + soft(lx, y, base * 0.88, 'T') + soft(rx, y, base * 0.95, 'F') + T(c.hx - 11, y + c.hr * 1.42 + 7, 'eats 10%', { s: 14, st: 80, a: 'end' }));
  if (S.part < 0.98) w += G(1 - S.part, soft(c.hx, c.hy, now, 'B'));
  return { u0, s, p, w, lx, rx, y, now, base, r12, r6, r18 };
}

let peek = 0; const SAYS = ['Cuts food into smaller food.', 'An inside and an outside. A good start.', 'Reads genes aloud, in protein.'];
function table(L, c, b, o) {
  const { W, H, u, foot } = L, a = late(S.tab); if (a < 0.02) return { s: '', w: '', p: '', ui: '' };
  let s = '', w = '', p = '', h = '';
  // your own openings, in the skin
  const Y = c.bot, hs = 18 + 3 * u;
  b.hole.forEach(([x], i) => {
    s += P(blob(x, Y, hs + 7, hs * 0.62, 2, 0.02), POND);
    if (i === 0) s += `<path d="M${x} ${Y - hs * 1.05}L${x + hs * 1.12} ${Y + hs * 0.8}H${x - hs * 1.12}Z" fill="${BONE}" stroke="${COL.F}" stroke-width="6" stroke-linejoin="round"/>`;
    if (i === 1) s += `<circle cx="${x}" cy="${Y}" r="${hs * 0.92}" fill="${BONE}" stroke="${COL.B}" stroke-width="6"/>`;
    if (i === 2) s += card(x - 17 - 1.5 * u, Y - 24 - 3 * u, 34 + 3 * u, 42 + 5 * u, CARD.fibre, { name: false });
    if (i === 3) s += `<circle cx="${x}" cy="${Y}" r="${hs * 0.9}" fill="${POND}" stroke="${INK}" stroke-width="2.6" stroke-dasharray="1 6" stroke-linecap="round"/>` + mark('gift', x, Y, 20);
    w += T(x, Y + hs + 16 + u, ['Eat', 'Store', 'Drift', 'at 500'][i], { s: i < 3 ? 15 : 14, w: i < 3 ? 700 : 400, a: 'middle', st: 80 }) + (i === 2 ? T(x, Y + hs + 31 + u, '4 turns', { s: 14, a: 'middle', st: 80 }) : i ? '' : T(x, Y + hs + 32 + u, '3 turns', { h: 1, s: 18, a: 'middle' }));
  });
  // the hand
  const y0 = H - foot + 18, cw = 62 + 9 * u, ch = foot - 36 - 6 * u, x0 = 58 + 4 * u, gap = 5;
  [CARD.enzyme, CARD.bubble, CARD.ribosome].forEach((q, i) => { s += card(x0 + i * (cw + gap), y0 + (i ? 12 : 0), cw, ch, q, { pencil: !i }); h += hit(x0 + i * (cw + gap), y0 + (i ? 12 : 0), cw, ch, `${q.name} ${q.n}. ${SAYS[i]}`, '', `data-peek="${i}"`); });
  w += T(x0, y0 - 6 - 3 * u, SAYS[peek], { s: 14 });
  // the deck: fourteen edges, five of them still to come
  for (let i = 0; i < 14; i++) s += line(`M10 ${f(H - 48 - i * 5)}h38`, INK, i < 5 ? 3 : 1, i < 5 ? '' : 'opacity=".45"');
  w += T(10, H - 28, '5 of 14', { s: 14, w: 700, st: 80 }) + T(10, H - 12, 'draw 8', { s: 14, st: 80 }); s += P(blob(53, H - 17, 5, 5, 2, 0.05), YOLK);
  h += hit(4, H - 124, 50, 120, 'Draw a card for 8 energy. 5 of 14 left', '');
  // the turn, and how long this age still lasts
  const ex = x0 + 3 * (cw + gap) + 3, ew = W - ex - 6, ey = y0 + 12;
  s += P(`M${ex} ${ey}H${ex + ew - 18}L${ex + ew} ${ey + ch / 2}L${ex + ew - 18} ${ey + ch}H${ex}Z`, INK);
  w += T(ex + 8, ey + 23, 'End', { s: 18, w: 700, f: BONE, st: 80 }) + T(ex + 8, ey + 41, 'turn 14', { s: 18, w: 700, f: BONE, st: 80 }) + T(ex + 8, ey + 66 + 6 * u, '+68', { s: 22, w: 700, f: YOLK, st: 80 }) + T(ex + 8, ey + ch - 22, 'age 3 ends', { s: 14, f: BONE, st: 75 }) + T(ex + 8, ey + ch - 8, 'in 2 turns', { s: 14, f: BONE, st: 75 });
  h += hit(ex, ey, ew, ch, 'End turn 14. You earn 68. Two turns left in age 3', '');
  // the title, how far the skin is laid, and what you keep
  w += T(10, 27, 'Crowded cell', { s: 22, w: 700, st: 80 }) + T(W - 10, 27, '41', { s: 22, w: 700, a: 'end', st: 80 }) + mark('gene', W - 46, 19, 20);
  s += [0, 7, 14, 21, 28].map((i) => line(`M${132 + i} 15v8`, INK, 1.5)).join('') + line('M129 15h34M129 23h34', INK, 2.3); w += T(169, 25, '292 of 500', { s: 15, w: 500, st: 80 });
  h += hit(W - 80, 0, 80, 44, '41 genes, which you keep. Look at this run', 'run');
  h += hit(b.N[2].x - 28, b.N[2].y - 28, 56, 56, 'Spindle 4, Code and Thread. Three ways to use the Enzyme here', 'part');
  h += hit(c.hx - 44, c.hy - 44, 88, 88, 'Something hungry 12. Bag helps. Eats 10% of your energy each turn', 'meet');
  // the pencil: what the Enzyme would do
  const N = b.N; p += loop(N[2].x, N[2].y, N[2].r + 8, N[2].r + 6);
  w += T(mix(N[4].x, b.yk[0], 0.52) + 7, mix(N[4].y, b.yk[1], 0.52) - 12, '+6', { h: 1, s: 24, a: 'middle' }) + T(N[2].x + N[2].r - 18, N[2].y + N[2].r + 22, '3 ways', { h: 1, s: 19 + u }) + T(N[2].x + N[2].r + 38 + 2 * u, N[2].y + N[2].r + 21, '?', { h: 1, s: 19, a: 'middle' }); p += loop(N[2].x + N[2].r + 38 + 2 * u, N[2].y + N[2].r + 15, 8, 8, 1.8);
  // where its gut would run: income is always a gut, energy now is always a drop
  const E = N[4], Z = b.yk, dl = Math.hypot(Z[0] - E.x, Z[1] - E.y), at2 = (d) => [E.x + ((Z[0] - E.x) * d) / dl, E.y + ((Z[1] - E.y) * d) / dl], g = gut([at2(E.r + 1), at2(dl * 0.5), at2(dl - 38 * c.k)], 5.4 * c.k, { fa: 3, fb: 5 }); p += P(g, 'url(#hatch)') + pen(g, 1.8);
  const by = o.y + c.hr * 1.42 + 9;
  w += T(o.lx, by, '2 short', { h: 1, s: 20, a: 'middle' }) + T(c.hx + 14, by, '6 short', { h: 1, s: 20 }) + T(o.rx + 2, by, '6+4, just', { h: 1, s: 20, a: 'middle' });
  const ex2 = b.hole[0][0] - 19 + 4 * u, ey2 = Y - hs - 12 - 5 * u; s += P(blob(ex2 + 34, ey2 - 6, 5.5, 5.5, 2, 0.05), YOLK) + pen(blob(ex2 + 34, ey2 - 6, 5.5, 5.5, 2, 0.05), 1.6); w += T(ex2, ey2, '+18', { h: 1, s: 22 });
  return { s: G(a, s), w: G(a, w), p: G(a, p), ui: h };
}

// ---- the ways: a track with a stop for each. The Enzyme sits at the one you are looking at
const WAYS = {
  part: [['Swap, send it up', '52 a turn', '+19 growth'], ['Swap, copy', '52 a turn', '+1 card'], ['Combine', '69 a turn', 'never tried']],
  meet: [['Wear it down', '12 to 6', 'Enzyme 5'], ['Feed it', '12 to 18', 'Enzyme 3']] };
function chooser(L, h, c, b, o) {
  const list = WAYS[h]; if (!list) return { s: '', w: '', p: '', ui: '' };
  const { W, H, u, M } = L, n = list.length, cell = (W - 12) / n, sel = chosen[h], vals = ways[h].map((k) => S[k]), pos = vals.reduce((a, v, i) => a + v * i, 0) / Math.max(0.001, vals.reduce((a, v) => a + v, 0));
  let s = '', w = '', p = '', ui = '';
  const y = H - 133 - 14 * u, x = (i) => 6 + cell * (i + 0.5), q = [[-20, y], [x(pos) * 0.35, y - 4], [x(pos) * 0.7, y + 4], [x(pos), y]];
  s += line(`M${x(0)} ${y}H${x(n - 1)}`, INK, 2.5, 'stroke-dasharray="1 7"') + P(gut(q, 11, { fb: 4 }), COL.F);
  list.forEach(([a, r, g], i) => { s += P(blob(x(i), y, 9, 9, 2, 0.02), BONE) + `<circle cx="${x(i)}" cy="${y}" r="8" fill="none" stroke="${INK}" stroke-width="3"/>`; w += T(x(i), y + 34, a, { s: 15, w: i === sel ? 700 : 500, a: 'middle', st: 80 }) + T(x(i), y + 50, r, { s: 14, a: 'middle', st: 80, w: i === sel ? 700 : 400 }) + T(x(i), y + 66, g, { s: 14, a: 'middle', st: 80, w: i === sel ? 700 : 400 }); ui += `<button class="hit" data-way="${i}" aria-pressed="${i === sel}" aria-label="${a}: ${r}" style="left:${f(x(i) - cell / 2)}px;top:${f(y - 18)}px;width:${f(cell)}px;height:88px"></button>`; });
  s += P(blob(x(pos), y, 19, 19, 3, 0.025), COL.F) + pic('enzyme', x(pos), y, 27, INK, WASH.F);
  ui += `<button class="rub" data-to="table" style="left:6px;top:${H - 56 - 4 * u}px;width:${W * 0.3 - 6}px;height:48px">Rub it out</button><button class="ink" data-to="table" style="left:${f(W * 0.3 + 8)}px;top:${H - 56 - 4 * u}px;width:${f(W * 0.7 - 16)}px;height:48px">Ink it in</button>`;
  // what comes back to your hand
  const cw = 48 + 14 * u, ch = 72 + 24 * u, X = 12, Y = M + 8 + 8 * u, back = h === 'part' ? [CARD.snippet, CARD.spindle, { ...CARD.enzyme, n: 3 }] : [{ ...CARD.enzyme, n: 5 }, { ...CARD.enzyme, n: 3 }];
  back.forEach((q, i) => { s += G(vals[i], card(X, Y, cw, ch, q, { pencil: true, name: false })); });
  const src = h === 'part' ? b.N[2] : { x: c.hx, y: c.hy, r: o.r12 };
  if (h === 'part') p += arrow([[src.x - 14, src.y + src.r + 12], [src.x - 34, src.y + src.r + 30], [X + cw * 0.6, Y - 26], [X + cw * 0.55, Y - 5]]);
  w += T(X + cw + 8, Y + 16, back[sel].name + ' ' + back[sel].n, { s: 15, w: 700, st: 80 }) + T(X + cw + 8, Y + 32, 'back in', { s: 14, st: 80 }) + T(X + cw + 8, Y + 47, 'your hand', { s: 14, st: 80 });
  const nx = X + cw + 78, says = h === 'part' ? ['It leaves home. The chain comes apart behind it.', 'One more Skeleton in your deck. The chain still tears.', 'Enzyme and Spindle. Nobody has tried it. The chain holds its breath.'] : ['Smaller, and still here. So are you.', 'It eats on. Beat it later for a card, more energy and +4 on the winner.'];
  ui += note(nx, Y - 2, W - nx - (h === 'part' && sel === 1 ? cw + 20 : 10), says[sel]);
  if (h === 'part') {
    // up: the grown-up form, over the edge of the map. Copy: down into the deck
    const ux = 10, uy = 8, N = b.N[2], K = b.N[3];
    s += G(S.up, card(ux, uy, cw, ch, { k: 'eggs', n: '', s: 'CT', name: '' }, { pencil: true, name: false }));
    p += G(S.up, arrow([[N.x - N.r - 10, N.y - 14], [4, N.y - 40], [2, uy + ch + 90], [ux + cw * 0.45, uy + ch + 8]], 2.6));
    w += G(S.up, T(ux + cw + 7, uy + 10 + 6 * u, 'joins the', { h: 1, s: 19 + 2 * u }) + T(ux + cw + 7, uy + 26 + 8 * u, 'creature deck', { h: 1, s: 19 + 2 * u }));
    const dx = W - cw - 12;
    s += G(S.copy, card(dx, Y, cw, ch, CARD.skeleton, { pencil: true, name: false })); p += G(S.copy, arrow([[K.x + K.r + 6, K.y + 24], [K.x + K.r + 50, K.y + 22], [dx + cw * 0.5, Y - 40], [dx + cw * 0.5, Y - 5]], 2.6));
    const F = b.grow && b.grow.front, fr = F || b.laid.front;
    w += T(b.laid.front[0] - (F ? 26 : 0), b.laid.front[1] - 15, '292', { s: 15, w: 600, st: 80, a: 'end' }) + (F ? G(S.up, strike(b.laid.front[0] - 54, b.laid.front[1] - 20, 30) + T(b.laid.front[0] - 18, b.laid.front[1] - 14, '311', { h: 1, s: 27 })) : '');
  }
  if (h === 'meet') {
    const big = 44 + 8 * u, tx = 64 + 10 * u, r = c.hr, gx = c.hx - o.now * 0.82, gy = c.hy + o.now * 0.62;
    w += T(10, 42 + 6 * u, '12', { s: big, w: 700, st: 78 }) + strike(7, 28 + 4 * u, big * 0.92) + T(12, 80 + 14 * u, sel ? '18' : '6', { h: 1, s: 46 + 6 * u });
    w += T(tx, 26 + 2 * u, 'Something hungry', { s: 22 + u, w: 700, st: 80 }) + T(tx, 45 + 3 * u, 'A bigger cell. It has seen you too.', { s: 14 + u, st: 85 });
    s += card(W - 48 - 8 * u, 8, 40 + 6 * u, 56 + 8 * u, CARD.enzyme, { name: false });
    // the soft spot, with a caption
    const ly = 118 + 24 * u; ['Bag would', 'help by 4.', 'This card', 'has none.'].forEach((q, i) => { w += T(12, ly + i * 16, q, { s: 14 + u, st: 80 }); }); w += line(`M${12 + 24} ${ly + 56}V${f(gy)}H${f(gx - 12)}`, INK, 1.5);
    // the straw, and the clock
    const sx = c.hx - 4 + 18 * u, sy = c.bot - 66 - 24 * u;
    w += P(blob(sx - 11, sy - 4, 5.5, 5.5), YOLK) + T(sx, sy, 'takes 7 when this', { s: 14 + u, st: 80 }) + T(sx, sy + 16, 'turn ends', { s: 14 + u, st: 80 }) + T(sx, sy + 40, 'grows when the age', { s: 14 + u, st: 80 }) + T(sx, sy + 56, 'ends, in 2 turns', { s: 14 + u, st: 80 }) + line(`M${sx - 15} ${sy + 33}h7M${sx - 11.5} ${sy + 29.5}v7`, INK, 2.2);
  }
  const a = late(S[h]); return { s: G(a, s), w: G(a, w), p: G(a, p), ui };
}

function draw() {
  const W = sheet.clientWidth, H = sheet.clientHeight, L = layout(W, H), h = screen(), c = camera(L, S);
  sheet.className = h; svg.setAttribute('aria-label', { table: 'The cell as a map', part: 'What the Enzyme would do to the Spindle', meet: 'What the Enzyme would do to Something hungry', run: 'Genes for each turn of this run', end: 'The Great Dying' }[h]); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  if (h === 'run' || h === 'end') { const r = (h === 'run' ? run : end)(L, { hit, note }); svg.innerHTML = DEFS + r.svg; setUI(r.ui); return; }
  const b = body(L, S, c), o = outside(L, c, S), t = table(L, c, b, o), q = chooser(L, h, c, b, o);
  svg.innerHTML = DEFS + b.back + o.u0 + b.s + o.s + t.s + q.s + o.w + t.w + b.pencil + o.p + t.p + b.words + q.p + q.w;
  setUI((h === 'table' ? t.ui : '') + q.ui);
}
let last = ''; const setUI = (s) => { if (s !== last) { last = s; ui.innerHTML = s; } };

let raf; function go(quick) {
  cancelAnimationFrame(raf); const a = { ...S }, b = want(), t0 = performance.now(), ms = quick || still.matches ? 0 : 420;
  const step = (now) => { const t = ms ? clamp((now - t0) / ms, 0, 1) : 1, e = 1 - (1 - t) ** 3; for (const k in b) S[k] = mix(a[k], b[k], e); draw(); if (t < 1) raf = requestAnimationFrame(step); };
  step(t0);
}
const { sqrt } = Math;
ui.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.way != null) { chosen[screen()] = +b.dataset.way; go(); } else if (b.dataset.peek) { peek = +b.dataset.peek; draw(); } else if (b.dataset.to) location.hash = b.dataset.to; });
addEventListener('hashchange', () => { last = ''; go(); }); addEventListener('resize', () => go(true)); still.addEventListener?.('change', () => go(true));
go(true);
