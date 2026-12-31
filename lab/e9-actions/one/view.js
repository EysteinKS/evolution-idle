// One thing at a time, on screen. The cell sits in its water, with whatever it is after beside it. Below: what it could go after, or what came of it.
import { icon } from '../../e2-engine/parts.js';
import { fmt, time } from '../../shared/util.js';
import * as R from './rules.js';
import { BASE, picture, partsPanel, per, mark, pct } from '../picture.js';

const CSS = `${BASE}
.v-one{height:100%;display:grid;grid-template-rows:auto minmax(150px,1fr) auto;gap:6px}
.v-one .top{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 8px;line-height:1.2;white-space:nowrap}.v-one .top b{font-size:18px}.v-one .top small{display:block}
.v-one .scene{position:relative;min-height:0;border-radius:16px;overflow:hidden;background:var(--sunk);isolation:isolate}.v-one .scene .box{position:absolute;inset:4px 3px}
.v-one .back{position:absolute;inset:0;width:100%;height:100%;z-index:-1;color:var(--line)}
.v-one .surface{background:linear-gradient(light-dark(#d9eef2,#1d3a42),light-dark(#cfdfe0,#14262b))}.v-one .middle{background:light-dark(#d3dbd0,#1a241d)}
.v-one .floor{background:linear-gradient(light-dark(#cdd6da,#131c22) 62%,light-dark(#ddd3bd,#332c1d))}.v-one .vent{background:linear-gradient(light-dark(#d5d5d8,#17181d) 45%,light-dark(#eec9b4,#4a2418))}
.v-one .inside{background:light-dark(#efdcd8,#2c1c1e)}
.v-one .corner{position:absolute;top:0;z-index:1;border:0;background:none;padding:6px 8px;display:block;text-align:left;line-height:1.18;max-width:46%;font-size:13px;border-radius:0}.v-one .corner b{display:block;font-size:14px}.v-one .corner small{color:var(--ink);font-size:12.5px;display:flex;align-items:center;gap:3px}
.v-one .corner.r{right:0;text-align:right}.v-one .corner.r small,.v-one .corner.r b{justify-content:flex-end}.v-one .corner b{display:flex;align-items:center;gap:3px;white-space:nowrap}.v-one .corner:active{transform:none}.v-one .scene .part{z-index:2}
.v-one .prey{position:absolute;left:4px;bottom:4px;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;z-index:2;pointer-events:none;background:conic-gradient(var(--act) calc(var(--f)*1turn),var(--line) 0)}.v-one .prey>span{width:38px;height:38px;border-radius:50%;background:var(--card);display:grid;place-items:center}
.v-one .pill{position:absolute;right:4px;bottom:4px;z-index:3;min-height:44px;padding:4px 12px;border-radius:22px;font-size:14px}
.v-one .toast{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:4;width:max-content;max-width:min(72%,260px);background:var(--ink);color:var(--bg);border-radius:12px;padding:7px 11px;font-size:13.5px;line-height:1.25;text-align:center;text-wrap:balance;pointer-events:none;animation:one-in .25s}
.v-one .deck{min-height:213px;display:flex;flex-direction:column;gap:6px;max-height:64vh;overflow-y:auto;scrollbar-width:none}
.v-one .deck .prt{height:auto;min-height:213px;flex:1}.v-one .prt p{font-size:13.5px;line-height:1.2}.v-one .prt .do button{min-height:44px}.v-one .deck .prt .fill{flex:1 0 auto}.v-one .hold{flex:1;display:flex}.v-one .hold>*{flex:1}
.v-one .acts{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:5px}.v-one .acts button{position:relative;flex-direction:column;gap:0;padding:3px 2px 6px;line-height:1.15;font-size:14.5px;min-height:50px;overflow:hidden}
.v-one .acts button span{display:flex;align-items:center;gap:4px;font-weight:650}.v-one .acts small{font-size:12.5px;white-space:nowrap}.v-one .acts [aria-pressed=true] small{color:inherit}#stage .acts [aria-pressed=true] .mark{color:inherit}
.v-one .acts .look{border:3px solid var(--act);padding:1.5px .5px 4.5px}.v-one .acts .off{opacity:.55}.v-one .acts i{position:absolute;left:0;bottom:0;height:5px;background:var(--act)}
.v-one .pane{flex:1;display:flex;flex-direction:column;gap:5px}.v-one .hint{font-size:13px;line-height:1.25;color:var(--soft);display:flex;justify-content:space-between;gap:8px}.v-one .hint b{color:var(--ink);white-space:nowrap}
.v-one .cards{flex:1;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:5px}
.v-one .card{position:relative;flex-direction:column;justify-content:flex-start;gap:1px;padding:5px 3px 7px;font-size:12.5px;line-height:1.16;text-align:center;overflow:hidden}.v-one .card:disabled{opacity:1}.v-one .card.no{display:flex;align-items:center;justify-content:center;color:var(--soft);font-size:13px;padding:0 10px}
.v-one .card .pics{display:flex;align-items:center;justify-content:center;gap:3px;min-height:30px;font-weight:650}.v-one .sized{position:relative;margin-right:8px;display:grid}.v-one .sized em,.v-one .got .sized em{position:absolute;right:-9px;top:-4px;min-width:18px;height:18px;padding:0 3px;border-radius:9px;background:var(--sunk);color:var(--ink);font:650 12.5px/18px system-ui,sans-serif;text-align:center}.v-one .pics.big{font-size:15.5px}.v-one .card>b{font-size:13px;line-height:1.12}.v-one .card small{font-size:12.5px;line-height:1.16;color:inherit}
.v-one .card .when{margin-top:auto;font-weight:650;font-size:13.5px}.v-one .card.mine{border:3px solid var(--ink);padding:3.5px 1.5px 5.5px}.v-one .card>i{position:absolute;left:0;bottom:0;height:5px;background:var(--act)}
.v-one .got{display:flex;align-items:center;gap:8px;line-height:1.2;animation:one-in .3s}.v-one .got>.icon{flex:none}.v-one .got h3{font-size:16px;line-height:1.15}.v-one .got p{font-size:13px;display:flex;flex-wrap:wrap;align-items:center;gap:0 6px}.v-one .got>span{flex:1}.v-one .got [data-flip]{font-size:13px;white-space:nowrap;padding:4px 8px;margin:-3px 0}
.v-one .chip{display:inline-flex;align-items:center;gap:2px;font-weight:650}
.v-one .opts{display:grid;gap:5px;grid-template-columns:repeat(var(--n,2),minmax(0,1fr));margin-top:auto}.v-one .opts button{flex-direction:column;gap:0;line-height:1.15;padding:3px 4px;min-height:48px;font-size:14px}.v-one .opts .wide{grid-column:1/-1}.v-one .opts small{font-size:12.5px;color:inherit;line-height:1.15}.v-one .opts b{display:flex;align-items:center;gap:4px}
.v-one .opts .go .up,.v-one .opts .go .down{color:inherit}
.v-one .who h3{font-size:16.5px}.v-one .who p{font-size:13.5px;line-height:1.28}
.v-one .who{display:grid;gap:4px}.v-one .paces{display:flex;justify-content:space-between;font-weight:650}.v-one .paces span{display:flex;align-items:center;gap:3px}
@keyframes one-in{from{opacity:0;scale:.9}}
@media(min-height:760px){.v-one .prt p{font-size:14.5px;line-height:1.26}.v-one .deck,.v-one .deck .prt{min-height:246px}.v-one .card{font-size:13px;padding-top:9px;gap:3px}.v-one .acts button{min-height:56px}.v-one .corner{font-size:14px}.v-one .corner b{font-size:16px}.v-one .corner small{font-size:13px}.v-one .opts button{min-height:52px}}`;

const NEIGHBOURS = '<svg class="back" viewBox="0 0 340 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3"><path d="M-20 60C30 70 60 40 70-20M110-20C120 14 220 14 232-20M272-20C270 40 310 66 360 58M-20 196C34 190 62 220 70 280M108 280C122 246 222 246 234 280M270 280C276 222 306 196 360 200"/><g fill="currentColor" stroke="none" opacity=".6"><circle cx="18" cy="18" r="7"/><circle cx="322" cy="16" r="7"/><circle cx="20" cy="244" r="7"/><circle cx="318" cy="244" r="7"/></g></svg>';
const lower = (k) => R.PARTS[k].name.toLowerCase(), INTRO = { eat: 'Burn what you catch, or keep it as a part', store: 'Put minutes by. Open the bag when you like', copy: 'A mistake: one part gets one more trait', move: 'Other water, other neighbours' }, ING = { eat: 'Eating', store: 'Storing', copy: 'Copying', move: 'Moving' };
const mins = (secs) => (secs < 50 ? 'now' : secs > 36e4 ? 'ages' : time(secs));
const soon = (st) => (st.steer.fresh < 50 ? 'Somebody is coming' : `Somebody new in ${time(st.steer.fresh)}`);
/** What changes between two cells: "energy +12%, growth −3%", or if neither does, which action goes faster. */
function effect(a, b, most = 2) {
  const x = R.rates(a), y = R.rates(b), l = ['energy', 'growth'].map((k) => [k, y[k] / x[k] - 1]).filter(([, v]) => Math.abs(v) >= 0.005).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1])).slice(0, most);
  if (!l.length) { const [t, v] = R.ACTION_IDS.map((k) => [k, R.pace(b, k) / (R.pace(a, k) || 9) - 1]).sort((p, q) => q[1] - p[1])[0]; return v > 0.01 ? `<span class="up">${R.ACTIONS[t].name.toLowerCase()}s ${Math.round(v * 100)}% faster</span>`.replace('copys', 'copies') : ''; }
  return l.map(([k, v]) => `<span class="${v > 0 ? 'up' : 'down'}">${k} ${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)}%</span>`).join('<wbr>, ');
}

/** "makes you a hunter", when a choice changes who you are. */
const becomes = (a, b) => { const x = R.identity(b); return x === R.identity(a) ? '' : x === 'none' ? `no longer a ${R.IDENTITIES[R.identity(a)].name.toLowerCase()}` : `makes you a ${R.IDENTITIES[x].name.toLowerCase()}`; };

export function mount(stage, game) {
  stage.innerHTML = `<style>${CSS}</style><div class="v-one"><div class="top"><div class="e"></div><div class="g"></div></div>
    <div class="scene"><div class="behind"></div><button class="corner l" data-see="who"></button><button class="corner r" data-see="move"></button><div class="box"></div><div class="prey" hidden><span></span></div><button class="pill" hidden></button><div class="toast" role="status" hidden></div></div>
    <div class="deck"><div class="acts"></div><div class="pane"></div><div class="hold" hidden></div></div></div>`;
  const $ = (q) => stage.querySelector(q), s = () => game.state, set = (q, html) => { const e = $(q); if (e.shown !== html) { e.shown = html; e.innerHTML = html; } };
  let look = null, then = null, held = false, goes = null, was = null, tips = [], left = 0, lone = null, loneAt = 0, clock = 0, open = null, count = s().count;
  const pic = picture($('.box'), game, tapped), panel = partsPanel($('.hold'), game, (t) => { then = t; pic.draw(then); }, (id) => { const st = s(); if (id.startsWith('add:') && st.parts.length < R.places(st)) pic.pick(st.parts.length); update(); });
  const result = () => { if (look != null || pic.selected != null) return null; const w = s().waiting; return w.find((r) => r.id === open) || w.at(-1) || null; }; // the newest first, and it stays until you are done with it
  const keeps = (r) => (r?.what === 'catch' ? R.options(s(), s().waiting.indexOf(r)).filter((o) => o.id.includes(':keep') && o.legal) : []);

  function tapped(i) { held = false;
    const st = s(), n = st.parts.length, r = result();
    if (r && i < n && !(goes?.id === r.id && goes.i === i) && keeps(r).some((o) => o.place === i)) { // a second tap opens the part as always
      goes = { id: r.id, i }; update(); return; }
    look = null; pic.pick(i >= n ? n : i === pic.selected ? null : i); if (pic.selected == null) then = null; update();
  }
  const see = (a) => { pic.pick(null); then = null; look = a; update(); };

  // ---------------------------------------------------------------- what there is to go after
  const bar = (c) => (c.done > 0.001 ? `<i style="width:${pct(c.done)}"></i>` : '');
  const card = (c, body, when = mins(c.secs)) => `<button class="card ${c.mine ? 'mine' : ''}" data-c="${c.id}" ${c.ok ? '' : 'disabled'} ${c.mine ? 'aria-current="true"' : ''}>${body}<span class="when">${when}</span>${bar(c)}</button>`;
  const traits = (k, extra) => R.KINDS[k].traits.map((t) => mark(t, 13)).join('') + (extra && !R.KINDS[k].traits.includes(extra) ? mark(extra, 13) : '');
  const CARD = {
    eat(c) { const st = s(), v = c.it, best = R.asPart(st, v), up = best && best.gain > 0.004 ? effect(st, best.cell) : ''; return card(c, `<span class="pics"><span class="sized">${icon(v.kind, 30)}<em>${R.sizeOf(st, v)}</em></span>${traits(v.kind, 'code')}</span><b>${v.name}</b><small>${up || 'a good meal'}</small>`); },
    copy(c) { const st = s(), p = st.parts[c.it.i], two = R.slips(st, c.it), best = two.map((trait) => R.asSlip(st, { i: c.it.i, trait })).sort((a, b) => b.gain - a.gain)[0]; return card(c, `<span class="pics"><span class="sized">${icon(p.kind, 30)}<em>${p.size}</em></span></span><b>${R.PARTS[p.kind].name}</b><small>gets ${two.map((t) => mark(t, 13)).join(' or ')}</small><small>${(best && effect(st, best.cell)) || 'helps nobody yet'}</small>`); },
    move(c) {
      const st = s(); if (c.push) { const o = R.obstacle(st); return card(c, `<span class="pics">${mark(o.trait, 17)}${pct(o.left)}</span><b>${c.name}</b><small>one more place behind it</small>`, `${mins(c.secs)}`); }
      const T = (st.body ? R.TISSUES : R.WATERS)[c.to], there = { ...st, water: c.to }, x = R.identity(there) ? effect(st, there, 1) : ''; return card(c, `<span class="pics">${mark(T.trait, 14)}+${pct(T.favour)}</span><b>${T.name}</b><small>${x || 'no difference to you'}</small><span class="pics">${(st.steer.here[c.to] || []).map((v) => icon(v.kind, 21)).join('')}</span>`);
    },
    store(c) { const st = s(); return card(c, `<span class="pics">${mark('bag', 24)}</span><b>Fill the bag</b><small>${st.pot.toFixed(0)} of ${R.room(st).toFixed(0)} min</small>`, R.over(st, 'store') ? 'full' : `${mins(c.secs)} to go`); },
  };
  function openers() {
    const st = s(), c = R.potChoices(st);
    if (st.pot < 1) return '<div class="card no">Open it for energy or for growth. It is worth more the more your parts make by then.</div>';
    return c.map((o) => { const what = o.id.split(':')[1], feed = what === 'creature';
      return `<button class="card" data-c="${o.id}" ${o.ok ? '' : 'disabled'}><span class="pics big">${feed ? '160%' : `+${fmt(o.gives[what])}`}</span><b>${feed ? 'Feed the creature' : `Open for ${what}`}</b><small>${feed ? (st.body.fed ? 'it is full' : o.ok ? 'copes with this season' : 'needs 6 min') : ''}</small></button>`; }).join('');
  }
  function hint(a) {
    const st = s(), b = R.busy(st), no = R.cannot(st, a), stop = R.over(st, a), first = !st.steer.order.includes(a);
    const S = st.body && R.SEASONS[st.body.season], best = S && Object.keys(R.TISSUES).find((t) => R.TISSUES[t].trait === S.trait), season = S && `${S.name.split(' ')[0]}, ${mins(st.body.left)}`;
    const line = no || (S ? { eat: R.here(st).length < 3 ? soon(st) : 'They came for dinner too', store: 'Six minutes feed the creature', copy: 'Keep it, or lend it to the creature', move: `${season}: ${best === st.water ? 'you are in the right place' : `the ${best} help${best === 'nerves' ? '' : 's'}`}` }[a]
      : first ? INTRO[a] : a === 'eat' ? (R.here(st).length < 3 ? soon(st) : 'They haven’t noticed you yet') : { copy: 'Something always slips in', store: R.is(st, 'light') && R.place(st).bright ? `Storing in the sun: energy +${pct(0.4 * R.FILL)}` : 'Energy keeps twice as well', move: R.obstacle(st) ? 'Going there pushes as well' : 'Other water, other neighbours' }[a]);
    const end = b?.a === a && R.snacks(st) ? 'eats what it catches' : b?.a === a && lone ? (lone.t >= 43000 ? 'busy all night' : `busy ${mins(lone.t)}`) : stop && !no && !first && (a !== 'eat' || R.here(st).length) ? stop : '';
    return `<div class="hint"><span>${line}</span><b>${end}</b></div>`;
  }
  const goals = (a) => { const st = s(), b = R.busy(st), no = R.cannot(st, a), list = R.targets(st, a); return `${hint(a)}<div class="cards">${no ? (no.startsWith('Needs') ? '<div class="card no">Take in a part with that mark, or let a copy go wrong until something has it.</div>' : '') : list.map(CARD[a]).join('') + (a === 'store' ? openers() : '')}${!no && !list.length ? `<div class="card no"><b>Nobody left here</b>${b ? '' : 'The cell takes a nap. '}Try another water, or do something else for a while.</div>` : ''}</div>`; };

  // ---------------------------------------------------------------- what came of it
  const chips = (k, extra) => [...R.KINDS[k].traits, ...(extra ? [extra] : [])].map((t) => `<span class="chip ${t}">${mark(t)}${R.TRAITS[t]}</span>`).join('');
  const opt = (o, title, text, cls = '') => `<button class="${cls}" data-c="${o.id}" ${o.ok ? '' : 'disabled'}><b>${title}</b><small>${text}</small></button>`;
  const MISPRINT = ['A page was skipped', 'Somebody misread a line', 'Two pages stuck together', 'Close enough'];
  function settle(r) {
    const st = s(), all = R.options(st, st.waiting.indexOf(r)), many = st.waiting.length > 1 ? `<button data-flip aria-label="Next result">${st.waiting.indexOf(r) + 1} of ${st.waiting.length} ›</button>` : '', o = (x) => all.find((c) => c.id === `settle:${r.id}:${x}`);
    if (r.what === 'catch') {
      const k = keeps(r), extra = R.KINDS[r.kind].traits.includes('code') ? null : 'code', best = k.map((c) => [c, gainOf(c)]).sort((a, b) => b[1] - a[1])[0]?.[0], keep = (goes?.id === r.id && k.find((c) => c.place === goes.i)) || best, p = keep && st.parts[keep.place], burn = o('digest'), build = o('build');
      return `<div class="got">${icon(r.kind, 42)}<span><h3>${r.name}</h3><p>${R.PARTS[r.kind].name}, size ${r.size} ${many ? `<span class="chip">${traits(r.kind, extra)}</span>` : chips(r.kind, extra)}</p></span>${many}</div>
        <div class="opts">${keep ? opt(keep, p ? `Keep it, ${lower(p.kind)} ${p.size} goes` : 'Keep it in the empty place', [effect(st, R.after(st, keep.id)) || 'no difference yet', becomes(st, R.after(st, keep.id)) || (k.length > 1 ? 'or tap who should go' : '')].filter(Boolean).join(', '), 'wide') : '<button class="wide" disabled><b>Nobody here is related to it</b><small>Only a relative gives up a place</small></button>'}${opt(burn, 'Burn it', `+${fmt(burn.gives.energy)} energy`)}${opt(build, 'Build with it', `+${fmt(build.gives.growth)} growth`)}</div>`;
    }
    const mis = all.filter((c) => c.id.includes(':copy:')), lend = all.filter((c) => c.id.includes(':lend:')), drop = o('drop'), who = st.parts[r.of ?? mis[0]?.place], one = new Set(mis.map((c) => c.place)).size < 2;
    return `<div class="got">${who ? icon(who.kind, 36) : ''}<span><h3>${MISPRINT[r.id % 4]}</h3><p>${one && who ? `${R.PARTS[who.kind].name}: one extra trait${who.extra ? `, ${R.TRAITS[who.extra]} goes` : ''}` : 'One of these can stay'}</p></span>${many}</div>
      <div class="opts" style="--n:${mis.length}">${mis.map((c) => opt(c, `${one ? '' : icon(st.parts[c.place].kind, 20)}${mark(c.trait, 15)}${mis.length > 2 ? '' : R.TRAITS[c.trait]}`, [effect(st, R.after(st, c.id), mis.length > 2 ? 1 : 2) || 'helps nobody yet', mis.length > 2 ? '' : becomes(st, R.after(st, c.id))].filter(Boolean).join(', '))).join('')}</div>
      <div class="opts" style="--n:${lend.length + 1};margin-top:0">${lend.map((c) => opt(c, `${lend.length > 2 ? '' : 'Lend it '}${mark(c.trait, 15)}`, R.coping(R.after(st, c.id)) - R.coping(st) > 0.005 ? `copes ${Math.round(100 * R.coping(st))} → ${pct(R.coping(R.after(st, c.id)))}` : 'copes as it is')).join('')}${opt(drop, lend.length > 2 ? 'Fix it' : 'Correct it', `+${fmt(drop.gives.growth)} growth`)}</div>`;
  }
  const gainOf = (c) => { const x = R.rates(s()), y = R.rates(R.after(s(), c.id)); return Math.log(y.energy / x.energy) + Math.log(y.growth / x.growth); };
  function who() {
    const st = s(), id = R.identity(st), I = R.IDENTITIES[id], others = Object.values(R.IDENTITIES).filter((x) => x.from && x !== I);
    return `<div class="who"><h3>${I.name}</h3><p>${I.gives}. ${I.cost ? `<b>The price:</b> ${I.cost.toLowerCase()}.` : ''}</p><p class="paces">${R.openActions(st).filter((a) => !R.cannot(st, a)).map((a) => `<span>${mark(R.ACTIONS[a].trait)}${R.ACTIONS[a].name} ×${R.pace(st, a).toFixed(1)}</span>`).join('')}</p><p><b>You could also be</b> ${others.map((x) => `${x.name.toLowerCase()} (${x.from[0] + x.from.slice(1)})`).join(', ')}.</p></div>`;
  }

  // ---------------------------------------------------------------- the whole screen
  function tell(text) { tips.push(text); }
  function notice() { // compares with the last look, and says what is new
    const st = s(), now = { stage: st.stage, id: R.identity(st), news: st.steer.news?.t, season: st.body?.season, acts: R.openActions(st).length, log: st.log.length ? st.log.at(-1).t : 0 }; if (!was && st.body) tell(R.bodyText(st)); if (was && !(was.t > st.t)) {
      if (now.season != null && now.season !== was.season) { const S = R.SEASONS[now.season]; tell(`${S.name}. ${S.text} It wants ${R.TRAITS[S.trait]}`); }
      if (now.acts > was.acts && !st.body) tell(was.acts ? 'New: it can copy itself, badly, and it can move' : 'Your cell can do things now. Point at something');
      else if (now.stage > was.stage) tell(`${R.STAGES[st.stage].name}. One more place`);
      if (now.id !== was.id && now.id !== 'none') tell(`You are a ${R.IDENTITIES[now.id].name.toLowerCase()} now. ${R.IDENTITIES[now.id].gives}`);
      if (now.news && now.news !== was.news) { const n = st.steer.news, T = st.body ? R.TISSUES : R.WATERS; tell(n.what === 'arrived' ? `${T[n.water].name}. Parts with ${R.TRAITS[T[n.water].trait]} do well here${st.log.at(-1)?.text.startsWith('Traded') && st.log.at(-1).t >= n.t - 1 ? `. ${st.log.at(-1).text}` : ''}` : 'It gave way. One more place, and new water behind it'); }
    } was = { ...now, t: st.t };
  }
  function update() {
    const st = s(), S = st.body && R.SEASONS[st.body.season], r = R.rates(st), next = R.nextStage(st), b = R.busy(st), acts = R.openActions(st), T = R.place(st), q = then && R.rates(then); notice();
    const delta = (k) => (q && Math.abs(q[k] / r[k] - 1) > 1e-6 ? ` → <span class="${q[k] > r[k] ? 'up' : 'down'}">${per(q[k])}</span>` : '');
    set('.e', `<b>${fmt(st.energy)}</b> energy<small>+${per(r.energy)}${delta('energy')} a second</small>`); set('.g', `<b>${fmt(st.growth)}</b>${next ? ` of ${fmt(next)}` : ''} growth<small>+${per(r.growth)}${delta('growth')}${S && !q ? `/s, wants ${mark(S.trait, 11)} copes ${pct(R.coping(st))}` : ' a second'}${q || S ? '' : next ? `, ${mins((next - st.growth) / r.growth)}` : ''}</small>`);
    const scene = `scene ${st.body ? 'inside' : st.water}`; if ($('.scene').className !== scene) { $('.scene').className = scene; $('.behind').innerHTML = st.body ? NEIGHBOURS : ''; }
    const I = R.IDENTITIES[R.identity(st)], o = R.obstacle(st);
    set('.corner.l', st.parts.length >= 4 || st.body ? `<b>${I.name}</b>` : ''); set('.corner.r', acts.length ? S ? `<b>${mark(T.trait, 13)}${T.name}</b>` : `<b>${mark(T.trait, 13)}${T.name}</b><small>+${pct(T.favour)}</small>` : '');
    $('.corner.l').hidden = !$('.corner.l').shown; $('.corner.r').hidden = !$('.corner.r').shown;
    // beside the cell: what it is after
    const prey = $('.prey'); prey.hidden = !b; if (b) { set('.prey>span', b.a === 'eat' ? icon(b.it.kind, 26) : b.a === 'copy' ? icon(st.parts[b.it.i].kind, 26) : mark(b.a === 'store' ? 'bag' : b.to ? (st.body ? R.TISSUES : R.WATERS)[b.to].trait : o.trait, 22)); prey.style.setProperty('--f', b.done); prey.style.translate = b.a === 'eat' ? `${b.done * 26}px ${-b.done * 16}px` : ''; }
    const parts = pic.selected != null, w = st.waiting.length, pill = parts ? (w ? `‹ ${w} waiting` : b ? `‹ ${ING[b.a]}, ${mins(b.left)}` : acts.length ? '‹ Actions' : '') : look && w ? `${w} waiting` : ''; $('.pill').hidden = !pill; set('.pill', pill); $('.pill').classList.toggle('go', !!w);
    // below: a part, or what the cell does
    $('.hold').hidden = !parts; $('.acts').hidden = parts || !acts.length; $('.pane').hidden = parts; if (st.count > count && look !== 'who' && !held) look = null; count = st.count; const res = result(); open = res?.id ?? null;
    if (parts) panel.draw(pic.selected);
    else if (!held) {
      const shown = look || (res ? null : b?.a || acts[0]); if (shown === b?.a && !res && clock - loneAt > 0.8) { loneAt = clock; lone = R.alone(st); }
      const fall = R.fallback(st);
      set('.acts', acts.map((a) => { const now = b?.a === a, no = R.cannot(st, a); return `<button data-see="${a}" class="${shown === a ? 'look' : ''} ${no ? 'off' : ''}" aria-pressed="${now}"><span>${mark(R.ACTIONS[a].trait, 14)}${R.ACTIONS[a].name}</span><small>${now ? mins(b.left) : b && fall === a ? 'after that' : no ? (no.startsWith('Needs') ? `needs ${mark(R.ACTIONS[a].trait, 12)}` : 'can’t') : a === 'eat' ? `${R.here(st).length} about` : a === 'store' ? `${st.pot.toFixed(0)} of ${R.room(st).toFixed(0)}` : a === 'copy' ? `${st.steer.pages.length} ready` : st.body ? '3 tissues' : R.waters(st).length > 2 ? `${R.waters(st).length - 1} waters` : '1 water'}</small>${now ? `<i style="width:${pct(b.done)}"></i>` : ''}</button>`; }).join(''));
      set('.pane', shown === 'who' ? who() : res ? settle(res) : shown ? goals(shown) : `<div class="who"><h3>Nobody home yet</h3><p>Tap a place. Parts count the marks they find on the others, so company matters. Later on, the cell learns to do things.</p></div>`);
    }
    const lit = res?.what === 'catch' ? keeps(res).map((c) => c.place).filter((i) => i != null) : b?.a === 'copy' && !res ? [b.it.i] : []; if (lit.join() !== litWas) { litWas = lit.join(); pic.light(lit); }
    if (!parts) then = res?.what === 'catch' && goes?.id === res.id ? R.after(st, `settle:${res.id}:keep:${goes.i}`) : null;
    pic.draw(then);
  }
  let litWas = '';
  stage.onpointerdown = () => { held = true; }; const free = () => setTimeout(() => { held = false; }, 0); addEventListener('pointerup', free); addEventListener('pointercancel', free);
  stage.onclick = (e) => {
    held = false; if (e.target.closest('[data-flip]')) { const w = s().waiting; open = w[(w.findIndex((r) => r.id === open) + 1) % w.length].id; goes = null; update(); return; }
    const c = e.target.closest('[data-c]'), v = e.target.closest('[data-see]');
    if (c) { if (c.disabled) return; const id = c.dataset.c, waiting = s().waiting.length; look = id.startsWith('open:') ? 'store' : null; if (id.startsWith('do:') && waiting) look = id.split(':')[1]; loneAt = -9; game.choose(id); return; }
    if (v) { const a = v.dataset.see; see(look === a ? null : a); return; }
    if (e.target.closest('.pill')) { see(null); return; }
    if (!e.composedPath().some((x) => x.classList?.contains('deck') || x.classList?.contains('part'))) see(null); // the panel may have redrawn itself under the finger
  };
  if (!s().parts.length) pic.pick(0);
  return { update, destroy() { removeEventListener('pointerup', free); removeEventListener('pointercancel', free); },
    frame(real, speed) { clock += real; pic.frame(real, speed); if (left > 0) left -= real; if (left <= 0) { const t = tips.shift(), e = $('.toast'); if (t) { left = 3.6; e.textContent = t; e.hidden = true; void e.offsetWidth; e.hidden = false; } else if (!e.hidden) e.hidden = true; } } };
}
