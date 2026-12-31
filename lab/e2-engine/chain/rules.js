// "Set off": a pulse runs round the cell, parts set each other off, and every step in a chain works harder than the last.
import { PARTS, PART_IDS, STAGES, RESET_STAGE } from '../parts.js';
export const id = 'chain', name = 'Set off', saveVersion = 1;
export const idea = 'A pulse runs round the cell, and every part works once a round. Some parts set off others, and each step in a chain works harder than the last: ×1, ×2, ×3 and so on. The order is your engine.';
export const tryThis = 'Moving is free: drag one part onto another. What works last works hardest, so end on energy to build and on growth to finish.';

/** e and g: energy and growth a level 1 part makes at ×1. from: the stage it arrives in. */
export const KINDS = {
  chloroplast: { e: 1.2, g: 0, from: 0, rule: 'Light hits them all: sets off every other chloroplast.' },
  mitochondrion: { e: 0.15, g: 0.05, from: 0, rule: 'Runs hot: counts as two steps. Sets off the next part.' },
  ribosome: { e: 0, g: 1.25, from: 0, rule: 'End of the assembly line: sets off nothing.' },
  flagellum: { e: 0.95, g: 0, from: 0, rule: 'Swims past one part and sets off the one after it.' },
  lysosome: { e: 0.35, g: 0.2, from: 1, rule: 'Eats leftovers: carries on a chain that has ended. Sets off the next part.' },
  nucleus: { e: 0.4, g: 0.6, from: 1, rule: 'Sends out orders: sets off every ribosome.' },
  centriole: { e: 0, g: 0.5, from: 2, rule: 'Pulls both ways: sets off the part before it and the one after it.' },
  golgi: { e: 0, g: 0, copy: 0.5, from: 3 },
  vacuole: { e: 0.7, g: 0.7, from: 2, rule: 'Saves its work for the very end of the chain. Sets off nothing.' },
};
/** How much of its neighbour's work a golgi body makes. */
const copies = (l) => KINDS.golgi.copy + 0.1 * l;
/** What a part does, in one sentence. Two genes change it. */
export const ruleOf = (own, k, l = 1) => (k === 'golgi' ? `Makes ${Math.round(copies(l) * 100)}% of what the part before it makes, then sets that part off.` : k === 'ribosome' && own.rough ? 'Bolted to a membrane: sets off the next part.' : k === 'chloroplast' && own.symbiosis ? 'Light hits them all: sets off every other chloroplast and mitochondrion.' : KINDS[k].rule);
/** Does this kind set off anything at all? */
export const sends = (k, own) => k !== 'vacuole' && (k !== 'ribosome' || !!own.rough);
/** Seconds in a round, growth needed for each stage, and prices: [first, times this for every next one]. */
export const NUM = { round: 10, growth: [0, 30, 360, 5000, 75000, 450000, 2250000], place: [8, 3.5], level: [6, 2.25], step: 1.5 };
export const mod = (i, n) => ((i % n) + n) % n;

/** Which places the part at place i sets off, in order. */
export function targets(ring, own, i) {
  const n = ring.length, all = (...kinds) => { const out = []; for (let k = 1; k < n; k++) { const j = mod(i + k, n); if (kinds.includes(ring[j])) out.push(j); } return out; }, next = mod(i + 1, n), prev = mod(i - 1, n);
  switch (ring[i]) {
    case 'chloroplast': return own.symbiosis ? all('chloroplast', 'mitochondrion') : all('chloroplast');
    case 'nucleus': return all('ribosome');
    case 'ribosome': return own.rough ? [next] : [];
    case 'vacuole': return [];
    case 'flagellum': return [mod(i + 2, n)];
    case 'golgi': return [prev];
    case 'centriole': return [prev, next];
    default: return [next];
  }
}
/** One round. Returns the steps in order: { i, x, from, how, chain }. how: pulse, set, rest (a lysosome) or late (a vacuole). */
const seen = new Map();
export function round(ring, own = {}) {
  const key = ring.join() + (own.symbiosis ? 's' : '') + (own.rough ? 'r' : '') + (own.twice ? 't' : '');
  let r = seen.get(key); if (r) return r;
  const n = ring.length, left = Array(n).fill(own.twice ? 2 : 1), worked = Array(n).fill(0), steps = [];
  let chain = 0;
  for (let s = 0; s < n; s++) {
    if (worked[s]) continue;
    let x = 0, last = s; const queue = [[s, -1, 'pulse']], late = [];
    const work = (i, from, how) => { x += ring[i] === 'mitochondrion' ? 2 : 1; steps.push({ i, x, from, how, chain }); last = i; };
    for (;;) {
      if (!queue.length) { let k = 0; for (; k < n; k++) { const j = mod(last + 1 + k, n); if (ring[j] === 'lysosome' && left[j]) { queue.push([j, last, 'rest']); break; } } if (k === n) break; }
      const [i, from, how] = queue.shift(); if (!left[i]) continue;
      left[i]--; worked[i]++;
      if (ring[i] === 'vacuole') late.push([i, from]); else work(i, from, how);
      for (const j of targets(ring, own, i)) if (j !== i && left[j]) queue.push([j, i, 'set']);
    }
    for (const [i, from] of late) work(i, from, 'late');
    chain++;
  }
  r = { steps, chains: chain, longest: Math.max(0, ...steps.map((q) => q.x)) };
  if (seen.size > 60000) seen.clear(); seen.set(key, r); return r;
}
/** Every level adds 35% to what a kind makes. */
const power = (l) => NUM.step ** ((l || 1) - 1);
/** What the part at place i makes at ×1, levels included. */
export function makes(s, i) { const k = s.ring[i], l = s.levels[k] || 1, K = KINDS[k];
  if (k === 'golgi') { const p = s.ring[mod(i - 1, s.ring.length)]; if (p === 'golgi') return { e: 0, g: 0 }; const m = power(s.levels[p]) * copies(l); return { e: KINDS[p].e * m, g: KINDS[p].g * m }; }
  return { e: K.e * power(l), g: K.g * power(l) }; }
export function rates(s) { let e = 0, g = 0; const u = s.ring.map((_, i) => makes(s, i));
  for (const q of round(s.ring, s.own).steps) { e += u[q.i].e * q.x; g += u[q.i].g * q.x; }
  return { energy: 0.15 + e * s.pace / NUM.round, growth: 0.02 + g * s.pace / NUM.round }; }

export const start = (lasting, seed) => { const o = lasting.owned; return { seed, t: 0, energy: 12, growth: 0, stage: 0, ring: [], levels: {}, free: true, rebuilt: 0, best: 0, own: { ...o }, pace: o.quick ? 1.4 : 1 }; };
export function tick(s, dt) { const r = rates(s); s.t += dt; s.energy += r.energy * dt; s.growth += r.growth * dt; while (s.stage < STAGES.length - 1 && s.growth >= NUM.growth[s.stage + 1]) s.stage++; }
export const placePrice = (n) => Math.ceil(NUM.place[0] * NUM.place[1] ** n);
export const levelPrice = (s, k) => Math.ceil(NUM.level[0] * NUM.level[1] ** ((s.levels[k] || 1) - 1));
/** A bigger cell makes better parts: a kind you haven't used yet starts at the level of the stage. */
export const firstLevel = (s) => s.stage + 1 + (s.own.stock ? 2 : 0);
/** Every stage lets you turn one part into another kind, for nothing. Unused ones are kept. */
export const rebuilds = (s) => s.stage + 1 - s.rebuilt;
export const arrived = (s, k) => !!s.own.toolbox || s.stage >= KINDS[k].from;
export function choices(s) {
  const out = [], n = s.ring.length, places = STAGES[s.stage].places, put = (c) => out.push({ ...c, ok: c.legal && s.energy >= c.cost });
  for (const k of PART_IDS) if (s.ring.includes(k)) put({ id: 'level:' + k, part: k, kind: 'level', name: `${PARTS[k].name} ${s.levels[k]} → ${s.levels[k] + 1}`, text: ruleOf(s.own, k, s.levels[k]), cost: levelPrice(s, k), legal: true });
  if (n < places) for (const k of PART_IDS) for (let i = 0; i <= n; i++) put({ id: `add:${k}:${i}`, part: k, kind: 'add', name: `${PARTS[k].name} in place ${i + 1}`, text: ruleOf(s.own, k, s.levels[k] || firstLevel(s)), cost: placePrice(n), legal: arrived(s, k) });
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (s.ring[i] !== s.ring[j]) put({ id: `swap:${i}:${j}`, part: s.ring[i], kind: 'move', name: `Swap places ${i + 1} and ${j + 1}`, text: 'Moving is free', cost: 0, legal: s.free });
  for (let i = 0; i < n; i++) for (const k of PART_IDS) if (k !== s.ring[i]) put({ id: `rebuild:${i}:${k}`, part: k, kind: 'rebuild', name: `${PARTS[s.ring[i]].name} → ${PARTS[k].name}`, text: ruleOf(s.own, k, s.levels[k] || firstLevel(s)), cost: 0, legal: rebuilds(s) > 0 && arrived(s, k) });
  return out;
}
export function choose(s, id) { const done = act(s, id); if (done) s.best = Math.max(s.best, round(s.ring, s.own).longest); return done; }
function act(s, id) {
  const [what, a, b] = id.split(':'), n = s.ring.length, pay = (c) => (s.energy >= c ? ((s.energy -= c), (s.free = true)) : false);
  if (what === 'level') { if (!s.ring.includes(a) || !pay(levelPrice(s, a))) return false; s.levels[a]++; return true; }
  if (what === 'add') { const i = b == null ? n : +b; if (n >= STAGES[s.stage].places || !KINDS[a] || !(i >= 0 && i <= n) || !arrived(s, a) || !pay(placePrice(n))) return false; s.ring.splice(i, 0, a); s.levels[a] ||= firstLevel(s); return true; }
  if (what === 'swap') { const i = +a, j = +b; if (!(i >= 0 && j >= 0 && i < n && j < n && i !== j)) return false; [s.ring[i], s.ring[j]] = [s.ring[j], s.ring[i]]; s.free = false; return true; }
  if (what === 'rebuild') { if (!(+a >= 0 && +a < n) || !KINDS[b] || s.ring[+a] === b || !arrived(s, b) || rebuilds(s) < 1) return false; s.ring[+a] = b; s.levels[b] ||= firstLevel(s); s.rebuilt++; return true; }
  return false;
}
/** What to call a cell like this: the kind it has most of, and the runner-up. */
const NOUN = { chloroplast: 'pond scum', mitochondrion: 'boiler room', ribosome: 'protein works', flagellum: 'swimmer', lysosome: 'scavenger', nucleus: 'head office', centriole: 'tug of war', golgi: 'post office', vacuole: 'larder' };
const ADJ = { chloroplast: 'Leafy', mitochondrion: 'Overheated', ribosome: 'Fast-growing', flagellum: 'Swimming', lysosome: 'Hungry', nucleus: 'Bossy', centriole: 'Undecided', golgi: 'Well-packed', vacuole: 'Thrifty' };
export function nickname(s) {
  const b = build(s), top = Object.keys(b).sort((x, y) => b[y] - b[x]); if (!top.length) return 'An empty bubble';
  if (top.length === 1) return `Just a ${NOUN[top[0]]}`.replace('a pond', 'pond'); return `${ADJ[top[1]]} ${NOUN[top[0]]}`;
}
export const build = (s) => { const o = {}; for (const k of s.ring) o[k] = (o[k] || 0) + s.levels[k]; return o; };
export const payout = (s) => (s.stage < RESET_STAGE ? 0 : Math.floor(4 * (s.growth / NUM.growth[RESET_STAGE]) ** 0.4));
export const nextStage = (s) => NUM.growth[s.stage + 1] ?? null;
const GENES = [
  { id: 'toolbox', name: 'Whole toolbox', text: 'All nine parts from the first minute', cost: 1 },
  { id: 'stock', name: 'Good stock', text: 'New parts start two levels higher', cost: 1 },
  { id: 'symbiosis', name: 'Endosymbiosis', text: 'Chloroplasts set off mitochondria too. Both were bacteria once', cost: 2 },
  { id: 'rough', name: 'Rough membrane', text: 'Ribosomes set off the next part instead of nothing', cost: 2 },
  { id: 'quick', name: 'Quick pulse', text: 'Rounds go 40% faster', cost: 3 },
  { id: 'twice', name: 'Second wind', text: 'Every part can work twice a round', cost: 7 },
];
export const genes = (l) => GENES.map((g) => ({ ...g, owned: !!l.owned[g.id], ok: !l.owned[g.id] && l.genes >= g.cost }));
export function buyGene(l, id) { const g = genes(l).find((x) => x.id === id); if (!g?.ok) return false; l.genes -= g.cost; l.owned[id] = 1; return true; }
