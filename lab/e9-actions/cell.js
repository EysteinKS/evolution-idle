// The foundation for E9: Kin's engine plus four actions. Shared by every version, which differ only in how you steer.
// No screen code, no Math.random, no Date. Read README.md first. Don't edit this from a version.
import { PARTS, PART_IDS, STAGES, RESET_STAGE } from '../e2-engine/parts.js';
import { random } from '../shared/util.js';
export { PARTS, PART_IDS, STAGES, RESET_STAGE };

export const MIN = 60;
export const TRAITS = { food: 'Food', code: 'Code', thread: 'Thread', bag: 'Bag' };
export const TRAIT_IDS = Object.keys(TRAITS);
/** makes: [energy, growth] per second at size 1. from: the stage you can buy it at. A swallowed one can come earlier. */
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
const COUNTS = { flagellum: 'food', ribosome: 'code', golgi: 'thread', vacuole: 'bag' };
const PLUS = { food: 0.6, code: 0.55, thread: 0.5, bag: 0.75, light: 0.35, kinds: 0.4, twins: 0.65, meal: 0.3, order: 0.08 };
const STEP = 2.1, GROWTH = [0, 260, 1600, 7000, 27000, 110000, 440000], BASE = { energy: 1.6, growth: 0.16 };

// ---------------------------------------------------------------- the four actions, one per trait
/** from: the stage it opens at. body: what the same action means inside a body. */
export const ACTIONS = {
  eat: { trait: 'food', name: 'Eat', from: 1, does: 'Catches a visitor. Digest it, or keep it as a part.', body: 'Swallows whatever turned up: dinner or germs.' },
  store: { trait: 'bag', name: 'Store', from: 1, does: 'Fills the bag. Open it when you like, for energy or growth.', body: 'Lays on fat. It can carry the creature through a hard season.' },
  copy: { trait: 'code', name: 'Copy', from: 2, does: 'Makes a copying mistake: a part can get one more trait.', body: 'A small mistake. Keep it, or lend it to the creature for a season.' },
  move: { trait: 'thread', name: 'Move', from: 2, does: 'Takes you to other water, and wears down what is in the way.', body: 'Goes where help is needed: gut, muscle, skin or nerves.' },
};
export const ACTION_IDS = Object.keys(ACTIONS);
const TAKES = { eat: 5 * MIN, move: 6 * MIN, copy: 8 * MIN, meet: 5 * MIN }; // one result at par strength
const PAR = [2, 3, 6, 11, 17, 23, 30];         // the strength that counts as par, per stage
const WAITING = 3;                             // results that wait for you. After that the cell digests them itself
const MEAL = [4, 1], SCRAP = 1;                 // minutes of energy and of growth in a digested catch, and what is left of one the cell had to digest itself
const POT = { speed: 0.82, room: 12, per: 1 }; // minutes put by per minute at par, and how much fits

/** Every water favours one trait: parts that carry it make `favour` more there. home: what lives there. Inside a body the waters become tissues. */
export const WATERS = {
  surface: { name: 'Sunlit surface', trait: 'code', favour: 0.2, bright: true, home: [['chloroplast', 'A green drifter'], ['ribosome', 'A scribbler'], ['vacuole', 'A shiny bag']] },
  middle: { name: 'Murky middle', trait: 'food', favour: 0.45, home: [['flagellum', 'A nervous swimmer'], ['mitochondrion', 'A hot-headed bacterium'], ['lysosome', 'An acid drop']] },
  floor: { name: 'Sea floor', trait: 'bag', favour: 0.3, home: [['vacuole', 'A sleeping sack'], ['golgi', 'A parcel-maker'], ['nucleus', 'A nucleus looking for a cell']] },
  vent: { name: 'Hot vent', trait: 'thread', favour: 0.25, home: [['centriole', 'A knot that pulls'], ['flagellum', 'A lost oar'], ['mitochondrion', 'Something that likes it hot']] },
};
export const TISSUES = {
  gut: { name: 'Gut', trait: 'food', favour: 0.45, home: [['lysosome', 'Half a shrimp'], ['mitochondrion', 'A swallowed swimmer'], ['chloroplast', 'Salad']] },
  muscle: { name: 'Muscle', trait: 'thread', favour: 0.25, home: [['centriole', 'A splinter'], ['mitochondrion', 'A worn-out muscle cell'], ['flagellum', 'A germ with an oar']] },
  skin: { name: 'Skin', trait: 'bag', favour: 0.3, home: [['vacuole', 'A blister with plans'], ['golgi', 'A germ in a parcel'], ['lysosome', 'Something that itches']] },
  nerves: { name: 'Nerves', trait: 'code', favour: 0.2, home: [['ribosome', 'A stray message'], ['nucleus', 'A virus with luggage'], ['chloroplast', 'An idea that is not yours']] },
};
/** The world a run starts in. easy and hard are actions. Behind the obstacle: one more place, and the last water. */
export const PUDDLES = {
  warm: { name: 'Warm puddle', text: 'Nothing special about it. That was the special thing about it.', waters: ['surface', 'middle', 'floor'], start: 'middle', block: ['A very old bubble', 'bag'] },
  ditch: { name: 'Sunny ditch', text: 'Bright and quiet.', waters: ['surface', 'floor'], start: 'surface', easy: 'store', hard: 'eat', block: ['A mat of slime with opinions', 'code'] },
  crack: { name: 'Crack in the sea floor', text: 'Hot. Everything gets copied slightly wrong.', waters: ['vent', 'floor'], start: 'vent', easy: 'copy', hard: 'store', block: ['A chimney of iron', 'thread'] },
  soup: { name: 'Crowded soup', text: 'Somebody is always lunch.', waters: ['middle', 'surface'], start: 'middle', easy: 'eat', hard: 'copy', block: ['Something enormous, asleep', 'food'] },
  inlet: { name: 'Restless inlet', text: 'The water never stays where it is.', waters: ['middle', 'vent', 'surface'], start: 'middle', easy: 'move', hard: 'store', block: ['A wave that never lands', 'bag'] },
};
const EASY = 1.45, HARD = 0.7;
const BLOCK = 28;           // how much an obstacle can take, in minutes of par strength
/** Seasons inside a body: each asks for one trait. */
export const SEASONS = [
  { id: 'lean', name: 'Lean season', trait: 'food', text: 'Little to eat.' }, { id: 'cold', name: 'Cold season', trait: 'bag', text: 'Thin skin is regretted.' },
  { id: 'rivals', name: 'Rivals move in', trait: 'thread', text: 'Somebody faster lives here now.' }, { id: 'strange', name: 'Strange waters', trait: 'code', text: 'Nothing here is familiar.' },
];
const SEASON = 25 * MIN;

/** Identity: it bends one action and has one cost. */
export const IDENTITIES = {
  none: { name: 'Undecided', gives: 'Four parts that agree make somebody of you.', cost: '' },
  hunter: { name: 'Hunter', from: 'Food and Thread', action: 'eat', gives: 'Catches are two sizes bigger and digest for half as much again', cost: '15% less energy between meals', body: 'It hunts.' },
  light: { name: 'Light cell', from: 'Code and a chloroplast, no Food', action: 'store', gives: 'Makes 40% more energy while it stores in bright water', cost: 'Cannot eat', body: 'It puts down roots and waits for the sun.' },
  library: { name: 'Library', from: 'Code', action: 'copy', gives: 'Copy offers four mistakes to choose from, not two', cost: '15% less growth', body: 'It remembers where it has been.' },
  mail: { name: 'Mail room', from: 'Thread and Bag', action: 'move', gives: 'Arriving also brings a trade: one part gets the trait of the water', cost: '15% less energy', body: 'It travels in company, and shares.' },
  larder: { name: 'Larder', from: 'Bag', action: 'store', gives: 'The bag holds twice as much and fills 40% faster', cost: '15% less growth', body: 'It is large, calm and well fed.' },
};

// ---------------------------------------------------------------- state
/** lasting: {genes, owned, runs}. pick: a puddle id. steer: whatever the version needs, plain JSON. */
export function start(lasting, seed = 1, pick = 'warm', steer = {}) {
  const g = { ...lasting.owned }, p = PUDDLES[pick] || PUDDLES.warm;
  return { seed: seed * 7919 + 17, t: 0, energy: 260, growth: 0, stage: 0, genes: g, parts: [], puddle: PUDDLES[pick] ? pick : 'warm', water: p.start, block: 1,
    effort: {}, work: { eat: 0, copy: 0, move: 0, meet: 0 }, waiting: [], pot: 0, count: 0, body: null, steer, log: [] };
}
export const places = (s) => Math.min(10, STAGES[s.stage].places + (s.genes.roomy ? 1 : 0) + (s.block <= 0 ? 1 : 0));
export const traitsOf = (p) => (p.extra && !KINDS[p.kind].traits.includes(p.extra) ? [...KINDS[p.kind].traits, p.extra] : KINDS[p.kind].traits);
const has = (p, t) => KINDS[p.kind].traits.includes(t) || p.extra === t;
/** How many parts carry each trait. */
export const tally = (s) => Object.fromEntries(TRAIT_IDS.map((t) => [t, s.parts.reduce((n, p) => n + has(p, t), 0)]));
/** How strong the cell is in a trait: the sizes of the parts that carry it, added up. */
export const strength = (s, t) => s.parts.reduce((n, p) => n + (has(p, t) ? p.size : 0), 0) + (s.genes.trained ? 3 : 0) + (s.body?.lent === t ? 6 : 0);
export const par = (s) => PAR[s.stage];
export const known = (s, k) => s.stage >= KINDS[k].from || !!s.genes.genome;
/** Relatives share a trait. Only a relative can take over a place, unless a gene says otherwise. */
export const related = (s, a, b) => !!s.genes.loose || traitsOf(a).some((t) => traitsOf(b).includes(t));
export const waters = (s) => { if (s.body) return Object.keys(TISSUES); const w = PUDDLES[s.puddle].waters; return s.block <= 0 ? [...w, ...Object.keys(WATERS).filter((x) => !w.includes(x)).slice(0, 1)] : w; };
export const place = (s) => (s.body ? TISSUES[s.water] : WATERS[s.water]);
export const openActions = (s) => ACTION_IDS.filter((a) => s.stage >= ACTIONS[a].from || s.genes.memory || s.body);

export function identity(s) {
  const n = s.parts.length; if (n < 4) return 'none';
  const t = tally(s); if (!t.food && t.code >= 3 && s.parts.some((p) => p.kind === 'chloroplast')) return 'light';
  const score = [['hunter', Math.min(t.food, t.thread + 1) + t.thread, t.food >= 2 && t.thread >= 1], ['mail', Math.min(t.bag, t.thread + 1) + t.thread, t.thread >= 2 && t.bag >= 2], ['library', t.code * 1.6, t.code >= 3], ['larder', t.bag * 1.5, t.bag >= 3]].filter((x) => x[2]).sort((a, b) => b[1] - a[1]);
  return score.length && score[0][1] >= n * 0.75 ? score[0][0] : 'none';
}
/** True when the cell is, or with the gene Split mind also could be, this identity. */
export function is(s, id) { const me = identity(s); if (me === id) return true; if (!s.genes.both || me === 'none') return false; const t = tally(s);
  return id === 'hunter' ? t.food >= 2 && t.thread >= 1 : id === 'mail' ? t.thread >= 2 && t.bag >= 2 : id === 'library' ? t.code >= 3 : id === 'larder' ? t.bag >= 3 : false; }

// ---------------------------------------------------------------- the engine: who counts whom
/** Everything one part does for another: [{from, to, why, plus}], places as numbers. */
export function bonds(s) {
  const P = s.parts, n = {}, out = []; for (const p of P) n[p.kind] = (n[p.kind] || 0) + 1;
  const kinds = Object.keys(n).length, food = P.some((p) => has(p, 'food'));
  for (let to = 0; to < P.length; to++) for (let from = 0; from < P.length; from++) { const k = P[to].kind, j = P[from].kind; if (j === k) continue;
    const c = COUNTS[k]; if (c) { if (has(P[from], c)) out.push({ from, to, why: c, plus: PLUS[c] }); }
    else if (k === 'chloroplast') { if (!food) out.push({ from, to, why: 'light', plus: PLUS.light }); }
    else if (k === 'lysosome') out.push({ from, to, why: 'kinds', plus: PLUS.kinds / n[j] });
    else if (k === 'centriole' && n[j] > 1) out.push({ from, to, why: 'twins', plus: PLUS.twins / n[j] });
    if (j === 'mitochondrion' && has(P[to], 'food')) out.push({ from, to, why: 'meal', plus: PLUS.meal });
    if (j === 'nucleus') out.push({ from, to, why: 'order', plus: PLUS.order * kinds }); }
  return out;
}
/** What the whole cell is multiplied by, with reasons: [{why, energy, growth}] */
export function effects(s) {
  const out = [], add = (why, energy, growth) => out.push({ why, energy, growth });
  if (s.genes.quick) add('Quick metabolism', 1.4, 1.4);
  if (is(s, 'hunter')) add('Hunter, between meals', 0.85, 1); if (is(s, 'mail')) add('Mail room', 0.85, 1);
  if (is(s, 'library')) add('Library', 1, 0.85); if (is(s, 'larder')) add('Larder', 1, 0.85);
  if (is(s, 'light') && s.effort.store && place(s).bright) add('Light cell, storing in the sun', 1 + 0.4 * Math.min(1, s.effort.store), 1);
  if (s.body) { const c = coping(s); add(`The creature copes ${Math.round(c * 100)}%`, 1, c); }
  return out;
}
/** Every part: [{kind, size, extra, bonus, favoured, energy, growth}] before the effects on the whole cell. */
export function inspect(s) {
  const plus = s.parts.map(() => 0); for (const b of bonds(s)) plus[b.to] += b.plus; const { trait, favour } = place(s);
  return s.parts.map((p, i) => { const fav = has(p, trait), m = p.size * (1 + plus[i]) * (fav ? 1 + favour : 1), [e, g] = KINDS[p.kind].makes; return { kind: p.kind, size: p.size, extra: p.extra, bonus: plus[i], favoured: fav, energy: e * m, growth: g * m }; });
}
export function rates(s) { let { energy, growth } = BASE; for (const p of inspect(s)) { energy += p.energy; growth += p.growth; } for (const x of effects(s)) { energy *= x.energy; growth *= x.growth; } return { energy, growth }; }

// ---------------------------------------------------------------- doing things
/** Why an action can't be done now, or null. */
export function cannot(s, a) {
  if (!openActions(s).includes(a)) return `Opens at stage ${ACTIONS[a].from + 1}`;
  if (a === 'eat' && is(s, 'light')) return 'A light cell cannot eat';
  if (strength(s, ACTIONS[a].trait) < 1) return `Needs a part with ${TRAITS[ACTIONS[a].trait]}`;
  return null;
}
/** How fast an action goes compared to par: 1 is one result in six minutes. */
export function pace(s, a) {
  if (cannot(s, a)) return 0; const p = s.body ? null : PUDDLES[s.puddle];
  let m = Math.min(2.4, ((strength(s, ACTIONS[a].trait) + 1) / (PAR[s.stage] + 1)) ** 0.7);
  if (p?.easy === a) m *= EASY; if (p?.hard === a) m *= HARD; if (a === 'store' && is(s, 'larder')) m *= 1.4;
  return Math.max(0.2, m);
}
/** Seconds one result takes with this share of the effort. */
export const takes = (s, a, share = 1) => TAKES[a] / (pace(s, a) * share || 1e-12);
/** The bag, in minutes of income. */
export const room = (s) => (POT.room + POT.per * strength(s, 'bag')) * (is(s, 'larder') ? 2 : 1);
export const filling = (s, share = 1) => POT.speed * pace(s, 'store') * share; // minutes per minute
/** What is in the way: {name, trait, left 0..1} or null. Moving wears it down, faster with the trait it asks for. */
export const obstacle = (s) => (s.body || s.block <= 0 ? null : { name: PUDDLES[s.puddle].block[0], trait: PUDDLES[s.puddle].block[1], left: s.block });
export const wear = (s, share = 1) => { const o = obstacle(s); if (!o || cannot(s, 'move')) return 0; return share * pace(s, 'move') * (0.6 + 0.8 * Math.min(2, strength(s, o.trait) / PAR[s.stage])) / (BLOCK * MIN); }; // per second

/** Inside a body: how well the creature copes with the season, 0.6 to 1.6. */
export function coping(s) { if (!s.body) return 1; if (s.body.fed) return 1.6; const t = SEASONS[s.body.season].trait, helps = place(s).trait === t ? 1.35 : 1; return Math.max(0.6, Math.min(1.6, 0.5 + 0.6 * helps * strength(s, t) / PAR[s.stage])); }

const pickOne = (s, list) => list[Math.floor(random(s) * list.length)];
const middle = (s) => { const l = s.parts.map((p) => p.size).sort((a, b) => a - b); return l[l.length >> 1] || 1; }; // visitors are about your size
function catchOne(s) { const [kind, name] = pickOne(s, place(s).home); return { what: 'catch', kind, name, size: Math.max(1, middle(s) + (is(s, 'hunter') ? 2 : 0) + Math.floor(random(s) * 3) - 1) }; }
function mistakes(s, n) { const all = []; s.parts.forEach((p, i) => { for (const t of TRAIT_IDS) if (!has(p, t)) all.push({ i, trait: t }); }); const out = [];
  while (out.length < n && all.length) { const m = all.splice(Math.floor(random(s) * all.length), 1)[0]; if (n < all.length && out.some((x) => x.i === m.i)) continue; out.push(m); } return out; }
function makeResult(s, a) {
  if (a === 'eat') return catchOne(s);
  if (a === 'copy') return { what: 'copy', offers: mistakes(s, is(s, 'library') ? 4 : 2) };
  if (a === 'move') return { what: 'arrive', to: waters(s).filter((w) => w !== s.water) };
  return { ...catchOne(s), what: 'meet', offers: mistakes(s, is(s, 'library') ? 4 : 2), to: pickOne(s, waters(s).filter((w) => w !== s.water)) };
}
const note = (s, text) => { s.log.push({ t: s.t, text }); if (s.log.length > 6) s.log.shift(); };
function finish(s, a) {
  s.count++; if (s.waiting.length < WAITING) { s.waiting.push({ id: s.count, ...makeResult(s, a) }); return; }
  s.energy += SCRAP * MIN * rates(s).energy; // nobody was home, so the cell ate it
}

/** effort: what the cell puts into each action, shares of 1. {meet: 1} is a cell that waits for visitors. */
export function tick(s, seconds) {
  let left = seconds, guard = 0;
  while (left > 1e-9 && guard++ < 1e5) {
    const r = rates(s), e = s.effort, sp = {}, next = GROWTH[s.stage + 1]; let dt = left;
    for (const a of ['eat', 'copy', 'move']) { sp[a] = e[a] > 0 && !cannot(s, a) ? 1 / takes(s, a, e[a]) : 0; if (sp[a]) dt = Math.min(dt, (1 - s.work[a]) / sp[a]); }
    sp.meet = e.meet > 0 && s.stage >= 1 ? e.meet / TAKES.meet : 0; if (sp.meet) dt = Math.min(dt, (1 - s.work.meet) / sp.meet);
    const fill = e.store > 0 && !cannot(s, 'store') && s.pot < room(s) ? filling(s, e.store) / MIN : 0; if (fill) dt = Math.min(dt, (room(s) - s.pot) / fill);
    const w = e.move > 0 ? wear(s, e.move) : 0; if (w) dt = Math.min(dt, s.block / w);
    if (next) dt = Math.min(dt, (next - s.growth) / r.growth); if (s.body) dt = Math.min(dt, s.body.left);
    dt = Math.max(dt, 1e-7); left -= dt; s.t += dt; s.energy += r.energy * dt; s.growth += r.growth * dt;
    if (fill) s.pot = Math.min(room(s), s.pot + fill * dt); if (w) { s.block -= w * dt; if (s.block < 1e-9) { s.block = 0; note(s, `${PUDDLES[s.puddle].block[0]} gave way. One more place, and new water.`); } }
    if (next && s.growth >= next - 1e-6) { s.growth = Math.max(s.growth, next); s.stage = Math.min(STAGES.length - 1, s.stage + 1); }
    for (const a in sp) if (sp[a]) { s.work[a] += sp[a] * dt; if (s.work[a] >= 1 - 1e-9) { s.work[a] = 0; finish(s, a); } }
    if (s.body) { s.body.left -= dt; if (s.body.left < 1e-6) { s.body.season = (s.body.season + 1 + Math.floor(random(s) * (SEASONS.length - 1))) % SEASONS.length; s.body.left = SEASON; s.body.fed = false; s.body.lent = null; } }
  }
}

// ---------------------------------------------------------------- choices about parts, results and the bag
const price = (k, size) => Math.ceil(KINDS[k].price * STEP ** (size - 1));
/** Choice ids: add:<kind>  grow:<place>  swap:<place>:<kind> */
export function partChoices(s) {
  const out = [], free = s.parts.length < places(s);
  const push = (id, kind, verb, size, cost, legal, name, i) => out.push({ id, part: kind, kind: verb, place: i, size, cost, legal, ok: legal && s.energy >= cost, name, text: textOf(kind) });
  for (const k of PART_IDS) push(`add:${k}`, k, 'add', s.genes.genome ? 2 : 1, price(k, 1), known(s, k) && free, PARTS[k].name);
  s.parts.forEach((p, i) => { push(`grow:${i}`, p.kind, 'grow', p.size + 1, price(p.kind, p.size + 1), true, `${PARTS[p.kind].name} ${p.size} → ${p.size + 1}`, i);
    for (const k of PART_IDS) if (k !== p.kind) push(`swap:${i}:${k}`, k, 'swap', p.size, price(k, p.size + 1), known(s, k) && related(s, p, { kind: k }), `${PARTS[k].name} instead of ${PARTS[p.kind].name.toLowerCase()}`, i); });
  return out;
}
const minutes = (s, m, what) => ({ [what]: m * MIN * rates(s)[what] });
/** What you can do with result number q: [{id, action, verb, name, text, legal, gives}]. gives: {energy} or {growth}, at once. */
export function options(s, q = 0) {
  const r = s.waiting[q]; if (!r) return []; const out = [], id = (x) => `settle:${r.id}:${x}`, add = (action, x, name, text, legal = true, gives = {}, extra = {}) => out.push({ id: id(x), action, name, text, legal, gives, cost: 0, ok: legal, part: 'result', kind: 'settle', ...extra });
  const meet = r.what === 'meet', able = (a) => !meet || !cannot(s, a), size = (a) => (meet ? Math.min(1.6, pace(s, a)) : 1);
  if (r.what === 'catch' || meet) { const why = meet ? cannot(s, 'eat') : null, k = (is(s, 'hunter') ? 1.5 : 1) * size('eat'), now = { ...minutes(s, MEAL[0] * k, 'energy'), ...minutes(s, MEAL[1] * k, 'growth') };
    add('eat', 'digest', 'Digest it', why || 'Energy and some growth, now', able('eat'), now);
    const part = { kind: r.kind, extra: KINDS[r.kind].traits.includes('code') ? null : 'code' }, big = meet ? Math.max(1, Math.round(r.size * Math.min(1, size('eat')))) : r.size;
    if (s.parts.length < places(s)) add('eat', 'keep', `Keep it: ${PARTS[r.kind].name.toLowerCase()}, size ${big}`, why || 'Moves into the empty place and keeps its own genes', able('eat'), {}, { part: r.kind, size: big });
    else s.parts.forEach((p, i) => { if (related(s, p, part)) add('eat', `keep:${i}`, `Keep it, ${PARTS[p.kind].name.toLowerCase()} ${p.size} goes`, why || 'Takes over from a relative and keeps its own genes', able('eat'), {}, { part: r.kind, size: big, place: i }); }); }
  if (r.what === 'copy' || meet) { const why = meet ? cannot(s, 'copy') : null;
    r.offers.forEach((o, n) => { const p = s.parts[o.i]; if (p && !has(p, o.trait)) add('copy', `copy:${n}`, `${PARTS[p.kind].name} gets ${TRAITS[o.trait]}`, why || (p.extra && !KINDS[p.kind].traits.includes(p.extra) ? `It loses ${TRAITS[p.extra]}: room for one extra trait` : 'One extra trait'), able('copy'), {}, { place: o.i, trait: o.trait }); });
    if (s.body) for (const t of new Set(r.offers.map((o) => o.trait))) add('copy', `lend:${t}`, `Lend the creature ${TRAITS[t]}`, why || 'Until the season ends', able('copy'), {}, { trait: t }); }
  if (r.what === 'arrive' || meet) { const why = meet ? cannot(s, 'move') : null;
    for (const w of meet ? [r.to] : r.to) if (w !== s.water && waters(s).includes(w)) { const T = (s.body ? TISSUES : WATERS)[w]; add('move', `go:${w}`, `${meet ? 'Follow it to' : 'Go to'} the ${T.name.toLowerCase()}`, why || `Parts with ${TRAITS[T.trait]} make ${Math.round(T.favour * 100)}% more there`, able('move'), {}, { water: w }); } }
  if (meet) { const why = cannot(s, 'store'); add('store', 'stash', 'Wrap up and save', why || `${(2.6 * size('store')).toFixed(1)} minutes into the bag`, !why && s.pot < room(s)); }
  if (r.what === 'arrive') add('move', 'rest', 'Stay here', 'Takes the push: a little growth', true, minutes(s, 1.2, 'growth'));
  else add(meet ? null : r.what === 'copy' ? 'copy' : 'eat', 'drop', r.what === 'copy' ? 'Correct the mistake' : 'Let it go', 'A little growth', true, minutes(s, 0.8, 'growth'));
  return out;
}
/** Opening the bag: all of it, as energy or growth. Inside a body also for the creature. */
export function potChoices(s) {
  if (s.pot < 1) return []; const c = (id, name, text, gives, legal = true) => ({ id: `open:${id}`, action: 'store', name, text, gives, cost: 0, legal, ok: legal, part: 'bag', kind: 'open' });
  const out = [c('energy', 'Open for energy', `${(2 * s.pot).toFixed(0)} minutes of energy: it keeps twice as well`, minutes(s, 2 * s.pot, 'energy')), c('growth', 'Open for growth', `${s.pot.toFixed(0)} minutes of growth`, minutes(s, s.pot, 'growth'))];
  if (s.body) out.push(c('creature', 'Feed the creature', s.pot < 6 ? 'Needs six minutes in the bag' : 'It copes with anything until the season ends', {}, s.pot >= 6 && !s.body.fed)); return out;
}
/** Does a choice about parts, results or the bag. Returns false if it isn't possible. */
export function choose(s, id) {
  const [verb, a, b, c] = id.split(':');
  if (verb === 'settle') { const q = s.waiting.findIndex((r) => r.id === +a), o = q >= 0 && options(s, q).find((x) => x.id === id); if (!o || !o.legal) return false;
    const r = s.waiting[q]; if (o.gives.energy) s.energy += o.gives.energy; if (o.gives.growth) s.growth += o.gives.growth;
    if (b === 'keep') { const p = { kind: r.kind, size: o.size }; if (!KINDS[r.kind].traits.includes('code')) p.extra = 'code'; if (c == null) s.parts.push(p); else s.parts[+c] = p; }
    if (b === 'copy') s.parts[o.place].extra = o.trait; if (b === 'lend') s.body.lent = o.trait; if (b === 'stash') s.pot = Math.min(room(s), s.pot + 2.6 * Math.min(1.6, pace(s, 'store')));
    if (b === 'go') { const meet = r.what === 'meet'; s.water = c; if (meet && obstacle(s)) s.block = Math.max(0, s.block - wear(s) * TAKES.move); // following somebody also pushes
      if (is(s, 'mail')) { const t = place(s).trait, i = s.parts.map((p, i2) => [p, i2]).filter(([p]) => !has(p, t)).sort((x, y) => y[0].size - x[0].size)[0]?.[1]; if (i != null) { s.parts[i].extra = t; note(s, `Traded on arrival: the ${PARTS[s.parts[i].kind].name.toLowerCase()} got ${TRAITS[t]}.`); } } }
    s.waiting.splice(q, 1); if (GROWTH[s.stage + 1] && s.growth >= GROWTH[s.stage + 1]) tick(s, 1e-6); return true; }
  if (verb === 'open') { const o = potChoices(s).find((x) => x.id === id); if (!o?.legal) return false; if (a === 'creature') s.body.fed = true; else s[a] += o.gives[a]; s.pot = 0; if (GROWTH[s.stage + 1] && s.growth >= GROWTH[s.stage + 1]) tick(s, 1e-6); return true; }
  const o = partChoices(s).find((x) => x.id === id); if (!o?.ok) return false; s.energy -= o.cost;
  if (verb === 'add') s.parts.push({ kind: a, size: o.size }); else if (verb === 'grow') s.parts[+a].size++; else { const old = s.parts[+a]; s.parts[+a] = { kind: b, size: old.size, ...(old.extra && !KINDS[b].traits.includes(old.extra) ? { extra: old.extra } : {}) }; }
  return true;
}
/** The state as it would be after a choice, whatever it costs. For previews. */
export const after = (s, id, how = choose) => { const c = { ...s, parts: s.parts.map((p) => ({ ...p })), waiting: [...s.waiting], effort: { ...s.effort }, work: { ...s.work }, log: [...s.log], body: s.body && { ...s.body }, steer: JSON.parse(JSON.stringify(s.steer)) }; c.energy = 1e300; if (how(c, id) === false) return null; return c; };

// ---------------------------------------------------------------- runs, genes, and the life inside a body
export const nextStage = (s) => GROWTH[s.stage + 1] ?? null;
export const thisStage = (s) => GROWTH[s.stage];
export const build = (s) => { const b = {}; for (const p of s.parts) b[p.kind] = (b[p.kind] || 0) + 1; return b; };
export const payout = (s) => (s.stage < RESET_STAGE || s.body ? 0 : Math.floor(5 * (s.growth / GROWTH[RESET_STAGE]) ** 0.55));
const GENES = [
  ['memory', 'Good memory', 'All four actions from the first minute', 2],
  ['quick', 'Quick metabolism', 'Everything makes 40% more', 3],
  ['loose', 'Open house', 'Anyone can take over a place, not only relatives', 3],
  ['trained', 'Practice', '+3 strength in all four traits', 3],
  ['genome', 'Whole genome', 'All nine kinds from the start, at size 2', 3],
  ['both', 'Split mind', 'You can be two identities at once', 4],
  ['roomy', 'Roomy membrane', 'One more place', 4],
];
export const genes = (l) => GENES.map(([id, name, text, cost]) => ({ id, name, text, cost, owned: !!l.owned[id], ok: !l.owned[id] && l.genes >= cost }));
export function buyGene(l, id) { const g = genes(l).find((x) => x.id === id); if (!g?.ok) return false; l.genes -= g.cost; l.owned[id] = 1; return true; }
/** Puddles to pick from at a reset: three, the same three until the run starts. The first run has none. */
export function starts(l) { const n = l.runs.length; if (!n) return []; const ids = Object.keys(PUDDLES), first = (n * 2) % ids.length, s = [0, 1, 2].map((k) => ids[(first + k * (n % 2 ? 1 : 2)) % ids.length]);
  return s.map((id) => { const p = PUDDLES[id]; return { id, name: p.name, text: `${p.text} ${p.easy ? `${ACTIONS[p.easy].name} goes faster, ${ACTIONS[p.hard].name.toLowerCase()} slower. ` : ''}${p.waters.map((w) => WATERS[w].name).join(', ')}. In the way: ${p.block[0].toLowerCase()}, which asks for ${TRAITS[p.block[1]]}.` }; }); }
/** A taste of what comes later: the same cell, now one of many inside a creature. */
export function enterBody(s) {
  if (s.body) return false; const GROWN = [['mitochondrion', 5], ['flagellum', 5], ['lysosome', 4], ['ribosome', 5], ['golgi', 5], ['nucleus', 3], ['vacuole', 4]];
  while (s.parts.length < 6) { const [kind, size] = GROWN.find(([k]) => !s.parts.some((p) => p.kind === k)); s.parts.push({ kind, size }); }
  if (s.stage < RESET_STAGE) { s.stage = RESET_STAGE; s.growth = GROWTH[RESET_STAGE]; }
  s.waiting = []; for (const a in s.work) s.work[a] = 0; s.body = { from: identity(s), season: 0, left: SEASON, lent: null, fed: false }; s.water = 'gut'; return true;
}
export const bodyText = (s) => (s.body ? `A creature made of cells like yours. ${IDENTITIES[s.body.from].body || 'It has not decided what to be yet either.'}` : '');
/** What a part counts, in words. */
export const textOf = (k) => { const p = (x) => `+${Math.round(x * 100)}%`; return { chloroplast: `${p(PLUS.light)} for each part of another kind, as long as nothing in the cell carries Food`, flagellum: `${p(PLUS.food)} for each Food on other kinds`, lysosome: `${p(PLUS.kinds)} for each other kind in the cell`,
  vacuole: `${p(PLUS.bag)} for each Bag on other kinds`, ribosome: `${p(PLUS.code)} for each Code on other kinds`, golgi: `${p(PLUS.thread)} for each Thread on other kinds`, mitochondrion: `Gives other kinds that carry Food ${p(PLUS.meal)}`, nucleus: `Gives all other kinds ${p(PLUS.order)} for each kind in the cell`, centriole: `${p(PLUS.twins)} for each other kind you have two or more of` }[k]; };
/** For the shared page: jump ahead to the same cell inside a creature. */
export const leap = { name: 'Jump inside a body', text: 'A taste of the creature stage: the same cell and the same four actions, now inside something alive.', ok: (s) => !s.body, go: enterBody, out: 'body' };
