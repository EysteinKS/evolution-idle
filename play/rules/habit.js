// How good a position is. The simulated player uses it, and so does a cell that plays its free draws by itself.
import * as R from './run.js?v=aa88849'; import { KINDS, WORLD, pair } from './cards.js?v=aa88849';
const clone = (o) => JSON.parse(JSON.stringify(o));
export const PLAN = { inc: 5.7, en: 0.879, val: 2073, next: 11, card: 0.336, fx: 0.222, thin: 0.018, pips: 0.118, ground: 0.021, bur: 1.36, fed: 0.372, foe: 2.19, open: 1.63, work: 0.16 };
export const lite = (G) => { const H = clone(G); H.still = true; return H; };
// The energy that is still in the slots.
const saved = (G, E) => { let n = 0; for (let l = 0; l < 3; l++) for (const a in G.lay[l].act) { let c = G.lay[l].act[a]; if (!c) continue; const w = R.works(c)[a]; for (let v = c.v; v > 0; v -= R.wear(G, l, v)) n += w === 'eat' ? R.eaten(G, E, v, R.PACE.eat) : w === 'burn' ? E.total * 0.5 : 0; } return n; };
// How good a position is. Logarithms, so that it judges a first run and a fiftieth by the same measure.
export function worth(G, p = PLAN) {
  const e = R.earn(G); let s = p.inc * Math.log(6 + e.total) + p.en * Math.log(12 + G.energy + e.total + saved(G, e)), got = 0;
  for (let l = 0; l < 3; l++) { const L = G.lay[l]; got += L.got * [0.17, 0.12, 0.08][l]; let n = 0, v = 0, extra = 0;
    for (const pile of [L.deck, L.disc, L.held, L.back, L.board, Object.values(L.act)]) for (const c of pile) if (c) { const K = KINDS[c.k]; n++; if (K.type === 'Burden') extra -= p.bur; else { v += c.v; extra += (K.fx ? p.fx : 0) + (c.x ? p.fx : 0) + (c.g ? 2 * p.fx : 0); } }
    const open = L.open ? 1 : 0.4; if (n) s += open * (p.card * Math.log(1 + v / n) + (extra * 8) / Math.max(8, n) - p.thin * n);
    if (L.open) { for (const c of L.board) if (c) s += c.p * p.pips; for (const a in L.act) if (L.act[a]) s += p.work * R.lasts(G, l, L.act[a].v); } if (L.open && (l === 2 || !G.lay[l + 1].open)) s += p.next * Math.min(1, L.sent / R.need(G, l)); if (L.open && l) s += p.open + (l < 2 && G.lay[l + 1].open ? p.next : 0); }
  s += p.val * Math.log(8 + got);
  for (const w of G.row) { const K = WORLD[w.k]; if (K.type === 'Ground') { s += w.v * p.ground; continue; } s += R.stars(w) * p.fed; if (K.kind || w.stuck) continue; const top = Math.max(4, ...G.lay[w.z].board.map((c) => c?.v || 0)); s -= p.foe * (0.4 + 0.3 * Math.min(4, w.v / top) + ({ stubborn: 1, toxic: 0.5, quick: 1, cold: 0.6, bill: 1, plague: 1 }[w.k] || 0)); }
  return G.won ? s + 1e9 : s;
}

// One draw played by habit: nothing untried, nothing given away.
const SAFE = ['slot', 'push', 'rise', 'merge', 'act', 'meet'];
export function habit(G, M, l) {
  if (!R.draw(G, l)) return null; const { cards } = G.hand, before = R.earn(G).total; let top = -Infinity, best = null;
  cards.forEach((c, i) => { for (const o of R.places(G, i)) { if (!SAFE.includes(o.to) || (o.to === 'rise' && R.riseCost(G, l) > G.energy * 0.2)) continue; if (o.to === 'merge') { const b = G.lay[l].board[o.i]; if (R.mix(G, b, c).x || (!b.x && !c.x && M.known[pair(b.k, c.k)] === undefined)) continue; }
    if (o.to === 'act' && G.lay[l].act[o.a]) continue;
    if (o.to === 'meet') { const w = G.row.find((x) => x.id === o.id); if (R.force(G, l, c, w) < w.v) continue; }
    const H = lite(G); R.play(H, { known: { ...M.known }, met: {} }, i, o); const wakes = H.ask && !G.ask; if (o.i !== undefined && !wakes && R.earn(H).total < before * 0.85) continue; const v = worth(H) + (o.to === 'slot' ? 25 : 0) + (wakes ? 1e6 : 0); if (v > top) { top = v; best = { i, o, k: c.k, b: o.i !== undefined ? G.lay[l].board[o.i]?.k : null }; } } });
  if (!best) { R.skip(G); return null; } R.play(G, M, best.i, best.o); return best; }

// The next draw of a turn played by habit: from the top down, as long as it is cheap for what there is. Nothing when there is something to choose.
export function onward(G, M) {
  if (G.ask || G.loot || G.find || G.over || G.hand) return null; const e = R.earn(G).total, l = [2, 1, 0].find((q) => R.canDraw(G, q) && R.price(G, q) <= Math.max(G.energy * 0.5, e * 0.45));
  if (l === undefined) return null; const b = habit(G, M, l); return b ? { ...b, l } : { l }; }
