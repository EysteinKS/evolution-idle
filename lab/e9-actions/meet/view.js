// The screen: the cell with its visitors at the wall, and one panel below for whatever you tapped.
import { fmt, time } from '../../shared/util.js';
import { glyph, icon } from '../../e2-engine/parts.js';
import { BASE, picture, partsPanel, per, mark, pct, change } from '../picture.js';
import * as R from './rules.js';

const { CAST, TRAITS, PARTS } = R;
const CSS = `${BASE}
.v-meet{height:100%;overflow:hidden;display:grid;grid-template-rows:auto minmax(0,1fr) clamp(224px,35%,244px);gap:4px}
.v-meet .top{line-height:1.25}.v-meet .top>div{display:flex;flex-wrap:wrap;justify-content:space-between;column-gap:6px}.v-meet .top span{white-space:nowrap}.v-meet .top small{letter-spacing:-.01em}
.v-meet .str{display:inline-flex;align-items:center;gap:1px;font-size:13px;font-weight:650;margin-right:5px}.v-meet .bar{display:inline-block;width:34px;height:8px;border-radius:4px;background:var(--sunk);overflow:hidden;vertical-align:1px}.v-meet .bar i{display:block;height:100%;background:var(--soft)}
.v-meet .scene{position:relative;min-height:0}.v-meet .scene>.cell{height:100%;transition:transform .45s,opacity .45s}.v-meet .scene.away>.cell{transform:translateX(-30%);opacity:0;transition:none}
.v-meet[data-at=surface] .scene{background:linear-gradient(light-dark(#fff9,#ffffff1a),transparent 45%)}.v-meet[data-at=floor] .scene{background:radial-gradient(ellipse 90% 26% at 50% 104%,light-dark(#b9b39d66,#8a836933) 96%,transparent)}.v-meet[data-at=vent] .scene{background:radial-gradient(ellipse 60% 60% at 50% 108%,light-dark(#d98a5a55,#d98a5a33),transparent)}
.v-meet.in .scene{background:light-dark(#ecd9d5,#2c1f1f);border-radius:14px}.v-meet.in .hood{position:absolute;inset:0;border-radius:14px;opacity:.5;background:radial-gradient(circle at 4% 50%,transparent 38px,light-dark(#c9a29a,#6b4642) 39px 41px,transparent 42px),radial-gradient(circle at 97% 46%,transparent 34px,light-dark(#c9a29a,#6b4642) 35px 37px,transparent 38px),radial-gradient(circle at 30% 2%,transparent 34px,light-dark(#c9a29a,#6b4642) 35px 37px,transparent 38px),radial-gradient(circle at 72% 1%,transparent 40px,light-dark(#c9a29a,#6b4642) 41px 43px,transparent 44px),radial-gradient(circle at 34% 100%,transparent 40px,light-dark(#c9a29a,#6b4642) 41px 43px,transparent 44px),radial-gradient(circle at 70% 99%,transparent 34px,light-dark(#c9a29a,#6b4642) 35px 37px,transparent 38px)}
.v-meet .who{position:absolute;width:48px;height:54px;padding:0;border:0;background:none;display:grid;place-items:center;border-radius:14px;z-index:2}.v-meet .who[aria-pressed=true]{background:var(--ink);color:var(--ink)}.v-meet .who svg{display:block}
.v-meet .who.p0{left:0;top:0}.v-meet .who.p1{right:0;top:0}.v-meet .who.p2{left:0;bottom:0}.v-meet .who.next{right:0;bottom:0}
.v-meet .who.new svg{animation:meet-hop .5s 3}@keyframes meet-hop{50%{transform:translateY(-6px)}}
.v-meet .pips{position:absolute;bottom:-1px;left:50%;transform:translateX(-50%);display:flex;gap:2px;padding:2px 4px;border-radius:6px;background:var(--card)}.v-meet .pips i,.v-meet .lv i{width:6px;height:6px;border-radius:50%;border:1.5px solid var(--ink);display:inline-block}.v-meet .pips i.on,.v-meet .lv i.on{background:var(--ink)}
.v-meet .next .clock{position:absolute;inset:auto 0 -1px;display:grid;place-items:center;white-space:nowrap;font-size:12px;font-weight:650;line-height:14px}.v-meet .next .clock span{background:var(--card);border-radius:6px;padding:0 4px}
.v-meet .me{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:1;pointer-events:none;font-size:13px;font-weight:650;line-height:1.2;padding:2px 8px;border-radius:9px;background:color-mix(in srgb,var(--card) 82%,transparent)}.v-meet .fly{position:absolute;z-index:3;pointer-events:none;transition:transform .7s cubic-bezier(.4,0,.6,1),opacity .7s}
.v-meet .panel{min-height:0;display:flex;flex-direction:column;gap:4px;background:var(--card);border-radius:14px;padding:6px 8px;overflow:hidden auto;scrollbar-width:thin}.v-meet .panel>*{flex-shrink:0}
.v-meet .panel>.prtbox{flex:1 0 auto;min-height:0;display:grid}
.v-meet .head{display:flex;gap:8px;align-items:flex-start;flex:1 0 auto;line-height:1.24}.v-meet .head>div{flex:1}.v-meet .head h3{font-size:16px;line-height:1.2}.v-meet .head p{font-size:14px;line-height:1.24;text-wrap:wrap}.v-meet .head p small{line-height:1.2}
.v-meet .off{width:92px;flex:none;flex-direction:column;gap:0;padding:3px 4px;line-height:1.12;font-size:14px;align-self:flex-start}.v-meet .off small{font-size:12px}
.v-meet .ans{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:5px}.v-meet .ans button,.v-meet .two{flex-direction:column;gap:1px;padding:4px 3px;line-height:1.14;font-size:14px;min-height:60px;justify-content:flex-start}.v-meet .ans button small,.v-meet .two small{font-size:12.5px;color:var(--ink)}
.v-meet .two{min-height:44px;justify-content:center}.v-meet .ans b,.v-meet .two b{display:flex;align-items:center;gap:3px}
.v-meet button:disabled,.v-meet [data-l]{opacity:1;color:var(--soft);border-style:dashed;background:none}.v-meet button:disabled b,.v-meet [data-l] b{font-weight:500}.v-meet .short{font-weight:650;display:inline-flex;align-items:center;gap:1px}
.v-meet .can{border-color:var(--act);border-width:2px}
.v-meet .tray{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}.v-meet .tray button{padding:2px;gap:4px;font-size:14px;line-height:1.1}.v-meet .tray button[aria-pressed=true]{background:var(--card);color:var(--ink);border:3px solid var(--ink)}
.v-meet .do{display:flex;gap:6px}.v-meet .do .main{flex:1;flex-direction:column;gap:0;line-height:1.15;white-space:nowrap}.v-meet .do small{color:inherit}.v-meet .do b{font-size:14px;letter-spacing:-.01em}.v-meet .do .main{padding:4px 3px}
.v-meet .row2{display:flex;align-items:center;gap:8px;line-height:1.24}.v-meet .row2>div{flex:1}.v-meet .maybe{display:flex;align-items:center;gap:8px}.v-meet .maybe span{display:inline-flex;align-items:center;gap:1px;font-size:13px}.v-meet .row2 p,.v-meet .line{font-size:14px;line-height:1.22}`;

/** Temper, for the eyes only. */
const MOOD = { sack: 'asleep', hothead: 'cross', mother: 'cross', giant: 'far', worm: 'far', swimmer: 'shy', circler: 'dizzy', lunch: 'shy', worn: 'asleep', itch: 'cross', virus: 'far', luggage: 'far', rower: 'cross', drifter: 'smug', scribbler: 'down', editor: 'cross', inside: 'shy' };
const EYES = {
  plain: (x) => `<circle cx="${x}" cy="-3" r="5" class="w"/><circle cx="${x}" cy="-3" r="2.2" class="b"/>`,
  shy: (x) => `<circle cx="${x}" cy="-3" r="5.5" class="w"/><circle cx="${x + 2.2}" cy="-5" r="2" class="b"/>`,
  cross: (x) => `<circle cx="${x}" cy="-3" r="5" class="w"/><circle cx="${x}" cy="-2" r="2.2" class="b"/><path d="M${x - 5 * Math.sign(x)} -6 ${x + 5 * Math.sign(x)} -10" class="l"/>`,
  asleep: (x) => `<path d="M${x - 5} -4q5 5 10 0" class="l"/>`, smug: (x) => `<path d="M${x - 5}-3h10a5 5 0 0 1-10 0Z" class="w"/><circle cx="${x}" cy="-1.4" r="1.7" class="b"/>`,
  far: (x) => `<circle cx="${x}" cy="-4" r="3.4" class="w"/><circle cx="${x + 0.8}" cy="-4" r="1.3" class="b"/>`, down: (x) => `<circle cx="${x}" cy="-3" r="5" class="w"/><circle cx="${x}" cy="-0.6" r="2.1" class="b"/>`,
  dizzy: (x) => `<circle cx="${x}" cy="-3" r="5" class="w"/><path d="M${x} -3q2-3 3 0t-5 1 2-6" class="l" style="stroke-width:1.2"/>`,
};
const FACE = '.v-meet .w{fill:#fff;stroke:#1a2422;stroke-width:1.2}.v-meet .b{fill:#1a2422;stroke:none}.v-meet .l{fill:none;stroke:var(--ink);stroke-width:2;stroke-linecap:round}';
/** A visitor: the part it could become, with eyes. */
function face(v, size = 44, ring = null) {
  const c = CAST[v.who], t = Object.keys(v.asks || c.asks || { bag: 1 })[0], k = 0.8 + 0.07 * (v.joined ? R.lvlOf(v) : 0) + (c.all >= 2 ? 0.12 : 0), eyes = EYES[MOOD[v.who] || 'plain'];
  return `<svg class="${t}" width="${size}" height="${size}" viewBox="-28 -28 56 56" aria-hidden="true"><circle r="27" fill="var(--card)"/>${ring == null ? '' : `<circle r="26" fill="none" stroke="var(--line)" stroke-width="2.5"/><circle r="26" fill="none" stroke="var(--act)" stroke-width="3" pathLength="1" stroke-dasharray="${ring} 2" transform="rotate(-90)"/>`}<g transform="scale(${k})" fill="color-mix(in srgb,currentColor 22%,var(--card))" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${glyph(v.kind || c.kind || 'vacuole')}</g>${eyes(-6.5)}${eyes(6.5)}</svg>`;
}
const LESSON = {
  eat: `${mark('food')} Food lets you eat. Digest it, or keep it as a part.`, store: `${mark('bag')} Bag lets you save it for later, and later is worth more.`,
  both: 'Strong in both of its traits? Then do both at once.',
  copy: `${mark('code')} Code lets you copy. A part gets the other trait of your visitor.`, move: `${mark('thread')} Thread lets you go along, to water that suits other parts.`,
};
const INSIDE = { both: 'Both at once still works in here.', eat: `${mark('food')} Same as before: digest it, or keep it.`, store: `${mark('bag')} The bag is fat now. It can feed the creature.`, copy: `${mark('code')} You can lend a trait to the creature too.`, move: `${mark('thread')} Go where the season hurts. It helps the creature.` };
const round = (n) => fmt(n).replace(/\.(\d*?)0+(?=\D|$)/, (_, a) => (a ? `.${a}` : ''));
const low = (x) => x[0].toLowerCase() + x.slice(1), pips = (n) => [0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
/** What is in the way, in one word. */
const WAY = { warm: 'bubble', ditch: 'slime', crack: 'chimney', soup: 'sleeper', inlet: 'wave' };
/** Two identities bend an action that never runs by itself here, so they say it differently. */
const GIVES = { light: 'In bright water it lies in the sun between visitors: 8% more energy, and the bag fills slowly by itself', larder: 'The bag holds twice as much, and what you save counts 40% more' };
const VERB = { food: 'Eat it', bag: 'Save it', code: 'Copy it', thread: 'Go with it', any: 'Answer it' };

/** Changes what is on screen to the new html without replacing elements that stay, so that a button never disappears under a finger. */
function morph(from, to) {
  const a = [...from.childNodes], b = [...to.childNodes];
  b.forEach((n, i) => { const o = a[i]; if (!o) return from.append(n); if (o.nodeName !== n.nodeName || o.dataset?.v !== n.dataset?.v) return o.replaceWith(n); if (n.nodeType !== 1) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
    for (const { name } of [...o.attributes]) if (!n.hasAttribute(name)) o.removeAttribute(name); for (const { name, value } of n.attributes) if (o.getAttribute(name) !== value) o.setAttribute(name, value); morph(o, n); });
  a.slice(b.length).forEach((n) => n.remove());
}

export function mount(stage, game) {
  stage.innerHTML = `<style>${CSS}${FACE}</style><div class="v-meet"><div class="top"></div><div class="scene"><div class="hood"></div><div class="cell"></div><div class="me"></div><div class="guests"></div></div><div class="panel"></div></div>`;
  const $ = (q) => stage.querySelector(q), s = () => game.state, panel = $('.panel'), drawn = {};
  let open = null, asking = null, chosen = null, then = null, hold = 0, help = '', away = false, was = s().t;
  const slot = {}, seen = new Set(s().waiting.map((v) => v.id));
  const put = (q, html) => { if (drawn[q] === html) return; drawn[q] = html; const t = document.createElement('template'); t.innerHTML = html; morph($(q), t.content); };
  let lit = ''; const light = (l) => { if (lit === l.join()) return; lit = l.join(); pic.light(l); };
  const box = document.createElement('div'); box.className = 'prtbox';
  const pic = picture($('.cell'), game, (i) => { if (asking && list().some((o) => o.place === i)) { chosen = i; return update(); } close(); pic.pick(Math.min(i, s().parts.length)); update(); });
  const parts = partsPanel(box, game, (t) => { then = t; pic.draw(t); }, () => {});
  const close = () => { open = asking = chosen = then = null; help = ''; pic.pick(null); light([]); };
  const at = () => s().waiting.findIndex((v) => v.id === open), all = () => R.options(s(), at()), list = () => all().filter((o) => o.what === asking || asking === 'copy' && o.what === 'lend');
  const after = (id) => R.after(s(), id, R.choose), key = (o) => (o.what === 'lend' ? 'lend' : o.place ?? 'free');
  const value = (o) => { const a = after(o.id); if (!a) return -1e9; const r = R.rates(a); return Math.log(r.energy) + Math.log(r.growth); };

  // ---- words for what an answer gives
  const rate = (o) => { const a = after(o.id), r = game.rates(); if (!a) return ''; const q = R.rates(a), f = (x, w) => (Math.abs(x) < 0.005 ? '' : `<span class="${x > 0 ? 'up' : 'down'}">${x > 0 ? '+' : '−'}${pct(Math.abs(x))}</span> ${w}`); return [f(q.energy / r.energy - 1, 'energy'), f(q.growth / r.growth - 1, 'growth')].filter(Boolean).join('<br>'); };
  const gains = (o) => [o.gives.energy ? `+${fmt(o.gives.energy)} energy` : '', o.gives.growth ? `+${fmt(o.gives.growth)} growth` : ''].filter(Boolean).join(', ');
  const saved = (o) => (o.stash > 0.04 ? `+${o.stash.toFixed(1)} min saved` : 'the bag is full');
  const P = (w) => (s().body ? R.TISSUES : R.WATERS)[w], there = (o) => `${low(P(o.water).name)} ${mark(P(o.water).trait, 12)}`;
  const shoves = (o) => (o.pushes > 0.004 ? `${WAY[s().puddle]} −${pct(o.pushes)}` : '');
  const copes = (o) => { const a = R.coping(s()), b = R.coping(after(o.id) || s()); return Math.abs(a - b) < 0.005 ? '' : `copes <span class="${b > a ? 'up' : 'down'}">${pct(b)}</span>`; };
  const asks = (needs) => needs.map((n) => `<span class="short ${n.trait}">${mark(n.trait, 12)}${n.have} of ${n.need}</span>`).join(' '), lacks = (o) => asks(o.needs.filter((n) => !n.ok));
  const marks = (ts, n = 13) => ts.map((t) => mark(t, n)).join('');
  function says(o) {
    const copy = `part gets ${mark(o.trait || 'bag', 12)}`, big = R.lvlOf(s().waiting[at()]) >= 2;
    if (o.what === 'eat') return [gains(o).replace(', ', '<br>'), shoves(o)].filter(Boolean).join('<br>');
    if (o.what === 'keep') return `${PARTS[o.part].name}, size ${o.size}${o.place == null ? '<br>There is room' : ''}${o.pushes ? `<br>${shoves(o)}` : ''}`;
    if (o.what === 'store') return [saved(o)[0].toUpperCase() + saved(o).slice(1), shoves(o)].filter(Boolean).join('<br>');
    if (o.what === 'copy') return `A ${copy}${big ? '<br>and grows' : ''}${s().body ? '<br>or the creature does' : ''}${o.pushes ? `<br>${shoves(o)}` : ''}`;
    if (o.what === 'move') return [P(o.water).name, rate(o), s().body ? copes(o) : shoves(o)].filter(Boolean).join('<br>');
    return `${o.traits.map((t) => low(VERB[t])).join(' and ')}, at once`; // the numbers are on the buttons above
  }

  // ---- the panel
  function visitor() {
    if (asking) { const html = places(); if (html) return html; }
    const st = s(), v = st.waiting[at()], c = CAST[v.who], lvl = R.lvlOf(v), opts = all(), has = R.handles(st, v), leave = opts.at(-1), first = st.body || !game.lasting.runs.length ? R.lessons(st, v) : [];
    const singles = ['eat', 'keep', 'store', 'copy', 'move'].map((w) => opts.filter((o) => o.what === w)).filter((g) => g.length), both = opts.filter((o) => o.what === 'both');
    const come = c.then && (c.then[0] === 'any' || has.includes(c.then[0])) ? `<p><small>${c.then[0] === 'any' ? 'Brings' : `${mark(c.then[0], 12)} brings`} ${low(CAST[c.then[1]].name)} ${marks(Object.keys(CAST[c.then[1]].asks), 11)}</small></p>` : has.length < 2 && !first.length ? `<p><small>${Object.keys(v.asks).filter((t) => !has.includes(t)).map((t) => `${mark(t, 12)} ${VERB[t]}: from stage ${R.ACTIONS[R.ACTION_OF[t]].from + 1}`).join('')}. It can wait.</small></p>` : '';
    const btn = (g, cls) => { const ok = g.filter((o) => o.ok), o = ok[0] || g[0]; return `<button class="${cls} ${ok.length ? 'can' : ''}" ${ok.length ? `data-w="${o.what}"` : `data-l="${o.needs.filter((n) => !n.ok).map((n) => n.trait).join()}"`}><b>${marks(o.traits)}${o.name}</b><small>${ok.length ? says(o) : o.no ? 'The bag is full' : R.is(st, 'light') && o.traits.includes('food') ? 'A light cell cannot eat' : cls ? `Both at once, with ${lacks(o)}` : lacks(o)}</small></button>`; };
    return `<div class="head"><div><h3>${c.name}${lvl ? ` <span class="lv">${pips(lvl)}</span>` : ''}</h3><p>${first.length ? (st.body ? INSIDE : LESSON)[first[0]] : lvl >= 3 ? '<b>Furniture by now.</b> Anything goes.' : c.line}</p>${help ? `<p><small>To be strong enough, grow parts with ${marks(help.split(','), 12)} or let more of them in. It will wait.</small></p>` : first.length ? '' : come}</div><button class="off" data-w="leave"><b>Let it go</b><small>${leave.text}</small></button></div>
      <div class="ans">${singles.map((g) => btn(g, '')).join('')}</div>${both.length ? btn(both, 'two') : ''}`;
  }
  /** Which part takes over, or gets the trait. The parts light up in the cell as well. */
  function places() {
    const st = s(), v = st.waiting[at()], l = list().filter((o) => o.ok); if (!l.length) { asking = null; return ''; } if (!l.some((o) => key(o) === chosen)) chosen = key([...l].sort((a, b) => value(b) - value(a))[0]);
    const o = l.find((x) => key(x) === chosen), a = after(o.id), r = game.rates(), q = R.rates(a), me = R.identity(st), be = R.identity(a); then = o.what === 'lend' ? null : a;
    const title = asking === 'keep' ? `${PARTS[v.kind].name} ${mark('code', 13)}, size ${o.size}. Who makes room?` : `Who gets its ${TRAITS[o.trait]} ${mark(o.trait)}?`;
    const does = o.what === 'lend' ? `The creature copes ${pct(R.coping(st))} → ${pct(R.coping(a))}, until the season ends.` : `${asking === 'keep' && o.place != null ? `${PARTS[st.parts[o.place].kind].name} ${st.parts[o.place].size} goes` : o.text}. Energy ${per(r.energy)}${change(r.energy, q.energy)}/s, growth ${per(r.growth)}${change(r.growth, q.growth)}/s.${me !== be ? ` <b>${be === 'none' ? `No longer a ${low(R.IDENTITIES[me].name)}` : `Makes you a ${low(R.IDENTITIES[be].name)}`}.</b>` : ''}`;
    const also = o.what === 'both' ? [gains(o), o.stash ? saved(o) : '', o.water ? low(P(o.water).name) : ''].filter(Boolean).join(', ') : '';
    return `<h3 class="line"><b>${title}</b></h3><div class="tray" ${l.length < 7 ? `style="grid-template-columns:repeat(${l.length},1fr)"` : ''}>${l.map((x) => `<button data-p="${key(x)}" aria-label="${x.place == null ? '' : `${PARTS[st.parts[x.place].kind].name}, size ${st.parts[x.place].size}`}" aria-pressed="${key(x) === chosen}">${x.what === 'lend' ? '<b>The creature</b>' : `${icon(st.parts[x.place].kind, l.length > 5 ? 22 : 26)}<b>${st.parts[x.place].size}</b>`}</button>`).join('')}</div>
      <div class="head"><p>${does}</p></div><div class="do"><button data-w="">Back</button><button class="main go" data-c="${o.id}"><b>${o.name}</b>${also ? `<small>${also}</small>` : ''}</button></div>`;
  }
  function overview() {
    const st = s(), me = R.IDENTITIES[R.identity(st)], n = st.steer.next, next = n && R.sketch(st, n), pot = R.potChoices(st), ob = R.obstacle(st), out = st.steer.out, line = (x) => `<p class="line">${x}</p>`, maybe = n ? R.expected(st).filter((x) => x.who !== n.who).slice(0, 3) : [];
    const coming = !next ? line(`<b>${st.parts.length ? 'Nobody has noticed you yet.' : 'An empty bubble.'}</b> ${st.parts.length ? 'Grow into a cell, and somebody will.' : 'Tap a + to let a part move in.'}`)
      : `<div class="row2">${face(next, 44)}<div><p><b>${CAST[n.who].name}</b> in ${time(st.steer.left)}</p><p>${asks(R.needs(st, next))}</p></div></div>${maybe.length ? `<p class="line maybe"><small>Then</small>${maybe.map((x) => { const v = R.sketch(st, { who: x.who, lvl: 0 }); return `<span>${face(v, 24)}${marks(R.handles(st, v), 11)} ${pct(x.chance)}</span>`; }).join('')}</p>` : ''}`;
    const self = out?.n ? line(`<b>${out.n} more came while three waited.</b> Your cell did as you do: ${[['eat', 'ate'], ['store', 'saved'], ['copy', 'copied'], ['move', 'followed']].filter(([k]) => out[k]).map(([k, w]) => `${w} ${out[k]}`).join(', ')}.`) : line(`<b>${me.name}.</b> ${(GIVES[R.identity(st)] || me.gives).replace(/\.$/, '')}. ${me.cost ? `<span class="down" style="font-weight:400">${me.cost}.</span>` : ''}`);
    const world = st.body ? line(`<b>${R.SEASONS[st.body.season].name}</b>, ${time(st.body.left)} more. Asks for ${mark(R.SEASONS[st.body.season].trait)}. <small>${R.SEASONS[st.body.season].text}</small>`) : ob && next ? line(`In the way: ${low(ob.name)} ${mark(ob.trait, 12)} ${pct(ob.left)}`) : '';
    const last = st.log.at(-1), news = last && !out?.n && st.t - last.t < 90 ? line(`<i>${last.text}</i>`) : '';
    return `${coming}${news}${news && last.text.length > 60 ? world : self + (news ? '' : world)}<div style="flex:1"></div>${pot.length ? `<div class="do">${pot.map((o) => `<button class="main" data-c="${o.id}" ${o.ok ? '' : 'disabled'}><b>${o.id === 'open:creature' ? 'Feed it' : o.id === 'open:energy' ? `+${round(o.gives.energy)} energy` : `+${round(o.gives.growth)} growth`}</b><small>${o.id === 'open:creature' ? (st.body.fed ? 'it is full' : st.pot < 6 ? 'needs 6 min' : 'copes with all') : 'open the bag'}</small></button>`).join('')}</div>` : ''}`;
  }
  function top() {
    const st = s(), root = $('.v-meet'), r = game.rates(), P = R.place(st), next = R.nextStage(st), ob = R.obstacle(st); root.dataset.at = st.water; root.classList.toggle('in', !!st.body);
    const id = R.identity(st); put('.me', id === 'none' ? '' : R.IDENTITIES[id].name); $('.me').hidden = id === 'none';
    put('.top', `<div><span><b>${fmt(st.energy)}</b> energy <small>+${per(r.energy)}/s</small></span><span><b>${fmt(st.growth)}</b>${next ? `/${round(next)}` : ''} growth <small>+${per(r.growth)}/s</small></span></div>
      <div><span>${R.TRAIT_IDS.map((t) => `<span class="str ${t}">${mark(t, 13)}${R.strength(st, t)}</span>`).join('')}${st.stage > 0 ? `<small>bag ${st.pot.toFixed(0)}</small>` : ''}</span><span><small>${P.name} ${mark(P.trait, 12)}${st.body ? `, ${R.SEASONS[st.body.season].id} ${mark(R.SEASONS[st.body.season].trait, 12)} ${pct(R.coping(st))}` : ob && st.stage > 0 ? ` <span class="bar"><i style="width:${pct(st.block)}"></i></span>` : ''}</small></span></div>`);
  }
  function wall() {
    const st = s(), n = st.steer.next; let html = '';
    if (n) html = `<button class="who next" data-n="1" aria-label="On its way: ${CAST[n.who].name}">${face(R.sketch(st, n), 40, Math.round((1 - st.steer.left / R.EVERY) * 50) / 50)}<span class="clock"><span>${time(st.steer.left)}</span></span></button>`;
    for (const k in slot) if (!st.waiting.some((v) => v.id === +k)) delete slot[k];
    st.waiting.forEach((v) => { slot[v.id] ??= [0, 1, 2].find((i) => !Object.values(slot).includes(i)); html += `<button class="who p${slot[v.id]} ${seen.has(v.id) ? '' : 'new'}" data-v="${v.id}" aria-pressed="${open === v.id}" aria-label="${CAST[v.who].name}, waiting">${face(v, 48)}<span class="pips">${pips(R.lvlOf(v))}</span></button>`; });
    put('.guests', html);
  }
  function update() {
    const st = s(); if (open != null && at() < 0) close();
    if (st.t - was > 900) { away = true; close(); } was = st.t; if (!away && open == null && pic.selected == null) { const v = st.waiting.find((x) => !seen.has(x.id)); if (v) { open = v.id; hold = performance.now() + 350; } }
    if (open != null) seen.add(open); top(); wall();
    if (pic.selected != null) { if (!box.isConnected) { panel.replaceChildren(box); drawn['.panel'] = null; } parts.draw(pic.selected); }
    else { if (box.isConnected) { panel.replaceChildren(); drawn['.panel'] = null; } if (!asking) then = null; put('.panel', open != null ? visitor() : overview()); light(asking ? list().filter((o) => o.ok).map((o) => o.place) : help ? st.parts.flatMap((p, i) => (R.traitsOf(p).some((t) => help.includes(t)) ? [i] : [])) : []); }
    pic.draw(then);
  }
  /** The visitor goes where the answer sends it: into the cell, or away. */
  function act(id) {
    const o = game.choices().find((c) => c.id === id), b = open != null && $(`[data-v="${open}"]`), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (o?.kind === 'settle' && b && !calm) { const f = document.createElement('div'), w = $('.scene'); f.className = 'fly'; f.innerHTML = face(s().waiting[at()], 48); f.style.left = b.offsetLeft + 'px'; f.style.top = b.offsetTop + 'px'; w.append(f); const dx = w.clientWidth / 2 - b.offsetLeft - 24, dy = w.clientHeight / 2 - b.offsetTop - 24, off = o.what === 'leave';
      requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transform = off ? `translate(${-dx * 0.6}px,${-dy * 0.6}px)` : `translate(${dx}px,${dy}px) scale(.35)`; f.style.opacity = off ? 0 : 0.2; })); setTimeout(() => f.remove(), 750);
      if (o.water) { w.classList.add('away'); setTimeout(() => w.classList.remove('away'), 120); } }
    asking = chosen = then = null; light([]); game.choose(id);
  }
  stage.onclick = (e) => {
    const b = e.target.closest('button'); if (e.target.closest('.prt,.part')) return; if (!b) { if (!e.target.closest('.panel')) { close(); update(); } return; } if (b.disabled || performance.now() < hold && b.closest('.panel')) return; const d = b.dataset;
    if (d.v) away = false; if (d.v) { const id = +d.v, same = open === id; close(); if (!same) open = id; } else if (d.n) close(); else if (d.p) chosen = d.p === 'lend' ? d.p : +d.p; else if (d.c) return act(d.c); else if (d.l != null) help = help === d.l ? '' : d.l;
    else if (d.w === '') asking = chosen = then = null; else if (d.w) { const l = all().filter((o) => o.ok && (o.what === d.w || d.w === 'copy' && o.what === 'lend')); if (l.length === 1 && l[0].place == null && l[0].what !== 'lend') return act(l[0].id); asking = d.w; chosen = null; }
    update();
  };
  if (!s().parts.length) pic.pick(0);
  return { update, frame: (real, speed) => pic.frame(real, speed) };
}
