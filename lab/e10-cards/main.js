import * as R from './rules.js';
import { KINDS, LAYERS, SUITS, WORLD, DEEDS, COMBOS, PLAIN, TROUBLES, combo } from './cards.js';
import { art, suit } from './art.js';
import { fmt, el, load, save } from '../shared/util.js';
import { openVerdict } from '../shared/verdict.js';

const app = document.querySelector('#app'), $ = (s, r = document) => r.querySelector(s);
let { M, G, tips = 0 } = load('e10') || {}; if (!M) { M = R.newMeta(); G = null; }
let tab = 0, sel = null, sheet = null, seen = new Set(), moments = [];
const keep = () => save('e10', { M, G, tips });
const clone = (o) => JSON.parse(JSON.stringify(o));
const SHORT = { hungry: 'Hungry', quick: 'Quick', toxic: 'Poisonous', stubborn: 'In the way', stranger: 'Stranger', cold: 'Cold', dry: 'Drought', vent: 'Hot vent', iron: 'Iron', pool: 'Tide pool' };
const NAMES = ['cell', 'creature', 'society'];
const bolt = '<svg class="bolt" viewBox="0 0 13 16" role="img" aria-label="energy"><path d="M8 0L0 9.500h5L4 16l9-10H7.500z"/></svg>';
const main = (c) => KINDS[c.k].s[0], sign = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + fmt(Math.abs(n));
const nm = (k) => KINDS[k]?.n || 'an idea', low = (s) => s[0].toLowerCase() + s.slice(1);

// ── what would happen ────────────────────────────────────────
function look(i, o) { const H = clone(G), N = clone(M); H.still = true; const inc = R.earn(H).total, en = H.energy; R.play(H, N, i, o); return { H, inc: R.earn(H).total - inc, energy: H.energy - en }; }
function deedText(c, pips) {
  const l = G.hand.l, H = clone(G), kind = R.deedOf(c), D = DEEDS[kind]; H.still = true; const en = H.energy; R.deed(H, l, clone(c), pips); const got = H.energy - en;
  const n = 1 + Math.floor(pips / 2) + (R.has(G, 1, 'look') ? 2 : 0) + (c.k === 'flagellum' || c.k === 'cilia' ? 1 : 0);
  const t = { eat: `${fmt(got)} energy now`, burn: `${fmt(got)} energy now`, drift: n > 1 ? `the world looks at ${n} cards and draws the best` : 'the world draws a card', store: `your next draw is ${1 + Math.floor(pips / 2) > 1 ? 'much ' : ''}cheaper, and shows one more card`,
    copy: `another ${(nm((G.lay[l].board.filter((b) => b && b !== c && KINDS[b.k].type !== 'Burden').sort((a, b) => b.v - a.v)[0] || c).k))} joins the deck`,
    engulf: H.row.length < G.row.length ? 'swallows the biggest visitor it can manage, and you get its gift' : `nobody small enough here, so ${fmt(got)} energy`, release: `every visitor here loses ${c.v + pips}`, spread: 'one more of it joins the deck', heal: 'one burden leaves the game' }[kind];
  return [D.n, t]; }
const options = () => R.places(G, sel);
const at = (to, x) => options().find((o) => o.to === to && (o.i ?? o.id) === x);

// ── pieces ───────────────────────────────────────────────────
const face = (c, r = '') => `<span class="top"><span>${c.v}</span>${suit(KINDS[c.k].s)}<span class="r">${r}</span></span>${art(c.k)}`;
const cls = (c) => `card k${main(c)} ${KINDS[c.k].type === 'Burden' ? 'burden' : ''} ${c.id && !seen.has(c.id + ':' + c.k) ? 'pop' : ''}`;
function slot(l, c, i, e) {
  const mine = G.hand && G.hand.l === l && sel !== null, o = mine && options(), here = o && o.filter((x) => x.i === i && ['slot', 'push', 'merge', 'rise'].includes(x.to));
  let tag = ''; if (here?.length) { const p = c ? at('push', i) || at('merge', i) : at('slot', i), known = c && at('merge', i) && M.known[[c.k, G.hand.cards[sel].k].sort().join('+')]; const d = look(sel, p).inc; tag = known ? `<span class="tag star">${nm(known)}</span>` : `<span class="tag ${d > 0 ? '' : 'soft'}">${sign(d)}</span>`; }
  if (!c) return `<button class="slot empty ${here?.length ? 'lit' : ''}" data-slot="${i}" aria-label="Empty place ${i + 1}">${tag || (G.hand ? '' : 'empty')}</button>`;
  const chip = l === 0 ? `+${fmt(Math.round(e))}` : `+${Math.round((e / R.PACE.share) * 100)}%`;
  return `<button class="slot ${cls(c)} ${mine ? (here.length ? 'lit' : 'dim') : ''}" data-slot="${i}">${face(c, `<span class="chip">${KINDS[c.k].fx === 'none' ? '' : chip}</span>`)}<span class="nm">${nm(c.k)}<span class="pips">${[0, 1, 2, 3, 4].map((p) => `<i class="${p < c.p ? 'on' : ''}"></i>`).join('')}</span></span>${tag}</button>`; }
function worldCard(w, l) {
  const W = WORLD[w.k], mine = G.hand && G.hand.l === l && sel !== null, o = mine && options().find((x) => x.id === w.id); let tag = '';
  if (o) { const f = R.force(G, l, G.hand.cards[sel], w) - w.v; tag = o.to === 'lay' ? '<span class="tag">Lay here</span>' : `<span class="tag ${f >= 0 ? (f <= 2 ? 'star' : '') : 'soft'}">${f < 0 ? `${-f} short` : f <= 2 ? 'Close win' : 'Wins'}</span>`; }
  return `<button class="card ${W.type === 'Ground' || W.kind ? 'good' : ''} ${seen.has(w.id + ':w') ? '' : 'pop'} ${mine ? (o ? 'lit' : 'dim') : ''}" data-world="${w.id}"><span class="top"><span>${w.v}</span><span class="r s${w.help || W.s}">${W.type === 'Ground' ? '' : suit(w.help)}</span></span>${art(w.k)}<span class="nm">${SHORT[w.k]}</span>${w.fed.length ? `<span class="fed">${'★'.repeat(w.fed.length)}</span>` : ''}${tag}</button>`; }

// ── the table ────────────────────────────────────────────────
const TIPS = ['Draw from the cell deck. The first draw of each turn is free.', 'Choose one of the cards. Everything it can do lights up.', 'Tap a lit place to see what would happen there.', 'You can draw as long as you can pay. Then end the turn.'];
function table() {
  if (G.hand) tab = G.hand.l; if (!G.lay[tab].open) tab = 0;
  const e = R.earn(G), open = G.lay.map((L, l) => l).filter((l) => G.lay[l].open), L = G.lay[tab], row = R.here(G, tab);
  const c = G.hand && sel !== null ? G.hand.cards[sel] : null, next = [0, 1, 2].find((l) => G.lay[l].sent < R.need(G, l) && (l === 2 || !G.lay[l + 1].open));
  const say = tips < 4 && G.turn < 4 ? TIPS[G.hand ? (sel === null ? 1 : 2) : G.draws ? 3 : 0] : G.hand ? (c ? '' : `Choose one of ${G.hand.cards.length}`) : G.log.slice(-2).join(' ') || (tab === next ? `${G.lay[tab].sent} of ${R.need(G, tab)} sent up. ${['A creature', 'A society', 'The singularity'][tab]} is next.` : '');
  let strip = `<p aria-live="polite">${say}</p>`;
  if (G.hand && !c) strip += '<button data-do="skip">Play none</button>';
  if (c) { const hold = options().some((o) => o.to === 'hold'); strip = `<p>${tips < 4 && G.turn < 4 ? say : KINDS[c.k].here || `<b>${nm(c.k)}</b> earns its number, and 2 for every other part in its suit.`}</p>${hold ? '<button class="lit" data-do="hold">Hold</button>' : ''}<button class="lit" data-do="act">${DEEDS[R.deedOf(c)].n}</button>`; }
  const can = open.filter((l) => R.canDraw(G, l));
  const bottom = G.hand ? `<div class="hand">${G.hand.cards.map((c, i) => `<button class="${cls(c)}" data-hand="${i}" aria-pressed="${sel === i}">${face(c)}<span class="nm">${nm(c.k)}</span></button>`).join('')}</div>`
    : `<div class="decks">${open.map((l) => { const D = G.lay[l], p = R.price(G, l), n = D.deck.length + D.disc.length + D.held.length; return `<button class="deck l${l}" data-draw="${l}" ${R.canDraw(G, l) ? '' : 'disabled'}><b>${LAYERS[l].name}</b><small>${D.held.length ? `${D.held.length} held, ` : ''}${n} card${n === 1 ? '' : 's'}</small><span class="price">${n ? (p ? `${fmt(p)} ${bolt}` : 'Free') : 'Empty'}</span></button>`; }).join('')}<button class="end ${can.length ? '' : 'go'}" data-do="end">End turn<small>+${fmt(e.total)} energy</small></button></div>`;
  app.className = 'play';
  app.innerHTML = `<header><div><b>Turn ${G.turn}</b><small>Age ${R.age(G)}, ${R.ageLeft(G)} ${R.ageLeft(G) === 1 ? 'turn' : 'turns'} left</small></div><div class="energy"><b>${bolt} ${fmt(G.energy)}</b><small>+${fmt(e.total)} a turn${e.lost ? `, ${fmt(e.lost)} lost` : ''}</small></div><button class="pill" data-do="menu">Menu</button></header>
  <div class="world">${row.map((w) => worldCard(w, tab)).join('') || '<p class="none">Nothing out there. For now.</p>'}</div>
  ${open.length > 1 ? `<nav>${open.map((l) => `<button data-tab="${l}" aria-pressed="${l === tab}" ${G.hand && l !== G.hand.l ? 'disabled' : ''}>${LAYERS[l].name} <small>${l ? '×' + (l === 1 ? e.body : e.soc).toFixed(1) : fmt(e.slots[0].reduce((a, b) => a + b, 0))}</small>${l !== tab && G.row.some((w) => WORLD[w.k].type === 'Visitor' && w.z === l) ? '<i class="dot"></i>' : ''}</button>`).join('')}</nav>` : '<div></div>'}
  <div class="board l${tab}">${L.board.map((c, i) => slot(tab, c, i, e.slots[tab][i])).join('')}</div>
  <div class="strip">${strip}</div>${bottom}`;
  for (const L of G.lay) for (const c of [...L.board, ...(G.hand?.cards || [])]) if (c) seen.add(c.id + ':' + c.k); for (const w of G.row) seen.add(w.id + ':w');
  if (sheet) app.append(el(sheet()));
}

// ── one confirmation, always the same shape ──────────────────
const out = (d, x) => { const a = []; if (d?.inc) a.push(`${sign(d.inc)}<small>a turn</small>`); if (d?.energy) a.push(`${sign(d.energy)} ${bolt}`); return x || a.join(' ') || ''; };
const opt = (o, title, text, d, x) => `<button class="opt" data-go='${JSON.stringify(o)}'><span><b>${title}</b><span>${text}</span></span><span class="out">${out(d, x)}</span></button>`;
const frame = (title, text, body) => `<section class="sheet" role="dialog" aria-label="${title}"><header><div><h2>${title}</h2>${text ? `<p>${text}</p>` : ''}</div><button class="pill" data-do="close">Back</button></header>${body}</section>`;
function slotSheet(i) {
  const l = G.hand.l, c = G.hand.cards[sel], b = G.lay[l].board[i], o = (t) => at(t, i); let h = '';
  if (o('slot')) { const d = look(sel, o('slot')); return frame(`${nm(c.k)} ${c.v}`, KINDS[c.k].line, opt(o('slot'), `Place it here`, KINDS[c.k].here || 'It earns every turn from now on.', d)); }
  if (o('push')) { const [n, t] = deedText(b, b.p), d = look(sel, o('push')); h += opt(o('push'), `Swap, and ${low(n)}`, `${nm(b.k)} leaves: ${t}.`, d); }
  if (o('rise')) { const d = look(sel, o('rise')), w = R.weight(G, b), u = KINDS[b.k].up; h += opt(o('rise'), `Swap, and send it up`, `${nm(b.k)} becomes ${l < 2 ? `${(nm(u))} ${R.upValue(G, l, b)}` : 'an idea'}. ${G.lay[l].sent + w} of ${R.need(G, l)}${G.lay[l + 1]?.open ? '' : ` for ${['a creature', 'a society', 'the singularity'][l]}`}.`, d); }
  else if (b && KINDS[b.k].up) h += `<button class="opt" disabled><span><b>Send it up</b><span>${R.blocked(G, l) ? 'Something is in the way.' : 'It has to live here for a turn first.'}</span></span></button>`;
  if (o('merge')) { const key = [b.k, c.k].sort().join('+'), r = M.known[key], d = look(sel, o('merge')); h += r === undefined ? opt(o('merge'), 'Combine', `You have never tried ${(nm(b.k))} with ${(nm(c.k))}.`, null, '?') : opt(o('merge'), 'Combine', r ? `Both become ${(nm(r))} ${d.H.lay[l].board[i].v}. ${KINDS[r].here || ''}` : `${nm(b.k)} grows to ${d.H.lay[l].board[i].v}. ${nm(c.k)} is used up.`, d); }
  else if (b) h += `<button class="opt" disabled><span><b>Combine</b><span>The deck is at its smallest, ${R.FLOOR[l]} cards.</span></span></button>`;
  return frame(`${nm(c.k)} ${c.v} and ${(nm(b.k))} ${b.v}`, '', h); }
function worldSheet(w) {
  const l = tab, W = WORLD[w.k], c = G.hand && sel !== null ? G.hand.cards[sel] : null, o = (t) => c && at(t, w.id), head = `${W.t}.`, title = `${W.n} ${w.v}`;
  if (!c || G.hand.l !== l || !(o('meet') || o('lay') || o('feed'))) return frame(title, W.as[Math.min(w.z, W.as.length - 1)], `<div class="facts"><p>${head}</p>${W.type === 'Ground' ? '' : `<p>Play a card of ${w.v} or more against it. ${suit(w.help)} ${SUITS[w.help]} counts 4 more. A weaker card wears it down.</p>`}${w.gift ? `<p>Gift: <b>${nm(w.gift)}</b> joins your ${NAMES[w.z]} deck.</p>` : ''}${W.type === 'Ground' ? '' : `<p>${W.kind ? 'It leaves when the age ends.' : 'It grows when the age ends.'}</p>`}</div>`);
  let h = ''; if (o('lay')) { const d = look(sel, o('lay')), tools = w.k === 'iron' && c.k === 'fire'; h += opt(o('lay'), tools ? 'Melt it' : 'Lay it here', tools ? 'Fire and iron. Iron tools join your society deck.' : `${W.n} grows to ${w.v + c.v} for the rest of the run. ${nm(c.k)} is used up.`, d); }
  if (o('meet')) { const f = R.force(G, l, c, w), m = f - w.v, d = look(sel, o('meet')), a = d.H.lay[l].disc.find((x) => x.id === c.id)?.v ?? c.v, help = f - c.v;
    h += opt(o('meet'), m >= 0 ? (W.kind ? 'Win it over' : 'Take it on') : 'Wear it down', `${c.v}${help ? ` + ${help}` : ''} against ${w.v}. ${m < 0 ? `It shrinks to ${w.v - c.v}. ${nm(c.k)} comes back as ${a}.` : `${a > c.v ? `${w.fed.length ? 'Won' : 'A close win'}: ${(nm(c.k))} grows to ${a}.` : a < c.v ? `Too easy: ${(nm(c.k))} falls to ${a}.` : 'A clear win.'}${w.gift ? ` Gift: ${(nm(w.gift))}.` : ''}`}`, d); }
  if (o('feed')) h += opt(o('feed'), 'Feed it', `It grows to ${w.v + c.v} and keeps your card. Beat it later: the winner grows by 3, and ${(nm(c.k))} comes back 4 stronger.`, null, '★');
  return frame(title, head, h); }
function cardSheet(c, l, i) { const K = KINDS[c.k], e = R.earn(G).slots[l][i], D = DEEDS[R.deedOf(c)];
  return frame(`${K.n} ${c.v}`, K.line, `<div class="facts"><p>${K.fx === 'none' ? '' : l ? `Adds <b>${Math.round((e / R.PACE.share) * 100)}%</b> to everything below it. ` : `Earns <b>${fmt(Math.round(e))}</b> a turn. `}${K.here ? K.here + '.' : ''}</p><p><b>${D.n}</b> when it is pushed out: ${D.t}. Stronger for each of its ${c.p} dots.</p>${K.up ? `<p><b>Up</b>: ${l < 2 ? `becomes ${(nm(K.up))} in the ${NAMES[l + 1]} deck` : 'an idea for the singularity'}.</p>` : ''}</div>`); }
function actSheet() { const c = G.hand.cards[sel], [n, t] = deedText(c, 0), o = { to: 'act' }; return frame(`${nm(c.k)} ${c.v}`, 'A deed now, and the card goes back in the deck.', opt(o, n, t[0].toUpperCase() + t.slice(1) + '.', look(sel, o))); }

function commit(o) {
  const before = { found: G.st.found, age: R.age(G) }, l = G.hand.l; G.st.found = null; G.log = []; G.opened = 0;
  R.play(G, M, sel, o); if (o.to !== 'hold') { sel = null; tips = Math.max(tips, G.turn > 2 ? 4 : tips); } else sel = null; sheet = null;
  if (G.st.found) { const k = G.st.found; moments.push({ art: k, h: nm(k), t: `${KINDS[k].line} <b>${KINDS[k].here || 'It earns its number'}.</b> The pair is in your collection now.`, b: 'Good' }); }
  after(); }
function after() {
  if (G.opened) { const l = G.opened; G.opened = 0; tab = l; moments.push({ art: l === 1 ? 'eyes' : 'fire', h: l === 1 ? 'A creature wakes up' : 'A society wakes up', t: l === 1 ? 'Its deck holds what you sent up. Parts on the body multiply everything the cell earns, and larger things out there have noticed you.' : 'What the creature learned is now a deck of its own. It multiplies everything once more. The neighbours are organised, too.', b: 'Have a look' }); }
  for (const q of R.checkGoals(G, M)) moments.push({ art: 'idea', h: q.n, t: `Goal reached. <b>${q.pay} genes</b>, yours to keep.`, b: 'Good' });
  if (G.won) moments.push({ art: 'geneedit', h: 'The singularity', t: `Life understands itself, on turn ${G.turn}. In the real game, this is where the last trees open.`, b: 'Start over', then: finish });
  keep(); render(); }
function finish() { const g = R.finish(G, M); G = null; sel = sheet = null; tab = 0; tips = 4; keep(); render(); return g; }

// ── moments and the menu ─────────────────────────────────────
function moment() { if ($('dialog[open]') || !moments.length) return; const m = moments.shift(), d = el(`<dialog style="text-align:center"><div class="big k${KINDS[m.art]?.s[0] || 'F'}">${art(m.art)}</div><h1>${m.h}</h1><p>${m.t}</p><button class="act">${m.b}</button></dialog>`);
  d.onclose = () => { d.remove(); m.then?.(); moment(); }; $('.act', d).onclick = () => d.close(); document.body.append(d); d.showModal(); }
const RULES = [['A turn', 'Your cell earns energy. Draws cost more each time you draw. Play one card of each hand, and the rest go back.'], ['Six places', 'In the cell, over a part, on a deed, against something out there, onto the ground, or held back.'], ['Suits', 'Parts earn 2 more for every other part in their suit.'], ['Up', 'A part that has lived a turn can go up. It leaves a plain card behind. What you send up becomes the next deck, and your genes.'], ['Encounters', 'Win by 0 to 2 and the card grows by 2. Win by 5 or more and it gets lazy, and loses 1.'], ['Ages', 'Every six turns, everything out there grows and draws cost half as much again. Nothing can kill you. Start over when it stops being worth it.']];
function menu(t = 0) {
  let pic = null;
  const d = el('<dialog aria-label="Menu"></dialog>'); document.body.append(d); d.onclose = () => { d.remove(); render(); };
  const show = () => { const pairs = [...new Set(Object.values(COMBOS))], got = new Set(Object.values(M.known).filter(Boolean));
    d.innerHTML = `<div class="tabs">${['Goals', 'Found', 'Rules'].map((n, i) => `<button data-t="${i}" aria-pressed="${t === i}">${n}</button>`).join('')}</div>${t === 0 ? `<div class="goals">${R.GOALS.map((q) => `<div><span>${M.goals[q.id] ? '✓' : ''}</span><span><b>${q.n}</b><span>${q.t}</span></span><b>${q.pay}</b></div>`).join('')}</div>` : t === 1 ? `<p style="margin-bottom:8px;min-height:38px">${pic ? `<b>${nm(pic)}</b>: ${Object.keys(COMBOS).filter((p) => COMBOS[p] === pic && M.known[p]).map((p) => p.split('+').map((x) => (nm(x))).join(' with ')).join(', or ')}.` : `${got.size} of ${pairs.length} found by combining. Tap one to see how.`}</p><div class="found">${pairs.map((k) => (got.has(k) ? `<button class="k${KINDS[k].s[0]}" data-t="pic" data-k="${k}" aria-label="${nm(k)}" aria-pressed="${pic === k}">${art(k)}</button>` : '<div class="q">?</div>')).join('')}</div>` : `<div class="facts">${RULES.map(([a, b]) => `<p><b>${a}.</b> ${b}</p>`).join('')}</div>`}
    ${G ? `<button class="act" data-t="over">Start over for ${R.genes(G)} genes</button>` : ''}<div class="two"><button class="act quiet" data-t="verdict">Verdict</button><button class="act quiet" data-t="close">Back</button></div>`; };
  d.onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; const x = b.dataset.t; if (x === 'close') return d.close(); if (x === 'pic') { pic = b.dataset.k; return show(); } if (x === 'verdict') { d.close(); return verdict(); }
    if (x === 'over') { d.innerHTML = `<h1>Start over?</h1><p>This run ends on turn ${G.turn}, and its decks are gone. You keep <b>${R.genes(G)} genes</b>, your goals and everything you have found out.</p><button class="act" data-t="yes">Start over for ${R.genes(G)} genes</button><button class="act quiet" data-t="close">Keep playing</button>`; return; }
    if (x === 'yes') { d.onclose = () => d.remove(); d.close(); finish(); return; } t = +x; show(); };
  show(); d.showModal(); }
const verdict = () => openVerdict({ key: 'e10', title: 'E10 Three decks', question: 'What would you keep?', items: [['swap', 'Swap, combine or send up'], ['meet', 'Number plus suit in encounters'], ['feed', 'Feeding a rival'], ['world', 'The world deck'], ['three', 'Three layers at once']].map(([id, name]) => ({ id, name })), choices: ['Keep', 'Change', 'Drop'] });

// ── between runs ─────────────────────────────────────────────
let node = null;
function meta() {
  const col = [0, 1, 2].map((b) => R.NODES.filter((n) => n.b === b)), size = Object.values(M.deck).reduce((a, b) => a + b, 0), n = node && R.NODES.find((x) => x.id === node);
  app.className = 'meta';
  app.innerHTML = `<header><div><h1>${M.runs ? `Life, attempt ${M.runs + 1}` : 'Life'}</h1><p>${M.runs ? 'Change what the next cell begins with.' : ''}</p></div><div class="genes"><b>${M.genes}</b><p>genes</p></div></header>
  <div class="tree">${col.map((c, b) => `<h3>${['New cards', 'The body', 'The world'][b]}</h3>${c.map((n, i) => `<button class="node ${i ? '' : 'first'} ${M.owned[n.id] ? 'has' : R.canBuy(M, n) ? 'can' : i && !M.owned[c[i - 1].id] ? 'far' : ''}" data-node="${n.id}"><b>${n.n}</b><small>${M.owned[n.id] ? '✓ yours' : `${n.cost} genes`}</small></button>`).join('')}`).join('')}</div>
  <div class="two"><button class="act quiet" style="color:var(--wet);margin:0" data-do="deck">First deck</button><button class="act quiet" style="color:var(--wet);margin:0" data-do="ground" ${Object.keys(M.owned).some((k) => R.NODES.find((x) => x.id === k)?.world) ? '' : 'disabled'}>Your world</button></div><button class="act" style="margin:0" data-do="begin" ${size === R.DECK_SIZE ? '' : 'disabled'}>${size === R.DECK_SIZE ? 'Begin' : `Your deck has ${size} of ${R.DECK_SIZE} cards`}</button>`;
  if (n) app.append(el(frame(n.n, n.t, `${n.kind ? `<div class="facts"><p>${KINDS[n.kind].here ? KINDS[n.kind].here + '.' : 'A deed: swallow the biggest visitor it can manage.'}</p></div>` : n.world ? `<div class="facts"><p>${WORLD[n.world].t}. Treasure brings trouble: you choose which.</p></div>` : ''}<button class="act" style="margin-top:auto" data-buy="${n.id}" ${R.canBuy(M, n) ? '' : 'disabled'}>${M.owned[n.id] ? 'Yours already' : R.canBuy(M, n) ? `Buy for ${n.cost} genes` : M.genes < n.cost ? `Needs ${n.cost} genes` : 'Buy the one above it first'}</button>`))); }
function deckDialog() { const d = el('<dialog aria-label="First deck"></dialog>'); document.body.append(d); d.onclose = () => { d.remove(); keep(); render(); };
  const kinds = [...Object.values(PLAIN[0]), ...R.NODES.filter((n) => n.kind && M.owned[n.id]).map((n) => n.kind)], total = () => Object.values(M.deck).reduce((a, b) => a + b, 0);
  const show = () => { d.innerHTML = `<h1>First deck</h1><p style="margin-bottom:10px">${total()} of ${R.DECK_SIZE} cards. Tap a card to add one.</p><div class="kinds">${kinds.map((k) => `<div class="kind"><button class="card k${KINDS[k].s[0]} ${(M.deck[k] || 0) < R.maxOf(k) && total() < R.DECK_SIZE ? 'lit' : ''}" data-k="${k}" data-n="1" aria-label="One more ${nm(k)}" ${(M.deck[k] || 0) < R.maxOf(k) && total() < R.DECK_SIZE ? '' : 'disabled'}>${face({ k, v: KINDS[k].v })}<span class="nm">${nm(k)}</span></button><div class="step"><button data-k="${k}" data-n="-1" aria-label="One ${nm(k)} fewer" ${M.deck[k] ? '' : 'disabled'}>−</button><span>${M.deck[k] || 0}</span></div></div>`).join('')}</div><button class="act" data-n="0">Done</button>`; };
  d.onclick = (e) => { const b = e.target.closest('[data-n]'); if (!b || b.disabled) return; if (b.dataset.n === '0') return d.close(); M.deck[b.dataset.k] = (M.deck[b.dataset.k] || 0) + +b.dataset.n; show(); }; show(); d.showModal(); }
function groundDialog() { const d = el('<dialog aria-label="Your world"></dialog>'); document.body.append(d); d.onclose = () => { d.remove(); keep(); render(); };
  const show = () => { d.innerHTML = `<h1>Your world</h1><p style="margin-bottom:12px">Put a treasure in the world deck, and choose the trouble that comes with it.</p>${R.NODES.filter((n) => n.world && M.owned[n.id]).map((n) => `<h2>${WORLD[n.world].n}</h2><p>${WORLD[n.world].t}.</p><div class="seg">${TROUBLES.map((t) => `<button data-w="${n.world}" data-x="${t}" aria-pressed="${M.world[n.world] === t}">with ${low(WORLD[t].n)}</button>`).join('')}<button style="grid-column:1/-1" data-w="${n.world}" data-x="" aria-pressed="${!M.world[n.world]}">Not this time</button></div>`).join('')}<button class="act" data-x="done">Done</button>`; };
  d.onclick = (e) => { const b = e.target.closest('[data-x]'); if (!b) return; if (b.dataset.x === 'done') return d.close(); M.world[b.dataset.w] = b.dataset.x; show(); }; show(); d.showModal(); }

function begin() { node = null; const s = new URLSearchParams(location.search).get('seed'); G = R.newRun(M, s ? +s + M.runs : (Math.random() * 2 ** 31) | 0); seen = new Set(); tab = 0; sel = sheet = null; keep(); render(); }
function render() { if (G) table(); else meta(); moment(); }
app.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) { if (sheet && !e.target.closest('.sheet')) { sheet = null; render(); } return; } const d = b.dataset;
  if (d.go) return commit(JSON.parse(d.go)); if (d.buy) { R.buy(M, R.NODES.find((n) => n.id === d.buy)); node = null; keep(); return render(); }
  if (d.node) { node = d.node; return render(); }
  if (d.draw) { G.log = []; R.draw(G, +d.draw); sel = sheet = null; keep(); return render(); }
  if (d.tab) { tab = +d.tab; sheet = null; return render(); }
  if (d.hand) { sheet = null; sel = sel === +d.hand ? null : +d.hand; return render(); }
  if (d.slot !== undefined) { const i = +d.slot, c = G.lay[tab].board[i]; if (sel !== null && options().some((o) => o.i === i)) sheet = () => slotSheet(i); else if (c) sheet = () => cardSheet(c, tab, i); return render(); }
  if (d.world) { const w = G.row.find((x) => x.id === +d.world); sheet = () => worldSheet(w); return render(); }
  if (d.do === 'close') { sheet = null; node = null; return render(); } if (d.do === 'act') { sheet = actSheet; return render(); } if (d.do === 'hold') return commit({ to: 'hold' });
  if (d.do === 'skip') { R.skip(G); sel = sheet = null; keep(); return render(); }
  if (d.do === 'end') { const a = R.age(G); R.endTurn(G); if (R.age(G) === 2 && a === 1) moments.push({ art: 'oxygen', h: 'A new age', t: 'Everything out there grows, and draws cost half as much again. The air is changing too: <b>oxygen</b> has joined your cell deck. It is poison, until you find its use.', b: 'Lovely' }); return after(); }
  if (d.do === 'menu') return menu(); if (d.do === 'begin') return begin(); if (d.do === 'deck') return deckDialog(); if (d.do === 'ground') return groundDialog(); });
if (!G && !M.runs) begin(); else render();
