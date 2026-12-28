#!/usr/bin/env node
// The simulated player for E2. Plays a version's real rules and reports against the targets.
// Usage: node lab/e2-engine/bot.mjs <version> [--quick] [--builds]
import { RESET_STAGE, STAGES, PART_IDS } from './parts.js';
const id = process.argv[2], quick = process.argv.includes('--quick'), showBuilds = process.argv.includes('--builds');
if (!id) { console.error('Usage: bot.mjs <version> [--quick] [--builds]'); process.exit(2); }
const R = await import(`./${id}/rules.js`);
const clone = (o) => JSON.parse(JSON.stringify(o)), none = () => ({ genes: 0, owned: {}, runs: [] });
const rng = (n) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), n | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const MIN = 60, HOUR = 3600, MAX_RUN = 6 * HOUR;
const legal = (c) => c.legal !== false;

/** Value of a choice: what it adds to the rates, for its price. `taste` bends it, so different builds come out. */
function rank(s, taste, rand) {
  const r0 = R.rates(s), out = [];
  let list = R.choices(s).filter(legal);
  const far = s.energy + r0.energy * 20 * MIN; list = list.filter((c) => c.cost <= far);
  if (list.length > 45) { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } list = list.slice(0, 45); }
  for (const c of list) {
    const s2 = clone(s); s2.energy = Math.max(s2.energy, c.cost) + 1e-6; if (R.choose(s2, c.id) === false) continue;
    const r = R.rates(s2), up = (a, b) => (c.cost > 0 ? (a - b) / Math.max(b, 1e-9) : Math.log(Math.max(a, 1e-9) / Math.max(b, 1e-9))), // free moves in logs, so swapping back and forth never pays
        gain = up(r.energy, r0.energy) * taste.energy + up(r.growth, r0.growth) * taste.growth;
    const wait = Math.max(0, (c.cost - s.energy) / Math.max(r0.energy, 1e-9)), pay = c.cost / Math.max(r0.energy, 1e-9);
    out.push({ c, gain, score: (gain * (taste.parts?.[c.part] ?? 1)) / (pay + wait + 20) });
  }
  return out.filter((x) => x.gain > 1e-6).sort((a, b) => b.score - a.score);
}
const PLAIN = { energy: 1, growth: 1 };
/** One player from start to `until(s)`. Returns the state and a log. */
function run(lasting, { taste = PLAIN, mode = 'best', seed = 1, until, step = 5, max = MAX_RUN }) {
  const rand = rng(seed), s = R.start(lasting, seed), log = { buys: [], firstReset: null, affordable: [], stages: [0], minRate: Infinity };
  let target = null, moves = 0;
  while (s.t < max && !until(s)) {
    let guard = 0;
    while (guard++ < 30) {
      const ok = R.choices(s).filter((c) => c.ok && legal(c)); if (!ok.length) break;
      if (log.affordable.at(-1) !== s.t && ok.some((c) => c.cost > 0)) log.affordable.push(s.t); // free moves don't count
      let c;
      if (mode === 'random') { const paid = ok.filter((x) => x.cost > 0); c = paid.length ? paid[Math.floor(rand() * paid.length)] : rand() < 0.02 ? ok[Math.floor(rand() * ok.length)] : null; }
      else { const top = rank(s, taste, rand)[0]; if (!top) break; c = top.c.ok ? top.c : null; if (c && c.cost === 0 && moves++ > 200) c = null; }
      if (!c || R.choose(s, c.id) === false) break;
      log.buys.push({ t: s.t, id: c.id, part: c.part, cost: c.cost });
    }
    R.tick(s, step); const r = R.rates(s); log.minRate = Math.min(log.minRate, r.energy);
    while (log.stages.length <= s.stage) log.stages.push(s.t);
    if (log.firstReset == null && R.payout(s) >= 1) log.firstReset = s.t;
  }
  return { s, log };
}
const canReset = (s) => R.payout(s) >= 1;
const vec = (b) => PART_IDS.map((p) => b[p] || 0), len = (v) => Math.hypot(...v) || 1;
const alike = (a, b) => { const x = vec(a), y = vec(b); return x.reduce((n, v, i) => n + v * y[i], 0) / len(x) / len(y); };
const median = (l) => [...l].sort((a, b) => a - b)[l.length >> 1];
const min = (s) => (s == null ? 'never' : (s / 60).toFixed(0) + ' min');
const out = []; const say = (label, value, target, ok) => out.push([ok == null ? ' ' : ok ? 'ok' : '!!', label, value, target]);

// 1. The rules themselves
{ const a = R.start(none(), 1); for (let i = 0; i < 6; i++) { const c = R.choices(a).filter((x) => x.ok)[0]; if (c) R.choose(a, c.id); R.tick(a, 60); }
  const b = clone(a), c = clone(a); R.tick(b, 7200); for (let i = 0; i < 7200; i++) R.tick(c, 1);
  const off = Math.max(Math.abs(b.energy / c.energy - 1), Math.abs(b.growth / c.growth - 1)); say('One long tick against many short ones', (off * 100).toFixed(2) + '% apart', 'under 1%', off < 0.01);
  const back = clone(clone(a)); say('State survives saving', JSON.stringify(back) === JSON.stringify(a) ? 'yes' : 'no', 'yes', JSON.stringify(back) === JSON.stringify(a)); }

// 2. A sensible first run
const first = run(none(), { until: canReset }); const T = first.log.firstReset;
say('First reset, sensible player', min(T), '60 to 90 min', T >= 60 * MIN && T <= 90 * MIN);
say('Purchases until then', first.log.buys.length, '25 to 60', first.log.buys.length >= 25 && first.log.buys.length <= 60);
{ const early = first.log.buys.filter((b) => b.t <= 15 * MIN).length; say('Purchases in the first 15 min', early, '8 to 20', early >= 8 && early <= 20);
  const ts = [0, ...first.log.affordable, T ?? first.s.t], gap = Math.max(...ts.slice(1).map((t, i) => t - ts[i])); const bt = [0, ...first.log.buys.filter((b) => b.cost > 0).map((b) => b.t), T ?? first.s.t], bgap = Math.max(...bt.slice(1).map((t, i) => t - bt[i])); say('Longest wait with nothing to buy', min(gap), 'at most 10 min', gap <= 10 * MIN); say('Longest time between two purchases', min(bgap), 'at most 15 min', bgap <= 15 * MIN);
  say('Stages reached at', first.log.stages.slice(1).map((t) => (t / 60).toFixed(0)).join(', ') + ' min', 'spread out', null);
  say('Lowest energy rate', first.log.minRate.toFixed(3), 'above 0', first.log.minRate > 0); }

// 3. Do choices matter, and is there more than one good build?
const N = quick ? 40 : 140, rand = rng(7), tries = [];
const randomRuns = Array.from({ length: quick ? 7 : 15 }, (_, i) => run(none(), { mode: 'random', seed: i + 2, until: canReset }).log.firstReset ?? MAX_RUN);
for (let i = 0; i < N; i++) {
  const parts = Object.fromEntries(PART_IDS.map((p) => [p, Math.exp((rand() + rand() + rand() - 1.5) * 2.2)])), taste = { energy: 0.4 + rand() * 1.6, growth: 0.4 + rand() * 1.6, parts };
  const { s, log } = run(none(), { taste, seed: i + 50, until: canReset, step: 10 }); if (log.firstReset) tries.push({ t: log.firstReset, build: R.build(s), taste }); }
tries.sort((a, b) => a.t - b.t); const best = Math.min(tries[0]?.t ?? Infinity, T ?? Infinity), good = tries.filter((x) => x.t <= best * 1.15), kinds = [];
for (const g of good) if (kinds.every((k) => alike(k.build, g.build) < 0.8)) kinds.push(g);
say('Best run found', min(best), '-', null);
{ const m = median(randomRuns) / best; say('Random player against the best', m.toFixed(2) + ' times as long', '1.4 to 4', m >= 1.4 && m <= 4); }
{ const m = (T ?? MAX_RUN) / best; say('Sensible player against the best', m.toFixed(2) + ' times as long', '1.05 to 1.6', m >= 1.05 && m <= 1.6); }
say('Clearly different builds within 15% of the best', `${kinds.length} (of ${good.length} good runs)`, 'at least 3', kinds.length >= 3);
{ const used = new Set(good.flatMap((g) => PART_IDS.filter((p) => g.build[p]))), dead = PART_IDS.filter((p) => !used.has(p)); say('Parts no good build uses', dead.join(', ') || 'none', 'none', !dead.length);
  const always = PART_IDS.filter((p) => good.length > 5 && good.every((g) => g.build[p])); say('Parts every good build uses', always.join(', ') || 'none', 'at most 2', always.length <= 2); }
if (showBuilds) for (const k of kinds.slice(0, 6)) out.push(['  ', `  build at ${min(k.t)}`, Object.entries(k.build).filter(([, n]) => n).map(([p, n]) => `${p} ${+n.toFixed?.(1) || n}`).join(', '), '']);

// 4. The second and third run
const buyAll = (l) => { let g; while ((g = R.genes(l).filter((x) => x.ok).sort((a, b) => a.cost - b.cost)[0])) if (R.buyGene(l, g.id) === false) break; };
{ const l = none(), t = []; let prev;
  for (let i = 0; i < 3; i++) { const r = run(l, { until: canReset, seed: i + 1 }); t.push(r.log.firstReset ?? MAX_RUN); if (i === 1) say('Run 2 build against run 1', (alike(prev, R.build(r.s)) * 100).toFixed(0) + '% alike', 'under 90%', alike(prev, R.build(r.s)) < 0.9); prev = R.build(r.s); l.genes += R.payout(r.s); l.runs.push({}); buyAll(l); }
  say('Run 2 against run 1', (t[1] / t[0]).toFixed(2) + ' of the time', '0.45 to 0.8', t[1] / t[0] >= 0.45 && t[1] / t[0] <= 0.8); say('Run 3 against run 1', (t[2] / t[0]).toFixed(2) + ' of the time', '-', null); }

// 5. Two days: always there against six visits of five minutes a day
{ const days = 2, life = (open) => { const l = none(); let s = R.start(l, 1), t = 0, total = 0, peak = 0, runs = 0; const rnd = rng(3);
    while (t < days * 24 * HOUR) { if (open(t)) {
        const pay = R.payout(s), pace = pay / (s.t + 120); peak = Math.max(peak, pace);
        if (pay >= 1 && pace < peak * 0.97 || pay >= 1 && s.t > 8 * HOUR) { total += pay; l.genes += pay; l.runs.push({}); buyAll(l); s = R.start(l, ++runs); peak = 0; }
        for (let k = 0; k < 12; k++) { const top = rank(s, PLAIN, rnd)[0]; if (!top?.c.ok || (top.c.cost === 0 && k > 6)) break; if (R.choose(s, top.c.id) === false) break; }
        R.tick(s, 30); t += 30; } else { R.tick(s, 300); t += 300; } }
    return { total: total + R.payout(s) * 0.5, runs }; };
  const visits = [8, 11, 14, 17, 20, 22.5], active = life((t) => { const h = (t / HOUR + 8) % 24; return h >= 8 && h < 23; }), visitor = life((t) => { const h = (t / HOUR + 8) % 24; return visits.some((v) => h >= v && h < v + 5 / 60); });
  const m = active.total / Math.max(visitor.total, 0.5); say('Always there against six short visits, two days', `${m.toFixed(1)} times the genes (${active.total} in ${active.runs} runs, ${visitor.total} in ${visitor.runs})`, '2 to 3', m >= 2 && m <= 3); }

const w = [2, Math.max(...out.map((r) => String(r[1]).length)), Math.max(...out.map((r) => String(r[2]).length))];
console.log(`${R.name} (${id})`); for (const r of out) console.log(`${r[0]}  ${String(r[1]).padEnd(w[1])}  ${String(r[2]).padEnd(w[2])}  ${r[3]}`);
const bad = out.filter((r) => r[0] === '!!').length; console.log(bad ? `${bad} outside the target` : 'all inside the targets');
