// The simulated player.
//   node bot.mjs career [careers] [runs]   whole careers, buying in the trees between runs
//   node bot.mjs ways [n]                  a first run played in different ways
//   node bot.mjs cards [n]                 how often the highest card is the right one
//   node bot.mjs save <runs> <seed>        prints the state after so many runs
//   node bot.mjs table <runs> <seed> <turn> prints a state in the middle of a run
//   node bot.mjs later                     writes ui/later.js, the states behind "Jump ahead"
import * as R from './rules/run.js'; import * as Me from './rules/meta.js'; import * as T from './rules/tree.js'; import { KINDS, WORLD, PATHS, isPlain } from './rules/cards.js';
import { PLAN, worth, lite } from './rules/habit.js'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import os from 'node:os';
const clone = (o) => JSON.parse(JSON.stringify(o)), me = fileURLToPath(import.meta.url);
const options = (G) => G.hand.cards.flatMap((c, i) => R.places(G, i).map((o) => ({ i, o }))).filter((o) => o.o.to !== 'hold');
const careful = (G, M, plan, opts) => { let top = -Infinity, best = opts[0]; for (const o of opts) { const H = lite(G); R.play(H, { known: { ...M.known }, met: {} }, o.i, o.o); const w = worth(H, plan); if (w > top) { top = w; best = o; } } return best; };
const without = (...to) => (G, M, plan, opts) => { const f = opts.filter((o) => !to.includes(o.o.to)); return careful(G, M, plan, f.length ? f : opts); };
export const STYLES = { careful, random: (G, M, plan, opts, r) => opts[Math.floor(r() * opts.length)], highest: (G, M, plan, opts) => { const c = G.hand.cards, m = Math.max(...c.map((x) => x.v)); return careful(G, M, plan, opts.filter((o) => c[o.i].v === m)); },
  noWorld: without('meet', 'feed', 'lay'), noMerge: without('merge'), noPush: without('push'), noFeed: without('feed'), noAct: without('act') };
export const value = (G, M) => { const p = Me.payout(G, M); return p.genes + 1.3 * p.instincts + 1.6 * p.ideas; };
const LIKES = { alphabet: 1, line: 1, descent: 1, peas: 0.8, calendar: 0.6, pots: 0.2 };      // what the measure of a position can't see
export const FORCE = {};                          // for comparing forms: { 1: a way of life, 2: a society, water: a water }
export function answer(G, r = () => 0.5, want) { const { l, options: o } = G.ask; const top = G.lay[l].deck.filter((c) => KINDS[c.k].type !== 'Burden').sort((a, b) => b.v + (KINDS[b.k].fx ? 3 : 0) - a.v - (KINDS[a.k].fx ? 3 : 0)).slice(0, 2).map((c) => c.id); const nice = l === 2 ? o.filter((p) => p !== 'muddlers') : o, w = FORCE[l] || (want && o.includes(want)) ? FORCE[l] || want : (nice.length ? nice : o)[Math.floor(r() * 0.999 * (nice.length || o.length))]; R.settle(G, w, top, G.ask?.two ? o.find((x) => x !== w) : null); }
const choose = (G) => { while (G.find) { const v = G.find.ids.map((id, i) => { const H = lite(G); R.takeFind(H, i); return worth(H) + (LIKES[id] || 0); }); const at = v.indexOf(Math.max(...v)); (G.st.finds ??= []).push(G.find.ids[at]); R.takeFind(G, FORCE.find ? Math.max(0, G.find.ids.indexOf(FORCE.find)) : at); } if (!G.loot) return; const c = G.loot.cards, v = c.map((x) => x.v + (KINDS[x.k].fx ? 1 : 0)); R.takeLoot(G, NOPICK.on ? -1 : v.indexOf(Math.max(...v))); };
export const NOPICK = { on: false };                 // for comparing: never take what an age offers
export function run(M, seed, { plan = PLAN, style = 'careful', track, last = 45, stop = true, way } = {}) {
  return playFrom(R.newRun(M, seed, FORCE.water), M, seed, { plan, style, track, last, stop, way });
}
export const onwards = (G, M, seed, last) => playFrom(G, M, seed, { last, stop: false }).G;       // the rest of a run, from any position
function playFrom(G, M, seed, { plan = PLAN, style = 'careful', track, last, stop, way }) {
  let x = seed; const r = () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); let plays = 0, draws = 0, best = 0, most = 0; const curve = [];
  while (G.turn <= last && !G.won && !G.over) {
    for (let g = 0; g < 16; g++) {
      if (G.ask) answer(G, r, way); const ls = [2, 1, 0].filter((l) => R.canDraw(G, l)); if (!ls.length) break;
      const e = R.earn(G).total, l = ls.find((q) => R.price(G, q) <= Math.max(G.energy * 0.6, e * 0.45)) ?? (R.price(G, ls.at(-1)) <= G.energy * 0.6 ? ls.at(-1) : -1); if (l < 0) break;
      if (!R.draw(G, l)) break; draws++; const opts = options(G); if (!opts.length) { R.skip(G); continue; }
      const o = STYLES[style](G, M, plan, opts, r); track?.(G, opts, o); R.play(G, M, o.i, o.o); plays++; choose(G); Me.checkGoals(G, M); if (G.won) break;
    }
    if (G.ask) answer(G, r, way); most = Math.max(most, R.earn(G).total);
    const v = value(G, M); curve.push(v); const rate = v / (G.turn + 6); if (G.turn >= 6) best = Math.max(best, rate);
    const near = [0, 1, 2].some((l) => G.lay[l].open && (l === 2 || !G.lay[l + 1].open) && G.lay[l].sent > R.need(G, l) * 0.55);
    if (stop && !G.chal && G.turn >= 12 && rate < best * (near ? 0.75 : 0.95)) break;
    if (!G.won) { R.endTurn(G); choose(G); }
  }
  return { G, plays, draws, most, curve };
}
// spend everything on the best looking thing we can pay for, then rebuild the decks
const likes = { card: 0.6, key: 0.4, small: 1 }, stats = { genes: 0.7, instincts: 0.8, ideas: 0.8, earn0: 0.7, share1: 0.7, share2: 0.7, energy: 1.5, hungry: 1.6, wear: 1.8, keep: 1.5, prize: 1.3 };
export function shop(M) {
  const all = T.TREES.flatMap((t) => t.nodes); let n = 0;
  for (;;) { const can = all.filter((q) => T.stateOf(M, q) === 'can').sort((a, b) => T.priceOf(a, T.levelOf(M, a.id)) * likes[a.kind] * (stats[a.stat] || 1) - T.priceOf(b, T.levelOf(M, b.id)) * likes[b.kind] * (stats[b.stat] || 1)); if (!can.length) break; T.buy(M, can[0]); n++; }
  const rank = (k) => KINDS[k].v + (KINDS[k].fx ? 2 : 0) + ({ mito: 6, nucleus: 3, chloroplast: 4, ribosome: 3, engulf: -4, receptor: -3 }[k] || 0);
  const deck = { enzyme: 2, fibre: 2, gene: 2, bubble: 2 }; let room = Me.DECK - 8; for (const k of Me.unlocked(M, 0).sort((a, b) => rank(b) - rank(a))) { const c = Math.min(2, room); if (c > 0) deck[k] = c; room -= c; } for (const k of ['enzyme', 'gene', 'bubble', 'fibre']) if (room > 0) { deck[k]++; room--; } M.deck = deck;
  for (const l of [1, 2]) { const d = {}; let q = Me.seedRoom(M, l); for (const k of Me.unlocked(M, l).sort((a, b) => rank(b) - rank(a))) if (q > 0) { d[k] = 1; q--; } M['deck' + l] = d; }
  return n; }
export function career(seed, runs, each) { const M = Me.newMeta(); for (let k = 0; k < runs; k++) { const ways = ['hunter', 'swarm', 'herd', 'rooted']; M.salt = seed + 1; M.water = Me.offer(M)[(k + seed) % 3]; const o = run(M, 1000 * seed + k * 7 + 1, { way: ways[(k + seed) % 4] }); const f = Me.finish(o.G, M), bought = shop(M); each?.(k, o, f, M, bought); } return M; }

if (process.argv[1] === me) {
  const [what = 'career', a, b] = process.argv.slice(2), avg = (x) => x.reduce((p, q) => p + q, 0) / (x.length || 1), f = (x, d = 0) => (x === undefined || isNaN(x) ? '–' : x.toFixed(d));
  if (what === 'one') { const rows = []; career(+a, +b, (k, o, p, M, bought) => rows.push({ k, turn: o.G.turn, plays: o.plays, most: o.most, pay: p.pay, at1: o.G.at1, at2: o.G.at2, won: o.G.won, bought, lv: Object.values(M.lv).reduce((x, y) => x + y, 0), nodes: Object.keys(M.lv).length, goals: Object.keys(M.goals).length, pairs: Me.foundPairs(M), v: Math.max(...o.G.lay.flatMap((L) => L.board.map((c) => c?.v || 0))), use: o.G.st.plays, shelf: Object.keys(M.shelf).length })); console.log(JSON.stringify(rows)); }
  if (what === 'career') {
    const N = +a || 4, K = +b || 30, all = await Promise.all(Array.from({ length: N }, (_, s) => new Promise((ok) => { const p = spawn(process.execPath, [me, 'one', s, K], { stdio: ['ignore', 'pipe', 'inherit'], env: process.env }); let t = ''; p.stdout.on('data', (d) => { t += d; }); p.on('close', () => ok(JSON.parse(t))); })));
    console.log('run  turns plays draws/turn  income    genes  inst ideas | creature@  society@   end | bought levels nodes goals pairs top fossils');
    for (let k = 0; k < K; k++) { const r = all.map((x) => x[k]), c = (g) => avg(r.map(g)); if (K > 24 && k > 9 && k % 5 !== 4) continue; const w1 = r.filter((x) => x.at1), w2 = r.filter((x) => x.at2);
      console.log(String(k + 1).padStart(3), f(c((x) => x.turn)).padStart(5), f(c((x) => x.plays)).padStart(5), f(c((x) => x.plays / x.turn), 1).padStart(8), f(c((x) => x.most)).padStart(10), f(c((x) => x.pay.genes)).padStart(8), f(c((x) => x.pay.instincts)).padStart(5), f(c((x) => x.pay.ideas)).padStart(5), '|', `${w1.length}/${N} @${f(avg(w1.map((x) => x.at1)))}`.padEnd(10), `${w2.length}/${N} @${f(avg(w2.map((x) => x.at2)))}`.padEnd(10), String(r.filter((x) => x.won).length).padStart(3), '|', f(c((x) => x.bought)).padStart(5), f(c((x) => x.lv)).padStart(6), f(c((x) => x.nodes)).padStart(5), f(c((x) => x.goals)).padStart(5), f(c((x) => x.pairs)).padStart(5), f(c((x) => x.v)).padStart(4), f(c((x) => x.shelf)).padStart(4)); }
    const use = {}; all.flat().forEach((o) => Object.entries(o.use).forEach(([p, q]) => { use[p] = (use[p] || 0) + q; })); const t = Object.values(use).reduce((p, q) => p + q, 0); console.log('where cards go:', Object.entries(use).sort((p, q) => q[1] - p[1]).map(([p, q]) => `${p} ${Math.round(100 * q / t)}%`).join('  ')); }
  if (what === 'ways') for (const h of Object.keys(STYLES)) { const g = []; for (let s = 0; s < (+a || 12); s++) { const M = Me.newMeta(), o = run(M, 77 * s + 3, { style: h }); g.push([value(o.G, M), o.G.turn]); } console.log(h.padEnd(9), f(avg(g.map((x) => x[0])), 1), 'turns', f(avg(g.map((x) => x[1])))); }
  if (what === 'cards') { let same = 0, tot = 0; for (let s = 0; s < (+a || 8); s++) run(Me.newMeta(), 31 * s + 5, { track: (G, opts, o) => { const vs = G.hand.cards.map((x) => x.v).sort((x, y) => y - x); if (vs.length < 3 || vs[0] === vs[1]) return; tot++; if (G.hand.cards[o.i].v === vs[0]) same++; } }); console.log(`with one clearly highest card, it was the right one in ${Math.round(100 * same / tot)}% of ${tot} draws`); }
  if (what === 'tune') { // node bot.mjs tune <seconds> <seed>: search for better weights, on an early, a middle and a late state
    const states = [Me.newMeta(), career(1, 4), career(2, 12)], score = (q, n) => { let t = 0; for (let k = 0; k < n; k++) states.forEach((M, i) => { const o = run(clone(M), 977 * k + i, { plan: q, stop: false, last: 28 }); t += Math.log(3 + value(o.G, M)); }); return t / n / 3; };
    let z = +b || 1; const rr = () => ((z = (z * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); let best = { ...PLAN }, top = score(best, 6), t0 = Date.now(); const first = top;
    while (Date.now() - t0 < (+a || 60) * 1000) { const q = { ...best }; for (const k of Object.keys(q)) if (rr() < 0.3) q[k] = +(q[k] * Math.exp((rr() - 0.5) * 1.8)).toFixed(3); const v = score(q, 6); if (v > top) { top = v; best = q; } } console.log(first.toFixed(3), top.toFixed(3), JSON.stringify(best)); }
  if (what === 'save') console.log(JSON.stringify(career(+b || 3, +a || 10)));
  if (what === 'later') { // the states behind "Jump ahead", all from one player: what the last run paid is still unspent
    const { writeFileSync } = await import('node:fs'), at = [5, 15, 47, 60], out = {}; career(+a || 4, at.at(-1) - 1, (k, o, p, M) => { if (process.env.LOUD) console.log(k + 1, o.G.turn, o.G.at1 || '-', o.G.at2 || '-', o.G.wonAt || '-', JSON.stringify(p.pay)); if (at.includes(k + 2)) { const N = clone(M); Me.finish(run(N, 4242 + k).G, N); out[k + 2] = N; } });
    writeFileSync(new URL('ui/later.js', import.meta.url), `// Written by "node bot.mjs later". Where a player may be after so many runs.\nconst S = ${JSON.stringify(out)};\nexport const LATER = Object.fromEntries(Object.entries(S).map(([k, v]) => [k, () => JSON.parse(JSON.stringify(v))]));\n`); }
  if (what === 'table') { const M = career(+b || 2, +a || 10), G = run(M, 99, { stop: false, last: +process.argv[5] || 18 }).G; console.log(JSON.stringify({ v: 1, M, G })); }   // in the middle of a run
}
