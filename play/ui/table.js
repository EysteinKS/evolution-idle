// The table: one run being played. Everything here shows the rules or asks them what would happen; it decides nothing itself.
import * as R from '../rules/run.js?v=1b0761d'; import * as Me from '../rules/meta.js?v=1b0761d'; import { habit, onward } from '../rules/habit.js?v=1b0761d';
import { WATERS, KINDS, LAYERS, SUITS, WORLD, DEEDS, PLAIN, WAYS, PATHS, pair } from '../rules/cards.js?v=1b0761d';
import { art, suit, glyph } from './art.js?v=1b0761d'; import { living } from './living.js?v=1b0761d';
import { $, el, clone, fmt, sign, low, cap, many, calm } from './util.js?v=1b0761d';

const nm = (k) => KINDS[k]?.n || 'an idea', bolt = () => `<i class="g">${glyph('energy')}</i>`;
export const nameOf = (c) => (c.g ? 'Great ' + low(nm(c.k)) : nm(c.k));
const CUR = ['gene', 'instinct', 'idea'], AHEAD = ['A creature', 'A society', 'The singularity'];

export function table(app, S, on) {
  // S: { M, G }, on: { keep, page(name), moment(m), toast(t), over() }
  const root = el(`<main class="play" hidden><header></header><div class="world"></div><nav class="layers"></nav><div class="board"><div class="heart"></div></div><div class="strip"></div><div class="bottom"></div></main>`);
  app.append(root); const at = (c) => $('.' + c, root), life = living($('.heart', root));
  let tab = 0, sel = null, sheet = null, said = '', quietUntil = 0, seen = new Set(), shown = '', saidTips = 0;
  const G = () => S.G, M = () => S.M, options = () => R.places(G(), sel), hasOpt = (to, x) => options().find((o) => o.to === to && (o.i ?? o.id) === x);

  let counted = null, counting = 0;                         // the energy number rolls to its new value
  function roll(to) { const n = $('.energy b span', root), from = counted ?? to; counted = to; cancelAnimationFrame(counting); if (!n || from === to || calm()) return; const t0 = performance.now(), step = (t) => { const q = Math.min(1, (t - t0) / 420), e = 1 - (1 - q) ** 3; n.textContent = fmt(from + (to - from) * e); if (q < 1 && n.isConnected) counting = requestAnimationFrame(step); }; n.textContent = fmt(from); counting = requestAnimationFrame(step); }
  const l0 = (g) => `Earns its number, and ${R.kinBonus(g)[g.hand?.l || 0]} per other part in its suit.`;

  // ── what would happen ──
  function look(i, o) { const H = clone(G()), N = clone(M()); H.still = true; const inc = R.earn(H).total, en = H.energy; H.log = []; R.play(H, N, i, o); return { H, inc: R.earn(H).total - inc, energy: H.energy - en }; }
  function deedText(c, pips, but, got) {
    const g = G(), l = g.hand.l, kind = R.deedOf(c), p = R.deedDots(g, l, pips), half = Math.floor(p / 2), best = R.strongest(g, l, but) || c, D = DEEDS[kind];
    const n = 1 + half + (['flagellum', 'cilia'].includes(c.k) ? 1 : 0) + (g.S.drift || 0) + (R.any(g, 'look') ? 2 : 0), copies = 1 + R.count(g, 'copy2');
    const weak = g.lay[l].board.filter((x) => x && x !== c && !R.isBurden(x)).sort((a, b) => a.v - b.v)[0], prey = R.visitors(g, l).filter((x) => x.v <= c.v + 2 + p && R.canMeet(g, l, c, x)).sort((a, b) => b.v - a.v)[0], top = R.strongest(g, 1);
    const t = { eat: `${fmt(got)} energy now`, burn: `${fmt(got)} energy now`, drift: n > 1 ? `the world looks at ${n} cards and draws the best` : 'the world draws a card',
      store: `your next draw shows one more card${g.paid > 0 ? `, and prices step back ${many(Math.min(g.paid, 1 + half), 'step')}` : ''}`,
      copy: `${copies > 1 ? `${copies} copies` : 'a copy'} of ${low(nameOf(best))}, number ${KINDS[best.k].v + half + (g.S.copy || 0) + R.welcome(g)}, ${copies > 1 ? 'join' : 'joins'} the deck`,
      engulf: prey ? `swallows ${low(WORLD[prey.k].n)}, and you get what it leaves` : `nobody small enough here, so ${fmt(got)} energy`, release: `every visitor here shrinks by ${c.v + p}`, spread: 'one more of it joins the deck',
      compost: weak ? `${low(nameOf(weak))} grows by ${3 + p}` : 'nothing here to feed', heal: `${many(1 + half, 'burden')} ${1 + half > 1 ? 'leave' : 'leaves'} the game`, cleanse: 'every burden leaves the game, and strays leave your decks',
      edit: top ? `${low(nameOf(top))} on the body grows by ${Math.floor(c.v / 4) + p}` : 'there is no body to edit' }[kind];
    return [D.n, t]; }
  const byItself = () => M().auto.on !== false;                // reflexes and habits are on until you switch them off
  const known = (b, c) => (b.x || c.x ? undefined : M().known[pair(b.k, c.k)]);

  // ── pieces ──
  const cls = (c) => `card k${R.suits(c)[0]}${R.isBurden(c) ? ' burden' : ''}${c.g ? ' great' : ''}${seen.has(c.id + c.k) ? '' : ' pop'}`;
  const soft = (n) => n.replace(/(mito|chloro|super)(?=chondrion|plast|stition)/i, '$1\u00ad');      // long names may break here in a narrow hand
  const pics = (c) => (c.x ? `<span class="duo">${art(c.k)}${art(c.x)}</span>` : art(c.k));
  const dots = (c, l) => `<span class="pips" aria-label="${many(c.p, 'dot')}">${Array.from({ length: R.maxDots(G(), l) }, (_, i) => `<i class="${i < c.p ? 'on' : ''}"></i>`).join('')}</span>`;
  function slot(l, c, i, e) {
    const g = G(), mine = g.hand?.l === l && sel !== null, here = mine ? options().filter((o) => o.i === i && 'slot push merge rise'.includes(o.to)) : [], where = `style="grid-column:${i % 2 ? 3 : 1};grid-row:${(i >> 1) + 1}"`; let tag = '';
    if (here.length) { const h = g.hand.cards[sel], mix = c && here.some((o) => o.to === 'merge'), k = mix && known(c, h), o = here.find((x) => x.to === 'push') || here.find((x) => x.to === 'slot') || here[0], d = look(sel, o).inc, dark = o.to === 'merge' && k === undefined && !c.x && !h.x; const up = here.some((x) => x.to === 'rise'); tag = `<span class="tags">${k ? `<span class="tag star">${nm(k)}</span>` : dark ? '<span class="tag soft">?</span>' : `<span class="tag${d > 0 ? '' : ' soft'}">${sign(d)}</span>`}${up ? `<span class="tag up${R.ups(g, l) ? '' : ' paid'}"><i class="g">${glyph('up')}</i>${R.weight(g, l, c)}</span>` : ''}</span>`; }
    if (!c) return `<button class="slot empty${here.length ? ' lit' : ''}" ${where} data-slot="${i}" aria-label="Empty place">${tag || '<span></span>'}</button>`;
    const none = !e && R.fxs(c).includes('none'), chip = none ? '' : l === 0 ? `+${fmt(e)}` : e >= 10 ? `+${fmt(e)}×` : `+${Math.round(e * 100)}%`;
    return `<button class="slot ${cls(c)}${mine ? (here.length ? ' lit' : ' dim') : ''}" ${where} data-slot="${i}" aria-label="${nameOf(c)} ${c.v}"><span class="v">${c.v}${suit(R.suits(c))}</span><span class="chip">${chip}</span>${pics(c)}<span class="nm">${nameOf(c)}</span>${dots(c, l)}${R.canRise(g, l, c) ? `<i class="ready${R.ups(g, l) ? '' : ' paid'}">${glyph('up')}</i>` : ''}${tag}</button>`; }
  const suitsOf = (w) => (WORLD[w.k].type === 'Ground' ? '' : suit(w.help));
  function worldCard(w, l) {
    const g = G(), W = WORLD[w.k], mine = g.hand?.l === l && sel !== null, o = mine && options().filter((x) => x.id === w.id), hit = o && o.find((x) => x.to !== 'feed'); let tag = '';
    if (hit) { const tight = g.row.length > 5, f = hit.to === 'meet' && R.force(g, l, g.hand.cards[sel], w) - w.v; tag = hit.to === 'lay' ? '<span class="tag soft">Lay</span>' : `<span class="tag ${f >= 0 ? (R.isClose(g, f, w) ? 'close' : 'win') : 'soft'}">${f < 0 ? (tight ? `−${-f}` : `${-f} short`) : R.isClose(g, f, w) ? (tight ? 'Close' : 'Close win') : R.isEasy(f, w) ? 'Easy' : 'Wins'}</span>`; }
    return `<button class="card ${W.type === 'Ground' || W.kind ? 'good' : 'bad'} ${W.type}${seen.has('w' + w.id) ? '' : ' pop'}${mine ? (o.length ? ' lit' : ' dim') : ''}" data-world="${w.id}" aria-label="${W.n}${w.stuck ? '' : ' ' + w.v}"><span class="v">${w.stuck ? '∞' : w.v}${suitsOf(w)}</span>${art(w.k)}<span class="nm">${W.short}</span>${w.fed.length ? `<span class="fed">${`<i>${glyph('star')}</i>`.repeat(w.fed.length)}</span>` : ''}${tag}</button>`; }

  // ── the screen ──
  const TIPS = ['Draw from the cell deck. The first draw of every turn is free.', 'Choose a card. Every place it can go lights up.', 'Tap a lit place to see what would happen there.', 'Draw as long as you can pay. Then end the turn.'];
  function render() {
    const g = G(); if (!g) return; document.documentElement.dataset.water = g.water || 'sea'; if (g.hand) tab = g.hand.l; if (!g.lay[tab].open) tab = 0;
    const e = R.earn(g), L = g.lay[tab], row = R.here(g, tab), open = [0, 1, 2].filter((l) => g.lay[l].open), c = g.hand && sel !== null ? g.hand.cards[sel] : null, pay = Me.payout(g, M()), left = R.ageLeft(g);
    root.className = `play l${tab} rows${Math.ceil(L.board.length / 2)}`; root.style.setProperty('--rows', Math.ceil(L.board.length / 2));
    $('header', root).innerHTML = `<button class="clock" data-do="age" aria-label="Turn ${g.turn}, age ${R.age(g)}, ${many(left, 'turn')} left"><svg viewBox="0 0 40 40">${Array.from({ length: g.len }, (_, i) => { const a = (i / g.len) * 360, on = i >= left; return `<path class="${on ? 'gone' : ''}" pathLength="360" d="M20 3a17 17 0 1 1-.01 0" stroke-dasharray="${360 / g.len - 9} 360" stroke-dashoffset="${-a - 4}"/>`; }).join('')}<text x="20" y="26">${R.age(g)}</text></svg><span><b>Turn ${g.turn}</b><small${g.chal === 'comet' ? ' class="soon"' : ''}>${g.chal === 'comet' ? (g.turn < 20 ? `comet in ${20 - g.turn}` : 'the last one') : `age ${R.age(g)}`}</small></span></button>
      <div class="energy"><b>${bolt()}<span>${fmt(g.energy)}</span></b><small>+${fmt(e.total)} a turn${e.lost ? `, <em>${fmt(e.lost)} lost</em>` : ''}</small></div>
      <button class="purse" data-do="run" aria-label="This run"><b class="n${open.length}">${CUR.map((k, l) => (l === 0 || g.lay[l].open ? `<span><i class="g">${glyph(k)}</i>${fmt(pay[Me.CURS[l]])}</span>` : '')).join('')}</b></button>`;
    roll(g.energy);
    at('world').innerHTML = row.map((w) => worldCard(w, tab)).join('') || `<p class="none">Nothing out there${open.length > 1 ? ` for the ${low(LAYERS[tab].name)}` : ''}. For now.</p>`; at('world').dataset.n = row.length;
    const next = R.nextWorld(g);
    at('layers').innerHTML = open.map((l) => { const D = g.lay[l], n = R.need(g, l), done = l < 2 && g.lay[l + 1].open, f = done ? 100 : Math.min(100, (100 * D.sent) / n), there = l === tab ? [] : g.row.filter((w) => WORLD[w.k].type === 'Visitor' && w.z === l), foe = there.length > 0, kind = foe && there.every((w) => WORLD[w.k].kind);
      return `<button data-tab="${l}" aria-pressed="${l === tab}" ${g.hand && l !== g.hand.l ? 'disabled' : ''} style="--f:${f}%">${R.ups(g, l) && D.board.some((c) => c && R.ready(g, l, c)) ? `<i class="rise g">${glyph('up')}</i>` : ''}<b>${LAYERS[l].name}</b> <small>${open.length === 1 ? `${D.sent} of ${n} sent up. ${AHEAD[l]} is next` : done ? (l ? `×${e.body < 100 ? e.body.toFixed(1) : fmt(e.body)}` : fmt(e.cell)) : open.length > 2 ? `${Math.floor(f)}%` : `${D.sent} of ${n}`}</small>${foe ? `<i class="dot${kind ? ' kind' : ''}" aria-label="${kind ? 'Somebody friendly is there' : 'Something is there'}"></i>` : ''}</button>`; }).join('');
    const B = at('board'); B.className = `board l${tab}`; for (const n of [...B.querySelectorAll('.slot')]) n.remove(); B.insertAdjacentHTML('beforeend', L.board.map((x, i) => slot(tab, x, i, tab ? R.adds(e, tab, i) : e.slots[0][i])).join(''));
    life.show({ layer: tab, way: g.way || 'hunter', form: g.path || 'muddlers', parts: L.board.map((x) => x && { k: x.k, s: R.suits(x), v: x.v, p: x.p }), weather: ['cold', 'dry', 'storm', 'dark', 'flood'].filter((k) => R.weather(g, k)), calm: calm() });
    const first = M().runs === 0 && g.turn < 4 && saidTips < 4 ? TIPS[g.hand ? (sel === null ? 1 : 2) : g.drawn ? 3 : 0] : '';
    const K = c && KINDS[c.k]; let strip;
    if (c) { const hold = options().some((o) => o.to === 'hold'), extra = options().some((o) => ['quit', 'down'].includes(o.to)); strip = `<p><b>${nameOf(c)}.</b> ${first || [K.here, c.x && KINDS[c.x].here].filter(Boolean).map((x, i) => (i ? low(x) : x)).join(', and ').replace(/$/, '.').replace(/^\.$/, l0(g))}</p>${hold ? `<button data-do="hold"><i class="g">${glyph('hold')}</i>Hold</button>` : ''}<button data-do="act" class="alt">${DEEDS[R.deedOf(c)].n}${extra ? ' …' : ''}<small>instead</small></button>`; }
    else if (g.hand) strip = `<p aria-live="polite">${[...new Set([said, first || `Choose one of ${g.hand.cards.length}.`])].filter(Boolean).join(' ')}</p>${R.canAgain(g) ? '<button data-do="again">Again</button>' : ''}<button data-do="skip">None</button>`;
    else strip = `<p aria-live="polite">${[said, first].filter(Boolean).join(' ') || idle(g, next)}</p>${g.S.reflex || g.S.habit ? `<button data-do="auto" aria-pressed="${byItself()}" aria-label="${byItself() ? 'By itself' : 'By hand'}"><i class="g">${glyph('auto')}</i>${g.S.routine ? '' : `<span>By itself<small>${byItself() ? 'on' : 'off'}</small></span>`}</button>` : ''}${g.S.routine && open.some((l) => R.canDraw(g, l)) ? '<button data-do="routine" class="alt">Play on<small>by habit</small></button>' : ''}`;
    at('strip').innerHTML = strip;
    const cards = g.hand?.cards; at('bottom').className = `bottom ${g.hand ? 'hand' : 'decks'}${cards?.length > 6 ? ' rows2 low' : cards?.length > 5 ? ' rows2' : cards?.length === 5 ? ' n5' : ''}`; at('bottom').style.setProperty('--n', Math.max(3, Math.ceil((cards?.length || 1) / 2)));
    at('bottom').innerHTML = g.hand ? cards.map((x, i) => `<button class="${cls(x)}" data-hand="${i}" aria-pressed="${sel === i}" aria-label="${nameOf(x)} ${x.v}"><span class="v">${x.v}${suit(R.suits(x))}</span>${pics(x)}<span class="nm">${soft(nameOf(x))}</span></button>`).join('')
      : open.map((l) => { const D = g.lay[l], p = R.price(g, l), n = R.waiting(g, l), can = R.canDraw(g, l), free = p === 0; return `<button class="deck l${l}" data-draw="${l}" ${can ? '' : 'disabled'}><b>${LAYERS[l].name}</b><small>${D.held.length ? `${D.held.length} held, ` : ''}${D.deck.length && D.deck.length < n ? `${D.deck.length} of ` : ''}${many(n, 'card')}</small><span class="price${p && g.energy < p ? ' far' : ''}">${!n ? 'Empty' : g.drawn >= R.MOST ? 'Enough' : free ? (l === 0 && g.free > 1 ? `${g.free} free` : 'Free') : `${fmt(p)}${bolt()}`}</span></button>`; }).join('') + `<button class="end${open.some((l) => R.canDraw(g, l)) ? '' : ' go'}" data-do="end">End turn<small>${((n) => `${n < 0 ? '−' : '+'}${fmt(Math.abs(n))}`)(e.total + R.interest(g) - (g.water === 'vents' ? Math.floor((g.energy + R.interest(g)) / 2) : 0))}${bolt()}${g.water === 'vents' && g.energy > 1 ? ' in all' : ''}</small>${g.chal === 'poor' && g.energy ? `<small class="gone">${fmt(g.energy)} is lost</small>` : ''}</button>`;
    for (const D of g.lay) for (const x of [...D.board, ...(cards || [])]) if (x) seen.add(x.id + x.k); for (const w of g.row) seen.add('w' + w.id);
    $('.sheet', root)?.remove(); $('.shade', root)?.remove(); if (sheet) { const h = sheet(); if (h) root.append(el('<div class="shade" data-do="close"></div>'), el(h)); else sheet = null; }
    if (!root.hidden) on.depth(sheet ? 1 : 0);
  }
  function idle(g, next) { const q = Me.aim(M(), g), t = []; if (g.turn === 1 && !g.drawn && g.water && g.water !== 'sea') return `<b>${WATERS[g.water].n}.</b> ${WATERS[g.water].t}`; if (R.tide(g)) t.push(R.tide(g) > 0 ? 'The tide is in: more to choose from.' : 'The tide is out until next turn.'); if (next) t.push(`Next out there: ${low(WORLD[next.k].n)}.`); if (tab === 2 && R.nextEra(g) && t.length < 2) t.push(`Next discovery at ${Math.round(R.nextEra(g).at * 100)}%: ${low(R.nextEra(g).n)}.`); if (R.blocked(g, tab)) t.push('Something is in the way. Nothing here can go up.'); if (q && t.length < 2) t.push(`<i class="g">${glyph('goal')}</i> ${q.t}`); return t.join(' '); }

  // ── one confirmation, always the same shape ──
  const out = (d, x) => x || [d?.inc ? `${sign(d.inc)}<small>a turn</small>` : '', d?.energy ? `${sign(d.energy)}${bolt()}` : ''].filter(Boolean).join(' ') || '';
  const opt = (o, icon, title, text, d, x) => `<button class="opt" data-go='${JSON.stringify(o)}'><i class="g">${glyph(icon)}</i><span><b>${title}</b><span>${text}</span></span><span class="out">${out(d, x)}</span></button>`;
  const cant = (icon, title, text) => `<div class="opt cant"><i class="g">${glyph(icon)}</i><span><b>${title}</b><span>${text}</span></span></div>`;
  const frame = (title, text, body) => `<section class="sheet" role="dialog" aria-label="${title.replace(/<[^>]+>/g, '')}"><header><div><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}</div><button class="x" data-do="close" aria-label="Back">${glyph('close')}</button></header>${body}</section>`;
  const head = (c) => `${nameOf(c)} ${c.v}${suit(R.suits(c))}`;
  const newness = (g, l, b) => ({ 2: `The ${g.sent[l][R.kindOf(b)] ? 'second' : 'first'} ${low(nameOf(b))} to go up, so it counts double.`, 1: `The second ${low(nameOf(b))} to go up.`, 0.5: `Not the first ${low(nameOf(b))}, so it counts half.` })[R.novelty(g, l, b)];
  function slotSheet(i) {
    const g = G(); if (!g.hand || sel === null) return ''; const l = g.hand.l, c = g.hand.cards[sel], b = g.lay[l].board[i], o = (t) => hasOpt(t, i); let h = '';
    if (o('slot')) return frame(head(c), KINDS[c.k].line, opt(o('slot'), 'place', 'Place it here', `${KINDS[c.k].here || 'It earns every turn from now on'}.`, look(sel, o('slot'))));
    if (!b) return '';
    if (o('rise')) { const d = look(sel, o('rise')), w = R.weight(g, l, b), D = g.lay[l], u = KINDS[b.k].up, done = l < 2 && g.lay[l + 1].open; h += opt(o('rise'), 'up', 'Swap, and send it up', `${l < 2 ? `It becomes ${low(nm(u))} ${R.upValue(g, l, b) + R.welcome(g)}` : 'It becomes an idea'}. ${newness(g, l, b)} ${R.ups(g, l) ? '' : `<b>The first one was free. This costs ${fmt(R.riseCost(g, l))}.</b>`} ${done ? '' : `${Math.min(D.sent + w, 99999)} of ${R.need(g, l)}.`}`, d, `+${w}<small>sent up</small>`); }
    if (o('push')) { const d = look(sel, o('push')), H = clone(g), en = H.energy; H.still = true; R.deed(H, l, H.lay[l].board[i], b.p, H.lay[l].board[i]); const [n, t] = deedText(b, b.p, b, H.energy - en); h += opt(o('push'), R.deedOf(b) in { eat: 1, drift: 1, copy: 1, store: 1 } ? R.deedOf(b) : 'clash', `Swap, and ${low(n)}`, `On its way back to the deck: ${t}.`, d); }
    if (o('merge')) { const x = R.mix(g, b, c), r = known(b, c), d = look(sel, o('merge')), unknown = r === undefined && !b.x && !c.x && !x.x;
      h += unknown ? opt(o('merge'), 'combine', 'Combine', `You have never tried ${low(nm(b.k))} with ${low(nm(c.k))}. One of them is used up.`, null, '?') : opt(o('merge'), 'combine', x.x ? 'Join them' : 'Combine', x.r ? `Both become ${low(nm(x.r))} ${x.v}. ${KINDS[x.r].here ? KINDS[x.r].here + '.' : ''}` : x.x ? `One part, number ${x.v}, that does both things.` : `${nameOf(b)} grows to ${x.v}. ${nm(c.k)} is used up.`, d); }
    if (!o('rise') && KINDS[b.k].up) h += cant('up', 'Send it up', R.blocked(g, l) ? 'Something is in the way.' : KINDS[c.k].type === 'Deed' ? `${nm(c.k)} can’t take its place.` : R.ready(g, l, b) ? `Something has gone up already. One more this turn costs ${fmt(R.riseCost(g, l))} energy.` : b.now ? 'It has only just arrived. Next turn, perhaps.' : `It has to live here first, until it has ${R.SETTLED} dots.`);
    if (!o('push') && KINDS[c.k].type !== 'Deed') h += cant('lock', 'Swap', 'Rooted. It needs three dots before it lets go.');
    if (!o('merge')) h += cant('combine', 'Combine', g.chal === 'pure' ? 'Not in this challenge.' : `The deck is at its smallest, ${R.FLOOR[l]} cards.`);
    return frame(`${head(c)} <span>and</span> ${head(b)}`, '', h); }
  function worldSheet(id) {
    const g = G(), w = g.row.find((x) => x.id === id); if (!w) return ''; const W = WORLD[w.k], l = tab, c = g.hand && sel !== null ? g.hand.cards[sel] : null, o = (t) => c && hasOpt(t, id), title = `${W.n}${w.stuck ? '' : ' ' + w.v}${suitsOf(w)}`, gift = w.gift && `${W.kind && w.k !== 'amber' && w.k !== 'bones' && (R.any(g, 'song') || R.isWay(g, 'herd')) ? 'two cards, one of them ' : ''}${low(nm(w.gift))}`;
    if (!c || !(o('meet') || o('lay') || o('feed'))) { const p = [`${w.k === 'old' && w.woke ? 'It is awake, and takes a fifth of what you earn' : W.t}.`]; if (w.stuck) p.push('Nothing helps in this challenge.'); else if (W.type === 'Ground') p.push(`Lay a ${SUITS[W.s]} card here to add its number.`); else { p.push(w.k === 'plague' ? 'Play a cell card of its number or more.' : w.k === 'bill' ? `Only ${SUITS[w.help]} can hurt it. A card of its number or more settles it.` : `Play a card of ${w.v} or more. ${suit(w.help)}&#8239;${SUITS[w.help]} counts ${R.HELP + (g.S.help || 0)} more. A weaker card wears it down.`); if (gift) p.push(`It leaves <b>${gift}</b>.`); if (!W.stays) p.push(W.kind ? (g.S.strangers ? 'It stays until you win it over.' : 'It leaves when the age ends.') : W.type === 'Visitor' && ['hungry', 'toxic'].includes(w.k) ? 'It grows when the age ends, and leaves you a burden.' : 'It grows when the age ends.'); }
      return frame(title, W.as[Math.min(w.z, W.as.length - 1)], `<div class="facts">${p.map((x) => `<p>${x}</p>`).join('')}</div>`); }
    let h = ''; if (o('lay')) { const d = look(sel, o('lay')), t = R.melts(c, w); h += opt(o('lay'), 'place', t ? 'Forge it' : 'Lay it here', t ? 'Fire and iron. Iron tools join your society deck.' : `${W.n} grows to ${w.v + c.v + (g.S.lay || 0)} ${W.brief ? 'until the age ends' : 'for the rest of the run'}. ${nameOf(c)} is used up.`, d); }
    if (o('meet')) { const f = R.force(g, l, c, w), m = f - w.v, d = look(sel, o('meet')), a = R.after(g, c, w, m), help = R.helped(c, w) ? R.HELP + (g.S.help || 0) : 0, rest = f - c.v - help, sum = `${c.v}${help ? ` + ${help}${suit(w.help)}` : ''}${rest ? ` ${rest > 0 ? '+' : '−'} ${Math.abs(rest)}` : ''}`;
      h += opt(o('meet'), m >= 0 && W.kind ? 'gift' : 'clash', m < 0 ? 'Wear it down' : W.kind ? 'Win it over' : 'Take it on', `${sum} against ${w.v}. ${m < 0 ? `It shrinks to ${Math.max(1, w.v - R.wearing(g, c))}.${a < c.v ? ` ${nm(c.k)} comes back as ${a}.` : ''}` : `${a > c.v ? `${R.isClose(g, m, w) ? 'A close win' : 'Won'}: ${low(nm(c.k))} grows to ${a}${w.fed.length >= 3 ? ', and is great from now on' : ''}.` : a < c.v ? `Too easy: ${low(nm(c.k))} gets lazy and falls to ${a}.` : 'A clear win.'}${gift ? ` You get ${gift}.` : ''}`}`, d, m < 0 ? null : `${out(d)}<em>+${R.winWorth(g, w)}<small>sent up</small></em>`); }
    if (o('feed')) h += c.k === 'parasite' ? opt(o('feed'), 'feed', 'Give it the parasite', `It shrinks to ${Math.max(1, Math.floor(w.v / 2))}, and the parasite is gone.`, null) : opt(o('feed'), 'feed', 'Feed it', `It grows to ${w.v + c.v} and keeps your card. Whoever beats it grows by ${R.PACE.fed + (g.S.fed || 0)} more, and ${low(nm(c.k))} comes back ${R.PACE.back} stronger.${w.fed.length === 2 ? ' The third star makes the winner <b>great</b>.' : ''}`, null, `<i class="g star">${glyph('star')}</i>`);
    return frame(title, `${W.t}.`, h); }
  function cardSheet(l, i) { const g = G(), c = g.lay[l].board[i]; if (!c) return ''; const K = KINDS[c.k], e = R.earn(g).slots[l][i], D = DEEDS[R.deedOf(c)], facts = [];
    if (e) facts.push(l ? `Adds <b>${Math.round(R.adds(R.earn(g), l, i) * 100)}%</b> to everything the cell earns.` : `Earns <b>${fmt(e)}</b> a turn, before what the body and the society add.`); if (K.here) facts.push(`${K.here}.`); if (c.x) facts.push(`Joined with ${low(nm(c.x))}${KINDS[c.x].here ? `: ${low(KINDS[c.x].here)}` : ''}.`); if (c.g) facts.push('Great: it earns double.');
    facts.push(`<b>${D.n}</b> when it is swapped out: ${D.t}. Stronger for each dot.`); if (K.up) facts.push(`${R.blocked(g, l) ? 'It can’t go up while something is in the way.' : c.now ? 'It has only just arrived, and can’t go up yet.' : c.p < R.SETTLED ? `It can go up once it has ${R.SETTLED} dots.` : `It is ready to go up. Draw a card and put it here${R.ups(g, l) ? '' : `, for ${fmt(R.riseCost(g, l))} energy`}.`}`); if (K.up) facts.push(`<b>Going up</b>, it ${l < 2 ? `becomes ${low(nm(K.up))} in the ${LAYERS[l + 1].id} deck` : 'becomes an idea'}, for ${R.weight(g, l, c)}. ${newness(g, l, c)}`);
    return frame(head(c), c.x ? 'Two things at once, and proud of both.' : K.line, `<div class="facts">${facts.map((x) => `<p>${x}</p>`).join('')}</div>`); }
  function actSheet() { const g = G(); if (sel === null || !g.hand) return ''; const c = g.hand.cards[sel], d = look(sel, { to: 'act' }), H = clone(g), en = H.energy; H.still = true; R.deed(H, g.hand.l, clone(c), 0); const [n, t] = deedText(c, 0, null, H.energy - en), k = R.deedOf(c); let h = opt({ to: 'act' }, k in { eat: 1, drift: 1, copy: 1, store: 1 } ? k : 'clash', n, `${cap(t)}. The card goes back in the deck.`, d);
    if (options().some((o) => o.to === 'down')) { const b = R.strongest(g, 1) || R.strongest(g, 0); h += opt({ to: 'down' }, 'place', 'Send it down', `${nameOf(b)} grows from ${b.v} to ${b.v + Math.ceil(c.v / 2)}. The card is used up.`, look(sel, { to: 'down' })); }
    if (options().some((o) => o.to === 'quit')) h += opt({ to: 'quit' }, 'price', 'Give it up for good', `Five turns of energy now. The world will send a bill that only ${suit(R.suits(c)[0])}&#8239;${SUITS[R.suits(c)[0]]} can settle.`, look(sel, { to: 'quit' }));
    return frame(head(c), KINDS[c.k].line, h); }

  // ── doing it ──
  const busy = (ms) => { quietUntil = performance.now() + ms; };
  function fly(from, to, html) { if (calm() || !from || !to) return; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), n = el(`<div class="ghost">${html}</div>`); Object.assign(n.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); document.body.append(n);
    n.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${Math.max(0.35, Math.min(1, b.width / a.width))})`, opacity: 0.85 }], { duration: 230, easing: 'cubic-bezier(.3,.1,.2,1)' }).onfinish = () => n.remove(); }
  function rising(text, where, kind = '') { if (calm() || !where) return; const r = where.getBoundingClientRect(), n = el(`<div class="plus ${kind}">${text}</div>`); n.style.left = r.left + r.width / 2 + 'px'; n.style.top = r.top + r.height / 2 + 'px'; document.body.append(n); n.animate([{ transform: 'translate(-50%,-30%) scale(.8)', opacity: 0 }, { transform: 'translate(-50%,-90%) scale(1.1)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-190%)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }).onfinish = () => n.remove(); }
  const target = (o) => (o.i !== undefined ? root.querySelector(`[data-slot="${o.i}"]`) : o.id ? root.querySelector(`[data-world="${o.id}"]`) : o.to === 'hold' ? at('strip') : $('.energy', root));
  function commit(o) {
    const g = G(), l = g.hand.l, c = g.hand.cards[sel], from = root.querySelector(`[data-hand="${sel}"]`), to = target(o), en = g.energy, sent = g.lay[l].sent, b = o.i !== undefined && g.lay[l].board[o.i], row = g.row.length; if (!c) return;
    g.st.found = null; g.log = []; g.opened = 0; const isNew = new Set(Object.keys(M().met)); fly(from, to, from ? `<div class="${cls(c).replace(' pop', '')}">${from.innerHTML}</div>` : '');
    R.play(g, M(), sel, o); sel = null; sheet = null; busy(calm() ? 200 : 380); saidTips = Math.max(saidTips, g.turn > 2 ? 4 : saidTips);
    const gained = g.energy - en; said = brief(g.log) || { slot: `${nm(c.k)} settles in.`, merge: b ? `${nameOf(g.lay[l].board[o.i])} grows to ${g.lay[l].board[o.i].v}.` : '', hold: `${nm(c.k)} waits for the next hand.`, rise: `${nm(b?.k)} goes up.`, lay: 'The ground takes it.', push: '', act: '' }[o.to] || '';
    if (o.to === 'rise') said = `${nm(b.k)} goes up, for ${g.lay[l].sent - sent}. ${g.log.join(' ')}`;
    setTimeout(() => { const s = o.i !== undefined && root.querySelector(`[data-slot="${o.i}"]`); if (o.to === 'rise') { rising(`+${fmt(g.lay[l].sent - sent)}`, at('layers').querySelector(`[data-tab="${l}"]`), 'up'); life.pulse(o.i, 'up'); } else if (o.to === 'meet') life.pulse(0, g.row.length < row || g.log.some((x) => /dealt|over|stays|cracks|remember/.test(x)) ? 'win' : 'hurt'); else if (s) life.pulse(o.i, 'new'); if (gained > 0) rising(`+${fmt(gained)}`, $('.energy', root)); }, calm() ? 0 : 200);
    if (g.st.found) { const k = g.st.found; if (!isNew.has(k)) on.moment({ art: k, h: nm(k), t: `${KINDS[k].line} <b>${KINDS[k].here || 'It earns its number'}.</b>`, small: 'Written down in your collection.' }); else on.toast({ icon: 'combine', h: nm(k), t: 'Another way to make it.' }); }
    after(); }
  function after() {
    const g = G(); for (const q of Me.checkGoals(g, M())) on.toast({ icon: 'goal', h: q.n, t: `${q.pay} ${Me.CURS[q.l]} for the trees`, glow: 1 });
    if (g.loot) on.loot(g.loot); if (g.find) on.find(g.find); if (g.opened) { tab = g.opened; g.opened = 0; } if (g.ask) { on.keep(); on.wake(); render(); return; }
    if (g.won && !g.told) { g.told = 1; on.moment({ art: 'geneedit', h: M().sing ? 'Again, and deeper' : 'The singularity', t: `Life understands itself, on turn ${g.turn}. It has notes.`, small: `From now on you keep ${Me.SING_PAY}% more of everything. The next one takes ${R.PACE.again} times as much. You can play on, or start over.` }); }
    if (g.over) on.moment({ icon: 'comet', h: 'The comet lands', t: 'It was on time. You keep everything this run has earned.', b: 'Start over', then: () => on.over() });
    on.keep(); render(); }
  // one card after another, so that you see what habit does
  async function playOn() { const g = G(), n = {}; g.log = []; sel = sheet = null;
    for (let i = 0; i < R.MOST; i++) { const b = onward(g, M()); if (!b) break; if (b.o) n[b.o.to] = (n[b.o.to] || 0) + 1; tab = b.l; const t = Object.entries(n).map(([k, c]) => `${c} ${WENT[k]}`); said = t.length ? `By habit: ${t.join(', ')}.` : 'Nothing out of habit this turn.';
      busy(600); render(); if (b.o?.i !== undefined) life.pulse(b.o.i, 'earn'); await new Promise((ok) => setTimeout(ok, calm() ? 30 : 170)); if (G() !== g) return; }
    busy(120); after(); }
  // the latest news first in line, and only as much as there is room for
  const brief = (list) => { const S = G().S, room = S.routine ? 80 : S.reflex || S.habit ? 100 : 140, out = []; for (let t of list.slice().reverse()) { while (t.length > room && /[.!?] .*[.!?]$/.test(t)) t = t.replace(/(.*[.!?]) .*$/, '$1'); if (out.length && out.join(' ').length + t.length > room) break; out.unshift(t); } return out.join(' '); };
  const WENT = { rise: 'sent up', merge: 'mixed in', act: 'put to use', meet: 'won', slot: 'moved in', push: 'swapped' };
  const acted = (b) => ({ rise: `${low(nm(b.b))} went up`, merge: `${low(nm(b.k))} was mixed in`, act: `${low(nm(b.k))} was put to use`, meet: `${low(nm(b.k))} won` })[b.o.to] || `${low(nm(b.k))} moved in`;
  // What the trees play by themselves, once a turn. A choice that is waiting comes first, and then it is done afterwards.
  function byHabit() { const g = G(); if (!byItself() || !(g.S.reflex || g.S.habit) || g.over || g.ask || g.loot || g.find || g.auto === g.turn) return ''; g.auto = g.turn;
    const did = []; g.log = []; while (g.S.reflex && g.free > 0 && R.canDraw(g, 0) && !g.ask && !g.loot) { const b = habit(g, M(), 0); if (b) did.push(acted(b)); else break; } if (g.S.habit && !g.ask && !g.loot && g.lay[1].open && R.canDraw(g, 1) && R.price(g, 1) < g.energy * 0.4) { const b = habit(g, M(), 1); if (b) did.push(acted(b)); } return did.length ? `By habit, ${low(did.join(', '))}.` : ''; }
  function endTurn() {
    const g = G(), age = R.age(g), en = g.energy, burden = g.lay.map((L) => L.disc.length); Me.clock(g, M()); if (!R.endTurn(g)) return; sel = sheet = null; busy(420); const news = g.log.slice(), won = g.energy - en;
    const auto = byHabit(); if (auto) news.push(auto);
    said = brief(news.filter((x) => !/^A new age/.test(x))); if (R.age(g) > age) { const a = R.age(g); on.age(a, news.filter((x) => !/^A new age/.test(x))); }
    if (won > 0) setTimeout(() => { rising(`+${fmt(won)}`, $('.energy', root)); g.lay[tab].board.forEach((c, i) => c && life.pulse(i, 'earn')); }, 60);
    after(); }

  // ── touch ──
  let press = null, ghost = null;
  root.addEventListener('pointerdown', (e) => { const h = e.target.closest('[data-hand]'); if (h && !sheet) press = { i: +h.dataset.hand, x: e.clientX, y: e.clientY, html: `<div class="${h.className}">${h.innerHTML}</div>`, w: h.offsetWidth, h: h.offsetHeight }; });
  const move = (e) => { if (!press) return; const dx = e.clientX - press.x, dy = e.clientY - press.y; if (!ghost) { if (Math.hypot(dx, dy) < 14) return; sel = press.i; busy(0); render(); ghost = el(`<div class="ghost drag">${press.html}</div>`); Object.assign(ghost.style, { width: press.w + 'px', height: press.h + 'px' }); document.body.append(ghost); root.querySelector(`[data-hand="${sel}"]`)?.classList.add('gone'); }
    ghost.style.left = e.clientX - press.w / 2 + 'px'; ghost.style.top = e.clientY - press.h * 0.8 + 'px'; const t = over(e); root.querySelectorAll('.aim').forEach((n) => n !== t && n.classList.remove('aim')); t?.classList.add('aim'); };
  const over = (e) => document.elementsFromPoint(e.clientX, e.clientY - 24).concat(document.elementsFromPoint(e.clientX, e.clientY)).map((n) => n.closest?.('.lit,[data-do="act"],[data-do="hold"]')).find(Boolean);
  const drop = (e) => { if (ghost) { const t = e.type === 'pointerup' && over(e); ghost.remove(); ghost = null; press = null; swallow = performance.now() + 60; if (t) { root.querySelectorAll('.aim').forEach((n) => n.classList.remove('aim')); tap(t); } else render(); } press = null; };
  let swallow = 0; addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  root.addEventListener('click', (e) => { if (performance.now() < swallow) return; const b = e.target.closest('button,.shade'); if (b && !b.disabled) tap(b); });
  function tap(b) {
    const d = b.dataset, g = G(); if (!g || performance.now() < quietUntil) return;          // a double tap must never hit what appears underneath
    if (d.go) return commit(JSON.parse(d.go));
    if (d.draw) { g.log = []; const t = b.getBoundingClientRect(); if (!R.draw(g, +d.draw)) return render(); said = brief(g.log); sel = sheet = null; busy(180); on.keep(); render(); deal(t); return; }
    if (d.tab) { tab = +d.tab; sheet = null; said = ''; return render(); }
    if (d.hand) { sheet = null; sel = sel === +d.hand ? null : +d.hand; return render(); }
    if (d.slot !== undefined) { const i = +d.slot, c = g.lay[tab].board[i]; if (sel !== null && options().some((o) => o.i === i)) sheet = () => slotSheet(i); else if (c) sheet = () => cardSheet(tab, i); else return; busy(120); return render(); }
    if (d.world) { sheet = () => worldSheet(+d.world); busy(120); return render(); }
    if (d.do === 'close') { sheet = null; busy(120); return render(); } if (d.do === 'act') { sheet = actSheet; busy(120); return render(); } if (d.do === 'hold') return commit({ to: 'hold' });
    if (d.do === 'skip') { R.skip(g); sel = sheet = null; said = 'You let them all go by.'; busy(200); on.keep(); return render(); } if (d.do === 'again') { R.again(g); sel = null; busy(250); on.keep(); return render(); }
    if (d.do === 'end') return endTurn(); if (d.do === 'run') return on.page('run'); if (d.do === 'age') { sheet = ageSheet; busy(120); return render(); } if (d.do === 'routine') return playOn(); if (d.do === 'auto') { M().auto.on = !byItself(); said = M().auto.on ? 'From the next turn on, the free draws play themselves.' : 'You play every card yourself.'; on.keep(); return render(); }
  }
  function deal(t) { if (calm()) return; at('bottom').querySelectorAll('.card').forEach((n, i) => { const r = n.getBoundingClientRect(); n.classList.remove('pop'); n.animate([{ transform: `translate(${t.left + t.width / 2 - r.left - r.width / 2}px,20px) rotate(-8deg) scale(.8)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, delay: i * 55, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' }); }); }
  const dear = (g) => +R.dearerEach(g).toFixed(2);
  function ageSheet() { const g = G(), left = R.ageLeft(g); return frame(`Age ${R.age(g)}`, `${many(left, 'turn')} left, then it gets harder.`, `<div class="facts"><p>When an age ends, everything out there grows, and every draw costs ${dear(g)} times as much.</p><p>${g.S.strangers ? 'Strangers stay.' : 'Strangers leave.'} Hungry and poisonous things leave you a burden.</p><p>Nothing can kill you. Start over when going on isn’t worth it.</p></div>`); }

  return { render, show() { root.hidden = false; render(); }, hide() { root.hidden = true; life.still(); }, reset() { counted = null; tab = 0; sel = sheet = null; said = ''; seen = new Set(); }, say(t, l) { said = t; if (l !== undefined) tab = l; }, chosen(age) { const t = age && byHabit(); if (t) said = brief([said, t]); after(); }, tab: () => tab, up() { sheet = null; render(); } };
}
