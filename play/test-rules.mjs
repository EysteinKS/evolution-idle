// Random lives against what must always hold, and one check for each rule that is easy to break. Called by test.mjs.
import * as R from './rules/life.js'; import * as Me from './rules/meta.js'; import * as T from './rules/tree.js';
import { KINDS, IDEAS, WAYS, WATERS, ACTS, FAMS, ON, face } from './rules/cards.js';
const clone = (o) => JSON.parse(JSON.stringify(o));

// what a player may know: nothing, a part of the trees, or all of them
export function metas() { const out = [Me.newMeta()]; let z = 11; const rnd = () => ((z = (z * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  for (const share of [0.2, 0.5, 1]) { const M = Me.newMeta(); M.runs = 9; M.reached = 3; M.sing = share === 1 ? 1 : 0; for (const c of Me.CURS) M.cur[c] = 1e12; for (const g of Me.GOALS) M.goals[g.id] = 1;
    for (let go = 1; go;) { go = 0; for (const n of Object.values(T.NODE)) if ((share === 1 || (n.deny ??= rnd()) < share) && T.buy(M, n, 99)) go = 1; }
    for (const n of Object.values(T.NODE)) delete n.deny; for (const l of [1, 2]) for (const k of Me.waitKinds(M, l)) if (Me.deckCount(M['deck' + l]) < Me.seedRoom(M, l)) M['deck' + l][k] = 1; for (const w of Me.treasures(M)) M.world[w] = 'thief'; Me.tidy(M); out.push(M); } return out; }

export function rules(lives = 48) {
  let bad = 0; const said = new Set(), is = (ok, t, x = '') => { if (ok) return; bad++; if (!said.has(t)) { said.add(t); console.log('✗', t, x); } };
  let z = 7; const rnd = () => ((z = (z * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), any = (a) => a[Math.floor(rnd() * a.length)];
  const Ms = metas(), left = Object.values(T.NODE).filter((n) => !n.or && T.levelOf(Ms.at(-1), n.id) < n.max); is(!left.length, 'every node can be bought in the end', left.map((n) => n.id).join(' '));

  const pile = (G, l) => { const L = [G.cell, G.body, G.town][l]; return [...L.hand, ...L.deck, ...L.disc]; };
  const sound = (G, at) => {
    const cards = [0, 1, 2].flatMap((l) => pile(G, l)), all = [...cards, ...G.cell.ring.filter(Boolean), ...Object.values(G.body.on_).filter(Boolean), ...G.town.works.filter(Boolean), ...Object.values(G.cell.acts).filter(Boolean)];
    is(all.every((c) => Number.isInteger(c.v) && c.v >= 0 && (c.f === 'virus' || c.f === 'lodger' || KINDS[face(c.f, 0)])), 'every card is a kind with a whole number', at); is(Number.isFinite(G.food) && G.food >= 0, 'food is never below nothing', `${at} ${G.food}`);
    is(new Set(cards.map((c) => c.id)).size === cards.length, 'no card is in two places', at); is(G.row.length <= 4, 'four places out there', `${at} ${G.row.length}`); is(G.cell.ring.length <= R.ROOM, 'the cell has at most seven places', at);
    is(G.town.kept.length <= R.SLOTS, 'three ideas at most', at); if (G.town.on) { is(R.idle(G) >= 0, 'nobody works in two houses', at); is(G.town.works.every((w) => !w || w.at <= R.room(G, w)), 'nobody works where there is no room', at); }
    is(G.at === 0 || G.turn % R.GEN === 0, 'the creature has its turn after every third turn', at); is(G.at !== 2 || G.turn % R.AGE === 0, 'the society after every ninth', at); };

  // one random move, with the promises of the screens checked against what happens
  const move = (G, at) => {
    if (G.gift) return R.takeGift(G, Math.floor(rnd() * (G.gift.length + 1)) - 1);
    if (G.at === 0) { const opts = G.cell.hand.flatMap((_, h) => R.targets(G).flatMap((t) => R.choices(G, h, t)).map((t) => [h, t])), r = rnd(); if (opts.length && r < 0.62) { const [h, t] = any(opts), x = R.tell(G, h, t), c = G.cell.hand[h], n = pile(G, 0).length, H = R.play(G, h, t), old = t.to === 'cell' && G.cell.ring[t.i];
        is(H.food >= G.food, 'a card costs nothing', `${at} ${t.to}`); is((t.to === 'meet' && G.row.find((w) => w.id === t.id).k === 'river') || !H.cell.hand.some((_, i) => R.targets(H).some((q) => R.ok(H, i, q))), 'one card from every hand', at); if (R.mine(old) && c.f !== 'virus') is(pile(H, 0).length >= n, 'a card on a part gives one back', `${at} ${n} ${pile(H, 0).length}`); if (x.now !== undefined && t.to === 'cell' && H.cell.ring[t.i] && R.mine(old)) is(H.cell.ring[t.i].v === x.now, 'a part is as strong as it said', `${at} ${x.now} ${H.cell.ring[t.i].v}`); return H; }
      if (r < 0.7 && R.canDraw(G)) { const p = R.handPrice(G), H = R.newHand(G); is(H.food === G.food - p, 'a new hand costs what it says', at); is(H.cell.hand.length > 0, 'a new hand is a hand', at); return H; }
      const x = R.ahead(G), H = R.endTurn(G); is(H.over || H.food >= 0, 'the turn ends', at); if (!H.over && H.at === 0 && G.chal !== 'poor') is(H.food === x.G.food, 'the turn ends with the food it said', `${at} ${x.G.food} ${H.food}`); return H; }
    if (G.at === 1) { const up = R.goesUp(G, 0); if (R.upLeft(G, 0) > 0 && up.length > 1 && rnd() < 0.8) { const i = any(up), p = G.cell.ring[i], H = R.sendUp(G, i), v = R.rises(G, 0, p).v, q = (G.body.on ? H.body.hand : H.body.deck).at(-1); is(q.f === p.f && q.v === v && KINDS[face(q.f, 1)].s === KINDS[face(p.f, 0)].s, 'who goes up keeps the sign', `${at} ${p.f}`); return H; }
      if (R.wakes(G, 1)) { const l = R.ways(G); is(l.length > 0, 'there is always a way to live', at); return R.wake(G, any(l)); } if (!G.body.on) return R.settle(G);
      if (G.body.hand.length && !G.body.played) { const h = Math.floor(rnd() * G.body.hand.length), p = any(ON), y = R.born(G, h, p, false), H = R.grow(G, h, p, false); is(H.body.on_[p].v === y.v, 'the young one is as strong as it said', `${at} ${y.v} ${H.body.on_[p].v}`); return H; }
      const x = R.preview(G), H = R.generation(G); if (!H.over) is(H.last.good === x.good && H.last.fed === x.fed, 'the generation goes as it said', at); return H; }
    if (!G.town.on) { const l = R.goesUp(G, 1); if (G.body.on && R.upLeft(G, 1) > 0 && l.length > 1) return R.lift(G, any(l)); if (R.wakes(G, 2)) { const p = R.paths(G); is(p.length > 0, 'there is always a kind of town', at); return R.wakeTown(G, any(p)); } return R.rule(G); }
    if (G.town.offer) return R.keep(G, any(G.town.offer), Math.floor(rnd() * 3)); if (G.town.hand.length && !G.town.played && rnd() < 0.8) return R.build(G, Math.floor(rnd() * G.town.hand.length), Math.floor(rnd() * G.town.works.length), rnd() < 0.5);
    for (let i = 0; i < 6; i++) G = R.staff(G, Math.floor(rnd() * G.town.works.length), rnd() < 0.7 ? 1 : -1); return R.rule(G); };

  let moves = 0, woke = 0, towns = 0, ends = {}; const waters = Object.keys(WATERS);
  for (let q = 0; q < lives; q++) { const M = clone(Ms[q % Ms.length]); if (q % 3 === 2 && M.runs) M.chal = { id: Me.CHALLENGES[q % Me.CHALLENGES.length].id, rank: 1 + (q % 3) }; M.water = waters[q % waters.length];
    let G = Me.newLife(M, q * 37 + 5); G.water = waters[q % waters.length]; if (q % 4 === 3) { G.food = 5000; for (const c of [...G.cell.ring.filter(Boolean), ...pile(G, 0)]) { c.v += 60; c.m = c.v; } }
    const about = `life ${q}, ${G.water}${G.chal ? ', ' + G.chal : ''}`; for (let n = 0; n < 420 && !G.over; n++) { const before = JSON.stringify(G, (k, v) => (k === 'S' ? undefined : v)), at = `${about}, turn ${G.turn}, layer ${G.at}`, z0 = z, H = move(G, at); moves++; is(JSON.stringify(G, (k, v) => (k === 'S' ? undefined : v)) === before, 'looking and playing leave the old state alone', at); if (n % 9 === 0) { z = z0; is(JSON.stringify(move(clone(G), at)) === JSON.stringify(clone(H)), 'a saved life goes on the same way', at); } G = H; sound(G, at); }
    if (G.body.on) woke++; if (G.town.on) towns++; if (G.over) ends[G.over.h] = (ends[G.over.h] || 0) + 1;
    // however it ends, also when you end it yourself, it pays into the tree of every layer it reached, and nothing else is kept
    const N = clone(M), had = N.runs, cur = { ...N.cur }, f = Me.finish(clone(G), N); is(N.runs === had + 1 && Me.CURS.every((c) => Number.isFinite(f.pay[c]) && f.pay[c] >= 0 && N.cur[c] >= cur[c]), 'every life pays', about); is(f.pay.genes > 0 || G.got[0] < 9, 'a life pays genes', about); is(!!f.fossil === G.body.on, 'every creature leaves a fossil', about); is(JSON.stringify(N.lv) === JSON.stringify(M.lv), 'what was bought stays', about); }
  is(woke > lives / 8, 'some of them wake a creature', woke); is(towns > 0, 'some of them found a town', towns);

  // the great ones: seen nine turns ahead, and the last idea ends it well
  { let G = R.start({ seed: 3, acts: ['guard'] }), seen = 0; for (let n = 0; n < 400 && G.turn < 28 && !G.over; n++) { for (const p of G.cell.ring) if (R.mine(p)) { p.v = p.m = 900; } G = G.at === 0 ? R.endTurn(G) : G.at === 1 ? (R.wakes(G, 1) ? R.wake(G, R.ways(G)[0]) : R.settle(G)) : G.gift ? R.takeGift(G, -1) : R.rule(G); seen = G.row.find((w) => ['cold', 'air', 'comet'].includes(w.k)) ? 1 : 0; } is(seen, 'the great ones are seen nine turns ahead', `turn ${G.turn}`); }
  for (const f of FAMS) is(new Set([0, 1, 2].map((l) => KINDS[face(f, l)].s)).size === 1, 'a card has one sign on all three faces', f);
  is(Object.keys(WAYS).length === 4 && Object.keys(ACTS).length === 4 && Object.keys(IDEAS).length >= 10, 'four ways, four corners, many ideas');
  console.log(`${lives} random lives, ${moves} moves, ${woke} creatures, ${towns} towns.`, Object.entries(ends).map(([k, n]) => `${n} ${k}`).join(', ')); return bad;
}
