// Kin: every part carries one or two traits, and parts count the traits of the others.
// One rule for copies, everywhere: a part only counts other kinds, never its own copies.
import { PARTS, PART_IDS, STAGES, RESET_STAGE } from '../parts.js';

export const id = 'kin', name = 'Kin', saveVersion = 1;
export const idea = 'Every part carries one or two traits: Food, Code, Thread or Bag. Parts get stronger by counting the traits of the others, so the company you keep is what your cell becomes.';
export const tryThis = 'Tap a place to fill it, grow it or swap it. You see what a newcomer does to everyone before you pay. A part never counts its own copies, and only a relative, one that shares a trait, can take over a place.';

export const TRAITS = {
  food: { name: 'Food', why: 'Lives off food' },
  code: { name: 'Code', why: 'Carries or reads genes' },
  thread: { name: 'Thread', why: 'Built from protein threads, or hauled along them' },
  bag: { name: 'Bag', why: 'A bag of membrane' },
};

/** makes: [energy, growth] per second at size 1. price: energy for size 1. from: the stage it turns up at. why: why it has its traits. */
export const KINDS = {
  chloroplast: { traits: ['code'], makes: [0.72, 0], price: 120, from: 0, why: 'Once a free bacterium. Moved in, kept its own genes.' },
  flagellum: { traits: ['thread', 'food'], makes: [0.8, 0], price: 120, from: 0, why: 'A bundle of threads that rows towards lunch.' },
  lysosome: { traits: ['bag', 'food'], makes: [0.9, 0], price: 120, from: 0, why: 'A bag of acid. Not picky.' },
  vacuole: { traits: ['bag'], makes: [1, 0], price: 120, from: 0, why: 'A bag. That is the whole idea.' },
  ribosome: { traits: ['code'], makes: [0, 0.16], price: 120, from: 0, why: 'Reads genes aloud, in protein.' },
  golgi: { traits: ['bag', 'thread'], makes: [0, 0.16], price: 120, from: 0, why: 'Packs bags and sends them off along the threads.' },
  mitochondrion: { traits: ['food', 'code'], makes: [0.8, 0], price: 160, from: 1, why: 'Burns food. Has its own genes and never lets you forget it.' },
  nucleus: { traits: ['code', 'bag'], makes: [0.25, 0.05], price: 240, from: 2, why: 'All the genes, in a double bag.' },
  centriole: { traits: ['thread'], makes: [0, 0.16], price: 240, from: 3, why: 'Made of threads. Pulls on threads.' },
};
const COUNTS = { flagellum: 'food', ribosome: 'code', golgi: 'thread', vacuole: 'bag' }; // these four simply count one trait
const PLUS = { food: 0.6, code: 0.5, thread: 0.6, bag: 0.6, light: 0.3, kinds: 0.35, twins: 0.8, meal: 0.3, power: 0.5, order: 0.08 };
const STEP = 2; // every size costs twice the last
const GROWTH = [0, 250, 1500, 6500, 24000, 90000, 360000]; // growth needed for each stage
const BASE = { energy: 1.6, growth: 0.16 }; // something always leaks in
const pct = (x) => `${Math.round(x * 100)}%`;

export const start = (lasting, seed) => ({ seed, t: 0, energy: 240, growth: 0, stage: 0, genes: { ...lasting.owned }, parts: [], ghost: null });
export const places = (s) => Math.min(9, STAGES[s.stage].places + (s.genes.roomy ? 1 : 0));
export const traitsOf = (s, k) => (k === 'ribosome' && s.genes.rough ? ['code', 'bag'] : KINDS[k].traits);
/** Relatives share a trait. Only a relative can take over a place. */
export const related = (s, a, b) => traitsOf(s, a).some((t) => traitsOf(s, b).includes(t));
export const known = (s, k) => s.stage >= KINDS[k].from || !!s.genes.genome;
const price = (k, size) => Math.ceil(KINDS[k].price * STEP ** (size - 1));

/** The whole rule. Calls each(k, j, why, plus) for all that one part of kind j does for every part of kind k. */
function company(s, each) {
  const n = {}, g = s.genes; let kinds = 0, food = false;
  for (const p of s.parts) if (n[p.kind]) n[p.kind]++; else { n[p.kind] = 1; kinds++; }
  const ghost = g.leftovers ? s.ghost : null;
  for (const k in n) food ||= traitsOf(s, k).includes('food');
  if (ghost) food ||= traitsOf(s, ghost).includes('food');
  for (const k in n) {
    const mine = COUNTS[k], count = (j, seen) => { const t = traitsOf(s, j);
      if (k === 'ribosome' && g.rough) { if (t.includes('code') || t.includes('bag')) each(k, seen, t.includes('code') ? 'code' : 'bag', PLUS.code); }
      else if (t.includes(mine)) each(k, seen, mine, PLUS[mine]); };
    if (mine && ghost && ghost !== k) count(ghost, 'ghost');
    for (const j in n) if (j !== k) {
      if (mine) count(j, j);
      else if (k === 'chloroplast') { if (!food || g.power) each(k, j, 'light', PLUS.light); }
      else if (k === 'lysosome') each(k, j, 'kinds', PLUS.kinds / n[j]);
      else if (k === 'centriole') { if (n[j] > 1) each(k, j, 'twins', PLUS.twins / n[j]); }
      if (j === 'mitochondrion' && (g.power || traitsOf(s, k).includes('food'))) each(k, j, 'meal', g.power ? PLUS.power : PLUS.meal);
      if (j === 'nucleus') each(k, j, 'order', PLUS.order * kinds);
    }
  }
  return n;
}
/** How every part is doing: [{kind, size, bonus, energy, growth}]. bonus 1.2 means 120% more than it would make alone. */
export function inspect(s) {
  const bonus = {}, n = {}; for (const p of s.parts) { n[p.kind] = (n[p.kind] || 0) + 1; bonus[p.kind] = 0; }
  company(s, (k, j, why, plus) => { bonus[k] += plus * (j === 'ghost' ? 1 : n[j]); });
  const quick = s.genes.quick ? 1.5 : 1;
  return s.parts.map(({ kind, size }) => { const m = size * (1 + bonus[kind]) * quick, [e, g] = KINDS[kind].makes; return { kind, size, bonus: bonus[kind], energy: e * m, growth: g * m }; });
}
/** Who helps whom: [{from, to, why, plus}] with places as numbers. from is -1 for the ghost. */
export function bonds(s) {
  const out = [], at = (k) => s.parts.flatMap((p, i) => (p.kind === k ? [i] : []));
  company(s, (k, j, why, plus) => { for (const to of at(k)) for (const from of j === 'ghost' ? [-1] : at(j)) out.push({ from, to, why, plus }); });
  return out;
}
export function rates(s) { let { energy, growth } = BASE; for (const p of inspect(s)) { energy += p.energy; growth += p.growth; } return { energy, growth }; }

export function tick(s, seconds) { // only choices change the rates, so one long step is exact
  const r = rates(s); s.t += seconds; s.energy += r.energy * seconds; s.growth += r.growth * seconds;
  while (s.stage < STAGES.length - 1 && s.growth >= GROWTH[s.stage + 1]) s.stage++;
}

/** What a part counts, in words. */
export const textOf = (s, k) => ({
  chloroplast: `+${pct(PLUS.light)} for each part of another kind${s.genes.power ? '' : ', as long as nothing in the cell carries Food'}`,
  flagellum: `+${pct(PLUS.food)} for each Food on other kinds`,
  lysosome: `+${pct(PLUS.kinds)} for each other kind in the cell`,
  vacuole: `+${pct(PLUS.bag)} for each Bag on other kinds`,
  ribosome: s.genes.rough ? `+${pct(PLUS.code)} for each part of another kind with Code or Bag` : `+${pct(PLUS.code)} for each Code on other kinds`,
  golgi: `+${pct(PLUS.thread)} for each Thread on other kinds`,
  mitochondrion: s.genes.power ? `Gives all other kinds +${pct(PLUS.power)}` : `Gives other kinds that carry Food +${pct(PLUS.meal)}`,
  nucleus: `Gives all other kinds +${pct(PLUS.order)} for each kind in the cell`,
  centriole: `+${pct(PLUS.twins)} for each other kind you have two or more of`,
})[k];

/** What the cell has become. Only a name, it changes nothing. */
export function identity(s) {
  const n = build(s), all = s.parts.length, kinds = Object.keys(n).length, c = (k) => n[k] || 0; if (!all) return 'Empty bubble';
  const twins = Object.values(n).filter((x) => x > 1).length, tr = { food: 0, code: 0, thread: 0, bag: 0 };
  for (const p of s.parts) for (const t of traitsOf(s, p.kind)) tr[t]++;
  if (all < 3) return 'Undecided';
  if (all >= 5 && kinds === all) return 'Menagerie';
  if (twins >= 3 && c('centriole')) return 'Ark';
  if (all >= 5 && Math.max(...Object.values(n)) > all / 2) return 'Monoculture';
  if (c('chloroplast') && (!tr.food || (s.genes.power && c('chloroplast') > 1))) return 'Light cell';
  const top = Math.max(...Object.values(tr)), [a, b] = Object.keys(tr).filter((t) => tr[t] === top);
  if (a === 'food') return c('lysosome') > c('flagellum') ? 'Scavenger' : c('mitochondrion') > c('flagellum') ? 'Furnace' : 'Hunter';
  if (a === 'code') return b === 'bag' ? 'Archive' : 'Library';
  return a === 'thread' ? (b === 'bag' ? 'Mail room' : 'Rigging') : 'Larder';
}

/** Choice ids: add:<kind>, grow:<place>, swap:<place>:<kind> */
function look(s, cid) {
  const [verb, a, b] = cid.split(':');
  if (verb === 'add') return KINDS[a] ? { verb, kind: a, size: s.genes.genome ? 3 : 1, cost: price(a, 1), legal: known(s, a) && s.parts.length < places(s) } : null;
  const i = +a, p = s.parts[i]; if (!p) return null;
  if (verb === 'grow') return { verb, i, kind: p.kind, size: p.size + 1, cost: price(p.kind, p.size + 1), legal: true };
  if (verb === 'swap' && KINDS[b] && b !== p.kind) return { verb, i, kind: b, size: p.size, old: p.kind, cost: Math.ceil(price(b, p.size + 1) * (s.genes.leftovers ? 0.5 : 1)), legal: known(s, b) && related(s, p.kind, b) };
  return null;
}
export function choices(s) {
  const ids = PART_IDS.map((k) => 'add:' + k); s.parts.forEach((p, i) => { ids.push('grow:' + i); for (const k of PART_IDS) if (k !== p.kind) ids.push(`swap:${i}:${k}`); });
  return ids.map((cid) => { const c = look(s, cid);
    return { id: cid, part: c.kind, kind: c.verb, place: c.i, size: c.size, cost: c.cost, legal: c.legal, ok: c.legal && s.energy >= c.cost, text: textOf(s, c.kind),
      name: c.verb === 'add' ? PARTS[c.kind].name : c.verb === 'grow' ? `${PARTS[c.kind].name} ${c.size - 1} → ${c.size}` : `${PARTS[c.kind].name} instead of ${PARTS[c.old].name.toLowerCase()}` }; });
}
export function choose(s, cid) {
  const c = look(s, cid); if (!c || !c.legal || s.energy < c.cost) return false;
  s.energy -= c.cost;
  if (c.verb === 'add') s.parts.push({ kind: c.kind, size: c.size }); else { if (c.verb === 'swap') s.ghost = c.old; s.parts[c.i] = { kind: c.kind, size: c.size }; }
  return true;
}
export const build = (s) => { const b = {}; for (const p of s.parts) b[p.kind] = (b[p.kind] || 0) + 1; return b; };
export const payout = (s) => (s.stage < RESET_STAGE ? 0 : Math.floor(5 * (s.growth / GROWTH[RESET_STAGE]) ** 0.55));
export const nextStage = (s) => GROWTH[s.stage + 1] ?? null;
export const thisStage = (s) => GROWTH[s.stage];

const GENES = [
  ['quick', 'Quick metabolism', 'Everything makes 50% more', 2],
  ['rough', 'Rough membrane', 'Ribosomes count and carry Bag', 3],
  ['power', 'Powerhouse of the cell', `Mitochondria give all others +${pct(PLUS.power)}. Chloroplasts accept Food`, 3],
  ['leftovers', 'Leftovers', 'Swaps cost half. The last part you threw out still counts, as a ghost', 3],
  ['genome', 'Whole genome', 'All kinds at once, from size 3', 3],
  ['roomy', 'Roomy membrane', 'One more place, up to nine', 4],
];
export const genes = (l) => GENES.map(([gid, title, text, cost]) => ({ id: gid, name: title, text, cost, owned: !!l.owned[gid], ok: !l.owned[gid] && l.genes >= cost }));
export function buyGene(l, gid) { const g = genes(l).find((x) => x.id === gid); if (!g?.ok) return false; l.genes -= g.cost; l.owned[gid] = 1; return true; }
