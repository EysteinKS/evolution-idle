// Checks of what is written down, and of the rules. node play/test.mjs [data]
import * as T from './rules/tree.js'; import * as C from './rules/cards.js'; import * as Me from './rules/meta.js';
import { readFileSync, readdirSync } from 'node:fs'; import { pen, half, rock, art } from './ui/art.js';
const at = (f) => new URL(f, import.meta.url), read = (f) => readFileSync(at(f), 'utf8');
let bad = 0; const no = (...a) => { bad++; console.log('✗', ...a); };
// pairs: both halves and what they make are families
for (const [p, r] of Object.entries(C.MIX)) { const l = p.split('+'); if (l.length !== 2 || !C.FAMS.includes(r) || l.some((f) => !C.FAMS.includes(f) && !C.GUESTS[f])) no('pair', p, r); if (l[0] > l[1]) no('a pair is written in order', p); }
for (const f of C.FAMS) if (!C.isPlain(f) && !Object.values(C.MIX).includes(f)) no('nobody can make', f);
// pictures: every face, everybody who comes by, everything the world asks
for (const f of C.FAMS) for (const l of [0, 1, 2]) { const k = C.face(f, l); if (!C.KINDS[k]) no('no words for', k); if (!pen(k)) no('no picture of', k); }
for (const k of Object.keys(C.GUESTS)) if (!C.KINDS[k] || !pen(k)) no('no words or picture for', k);
for (const k of Object.keys(C.VISITORS)) if (!half(k) || !rock(k) || !C.HELPS[k]) no('no picture of', k);
for (const k of Object.keys(C.WORLD)) if (!half(C.WORLD[k].icon || k) && !rock(C.WORLD[k].icon || k)) no('no picture of', k);
for (const k in C.ASKS) if (!rock(C.ASKS[k].pic || k)) no('no picture of', k);
for (const [k, d] of Object.entries(C.IDEAS)) if (!pen(d.icon)) no('no picture of', k);
for (const q of [...Me.GOALS, ...Me.CHALLENGES]) if (q.icon && q.icon !== 'gene' && art(q.icon) === art('gene')) no('no picture for', q.id, q.icon);
for (const q of C.REASONS) for (const f of q.c || []) if (!C.SPECIAL.includes(f)) no('a reason gives nobody', q.t, f);
for (const f of C.SPECIAL) if (!C.REASONS.some((q) => q.c?.includes(f))) no('no age makes', f);
// every card can get into the first deck: from a tree, or from a challenge
for (const f of C.SPECIAL) if (!T.TREES[0].nodes.some((n) => n.card === f) && !Me.giverOf(f)) no('no way into the first deck', f);
// trees
const seen = new Set(), code = ['life.js', 'meta.js'].map((f) => read(`./rules/${f}`)).join('') + readdirSync(at('./ui')).filter((f) => f.endsWith('.js') && f !== 'later.js').map((f) => read(`./ui/${f}`)).join(''); let total = 0;
for (const t of T.TREES) { let levels = 0; const kinds = {};
  for (const n of t.nodes) { if (seen.has(n.id)) no('twice', n.id); seen.add(n.id); levels += n.max; kinds[n.kind] = (kinds[n.kind] || 0) + 1; for (const [p, l] of n.from) if (!T.NODE[p]) no('no parent', n.id, p); else if (l > T.NODE[p].max) no('asks too much', n.id, p, l);
    if (n.stat && !T.STATS[n.stat]) no('no words for a number', n.id, n.stat); if (n.key && !T.KEYS[n.key]) no('no words for a rule', n.id, n.key); if (n.or && T.NODE[n.or]?.or !== n.id) no('a fork goes both ways', n.id); if (n.goal && !Me.GOALS.some((g) => g.id === n.goal)) no('no such goal', n.id, n.goal); if (/undefined|NaN/.test(T.textOf(n, 1)) || !T.textOf(n, 1)) no('text', n.id, T.textOf(n, 1)); }
  const got = new Set(); for (let go = 1; go;) { go = 0; for (const n of t.nodes) if (!got.has(n.id) && (!n.from.length || n.from.some(([p]) => got.has(p)))) { got.add(n.id); go = 1; } } for (const n of t.nodes) if (!got.has(n.id)) no('out of reach', n.id);
  total += t.nodes.length; console.log(t.id, t.nodes.length, 'nodes', levels, 'levels', JSON.stringify(kinds)); }
// every number and rule that can be bought is read somewhere. Those that end in a sign are read by their first part. The last node of all only has something to say
for (const s of new Set(Object.values(T.NODE).map((n) => n.stat || n.key).filter(Boolean))) { const b = s.replace(/(start|earn|new|late|body|town)[FTCB]$/, '$1'), base = s.replace(/\d$/, ''); if (!(b !== s ? code.includes(`'${b}`) || code.includes('own(G, w + ') : new RegExp(`['.]${s}\\b`).test(code) || code.includes(`'${base}' + `))) if (s !== 'outside') no('nothing reads', s); }
console.log(total, 'nodes', C.FAMS.length, 'cards with three faces', Object.keys(C.MIX).length, 'pairs', Me.GOALS.length, 'goals');
if (process.argv[2] !== 'data') bad += (await import('./test-rules.mjs')).rules(+process.argv[2] || 48);
console.log(bad ? `${bad} wrong` : 'all good'); process.exitCode = bad ? 1 : 0;
