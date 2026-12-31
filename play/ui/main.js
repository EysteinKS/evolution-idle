// Starts the game, keeps the save, and decides which page is up.
import * as R from '../rules/life.js?v=f18329e'; import * as Me from '../rules/meta.js?v=f18329e'; import { KINDS, face } from '../rules/cards.js?v=f18329e';
import * as D from './draw.js?v=f18329e'; import { art, glyph } from './art.js?v=f18329e'; import { table } from './table.js?v=f18329e'; import { pages } from './pages.js?v=f18329e'; import { $, el, load, save, many, low, coin, KEY, MINE, OLD } from './util.js?v=f18329e'; import * as Kit from './kit.js?v=f18329e'; import * as Mo from './motion.js?v=f18329e'; import { arrive } from './moments.js?v=f18329e';

const query = new URLSearchParams(location.search), app = $('#app'), V = 3; if (query.get('pace')) Mo.pace(+query.get('pace'));      // ?pace=0.25 is quarter speed
const was = load(), S = was?.v === V ? was : { v: V, M: Me.newMeta(), G: null }, keep = () => save({ v: V, M: S.M, G: S.G });
const fit = () => { const c = document.documentElement.classList; c.toggle('tall', innerHeight > 700); c.toggle('squat', innerHeight < 600); }; fit(); addEventListener('resize', fit);
// The rules were different before. What you had earned is yours again, to spend on what there is now.
let refund = null; if (was && was.v !== V) { try { localStorage.setItem(OLD, localStorage.getItem(KEY)); } catch { /* no room for it */ } const e = was.M?.earned; if (e && Me.CURS.some((c) => e[c] > 0)) { refund = Me.CURS.map((c) => { S.M.cur[c] = S.M.earned[c] = Math.floor(e[c]) || 0; return S.M.cur[c] && coin(S.M.cur[c], c); }).filter(Boolean); S.M.reached = Math.min(2, was.M.reached || 0); } }

// ── moments: a page of their own, one at a time ──
const queue = [], next = () => { if (document.querySelector('dialog[open]') || !queue.length) return; const m = queue.shift(), at0 = Mo.moves() ? Mo.left(m.due) : 0, big = innerHeight > 700, d = el(`<dialog class="full moment ${m.scene ? 'is-' + m.scene : ''} on-${m.ink || 'paper'}" tabindex="-1" autofocus aria-label="${m.h}"></dialog>`);
  d.innerHTML = `${m.scene === 'cover' ? '<div class="cover"></div>' : m.pair ? `<div class="made2"><span class="twoc">${Kit.disc(m.pair[0], big ? 116 : 92)}${Kit.disc(m.pair[1], big ? 116 : 92)}</span><span class="n n2">=</span>${Kit.disc(m.art, big ? 210 : 160)}</div>` : `<div class="made2">${art(m.art)}</div>`}<header><h1 class="h t1">${m.h}</h1></header><div class="say"><p>${m.t}</p>${m.small ? `<p class="v">${m.small}</p>` : ''}</div>${Kit.foot({ back: '', backData: 'hidden', go: m.b || 'Go on' })}`;
  let born = Infinity; Mo.step(at0, () => { born = performance.now(); }); d.onclose = () => { d.going ? d.going() : d.remove(); m.then?.(); next(); };
  d.onclick = (e) => { if (!d.open || !e.target.closest('button') || performance.now() - born < 120) return; if (Mo.moves()) d.going = () => { d.style.cssText = 'display:flex;position:absolute;inset:0 0 auto'; Mo.shut(d, m.pair ? m.from : null); }; d.close(); }; document.body.append(d); d.showModal(); d.focus();
  if (m.scene === 'cover') { const c = $('.cover', d), G = Me.newLife(Me.newMeta(), 5); D.P.stage(c, { ...D.cell(() => G.cell.ring), fps: 6 }); }
  arrive(d, { kind: m.scene === 'cover' ? 'cover' : m.pair ? 'pair' : 'one', from: m.from, at: at0 }); };
const moment = (m) => { m.due = performance.now() + Mo.real(m.at || 0); queue.push(m); next(); };

// ── a slip between the pages, gone by itself: over the line of news, and never over what you are about to tap ──
const toasts = el('<div class="toasts" aria-live="polite"></div>'); document.body.append(toasts);
const waiting = []; let showing = 0;                                     // one at a time, so they never cover more than one line
function toast(t) { waiting.push(t); if (waiting.length > 4) waiting.shift(); if (!showing) nextToast(); }
function nextToast() { const t = waiting.shift(); if (!t) { showing = 0; return; }
  const n = el(`<button class="toast" data-moves>${glyph(t.icon)}<span><b>${t.h}</b><small>${t.t}</small></span></button>`), sit = () => { if (document.querySelector('.p-end,.p-sure')?.checkVisibility()) return gone(); const r = document.querySelector('.play:not([hidden]) .striper')?.getBoundingClientRect(); toasts.style.top = r?.height ? `${r.top + r.height / 2 - n.offsetHeight / 2}px` : '8px'; }, still = setInterval(sit, 150),
    gone = () => { clearInterval(still); clearTimeout(showing); if (!n.isConnected) return; if (!n.checkVisibility()) { n.remove(); return nextToast(); } Mo.slideOff(n, '103%', '0', { ms: Mo.HIT * 1.5, then: () => { n.remove(); nextToast(); } }); };
  n.onclick = gone; toasts.append(n); sit(); Mo.slide(n, '-103%', '0'); Mo.strike($('.glyph', n), { at: 120, from: 1.8 }); showing = setTimeout(gone, waiting.length ? 1900 : 3000); }

// what is worth telling about a life
function tale(G) { const st = G.st, best = [...G.cell.ring, ...G.cell.deck, ...G.cell.hand, ...G.cell.disc].filter(R.mine).map((c) => [c, 0]).concat(Object.values(G.body.on_).filter(Boolean).map((c) => [c, 1])).sort((a, b) => b[0].v - a[0].v)[0], up = st.sent + st.sent2;
  return [many(G.turn, 'turn'), up && `${many(up, 'part')} went up`, st.wins && `${st.wins} beaten out there`, st.finds && many(st.finds, 'treasure'), G.town.had.length && many(G.town.had.length, 'idea'), best && `strongest: ${low(KINDS[face(best[0].f, best[1])].n)}`].filter(Boolean).slice(0, 5); }
const over = () => { const t = tale(S.G), o = S.G.over; S.end = { ...Me.finish(S.G, S.M), tale: t, over: o }; S.G = null; board.hide(); keep(); view.open('end'); };
// ── the phone's own back button goes one screen up, and leaves the game only from the top ──
// Going back takes the browser a moment, so a new wish waits until the last one is done.
let have = history.state?.d || 0, want = have, busy = 0;
function depth(d) { if (parent !== window) return; want = d; step(); }          // shown as a picture in another page, it leaves that page's way back alone
function step() { if (busy) return; while (have < want) history.pushState({ d: ++have }, ''); if (have > want) { busy = setTimeout(arrived, 500); history.go(want - have); } }
function arrived() { clearTimeout(busy); busy = 0; have = history.state?.d || 0; step(); }
addEventListener('popstate', (e) => { if (busy) return arrived(); const d = e.state?.d || 0, back = d < have; have = want = d; if (!back) return depth(0); if (view.shown) view.up(); else board.up(); });

function begin() { const M = S.M; M.was = { ...M.lv }; M.salt ||= 1 + Math.floor(Math.random() * 1e6); const seed = query.get('seed'); S.G = Me.newLife(M, seed ? +seed + M.runs : (Math.random() * 2 ** 31) | 0); keep(); const old = view.shown && view.lift(); view.hide(); board.reset(); board.show(); Mo.shut(old, null, { ms: Mo.PAGE, ease: Mo.IN }); }
const board = table(app, S, { keep, moment, toast, over, page: (p) => view.open(p, Mo.touched(), () => board.hide()) });
const view = pages(app, S, { depth, keep, begin, over, back: () => { const old = view.lift(); view.hide(); board.show(); Mo.shut(old, Mo.box($('.play .menu'))); }, async jump(k) {
  if (k === 'back') { const t = JSON.parse(localStorage.getItem(MINE)); localStorage.removeItem(MINE); S.M = t.M; S.G = t.G; }
  else { if (!localStorage.getItem(MINE)) localStorage.setItem(MINE, JSON.stringify({ v: V, M: S.M, G: S.G })); S.G = null; S.M = k === 'fresh' ? Me.newMeta() : (await import('./later.js?v=f18329e')).LATER[k](); }
  keep(); board.reset(); if (S.G) { view.hide(); board.show(); } else if (!S.M.runs) first(); else view.open('life'); } });
addEventListener('visibilitychange', () => { if (document.hidden) keep(); });
function first() { begin(); moment({ scene: 'cover', ink: 'blue', h: 'You are life', t: 'At the moment that means one cell, some warm water, and four kinds of card. It will get out of hand.', small: 'Grow as far as you can. Every life ends, and what you have learned stays.', b: 'Begin', then: () => board.render() }); }

// The prints have to be here before anything can be cut out of them
const cover = $('.wait'); try { await D.ready(); cover?.remove(); if (S.G) { board.reset(); board.show(); } else if (refund) { view.open('life'); moment({ art: 'bones', h: 'The rules have changed', t: `It is three games now: a cell, an animal and a town, sharing the same cards. The life you were in is over, and so are your goals and fossils. All you had earned is yours to spend again: <b>${refund.join(', ')}</b>.`, small: 'Four billion years, second edition.', b: 'Turn the page' }); keep(); } else if (!S.M.runs) first(); else view.open('life'); document.documentElement.dataset.ready = 1; }
catch (e) { console.error(e); if (cover?.isConnected) cover.innerHTML = '<div><h1 class="h t1">Nothing to see yet</h1><p>The pictures didn’t arrive. It may be the connection.</p><button onclick="location.reload()">Try again</button></div>'; else throw e; }
