// node states.mjs: lives played by the simulated player, stopped where something is worth looking at. The contents page opens them.
import * as R from '../../play/rules/run.js'; import * as Me from '../../play/rules/meta.js'; import { KINDS, WORLD, combo, isPlain } from '../../play/rules/cards.js'; import { worth, lite } from '../../play/rules/habit.js'; import { LATER } from '../../play/ui/later.js'; import { answer, shop } from '../../play/bot.mjs';
import { writeFileSync } from 'node:fs';
const clone = (o) => JSON.parse(JSON.stringify(o)), TIPS = 'act-eat,act-store,act-drift,act-copy,draw,pick,put,end,back,link,sky,paid,rise,more,plenty,meet,help,slow,mix,come,body,both,town,purse,age'.split(',');
const calm = (M) => { M.tips = Object.fromEntries(TIPS.map((t) => [t, 1])); return M; };
const only = process.argv.slice(2), skip = (n) => only.length && !only.includes(n);      // node states.mjs star comet: only these
const save = (n, M, G, at = {}) => { if (skip(n)) return; writeFileSync(new URL(`states/${n}.json`, import.meta.url), JSON.stringify({ v: 2, M, G, at })); console.log(n.padEnd(10), G ? `turn ${G.turn}, stage ${G.stage}, ${G.lay.filter((L) => L.open).length} layers` : 'between lives', JSON.stringify(at)); };
const pace = (G, M) => { Me.clock(G, M); (G.hist ??= []).push(+Me.pace(G, M).toFixed(3)); };
const best = (G, M) => { let top = -Infinity, o = null; G.hand.cards.forEach((c, i) => { for (const p of R.places(G, i)) { if (p.to === 'hold') continue; const H = lite(G); R.play(H, { known: { ...M.known }, met: {} }, i, p); const w = worth(H); if (w > top) { top = w; o = { i, o: p }; } } }); return o; };
// plays on until `want(when, G, M)` says stop. `when`: turn (nothing drawn yet), hand (cards to choose from), did (just played), end (the turn is over)
function live(M, seed, want, { last = 60, water, chal, way } = {}) {
  M = calm(clone(M)); if (chal) M.chal = chal; if (water) M.water = water; const G = R.newRun(M, seed, water); let x = seed; const r = () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), ok = (w) => want(w, G, M); delete G.grew; delete G.left; delete G.loot; delete G.due;
  const settle = () => { if (G.loot) { if (ok('loot')) return true; while (G.loot) R.takeLoot(G, 0); } if (G.find) { if (ok('find')) return true; while (G.find) R.takeFind(G, 0); } if (G.ask) { if (ok('ask')) return true; answer(G, r, way); } return false; };
  while (G.turn <= last && !G.won && !G.over) {
    if (settle()) return { G, M }; if (ok('turn')) return { G, M };
    for (let g = 0; g < 9; g++) { const ls = [2, 1, 0].filter((l) => R.canDraw(G, l)); if (!ls.length) break; const e = R.earn(G).total, l = ls.find((q) => R.price(G, q) <= Math.max(G.energy * 0.6, e * 0.45)) ?? (R.price(G, ls.at(-1)) <= G.energy * 0.6 ? ls.at(-1) : -1); if (l < 0 || !R.draw(G, l)) break;
      if (ok('hand')) return { G, M }; const o = best(G, M); if (!o) { R.skip(G); continue; } R.play(G, M, o.i, o.o); Me.checkGoals(G, M); G.prize = undefined; if (ok('did') || settle()) return { G, M }; if (G.won) return ok('won') ? { G, M } : null; }
    if (ok('last')) return { G, M }; pace(G, M); R.endTurn(G); if (G.over) return ok('over') ? { G, M } : null; }
  return null;
}
const find = (n, M, want, o = {}, at) => { if (skip(n)) return; for (let s = 1; s < 400; s++) { const got = live(M, s * 37 + 5, want, o); if (got) return save(n, got.M, got.G, at?.(got.G, got.M) || {}); } console.log('NOT FOUND', n); };
const fresh = Me.newMeta(), early = LATER[5](), mid = LATER[15](), late = LATER[47](), far = LATER[60]();
const burden = (c) => KINDS[c.k].type === 'Burden', foes = (G, l) => R.here(G, l).filter((w) => WORLD[w.k].type !== 'Ground'), full = (G, l) => G.lay[l].board.every(Boolean);
// a card and a part whose pair is special and has never been tried
const pairs = (G, M) => { for (const [i, c] of G.hand.cards.entries()) for (const [j, b] of G.lay[G.hand.l].board.entries()) if (b && !b.x && !c.x) { const r = combo(b.k, c.k); if (r && !isPlain(r) && !M.met[r] && !Object.keys(M.known).some((k) => k === [b.k, c.k].sort().join('+') || k === `${b.k}+${c.k}` || k === `${c.k}+${b.k}`)) return { hand: i, slot: j }; } return null; };
const rises = (G) => { const l = G.hand.l; for (const i of G.hand.cards.keys()) { const o = R.places(G, i).find((x) => x.to === 'rise'); if (o && !burden(G.hand.cards[i]) && R.places(G, i).some((x) => x.to === 'push' && x.i === o.i)) return { hand: i, slot: o.i }; } return null; };
const works = (G) => { for (const i of G.hand.cards.keys()) { const o = R.places(G, i).find((x) => x.to === 'act'); if (o) return { hand: i, act: o.a }; } return null; };
const meets = (G) => { const f = foes(G, G.hand.l).find((w) => !w.stuck && G.hand.cards.some((c) => R.force(G, G.hand.l, c, w) >= w.v)); if (!f) return null; const ok = G.hand.cards.map((c, i) => [R.force(G, G.hand.l, c, f) - f.v, i]).filter(([d]) => d >= 0).sort((a, b) => a[0] - b[0]); return { world: f.id, hand: ok[0][1] }; };

save('new', { ...fresh, tips: undefined }, null);
{ const M = clone(fresh), G = R.newRun(M, 7); save('first', M, G); }
find('cell', early, (w, G) => w === 'hand' && G.turn > 9 && full(G, 0) && G.lay[0].board.length > 4 && rises(G) && works(G) && foes(G, 0).length > 1 && meets(G), {}, (G) => ({ ...rises(G), ...Object.fromEntries(Object.entries(works(G)).map(([k, v]) => ['a' + k, v])), ...Object.fromEntries(Object.entries(meets(G)).map(([k, v]) => ['m' + k, v])) }));
find('pair', early, (w, G, M) => w === 'hand' && !G.hand.l && G.turn > 5 && pairs(G, M), {}, pairs);
find('gift', early, (w, G) => w === 'loot' && G.loot.stage);
find('spoils', mid, (w, G) => w === 'loot' && !G.loot.stage && !G.loot.age);
find('age', mid, (w, G) => w === 'loot' && G.loot.age && G.loot.cards.length > 2);
find('oxygen', fresh, (w, G, M) => { if (w !== 'last' || R.ageLeft(G) !== 1 && G.turn !== G.len) return false; delete M.tips.age; return true; });
find('creature', mid, (w, G) => w === 'ask' && G.ask.l === 1 && G.ask.options.length > 1);
find('society', late, (w, G) => w === 'ask' && G.ask.l === 2 && G.ask.options.length > 2);
find('idea', late, (w, G) => w === 'find');
find('body', mid, (w, G) => w === 'hand' && G.hand.l === 1 && !G.lay[2].open && full(G, 1) && rises(G) && foes(G, 1).length > 0, {}, rises);
find('town', late, (w, G) => w === 'hand' && G.hand.l === 2 && G.lay[2].board.filter(Boolean).length > 3 && G.finds?.length && foes(G, 2).length > 0, {}, (G) => ({ hand: 0, slot: G.lay[2].board.findIndex(Boolean) }));
find('three', late, (w, G) => w === 'turn' && G.lay[2].open && G.finds?.length > 1 && full(G, 0) && G.turn < 40);
find('slow', mid, (w, G, M) => w === 'turn' && G.turn > 16 && G.lay[1].open && G.peak && Me.pace(G, M) < G.peak.r * 0.9 && G.turn - G.peak.t > 3);
find('comet', late, (w, G) => w === 'last' && G.turn === 24, { chal: 'comet' });
// the last step to the singularity: a late life, moved to where one part more is enough
find('star', { ...late, sing: 0 }, (w, G) => { const at = w === 'hand' && G.hand.l === 2 && G.turn > 30 && rises(G); if (!at) return false; G.sing = 0; G.eras = 9; G.lay[2].sent = R.need(G, 2) - 1; return true; }, { last: 70 }, rises);
// everything the last life paid has been spent, so that there is something new to read about
{ const M = calm(clone(LATER[5]())); M.was = { ...M.lv }; shop(M); save('spent', M, null); }
for (const [n, M] of [['b5', early], ['b15', mid], ['b47', late], ['b60', far]]) save(n, calm(clone(M)), null);
