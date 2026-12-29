// Starts the game, keeps the save, and decides which screen is up.
import * as R from '../rules/run.js?v=dac3d43'; import * as Me from '../rules/meta.js?v=dac3d43'; import { KINDS, DEEDS, SUITS, LAYERS, FINDS } from '../rules/cards.js?v=dac3d43';
import { art, suit, glyph } from './art.js?v=dac3d43'; import { table } from './table.js?v=dac3d43'; import { pages, wakePage } from './pages.js?v=dac3d43'; import { $, el, load, save, many, low } from './util.js?v=dac3d43';

const app = $('#app'), V = 2, S = load() || { v: V, M: Me.newMeta(), G: null }, query = new URLSearchParams(location.search);
const keep = () => save({ v: V, M: S.M, G: S.G }), old = S.v !== V && S.M.runs + (S.G?.turn || 0) > 0; if (S.v !== V) { S.G = null; S.v = V; } R.mend(S.G);

// ── moments: one at a time, in the middle ──
const queue = [];
function moment(m) { queue.push(m); next(); }
function next() {
  if (document.querySelector('dialog[open]') || !queue.length) return; const m = queue.shift();
  const d = el(m.finds ? `<dialog class="moment change finds" aria-label="${m.h}"><h1>${m.h}</h1><p>${m.t}</p><div class="rows">${m.finds.map((id, i) => { const F = FINDS[id]; return `<button data-i="${i}"><span class="card k${KINDS[F.art]?.s[0] || 'B'}">${art(F.art)}</span><span><b>${F.n}</b>${F.t}.<small><i>${F.line}</i></small></span></button>`; }).join('')}</div></dialog>` : m.rows ? `<dialog class="moment change" aria-label="${m.h}"><h1>${m.h}</h1><p>${m.t}</p><div class="rows">${m.rows.map((c, i) => `<button data-i="${i}"><span class="card k${KINDS[c.k].s[0]}"><span class="v">${c.v}${suit(KINDS[c.k].s)}</span>${art(c.k)}<span class="nm">${KINDS[c.k].n}</span></span><span><small>${m.why[i]}</small><b>${KINDS[c.k].here || DEEDS[R.deedOf(c)].n}</b></span></button>`).join('')}</div><button class="act quiet" data-i="-1">Stay as you are</button></dialog>` : m.cards ? `<dialog class="moment change" aria-label="${m.h}"><h1>${m.h}</h1><p>${m.t}</p><div class="rows">${m.cards.map((c, i) => `<button data-i="${i}"><span class="card k${KINDS[c.k].s[0]}"><span class="v">${c.v}${suit(KINDS[c.k].s)}</span>${art(c.k)}<span class="nm">${KINDS[c.k].n}</span></span><span><small>${[...KINDS[c.k].s].map((x) => SUITS[x]).join(' and ')}</small><b>${KINDS[c.k].here || `Swapped out: ${DEEDS[R.deedOf(c)].t}`}</b></span></button>`).join('')}</div></dialog>`
    : `<dialog class="moment" aria-label="${m.h}"><div class="big k${KINDS[m.art]?.s[0] || 'B'}">${m.icon ? `<span class="art gl">${glyph(m.icon)}</span>` : art(m.art)}</div><h1>${m.h}</h1><p>${m.t}</p>${m.small ? `<p class="soft">${m.small}</p>` : ''}${m.two ? `<button class="act" data-i="0">${m.two[0]}</button><button class="act quiet" data-i="1">${m.two[1]}</button>` : `<button class="act">${m.b || 'Good'}</button>`}</dialog>`);
  const born = performance.now(); d.addEventListener('cancel', (e) => (m.cards || m.rows || m.finds || m.two) && e.preventDefault()); d.onclose = () => { d.remove(); m.then?.(d.returnValue); next(); };
  d.onclick = (e) => { const b = e.target.closest('button'); if (b && performance.now() - born > 300) d.close(b.dataset.i || ''); }; document.body.append(d); d.showModal(); }
// ── toasts, gone by themselves: a goal where the goal was written, anything else over the bar that shows how far you have grown ──
const toasts = el('<div class="toasts" aria-live="polite"></div>'); document.body.append(toasts);
const waiting = []; let showing = 0;                                     // one at a time, so they never cover more than one line
function toast(t) { waiting.push(t); if (waiting.length > 4) waiting.shift(); if (!showing) nextToast(); }
function nextToast() { const t = waiting.shift(); if (!t) { showing = 0; return; }
  const n = el(`<button class="toast ${t.glow ? 'glow' : ''}"><i class="g">${glyph(t.icon)}</i><span><b>${t.h}</b><small>${t.t}</small></span></button>`), sit = () => { const q = (x) => document.querySelector(`.play:not([hidden]) ${x}`), s = t.icon === 'goal' && !q('.sheet') && q('.strip'), r = (s || q('.layers'))?.getBoundingClientRect(), b = s && [...s.children].find((x) => x.matches('button')); toasts.style.top = r?.height ? `${r.top + r.height / 2 - n.offsetHeight / 2}px` : ''; toasts.style.maxWidth = b ? `${b.getBoundingClientRect().left - r.left - 6}px` : ''; }, still = setInterval(sit, 150),
    gone = () => { clearInterval(still); clearTimeout(showing); n.remove(); nextToast(); };
  n.onclick = gone; toasts.append(n); requestAnimationFrame(sit); showing = setTimeout(gone, waiting.length ? 1900 : 3000); }

function tale(G) {                                          // what is worth telling about a run
  let all = G.lay.flatMap((L) => [...L.board.filter(Boolean), ...L.deck, ...L.disc]).filter((c) => !R.isBurden(c)).sort((a, b) => b.v - a.v)[0]; const made = G.st.pairs || 0, went = G.sent.reduce((a, x) => a + Object.values(x).reduce((p, q) => p + q, 0), 0);
  if (G.st.top?.v > (all?.v || 0)) all = G.st.top;
  return [`${G.over && G.chal === 'comet' ? 24 : G.turn} turns`, went && `${many(went, 'part')} sent up`, G.st.wins && `${many(G.st.wins, 'win')} out there`, made && `${many(made, 'special pair')} made`, all && `strongest: ${low(KINDS[all.k].n)} ${all.v}`].filter(Boolean); }
const over = () => { const t = tale(S.G); S.end = { ...Me.finish(S.G, S.M), tale: t }; S.G = null; board.hide(); keep(); view.open('end'); };
// ── the phone's own back button goes one screen up, and leaves the game only from the top ──
// Going back takes the browser a moment, so a new wish waits until the last one is done.
let have = history.state?.d || 0, want = have, busy = 0;
function depth(d) { want = d; step(); }
function step() { if (busy) return; while (have < want) history.pushState({ d: ++have }, ''); if (have > want) { busy = setTimeout(arrived, 500); history.go(want - have); } }
function arrived() { clearTimeout(busy); busy = 0; have = history.state?.d || 0; step(); }
addEventListener('popstate', (e) => { if (busy) return arrived(); const d = e.state?.d || 0, back = d < have; have = want = d; if (!back) return depth(0); if (view.shown) view.up(); else board.up(); });
function begin() { const M = S.M; M.was = { ...M.lv }; const seed = query.get('seed'); S.G = R.newRun(M, seed ? +seed + M.runs : (Math.random() * 2 ** 31) | 0); keep(); view.hide(); board.reset(); board.show(); if (S.G.grew) { grew(S.G.grew); delete S.G.grew; } if (S.G.loot) loot(S.G.loot); }
const wake = () => { const { l } = S.G.ask; wakePage(S, () => { keep(); board.say(l === 1 ? 'It opens its eyes. All of them.' : 'Somebody puts up a fence. Somebody else has opinions about it.', l); board.render(); const c = S.G.chal && l === (S.G.rank === 1 ? 1 : 2) && Me.CHALLENGES.find((x) => x.id === S.G.chal); if (c && S.G.rank > (S.M.ranks[c.id] || 0)) toast({ icon: 'goal', h: `${c.n}: done`, t: `Rank ${S.G.rank}. ${c.text}, for good, once you start over.` }); }); };
function age(a, news) {
  const M = S.M; M.tips ??= {}; if (a === 2 && !M.tips.age) { M.tips.age = 1; return moment({ art: 'oxygen', h: 'A new age', t: 'Everything out there grows, and draws cost 1.5 times as much. The air is changing too: <b>oxygen</b> has joined your cell deck. It is poison, until you find its use.', b: 'Lovely' }); }
  if (!S.G.loot) toast({ icon: 'age', h: `Age ${a}`, t: news[0] || 'Everything out there grows.' }); }
function find(f) { moment({ finds: f.ids, h: 'A discovery', t: `Society has come as far as ${low(f.n)}, and somebody has an idea. It lasts for the rest of the run.`, then: (i) => { const id = f.ids[+i || 0]; R.takeFind(S.G, +i || 0); board.say(`${FINDS[id].n}. ${FINDS[id].t}.`); keep(); board.render(); if (S.G.find) find(S.G.find); } }); }
function loot(l) {
  const then = (i) => { const c = l.cards[i === '' ? 0 : +i]; R.takeLoot(S.G, i === '' ? 0 : +i); if (l.age) board.say(c ? `${KINDS[c.k].n} lies on top of the ${LAYERS[l.l].id} deck.` : 'Everything stays as it was. Except everything out there.', l.l); keep(); if (S.G.loot) { board.render(); loot(S.G.loot); } else board.chosen(!!l.age); };
  moment(l.age ? { rows: l.cards, why: l.why, h: `Age ${l.age}`, t: l.two ? 'Short ages leave room for one more. Which one?' : `It gets harder out there, and the ${LAYERS[l.l].id} has changed. Which change stays? Its card lies on top of the deck.`, then } : { cards: l.cards, h: l.stage ? `${R.STAGES[S.G.stage].n}: a gift` : 'It leaves something behind', t: l.stage ? 'The cell has grown up a little. Choose a card. It lies on top of the deck.' : 'Choose one. It joins your deck.', then }); }

// The cell has grown up a stage: a line at the top. What is new on the table is pointed out where it is.
function grew(list) { const n = (k) => list.filter((i) => R.STAGES[i].gives === k).length, p = n('place'), f = n('gift'); toast({ icon: 'cell', h: R.STAGES[list.at(-1)].n, t: [p && `It has ${p > 1 ? `${p} more places` : 'one more place'}${f ? `, and gets ${f > 1 ? `${f} gifts` : 'a gift'}` : ''}.`, !p && f && 'It gets a gift.', n('grow') && 'Everything in it grows by 3.', ...waits()].filter(Boolean).join(' ') }); }
// what you did left a card for the layer that comes next
const waits = () => (S.G?.left || []).splice(0).filter(() => S.M.runs || S.G.stage > 1).filter((x) => x.why !== 'It stood in place').slice(0, 1).map((x) => (S.G.lay[x.l + 1].open ? `${x.why}: the ${LAYERS[x.l + 1].id} gets ${low(KINDS[x.k].n)}.` : `${x.why}: ${low(KINDS[x.k].n)} for the ${LAYERS[x.l + 1].id} to come.`));
const board = table(app, S, { grew, depth, keep, moment, toast, wake, over, age, page: (p) => { board.hide(); view.open(p); }, loot, find });
const view = pages(app, S, { depth, keep, begin, over, back: () => { view.hide(); board.show(); }, async jump(k) {
  const mine = 'evolution-idle:mine'; if (k === 'back') { const t = JSON.parse(localStorage.getItem(mine)); localStorage.removeItem(mine); S.M = t.M; S.G = t.v === V ? R.mend(t.G) : null; }
  else { if (!localStorage.getItem(mine)) localStorage.setItem(mine, JSON.stringify({ v: V, M: S.M, G: S.G })); S.G = null; S.M = k === 'fresh' ? Me.newMeta() : (await import('./later.js?v=dac3d43')).LATER[k](); }
  keep(); board.reset(); if (S.G) { view.hide(); board.show(); } else view.open('life'); } });
addEventListener('visibilitychange', () => document.hidden && keep());

if (S.G) { board.show(); if (S.G.ask) wake(); if (S.G.loot) loot(S.G.loot); if (S.G.find) find(S.G.find); }
else if (old) moment({ art: 'bones', h: 'The rules have changed', t: 'Actions use their cards up now, parts link into chains, and the first creature takes about a week. Your save is from before that.', small: 'A new life shows it all from the start. If you keep what you have, the run you were in is over.', two: ['Start a new life', 'Keep what I have'], then: (i) => { if (i === '1') return keep(), view.open('life'); S.M = Me.newMeta(); first(); } });
else if (!S.M.runs) first();
else view.open('life');
function first() { begin(); moment({ art: 'bubble', h: 'You are life', t: 'At the moment that means one cell, some warm water, and four kinds of card. It will get out of hand.', small: 'Grow as far as you can. When a life slows down, you start over, and what you have learned stays.', b: 'Begin', then: () => board.render() }); }
