import { PARTS, PART_IDS, STAGES, icon } from '../parts.js';
import { fmt } from '../../shared/util.js';
import * as R from './rules.js';

const BOLT = '<svg class="u" viewBox="0 0 10 12" aria-label="energy"><path d="M6 0 1 7h3l-1 5 6-8H5.5z"/></svg>';
const LEAF = '<svg class="u" viewBox="0 0 10 12" aria-label="growth"><path d="M5 0 9.5 5H6.8v3H3.2V5H.5zM3.2 9.5h3.6V12H3.2z"/></svg>';
const CSS = `
.v-chain{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto auto;gap:5px;user-select:none;-webkit-user-select:none}
.v-chain .u{width:.75em;height:.9em;fill:currentColor;vertical-align:-.08em;margin-right:2px;flex:none}
.v-chain .top{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.v-chain .meter{background:var(--card);border-radius:10px;padding:3px 7px 5px;line-height:1.2;position:relative;overflow:hidden}
.v-chain .meter b{font-size:17px}.v-chain .meter span{font-size:13px;color:var(--soft)}.v-chain .meter{white-space:nowrap}
.v-chain .meter i{position:absolute;left:0;bottom:0;height:4px;background:var(--ink);opacity:.55}
.v-chain .cell{position:relative;min-height:0}
.v-chain .cell svg.under{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.v-chain .body{fill:var(--card);stroke:var(--line);stroke-width:3}
.v-chain .link{fill:none;stroke:var(--soft);opacity:.75;stroke-linecap:round}
.v-chain .link.rest{stroke-dasharray:2 7}
.v-chain .link.mine{stroke:var(--ink);opacity:1}
.v-chain .link.dead{stroke:var(--bad);stroke-width:2;stroke-dasharray:4 5;opacity:.9}
.v-chain .head{fill:var(--soft);opacity:.9}.v-chain .head.mine{fill:var(--ink);opacity:1}.v-chain .head.dead{fill:var(--bad)}
.v-chain .begin{fill:var(--soft)}
.v-chain .pulse{fill:var(--ink)}
.v-chain .count{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;line-height:1.1;background:var(--card);border-radius:14px;padding:0 7px;white-space:nowrap}
.v-chain .count b{display:block;font-size:30px}
.v-chain .count span{font-size:13px;color:var(--soft)}
.v-chain .nick{text-shadow:0 0 4px var(--bg),0 0 4px var(--bg),0 0 4px var(--bg);position:absolute;left:0;top:0;font-size:13px;color:var(--soft);max-width:86px;line-height:1.15;pointer-events:none}
.v-chain .place{position:absolute;width:var(--p);height:var(--p);margin:calc(var(--p)/-2) 0 0 calc(var(--p)/-2);min-width:0;min-height:0;padding:0;border-radius:50%;border:2px solid var(--line);background:var(--card);transition:left .28s,top .28s;touch-action:none;flex-direction:column;gap:0;line-height:1}
.v-chain .place .icon{width:62%;height:62%}
.v-chain .place.can{border-color:var(--act)}
.v-chain .place.sel{border:3px solid var(--ink);z-index:2}
.v-chain .place.ghost{border:3px dashed var(--act);z-index:2}
.v-chain .place.empty{border-style:dashed;background:var(--sunk);color:var(--soft);font-size:13px}
.v-chain .place.empty b{font-size:20px;line-height:.9}
.v-chain .place.empty.can{background:var(--act);border-color:var(--act);color:var(--onact)}
.v-chain .place.over{background:var(--sunk);border-color:var(--act);border-width:3px}
.v-chain .place.held{z-index:4;transition:none;opacity:.85}
.v-chain .x{position:absolute;min-width:26px;padding:1px 4px;border-radius:9px;background:var(--ink);color:var(--bg);font-size:13px;font-weight:700;text-align:center;line-height:1.2;transform:translate(-50%,-50%);pointer-events:none;transition:left .28s,top .28s;z-index:3;white-space:nowrap}
.v-chain .tag{display:none;font-size:12px;font-weight:650;line-height:1.05;text-align:left;white-space:nowrap}
.v-chain .cell.tags .place.t{border-radius:12px;width:calc(var(--p) + 8px);height:calc(var(--p) + 4px);margin:calc(var(--p)/-2 - 2px) 0 0 calc(var(--p)/-2 - 4px);border-color:var(--act)}
.v-chain .cell.tags .place.t .icon{width:20px;height:20px}
.v-chain .cell.tags .place.t .tag{display:block}
.v-chain .cell.tags .x{display:none}
.v-chain .up,.v-chain .count .up{color:var(--good)}.v-chain .down{color:var(--bad)}.v-chain .same{color:var(--soft)}
.v-chain .pop{position:absolute;font-size:13px;font-weight:700;pointer-events:none;z-index:5;opacity:0;transform:translate(-50%,-50%);white-space:nowrap;text-shadow:0 0 4px var(--card),0 0 4px var(--card)}
.v-chain .stairs{height:46px;display:flex;align-items:flex-end;justify-content:center;gap:2px}
.v-chain .stairs div{flex:1 1 0;max-width:38px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}
.v-chain .stairs div.new:not(:first-child){margin-left:9px}
.v-chain .stairs .icon{flex:none;width:18px;height:18px}
.v-chain .stairs i{width:100%;background:var(--line);border-radius:3px 3px 0 0;transition:height .25s}
.v-chain .stairs .on i,.v-chain .stairs .mine i{background:var(--ink)}
.v-chain .panel{height:146px;display:grid;gap:5px;align-content:end}
.v-chain .kinds{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}
.v-chain .kinds button{padding:2px 4px;gap:5px;justify-content:flex-start;line-height:1.15;font-size:13px;text-align:left;position:relative;overflow:hidden}
.v-chain .kinds .icon{flex:none;width:24px;height:24px}
.v-chain .kinds .t{display:block;white-space:nowrap}.v-chain .kinds .lv{flex:none;width:31px;text-align:center;line-height:1}.v-chain .kinds .lv .icon{display:block;margin:0 auto;width:21px;height:21px}.v-chain .kinds .lv small{display:block;font-size:12px;letter-spacing:-.03em}
.v-chain .kinds .offer{flex:none;font-size:12px;letter-spacing:-.02em;line-height:1.1;color:var(--ink);display:grid}.v-chain .kinds .offer b{font-size:12px;font-weight:600;color:var(--ink)!important}.v-chain .kinds button.new{padding:2px 4px;gap:4px}.v-chain .kinds b{font-size:14px}
.v-chain .kinds .g{font-size:12px;display:flex;gap:4px;white-space:nowrap}
.v-chain .kinds button.can{border-color:var(--act)}
.v-chain .kinds button.can b{color:var(--act)}
.v-chain .kinds button:not(.can){background:var(--bg)}
.v-chain .kinds i{position:absolute;left:0;bottom:0;height:3px;background:var(--act)}
.v-chain .hint{font-size:14px;color:var(--soft);text-align:center}
.v-chain .who{display:grid;grid-template-columns:36px 1fr 44px;gap:8px;align-items:center;line-height:1.2}
.v-chain .who .icon{width:36px;height:36px}
.v-chain .who p{font-size:14px}.v-chain .who h3{font-size:16px}
.v-chain .who .off{padding:0;font-size:20px;border-color:transparent;background:none;align-self:start}
.v-chain .diff{display:flex;gap:16px;justify-content:center;font-size:14px;white-space:nowrap}
.v-chain .diff b{font-weight:700}
.v-chain .acts{display:flex;gap:6px}.v-chain .acts button{flex:1;font-size:14px;line-height:1.1;padding:4px 6px;min-height:46px}.v-chain .acts .go,.v-chain .acts .wide{flex:1.7}
.v-chain .acts button small{color:inherit;font-size:12px}
@media(min-height:760px){.v-chain{gap:8px}.v-chain .stairs{height:62px}.v-chain .stairs .icon{width:22px;height:22px}.v-chain .panel{height:156px}.v-chain .kinds button{min-height:48px}.v-chain .count b{font-size:38px}}
`;

export function mount(stage, game) {
  stage.innerHTML = `<style>${CSS}</style><div class="v-chain">
    <div class="top"><div class="meter"><b class="e"></b> <span class="er"></span></div><div class="meter"><b class="g"></b> <span class="gr"></span><i class="bar"></i></div></div>
    <div class="cell"><svg class="under"><g class="shape"></g><g class="links"></g><circle class="pulse" r="0"/></svg><p class="nick"></p><div class="count"><b></b><span></span></div></div>
    <div class="stairs" aria-hidden="true"></div><div class="panel"></div></div>`;
  const $ = (q) => stage.querySelector(q), cell = $('.cell'), panel = $('.panel'), stairs = $('.stairs'), links = $('.links'), pulse = $('.pulse');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // What the player is doing: look, part, move, add or rebuild. i is a place, kind a part on offer.
  let mode = { is: 'look' }, keys = [], nextKey = 1, sig = '', geo = null, clock = 0, at = -1, flash = 0, held = null, undo = null;
  const nodes = new Map(); // key -> { el, x, pop }
  const S = () => game.state;
  const go = (m) => { mode = m; sig = ''; draw(); };

  // ---- What would happen if
  const rate = (ring, levels) => R.rates({ ...S(), ring, levels: levels || S().levels });
  const swapped = (ring, i, j) => { const r = [...ring]; [r[i], r[j]] = [r[j], r[i]]; return r; };
  const withLevel = (k) => (S().levels[k] ? S().levels : { ...S().levels, [k]: R.firstLevel(S()) });
  const inserted = (k, i) => { const r = [...S().ring]; r.splice(i, 0, k); return r; };
  const rebuilt = (i, k) => S().ring.map((x, j) => (j === i ? k : x));
  /** The cell on screen: the real one, or the one you are considering. */
  const shown = () => {
    const s = S();
    if (mode.is === 'add' && mode.kind) return { ring: inserted(mode.kind, mode.i), levels: withLevel(mode.kind), ghost: mode.i };
    if (mode.is === 'rebuild' && mode.kind) return { ring: rebuilt(mode.i, mode.kind), levels: withLevel(mode.kind), ghost: mode.i };
    return { ring: s.ring, levels: s.levels, ghost: -1 };
  };
  const pct = (a, b) => { const r = b / a; if (Math.abs(r - 1) < 0.005) return ['same', '=']; if (r >= 1.995) return ['up', '×' + (r < 9.95 ? r.toFixed(1) : Math.round(r))]; return r > 1 ? ['up', `+${Math.round((r - 1) * 100)}%`] : ['down', `−${Math.round((1 - r) * 100)}%`]; };
  const chip = (u, a, b) => { const [c, t] = pct(a, b); return `<span class="${c}">${u}${t}</span>`; };
  const gains = (now, r) => chip(BOLT, now.energy, r.energy) + chip(LEAF, now.growth, r.growth);
  /** What a level adds. Always a gain, so no signs. */
  const more = (u, a, b) => { const p = (b / a - 1) * 100; return p < 0.05 ? '' : `<span class="up">${u}${p < 1 ? p.toFixed(1) : Math.round(p)}%</span>`; };
  const shortGains = (now, r) => { const e = r.energy / now.energy - 1, g = r.growth / now.growth - 1; if (Math.max(e, g) < 0.01) return more(...(e > g ? [BOLT, now.energy, r.energy] : [LEAF, now.growth, r.growth])) || '<span class="same">no work</span>'; const a = e * 5 < g ? '' : more(BOLT, now.energy, r.energy), b = g * 5 < e ? '' : more(LEAF, now.growth, r.growth); return (a && b ? a.replace('%', '') + b : a + b) || '<span class="same">no work</span>'; };
  const diff = (now, r) => { const one = (u, a, b) => { const [c] = pct(a, b); return `<span>${u}${c === 'same' ? `${fmt2(a)}/s` : fmt2(a) === fmt2(b) ? `${fmt2(a)}/s <b class="${c}">${pct(a, b)[1]}</b>` : `${fmt2(a)} → <b class="${c}">${fmt2(b)}/s</b>`}</span>`; }; return `<div class="diff">${one(BOLT, now.energy, r.energy)}${one(LEAF, now.growth, r.growth)}</div>`; };
  const score = (now, r) => Math.log(r.energy / now.energy) + Math.log(r.growth / now.growth);

  // ---- Where things are
  function measure() {
    const w = cell.clientWidth, h = cell.clientHeight, s = S(), places = STAGES[s.stage].places, p = Math.max(46, Math.min(66, h * 0.2, w * 0.18)), size = 0.84 + 0.16 * (s.stage / 6);
    const ox = Math.min(w / 2 - 3, h * 0.72) * size, oy = Math.min(h / 2 - 3, w * 0.62) * size;
    return { w, h, p, places, cx: w / 2, cy: h / 2, ox, oy, rx: ox - p / 2 - 9, ry: oy - p / 2 - 9 };
  }
  const spot = (i, k = 1) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / geo.places; return [geo.cx + Math.cos(a) * geo.rx * k, geo.cy + Math.sin(a) * geo.ry * k]; };
  /** A curve from part to part, bent towards the middle, stopping short of both. */
  function curve(i, j) {
    const [ax, ay] = spot(i), [bx, by] = spot(j), mx = (ax + bx) / 2, my = (ay + by) / 2, d = Math.hypot(bx - ax, by - ay), near = d < geo.p * 2.1, k = near ? 0.06 : 0.3;
    const qx = mx + (geo.cx - mx) * k, qy = my + (geo.cy - my) * k, r = geo.p / 2 + 3, a = Math.hypot(qx - ax, qy - ay) || 1, b = Math.hypot(qx - bx, qy - by) || 1;
    const p0 = [ax + ((qx - ax) / a) * r, ay + ((qy - ay) / a) * r], u = [(bx - qx) / b, (by - qy) / b], tip = [bx - u[0] * r, by - u[1] * r], p1 = [tip[0] - u[0] * 8, tip[1] - u[1] * 8];
    return { d: `M${p0[0]} ${p0[1]}Q${qx} ${qy} ${p1[0]} ${p1[1]}`, head: `M${tip[0]} ${tip[1]}L${p1[0] - u[1] * 5.5} ${p1[1] + u[0] * 5.5}L${p1[0] + u[1] * 5.5} ${p1[1] - u[0] * 5.5}Z`, at: (t) => { const v = 1 - t; return [v * v * ax + 2 * v * t * qx + t * t * bx, v * v * ay + 2 * v * t * qy + t * t * by]; } };
  }

  // ---- Drawing
  function node(key) {
    let n = nodes.get(key); if (n) return n;
    const el = document.createElement('button'), x = document.createElement('span'), pop = document.createElement('span');
    el.className = 'place'; x.className = 'x'; pop.className = 'pop'; cell.append(el, x, pop); n = { el, x, pop }; nodes.set(key, n); return n;
  }
  function drawCell() {
    const s = S(), view = shown(), n = view.ring.length, round = R.round(view.ring, s.own), now = game.rates(), price = R.placePrice(s.ring.length);
    while (keys.length < s.ring.length) keys.push(nextKey++); keys.length = s.ring.length;
    let list = [...keys]; if (mode.is === 'add' && mode.kind) list.splice(mode.i, 0, 'ghost');
    for (let i = n; i < geo.places; i++) list.push('empty' + i);
    for (const [k, v] of nodes) if (!list.includes(k)) { v.el.remove(); v.x.remove(); v.pop.remove(); nodes.delete(k); }
    cell.style.setProperty('--p', geo.p + 'px');
    const tags = mode.is === 'move' || (mode.is === 'add' && !!mode.kind); cell.classList.toggle('tags', tags);
    list.forEach((key, i) => {
      const nd = node(key), { el, x, pop } = nd, [px, py] = spot(i), empty = i >= n, k = view.ring[i]; nd.i = i;
      if (!(held && key === held.key)) { el.style.left = px + 'px'; el.style.top = py + 'px'; }
      { const d = Math.hypot(geo.cx - px, geo.cy - py) || 1, f = geo.p / 2 + 12; pop.style.left = px + ((geo.cx - px) / d) * f * 1.25 + 'px'; pop.style.top = py + ((geo.cy - py) / d) * f + 'px'; }
      const [bx, by] = [geo.cx + (px - geo.cx) * (1 + geo.p * 0.42 / Math.max(geo.rx, 1)), geo.cy + (py - geo.cy) * (1 + geo.p * 0.42 / Math.max(geo.ry, 1))]; 
      const works = empty ? [] : round.steps.filter((q) => q.i === i).map((q) => q.x); x.hidden = empty; x.textContent = '×' + works.join('+'); const half = 9 + works.join('+').length * 4.4; x.style.left = Math.max(half, Math.min(geo.w - half, bx)) + 'px'; x.style.top = Math.max(9, Math.min(geo.h - 9, by)) + 'px';
      let cls = 'place', html, label;
      if (empty) {
        const can = s.energy >= price, first = i === n; html = first ? `<b>+</b><span>${fmt(price)}</span>` : '<b>+</b>'; label = `Empty place, ${fmt(price)} energy`; cls += ' empty' + (can && first && mode.is !== 'add' ? ' can' : '');
      } else {
        const mine = mode.i === i && mode.is !== 'look' && mode.is !== 'add' && mode.is !== 'moved'; let tag = '';
        if (tags) {
          const r = mode.is === 'move' ? (i === mode.i ? null : rate(swapped(s.ring, mode.i, i))) : rate(inserted(mode.kind, i), view.levels);
          if (r && !(mode.is === 'move' && s.ring[i] === s.ring[mode.i])) { tag = `<span class="tag">${gains(now, r).replace('</span><span', '</span><br><span')}</span>`; cls += ' t'; }
        }
        if (mine) cls += ' sel'; if (i === view.ghost) cls += ' ghost';
        html = icon(k) + tag; label = `${PARTS[k].name}, place ${i + 1}, works ×${works.join(' and ×')}`;
      }
      el.className = cls + (held && key === held.key ? ' held' : ''); el.setAttribute('aria-label', label);
      if (nd.html !== html) { el.innerHTML = html; nd.html = html; }
    });
    // the body, where the pulse starts, and who sets off whom
    $('.shape').innerHTML = `<ellipse class="body" cx="${geo.cx}" cy="${geo.cy}" rx="${geo.ox}" ry="${geo.oy}"/>`;
    const sel = mode.is === 'part' ? mode.i : view.ghost, used = new Set(); let out = '';
    const line = (i, j, cls, w) => { const c = curve(i, j); return `<path class="link ${cls}" d="${c.d}" stroke-width="${w}"/><path class="head ${cls}" d="${c.head}"/>`; };
    for (const q of round.steps) if (q.from >= 0) { used.add(q.from + '>' + q.i).add(q.i + '>' + q.from); out += line(q.from, q.i, (q.how === 'rest' ? 'rest ' : '') + (sel === q.from || sel === q.i ? 'mine' : ''), Math.min(6, 1.6 + q.x * 0.45)); }
    if (sel >= 0) for (const j of R.targets(view.ring, s.own, sel)) if (j !== sel && !used.has(sel + '>' + j)) out += line(sel, j, 'dead', 2);
    links.innerHTML = out;
    // the stairs: one round read from left to right
    const top = Math.max(6, round.longest), high = stairs.clientHeight - (geo.h > 330 ? 24 : 19);
    stairs.innerHTML = round.steps.map((q, a) => `<div class="${a && q.chain !== round.steps[a - 1].chain ? 'new' : ''} ${sel === q.i ? 'mine' : ''}">${icon(view.ring[q.i], 18)}<i style="height:${Math.max(3, (q.x / top) * high)}px"></i></div>`).join('');
    $('.nick').textContent = R.nickname(s);
    const lens = []; for (const q of round.steps) lens[q.chain] = (lens[q.chain] || 0) + 1;
    chains = !n ? '' : lens.length > 1 ? `${lens.length} chains` : n > 1 ? 'one long chain' : ''; if (!n) $('.count b').textContent = '';
    trail = { view, round, path: round.steps.map((q, a) => (q.from >= 0 && q.how !== 'late' ? curve(q.from, q.i).at : a ? curve(round.steps[a - 1].i, q.i).at : () => spot(q.i))) }; at = -1;
  }
  let trail = null, chains = '';

  const hint = () => { const s = S(), fresh = PART_IDS.filter((k) => R.KINDS[k].from > 0 && R.arrived(s, k) && !s.levels[k]).map((k) => PARTS[k].name.toLowerCase());
    if (s.ring.length < geo.places) return !fresh.length ? 'There is room for one more part' : fresh.length < 3 ? `Room for one more. New: ${fresh.join(', ')}` : 'Room for one more, and new parts to try';
    return s.ring.length > 1 ? 'What works last works hardest' : 'It works. Now give it some company'; };
  /** Why a part sets off nothing where it stands. */
  const stuck = (i) => { const { ring, own } = S(); if (ring[i] === 'golgi' && ring[R.mod(i - 1, ring.length)] === 'golgi') return ' <span class="down">But not of another golgi body.</span>'; if (!R.sends(ring[i], own) || R.round(ring, own).steps.some((q) => q.from === i && q.how !== 'rest')) return ''; const t = R.targets(ring, own, i).filter((j) => j !== i); return ` <span class="down">${t.length ? 'Too late here: already worked.' : 'There is none yet.'}</span>`; };
  function drawPanel() {
    const s = S(), now = game.rates(), who = (k, lv, text) => `<div class="who">${icon(k, 36)}<div><h3>${PARTS[k].name}, level ${lv}</h3><p>${text}</p></div><button class="off" data-do="look" aria-label="Close">✕</button></div>`;
    if (mode.is === 'look') {
      if (!s.ring.length) { panel.innerHTML = '<p class="hint">An empty bubble in a warm puddle.<br>Tap the + to give it a first part.</p>'; return; }
      const kinds = PART_IDS.filter((k) => s.ring.includes(k));
      panel.innerHTML = (kinds.length <= 6 ? `<p class="hint">${hint()}</p>` : '') + `<div class="kinds">${kinds.map((k) => { const c = R.levelPrice(s, k); return `<button data-level="${k}" data-cost="${c}" aria-label="${PARTS[k].name} to level ${s.levels[k] + 1}, ${fmt(c)} energy"><span class="lv">${icon(k, 24)}<small>lv ${s.levels[k]}</small></span><span class="t"><b>${fmt(c)}</b><span class="g">${shortGains(now, rate(s.ring, { ...s.levels, [k]: s.levels[k] + 1 }))}</span></span><i></i></button>`; }).join('')}</div>`;
    } else if (mode.is === 'part') {
      const k = s.ring[mode.i], c = R.levelPrice(s, k), left = R.rebuilds(s), copies = s.ring.filter((x) => x === k).length;
      panel.innerHTML = who(k, s.levels[k], R.ruleOf(s.own, k, s.levels[k]) + stuck(mode.i)) + diff(now, rate(s.ring, { ...s.levels, [k]: s.levels[k] + 1 })) + `<div class="acts"><button class="wide" data-level="${k}" data-cost="${c}"><span>Level ${s.levels[k] + 1}${copies > 1 ? `, all ${copies}` : ''}<br>${fmt(c)} energy</span></button><button data-do="move" ${s.ring.length < 2 ? 'disabled' : ''}><span>Move<br><small>free</small></span></button><button data-do="rebuild" ${left ? '' : 'disabled'}><span>Rebuild<br><small>${left ? `${left} left` : s.stage < 6 ? 'next stage' : 'none left'}</small></span></button></div>`;
    } else if (mode.is === 'move') {
      const k = s.ring[mode.i];
      panel.innerHTML = `<div class="who">${icon(k, 36)}<div><h3>Swap the ${PARTS[k].name.toLowerCase()} with…</h3><p>${held ? 'Let go over a part.' : 'Tap a part.'} The numbers say what would change.</p></div><button class="off" data-do="look" aria-label="Close">✕</button></div><div class="next">${diff(now, held?.hover != null ? rate(swapped(s.ring, mode.i, held.hover)) : now)}</div><div class="acts"><button data-do="part">Back</button></div>`;
    } else if (mode.is === 'moved') {
      const c = R.round(s.ring, s.own).chains;
      panel.innerHTML = `<p class="hint">${c === 1 ? 'Swapped. Everything goes off in one chain.' : 'Swapped.'}</p>${diff(undo.before, now)}<div class="acts"><button data-do="undo">Swap back</button><button data-do="move">Move again</button><button class="wide" data-do="look">Done</button></div>`;
    } else {
      const add = mode.is === 'add', price = R.placePrice(s.ring.length);
      if (!mode.kind) {
        panel.innerHTML = `<div class="kinds">${PART_IDS.map((k) => { if (!R.arrived(s, k)) return `<button disabled class="new" aria-label="${PARTS[k].name}, from stage ${R.KINDS[k].from + 1}">${icon(k, 24)}<span class="offer"><b>${PARTS[k].name}</b>from stage ${R.KINDS[k].from + 1}</span></button>`;
          if (!add && k === s.ring[mode.i]) return `<button disabled class="new">${icon(k, 24)}<span class="offer"><b>${PARTS[k].name}</b>is here now</span></button>`;
          const lv = withLevel(k), opts = add ? Array.from({ length: s.ring.length + 1 }, (_, i) => rate(inserted(k, i), lv)) : [rate(rebuilt(mode.i, k), lv)], best = opts.sort((a, b) => score(now, b) - score(now, a))[0];
          return `<button data-kind="${k}" class="can new" aria-label="${PARTS[k].name}">${icon(k, 24)}<span class="offer"><b>${PARTS[k].name}</b>${gains(now, best)}</span></button>`; }).join('')}</div>`;
      } else {
        const v = shown();
        panel.innerHTML = who(mode.kind, v.levels[mode.kind], R.ruleOf(s.own, mode.kind, v.levels[mode.kind])) + diff(now, rate(v.ring, v.levels)) + `<div class="acts"><button data-do="back">Other part</button>${add ? `<button class="wide" data-put data-cost="${price}"><span>Put it here<br>${fmt(price)} energy</span></button>` : '<button class="go" data-put data-cost="0"><span>Rebuild<br><small>free, once a stage</small></span></button>'}</div>`;
      }
    }
  }

  function draw() {
    const s = S();
    if (mode.i >= s.ring.length && mode.is !== 'add') mode = { is: 'look' };
    if (mode.is === 'add' && (s.ring.length >= STAGES[s.stage].places)) mode = { is: 'look' };
    const w = cell.clientWidth, h = cell.clientHeight, sg = JSON.stringify([s.ring, s.levels, s.stage, s.rebuilt, s.own, mode, w, h, s.energy >= R.placePrice(s.ring.length)]);
    if (sg !== sig) { sig = sg; geo = measure(); drawCell(); drawPanel(); }
    for (const b of panel.querySelectorAll('[data-cost]')) { const c = +b.dataset.cost, can = s.energy >= c; b.disabled = !can && !b.closest('.kinds'); b.classList.toggle(b.closest('.kinds') ? 'can' : 'go', can); const bar = b.querySelector('i'); if (bar) bar.style.width = can ? '0' : (100 * s.energy) / c + '%'; }
    const r = game.rates(), next = R.nextStage(s);
    $('.e').innerHTML = BOLT + fmt(s.energy); $('.er').textContent = `+${fmt2(r.energy)}/s`;
    $('.g').innerHTML = LEAF + fmt(s.growth); $('.gr').textContent = next ? `/${fmt(next)} +${fmt2(r.growth)}/s` : `+${fmt2(r.growth)}/s`;
    $('.bar').style.width = next ? Math.min(100, (100 * s.growth) / next) + '%' : '100%';
  }
  const fmt2 = (n) => (n < 1 ? n.toFixed(2) : fmt(n));

  // ---- Acting
  const act = (id) => { const best = S().best; game.choose(id); if (S().best > best && S().ring.length > 1) flash = 6; clock = 0; at = -1; };
  function swap(i, j) { const before = game.rates(); [keys[i], keys[j]] = [keys[j], keys[i]]; mode = { is: 'moved', i: j }; undo = { i, j, before }; act(`swap:${i}:${j}`); sig = ''; draw(); }
  function tapPlace(i) {
    const s = S(), n = s.ring.length;
    if (mode.is === 'add' && mode.kind) return go({ ...mode, i: Math.min(i, n) });
    if (mode.is === 'rebuild' && mode.kind) return;
    if (mode.is === 'move' && i < n) { if (i === mode.i) return go({ is: 'part', i }); return swap(mode.i, i); }
    if (i >= n) return go(mode.is === 'add' ? { is: 'look' } : { is: 'add', i: n });
    go(mode.is === 'part' && mode.i === i ? { is: 'look' } : { is: 'part', i });
  }
  for (const x of [panel, cell]) x.addEventListener('contextmenu', (e) => e.preventDefault());
  // Holding a level button keeps buying.
  let repeat = 0, bought = 0;
  const release = () => { clearTimeout(repeat); repeat = 0; };
  panel.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-level]'); release(); bought = 0; if (!b) return; const k = b.dataset.level;
    const again = () => { if (S().energy < R.levelPrice(S(), k) || mode.is !== 'look' && mode.is !== 'part') return release(); bought++; act('level:' + k); sig = ''; draw(); repeat = setTimeout(again, 160); }; repeat = setTimeout(again, 450); });
  addEventListener('pointerup', release); addEventListener('pointercancel', release);
  panel.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset; if (d.level && bought) { bought = 0; return; }
    if (d.level) { if (S().energy >= +d.cost) act('level:' + d.level); }
    else if (d.kind) go({ ...mode, kind: d.kind });
    else if ('put' in d) { const m = mode; if (m.is === 'add') { keys.splice(m.i, 0, nextKey++); mode = { is: 'look' }; act(`add:${m.kind}:${m.i}`); } else { mode = { is: 'part', i: m.i }; act(`rebuild:${m.i}:${m.kind}`); } sig = ''; draw(); }
    else if (d.do === 'undo') { swap(undo.i, undo.j); go({ is: 'part', i: undo.i }); }
    else if (d.do === 'back') go({ is: mode.is, i: mode.is === 'add' ? S().ring.length : mode.i });
    else if (d.do) go({ is: d.do, i: mode.i });
  };
  // Tap a part, or drag it onto another one. Dragging is a shortcut for Move.
  let down = null, justDragged = 0;
  const placeOf = (el) => { const b = el.closest?.('.place'); for (const [key, v] of nodes) if (v.el === b) return { key, i: v.i }; return null; };
  cell.addEventListener('pointerdown', (e) => { const p = placeOf(e.target); if (p && e.isPrimary) down = { ...p, x: e.clientX, y: e.clientY, id: e.pointerId }; });
  const moveOn = (e) => {
    if (!down || e.pointerId !== down.id) return; const n = S().ring.length;
    if (!held) { if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 12 || down.i >= n || n < 2 || mode.is === 'add' || mode.is === 'rebuild') return; held = { key: down.key, hover: null }; mode = { is: 'move', i: down.i }; sig = ''; draw(); }
    const box = cell.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top, el = nodes.get(held.key).el; el.style.left = x + 'px'; el.style.top = y + 'px';
    let over = null; for (let i = 0; i < n; i++) { const [px, py] = spot(i); if (i !== mode.i && Math.hypot(px - x, py - y) < geo.p * 0.7) over = i; }
    if (over !== held.hover) { held.hover = over; for (const v of nodes.values()) v.el.classList.toggle('over', v.i === over && v.el !== el); const now = game.rates(); panel.querySelector('.next').innerHTML = diff(now, over == null ? now : rate(swapped(S().ring, mode.i, over))); }
  };
  const drop = () => { if (held) { const i = mode.i, j = held.hover; held = null; justDragged = performance.now(); if (j != null) swap(i, j); else go({ is: 'look' }); } down = null; };
  addEventListener('pointermove', moveOn); addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  cell.addEventListener('click', (e) => { if (performance.now() - justDragged < 80) return; const p = placeOf(e.target); if (p) tapPlace(p.i); else if (mode.is !== 'look') go({ is: 'look' }); });

  // ---- The rhythm. One round is shown in 10, 3.4 or 2.2 real seconds: at high speed you see the order, not every round.
  function frame(real, speed) {
    if (!trail || !geo) return; const { round, path, view } = trail, steps = round.steps; if (!steps.length) { pulse.setAttribute('r', 0); return; }
    const len = speed >= 60 ? 2.2 : speed >= 10 ? 3.4 : R.NUM.round / S().pace, units = steps.length + 1.2; clock = (clock + (real * units) / len) % units; flash = Math.max(0, flash - real); say(flash ? `Longest yet: ×${S().best}` : chains, !!flash);
    const a = Math.min(steps.length - 1, Math.floor(clock)), t = clock - a, q = steps[a], [x, y] = path[a](calm ? 1 : Math.min(1, t / 0.55)), resting = clock > steps.length;
    pulse.setAttribute('cx', x); pulse.setAttribute('cy', y); pulse.setAttribute('r', resting ? 0 : 5 + Math.min(5, q.x * 0.5));
    if (!resting && a !== at && t >= 0.5) hit(a, q, view, speed); if (clock < at) at = -1;
  }
  let said = ''; const say = (t, big) => { if (t !== said) { said = t; const e = $('.count span'); e.textContent = t; e.className = big ? 'up' : ''; } };
  function hit(a, q, view, speed) {
    at = a; const nd = [...nodes.values()].find((v) => v.i === q.i); $('.count b').textContent = '×' + q.x;
    [...stairs.children].forEach((d, i) => d.classList.toggle('on', i === a));
    if (!nd || calm) return; nd.el.animate([{ transform: 'scale(1)' }, { transform: `scale(${1.1 + Math.min(0.22, q.x * 0.025)})`, borderColor: 'var(--ink)' }, { transform: 'scale(1)' }], { duration: 320 });
    if (speed < 60 && !cell.classList.contains('tags')) { const m = R.makes({ ...S(), ring: view.ring, levels: view.levels }, q.i), p = nd.pop; p.innerHTML = (m.e ? BOLT + '+' + fmt(m.e * q.x) + ' ' : '') + (m.g ? LEAF + '+' + fmt(m.g * q.x) : ''); p.animate([{ opacity: 0, transform: 'translate(-50%,-20%)' }, { opacity: 1, transform: 'translate(-50%,-50%)', offset: 0.25 }, { opacity: 1, transform: 'translate(-50%,-60%)', offset: 0.7 }, { opacity: 0, transform: 'translate(-50%,-90%)' }], { duration: 900 }); }
  }
  return { update: draw, frame, destroy() { removeEventListener('pointermove', moveOn); removeEventListener('pointerup', drop); removeEventListener('pointercancel', drop); removeEventListener('pointerup', release); removeEventListener('pointercancel', release); release(); } };
}
