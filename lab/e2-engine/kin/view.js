// Kin on screen: the parts sit in a ring, and everything one part does for another is a line across the cell.
import { PARTS, PART_IDS, icon } from '../parts.js';
import { fmt, time } from '../../shared/util.js';
import { TRAITS, KINDS, inspect, bonds, rates, identity, places, traitsOf, textOf, related, known, nextStage, thisStage, choose } from './rules.js';

const MARK = {
  food: '<path d="M0-6.5 6.8 5.5H-6.8Z"/>', code: '<path d="M0-7 7 0 0 7-7 0Z"/>',
  thread: '<path d="M-6.5 2.5C-4-6-1.5-4 0 0S4 6 6.5-2.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
  bag: '<circle r="4.9" fill="none" stroke="currentColor" stroke-width="3.2"/>',
};
const mark = (t, size = 13) => `<svg class="mark ${t}" width="${size}" height="${size}" viewBox="-8 -8 16 16" fill="currentColor" aria-hidden="true">${MARK[t]}</svg>`;
const TRAIT_OF = { food: 'food', meal: 'food', code: 'code', thread: 'thread', bag: 'bag' }; // the other reasons are drawn as plain dots
const per = (n) => (n < 0.995 ? n.toFixed(2) : n < 9.95 ? n.toFixed(1) : fmt(n));
const round = (n) => fmt(n).replace(/(\.\d*?)0+(?=\D|$)/, '$1').replace(/\.(?=\D|$)/, '');
const pct = (n) => `${Math.round(n * 100)}%`;
const x1 = (b) => (1 + b).toFixed(1);
const makes = (k) => (KINDS[k].makes[0] ? (KINDS[k].makes[1] ? 'both' : 'energy') : 'growth');
const lower = (k) => PARTS[k].name.toLowerCase();
const CSS = `
.v-kin{--food:light-dark(#a4500a,#f2a65a);--code:light-dark(#5a46b8,#b5a8ff);--thread:light-dark(#a02a68,#f58fc0);--bag:light-dark(#00695f,#5fd3c4);height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:6px}
.v-kin .food{color:var(--food)}.v-kin .code{color:var(--code)}.v-kin .thread{color:var(--thread)}.v-kin .bag{color:var(--bag)}
.v-kin .top{display:grid;grid-template-columns:minmax(118px,auto) auto;justify-content:space-between;gap:10px;line-height:1.2}
.v-kin .top b{font-size:19px}.v-kin .top div{white-space:nowrap}.v-kin .top small{display:block}
.v-kin .up{color:var(--good);font-weight:650}.v-kin .down{color:var(--bad);font-weight:650}
.v-kin .cell{position:relative;min-height:0;touch-action:manipulation}
.v-kin .cell>svg{position:absolute;inset:0;width:100%;height:100%}
.v-kin .who{position:absolute;left:0;top:0;font-weight:700;font-size:16px;line-height:1.1;max-width:38%}
.v-kin .who small{display:block;font-weight:400}
.v-kin .tally{position:absolute;right:0;top:0;display:grid;grid-template-columns:auto auto;gap:2px 9px;font-size:14px;font-weight:650;line-height:1.1}
.v-kin .tally span{display:flex;align-items:center;gap:4px}.v-kin .tally i{font-style:normal;color:var(--ink);min-width:9px}
.v-kin .body{fill:var(--card)}.v-kin .wall{fill:none;stroke:var(--line);stroke-width:4}.v-kin .grown{fill:none;stroke:var(--ink);stroke-width:4;stroke-linecap:round}
.v-kin .bond{fill:none;stroke:currentColor;stroke-width:1.6;opacity:.38}.v-kin .bond.plain{color:var(--soft);stroke-dasharray:1.5 5;opacity:.4}
.v-kin .bond.mine{stroke-width:3.2;opacity:.95}.v-kin .bond.new{stroke-width:3.2;opacity:.95;stroke-dasharray:7 5}
.v-kin .tok.plain{color:var(--soft)}
.v-kin .part{position:absolute;left:0;top:0;width:60px;height:62px;margin:-31px 0 0 -30px;padding:0;border:0;background:none;display:block;min-height:0}
.v-kin .part:active:not(:disabled){transform:none}
.v-kin .disc{position:absolute;left:7px;top:0;width:46px;height:46px;border-radius:50%;background:var(--card);border:1.5px solid var(--line);display:grid;place-items:center}
.v-kin .part[aria-pressed=true]{background:none;color:var(--ink)}
.v-kin .part[aria-pressed=true] .disc{border:3px solid var(--ink)}
.v-kin .size{z-index:1;position:absolute;right:2px;top:-3px;min-width:19px;height:19px;border-radius:10px;padding:0 4px;background:var(--sunk);border:1.5px solid var(--card);font-size:12.5px;line-height:16px;font-weight:650;text-align:center}
.v-kin .left .size{right:auto;left:2px}
.v-kin .part.can .size{background:var(--act);color:var(--onact)}
.v-kin .pop .tag{animation:kin-pop .8s}.v-kin .pop.worse .tag{animation-name:kin-drop}.v-kin .who.pop{animation:kin-pop .8s;transform-origin:0 0}
@keyframes kin-pop{30%{scale:1.4;color:var(--good)}}@keyframes kin-drop{30%{scale:.8;color:var(--bad)}}
.v-kin .bye{position:absolute;margin:-18px 0 0 -18px;pointer-events:none;animation:kin-bye 1.6s ease-in forwards}@keyframes kin-bye{to{translate:var(--dx) var(--dy);rotate:70deg;opacity:0}}
.v-kin .empty .disc{border:2px dashed var(--act);color:var(--act);font-size:26px;font-weight:400;line-height:1}
.v-kin .part.try .disc{border:3px dashed var(--act)}
.v-kin .tag{z-index:1;position:absolute;left:50%;transform:translateX(-50%);bottom:0;display:flex;align-items:center;gap:2px;font-size:12.5px;font-weight:650;line-height:16px;background:var(--card);border-radius:8px;padding:0 4px;white-space:nowrap}
.v-kin .panel{height:212px;display:flex;flex-direction:column;gap:5px}
.v-kin .panel .fill{flex:1;min-height:0;line-height:1.28}
.v-kin .panel .note{margin-top:-4px;line-height:1.2}
.v-kin .panel h3{font-size:17px;line-height:1.2;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.v-kin .panel h3 small{font-weight:400}
.v-kin .helps{display:flex;flex-wrap:wrap;gap:0 9px;align-items:center}.v-kin .help{display:inline-flex;align-items:center;gap:2px;font-size:14px}
.v-kin .ghost{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:1.5px dashed var(--line);background:var(--card);color:var(--soft);display:grid;place-items:center;align-content:center;line-height:0;opacity:.85}
.v-kin .chip{display:inline-flex;align-items:center;gap:3px;font-size:13px;font-weight:650}
.v-kin .tray{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
.v-kin .tray button{flex-direction:column;gap:0;padding:2px;min-height:44px;font-size:12px;line-height:1.1}
.v-kin .tray button>span{display:flex;align-items:center;gap:2px}
.v-kin .tray button[aria-pressed=true]{background:var(--card);color:var(--ink);border:3px solid var(--ink);padding:0}
.v-kin .tray .far{border-style:dashed;color:var(--soft)}
.v-kin .do{display:flex;gap:6px}.v-kin .do button{flex-direction:column;gap:0;line-height:1.15;min-height:46px}.v-kin .do .main{flex:1}.v-kin .do small{color:inherit}
@media(min-height:760px){.v-kin .panel{height:236px}.v-kin .tray button{min-height:54px}}
`;

export function mount(stage, game) {
  stage.innerHTML = `<style>${CSS}</style><div class="v-kin"><div class="top"><div class="e"></div><div class="g"></div></div>
    <div class="cell"><svg aria-hidden="true"><path class="body"/><path class="wall"/><path class="grown" pathLength="1"/><g class="lines"></g><g class="toks"></g></svg><div class="who"></div><div class="tally"></div><div class="parts"></div></div>
    <div class="panel"></div></div>`;
  const $ = (q) => stage.querySelector(q), cell = $('.cell'), panel = $('.panel'), partsEl = $('.parts');
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let sel = null, tray = false, want = null; // chosen place, choosing who goes there, and who is being tried on
  let named = ''; let W = 0, H = 0, seats = [], pos = [], goal = [], list = [], drawn = '', shown = '', clock = 0, wallKey = '';

  const s = () => game.state, count = () => places(s());
  const act = () => (want ? (s().parts[sel] ? `swap:${sel}:${want}` : `add:${want}`) : null);
  const option = (cid) => game.choices().find((c) => c.id === cid);
  /** The cell as it would be after a choice, whatever it costs. */
  const after = (cid) => { const c = structuredClone(s()); c.energy = 1e300; return choose(c, cid) ? c : null; };
  const firstEmpty = () => (s().parts.length < count() ? s().parts.length : null);
  function pick(i) {
    const e = firstEmpty(); if (i >= s().parts.length && i !== e) { for (const l of [seats, pos, goal]) [l[e], l[i]] = [l[i], l[e]]; i = e; } // fill the place that was tapped
    sel = i; want = null; tray = !s().parts[i]; redraw(); }
  function redraw() { shown = ''; drawn = ''; update(); }

  // --- where everything sits
  const oval = () => { const grow = 0.7 + 0.3 * (count() - 3) / 6, rx = Math.min(W / 2 - 3, 190) * grow, ry = Math.min(H / 2 - 3, rx * 1.12 + 20) * (H < 260 ? 0.82 + 0.18 * (count() - 3) / 6 : grow); return [rx, ry]; };
  function layout() {
    const [rx, ry] = oval(), a = rx - 34, b = ry - 37, n = count(), N = 720, pts = [], len = [0];
    for (let i = 0; i <= N; i++) { const t = -Math.PI / 2 + i / N * 2 * Math.PI; pts.push([a * Math.cos(t), b * Math.sin(t)]); if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], (pts[i][1] - pts[i - 1][1]) * (H < 260 ? 1.6 : 1))); }
    const ring = Array.from({ length: n }, (_, k) => { const want = len[N] * k / n; return pts[len.findIndex((l) => l >= want - 1e-9)]; }).map(([x, y]) => [x + W / 2, y + H / 2 - 2]);
    seats = seats.filter((x) => x < n); for (let k = 0; seats.length < n; k++) if (!seats.includes(k)) seats.push(k);
    goal = seats.map((k) => ring[k]);
    const d = `M${W / 2} ${H / 2 - ry}a${rx} ${ry} 0 0 1 0 ${2 * ry}a${rx} ${ry} 0 0 1 0 ${-2 * ry}Z`;
    for (const c of ['.body', '.wall', '.grown']) $(c).setAttribute('d', d);
  }
  const mid = (p, q, f) => { return [(p[0] + q[0]) / 2 * (1 - f) + W / 2 * f, (p[1] + q[1]) / 2 * (1 - f) + H / 2 * f]; };
  const along = (p, m, q, t) => [(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * m[0] + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * m[1] + t * t * q[1]];
  const spot = (i) => (i < 0 ? [W / 2, H / 2] : pos[i] || goal[i] || [W / 2, H / 2]);

  // --- drawing
  const chips = (k) => traitsOf(s(), k).map((t) => `<span class="chip ${t}">${mark(t)}${TRAITS[t].name}</span>`).join('');
  const change = (a, b, unit = '') => (Math.abs(b / a - 1) < 1e-6 ? '' : ` → <span class="${b > a ? 'up' : 'down'}">${per(b)}${unit}</span>`);
  let last = []; // bonuses at the last real change, to show who got better
  const pop = (i, p) => { const b = last[i]; return b == null || Math.abs(b - p.bonus) < 1e-6 ? '' : p.bonus > b ? 'pop' : 'pop worse'; };
  function drawCell(then) {
    const now = inspect(s()), next = then && inspect(then), n = count(), opts = Object.fromEntries(game.choices().filter((c) => c.kind === 'grow').map((c) => [c.place, c.ok]));
    const key = JSON.stringify([now.map((p) => [p.kind, p.size, p.bonus]), opts, n, sel, want, s().ghost, W, H]); if (key === drawn) return; drawn = key;
    layout(); pos = goal.map((g, i) => (pos[i] && !calm && game.speed ? pos[i] : g));
    partsEl.innerHTML = goal.map((_, i) => { const p = now[i], q = next?.[i], show = q || p, press = `aria-pressed="${sel === i}"`;
      if (!show) return `<button class="part empty" data-i="${i}" ${press} aria-label="Empty place"><span class="disc">+</span></button>`;
      const above = goal.find(([x, y]) => goal[i][1] - y > 20 && goal[i][1] - y < 78 && Math.abs(goal[i][0] - x) < 58), left = above && above[0] > goal[i][0]; const g = Math.round(24 + 2.2 * Math.min(show.size, 8)), trying = q && p?.kind !== q.kind, was = p && !trying ? p.bonus : null;
      const m = next && was != null && Math.abs(q.bonus - was) > 1e-6 ? `<span class="${q.bonus > was ? 'up' : 'down'}">${x1(was)}→${x1(q.bonus)}</span>` : `×${x1(show.bonus)}`;
      return `<button class="part ${left ? 'left' : ''} ${trying ? 'try' : ''} ${opts[i] && !next ? 'can' : ''} ${next ? '' : pop(i, p)}" data-i="${i}" ${press} aria-label="${PARTS[show.kind].name}, size ${show.size}"><span class="disc">${icon(show.kind, g)}</span><span class="size">${show.size}</span><span class="tag">${next && m[0] === '<' ? '' : traitsOf(s(), show.kind).map((t) => mark(t, 12)).join('')}${m}</span></button>`; }).join('');
    const old = new Set(then ? bonds(s()).map((b) => `${b.from}>${b.to}${b.why}`) : []);
    list = bonds(then || s()).map((b) => ({ ...b, trait: TRAIT_OF[b.why], mine: b.from === sel || b.to === sel, fresh: !!then && (!old.has(`${b.from}>${b.to}${b.why}`) || b.from === sel || b.to === sel) }));
    $('.lines').innerHTML = list.map((b) => `<path class="bond ${b.trait || 'plain'} ${b.fresh ? 'new' : b.mine ? 'mine' : ''}"/>`).join('');
    const c = then || s(), dead = c.genes.leftovers && c.ghost; if (dead) partsEl.insertAdjacentHTML('beforeend', `<div class="ghost" role="img" aria-label="Ghost of the ${lower(dead)}" style="left:${W / 2}px;top:${H / 2}px">${icon(dead, 26)}<span>${traitsOf(c, dead).map((t) => mark(t, 11)).join('')}</span></div>`);
    $('.toks').innerHTML = list.map((b) => `<g class="tok ${b.trait || 'plain'}" fill="currentColor">${b.trait ? MARK[b.trait] : '<circle r="2.4"/>'}</g>`).join('') + now.map((p) => `<circle class="out" r="${KINDS[p.kind].makes[0] ? 3.5 : 0}" fill="var(--ink)"/>`).join('');
    if (!next) last = now.map((p) => p.bonus);
    place(); tokens();
  }
  function place() {
    [...partsEl.querySelectorAll('.part')].forEach((b, i) => { b.style.left = pos[i][0] + 'px'; b.style.top = pos[i][1] + 'px'; });
    const paths = $('.lines').children; list.forEach((b, i) => { const p = spot(b.from), q = spot(b.to), m = mid(p, q, b.trait ? 0.5 : 0.15); b.p = p; b.m = m; b.q = q; paths[i].setAttribute('d', `M${p[0]} ${p[1]}Q${m[0]} ${m[1]} ${q[0]} ${q[1]}`); });
  }

  function drawTop(then) {
    const st = s(), r = game.rates(), q = then && rates(then), next = nextStage(st), left = next && (next - st.growth) / (q || r).growth;
    $('.e').innerHTML = `<b>${fmt(st.energy)}</b> energy<small>+${per(r.energy)}/s${q ? change(r.energy, q.energy) : ''}</small>`;
    $('.g').innerHTML = `<b>${fmt(st.growth)}</b> ${next ? `of ${round(next)}` : ''} growth<small>+${per(r.growth)}/s${q ? change(r.growth, q.growth) : next ? `, ${count() < 9 ? 'new place' : 'next stage'} in ${time(left).replace(/ h .*/, ' h')}` : ''}</small>`;
    const now = identity(st), will = then ? identity(then) : now; if (named && named !== now) { $('.who').classList.remove('pop'); void cell.offsetWidth; $('.who').classList.add('pop'); } named = now;
    $('.who').innerHTML = `${now}${will !== now && will !== 'Undecided' ? `<small>→ <span class="up">${will}</span></small>` : ''}`;
    const c = then || st; $('.tally').innerHTML = Object.keys(TRAITS).map((t) => `<span class="${t}" title="${TRAITS[t].name}">${mark(t, 14)}<i>${c.parts.reduce((n, p) => n + traitsOf(c, p.kind).includes(t), 0) + (c.genes.leftovers && c.ghost && traitsOf(c, c.ghost).includes(t) ? 1 : 0)}</i></span>`).join('');
    const from = thisStage(st), f = next ? Math.max(0, Math.min(1, (st.growth - from) / (next - from))) : 1; $('.grown').setAttribute('stroke-dasharray', `${f} 2`);
  }

  const wait = (cost) => { const need = cost - s().energy; return need > 0 ? `, in ${time(need / game.rates().energy)}` : ''; };
  const cost = (c) => `${fmt(c.cost)} energy${wait(c.cost)}`;
  function drawPanel(then) {
    const st = s(), p = st.parts[sel]; let html;
    if (sel == null) html = `<div class="fill"><p>Tap a part to grow it or swap it.</p></div>`;
    else if (tray) {
      const kinds = p ? PART_IDS.filter((k) => k !== p.kind && related(st, p.kind, k)) : PART_IDS;
      const c = want && option(act()), r = then && inspect(then), before = then && inspect(st); let info, note = '', better = 0, worse = 0;
      if (!want) info = p ? `<p><b>Who takes over from the ${lower(p.kind)}?</b> Only relatives can: parts that share a trait. The newcomer keeps size ${p.size}.</p>` : `<p><b>Who moves in?</b> Tap one to see what it does to the others. You pay when you decide.</p><p class="helps">${Object.keys(TRAITS).map((t) => `<span class="chip ${t}">${mark(t)}${TRAITS[t].name}</span>`).join('')}</p>`;
      else { better = then ? r.filter((q, i) => i !== sel && before[i] && q.bonus > before[i].bonus + 1e-6).length : 0; worse = then ? r.filter((q, i) => i !== sel && before[i] && q.bonus < before[i].bonus - 1e-6).length : 0;
        const effect = !known(st, want) ? `Turns up at stage ${KINDS[want].from + 1}.` : better || worse ? `Makes ${[better && `<span class="up">${better} ${better === 1 ? 'other' : 'others'} better</span>`, worse && `<span class="down">${worse} worse</span>`].filter(Boolean).join(' and ')}.` : st.parts.length > (p ? 1 : 0) ? 'Changes nothing for the others.' : 'First one in.';
        info = `<h3>${PARTS[want].name} ${chips(want)}</h3><p>${textOf(st, want)}.</p>`; note = effect; }
      html = `<div class="tray" ${p ? `style="grid-template-columns:repeat(${Math.max(4, kinds.length)},1fr)"` : ''}>${kinds.map((k) => `<button data-k="${k}" class="${known(st, k) ? '' : 'far'}" aria-pressed="${want === k}" aria-label="${PARTS[k].name}"><span>${icon(k, 24)}${traitsOf(st, k).map((t) => mark(t, 12)).join('')}</span>${known(st, k) ? makes(k) : `stage ${KINDS[k].from + 1}`}</button>`).join('')}</div>
        <div class="fill">${info}</div>${p && note && known(st, want) ? `<div class="note">${note}</div>` : ''}<div class="do">${p ? '<button data-do="back">Back</button>' : ''}${c ? `<button class="main ${c.ok ? 'go' : ''}" data-do="yes" ${c.ok ? '' : 'disabled'}><b>${p ? `${PARTS[p.kind].name} out, ${lower(want)} in` : 'Put it to work'}</b><small>${!known(st, want) ? note : p ? cost(c) : `${cost(c)}${better || worse ? `. ${[better && `${better} ${better === 1 ? 'other gets' : 'others get'} better`, worse && `${worse} worse`].filter(Boolean).join(', ')}` : ''}`}</small></button>` : ''}</div>`;
    } else {
      const me = inspect(st)[sel], all = bonds(st), gives = all.filter((b) => b.from === sel).reduce((n, b) => n + b.plus, 0), c = option(`grow:${sel}`), a = after(c.id), r = game.rates(), q = rates(a);
      const add = [[q.energy - r.energy, 'energy'], [q.growth - r.growth, 'growth']].filter(([v]) => v > 1e-9);
      const more = add.length > 1 ? `Grow, +${per(add[0][0])} and +${per(add[1][0])}/s` : `Grow to size ${p.size + 1}, +${per(add[0][0])} ${add[0][1]}/s`;
      const from = {}; for (const b of all) if (b.to === sel) { const k = b.from < 0 ? st.ghost : st.parts[b.from].kind; from[k] = (from[k] || 0) + b.plus; }
      const helpers = Object.entries(from).sort((x, y) => y[1] - x[1]).map(([k, v]) => `<span class="help">${icon(k, 20)}${pct(v)}</span>`).join('');
      const out = [me.energy && `${per(me.energy)} energy/s`, me.growth && `${per(me.growth)} growth/s`].filter(Boolean).join(' and ');
      html = `<div class="fill"><h3>${PARTS[p.kind].name} <small>size ${p.size}</small> ${chips(p.kind)}</h3><p><small>${KINDS[p.kind].why}</small></p><p>${textOf(st, p.kind)}.</p><p class="helps">${helpers ? `<b>Gets +${pct(me.bonus)}</b>${helpers}` : gives ? 'Gets nothing from the others.' : 'Nobody in here has anything to do with it.'}</p><p>${gives ? `<b>Gives +${pct(gives)}</b> to others. ` : ''}Makes ${out}.</p></div>
        <div class="do"><button class="main ${c.ok ? 'go' : ''}" data-do="grow" ${c.ok ? '' : 'disabled'}><b>${more}</b><small>${cost(c)}</small></button><button data-do="swap"><b>Swap</b><small>for kin</small></button></div>`;
    }
    if (html !== shown) { shown = html; const f = document.activeElement?.closest?.('.v-kin .panel [data-k], .v-kin .panel [data-do]'), q = f && (f.dataset.k ? `[data-k="${f.dataset.k}"]` : `[data-do="${f.dataset.do}"]`); panel.innerHTML = html; if (q) panel.querySelector(q)?.focus({ preventScroll: true }); }
  }

  function update() {
    if (sel != null && sel >= count()) sel = null;
    if (sel === null && !s().parts.length) { sel = 0; tray = true; }
    if (W !== cell.clientWidth || H !== cell.clientHeight) { W = cell.clientWidth; H = cell.clientHeight; pos = []; drawn = ''; }
    const cid = tray && act(), then = cid ? after(cid) : null;
    drawTop(then); drawCell(then); drawPanel(then);
  }

  // --- working: traits travel along the bonds to whoever counts them, then the part pays out
  function frame(real, speed = 1) {
    let moving = false; pos.forEach((p, i) => { const g = goal[i], dx = g[0] - p[0], dy = g[1] - p[1]; if (Math.abs(dx) + Math.abs(dy) > 0.3) { const f = Math.min(1, real * 7) || 1; pos[i] = [p[0] + dx * f, p[1] + dy * f]; moving = true; } }); if (moving) place();
    if (calm) return;
    clock = (clock + real / (speed >= 60 ? 1.7 : speed >= 10 ? 2.3 : 3.2)) % 1; tokens();
  }
  function tokens() {
    if (calm) { for (const t of $('.toks').children) t.style.display = 'none'; return; }
    const toks = $('.toks').children, go = Math.min(1, clock / 0.55), ease = go * go * (3 - 2 * go);
    list.forEach((b, i) => { const [x, y] = along(b.p, b.m, b.q, 0.12 + ease * 0.7); toks[i].setAttribute('transform', `translate(${x} ${y}) scale(${b.trait ? 0.72 : 1})`); toks[i].style.opacity = go < 0.08 || go >= 1 ? 0 : b.mine || b.fresh ? 1 : 0.75; });
    const beat = Math.max(0, (clock - 0.55) / 0.45), swell = Math.sin(Math.min(1, beat * 2.2) * Math.PI);
    s().parts.forEach((p, i) => { const d = partsEl.children[i]?.querySelector('.disc'), o = toks[list.length + i]; if (!d || !o) return; d.style.transform = `scale(${1 + 0.11 * swell})`; if (!pos[i]) return;
      const inwards = !!KINDS[p.kind].makes[0], c = [W / 2, H / 2], dir = inwards ? 0.62 * beat : -0.32 * beat; o.setAttribute('r', 3.2); o.setAttribute('cx', pos[i][0] + (c[0] - pos[i][0]) * dir); o.setAttribute('cy', pos[i][1] - 6 + (c[1] - pos[i][1]) * dir); o.style.opacity = beat > 0.15 && beat < 1 ? 1 - beat : 0; });
  }

  function goodbye(kind, [x, y]) {
    const b = document.createElement('div'), d = Math.hypot(x - W / 2, y - H / 2) || 1; b.className = 'bye'; b.innerHTML = icon(kind, 36);
    b.style.cssText = `left:${x}px;top:${y}px;--dx:${(x - W / 2) / d * 80}px;--dy:${(y - H / 2) / d * 80}px`; b.onanimationend = () => b.remove(); cell.append(b);
  }
  partsEl.onclick = (e) => { const b = e.target.closest('.part'); if (b) pick(+b.dataset.i); };
  panel.onclick = (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.k) { want = b.dataset.k; redraw(); return; }
    const d = b.dataset.do; if (d === 'back') { tray = false; want = null; } else if (d === 'swap') { tray = true; want = null; }
    else if (d === 'grow') game.choose(`grow:${sel}`);
    else if (d === 'yes') { const cid = act(), filled = !s().parts[sel]; if (!filled && !calm) goodbye(s().parts[sel].kind, spot(sel)); want = null; tray = false; game.choose(cid); const e2 = filled ? firstEmpty() : null; if (e2 != null) { sel = e2; tray = true; } else tray = !s().parts[sel]; }
    redraw();
  };
  if (firstEmpty() != null) { sel = firstEmpty(); tray = true; } else sel = 0;
  return { update, frame };
}
