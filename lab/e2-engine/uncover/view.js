// The cell in the middle, the three rows below it, and one panel that says what the chosen spot does.
import { PARTS, STAGES, RESET_STAGE, glyph, icon } from '../parts.js';
import { fmt, time } from '../../shared/util.js';
import { FIRST, ROWS, SIZES, T, sizeOf, open, gone, spots, isDug, find, sums, price, nextStage, preview } from './rules.js';

const ALL = ROWS.flat(), SCALE = [0.74, 0.94, 1.16], calm = matchMedia('(prefers-reduced-motion: reduce)');
const leaf = (x, y, k) => `M${x} ${y + 7 * k}V${y}M${x} ${y}C${x} ${y - 4 * k} ${x - 3 * k} ${y - 6 * k} ${x - 6 * k} ${y - 6 * k} ${x - 6 * k} ${y - 2 * k} ${x - 4 * k} ${y} ${x} ${y}M${x} ${y + 3 * k}C${x} ${y - 1 * k} ${x + 2 * k} ${y - 3 * k} ${x + 6 * k} ${y - 3 * k} ${x + 6 * k} ${y + 1 * k} ${x + 4 * k} ${y + 3 * k} ${x} ${y + 3 * k}`;
const DRAW = {
  energy: '<path d="M9.500.500 3 9H7.500L6 15.500 13 6.500H8.500Z" fill="currentColor"/>', growth: `<path d="${leaf(8, 8, 1)}" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round" stroke-linecap="round"/>`,
  small: '<circle cx="8" cy="8" r="3" fill="currentColor"/>', middle: '<circle cx="8" cy="8" r="5" fill="currentColor"/>', big: '<circle cx="8" cy="8" r="7.500" fill="currentColor"/>',
  place: '<circle cx="8" cy="8" r="6.500" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3.300 1.800"/>', under: '<path d="M2 2H14V8H2ZM8 10V15M5.500 12.500 8 15 10.500 12.500" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/>',
  all: '<path d="M8 1V15M2 4.500 14 11.500M14 4.500 2 11.500" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/>', turn: `<path d="M5 0 1 6H3.800L3 10 7.500 4H5Z" fill="currentColor"/><path d="${leaf(10.5, 10.5, 0.75)}" fill="none" stroke="currentColor" stroke-width="1.500"/>`,
};
const SLIM = { energy: [2, 12], small: [4, 8], middle: [2, 12] }; // narrow symbols leave room for the number
const sign = (k, n = 14) => { const [x, w] = SLIM[k] || [0, 16]; return `<svg class="sign" style="width:${(n * w) / 16}px;height:${n}px" viewBox="${x} 0 ${w} 16" aria-hidden="true">${DRAW[k]}</svg>`; };
const per = (v) => (v < 1 ? String(+v.toFixed(2)) : v < 100 ? String(+v.toFixed(1)) : fmt(v)), short = (v) => fmt(v).replace(/(\.\d*?)0+(?=[a-z])/i, '$1').replace(/\.(?=[a-z])/i, '');
const cap = (t) => t[0].toUpperCase() + t.slice(1), low = (p) => PARTS[p].name.toLowerCase(), list = (l) => l.join(', ');
const an = (w) => `${/^[aeiou]/.test(w) ? 'an' : 'a'} ${w}`;
const makes = (p, k = 1) => T.makes[p].map((v, j) => (v ? `${+(v * k).toFixed(2)} ${['energy', 'growth'][j]}/s` : '')).filter(Boolean).join(' and ');
const tags = (l) => l.map((f) => `<span class="bit">${sign(f.icon, 12)}${f.tag}</span>`).join('');

const CSS = `
.v-uncover{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;gap:6px;position:relative;--tile:clamp(50px,7.8vh,68px)}
.v-uncover .top{display:flex;justify-content:space-between;line-height:22px}.v-uncover .top>div{display:flex;align-items:baseline;gap:5px}.v-uncover .top b{font-size:19px}.v-uncover .top .sign{align-self:center}
.v-uncover .cell{width:100%;height:100%;display:block;touch-action:manipulation;overflow:visible}
.v-uncover .wall{fill:var(--card);stroke:var(--line);stroke-width:7}.v-uncover .done{fill:none;stroke:var(--ink);stroke-width:7;stroke-linecap:round}
.v-uncover .hole{fill:none;stroke:var(--line);stroke-width:1.5;stroke-dasharray:4 5}
.v-uncover .hole.taken{display:none}.v-uncover .hole.new{stroke:var(--act);stroke-width:3}
.v-uncover .slot{cursor:pointer;outline:none}.v-uncover .hit{fill:transparent}.v-uncover .slot .glyph{fill:var(--sunk);stroke:var(--ink);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.v-uncover .ring{fill:none;stroke:none}.v-uncover .slot.sel .ring,.v-uncover .slot:focus-visible .ring{stroke:var(--ink);stroke-width:2}
.v-uncover .slot.may .ring{stroke:var(--act);stroke-width:2;stroke-dasharray:3 4}.v-uncover .slot.goes .ring{stroke:var(--act);stroke-width:3.5}
.v-uncover .leaves{display:none;stroke:var(--onact);stroke-width:2.4;fill:none;stroke-linecap:round;stroke-linejoin:round}.v-uncover .leaves circle{fill:var(--act);stroke:none}.v-uncover .slot.goes .leaves{display:block}.v-uncover .slot.goes .glyph{opacity:.5}
.v-uncover .slot.away{visibility:hidden}
.v-uncover .pip{fill:var(--ink)}.v-uncover .pip.g{fill:none;stroke:var(--ink);stroke-width:1.7}
.v-uncover .rows{display:grid;grid-template-columns:repeat(4,1fr) 2px repeat(2,1fr) 2px 1fr;gap:4px 3px}
.v-uncover .head{font-size:13px;line-height:17px;white-space:nowrap;display:flex;align-items:center;gap:3px;color:var(--soft)}.v-uncover .head b{color:var(--ink)}.v-uncover .head.last{justify-content:flex-end}.v-uncover .head>*,.v-uncover .tag>*{flex:none}
.v-uncover .spot{height:var(--tile);min-height:0;min-width:0;padding:2px 0 3px;border-radius:8px;flex-direction:column;justify-content:space-between;gap:0;position:relative;font-size:12px;line-height:14px}
.v-uncover .spot .part{flex:1;display:grid;place-items:center;min-height:0}
.v-uncover .tag{display:flex;align-items:center;justify-content:center;gap:1px;color:var(--soft);white-space:nowrap;letter-spacing:-.4px}
.v-uncover .spot.next .tag{color:var(--ink);font-weight:650}.v-uncover .spot.can{border:2px solid var(--act)}
.v-uncover .spot.open{background:var(--ink);border-color:var(--ink);color:var(--bg)}.v-uncover .spot.open .part{display:none}
.v-uncover .spot.open .tag{color:inherit;flex-direction:column;flex:1;gap:3px;font-weight:700;font-size:13px}.v-uncover .spot.open .sign{transform:scale(1.5);margin:3px}
.v-uncover .spot.open.can{border-color:var(--act)}
.v-uncover .spot.dug::after{content:'';position:absolute;inset:2px;border:1.5px solid var(--bg);border-radius:5px}.v-uncover .spot.dug:not(.open)::after{border:1.5px dashed var(--soft)}
.v-uncover .spot.closes{background:repeating-linear-gradient(135deg,var(--ink) 0 6px,var(--soft) 6px 9px)}
.v-uncover .spot.may{outline:2px dashed var(--act);outline-offset:0}
.v-uncover .spot[aria-pressed=true]{outline:3px solid var(--act);outline-offset:-2px;z-index:1}.v-uncover .spot[aria-pressed=true]:not(.open){background:color-mix(in srgb,var(--act) 20%,var(--card));color:var(--ink);border-color:var(--act)}
.v-uncover .spot.flash{animation:v-uncover-flash .6s ease-out}@keyframes v-uncover-flash{0%{transform:scale(.7)}45%{transform:scale(1.14)}100%{transform:none}}
.v-uncover .panel{height:98px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;background:var(--card);border:1.5px solid var(--line);border-radius:12px;padding:5px 5px 5px 10px;font-size:13px;line-height:16.5px}
.v-uncover.two .panel{height:108px}
.v-uncover .say{align-self:center}.v-uncover .say b.name{font-size:15px}.v-uncover .say b.name+.bit{margin-left:4px;line-height:19px}.v-uncover .say .shut{color:var(--soft)}.v-uncover .bit{display:inline-flex;align-items:center;gap:1px;margin-right:6px;white-space:nowrap;vertical-align:top}
.v-uncover .to{white-space:nowrap;margin-right:6px;vertical-align:top;font-weight:650;display:inline-flex;align-items:center;gap:2px}.v-uncover .up{color:var(--good)}.v-uncover .down{color:var(--bad)}
.v-uncover .do{display:flex;flex-direction:column;gap:6px;width:86px}.v-uncover .do button{flex:1;flex-direction:column;gap:1px;padding:2px 4px;line-height:1.2;font-weight:650;width:100%}
.v-uncover .do small{color:inherit;font-weight:500;font-size:13px}
.v-uncover .note{position:absolute;left:0;right:0;top:20px;font-size:13px;text-align:center;pointer-events:none;font-weight:650;opacity:0;z-index:6}.v-uncover .note.show{animation:v-uncover-note 2.4s}
@keyframes v-uncover-note{0%{opacity:0;transform:translateY(8px)}8%,80%{opacity:1;transform:none}100%{opacity:0}}
.v-uncover .note span{background:var(--ink);color:var(--bg);border-radius:9px;padding:3px 10px;display:inline-block}
.v-uncover .fly{position:absolute;left:0;top:0;pointer-events:none;z-index:5;color:var(--ink)}`;

export function mount(stage, game) {
  stage.innerHTML = `<style>${CSS}</style><div class="v-uncover">
    <div class="top"><div aria-label="Energy">${sign('energy', 17)}<b class="e"></b><span class="er"></span></div><div aria-label="Growth">${sign('growth', 17)}<b class="g"></b><span class="gn"></span><span class="gr"></span></div></div>
    <svg class="cell" role="group" aria-label="The cell"><path class="wall"/><path class="done" pathLength="100"/><g class="holes"></g><g class="pips"></g><g class="slots"></g></svg>
    <div class="rows">${SIZES.map((n, z) => `${z ? '<i></i>' : ''}<div class="head ${z === 2 ? 'last' : ''}" style="grid-column:span ${[4, 2, 1][z]}">${z === 2 ? '' : `<span>${n}</span>`}${sign('energy', 12)}<b class="p${z}"></b></div>`).join('')}
      ${ROWS.map((row) => row.map((p, z) => (z ? '<i></i>' : '') + Array.from({ length: spots(game.state, p) }, (_, i) => `<button class="spot" data-spot="${p}:${i}"><span class="part">${icon(p, [27, 31, 35][z])}</span><span class="tag"></span></button>`).join('')).join('')).join('')}</div>
    <div class="panel"><div class="say"></div><div class="do"><button class="main"><span></span><small></small><small></small></button><button class="side"><span></span></button></div></div>
    <div class="note" role="status"><span></span></div></div>`;
  const root = stage.querySelector('.v-uncover'), $ = (q) => root.querySelector(q), svg = $('.cell'), say = $('.say'), main = $('.main'), side = $('.side');
  const tiles = Object.fromEntries([...root.querySelectorAll('.spot')].map((b) => [b.dataset.spot, b]));
  const put = (node, text) => { if (node.textContent !== text) node.textContent = text; }, html = (node, text) => { if (node.shown !== text) { node.shown = text; node.innerHTML = text; } };
  /** sel: { p, i } a spot or { slot } a part in the cell. give: the way to pay picked by hand. move: the first spot of a bonus swap. */
  let sel = null, give = null, move = null, deal = null, slots = [], bodies = [], W = 0, H = 0, wall = null, aim = null, seenStage = game.state.stage;

  // ---- what the chosen spot can do ----
  const worth = (c) => { const r = preview(game.state, c).rates; return Math.log(r.energy) + Math.log(r.growth); };
  const best = (l) => l.reduce((a, b) => (!a || worth(b) > worth(a) ? b : a), null);
  function offer(s, all) {
    if (!sel || sel.slot != null) return null; const { p, i } = sel, n = open(s, p);
    if (move) { const c = (move.p !== p || move.i !== i) && all.find((x) => x.kind === 'splice' && [0, 1].some((k) => x.pair[k].join() === [p, i].join() && x.pair[1 - k].join() === [move.p, move.i].join())); return c ? { c, label: 'Swap', run: [c.id], cost: 0, ok: c.ok } : null; }
    if (i < n) { const c = all.find((x) => x.id === `dig:${p}:${i}`); return c ? { c, label: 'Dig', run: [c.id], cost: c.cost, ok: c.ok } : null; }
    if (i > n) return null;
    const ways = all.filter((c) => c.part === p && c.kind === 'merge' && c.legal);
    if (ways.length) { const c = ways.find((x) => x.id === give) || best(ways); return { c, label: 'Merge', run: [c.id], cost: c.cost, ok: c.ok, ways }; }
    const add = all.find((c) => c.id === `add:${p}`); if (add?.legal) return { c: add, label: 'Put to work', run: [add.id], cost: add.cost, ok: add.ok };
    if (add) { const outs = all.filter((c) => c.kind === 'back' && c.part !== p && c.legal).map((b) => ({ id: b.part, kind: 'swap', part: p, takes: [b.part], back: b.id })).filter((c) => preview(s, c).sums.free >= 0);
      if (outs.length) { const c = outs.find((x) => x.id === give) || best(outs), cost = price(s, 0); return { c, label: 'Swap', run: [c.back, add.id], cost, ok: s.energy >= cost, ways: outs }; } }
    return { why: all.find((c) => c.part === p && !c.legal && c.kind !== 'back')?.text || 'Not now', cost: price(s, sizeOf(p)) };
  }
  /** The spots that would be covered again. */
  const shuts = (s, takes) => { const n = {}; return takes.map((q) => { n[q] = (n[q] || 0) + 1; return [q, open(s, q) - n[q]]; }); };
  const change = (s, c) => { const a = game.rates(), t = preview(s, c), b = t.rates, f0 = sums(s).free, f1 = t.sums.free;
    const one = (k, x, y, v = per) => `<span class="to ${v(x) === v(y) ? '' : y > x ? 'up' : 'down'}">${sign(k, 13)}${v(x) === v(y) ? v(x) : `${v(x)} → ${v(y)}`}</span>`;
    return `<p>${one('energy', a.energy, b.energy)}${one('growth', a.growth, b.growth)}${f1 - f0 === (c.kind === 'add' ? -1 : c.kind === 'merge' ? 1 : 0) ? '' : one('place', f0, f1, String)}</p>`; };

  function speak(s, o, sum) {
    if (!sel) { const on = []; const pc = (v) => `+${Math.round(v * 100)}%`;
      if (sum.energyUp) on.push(`energy ${pc(sum.energyUp)}`); if (sum.growthUp) on.push(`growth ${pc(sum.growthUp)}`); if (sum.all > 1) on.push(`everything ×${sum.all}`); sum.work.forEach((v, z) => v > 1 && on.push(`${SIZES[z].toLowerCase()} parts ×${v}`)); if (sum.turn) on.push(`${pc(sum.turn).slice(1)} of energy grows too`); if (sum.place) on.push(`${sum.place} extra ${sum.place > 1 ? 'places' : 'place'}`);
      sum.off.forEach((v, z) => v && on.push(`${SIZES[z].toLowerCase()} parts −${Math.round(v * 100)}%`)); if (sum.energy) on.push(`+${+sum.energy.toFixed(2)} energy/s`); if (sum.growth) on.push(`+${+sum.growth.toFixed(2)} growth/s`);
      return sum.used ? `<b class="name">${STAGES[s.stage].name}</b>, ${sum.used} of ${sum.places} places in use<p>${on.length ? `Open now: ${list(on)}.` : 'No bonus open.'}</p>` : s.deal.lysosome.join() === FIRST.lysosome.join() ? '<b class="name">Pick a small part</b><p>Each one sits on a bonus. Tap it to see what you get.</p>' : '<b class="name">The bonuses have moved</b><p>Same parts, different ground. Have a look around before you pick.</p>'; }
    if (sel.slot != null) { const p = slots[sel.slot], z = sizeOf(p), up = ROWS.map((r) => PARTS[r[z + 1]]?.name.toLowerCase()), r = game.rates();
      return `<b class="name">${PARTS[p].name}</b><p>${PARTS[p].does}. Makes ${makes(p, sum.work[z])}, before percentages.</p><p class="shut">${z < 2 ? `Merges with any other ${SIZES[z].toLowerCase()} part into ${an(up[ROWS.findIndex((x) => x.includes(p))])}.` : 'As big as they come.'}</p>`; }
    const { p, i } = sel, n = open(s, p), z = sizeOf(p), f = find(s, p, i);
    if (move) return !o ? `<b class="name">Move: ${find(s, move.p, move.i).text}</b><p>Tap another ${SIZES[z].toLowerCase()} spot to swap the two bonuses.</p>` : `<b class="name">Swap two bonuses</b><p>${cap(find(s, move.p, move.i).text)}, for ${f.text}.</p>${change(s, o.c)}`;
    if (i < n) return `<b class="name">${cap(f.text)}</b><p>${gone(s, p) && !i ? 'Open from the start.' : `Open, as long as ${i + 1 - gone(s, p) > 1 ? `${i + 1 - gone(s, p)} of this part are` : `${an(low(p))} is`} at work.`}${isDug(s, p, i) ? ' Dug out.' : ''}</p>${o ? `<p>Dig deeper: <b>${find(s, p, i, 2).text}</b></p>${change(s, o.c)}` : ''}`;
    if (i > n) return `<b class="name">${PARTS[p].name}</b><p>Covers: <b>${f.text}</b></p><p class="shut">The ${i - n > 1 ? `${i - n} spots` : 'spot'} before it ${i - n > 1 ? 'come' : 'comes'} first.</p>`;
    return `<b class="name">${PARTS[p].name}</b>${tags(T.makes[p].map((v, j) => ({ icon: ['energy', 'growth'][j], tag: `+${per(v * sum.work[z])}` })).filter((x) => x.tag !== '+0'))}<p>Opens: <b>${f.text}</b></p>${o.why ? `<p class="shut">${o.why}.</p>` : `${o.c.takes.length ? `<p class="shut">Covers again: ${tags(shuts(s, o.c.takes).map(([q, j]) => find(s, q, j)))}</p>` : ''}${change(s, o.c)}`}`;
  }

  // ---- the cell ----
  /** Finds the widest spacing at which n places fit inside the wall, in one to four lines. */
  function plan(n, stage) {
    const f = 0.64 + 0.06 * stage, ry = (H / 2 - 5) * f, rx = Math.min((W / 2 - 5) * f, ry * 2.4), cx = W / 2, cy = H / 2, ways = [[n]]; let out = { pitch: 0 };
    if (n > 1) ways.push([n >> 1, n - (n >> 1)]); for (let m = Math.ceil(n / 3); m <= n - 2; m++) ways.push([(n - m) >> 1, m, n - m - ((n - m) >> 1)]); for (let m = Math.ceil(n / 4); 2 * m <= n - 2; m++) ways.push([(n - 2 * m) >> 1, m, m, n - 2 * m - ((n - 2 * m) >> 1)]);
    for (const w of ways) for (let d = Math.max(24, out.pitch + 2); d <= 96; d += 2) { const at = w.flatMap((m, j) => Array.from({ length: m }, (_, k) => [(k - (m - 1) / 2) * d, (j - (w.length - 1) / 2) * d * 0.9]));
      if (!at.every(([x, y]) => (x / (rx - 0.48 * d)) ** 2 + (y / (ry - 0.48 * d)) ** 2 <= 1) || 0.48 * d > ry) break; out = { pitch: d, at: at.map(([x, y]) => [cx + x, cy + y]) }; }
    return { rx, ry, cx, cy, ...out };
  }
  const oval = ({ cx, cy, rx, ry }) => `M${cx} ${cy - ry}A${rx} ${ry} 0 0 1 ${cx} ${cy + ry}A${rx} ${ry} 0 0 1 ${cx} ${cy - ry}Z`;
  /** Keeps every part on the place it had. New parts take the first free one. */
  function settle(s, first = null) {
    const want = Object.fromEntries(ALL.map((p) => [p, s.at[p] || 0]));
    for (let i = slots.length - 1; i >= 0; i--) if (slots[i] && !want[slots[i]]--) slots[i] = null;
    for (const p of ALL) while (want[p]-- > 0) { let i = first != null && !slots[first] ? first : slots.indexOf(null); if (i < 0) i = slots.length; slots[i] = p; }
    while (slots.length && !slots.at(-1)) slots.pop(); for (let i = 0; i < slots.length; i++) slots[i] ??= null;
  }
  function cell(s, sum, o) {
    settle(s); const n = Math.max(sum.places, slots.length), key = `${n} ${s.stage} ${W} ${H}`;
    if (aim?.key !== key) { aim = { key, ...plan(n, s.stage) }; html($('.holes'), aim.at.map(([x, y]) => `<circle class="hole" cx="${x}" cy="${y}" r="${Math.min(22, aim.pitch * 0.36)}"/>`).join('')); if (!wall) wall = { ...aim }; }
    const goes = {}; if (o?.c?.takes) for (const q of o.c.takes) goes[q] = (goes[q] || 0) + 1; const may = new Set((o?.ways || []).flatMap((c) => c.takes));
    for (let i = 0; i < Math.max(slots.length, bodies.length); i++) { const p = slots[i]; let b = bodies[i];
      if (b && b.p !== p) { b.g.remove(); b = bodies[i] = null; } if (!p) continue;
      if (!b) { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'slot'); g.dataset.slot = i; g.setAttribute('role', 'button'); g.setAttribute('tabindex', 0); g.setAttribute('aria-label', `${PARTS[p].name}, at work`);
        g.innerHTML = `<circle class="hit" r="23"/><circle class="ring" r="24"/><g class="body">${glyph(p)}</g><g class="leaves" transform="translate(15 -15)"><circle r="9"/><path d="M0-4V4M-3.500 1 0 4.500 3.500 1"/></g>`; $('.slots').append(g); b = bodies[i] = { p, g, body: g.querySelector('.body'), x: aim.at[i][0], y: aim.at[i][1], beat: (i * 0.37) % 1, kick: 0 }; } }
    const left = { ...goes }; for (let i = bodies.length - 1; i >= 0; i--) { const b = bodies[i]; if (!b) continue; const out = left[b.p] > 0 && left[b.p]--; b.g.setAttribute('class', `slot${out ? ' goes' : may.has(b.p) ? ' may' : ''}${sel?.slot === i ? ' sel' : ''}${b.away ? ' away' : ''}`); b.out = !!out; }
    if (!game.speed || calm.matches) { wall = { ...aim }; bodies.forEach((b, i) => { if (b) [b.x, b.y] = aim.at[i]; }); draw(); }
    [...$('.holes').children].forEach((h, i) => h.classList.toggle('taken', !!slots[i]));
    const need = nextStage(s), from = T.growth[s.stage], part = need ? Math.min(1, (s.growth - from) / (need - from)) : 1; $('.done').setAttribute('stroke-dasharray', `${part * 100} 200`); $('.done').style.visibility = part < 0.004 ? 'hidden' : '';
  }
  function draw() { const d = oval(wall); $('.wall').setAttribute('d', d); $('.done').setAttribute('d', d);
    for (const b of bodies) if (b) { b.g.setAttribute('transform', `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`); const k = SCALE[sizeOf(b.p)] * Math.min(1.4, aim.pitch / 52) * (1 + 0.16 * b.kick); b.body.setAttribute('transform', `scale(${k.toFixed(3)})`); } }

  // ---- work you can see: parts beat, energy goes up to the counter, growth goes into the wall ----
  const pips = [];
  function send(b, kind) { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('class', `pip ${kind}`); c.setAttribute('r', [2.2, 3.3, 5][sizeOf(b.p)]); $('.pips').append(c);
    const dx = (b.x - wall.cx) / wall.rx, dy = (b.y - wall.cy) / wall.ry, l = Math.hypot(dx, dy) || 1, a = l < 0.05 ? [0, 1] : [dx / l, dy / l]; pips.push({ c, t: 0, from: [b.x, b.y], to: kind === 'g' ? [wall.cx + a[0] * wall.rx, wall.cy + a[1] * wall.ry] : [12, -8] }); }
  function frame(real, speed) {
    if (!aim) return; const near = Math.min(1, real * 7), pace = speed >= 60 ? 1.1 : speed >= 10 ? 0.65 : 0.4;
    if (!calm.matches) { for (const k of ['rx', 'ry', 'cx', 'cy']) wall[k] += (aim[k] - wall[k]) * near;
      bodies.forEach((b, i) => { if (!b || !aim.at[i]) return; b.x += (aim.at[i][0] - b.x) * near; b.y += (aim.at[i][1] - b.y) * near; b.kick *= Math.exp(-real * 7); b.beat += real * pace;
        if (b.beat >= 1) { b.beat %= 1; b.kick = 1; const [e, g] = T.makes[b.p]; if (e) send(b, 'e'); if (g) send(b, 'g'); } });
      for (let i = pips.length - 1; i >= 0; i--) { const q = pips[i]; q.t += real / 0.9; if (q.t >= 1) { q.c.remove(); pips.splice(i, 1); continue; } const k = q.t * q.t; q.c.setAttribute('cx', q.from[0] + (q.to[0] - q.from[0]) * k); q.c.setAttribute('cy', q.from[1] + (q.to[1] - q.from[1]) * k); }
      draw(); }
  }

  // ---- doing it ----
  const spotAt = (node) => { const a = root.getBoundingClientRect(), b = node.getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; };
  const slotAt = (i) => { const a = root.getBoundingClientRect(), b = svg.getBoundingClientRect(); return [b.left - a.left + aim.at[i][0], b.top - a.top + aim.at[i][1]]; };
  function fly(p, from, to, done) { if (calm.matches) return done?.(); const d = document.createElement('div'); d.className = 'fly'; d.innerHTML = icon(p, 40); root.append(d); const at = ([x, y], k) => `translate(${x - 20}px,${y - 20}px) scale(${k})`;
    d.animate([{ transform: at(from, 0.8) }, { transform: at([(from[0] + to[0]) / 2, Math.min(from[1], to[1]) - 14], 1.25), offset: 0.55 }, { transform: at(to, 0.9) }], { duration: 380, easing: 'ease-in-out' }).onfinish = () => { d.remove(); done?.(); }; }
  function act() {
    const s = game.state, o = deal; if (!o?.ok) return; const { c } = o, tile = tiles[`${c.part}:${open(s, c.part)}`];
    if (c.kind === 'splice' || c.kind === 'dig') { const hit = c.kind === 'dig' ? [c.spot] : c.pair.map((x) => x.join(':')); for (const id of o.run) game.choose(id); move = null; update(); hit.forEach((x) => flash(tiles[x])); return; }
    const leaving = bodies.map((b, i) => (b?.out ? i : -1)).filter((i) => i >= 0), back = shuts(s, c.takes), used = {}, from = leaving.map((i) => { const p = slots[i]; used[p] = (used[p] || 0) + 1; return [p, slotAt(i), tiles[`${p}:${open(s, p) - used[p]}`]]; });
    for (const i of leaving) slots[i] = null; const next = { ...s, at: { ...s.at } }; for (const [q] of back) next.at[q]--; next.at[c.part] = (next.at[c.part] || 0) + 1; settle(next, leaving[0] ?? null); // the new part takes the place of the one it was made of
    const i = slots.findIndex((p, k) => p === c.part && (bodies[k]?.p !== p || leaving.includes(k))); if (bodies[i]) { bodies[i].g.remove(); bodies[i] = null; }
    give = null; const start = spotAt(tile); for (const id of o.run) game.choose(id);
    const p = c.part, n = open(game.state, p); sel = c.kind === 'add' && n < spots(game.state, p) && sums(game.state).free > 0 ? { p, i: n } : null; update(); flash(tile); from.forEach(([q, at, to]) => fly(q, at, spotAt(to)));
    const b = bodies[i]; if (b && !calm.matches) { b.away = true; b.g.classList.add('away'); fly(p, start, slotAt(i), () => { b.away = false; b.kick = 1.6; b.g.classList.remove('away'); }); }
  }
  const flash = (node) => { node.classList.remove('flash'); void node.offsetWidth; node.classList.add('flash'); };
  const note = (text) => { const n = $('.note'); put(n.firstElementChild, text); n.classList.remove('show'); void n.offsetWidth; n.classList.add('show'); };

  root.onclick = (e) => {
    const spot = e.target.closest('.spot'), slot = e.target.closest('.slot'), s = game.state;
    if (spot) { const [p, i] = spot.dataset.spot.split(':'), same = sel && sel.p === p && sel.i === +i; if (move && sizeOf(move.p) !== sizeOf(p)) move = null; give = null; sel = same && !move ? null : { p, i: +i }; }
    else if (slot) { const i = +slot.dataset.slot, q = slots[i], ways = deal?.ways?.filter((c) => c.takes.includes(q));
      if (ways?.length) { const k = ways.findIndex((c) => c.id === deal.c.id); give = ways[(k + 1) % ways.length].id; } else { move = null; sel = sel?.slot === i ? null : { slot: i }; } }
    else if (e.target.closest('.main')) return act();
    else if (e.target.closest('.side')) move = move ? null : { ...sel };
    else if (e.target.closest('.cell')) { sel = null; give = null; move = null; } else return;
    update();
  };
  svg.onkeydown = (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.slot')) { e.preventDefault(); e.target.closest('.slot').dispatchEvent(new MouseEvent('click', { bubbles: true })); } };

  function update() {
    const s = game.state, all = game.choices(), r = game.rates(), sum = sums(s), need = nextStage(s); if (sel?.slot != null && !slots[sel.slot]) sel = null;
    const o = (deal = offer(s, all)), shut = new Set(o?.c?.takes ? shuts(s, o.c.takes).map((x) => x.join(':')) : []);
    put($('.e'), fmt(s.energy)); put($('.er'), `+${per(r.energy)}/s`); put($('.g'), fmt(s.growth)); put($('.gn'), need ? `/ ${short(need)}` : ''); put($('.gr'), `+${per(r.growth)}/s`);
    [0, 1, 2].forEach((z) => put($(`.p${z}`), short(price(s, z))));
    const digs = new Set(all.filter((c) => c.kind === 'dig' && c.ok).map((c) => c.spot));
    for (const p of ALL) { const n = open(s, p), can = all.some((c) => c.part === p && c.ok && (c.kind === 'add' || c.kind === 'merge'));
      for (let i = 0; i < spots(s, p); i++) { const id = `${p}:${i}`, t = tiles[id], f = find(s, p, i), on = i < n, cls = `spot${on ? ' open' : i === n ? ' next' : ''}${(i === n && can) || digs.has(id) ? ' can' : ''}${isDug(s, p, i) ? ' dug' : ''}${shut.has(id) ? ' closes' : ''}${move && sizeOf(p) === sizeOf(move.p) && !(sel?.p === p && sel.i === i) ? ' may' : ''}${t.classList.contains('flash') ? ' flash' : ''}`;
        if (t.className !== cls) t.className = cls; html(t.lastElementChild, `${sign(f.icon, f.tag.length > 3 && !on ? 10 : 12)}<span>${f.tag}</span>`); const pressed = String(sel?.p === p && sel.i === i); if (t.getAttribute('aria-pressed') !== pressed) t.setAttribute('aria-pressed', pressed);
        const label = `${on ? 'Open' : `${PARTS[p].name}, covers`}: ${f.text}`; if (t.getAttribute('aria-label') !== label) t.setAttribute('aria-label', label); } }
    if (W) cell(s, sum, o);
    html(say, speak(s, o, sum)); root.classList.toggle('two', s.splices > 0);
    main.hidden = !o; if (o) { const wait = (o.cost - s.energy) / r.energy, [a, b, c] = main.children; put(a, o.label || 'Not yet'); html(b, o.cost ? `${sign('energy', 12)}${short(o.cost)}` : 'free'); put(c, !o.ok && !o.why && wait > 0 ? `in ${time(Math.ceil(wait))}` : ''); main.disabled = !o.ok; main.className = `main${o.ok ? ' go' : ''}`; }
    side.hidden = !(s.splices > 0 && sel?.p); if (!side.hidden) put(side.firstElementChild, move ? 'Stop' : `Move (${s.splices})`); $('.do').hidden = main.hidden && side.hidden;
    if (s.stage > seenStage) { note(s.stage === RESET_STAGE ? 'Ready to divide. Reset when you like.' : `${STAGES[s.stage].name}. ${s.stage - seenStage > 1 ? `${s.stage - seenStage} more places` : 'One more place'}.`); } seenStage = s.stage;
  }
  const watch = new ResizeObserver(() => { const b = svg.getBoundingClientRect(); if (b.width && (b.width !== W || b.height !== H)) { W = b.width; H = b.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); wall = null; aim = null; for (const b of bodies) b?.g.remove(); bodies = []; update(); wall = { ...aim }; draw(); } }); watch.observe(svg);
  return { update, frame, destroy: () => watch.disconnect() };
}
