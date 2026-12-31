// The simulated player. node bot.mjs career|ways|cards [how many], or node bot.mjs tune [seconds]
import * as R from './rules.js'; import { KINDS, WORLD } from './cards.js';
const clone = (o) => JSON.parse(JSON.stringify(o));
export const PLAN = {inc:5.177,en:2.615,card:0.097,fx:5.545,pass:7.052,wait:14.413,threat:20.19,pips:0.098,ground:1.317,bur:6.223};
export function worth(G, p) {
  const e = R.earn(G), scale = Math.max(6, e.total); let s = e.total * p.inc + Math.min(G.energy, scale * 3) * p.en;
  for (let l = 0; l < 3; l++) { const L = G.lay[l], all = [...L.deck, ...L.disc, ...L.held, ...L.board.filter(Boolean)];
    for (const c of all) { const K = KINDS[c.k]; s += (K.type === 'Burden' ? -p.bur : c.v * p.card + (K.fx ? p.fx : 0)) * scale / 14 * (L.open ? 1 : 0.5); }
    for (const c of L.board) if (c) s += c.p * c.v * p.pips * scale / 14; }
  for (const w of G.row) { const K = WORLD[w.k]; if (K.type === 'Ground') { s += w.v * p.ground * scale / 14; continue; } s += w.fed.length * scale * 0.5; if (K.kind) continue; s -= p.threat * (w.v * 0.12 + 1.5 + ({ stubborn: 6, toxic: 3, quick: 5, cold: 3 }[w.k] || 0)) * scale / 9; }
  const f = Math.min(1, 0.25 + 0.75 * G.turn / p.wait); s += G.passed * p.pass * f * (scale / 14) ** 0.7; for (const l of [1, 2]) if (G.lay[l].open) s += scale * 6;
  if (G.won) s += 1e6; return s;
}
const strategies = {
  careful: (G, M, plan, opts) => opts.map((o) => { const H = clone(G); R.play(H, clone(M), o.i, o.o); return [worth(H, plan), o]; }).sort((a, b) => b[0] - a[0])[0][1],
  random: (G, M, plan, opts, r) => opts[Math.floor(r() * opts.length)],
  highest: (G, M, plan, opts) => { const c = G.hand.cards, m = Math.max(...c.map((x) => x.v)); return strategies.careful(G, M, plan, opts.filter((o) => c[o.i].v === m)); } };
const without = (...to) => (G, M, plan, opts) => { const f = opts.filter((o) => !to.includes(o.o.to)); return strategies.careful(G, M, plan, f.length ? f : opts); };
Object.assign(strategies, { noWorld: without('meet', 'feed', 'lay'), noMerge: without('merge'), noPush: without('push'), noFeed: without('feed'), noAct: without('act'), noUpFirst: without() });
// One run. It plays on for `last` turns, and `stop` is the turn where starting over would have paid best per turn.
export function run(M, seed, plan = PLAN, how = 'careful', track, last = 36) {
  const G = R.newRun(M, seed); let x = seed; const r = () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); let plays = 0, draws = 0, best = 0, stop = { turn: 1, genes: 0 }; const curve = [];
  while (G.turn <= last && !G.won) {
    for (let g = 0; g < 12; g++) {
      const ls = [2, 1, 0].filter((l) => R.canDraw(G, l)); if (!ls.length) break;
      const e = R.earn(G).total; const l = ls.find((q) => R.price(G, q) <= Math.max(G.energy * 0.6, e * 0.45)) ?? (R.price(G, ls.at(-1)) <= G.energy * 0.6 ? ls.at(-1) : -1); if (l < 0) break;
      R.draw(G, l); draws++; let guard = 0;
      while (G.hand && guard++ < 6) { const opts = G.hand.cards.flatMap((c, i) => R.places(G, i).map((o) => ({ i, o }))).filter((o) => o.o.to !== 'hold'); const o = strategies[how](G, M, plan, opts, r); track?.(G, opts, o); R.play(G, M, o.i, o.o); plays++; }
      R.checkGoals(G, M); if (G.won) break;
    }
    const n = R.genes(G); curve.push(n); if (G.turn >= 8 && n / (G.turn + 6) >= best) { best = n / (G.turn + 6); stop = { turn: G.turn, genes: n, plays, income: R.earn(G).total }; }
    if (!G.won) R.endTurn(G);
  }
  return { G, plays, draws, rate: best, curve, ...{ stop }, genes: G.won ? R.genes(G) : stop.genes };
}
const order = ['flagellum', 'hold1', 'iron', 'strong1', 'vacuole', 'pool', 'ribosome', 'place6', 'free', 'engulf', 'cradle', 'strong2', 'membrane', 'hold2', 'torch'];
export function shop(M) { for (let i = 0; i < 20; i++) { const n = R.NODES.find((q) => q.id === order.find((o) => !M.owned[o] && R.canBuy(M, R.NODES.find((z) => z.id === o)))); if (!n) break; R.buy(M, n); if (n.kind) { M.deck[n.kind] = 2; for (const p of ['bubble', 'gene', 'fibre', 'enzyme'].sort((a, b) => M.deck[b] - M.deck[a]).slice(0, 2)) M.deck[p]--; } } }
if (process.argv[1]?.endsWith('bot.mjs') && process.argv[2] === 'tune') {
  // look for the strongest way to play a first run
  const avgOf = (p, n) => { let g = 0; for (let s = 0; s < n; s++) g += Math.sqrt(run(R.newMeta(), 991 * s + 13, p, 'careful', null, 30).rate); return g / n; }; let best = { ...PLAN }, top = avgOf(best, 12); const t0 = Date.now();
  while (Date.now() - t0 < (+process.argv[3] || 40) * 1000) { const p = { ...best }; for (const k of Object.keys(p)) if (Math.random() < 0.35) p[k] = +(p[k] * Math.exp((Math.random() - 0.5) * 1.8)).toFixed(3); const g = avgOf(p, 12); if (g > top) { top = g; best = p; } }
  console.log(top, JSON.stringify(best));
} else if (process.argv[1]?.endsWith('bot.mjs')) {
  const what = process.argv[2] || 'career', N = +process.argv[3] || 8, K = 6; const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length, f = (x) => x.toFixed(1), med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  if (what === 'career') {
  console.log('A career, run by run'); const rows = Array.from({ length: K }, () => []);
  for (let s = 0; s < N; s++) { const M = R.newMeta(); for (let k = 0; k < K; k++) { const o = run(M, 1000 * s + k * 7 + 1); rows[k].push(o); R.finish(o.G, M); R.checkGoals(o.G, M); o.have = Object.keys(M.owned).length; shop(M); } }
  rows.forEach((r, k) => console.log(`run ${k + 1}: stops at ${f(avg(r.map((o) => o.stop.turn)))}  plays ${f(avg(r.map((o) => o.stop.plays)))}  genes ${f(avg(r.map((o) => o.genes)))}  creature ${r.filter((o) => o.G.at1 <= o.stop.turn).length}/${N} @${f(avg(r.filter((o) => o.G.at1).map((o) => o.G.at1)))}  society ${r.filter((o) => o.G.at2 <= o.stop.turn).length}/${N} @${f(avg(r.filter((o) => o.G.at2).map((o) => o.G.at2)))}  end ${r.filter((o) => o.G.won).length}  income ${Math.round(avg(r.map((o) => o.stop.income)))}`));
  const use = {}; rows.flat().forEach((o) => Object.entries(o.G.st.plays).forEach(([a, b]) => { use[a] = (use[a] || 0) + b; })); const t = Object.values(use).reduce((a, b) => a + b); console.log('where cards go:', Object.entries(use).map(([a, b]) => `${a} ${Math.round(100 * b / t)}%`).join('  '));
  }
  if (what === 'ways') {
  console.log('First run, by way of playing (genes)'); for (const h of Object.keys(strategies).filter((h) => h !== 'noUpFirst')) { const g = []; for (let s = 0; s < N * 2; s++) g.push(run(R.newMeta(), 77 * s + 3, undefined, h).genes); console.log(h.padEnd(9), f(avg(g))); }
  }
  if (what === 'cards') {
    const by = {};
    let same = 0, tot = 0, close = 0; for (let s = 0; s < N; s++) run(R.newMeta(), 31 * s + 5, undefined, 'careful', (G, opts, o) => { const vs = G.hand.cards.map((c) => c.v).sort((a, b) => b - a), m = vs[0]; if (vs.length < 3 || vs[0] === vs[1]) return; tot++; const top = G.hand.cards[o.i].v === m, q = (by[o.o.to] ??= [0, 0]); q[0]++; if (top) { same++; q[1]++; } });
  console.log(`\nwith one clearly highest card of three, it was the right one in ${Math.round(100 * same / tot)}% of draws`, Object.entries(by).map(([a, [n, y]]) => `${a} ${Math.round(100 * n / tot)}% (${Math.round(100 * y / n)}%)`).join('  '));
  }
}
