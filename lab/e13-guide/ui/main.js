// Starts the game in the Field Guide look, keeps its own save, and decides which page is up. ?see=… opens one situation from the contents, and saves nothing.
import * as R from '../../../play/rules/run.js?v=f93af39'; import * as Me from '../../../play/rules/meta.js?v=f93af39'; import { KINDS, DEEDS, SUITS, LAYERS, FINDS } from '../../../play/rules/cards.js?v=f93af39';
import { art, suit, glyph } from './art.js?v=f93af39'; import { table } from './table.js?v=f93af39'; import { pages, wakePage } from './pages.js?v=f93af39'; import { $, el, load, save, many, low, calm } from './util.js?v=f93af39'; import * as Kit from './kit.js?v=f93af39'; import { cellOf } from './body.js?v=f93af39';

const query = new URLSearchParams(location.search), see = query.get('see') && (await import('../see.js?v=f93af39')).SEE.find((x) => x.id === query.get('see')), shown = see && (await (await fetch(`states/${see.state}.json`)).json());
const app = $('#app'), V = 2, S = (shown && { ...shown, v: 2 }) || load() || { v: V, M: Me.newMeta(), G: null };
const keep = () => !see && save({ v: V, M: S.M, G: S.G }), old = S.v !== V && S.M.runs + (S.G?.turn || 0) > 0; if (S.v !== V) { S.G = null; S.v = V; } R.mend(S.G);

const fit = () => document.documentElement.classList.toggle('tall', innerHeight > 700); fit(); addEventListener('resize', fit);
// ── moments: a page of their own, one at a time. A choice is marked first and taken at the foot ──
const queue = [], INKS = { bubble: 'blue', oxygen: 'yellow', geneedit: 'black' };
function moment(m) { queue.push(m); next(); }
function next() {
  if (document.querySelector('dialog[open]') || !queue.length) return; const m = queue.shift(), big = innerHeight > 700, does = (k) => (KINDS[k].here ? `${KINDS[k].here}.` : `${DEEDS[KINDS[k].type === 'Deed' ? KINDS[k].deed || R.deedOf({ k }) : R.deedOf({ k })].n} when it is swapped out, and links with its own sign.`);
  const list = m.finds ? m.finds.map((id) => { const F = FINDS[id]; return { pic: `<span class="pin ${Kit.tint(KINDS[F.art] ? F.art : 'bubble')}">${art(F.art)}</span>`, h: F.n, t: `<b>${F.t}.</b>`, v: F.line, go: `Take ${low(F.n)}` }; }) : m.rows ? m.rows.map((c, i) => ({ pic: Kit.plate(c, big ? 74 : 60), k: m.why[i], h: KINDS[c.k].n, t: does(c.k), go: `Take ${low(KINDS[c.k].n)}` })) : m.cards ? m.cards.map((c) => ({ pic: Kit.plate(c, big ? 74 : 60), h: KINDS[c.k].n, t: does(c.k), v: KINDS[c.k].line, go: `Take ${low(KINDS[c.k].n)}` })) : null;
  let at = 0; const ink = m.ink || (m.finds ? 'paper' : m.rows ? 'yellow' : m.cards ? (m.stage ? 'black' : 'blue') : m.icon === 'comet' ? 'red' : INKS[m.art] || 'paper'), d = el(`<dialog class="full moment ${m.scene ? 'is-' + m.scene : ''} on-${ink}" tabindex="-1" autofocus aria-label="${m.h}"></dialog>`);
  const head = `<header><h1 class="h t1">${m.h}</h1>${list ? `<p>${m.t}</p>` : ''}</header>`;
  const draw = () => { d.innerHTML = list ? `${head}<div class="picks">${list.map((x, i) => `<button data-at="${i}" aria-pressed="${i === at}">${x.pic}<span>${x.k ? `<small>${x.k}</small>` : ''}<b class="h t3">${x.h}</b><span>${x.t}</span>${x.v ? `<em>${x.v}</em>` : ''}</span></button>`).join('')}</div>${Kit.foot(m.rows ? { back: 'No, thanks', backData: 'data-i="-1"', go: list[at].go, small: 'it lies on top of the deck', data: `data-i="${at}"` } : { back: '', backData: 'hidden', go: list[at].go, data: `data-i="${at}"` })}`
    : `${m.scene === 'cover' ? `<div class="cover">${cellOf(['F', 'T'], big ? 118 : 96, big ? 86 : 70)}</div>` : m.pair ? `<div class="made2"><span class="twoc">${Kit.disc({ k: m.pair[0], v: '' }, big ? 116 : 92)}${Kit.disc({ k: m.pair[1], v: '' }, big ? 116 : 92)}</span><span class="n n2">=</span>${Kit.disc({ k: m.art, v: '' }, big ? 210 : 160)}</div>` : `<div class="made2 ${KINDS[m.art] ? Kit.tint(m.art) : ''}">${m.icon ? glyph(m.icon) : art(m.art)}</div>`}${head}<div class="say"><p>${m.t}</p>${m.small ? `<p class="v">${m.small}</p>` : ''}</div>${m.two ? `<div class="twofoot"><button data-i="1"><b class="h">${m.two[1]}</b></button><button class="begin" data-i="0"><b class="h">${m.two[0]}</b></button></div>` : Kit.foot({ back: '', backData: 'hidden', go: m.b || 'Turn the page', data: 'data-i=""' })}`; };
  draw(); const born = performance.now(); d.addEventListener('cancel', (e) => (list || m.two) && e.preventDefault()); d.onclose = () => { d.remove(); m.then?.(d.returnValue); next(); };
  d.onclick = (e) => { const b = e.target.closest('button'); if (!b || performance.now() - born < 300) return; if (b.dataset.at) { at = +b.dataset.at; return draw(); } d.close(b.dataset.i || ''); }; document.body.append(d); d.showModal(); d.focus(); }
// ── a slip between the pages, gone by itself: over the line of news, and never over what you are about to tap ──
const toasts = el('<div class="toasts" aria-live="polite"></div>'); document.body.append(toasts);
const waiting = []; let showing = 0;                                     // one at a time, so they never cover more than one line
function toast(t) { waiting.push(t); if (waiting.length > 4) waiting.shift(); if (!showing) nextToast(); }
function nextToast() { const t = waiting.shift(); if (!t) { showing = 0; return; }
  const n = el(`<button class="toast">${glyph(t.icon)}<span><b>${t.h}</b><small>${t.t}</small></span></button>`), sit = () => { if (document.querySelector('.p-end,.p-sure')?.checkVisibility()) return gone(); const r = document.querySelector('.play:not([hidden]) .strip')?.getBoundingClientRect(); toasts.style.top = r?.height ? `${r.top + r.height / 2 - n.offsetHeight / 2}px` : '8px'; }, still = setInterval(sit, 150),
    gone = () => { clearInterval(still); clearTimeout(showing); n.remove(); nextToast(); };
  n.onclick = gone; toasts.append(n); sit(); showing = setTimeout(gone, waiting.length ? 1900 : 3000); }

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
  moment(l.age ? { rows: l.cards, why: l.why, h: `Age ${l.age}`, t: l.two ? 'Short ages leave room for one more. Which one?' : `It gets harder out there, and the ${LAYERS[l.l].id} has changed. Which change stays? Its card lies on top of the deck.`, then } : { cards: l.cards, stage: l.stage, h: l.stage ? `${R.STAGES[S.G.stage].n}: a gift` : 'It leaves something behind', t: l.stage ? 'The cell has grown up a little. Choose a card. It lies on top of the deck.' : 'Choose one. It joins your deck.', then }); }

// The cell has grown up a stage: a line at the top. What is new on the table is pointed out where it is.
function grew(list) { const n = (k) => list.filter((i) => R.STAGES[i].gives === k).length, p = n('place'), f = n('gift'); toast({ icon: 'cell', h: R.STAGES[list.at(-1)].n, t: [p && `It has ${p > 1 ? `${p} more places` : 'one more place'}${f ? `, and gets ${f > 1 ? `${f} gifts` : 'a gift'}` : ''}.`, !p && f && 'It gets a gift.', n('grow') && 'Everything in it grows by 3.', ...waits()].filter(Boolean).join(' ') }); }
// what you did left a card for the layer that comes next
const waits = () => (S.G?.left || []).splice(0).filter(() => S.M.runs || S.G.stage > 1).filter((x) => x.why !== 'It stood in place').slice(0, 1).map((x) => (S.G.lay[x.l + 1].open ? `${x.why}: the ${LAYERS[x.l + 1].id} gets ${low(KINDS[x.k].n)}.` : `${x.why}: ${low(KINDS[x.k].n)} for the ${LAYERS[x.l + 1].id} to come.`));
const board = table(app, S, { grew, depth, keep, moment, toast, wake, over, age, page: (p) => { board.hide(); view.open(p); }, loot, find });
const view = pages(app, S, { depth, keep, begin, over, back: () => { view.hide(); board.show(); }, async jump(k) {
  const mine = 'evolution-idle:guide-mine'; if (k === 'back') { const t = JSON.parse(localStorage.getItem(mine)); localStorage.removeItem(mine); S.M = t.M; S.G = t.v === V ? R.mend(t.G) : null; }
  else { if (!localStorage.getItem(mine)) localStorage.setItem(mine, JSON.stringify({ v: V, M: S.M, G: S.G })); S.G = null; S.M = k === 'fresh' ? Me.newMeta() : (await import('../../../play/ui/later.js?v=f93af39')).LATER[k](); }
  keep(); board.reset(); if (S.G) { view.hide(); board.show(); } else view.open('life'); } });
addEventListener('visibilitychange', () => document.hidden && keep());

if (S.G) { board.show(); if (S.G.ask) wake(); if (S.G.loot) loot(S.G.loot); if (S.G.find) find(S.G.find); }
else if (old) moment({ art: 'bones', h: 'The rules have changed', t: 'Actions use their cards up now, parts link into chains, and the first creature takes about a week. Your save is from before that.', small: 'A new life shows it all from the start. If you keep what you have, the run you were in is over.', two: ['Start a new life', 'Keep what I have'], then: (i) => { if (i === '1') return keep(), view.open('life'); S.M = Me.newMeta(); first(); } });
else if (!S.M.runs) first();
else view.open('life');
function first() { begin(); moment({ art: 'bubble', scene: 'cover', h: 'You are life', t: 'At the moment that means one cell, some warm water, and four kinds of card. It will get out of hand.', small: 'Grow as far as you can. When a life slows down, you start over, and what you have learned stays.', b: 'Begin', then: () => board.render() }); }

// a situation from the contents: tap the way there, as a player would
if (see) { document.title = `${see.n} · a field guide`; for (const q0 of see.taps || []) { const q = q0.replace(/\{(\w+)\}/g, (_, k) => shown.at[k]); await new Promise((ok) => setTimeout(ok, 170)); const n = document.querySelector(q); if (n) n.click(); else console.warn('Nothing to tap:', q); await new Promise((ok) => setTimeout(ok, 330)); } }
