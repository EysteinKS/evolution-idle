// Checks of the rules of a run: many random moves against what must always hold, and one check per agreed rule.
import { readFileSync } from 'node:fs';
import * as R from './rules/run.js'; import * as Me from './rules/meta.js'; import * as T from './rules/tree.js'; import { KINDS, WORLD, WATERS } from './rules/cards.js';
const clone = (o) => JSON.parse(JSON.stringify(o));
export function rules() {
  let bad = 0; const said = new Set(), no = (t, x = '') => { bad++; if (!said.has(t)) { said.add(t); console.log('✗', t, x); } }, is = (ok, t, x) => { if (!ok) no(t, x); };
  let z = 7; const rnd = () => ((z = (z * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), any = (a) => a[Math.floor(rnd() * a.length)];
  // knowledge at different points: nothing, a random part of the trees, everything
  const metas = [Me.newMeta()]; for (const share of [0.15, 0.4, 0.8, 1]) { const M = Me.newMeta(); for (const c of Me.CURS) { M.cur[c] = 1e12; M.earned[c] = 1e12; } M.reached = 3; for (const q of Me.GOALS) M.goals[q.id] = 1; for (let go = 1; go;) { go = 0; for (const t of T.TREES) for (const n of t.nodes) if (T.stateOf(M, n) === 'can' && rnd() < share) go += T.buy(M, n, n.max); if (share < 1) break; }
    for (const l of [1, 2]) { const u = Me.unlocked(M, l); M['deck' + l] = {}; for (let i = 0; i < Me.seedRoom(M, l) && i < u.length; i++) M['deck' + l][u[i]] = 1; } metas.push(M); }
  { const M = metas.at(-1), left = Object.values(T.NODE).filter((n) => T.levelOf(M, n.id) < n.max && !n.or); is(!left.length, 'nodes that can never be bought', left.map((n) => n.id).join(' ')); for (const n of Object.values(T.NODE)) if (n.or && !T.hasKey?.(M, 'both')) is(true, 'or'); }

  const sound = (G, where) => {
    is(Number.isFinite(G.energy) && G.energy >= 0, 'energy is a number and never negative', `${where} ${G.energy}`); const e = R.earn(G); is(Number.isFinite(e.total) && e.total >= 0, 'income is a number', where);
    const all = G.lay.flatMap((L) => [...L.deck, ...L.disc, ...L.held, ...L.board.filter(Boolean)]).concat(G.hand?.cards || [], G.row.flatMap((w) => w.fed)), ids = new Set(all.map((c) => c.id)); is(ids.size === all.length, 'no card is in two places', where);
    for (const c of all) { is(Number.isInteger(c.v) && c.v >= 1, 'numbers are whole and at least one', `${where} ${c.k} ${c.v}`); is(KINDS[c.k], 'every card has a kind', `${where} ${c.k}`); }
    G.lay.forEach((L, l) => { for (const c of [...L.deck, ...L.disc, ...L.held, ...L.board.filter(Boolean)]) is(KINDS[c.k].l === l, 'cards stay in their layer', `${where} ${c.k} in ${l}`); for (const c of L.board) if (c) is(c.p <= R.maxDots(G, l), 'dots have a limit', `${where} ${c.p}`); });
    is(JSON.stringify(clone(G)) === JSON.stringify(G), 'a run can be saved', where); };

  let plays = 0, previews = 0;
  for (let q = 0; q < 60; q++) {
    const M = clone(metas[q % metas.length]); M.chal = q % 3 === 2 ? Me.CHALLENGES[q % Me.CHALLENGES.length].id : null; if (M.chal) for (const t of Me.treasures(M)) M.world[t] = 'hungry';
    const G = R.newRun(M, q * 31 + 1, Object.keys(WATERS)[(q * 7) % 9]), chal = M.chal, name = `meta ${q % metas.length}${chal ? ' ' + chal : ''}`; is(G.lay[0].board.filter(Boolean).length >= 1, 'a cell begins with something in it', name);
    for (let turn = 0; turn < 26 && !G.over; turn++) {
      for (let d = 0; d < 14; d++) {
        const l = any([0, 1, 2]); if (!R.canDraw(G, l)) continue; const p = R.price(G, l), en = G.energy, wait = R.waiting(G, l); if (!R.draw(G, l)) { is(G.energy === en, 'an empty deck costs nothing', name); continue; } is(G.energy === en - p, 'a draw costs what it says', name);
        is(G.hand.cards.length <= wait, 'a hand comes from the deck', name); if (R.canAgain(G) && rnd() < 0.3) { const n = G.hand.cards.length; R.again(G); is(G.hand?.cards.length, 'another hand is a hand', `${name} ${n}`); if (!G.hand) continue; }
        const i = Math.floor(rnd() * G.hand.cards.length), opts = R.places(G, i); is(opts.length > 0, 'every card has something to do', `${name} ${G.hand.cards[i].k}`);
        for (const o of opts) { const H = clone(G); H.still = true; H.log = []; R.play(H, clone(M), i, o); sound(H, `${name} preview ${o.to}`); previews++; }
        const o = any(opts), floor = R.size(G, l), inc = R.earn(G).total, k = G.hand.cards[i], v = k.v, sent = G.lay[l].sent, H = clone(G); H.still = true; R.play(H, clone(M), i, o); const b = o.i !== undefined && G.lay[l].board[o.i]; if (o.to === 'rise') is(b.p >= R.SETTLED && R.riseCost(G, l) <= G.energy, 'only settled parts go up, and the second one costs energy', name);
        const w = o.id && clone(G.row.find((x) => x.id === o.id)); G.log = []; R.play(G, M, i, o); plays++; sound(G, `${name} ${o.to}`);
        if (['slot', 'rise', 'merge', 'feed', 'lay'].includes(o.to)) is(R.earn(H).total === R.earn(G).total, 'the preview tells the truth', `${name} ${o.to} ${R.earn(H).total} ${R.earn(G).total}`);
        if (['merge', 'feed', 'lay', 'quit', 'down'].includes(o.to)) is(R.size(G, l) >= R.FLOOR[l], 'the deck never gets smaller than its floor', `${name} ${o.to} ${R.size(G, l)}`);
        if (o.to === 'rise') is(G.lay[l].sent > sent, 'sending up counts', name); if (o.to === 'feed' && k.k !== 'parasite') is(G.row.find((x) => x.id === o.id)?.v === w.v + v, 'a fed enemy grows by the card', name);
        if (o.to === 'hold') { if (G.hand) R.skip(G); }
        if (G.loot) R.takeLoot(G, any([0, 1, 2])); if (G.ask) { const a = G.ask; is(a.options.length > 0, 'there is always a way to wake up', name); const start = G.lay[a.l].deck.slice(0, 2).map((c) => c.id); R.settle(G, any(a.options), start, a.two ? any(a.options) : null); is(G.lay[a.l].board.filter(Boolean).length === Math.min(2, start.length), 'you choose what it begins with', name); sound(G, name + ' wakes'); }
        Me.checkGoals(G, M); if (G.over) break; }
      const e = R.earn(G).total, en = G.energy; if (R.endTurn(G)) { if (!chal && G.water !== 'vents') is(G.energy >= en, 'nothing takes energy when a turn ends', name); sound(G, name + ' next turn'); } }
    if (chal !== 'comet') is(!G.over, 'nothing ends a run but you', name);
    const known = Object.keys(M.known).length, runs = M.runs, cur = clone(M.cur), f = Me.finish(G, M); is(M.runs === runs + 1 && Object.keys(M.known).length === known, 'knowledge survives a run', name); for (const c of Me.CURS) is(Number.isFinite(M.cur[c]) && M.cur[c] >= cur[c], 'a run only ever adds', `${name} ${c}`); is(!!f.fossil === !!G.way, 'every creature leaves a fossil', name); is(clone(M) && JSON.stringify(clone(M)) === JSON.stringify(M), 'knowledge can be saved', name); }

  // one check per agreed rule that random play may miss
  const G = R.newRun(Me.newMeta(), 5), M = Me.newMeta();
  { const before = R.waiting(G, 0); R.draw(G, 0); is(G.hand.cards.length === 3, 'D2: draw three'); const disc = G.lay[0].disc.length; R.play(G, M, 0, { to: 'act' }); is(!G.hand && G.lay[0].disc.length >= disc + 3 - 0 && R.waiting(G, 0) >= before, 'D2: play one, the rest go to the discard pile'); }
  { const p = R.price(G, 0); G.energy = 1e6; const q = []; for (let i = 0; i < 4; i++) { q.push(R.price(G, 0)); R.draw(G, 0); R.skip(G); } is(q.every((x, i) => !i || x > q[i - 1]), 'I6: as many draws as you can pay for, each dearer', q.join()); }
  { const H = R.newRun(Me.newMeta(), 9); H.energy = 1e9; H.row = [{ id: 900, k: 'hungry', z: 0, v: 5, fed: [], help: 'B', gift: 'bubble' }]; R.draw(H, 0); const c = H.hand.cards[0], v = c.v; R.play(H, M, 0, { to: 'feed', id: 900 }); const w = H.row[0]; is(w.v === 5 + v && w.fed[0].id === c.id, 'D16: feeding makes it stronger and keeps the card'); R.endTurn(H); R.draw(H, 0); H.hand.cards[0].v = w.v + 1; const u = H.hand.cards[0], uv = u.v; R.play(H, M, 0, { to: 'meet', id: 900 }); is(u.v > uv + 2 && H.lay[0].disc.some((x) => x.id === c.id && x.v > v), 'D16: beating a fed enemy makes the winner stronger, and the card comes back'); }
  { const H = R.newRun(Me.newMeta(), 11); const b = H.lay[0].board.find(Boolean), i = H.lay[0].board.indexOf(b); b.k = 'enzyme'; b.p = 4; R.draw(H, 0); const en = H.energy; R.play(H, M, 0, { to: 'push', i }); is(H.energy > en && H.lay[0].disc.some((x) => x.id === b.id), 'D12: a part does its deed on the way out, and returns to the deck'); }
  { // going up: the first part each turn is free, the next one costs, and family counts
    const H = R.newRun(Me.newMeta(), 21); H.energy = 1e9; H.lay[0].board = ['enzyme', 'enzyme', 'enzyme', 'bubble', null].map((k, i) => k && { id: 800 + i, k, v: 5, p: 3 }); H.lay[0].deck = Array.from({ length: 20 }, (_, i) => ({ id: 850 + i, k: 'gene', v: 2, p: 0 }));
    is(R.family(H, 0, H.lay[0].board[0]) === 2 * R.PACE.family && R.family(H, 0, H.lay[0].board[3]) === 0, 'family counts the other parts in its suit'); is(R.riseCost(H, 0) === 0, 'the first part up is free');
    const go = () => { R.draw(H, 0); const i = H.lay[0].board.findIndex((b) => b && R.ready(H, 0, b)), en = H.energy, cost = R.riseCost(H, 0); R.play(H, M, 0, { to: 'rise', i }); return [cost, en - H.energy]; }; const a = go(), b = go(), c = go();
    is(a[1] === 0, 'the first part up costs nothing', a); is(b[0] > 0 && b[1] === b[0], 'the second costs what it said', b); is(c[1] > b[1], 'the third costs more', `${b} ${c}`); H.energy = 0; H.lay[0].deck.push({ id: 900, k: 'gene', v: 2, p: 0 }); is(!H.lay[0].board.some((x) => x && R.canRise(H, 0, x)), 'no energy, no extra part up'); }
  { const H = R.newRun(Me.newMeta(), 22); H.lay[0].gift = 1; H.free = 0; is(R.price(H, 0) === 0, 'a gift draw is free'); R.draw(H, 0); R.skip(H); is(R.price(H, 0) > 0, 'and there is only one'); }
  for (const w of Object.keys(WATERS)) { const H = R.newRun(Me.newMeta(), 31, w); is(H.lay[0].board.length === (w === 'salt' || w === 'mud' ? 4 : 5) && H.free === (w === 'vents' ? 3 : 1) && H.len === (w === 'rain' ? 4 : 6), 'each water does what it says', w); }
  { const N = Me.newMeta(); is(Me.waterOf(N) === 'sea', 'the first run begins in the open sea'); N.runs = 6; N.last = 'ice'; const o = Me.offer(N); is(o.length === 3 && new Set(o).size === 3 && !o.includes('ice'), 'three waters to choose from, never the last one', o); N.water = o[2]; is(Me.waterOf(N) === o[2] && R.newRun(N, 1).water === o[2], 'the chosen water is where the run begins'); N.water = 'ice'; is(Me.waterOf(N) === o[0], 'a water that is not offered cannot be chosen'); }
  { const N = Me.newMeta(), tree = T.TREES[0]; N.cur.genes = 300; const d = T.buySmall(N, tree); is(N.cur.genes === 300 && !Object.keys(N.lv).length, 'counting the small steps buys nothing'); const r = T.buySmall(N, tree, true); is(r.times === d.times && r.n === d.n && N.cur.genes === 300 - r.n && r.times > 4, 'buying all small steps costs what it said', JSON.stringify([d, r])); is(Object.keys(N.lv).every((id) => T.NODE[id].kind === 'small' && !T.NODE[id].or), 'and leaves cards, rules and either-ors alone'); is(!tree.nodes.some((n) => n.kind === 'small' && !n.or && n.cur === tree.cur && T.stateOf(N, n) === 'can'), 'until nothing small is left to pay for'); }
  { const A = T.NODE, pair = Object.values(A).find((n) => n.or), N = Me.newMeta(); for (const c of Me.CURS) N.cur[c] = 1e12; for (const q of Me.GOALS) N.goals[q.id] = 1; const other = A[pair.or]; N.lv[pair.id] = 1; is(T.stateOf(N, other) === 'shut', 'T4: buying one side shuts the other', other.id); }
  for (const f of ['cards', 'tree', 'run', 'meta', 'habit']) { const s = readFileSync(new URL(`rules/${f}.js`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, ''); is(!/Date|performance|setTimeout|setInterval|Math\.random|document|window/.test(s), 'I5: the rules know no clock, no chance of their own and no screen', f); }
  console.log(`${plays} random plays and ${previews} previews checked`); return bad; }
