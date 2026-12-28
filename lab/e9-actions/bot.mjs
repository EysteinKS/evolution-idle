#!/usr/bin/env node
// The simulated player for E9. Usage: node lab/e9-actions/bot.mjs <version> [--quick]
import { random } from '../shared/util.js';
const id = process.argv[2], quick = process.argv.includes('--quick'); if (!id) { console.error('Usage: bot.mjs <version> [--quick]'); process.exit(2); }
const R = await import(`./${id}/rules.js`), { PARTS, PART_IDS, RESET_STAGE, ACTION_IDS, IDENTITIES } = await import('./cell.js');
const MIN = 60, HOUR = 3600, clone = (o) => JSON.parse(JSON.stringify(o)), none = () => ({ genes: 0, owned: {}, runs: [] });
const min = (t) => (t == null ? 'never' : `${(t / 60).toFixed(0)} min`), out = [], say = (l, v, t, ok) => out.push([ok == null ? '  ' : ok ? 'ok' : '!!', l, String(v), t || '']);
const ALL = { eat: 1, store: 1, copy: 1, move: 1 }, score = (r) => Math.log(r.energy) + Math.log(r.growth);

/** What a free choice is worth, in minutes of income. */
function worth(s, o, wish, horizon = 30) {
  const r = R.rates(s); let v = 0.4 * (o.gives?.energy || 0) / r.energy / 60 + (o.gives?.growth || 0) / r.growth / 60; if (o.id.endsWith(':stash')) v = 2.2;
  const a = R.after(s, o.id, R.choose); if (!a) return -1; const q = R.rates(a); v += (Math.log(q.energy / r.energy) + Math.log(q.growth / r.growth)) / 2 * horizon;
  for (const x of ACTION_IDS) v += 0.6 * (wish[x] || 0) * Math.log((R.pace(a, x) + 0.3) / (R.pace(s, x) + 0.3)); // also a stronger cell is worth something
  return v * (R.prefers && o.action ? wish[o.action] ?? 1 : 1);
}
function buy(s, taste, log) {
  const sign = [s.count, s.waiting.length, s.stage, s.water, s.parts.length, s.block <= 0].join(); if (log.sign === sign && s.energy < log.need) return; // still saving for the same thing
  for (let g = 0; g < 30; g++) { const r0 = R.rates(s); let best = null;
    for (const c of R.partChoices(s)) { if (!c.legal || c.cost > s.energy + r0.energy * 15 * MIN) continue; const a = R.after(s, c.id); if (!a) continue; const r = R.rates(a);
      const gain = (r.energy / r0.energy - 1) * (taste.energy ?? 1) + (r.growth / r0.growth - 1) * (taste.growth ?? 1) + (taste.traits ? R.traitsOf(a.parts[c.place ?? a.parts.length - 1]).reduce((n, t) => n + (taste.traits[t] || 0), 0) * 0.05 : 0);
      if (gain <= 1e-6) continue; const pay = c.cost / r0.energy, wait = Math.max(0, c.cost - s.energy) / r0.energy, v = gain * (taste.parts?.[c.part] ?? 1) / (pay + wait + 20); if (!best || v > best.v) best = { v, c }; }
    if (!best?.c.ok || R.choose(s, best.c.id) === false) { log.sign = sign; log.need = best?.c.cost ?? s.energy + r0.energy * 30; return; } log.buys.push({ t: s.t, id: best.c.id }); }
}
function run(l, { wish = ALL, taste = {}, seed = 1, pick, step = 10, until = (s) => R.payout(s) >= 1, max = 6 * HOUR, wild = false, open = () => true } = {}) {
  const s = R.start(l, seed, pick), rnd = { seed }, log = { buys: [], settled: {}, who: {}, stages: [0], acts: [] };
  while (s.t < max && !until(s)) {
    if (open(s.t)) {
      if (wild) { for (let g = 0; g < 9; g++) { const c = R.partChoices(s).filter((x) => x.ok); if (!c.length) break; const x = c[Math.floor(random(rnd) * c.length)]; if (R.choose(s, x.id) !== false) log.buys.push({ t: s.t, id: x.id }); }
        const w = {}; for (const a of ACTION_IDS) w[a] = random(rnd); if (random(rnd) < 0.02) R.plan(s, w); }
      else { buy(s, taste, log); R.plan(s, wish); }
      for (let g = 0; g < 4 && s.waiting.length; g++) { const o = R.options(s, 0).filter((x) => x.legal); const x = wild ? o[Math.floor(random(rnd) * o.length)] : o.map((x) => [x, worth(s, x, wish)]).sort((a, b) => b[1] - a[1])[0]?.[0]; if (!x || R.choose(s, x.id) === false) break;
        const k = x.id.split(':')[2]; log.settled[k] = (log.settled[k] || 0) + 1; log.acts.push(s.t); }
      if (s.pot > 1 && (s.pot >= R.room(s) * 0.97 || wild && random(rnd) < 0.01)) { const late = s.stage > 1; if (R.choose(s, late ? 'open:growth' : 'open:energy') !== false) { log.settled.bag = (log.settled.bag || 0) + 1; log.acts.push(s.t); } } }
    R.tick(s, step); const w = R.identity(s); log.who[w] = (log.who[w] || 0) + step; while (log.stages.length <= s.stage) log.stages.push(s.t); if (s.block <= 0 && log.block == null) log.block = s.t;
  }
  return { s, log, t: R.payout(s) >= 1 ? s.t : null };
}

if (process.argv.includes('--genes')) { for (const own of [{}, { quick: 1 }, { memory: 1 }, { quick: 1, memory: 1 }, { loose: 1 }, { trained: 1 }, { genome: 1 }, { both: 1 }, { roomy: 1 }]) { const t = [1, 2, 3, 4, 5].map((seed) => run({ genes: 0, owned: own, runs: [] }, { seed }).t); console.log(Object.keys(own).join('+') || 'none', t.map(min).join(', ')); } process.exit(); }
// 1. The rules themselves
{ const s = R.start(none(), 3); run; for (let i = 0; i < 400; i++) { buy(s, {}, { buys: [] }); R.plan(s, ALL); R.tick(s, 10); }
  const a = clone(s), b = clone(s); R.tick(a, 4 * HOUR); for (let i = 0; i < 4 * HOUR; i += 7) R.tick(b, Math.min(7, 4 * HOUR - i)); const off = Math.max(Math.abs(a.energy / b.energy - 1), Math.abs(a.growth / b.growth - 1)); say('One long tick against many short ones', `${(off * 100).toFixed(2)}% apart`, 'under 1%', off < 0.01);
  say('State survives saving', JSON.stringify(clone(s)) === JSON.stringify(s) ? 'yes' : 'no', 'yes', JSON.stringify(clone(s)) === JSON.stringify(s)); }
// 2. A first run, all four actions
const seeds = quick ? [1, 2, 3] : [1, 2, 3, 4, 5, 6], med = (l) => [...l].sort((a, b) => (a ?? 1e9) - (b ?? 1e9))[l.length >> 1], many = (o) => med(seeds.map((seed) => run(none(), { ...o, seed }).t));
const first = run(none()), T = many({}); say('First reset, all four actions', min(T), '60 to 90 min', T >= 60 * MIN && T <= 90 * MIN);
{ const b = first.log.buys, grow = b.filter((x) => x.id.startsWith('grow')).length, d = first.log.acts; say('Purchases', `${b.length}, of which ${grow} plain growing`); say('Results and bags settled', d.length, 'at least 10', d.length >= 10);
  const all = [0, ...b.map((x) => x.t), ...d, first.s.t].sort((x, y) => x - y), gap = Math.max(...all.slice(1).map((t, i) => t - all[i])); say('Longest time between two decisions', min(gap), 'at most 10 min', gap <= 10 * MIN);
  say('What was chosen', Object.entries(first.log.settled).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${n}`).join(', ')); say('Stages at', first.log.stages.slice(1).map((t) => (t / 60).toFixed(0)).join(', ') + ' min'); say('Obstacle gone', min(first.log.block)); say('Was mostly', Object.entries(first.log.who).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, t]) => `${k} ${Math.round(100 * t / first.s.t)}%`).join(', ')); }
// 3. Does one action win?
{ const only = {}; for (const a of ACTION_IDS) only[a] = many({ wish: { eat: 0, store: 0, copy: 0, move: 0, [a]: 1 } }); const nothing = many({ wish: { eat: 0, store: 0, copy: 0, move: 0 } }), list = Object.entries(only).map(([a, t]) => `${a} ${min(t)}`).join(', ');
  const best = Math.min(...Object.values(only).map((t) => t ?? 1e9)), worst = Math.max(...Object.values(only).map((t) => t ?? 1e9)); say('One action only', list, 'all slower than all four', best >= T * 0.97); say('Worst single action against the best', (worst / best).toFixed(2), 'at most 1.4', worst / best <= 1.4); if (!R.prefers) say('No actions at all', min(nothing), '1.25 to 2 times as long', nothing / T >= 1.25 && nothing / T <= 2); }
{ const w = med(seeds.map((seed) => run(none(), { wild: true, seed }).t)); say('Random player', `${min(w)}, ${((w ?? 6 * HOUR) / T).toFixed(2)} times as long`, '1.4 to 4 times', (w ?? 6 * HOUR) / T >= 1.4 && (w ?? 6 * HOUR) / T <= 4); }
// 4. Different cells
{ const rnd = { seed: 5 }, tries = []; for (let i = 0; i < (quick ? 24 : 70); i++) { const parts = Object.fromEntries(PART_IDS.map((p) => [p, Math.exp((random(rnd) + random(rnd) - 1) * 2.6)])), wish = Object.fromEntries(ACTION_IDS.map((a) => [a, random(rnd) < 0.25 ? 0 : random(rnd)])), r = run(none(), { taste: { parts, energy: 0.5 + random(rnd), growth: 0.5 + random(rnd) }, wish, seed: 1 + i % 5, step: 15 }); if (r.t) tries.push({ t: r.t, who: Object.entries(r.log.who).filter(([k]) => k !== 'none').sort((a, b) => b[1] - a[1])[0]?.[0] || 'none', end: R.identity(r.s), wish, build: R.build(r.s) }); }
  const best = Math.min(...tries.map((x) => x.t)), by = {}; for (const x of tries) if (!by[x.end] || x.t < by[x.end].t) by[x.end] = x; say('Best run found', min(best), 'at least 0.6 of the plain one', best / T >= 0.6);
  const ok = Object.entries(by).filter(([k, x]) => k !== 'none' && x.t <= best * 1.25); say('Best run per identity at the end', Object.entries(by).sort((a, b) => a[1].t - b[1].t).map(([k, x]) => `${IDENTITIES[k].name} ${min(x.t)}`).join(', '), 'four within 25% of the best', ok.length >= 4);
  for (const [k, x] of Object.entries(by)) say(`   ${IDENTITIES[k].name}`, Object.entries(x.build).map(([p, n]) => `${PARTS[p].name.toLowerCase()} ${n}`).join(', ')); }
// 5. Later runs, and each puddle
{ const t = [[], [], []]; for (const seed of seeds) { const l = none(); for (let i = 0; i < 3; i++) { const o = R.starts(l), r = run(l, { seed: seed * 3 + i, pick: o[seed % 3]?.id }); t[i].push(r.t); l.genes += R.payout(r.s); l.runs.push({}); let g; while ((g = R.genes(l).filter((x) => x.ok).sort((x, y) => (x.id === 'quick' ? 0 : x.cost) - (y.id === 'quick' ? 0 : y.cost))[0])) R.buyGene(l, g.id); } }
  const m = t.map(med); say('Run 2 and 3 against run 1', m.slice(1).map((x) => (x / m[0]).toFixed(2)).join(', '), '0.4 to 0.8', m[1] / m[0] >= 0.4 && m[1] / m[0] <= 0.8);
  const p = Object.keys(R.PUDDLES).map((k) => [k, many({ pick: k })]), ts = p.map((x) => x[1] ?? 1e9); say('Each puddle, without genes', p.map(([k, x]) => `${k} ${min(x)}`).join(', '), 'at most 1.35 apart', Math.max(...ts) / Math.min(...ts) <= 1.35); }
// 6. Short visits: five minutes, four times during a long run
{ const day = (open) => { const r = run(none(), { until: (s) => s.t >= 14 * HOUR, max: 15 * HOUR, open, step: 30 }); return r.s.growth; }, always = day(() => true), visits = day((t) => [0, 3, 6, 10, 13.8].some((h) => t >= h * HOUR && t < h * HOUR + 5 * MIN)); const m = (always / visits) ** 0.55; say('Genes after 14 hours, always there against five visits', m.toFixed(1), '1.5 to 3 times', m >= 1.5 && m <= 3); }
// 7. Inside a body: every action has to matter there too
{ const go = (wish) => { const r = run(none(), {}); R.enterBody(r.s); const s = r.s, g0 = s.growth, t0 = s.t; while (s.t - t0 < 2 * HOUR) { buy(s, {}, { buys: [] }); R.plan(s, wish); while (s.waiting.length) { const o = R.options(s, 0).filter((x) => x.legal).map((x) => [x, worth(s, x, wish)]).sort((a, b) => b[1] - a[1])[0]; if (!o || R.choose(s, o[0].id) === false) break; } if (s.pot >= R.room(s) * 0.97) R.choose(s, s.body.fed ? 'open:growth' : 'open:creature'); R.tick(s, 20); } return (s.growth - g0); };
  const all = go(ALL), one = ACTION_IDS.map((a) => [a, go({ eat: 0, store: 0, copy: 0, move: 0, [a]: 1 }) / all]); say('Inside a body, one action against all four', one.map(([a, x]) => `${a} ${x.toFixed(2)}`).join(', '), 'none above 1.2', one.every(([, x]) => x <= 1.2)); }
const w = Math.max(...out.map((r) => r[1].length)), w2 = Math.min(74, Math.max(...out.map((r) => r[2].length))); console.log(`${R.name} (${id})`); for (const r of out) console.log(`${r[0]}  ${r[1].padEnd(w)}  ${r[2].padEnd(w2)}  ${r[3]}`);
const bad = out.filter((r) => r[0] === '!!').length; console.log(bad ? `${bad} outside the target` : 'all inside the targets'); void RESET_STAGE;
