// Starts the game, keeps the save, and decides which screen is up.
import * as R from '../rules/run.js?v=1b0761d'; import * as Me from '../rules/meta.js?v=1b0761d'; import { KINDS, DEEDS, LAYERS, FINDS } from '../rules/cards.js?v=1b0761d';
import { art, suit, glyph } from './art.js?v=1b0761d'; import { table } from './table.js?v=1b0761d'; import { pages, wakePage } from './pages.js?v=1b0761d'; import { $, el, load, save, many, low } from './util.js?v=1b0761d';

const app = $('#app'), S = load() || { v: 1, M: Me.newMeta(), G: null }, query = new URLSearchParams(location.search);
const keep = () => save({ v: 1, M: S.M, G: S.G });

// ── moments: one at a time, in the middle ──
const queue = [];
function moment(m) { queue.push(m); next(); }
function next() {
  if (document.querySelector('dialog[open]') || !queue.length) return; const m = queue.shift();
  const d = el(m.finds ? `<dialog class="moment change finds" aria-label="${m.h}"><h1>${m.h}</h1><p>${m.t}</p><div class="rows">${m.finds.map((id, i) => { const F = FINDS[id]; return `<button data-i="${i}"><span class="card k${KINDS[F.art]?.s[0] || 'B'}">${art(F.art)}</span><span><b>${F.n}</b>${F.t}.<small><i>${F.line}</i></small></span></button>`; }).join('')}</div></dialog>` : m.rows ? `<dialog class="moment change" aria-label="${m.h}"><h1>${m.h}</h1><p>${m.t}</p><div class="rows">${m.rows.map((c, i) => `<button data-i="${i}"><span class="card k${KINDS[c.k].s[0]}"><span class="v">${c.v}${suit(KINDS[c.k].s)}</span>${art(c.k)}<span class="nm">${KINDS[c.k].n}</span></span><span><small>${m.why[i]}</small><b>${KINDS[c.k].here || DEEDS[R.deedOf(c)].n}</b></span></button>`).join('')}</div><button class="act quiet" data-i="-1">Stay as you are</button></dialog>` : m.cards ? `<dialog class="moment" aria-label="${m.h}"><h1>${m.h}</h1><p>${m.t}</p><div class="three">${m.cards.map((c, i) => `<button class="card k${KINDS[c.k].s[0]}" data-i="${i}"><span class="v">${c.v}${suit(KINDS[c.k].s)}</span>${art(c.k)}<span class="nm">${KINDS[c.k].n}</span></button>`).join('')}</div></dialog>`
    : `<dialog class="moment" aria-label="${m.h}"><div class="big k${KINDS[m.art]?.s[0] || 'B'}">${m.icon ? `<span class="art gl">${glyph(m.icon)}</span>` : art(m.art)}</div><h1>${m.h}</h1><p>${m.t}</p>${m.small ? `<p class="soft">${m.small}</p>` : ''}<button class="act">${m.b || 'Good'}</button></dialog>`);
  const born = performance.now(); d.addEventListener('cancel', (e) => (m.cards || m.rows || m.finds) && e.preventDefault()); d.onclose = () => { d.remove(); m.then?.(d.returnValue); next(); };
  d.onclick = (e) => { const b = e.target.closest('button'); if (b && performance.now() - born > 300) d.close(b.dataset.i || ''); }; document.body.append(d); d.showModal(); }
// ── toasts: at the top, gone by themselves ──
const toasts = el('<div class="toasts" aria-live="polite"></div>'); document.body.append(toasts);
const waiting = []; let showing = 0;                                     // one at a time, so they never cover more than the top line
function toast(t) { waiting.push(t); if (waiting.length > 4) waiting.shift(); if (!showing) nextToast(); }
function nextToast() { const t = waiting.shift(); if (!t) { showing = 0; return; }
  const n = el(`<button class="toast ${t.glow ? 'glow' : ''}"><i class="g">${glyph(t.icon)}</i><span><b>${t.h}</b><small>${t.t}</small></span></button>`), gone = () => { clearTimeout(showing); n.remove(); nextToast(); };
  n.onclick = gone; toasts.append(n); showing = setTimeout(gone, waiting.length ? 1900 : 3000); }

function tale(G) {                                          // what is worth telling about a run
  let all = G.lay.flatMap((L) => [...L.board.filter(Boolean), ...L.deck, ...L.disc]).filter((c) => !R.isBurden(c)).sort((a, b) => b.v - a.v)[0]; const made = G.st.pairs || 0, went = G.sent.reduce((a, x) => a + Object.values(x).reduce((p, q) => p + q, 0), 0);
  if (G.st.top?.v > (all?.v || 0)) all = G.st.top;
  return [`${G.over && G.chal === 'comet' ? 20 : G.turn} turns`, went && `${many(went, 'part')} sent up`, G.st.wins && `${many(G.st.wins, 'win')} out there`, made && `${many(made, 'special pair')} made`, all && `strongest: ${low(KINDS[all.k].n)} ${all.v}`].filter(Boolean); }
const over = () => { const t = tale(S.G); S.end = { ...Me.finish(S.G, S.M), tale: t }; S.G = null; board.hide(); keep(); view.open('end'); };
// ── the phone's own back button goes one screen up, and leaves the game only from the top ──
// Going back takes the browser a moment, so a new wish waits until the last one is done.
let have = history.state?.d || 0, want = have, busy = 0;
function depth(d) { want = d; step(); }
function step() { if (busy) return; while (have < want) history.pushState({ d: ++have }, ''); if (have > want) { busy = setTimeout(arrived, 500); history.go(want - have); } }
function arrived() { clearTimeout(busy); busy = 0; have = history.state?.d || 0; step(); }
addEventListener('popstate', (e) => { if (busy) return arrived(); const d = e.state?.d || 0, back = d < have; have = want = d; if (!back) return depth(0); if (view.shown) view.up(); else board.up(); });
function begin() { const M = S.M, seed = query.get('seed'); S.G = R.newRun(M, seed ? +seed + M.runs : (Math.random() * 2 ** 31) | 0); keep(); view.hide(); board.reset(); board.show(); }
const wake = () => { const { l } = S.G.ask; wakePage(S, () => { keep(); board.say(l === 1 ? 'It opens its eyes. All of them.' : 'Somebody puts up a fence. Somebody else has opinions about it.', l); board.render(); const c = l === 2 && S.G.chal && Me.CHALLENGES.find((x) => x.id === S.G.chal); if (c && S.G.rank > (S.M.ranks[c.id] || 0)) toast({ icon: 'goal', h: `${c.n}: done`, t: `Rank ${S.G.rank}. ${c.text}, for good, once you start over.` }); }); };
function age(a, news) {
  const M = S.M; M.tips ??= {}; if (a === 2 && !M.tips.age) { M.tips.age = 1; return moment({ art: 'oxygen', h: 'A new age', t: 'Everything out there grows, and draws cost 1.5 times as much. The air is changing too: <b>oxygen</b> has joined your cell deck. It is poison, until you find its use.', b: 'Lovely' }); }
  if (!S.G.loot) toast({ icon: 'age', h: `Age ${a}`, t: news[0] || 'Everything out there grows.' }); }
function find(f) { moment({ finds: f.ids, h: 'A discovery', t: `Society has come as far as ${low(f.n)}, and somebody has an idea. It lasts for the rest of the run.`, then: (i) => { const id = f.ids[+i || 0]; R.takeFind(S.G, +i || 0); board.say(`${FINDS[id].n}. ${FINDS[id].t}.`); keep(); board.render(); if (S.G.find) find(S.G.find); } }); }
function loot(l) {
  const then = (i) => { const c = l.cards[i === '' ? 0 : +i]; R.takeLoot(S.G, i === '' ? 0 : +i); if (l.age) board.say(c ? `${KINDS[c.k].n} lies on top of the ${LAYERS[l.l].id} deck.` : 'Everything stays as it was. Except everything out there.', l.l); keep(); if (S.G.loot) { board.render(); loot(S.G.loot); } else board.chosen(!!l.age); };
  moment(l.age ? { rows: l.cards, why: l.why, h: `Age ${l.age}`, t: l.two ? 'Short ages leave room for one more. Which one?' : `It gets harder out there, and the ${LAYERS[l.l].id} has changed. Which change stays?`, then } : { cards: l.cards, h: 'It leaves something behind', t: 'Choose one. It joins your deck.', then }); }

const board = table(app, S, { depth, keep, moment, toast, wake, over, age, page: (p) => { board.hide(); view.open(p); }, loot, find });
const view = pages(app, S, { depth, keep, begin, over, back: () => { view.hide(); board.show(); }, async jump(k) {
  const mine = 'evolution-idle:mine'; if (k === 'back') { const t = JSON.parse(localStorage.getItem(mine)); localStorage.removeItem(mine); S.M = t.M; S.G = t.G; }
  else { if (!localStorage.getItem(mine)) localStorage.setItem(mine, JSON.stringify({ M: S.M, G: S.G })); S.G = null; S.M = k === 'fresh' ? Me.newMeta() : (await import('./later.js?v=1b0761d')).LATER[k](); }
  keep(); board.reset(); if (S.G) { view.hide(); board.show(); } else view.open('life'); } });
addEventListener('visibilitychange', () => document.hidden && keep());

if (S.G) { board.show(); if (S.G.ask) wake(); if (S.G.loot) loot(S.G.loot); if (S.G.find) find(S.G.find); }
else if (!S.M.runs) { begin(); moment({ art: 'bubble', h: 'You are life', t: 'At the moment that means one cell, some warm water, and four kinds of card. It will get out of hand.', b: 'Begin' }); }
else view.open('life');
