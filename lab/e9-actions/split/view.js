// Split: the cell on top, who does what below it. Each action has its results right under it.
import { fmt, time } from '../../shared/util.js';
import { icon } from '../../e2-engine/parts.js';
import { BASE, picture, partsPanel, per, mark, pct } from '../picture.js';
import * as R from './rules.js';

const { ACTIONS, HABITS, HABIT_IDS, IDENTITIES, PARTS, TRAITS, KINDS, WATERS, TISSUES, SEASONS, MIN } = R;
const CSS = `${BASE}
.v-split{height:100%;display:grid;grid-template-rows:auto auto minmax(120px,1fr) fit-content(calc(100% - 200px));gap:5px}
.v-split button{padding:3px 6px;line-height:1.15;touch-action:manipulation}.v-split small{font-size:12.5px;line-height:1.2}
.v-split .nums{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 7px;font-size:13.5px;line-height:1.3;white-space:nowrap;letter-spacing:-.02em}.v-split .nums b{font-size:15px}.v-split .nums small{font-size:12px}
.v-split .facts{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:5px}.v-split .facts button{display:block;min-height:48px;text-align:left;padding:3px 6px;font-size:13px}
.v-split .facts b,.v-split .facts small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.015em;line-height:14px}.v-split .facts small{font-size:12px}.v-split .facts .mark,.v-split .facts .icon{vertical-align:-2px}.v-split .facts button[aria-pressed=true]{background:var(--card);color:var(--ink);border:2.5px solid var(--ink);padding:2px 5px}
.v-split .cell{position:relative;min-height:0}.v-split .close{position:absolute;right:0;bottom:0;z-index:3;border-radius:22px;padding:0;font-size:20px}
.v-split .say{position:absolute;left:0;right:0;top:44%;text-align:center;pointer-events:none;z-index:4}.v-split .say span{display:inline-block;background:var(--ink);color:var(--bg);border-radius:14px;padding:5px 12px;font-size:14px;font-weight:650;animation:v-split-say 2.4s both}
@keyframes v-split-say{0%{opacity:0;transform:translateY(12px)}10%,75%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-14px)}}
.v-split .job{position:absolute;z-index:2;left:0;top:-4px;width:21px;height:21px;border-radius:50%;border:1.5px solid var(--card);display:grid;place-items:center;background:currentColor}.v-split .job .mark{color:var(--card)!important}.v-split .job.new{animation:v-split-pop .5s}
@keyframes v-split-in{0%{transform:scale(.85)}60%{transform:scale(1.05)}100%{transform:none}}
@keyframes v-split-pop{0%{transform:scale(.3)}60%{transform:scale(1.45)}100%{transform:none}}
.v-split .pic .lit .disc{box-shadow:0 0 0 4px var(--act)}.v-split .pic.pickable .part:not(.lit){opacity:.35}
.v-split .panel{min-height:180px;display:flex;flex-direction:column;gap:5px;overflow:hidden auto;scrollbar-width:none}.v-split .panel .stretch{flex:1 0 auto}.v-split .panel .grid,.v-split .panel .row,.v-split .panel .head,.v-split .habit{flex:none}.v-split .partbox{flex:1 0 auto;display:flex;flex-direction:column}.v-split .partbox .prt{flex:1 0 auto;height:auto}.v-split .partbox .fill{flex:1 0 auto}.v-split .panel p{line-height:1.25;font-size:14px}
.v-split .habit{min-height:44px;text-align:left;justify-content:space-between;gap:8px;font-size:13px;position:relative;overflow:hidden}.v-split .habit>*{position:relative}.v-split .habit .fill{position:absolute;left:0;bottom:0;height:5px;background:var(--act)}.v-split .habit b{font-size:14.5px}.v-split .habit .side{flex:none;text-align:right;white-space:nowrap}
.v-split .habit.go small{color:inherit}.v-split .habit.go{font-weight:400}
.v-split .acts{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:5px;flex:1 0 auto}.v-split .col{display:grid;grid-template-rows:1fr auto;gap:5px}
.v-split .call{flex-direction:column;justify-content:flex-start;gap:3px;padding:5px 2px 9px;position:relative;overflow:hidden;min-height:78px;background:var(--card);color:var(--ink);border-width:1.5px}
.v-split .call b{display:flex;align-items:center;gap:4px;font-size:15px}.v-split .call.first{border:3px solid currentColor;padding:3.5px 0 7.5px}.v-split .call.first b{font-weight:800}.v-split .call:disabled{opacity:1}
.v-split .call .crew{display:flex;flex-wrap:wrap;justify-content:center;min-height:19px;align-items:center;font-size:12px}.v-split .call .share{position:absolute;left:0;bottom:0;height:6px;background:currentColor}.v-split .call .hint{white-space:nowrap;letter-spacing:-.02em;font-size:12px;line-height:1.1;color:var(--soft)}
.v-split .call.food{border-color:var(--food)}.v-split .call.code{border-color:var(--code)}.v-split .call.thread{border-color:var(--thread)}.v-split .call.bag{border-color:var(--bag)}
.v-split .slot{min-height:46px;border-radius:10px;font-size:13px;line-height:1.15;text-align:center;display:grid;place-content:center;position:relative;overflow:hidden;background:var(--sunk);padding:2px}.v-split .slot i{position:absolute;left:0;top:0;bottom:0;background:var(--line);opacity:.55}.v-split .slot span{position:relative}
.v-split button.slot{padding:2px;border-width:1.5px}.v-split button.slot.go{background:var(--act);animation:v-split-in .4s}.v-split .slot small{white-space:nowrap}.v-split button.slot b{display:flex;gap:3px;justify-content:center;align-items:center}.v-split button.slot.go small{color:inherit}.v-split button.slot.go .icon{fill:var(--act)}
.v-split .head{display:flex;align-items:baseline;gap:8px;line-height:1.2}.v-split .head b{font-size:16px}.v-split .head small{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.v-split .grid{display:grid;gap:5px}.v-split .grid button{font-size:13.5px}.v-split .pickme[aria-pressed=true]{background:var(--card);color:var(--ink);border:3px solid var(--ink);padding:1.5px 4.5px}
.v-split .icon{vertical-align:-3px}.v-split .book button{font-size:13px;padding:2px;letter-spacing:-.01em}.v-split .book button[aria-pressed=true]{padding:.5px}.v-split .two{display:block}.v-split .two b,.v-split .two small{display:block}.v-split .two small b{display:inline}.v-split .go.two small{color:inherit}.v-split .marks{white-space:nowrap;display:inline-flex;align-items:center;gap:2px}.v-split .fade{opacity:.55}
@media(min-height:760px){.v-split .panel{min-height:206px}}`;

/** What an identity gives and costs, short enough for the top of the screen. */
const SHORT = { hunter: ['Bigger catches', '−15% energy'], light: ['Stores in the sun', 'Cannot eat'], library: ['Four mistakes', '−15% growth'], mail: ['Trades on arrival', '−15% energy'], larder: ['Double bag', '−15% growth'] };
const GERUND = { eat: 'eating', store: 'storing', copy: 'copying', move: 'moving' };
const NAMES = { catch: 'Catch', copy: 'Mistake', arrive: 'Arrived' }, WHAT = { eat: 'catch', copy: 'copy', move: 'arrive' };
/** Changes only what is different, so a button never disappears under a thumb. */
function morph(at, html) { const t = document.createElement('template'); t.innerHTML = html; same(at, t.content); }
function same(a, b) {
  for (let i = 0; i < b.childNodes.length; i++) { const y = b.childNodes[i], x = a.childNodes[i];
    if (!x) { a.append(y.cloneNode(true)); continue; }
    if (x.nodeName !== y.nodeName || x.dataset?.k !== y.dataset?.k) { x.replaceWith(y.cloneNode(true)); continue; }
    if (x.nodeType === 3) { if (x.data !== y.data) x.data = y.data; continue; }
    for (const { name, value } of [...y.attributes]) if (x.getAttribute(name) !== value) x.setAttribute(name, value);
    for (const { name } of [...x.attributes]) if (!y.hasAttribute(name)) x.removeAttribute(name);
    same(x, y); }
  while (a.childNodes.length > b.childNodes.length) a.lastChild.remove();
}
const low = (k) => PARTS[k].name.toLowerCase(), marks = (p) => `<span class="marks">${R.traitsOf(p).map((t) => mark(t, 12)).join('')}</span>`;
const sum = (g, glue = ', ') => ['energy', 'growth'].filter((k) => g?.[k]).map((k) => `+${fmt(g[k])} ${k}`).join(glue);

export function mount(stage, game) {
  stage.innerHTML = `<style>${CSS}</style><div class="v-split"><div class="nums"></div><div class="facts"></div><div class="cell"><div class="box" style="height:100%"></div><div class="say" aria-live="polite"></div><div class="over"></div></div><div class="panel"><div class="mine" style="display:contents"></div><div class="partbox" hidden></div></div></div>`;
  const $ = (q) => stage.querySelector(q), s = () => game.state, first = () => !game.lasting.runs.length;
  let mode = 'home', then = null, sel = null, prey = null, who = null, target = null, seenJobs = [], stageWas = s().stage, blockWas = s().block, whoWas = R.identity(s());
  const pic = picture($('.box'), game, (i) => { const n = s().parts.length;
    if (mode === 'result' && who) { if (who.some((c) => c.place === i)) { target = i; update(); } return; }
    if (pic.selected === Math.min(i, n)) return home(); mode = 'part'; pic.pick(Math.min(i, n)); update(); });
  const parts = partsPanel($('.partbox'), game, (t) => { then = t; pic.draw(then); }, (id) => { if (!id.startsWith('add')) return; const n = s().parts.length; if (n < R.places(s()) && game.choices().some((c) => c.kind === 'add' && c.ok)) pic.pick(n); else home(); });
  let lit = ''; /** Only when it changes: lighting draws the picture again, and a part that is drawn again under a thumb loses the tap. */
  const light = (list) => { if (lit !== (lit = list.join())) pic.light(list); };
  let held = false; /* A finger is on the parts panel: leave it alone until it lifts, for the same reason. */
  const go = (m, id = null) => { if (mode === 'part') parts.draw(null); /* forget an open swap */ mode = m; who = target = then = null; sel = id; light([]); pic.pick(null); update(); }, home = () => go('home');
  const say = (text) => { if (text) $('.say').innerHTML = `<span>${text}</span>`; };

  // ---------------------------------------------------------------- the few facts at the top
  function facts(st) {
    const r = game.rates(), next = R.nextStage(st), me = IDENTITIES[R.identity(st)], w = R.place(st), o = R.obstacle(st), season = st.body && SEASONS[st.body.season];
    morph($('.nums'), `<span><b>${fmt(st.energy)}</b> energy <small>+${per(r.energy)}/s</small></span><span><b>${fmt(st.growth)}</b>${next ? `<small>/</small>${fmt(next)}` : ''} growth <small>${st.parts.length > 1 && !st.parts.some((p) => KINDS[p.kind].makes[1]) ? '<span class="down">nobody on it</span>' : `+${per(r.growth)}/s`}</small></span>`);
    const fact = (k, b, x, y) => `<button data-info="${k}" aria-pressed="${mode === 'info:' + k}"><b>${b}</b><small>${x}</small><small>${y}</small></button>`;
    const early = first() && !st.body; morph($('.facts'), fact('where', w.name, `${mark(w.trait, 11)} ${TRAITS[w.trait]} +${pct(w.favour)}`, w.home.map(([k]) => icon(k, 14)).join(' ')) + (early && st.parts.length < 3 ? '' : me.action ? fact('who', me.name, SHORT[R.identity(st)][0], SHORT[R.identity(st)][1]) : fact('who', me.name, 'Nobody yet.', st.parts.length < 4 ? `${4 - st.parts.length} more ${4 - st.parts.length === 1 ? 'part' : 'parts'}` : 'Parts disagree'))
      + (early && st.stage < 2 ? '' : season ? fact('way', season.name, `Asks ${mark(season.trait, 11)} ${TRAITS[season.trait]}`, `Copes ${pct(R.coping(st))}`) : o ? fact('way', 'In the way', o.name, `${pct(o.left)}, asks ${mark(o.trait, 11)}`) : fact('way', 'Open water', 'Nothing', 'in the way')));
  }

  // ---------------------------------------------------------------- home: who does what, and what it brought
  function habitRow(st) {
    const l = R.lessons(st)[0], h = R.habit(st), order = st.steer.order, open = R.openActions(st);
    if (l) return `<button class="habit go" data-k="learn" data-mode="learn"><span><b>${l.level > 1 ? `Better at ${R.habitName(st, l.habit).toLowerCase()}: level ${l.level}` : `Your cell has learnt to ${HABITS[l.habit].to}`}</b><br><small>It wants to show you something.</small></span><b>Look</b></button>`;
    if (!open.length) return `<div class="habit" data-k="t0"><p>${st.parts.some((p) => KINDS[p.kind].makes[1]) ? '<b>So far it only grows.</b> Tap a part to make it bigger. At stage 2 your cell starts to do things.' : '<b>Nobody here makes growth yet.</b> A ribosome or a Golgi body does. Tap a part, then Swap.'}</p></div>`;
    if (first() && open.length === 2 && order[0] === 'eat' && !st.count) return `<div class="habit" data-k="t1"><p><b>Your cell can do things now.</b> Call an action, and every part that has the trait for it goes there.</p></div>`;
    if (first() && open.length === 4 && order[2] === 'copy' && order[3] === 'move') return `<button class="habit" data-k="t2" data-mode="habits"><span><b>New: copy and move.</b> The last two you call make a habit. Keep it up and your cell learns it.</span></button>`;
    if (!h) return `<button class="habit" data-k="h" data-mode="habits"><span><b>No habit</b><br><small>That takes two actions, with a part on each.</small></span><b>All six</b></button>`;
    const n = R.level(st, h), way = R.ahead(st, h);
    return `<button class="habit" data-k="h" data-mode="habits"><i class="fill" style="width:${way.done * 100}%"></i><span><b>${R.habitName(st, h)}</b>${n ? ` <small>level ${n}</small>` : ''}<br><small>${HABITS[h].text.split(/[:.]/)[0]}.</small></span><span class="side"><small>${n ? `level ${n + 1} in` : 'learnt in'}</small><br><b>${time(way.left)}</b></span></button>`;
  }
  function column(st, a, jobs, e) {
    const A = ACTIONS[a], no = R.cannot(st, a), l = R.line(st), on = l[0] === a, crew = st.parts.filter((_, i) => jobs[i] === a).sort((x, y) => y.size - x.size), to = !no && !on ? R.habitOf(a, l[0]) : null;
    const room = crew.length > 4 ? 3 : 4, call = `<button class="call ${A.trait} ${on ? 'first' : ''}" ${on ? 'data-mode="habits"' : `data-c="call:${a}"`} ${no ? 'aria-disabled="true"' : ''} aria-pressed="false" aria-label="${on ? `${A.name}, called last` : `Call: ${A.name}`}"><b>${mark(A.trait, 14)}<span style="color:var(--ink)">${A.name}</span></b><span class="crew" style="color:var(--ink)">${crew.slice(0, room).map((p) => icon(p.kind, 18)).join('')}${crew.length > room ? `+${crew.length - room}` : ''}</span><span class="hint">${no ? (/Needs/.test(no) ? `no ${TRAITS[A.trait]}` : 'cannot') : on ? 'most of it' : to ? `→ ${R.habitName(st, to).toLowerCase()}` : ''}</span><i class="share" style="width:${pct(e[a])}"></i></button>`;
    let slot; const mine = WHAT[a] && st.waiting.filter((r) => r.what === WHAT[a]);
    if (a === 'store') { const room = R.room(st), full = st.pot >= room - 1e-6; slot = st.pot >= 1 ? `<button class="slot ${full ? 'go' : ''}" data-k="bag" data-mode="bag"><i style="width:${full ? 0 : pct(st.pot / room)}"></i><span><b>${full ? 'Full' : 'Open'}</b><small>${full ? '' : `${Math.floor(st.pot)}/`}${Math.floor(room)} min</small></span></button>` : `<div class="slot" data-k="wait"><i style="width:${pct(st.pot / room)}"></i><span><small>${e.store && !no ? 'filling' : 'empty'}</small></span></div>`; }
    else if (mine.length) slot = `<button class="slot go" data-k="got" data-result="${mine[0].id}"><span><b>${a === 'eat' ? icon(mine[0].kind, 20) : ''}${NAMES[mine[0].what]}</b>${mine.length > 1 ? `<small>and ${mine.length - 1} more</small>` : ''}</span></button>`;
    else { const speed = st.effort[a] && !no ? 1 / R.takes(st, a, st.effort[a]) : 0; slot = `<div class="slot" data-k="wait"><i style="width:${pct(st.work[a])}"></i><span>${speed ? time((1 - st.work[a]) / speed) : '<small>nobody</small>'}</span></div>`; }
    return `<div class="col" data-k="${a}">${call}${slot}</div>`;
  }
  function homePanel(st) { const j = R.jobs(st), e = R.shares(st), open = R.openActions(st); return habitRow(st) + (open.length ? `<div class="acts">${open.map((a) => column(st, a, j, e)).join('')}</div>` : ''); }

  // ---------------------------------------------------------------- one result: pick what it is about, see what it does, decide
  const effect = (a, b) => { const p = R.rates(a), q = R.rates(b), out = ['energy', 'growth'].filter((k) => Math.abs(q[k] / p[k] - 1) > 0.004).map((k) => `<span class="${q[k] > p[k] ? 'up' : 'down'}">${q[k] > p[k] ? '+' : '−'}${pct(Math.abs(q[k] / p[k] - 1))}</span> ${k}`); return out.join(', '); };
  const turns = (a, b) => { const x = R.identity(a), y = R.identity(b); return x === y ? '' : y === 'none' ? ` You stop being a ${IDENTITIES[x].name.toLowerCase()}.` : ` <b>Makes you a ${IDENTITIES[y].name.toLowerCase()}.</b>`; };
  const worth = (st, id) => { const a = R.after(st, id, R.choose), p = R.rates(st), q = a && R.rates(a); return a ? Math.log(q.energy / p.energy) + Math.log(q.growth / p.growth) : -9; };
  const btn = (o, b, t, cls = '') => (o ? `<button class="two ${cls}" ${o.mode ? `data-who="${o.mode}"` : `data-c="${o.id}"`} ${o.ok === false ? 'disabled' : ''}><b>${b}</b><small>${t}</small></button>` : '');
  const grid = (n, html, cls = '') => `<div class="grid ${cls}" style="grid-template-columns:repeat(${n},1fr)">${html}</div>`;
  function resultPanel(st) {
    let q = st.waiting.findIndex((r) => r.id === sel); if (q < 0) return null; const r = st.waiting[q], all = R.options(st, q), get = (re) => all.find((o) => re.test(o.id));
    if (who) return whoPanel(st);
    if (r.what === 'catch') { const kinds = R.madeBy(st, r).includes('hunt') ? [r.kind, ...new Set(R.place(st).home.map((x) => x[0]).filter((k) => k !== r.kind))] : [r.kind], k = prey && kinds.includes(prey) ? prey : r.kind, me = R.as(st, q, k).waiting[q], p = { kind: k, extra: 'code' };
      const mine = all.filter((o) => (k === r.kind ? !o.id.startsWith('as:') : o.id.startsWith(`as:${k}:`))), keep = mine.filter((o) => o.id.includes(':keep')), gene = mine.filter((o) => o.id.includes(':gene')), dig = get(/:digest$/), wrap = get(/:wrap$/), free = keep[0]?.id.endsWith(':keep');
      const verbs = [btn(dig, 'Digest it', sum(dig.gives, '<br>')), btn(free ? keep[0] : { mode: 'keep', ok: keep.length > 0 }, 'Keep it', free ? 'There is a place free' : keep.length ? 'Somebody makes room' : 'No relative to replace'), gene.length ? btn({ mode: 'gene' }, 'Take a gene', `${KINDS[k].traits.filter((t) => gene.some((g) => g.trait === t)).map((t) => TRAITS[t]).join(' or ')}, then lunch`) : '', wrap ? btn(wrap, 'Wrap it up', wrap.text) : ''].filter(Boolean);
      return `<div class="head"><b>${me.name}</b><small>${kinds.length > 1 ? 'or a friend of its' : ''}</small></div>${grid(kinds.length, kinds.map((x) => `<button class="pickme" data-prey="${x}" aria-pressed="${x === k}">${icon(x, 24)}<span class="two"><b>${kinds.length > 2 ? '' : PARTS[x].name + ' '}${R.as(st, q, x).waiting[q].size}</b>${marks({ kind: x, extra: 'code' })}</span></button>`).join(''))}${grid(2, verbs.join(''))}`; }
    if (r.what === 'copy') { const fix = all.filter((o) => o.id.includes(':copy:')), pick = fix.find((o) => o.id === prey) || [...fix].sort((a, b) => worth(st, b.id) - worth(st, a.id))[0], drop = get(/:drop$/), both = get(/:all$/), lend = pick && get(new RegExp(`:lend:${pick.trait}$`)); then = pick ? R.after(st, pick.id, R.choose) : null; light(pick ? [pick.place] : []);
      const last = pick && st.parts[pick.place].extra;
      return `<div class="head"><b>${fix.length > 1 ? 'Copied, almost right' : 'A small mistake'}</b></div>${grid(2, fix.map((o) => `<button class="pickme" data-prey="${o.id}" aria-pressed="${o === pick}">${icon(o.part === 'result' ? st.parts[o.place].kind : o.part, 24)}<span class="two"><b>gets ${mark(o.trait, 12)} ${TRAITS[o.trait]}</b><small>${effect(st, R.after(st, o.id, R.choose)) || 'no change in income'}</small></span></button>`).join(''))}
        <p class="stretch"><small>${pick ? `The ${low(st.parts[pick.place].kind)} can then be called to ${ACTIONS[R.ACTION_IDS.find((a) => ACTIONS[a].trait === pick.trait)].name.toLowerCase()}.${last ? ` It forgets ${TRAITS[last]}.` : ''}${turns(st, then)}` : ''}</small></p>${grid([pick, both, lend, drop].filter(Boolean).length, btn(pick, 'Keep it', 'One extra trait', 'go') + btn(both, both?.name, `${fix.length} parts`) + btn(lend, 'Lend it', 'to the creature') + btn(drop, 'Correct it', sum(drop.gives)))}`; }
    const T = st.body ? TISSUES : WATERS, ws = r.to.filter((w) => w !== st.water && T[w]), w = ws.includes(prey) ? prey : [...ws].sort((a, b) => worth(st, `settle:${r.id}:go:${b}`) - worth(st, `settle:${r.id}:go:${a}`))[0], goes = get(new RegExp(`:go:${w}$`)), un = get(new RegExp(`:unpack:${w}$`)), sw = all.some((o) => o.id.includes(`:swap:${w}:`)), rest = get(/:rest$/);
    then = goes ? R.after(st, goes.id, R.choose) : null; const helps = st.body && SEASONS[st.body.season].trait === T[w]?.trait;
    const n = [goes, un, sw, rest].filter(Boolean).length; return `${n > 3 ? '' : `<div class="head"><b>Somewhere else</b><small>and you are ${st.body ? 'needed' : 'still in one piece'}</small></div>`}${grid(Math.min(3, ws.length), ws.map((x) => `<button class="pickme" data-prey="${x}" aria-pressed="${x === w}"><span class="two"><b>${T[x].name}</b><small>${mark(T[x].trait, 11)} ${TRAITS[T[x].trait]} +${pct(T[x].favour)}</small></span></button>`).join(''))}
      <p class="stretch"><small>${w ? `${T[w].home.map(([k]) => icon(k, 17)).join('')} live there. ${helps ? '<span class="up">The season asks for this.</span> ' : ''}${effect(st, then) || 'Income stays the same'}.` : ''}</small></p>${grid(n > 3 ? 2 : n, btn(goes, 'Go there', 'and stay', 'go') + (un ? btn(un, 'Unpack', `both, ${Math.floor(st.pot)} min`) : '') + (sw ? btn({ mode: 'swap:' + w }, 'Swap genes', `one gets ${TRAITS[T[w].trait]}`) : '') + btn(rest, 'Stay here', sum(rest.gives)))}`;
  }
  /** Choosing a part in the picture: who makes room, or who gets the trait. */
  function whoPanel(st) {
    const kind = who.kind, list = who, traits = [...new Set(list.map((o) => o.trait).filter(Boolean))], t = traits.includes(who.trait) ? who.trait : traits[0], able = list.filter((o) => !t || o.trait === t); if (!able.length) { who = null; return resultPanel(st); }
    if (!able.some((o) => o.place === target)) target = [...able].sort((a, b) => worth(st, b.id) - worth(st, a.id))[0].place; const o = able.find((x) => x.place === target), p = st.parts[target];
    then = R.after(st, o.id, R.choose); light(able.map((x) => x.place));
    const title = kind === 'keep' ? 'Who makes room?' : `Who gets ${t ? TRAITS[t] : 'it'}?`, does = kind === 'keep' ? `${PARTS[then.parts[target].kind].name} ${then.parts[target].size} moves in, ${low(p.kind)} ${p.size} goes.` : `${PARTS[p.kind].name} gets ${TRAITS[t]}.${p.extra && !KINDS[p.kind].traits.includes(p.extra) ? ` It forgets ${TRAITS[p.extra]}.` : ''}`;
    return `<div class="head"><b>${title}</b><small>Tap one in the cell</small></div>${traits.length > 1 ? grid(traits.length, traits.map((x) => `<button class="pickme" data-trait="${x}" aria-pressed="${x === t}">${mark(x)} ${TRAITS[x]}</button>`).join('')) : ''}<p class="stretch">${does} ${effect(st, then) || 'Income stays the same'}.${turns(st, then)}</p><div class="row"><button data-who="">Back</button><button class="go grow" data-c="${o.id}">${kind === 'keep' ? 'Swap them' : `${PARTS[p.kind].name} it is`}</button></div>`;
  }

  // ---------------------------------------------------------------- the other panels
  function bagPanel(st) { const o = R.potChoices(st); if (!o.length) return null; const m = Math.floor(st.pot), get = (x) => o.find((c) => c.id === 'open:' + x), c = get('creature'), next = R.nextStage(st), g = get('growth');
    return `<div class="head"><b>The bag: ${m} minutes</b><small>of ${Math.floor(R.room(st))}</small></div><p class="stretch">It keeps until you open it, and it opens all at once.${next && st.growth + g.gives.growth >= next ? ' <b>Enough growth for the next stage.</b>' : ''}</p>${grid(2, btn(get('energy'), 'For energy', sum(get('energy').gives)) + btn(g, 'For growth', sum(g.gives)))}${c ? btn(c, 'For the creature', st.body.fed ? 'It is fed until the season ends' : c.text, 'wide') : ''}`; }
  function learnPanel(st) { const l = R.lessons(st)[0]; if (!l) return null; const h = l.habit;
    return `<div class="head"><b>${l.level > 1 ? `${R.habitName(st, h)}, level ${l.level}` : `It has learnt to ${HABITS[h].to}`}</b></div><p class="stretch">${l.level > 1 ? 'It hardly has to think about it any more.' : `${HABITS[h].text} <b>From now on always,</b> whatever your cell is busy with.`} It grows by <b>${fmt(l.gives.growth)}</b>, and gets better at one of the two:</p>${grid(2, R.lessons(st).filter((x) => x.habit === h && x.level === l.level).map((x) => btn(x, `${mark(ACTIONS[x.action].trait, 13)} ${x.name}`, x.text)).join(''))}`; }
  function habitsPanel(st) { const now = R.habit(st), at = HABITS[sel] ? sel : now || 'hunt', can = (h) => HABITS[h].of.every((a) => R.line(st).includes(a)), teach = [...new Set(st.parts.filter((p) => HABITS[at].of.every((a) => R.traitsOf(p).includes(ACTIONS[a].trait))).map((p) => p.kind))], here = st.body ? 'the season' : 'this water';
    return `${grid(3, HABIT_IDS.map((h) => { const n = R.level(st, h); return `<button class="pickme ${can(h) ? '' : 'fade'}" data-sel="${h}" aria-pressed="${h === at}"><span class="two"><b><span class="marks">${HABITS[h].of.map((a) => mark(ACTIONS[a].trait, 11)).join('')}</span> ${R.habitName(st, h)}</b><small>${n ? `<b class="up">level ${n}</b>${can(h) ? ', ' : ''}` : ''}${can(h) ? `${h === now ? (n ? '' : 'now, ') : ''}${time(R.ahead(st, h).left)}` : n ? '' : 'nobody for it'}</small></span></button>`; }).join(''), 'book')}
      <p class="stretch"><small>${at === now ? '<b>Your cell does this now.</b> ' : ''}${HABITS[at].text} ${teach.length ? `Taught by ${teach.map((k) => icon(k, 16)).join('')}` : 'No part carries both traits'}${R.fits(st, at) ? `, and ${here} helps` : teach.length ? '' : ', so it goes slowly'}.</small></p>${at === now ? '' : can(at) ? btn({ id: 'do:' + at }, `Call ${HABITS[at].of.map((a) => ACTIONS[a].name.toLowerCase()).join(' and ')}`, '', 'go') : `<button disabled>Needs parts with ${HABITS[at].of.map((a) => TRAITS[ACTIONS[a].trait]).join(' and ')}</button>`}`; }
  function infoPanel(st, k) {
    if (k === 'who') { const now = R.identity(st), at = IDENTITIES[sel] ? sel : now, me = IDENTITIES[at]; return `${grid(3, Object.keys(IDENTITIES).map((x) => `<button class="pickme" data-sel="${x}" aria-pressed="${x === at}"><b>${IDENTITIES[x].name}${x === now ? ' ✓' : ''}</b></button>`).join(''))}<p class="stretch">${me.from ? `<b>${me.from}.</b> ` : ''}${me.gives}.${me.cost ? ` <span class="down">${me.cost}.</span>` : ''}</p>`.replace('..', '.'); }
    if (k === 'where') { const ws = R.waters(st), T = st.body ? TISSUES : WATERS, at = ws.includes(sel) ? sel : st.water, w = T[at]; return `<div class="head"><b>${w.name}</b><small>${at === st.water ? 'You are here' : 'Moving takes you there'}</small></div>${grid(Math.min(4, ws.length), ws.map((x) => `<button class="pickme" data-sel="${x}" aria-pressed="${x === at}"><span class="two"><b>${T[x].name.split(' ').at(-1)}</b>${mark(T[x].trait, 12)}</span></button>`).join(''))}<p class="stretch">Parts with ${mark(w.trait, 12)} ${TRAITS[w.trait]} make ${pct(w.favour)} more here${st.body ? '' : ', and habits that use it are learnt faster'}. You can catch ${w.home.map(([x, n]) => `${icon(x, 18)} ${n.toLowerCase()}`).join(', ')}.${!st.body && R.PUDDLES[st.puddle].easy ? ` In a ${R.PUDDLES[st.puddle].name.toLowerCase()}, ${GERUND[R.PUDDLES[st.puddle].easy]} goes faster and ${GERUND[R.PUDDLES[st.puddle].hard]} slower.` : ''}</p>`; }
    if (k === 'body') return `<div class="head"><b>You are not alone in here</b></div><p class="stretch">${R.bodyText(st)} It has what your cell learnt: ${HABIT_IDS.filter((h) => R.learnt(st, h)).map((h) => R.habitName(st, h).toLowerCase()).join(', ') || 'nothing much yet'}.<br>Same actions, other place: water became tissue, and every season asks for one trait.</p><button class="go" data-close>Get to work</button>`;
    if (st.body) { const x = SEASONS[st.body.season], t = Object.entries(TISSUES).find(([, y]) => y.trait === x.trait)[1]; return `<div class="head"><b>${x.name}</b><small>${time(st.body.left)} to go</small></div><p class="stretch">${x.text} It asks for ${mark(x.trait, 12)} <b>${TRAITS[x.trait]}</b>, and growth follows how well the creature copes: <b>${pct(R.coping(st))}</b>.<br>What helps: being in the ${t.name.toLowerCase()}, a mistake with ${TRAITS[x.trait]} lent to it, or six minutes from the bag${st.body.fed ? ' (done)' : ''}. Habits with ${mark(x.trait, 12)} are learnt faster.</p>`; }
    const o = R.obstacle(st), w = R.wear(st, st.effort.move || 0); return o ? `<div class="head"><b>${o.name}</b><small>${pct(o.left)} left</small></div><p class="stretch">Moving wears it down, faster with ${mark(o.trait, 12)} <b>${TRAITS[o.trait]}</b> in the cell. ${w ? `At this rate it is gone in <b>${time(o.left / w)}</b>.` : 'Nobody is moving now.'} What is gone stays gone.<br>Behind it: one more place, and other water.</p>` : `<div class="head"><b>Open water</b></div><p class="stretch">It gave way. You got one more place and new water for it.</p>`;
  }

  function update() {
    const st = s(); then = mode === 'part' ? then : null; facts(st);
    if (st.stage > stageWas) say(st.stage === 1 ? 'Your cell wakes up' : `${R.places(st)} places now`); stageWas = st.stage;
    if (st.block <= 0 && blockWas > 0) say('It gave way. One more place'); blockWas = st.block; const me = R.identity(st); if (me !== whoWas && me !== 'none') say(`You are a ${IDENTITIES[me].name.toLowerCase()} now`); whoWas = me;
    let html = ''; if (mode !== 'part') { if (!who) light([]);
      html = mode === 'result' ? resultPanel(st) : mode === 'bag' ? bagPanel(st) : mode === 'learn' ? learnPanel(st) : mode === 'habits' ? habitsPanel(st) : mode.startsWith('info:') ? infoPanel(st, mode.slice(5)) : null;
      if (html == null) { if (mode !== 'home') { mode = 'home'; who = target = prey = sel = null; light([]); } html = homePanel(st); } }
    else if (pic.selected == null) return home();
    $('.partbox').hidden = mode !== 'part'; $('.mine').hidden = mode === 'part'; if (mode === 'part') { morph($('.mine'), ''); if (!held) parts.draw(pic.selected); } else morph($('.mine'), html);
    morph($('.over'), mode !== 'home' && st.parts.length ? '<button class="close" data-close aria-label="Back to the actions">×</button>' : '');
    $('.pic').classList.toggle('pickable', !!who); pic.draw(then); badges(then || st);
  }
  /** Which action each part is busy with, on the part itself. */
  function badges(st) { const j = R.jobs(st), open = R.openActions(st); stage.querySelectorAll('.pic .part').forEach((b, i) => { const a = open.includes(j[i]) ? j[i] : null, old = b.querySelector('.job'); if ((old?.dataset.a || null) === a) return; old?.remove(); if (a) { const x = document.createElement('span'); x.className = `job ${ACTIONS[a].trait} ${seenJobs[i] && seenJobs[i] !== a ? 'new' : ''}`; x.dataset.a = a; x.innerHTML = mark(ACTIONS[a].trait, 13); b.append(x); } seenJobs[i] = a; }); }

  /** What to call out after a choice. */
  function cheer(id, before) { const st = s(), [v, a] = id.split(':');
    if (v === 'call' || v === 'do') { const h = R.habit(st); return h ? R.habitName(st, h) : ACTIONS[R.line(st)[0]]?.name; }
    if (v === 'take') return `+${fmt(st.growth - before.growth)} growth`; if (v === 'open') return a === 'creature' ? 'It will manage this season' : `+${fmt(st[a] - before[a])} ${a}`;
    if (/:digest$/.test(id)) return `Lunch. +${fmt(st.energy - before.energy)} energy`; if (/:keep/.test(id)) return 'It lives here now'; if (/:wrap$/.test(id)) return 'For later'; if (/:gene:/.test(id)) return 'That was useful. Also lunch';
    if (/:(copy|all)/.test(id)) return 'Nobody will notice'; if (/:lend:/.test(id)) return 'On loan'; if (/:unpack:/.test(id)) return `${R.place(st).name}. +${fmt(st.growth - before.growth)} growth`; if (/:(go|swap):/.test(id)) return R.place(st).name; return ''; }
  function pick(id) { const before = { energy: s().energy, growth: s().growth }, n = s().waiting.length; const st = s(); game.choose(id); const text = cheer(id, before); if (st.waiting.length < n || /^(take|open|do)/.test(id)) { const next = st.waiting.length && st.waiting.length < n && !/^(take|open|do)/.test(id) ? st.waiting[0].id : null; go(next != null ? 'result' : /^take/.test(id) && !R.lessons(st).length && R.line(st).length > 2 ? 'habits' : 'home', next); } say(text); }
  const lift = () => setTimeout(() => { held = false; }, 80); $('.partbox').onpointerdown = () => { held = true; }; addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
  stage.onclick = (e) => { const b = e.target.closest('button'), d = b?.dataset; if (e.target.closest('.prt,.part')) return;
    if (!b) { if (mode !== 'home' && s().parts.length && e.target.closest('.cell')) home(); return; } if (b.disabled) return;
    if ('close' in d) return who ? (who = target = null, light([]), update()) : home(); if (d.info) return go(mode === 'info:' + d.info ? 'home' : 'info:' + d.info);
    if (d.result) return go('result', +d.result); if (d.mode) return go(d.mode); if (d.sel) { sel = d.sel; return update(); } if (d.prey) { prey = d.prey; return update(); } if (d.trait) { who.trait = d.trait; target = null; return update(); }
    if (d.who != null) { const st = s(), q = st.waiting.findIndex((r) => r.id === sel), r = st.waiting[q]; target = null; if (!d.who) { who = null; light([]); return update(); } const k = d.who.split(':')[0], w = d.who.split(':')[1], other = r.what === 'catch' && prey && prey !== r.kind;
      who = R.options(st, q).filter((o) => o.place != null && o.id.includes(k === 'swap' ? `:swap:${w}:` : `:${k}:`) && (r.what !== 'catch' || (other ? o.id.startsWith(`as:${prey}:`) : !o.id.startsWith('as:')))); who.kind = k; return update(); }
    if (d.c && b.getAttribute('aria-disabled') !== 'true') pick(d.c); };
  if (!s().parts.length) { mode = 'part'; pic.pick(0); } else if (s().body && !s().body.season && s().body.left > 24.9 * MIN) mode = 'info:body';
  return { update, frame: (real, speed) => pic.frame(real, speed), destroy() { removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift); } };
}
