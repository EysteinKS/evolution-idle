// Checks of the rules. node test.mjs
import * as T from './rules/tree.js'; import * as C from './rules/cards.js';
let bad = 0; const no = (...a) => { bad++; console.log('✗', ...a); };
// cards
for (const [p, r] of Object.entries(C.COMBOS)) { const [a, b] = p.split('+'), K = C.KINDS; if (!K[a] || !K[b] || !K[r] || K[a].l !== K[b].l || K[a].l !== K[r].l) no('pair', p, r); }
for (const [k, d] of Object.entries(C.KINDS)) if (d.up && d.up !== 'idea' && C.KINDS[d.up]?.l !== d.l + 1) no('up', k, d.up);
// trees
const seen = new Set(); let total = 0;
for (const t of T.TREES) {
  let levels = 0, cost = 0; const kinds = {};
  for (const n of t.nodes) { if (seen.has(n.id)) no('twice', n.id); seen.add(n.id); levels += n.max; kinds[n.kind] = (kinds[n.kind] || 0) + 1; for (let l = 0; l < n.max; l++) cost += T.priceOf(n, l);
    for (const [p, l] of n.from) if (!T.NODE[p]) no('no parent', n.id, p); else if (l > T.NODE[p].max) no('asks too much', n.id, p, l);
    if (n.stat && !T.STATS[n.stat]) no('stat', n.id, n.stat); if (n.key && !T.KEYS[n.key]) no('key', n.id, n.key); if (n.card && !C.KINDS[n.card]) no('card', n.id); if (n.world && !C.WORLD[n.world]) no('world', n.id); if (n.or && T.NODE[n.or]?.or !== n.id) no('or', n.id, n.or); }
  const got = new Set(); for (let go = 1; go;) { go = 0; for (const n of t.nodes) if (!got.has(n.id) && (!n.from.length || n.from.some(([p]) => got.has(p)))) { got.add(n.id); go = 1; } } for (const n of t.nodes) if (!got.has(n.id)) no('out of reach', n.id);
  total += t.nodes.length; console.log(t.id, t.nodes.length, 'nodes', levels, 'levels', 'price of all', cost, JSON.stringify(kinds)); }
const used = new Set(Object.values(T.NODE).map((n) => n.stat || n.key)); for (const k of [...Object.keys(T.STATS), ...Object.keys(T.KEYS)]) if (!used.has(k)) no('nobody uses', k);
console.log(total, 'nodes', Object.keys(C.KINDS).length, 'cards', Object.keys(C.COMBOS).length, 'pairs');
if (process.argv[2] !== 'data') { try { const { rules } = await import('./test-rules.mjs'); bad += rules(); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; } }
console.log(bad ? `${bad} wrong` : 'all good'); process.exitCode = bad ? 1 : 0;
