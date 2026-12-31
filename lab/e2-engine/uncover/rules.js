// Uncover: parts wait in rows, and each one sits on a bonus. At work, a part leaves its bonus open. Back in the row, it covers it again.
import { PARTS, PART_IDS, STAGES, RESET_STAGE } from '../parts.js';
import { random } from '../../shared/util.js';
export const id = 'uncover', name = 'Uncover', saveVersion = 1;
export const idea = 'Every waiting part sits on a bonus. Put the part to work and both are yours. Two small parts merge into a middle one, two middle ones into a big one, but the two you use go back to their rows and cover their bonuses again.';
export const tryThis = 'The cell is small, so keep asking which bonus you want open and which one you can do without. From the second run on, the bonuses lie somewhere else every time.';

/** Three rows, each with three sizes. A track is one part's stretch of a row: 4 small, 2 middle, 1 big. */
export const ROWS = [['lysosome', 'mitochondrion', 'chloroplast'], ['ribosome', 'golgi', 'nucleus'], ['vacuole', 'flagellum', 'centriole']];
export const SIZES = ['Small', 'Middle', 'Big'];
const ORDER = ROWS.flat(), SIZE = Object.fromEntries(ROWS.flatMap((r) => r.map((p, z) => [p, z]))), ROW = Object.fromEntries(ROWS.flatMap((r, i) => r.map((p) => [p, i])));
export const sizeOf = (p) => SIZE[p], rowOf = (p) => ROW[p];

/** All the numbers in one place. */
export const T = {
  base: [0.15, 0.03], // energy and growth a second of an empty cell
  makes: { lysosome: [0.3, 0], mitochondrion: [2.2, 0.1], chloroplast: [11, 0.9], ribosome: [0, 0.2], golgi: [0.3, 0.75], nucleus: [2.3, 7.4], vacuole: [0.12, 0.08], flagellum: [1.1, 0.4], centriole: [7, 5.2] },
  price: [[20, 1.2], [320, 2.15], [7000, 4.4]], // first one, then times this for every one put to work of that size. Putting one back lowers it again
  growth: [0, 100, 1200, 12000, 58000, 290000, 1400000], // needed for each stage
  dig: [[90, 1500, 25000], 1.5], quick: 1.4,
};
/** What can lie beneath a part. Percentages of one kind are added up. */
export const FINDS = {
  e1: { energy: 0.3 }, g1: { growth: 0.2 }, E1: { energyUp: 0.25 }, G1: { growthUp: 0.25 }, s1: { off: 0.3, size: 0 },
  E2: { energyUp: 0.5 }, G2: { growthUp: 0.5 }, m2: { off: 0.3, size: 1 }, b2: { off: 0.4, size: 2 }, p2: { place: 1 }, w2: { work: 1, size: 0 },
  E3: { energyUp: 1 }, G3: { growthUp: 1 }, p3: { place: 1 }, w3: { work: 1, size: 1 }, d3: { twice: 1 }, r3: { empty: 0.3 },
  a4: { all: 1 }, c4: { turn: 0.3 }, w4: { work: 4, size: 0 }, m4: { work: 2, size: 1 }, p4: { place: 3 },
};
const pc = (v) => `${Math.round(v * 100)}%`, one = (v) => +v.toFixed(2), TIMES = ['', '', 'twice', 'three times', 'four times', 'five times'], times = (n) => TIMES[n] || `${n} times`;
/** One bonus in words: `icon` for the symbol, `tag` for on the spot, `text` for a sentence. `k` is how many times it counts. */
export function describe(id, k = 1) {
  const f = FINDS[id], size = SIZES[f.size]?.toLowerCase();
  if (f.energy) return { icon: 'energy', tag: `+${one(f.energy * k)}`, text: `+${one(f.energy * k)} energy/s` };
  if (f.growth) return { icon: 'growth', tag: `+${one(f.growth * k)}`, text: `+${one(f.growth * k)} growth/s` };
  if (f.energyUp) return { icon: 'energy', tag: pc(f.energyUp * k), text: `energy +${pc(f.energyUp * k)}` };
  if (f.growthUp) return { icon: 'growth', tag: pc(f.growthUp * k), text: `growth +${pc(f.growthUp * k)}` };
  if (f.off) { const v = pc(1 - (1 - f.off) ** k); return { icon: size, tag: `−${v}`, text: `${size} parts cost ${v} less` }; }
  if (f.work) return { icon: size, tag: `×${1 + f.work * k}`, text: `${size} parts make ${times(1 + f.work * k)} as much` };
  if (f.twice) return { icon: 'under', tag: `×${1 + k}`, text: `bonuses under small parts count ${times(1 + k)}` };
  if (f.all) return { icon: 'all', tag: `×${1 + k}`, text: `everything makes ${times(1 + k)} as much` };
  if (f.turn) return { icon: 'turn', tag: pc(f.turn * k), text: `${pc(f.turn * k)} of energy counts as growth too` };
  if (f.empty) return { icon: 'place', tag: pc(f.empty * k), text: `everything +${pc(f.empty * k)} for each empty place` };
  return { icon: 'place', tag: `+${f.place}`, text: f.place > 1 ? 'three more places in the cell' : 'one more place in the cell' };
}
/** The first run is always laid out like this. Later runs are dealt from the pools: spots 1 and 2, spots 3 and 4, middle, big. */
export const FIRST = { lysosome: ['g1', 'E1', 'm2', 'E2'], ribosome: ['e1', 'G1', 'w2', 'G2'], vacuole: ['s1', 'E1', 'G1', 'p2'], mitochondrion: ['G3', 'w3'], golgi: ['E3', 'd3'], flagellum: ['p3', 'r3'], chloroplast: ['c4'], nucleus: ['w4'], centriole: ['m4'] };
const POOLS = [['e1', 'e1', 'g1', 'g1', 'E1', 'E1', 'G1', 'G1', 's1'], ['E2', 'E2', 'G2', 'G2', 'm2', 'b2', 'p2', 'w2'], ['E3', 'E3', 'G3', 'G3', 'p3', 'w3', 'd3', 'r3'], ['a4', 'c4', 'w4', 'm4', 'p4']];
function dealt(seed) {
  const r = { seed: seed * 7919 + 13 }, [a, b, c, d] = POOLS.map((pool) => { const l = [...pool]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(random(r) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; });
  return Object.fromEntries(ROWS.flatMap(([s, m, g], i) => [[s, [a[i], a[i + 3], b[i], b[i + 3]]], [m, [c[i], c[i + 3]]], [g, [d[i]]]]));
}

export function start(lasting, seed) {
  const own = { ...lasting.owned }, deal = lasting.runs.length ? dealt(seed) : structuredClone(FIRST), born = own.born ? 2 : 0;
  return { seed, t: 0, energy: born ? 150 : 20, growth: T.growth[born], stage: born, at: {}, bought: [0, 0, 0], deal, dug: {}, digs: 0, splices: own.splice ? 2 : 0, own };
}
const count = (s, p) => s.at[p] || 0;
/** With Loose start, the first small part of each row is gone before the run begins. */
export const gone = (s, p) => (s.own.loose && SIZE[p] === 0 ? 1 : 0);
export const open = (s, p) => gone(s, p) + count(s, p);
export const spots = (s, p) => s.deal[p].length;
export const isDug = (s, p, i) => !!s.dug[`${p}:${i}`];
export const canDig = (s, p, i) => !!s.own.dig && i < open(s, p) && !isDug(s, p, i) && !FINDS[s.deal[p][i]].place;

/** How many times the bonus on a spot counts: twice when dug out, and small ones more often with the right bonus open. */
const small = (s) => { let k = 1; for (const p of ORDER) for (let i = 0; i < open(s, p); i++) k += (FINDS[s.deal[p][i]].twice || 0) * (isDug(s, p, i) ? 2 : 1); return k; };
const counts = (s, p, i, k = small(s)) => (isDug(s, p, i) ? 2 : 1) * (SIZE[p] === 0 && !FINDS[s.deal[p][i]].place ? k : 1);
export const find = (s, p, i, extra = 1) => describe(s.deal[p][i], counts(s, p, i) * extra);
/** Everything the open spots add up to. */
export function sums(s) {
  const o = { energy: 0, growth: 0, energyUp: 0, growthUp: 0, off: [0, 0, 0], work: [1, 1, 1], place: 0, empty: 0, all: 1, turn: 0 }, twice = small(s);
  for (const p of ORDER) for (let i = 0; i < open(s, p); i++) { const f = FINDS[s.deal[p][i]], k = counts(s, p, i, twice);
    for (const x of ['energy', 'growth', 'energyUp', 'growthUp', 'place', 'empty', 'all', 'turn']) if (f[x]) o[x] += f[x] * k;
    if (f.work) o.work[f.size] += f.work * k; if (f.off) o.off[f.size] = 1 - (1 - o.off[f.size]) * (1 - f.off) ** k; }
  o.places = STAGES[s.stage].places + o.place; o.used = ORDER.reduce((n, p) => n + count(s, p), 0); o.free = o.places - o.used;
  return o;
}
export function rates(s) {
  const o = sums(s); let e = T.base[0] + o.energy, g = T.base[1] + o.growth;
  for (const p of ORDER) { const n = count(s, p) * o.work[SIZE[p]]; e += T.makes[p][0] * n; g += T.makes[p][1] * n; }
  const all = o.all * (1 + o.empty * Math.max(0, o.free)) * (s.own.quick ? T.quick : 1); e *= (1 + o.energyUp) * all;
  return { energy: e, growth: g * (1 + o.growthUp) * all + o.turn * e };
}
export function tick(s, dt) {
  while (dt > 0) { const r = rates(s), need = nextStage(s), left = need == null ? Infinity : Math.max(0, (need - s.growth) / r.growth), d = Math.min(dt, left);
    s.t += d; s.energy += r.energy * d; s.growth += r.growth * d; dt -= d; if (left <= d) { s.growth = Math.max(s.growth, need); s.stage++; } }
}
export const price = (s, z, o = sums(s)) => Math.ceil(T.price[z][0] * T.price[z][1] ** s.bought[z] * (1 - o.off[z]));
export const digPrice = (s, z) => Math.ceil(T.dig[0][z] * T.dig[1] ** s.digs);

/** The state after a choice, without paying for it. */
function apply(s, c) {
  const t = { ...s, at: { ...s.at }, bought: [...s.bought], dug: { ...s.dug }, deal: { ...s.deal } };
  if (c.kind === 'dig') { t.dug[c.spot] = 1; t.digs++; return t; }
  if (c.kind === 'splice') { const [[p, i], [q, j]] = c.pair; t.deal[p] = [...t.deal[p]]; t.deal[q] = [...t.deal[q]]; const f = t.deal[p][i]; t.deal[p][i] = t.deal[q][j]; t.deal[q][j] = f; t.splices--; return t; }
  for (const q of c.takes) { t.at[q]--; if (c.kind !== 'merge') t.bought[SIZE[q]]--; } if (c.kind !== 'back') { t.at[c.part] = (t.at[c.part] || 0) + 1; t.bought[SIZE[c.part]]++; } return t;
}
/** Every choice. `takes` lists the parts that go back to their rows for it. */
export function choices(s) {
  const o = sums(s), cost = [0, 1, 2].map((z) => price(s, z, o)), out = [];
  const add = (id, part, kind, cost, text, more = {}) => { const c = { id, part, kind, name: PARTS[part].name, text, cost, takes: [], legal: true, ...more };
    if (c.legal && kind !== 'dig') { const a = sums(apply(s, c)); c.legal = a.used <= a.places; if (!c.legal) c.text = 'Closes a place that is in use'; } c.ok = c.legal && s.energy >= cost; out.push(c); };
  for (const p of ORDER) { const z = SIZE[p], n = open(s, p); if (n >= spots(s, p)) { add(`all:${p}`, p, 'none', 0, 'All of them are at work', { legal: false }); continue; }
    const text = `Opens: ${find(s, p, n).text}`;
    if (!z) { add(`add:${p}`, p, 'add', cost[0], o.free > 0 ? text : 'No place free: put another part back first', { legal: o.free > 0 }); continue; }
    const own = ROWS[ROW[p]][z - 1], size = ROWS.map((r) => r[z - 1]), pairs = [];
    for (let i = 0; i < 3; i++) for (let j = i; j < 3; j++) { const [a, b] = [size[i], size[j]]; if ((a === b ? count(s, a) > 1 : count(s, a) && count(s, b)) && (s.own.any || a === own || b === own)) pairs.push(b === own ? [b, a] : [a, b]); }
    for (const t of pairs) add(`merge:${p}:${t.join('+')}`, p, 'merge', cost[z], text, { takes: t });
    if (!pairs.length) add(`need:${p}`, p, 'none', cost[z], s.own.any ? `Needs two ${SIZES[z - 1].toLowerCase()} parts at work` : `Needs a ${PARTS[own].name.toLowerCase()} and one more ${SIZES[z - 1].toLowerCase()} part at work`, { legal: false }); }
  if (s.own.dig) for (const p of ORDER) s.deal[p].forEach((_, i) => { if (canDig(s, p, i)) add(`dig:${p}:${i}`, p, 'dig', digPrice(s, SIZE[p]), `Digs deeper: ${find(s, p, i, 2).text}`, { spot: `${p}:${i}` }); });
  if (s.splices > 0) for (let z = 0; z < 3; z++) { const l = ROWS.flatMap((r) => s.deal[r[z]].map((_, i) => [r[z], i])); l.forEach((a, i) => l.slice(i + 1).forEach((b) => { if (s.deal[a[0]][a[1]] !== s.deal[b[0]][b[1]]) add(`splice:${a.join(':')}:${b.join(':')}`, a[0], 'splice', 0, 'Swaps two bonuses', { pair: [a, b] }); })); }
  if (o.free <= 0) for (const [p] of ROWS) if (count(s, p)) add(`back:${p}`, p, 'back', 0, `Covers: ${find(s, p, open(s, p) - 1).text}`, { takes: [p] });
  return out;
}
/** What a choice would do, for showing it beforehand. Also takes { kind: 'swap', part, takes: [part] }: put one back and another to work. */
export function preview(s, c) { const t = apply(s, c); return { state: t, rates: rates(t), sums: sums(t) }; }
export function choose(s, id) {
  const c = choices(s).find((x) => x.id === id); if (!c?.ok) return false;
  Object.assign(s, apply(s, c)); s.energy = Math.max(0, s.energy - c.cost); return true;
}
export const build = (s) => Object.fromEntries(PART_IDS.map((p) => [p, count(s, p)]));
export const payout = (s) => (s.stage < RESET_STAGE ? 0 : Math.floor(10 * (s.growth / T.growth[RESET_STAGE]) ** 0.5 + 1e-9));
export const nextStage = (s) => T.growth[s.stage + 1] ?? null;

const GENES = [
  ['quick', 5, 'Quick metabolism', 'Everything works 40% faster.'],
  ['dig', 5, 'Digging', 'New: pay energy to double an open bonus for the rest of the run.'],
  ['loose', 10, 'Loose start', 'The first spot of each row starts open.'],
  ['born', 10, 'Born bigger', 'Start at stage 3, with 150 energy from your mother cell.'],
  ['any', 15, 'Omnivore', 'New rule: any two parts of one size can merge.'],
  ['splice', 15, 'Gene splicing', 'New: swap two bonuses, twice in every run.'],
];
export const genes = (l) => GENES.map(([id, cost, name, text]) => ({ id, name, text, cost, owned: !!l.owned[id], ok: !l.owned[id] && l.genes >= cost }));
export function buyGene(l, id) { const g = genes(l).find((x) => x.id === id); if (!g?.ok) return false; l.genes -= g.cost; l.owned[id] = 1; return true; }
