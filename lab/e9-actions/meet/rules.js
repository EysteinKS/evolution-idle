// Answer what turns up. Visitors come to the cell and wait. The traits you have in common decide what you can do with them,
// and what you do decides who comes next. The engine and the four actions are in ../cell.js; this file is only about visitors.
import * as C from '../cell.js';
import { random } from '../../shared/util.js';
export * from '../cell.js';

export const id = 'meet', name = 'Answer', saveVersion = 3;
export const idea = 'You do not go looking for trouble. It finds you. Visitors turn up and wait at the wall, and what your cell is made of decides how you can answer them.';
export const tryThis = 'Nobody is in a hurry, so you can build towards a better answer first. The traits you have most of, the water and what you did before decide who comes next.';

const { MIN } = C;
const HELP = 0.2;                                 // the share of the obstacle that goes when somebody helps from the other side
export const EVERY = 210;                         // seconds between two visitors
const WAITING = 3;                                // places at the wall
const LEVELS = [0, 1, 4, 10];                     // newcomers who had to share their place with a guest, for each level
const MORE = 0.6;                                 // what a level adds to every answer
const MEAL = [2.6, 0.7], STASH = 3, PUSH = 5 * MIN; // a plain answer: minutes of energy and of growth, minutes into the bag, seconds of pushing
const ASKS = [1.5, 2, 7.5, 15, 25, 36, 48];       // the strength a visitor asks for, per stage. A trait your cell is built around has about twice this after a while
const EASY = 0.7, HARD = 1.35;                    // what a puddle does to the strength an action asks for
const ALONE = { eat: 1, store: 0.5, copy: 0.3, move: 0.25 }; // what the cell gets out of a visitor by itself, when there is no room to wait
export const ACTION_OF = { food: 'eat', bag: 'store', code: 'copy', thread: 'move' };
export const LEVEL_NAMES = ['', 'Well fed', 'At home', 'Part of the furniture'];

/** Everybody who can turn up.
 *  at: where they live ('any' travels, none only comes because of something you did). kind: what they are as a part.
 *  asks: the two traits you can answer with, and how much strength that takes, 1 being plain. Strong enough in both, and you get the double answer.
 *  back: comes back bigger when you let it go. stays: does not take the hint. rests: fattens whenever somebody else drops by.
 *  then: [the trait you answered with or 'any', who comes of it]. Other numbers multiply what an answer gives. */
export const CAST = {
  // Sunlit surface
  drifter: { at: 'surface', name: 'A green drifter', kind: 'chloroplast', asks: { food: 0.8, code: 1.1 }, rests: true, line: 'Lives on light. A little smug about it.' },
  scribbler: { at: 'surface', name: 'A scribbler', kind: 'ribosome', asks: { code: 0.9, bag: 1 }, then: ['code', 'editor'], line: 'Writes it all down. Never reads it.' },
  shiny: { at: 'surface', name: 'A shiny bag', kind: 'vacuole', asks: { bag: 0.8, thread: 1 }, store: 1.5, line: 'Full of sunlight, or so it says. Only passing through.' },
  glint: { at: 'surface', name: 'A bit of a rainbow', kind: 'chloroplast', asks: { code: 0.9, thread: 1 }, line: 'Is mostly an angle.' },
  // Murky middle
  swimmer: { at: 'middle', name: 'A nervous swimmer', kind: 'flagellum', asks: { food: 0.7, thread: 1 }, back: true, then: ['food', 'mother'], line: 'Apologises to everything.' },
  hothead: { at: 'middle', name: 'A hot-headed bacterium', kind: 'mitochondrion', asks: { food: 1.2, code: 0.9 }, eat: 1.4, back: true, line: 'Challenges you. All of you, one part at a time.' },
  acid: { at: 'middle', name: 'An acid drop', kind: 'lysosome', asks: { bag: 0.9, food: 1 }, line: 'Has dissolved its map, and its luggage.' },
  rumour: { at: 'middle', name: 'A rumour', kind: 'ribosome', asks: { code: 0.9, bag: 0.9 }, back: true, line: 'Has been growing on its way here.' },
  // Sea floor
  sack: { at: 'floor', name: 'A sleeping sack', kind: 'vacuole', asks: { bag: 1, food: 0.8 }, rests: true, line: 'Has been asleep since before there were fish.' },
  parcel: { at: 'floor', name: 'A parcel-maker', kind: 'golgi', asks: { bag: 0.9, thread: 1 }, store: 1.4, then: ['bag', 'addressee'], line: 'Delivers. Never asks what.' },
  homeless: { at: 'floor', name: 'A nucleus looking for a cell', kind: 'nucleus', asks: { food: 1.1, code: 1 }, often: 0.7, then: ['any', 'seeker'], line: 'All the genes, no address.' },
  fossil: { at: 'floor', name: 'A fossil in a hurry', kind: 'centriole', asks: { thread: 0.9, food: 1.1 }, line: 'Is two billion years late.' },
  // Hot vent
  oar: { at: 'vent', name: 'A lost oar', kind: 'flagellum', asks: { thread: 0.8, food: 0.8 }, then: ['food', 'circler'], line: 'Its owner is going in circles.' },
  knot: { at: 'vent', name: 'A knot that pulls', kind: 'centriole', asks: { thread: 1, food: 1.2 }, often: 0.8, push: 2, line: 'Pulls. Will not say at what.' },
  heat: { at: 'vent', name: 'Something that likes it hot', kind: 'mitochondrion', asks: { code: 0.9, thread: 0.9 }, back: true, line: 'Finds you chilly. Has said so.' },
  egg: { at: 'vent', name: 'A pebble that thinks it is an egg', kind: 'vacuole', asks: { bag: 0.8, food: 0.9 }, rests: true, line: 'It is warm here. It can wait.' },
  // Travellers
  virus: { at: 'any', name: 'Something not quite alive', kind: 'nucleus', asks: { code: 0.9, thread: 1.2 }, often: 0.6, from: 2, stays: true, line: 'It is not alive, it says. It says so to everyone.' },
  giant: { at: 'any', name: 'Something far too big', kind: 'lysosome', asks: { food: 2.4, bag: 2.4 }, often: 0.5, from: 2, big: 2, all: 2.6, line: 'Has not noticed you yet. You may have a while.' },
  twin: { at: 'any', name: 'Somebody just like you', twin: 0.5, often: 0.5, from: 3, once: true, all: 1.3, line: 'You get along at once. It is unsettling.' },
  // From behind the obstacle, one per puddle. However you answer, they help from the other side
  inside: { from: 1, beyond: 'warm', name: 'Somebody inside the old bubble', kind: 'vacuole', asks: { bag: 0.9, food: 1 }, line: 'Would like to come out. Is not sure which way that is.' },
  slime: { from: 1, beyond: 'ditch', name: 'A spokesperson for the slime', kind: 'nucleus', asks: { code: 1, bag: 1 }, line: 'Speaks for all of it. It takes a while.' },
  hermit: { from: 1, beyond: 'crack', name: 'Somebody from behind the iron', kind: 'centriole', asks: { thread: 0.9, code: 1 }, line: 'Has not seen anybody in ages. It shows.' },
  flea: { from: 1, beyond: 'soup', name: 'A flea of something enormous', kind: 'flagellum', asks: { food: 0.9, thread: 1 }, line: 'Says it will wake up. Will not say when.' },
  spray: { from: 1, beyond: 'inlet', name: 'A drop of that wave', kind: 'golgi', asks: { bag: 0.9, thread: 1 }, line: 'Fell off. Would like to get back on.' },
  // Those who come of something you did
  mother: { name: 'Its mother', kind: 'flagellum', asks: { food: 1.7, thread: 1.4 }, big: 1, all: 2, line: 'Is not angry. Is disappointed, and very large.' },
  editor: { name: 'Its editor', kind: 'ribosome', asks: { code: 1.2, bag: 1.2 }, all: 1.5, gift: 'bag', line: 'Has found some mistakes. Would like more.' },
  addressee: { name: 'Whoever the parcel was for', kind: 'golgi', asks: { thread: 1.1, bag: 1.4 }, all: 1.7, line: 'Has a card that says you signed for it.' },
  seeker: { name: 'A cell looking for its nucleus', kind: 'mitochondrion', asks: { thread: 1, code: 1.3 }, all: 1.7, line: 'Has lost something. Cannot remember what.' },
  circler: { name: 'Somebody going in circles', kind: 'flagellum', asks: { food: 0.5, thread: 1.2 }, all: 1.3, line: 'Passes by. Passes by. Passes by.' },
  // Inside a body: gut
  shrimp: { at: 'gut', name: 'Half a shrimp', kind: 'lysosome', asks: { food: 0.8, bag: 1 }, then: ['food', 'half'], line: 'The other half is around here.' },
  lunch: { at: 'gut', name: 'A swallowed swimmer', kind: 'mitochondrion', asks: { food: 0.9, thread: 1 }, back: true, line: 'Is taking this better than expected.' },
  salad: { at: 'gut', name: 'Salad', kind: 'chloroplast', asks: { food: 0.9, code: 1 }, rests: true, line: 'Still photosynthesising, out of spite.' },
  vitamin: { at: 'gut', name: 'A vitamin', kind: 'ribosome', asks: { code: 0.9, bag: 0.9 }, line: 'Was told it is essential.' },
  // Muscle
  splinter: { at: 'muscle', name: 'A splinter', kind: 'centriole', asks: { thread: 1, bag: 0.9 }, push: 2, rests: true, line: 'Was here first, it says. It was not.' },
  worn: { at: 'muscle', name: 'A worn-out muscle cell', kind: 'mitochondrion', asks: { food: 0.8, thread: 0.9 }, eat: 1.3, line: 'Has pulled its weight. Would like to lie down.' },
  rower: { at: 'muscle', name: 'A germ with an oar', kind: 'flagellum', asks: { thread: 0.9, code: 0.9 }, stays: true, line: 'Rows against the blood, on principle.' },
  cramp: { at: 'muscle', name: 'A cramp', kind: 'vacuole', asks: { food: 1, bag: 1 }, stays: true, line: 'Comes at night. Will not say why.' },
  // Skin
  blister: { at: 'skin', name: 'A blister with plans', kind: 'vacuole', asks: { bag: 0.9, thread: 1 }, rests: true, line: 'Is under some pressure.' },
  sealed: { at: 'skin', name: 'A germ in a parcel', kind: 'golgi', asks: { bag: 1, code: 0.9 }, stays: true, line: 'Signed, sealed, contagious.' },
  itch: { at: 'skin', name: 'Something that itches', kind: 'lysosome', asks: { food: 0.9, bag: 0.9 }, back: true, line: 'Do not look at it. Well, now you have.' },
  beam: { at: 'skin', name: 'A sunbeam', kind: 'chloroplast', asks: { code: 0.9, thread: 1 }, line: 'Eight minutes old, and here already.' },
  // Nerves
  message: { at: 'nerves', name: 'A stray message', kind: 'ribosome', asks: { code: 0.9, bag: 0.9 }, then: ['any', 'foot'], line: 'Urgent. For the left foot.' },
  luggage: { at: 'nerves', name: 'A virus with luggage', kind: 'nucleus', asks: { code: 1, food: 1.2 }, stays: true, line: 'About 8% of you used to be this.' },
  tune: { at: 'nerves', name: 'An idea that is not yours', kind: 'chloroplast', asks: { code: 0.9, thread: 1 }, back: true, line: 'It has a tune.' },
  reflex: { at: 'nerves', name: 'A reflex', kind: 'flagellum', asks: { thread: 0.9, food: 1 }, line: 'Was here before you thought of it.' },
  // Travellers in a body, and those who come of something
  worm: { at: 'body', name: 'A worm', kind: 'centriole', asks: { food: 2.2, thread: 2 }, often: 0.5, big: 2, all: 2.6, line: 'Not small. Not paying rent.' },
  lodger: { at: 'body', name: 'Somebody else\'s cell', twin: 0.5, often: 0.4, once: true, all: 1.4, line: 'Has lived here for years. Nobody said anything.' },
  half: { name: 'The other half of the shrimp', kind: 'lysosome', asks: { food: 1.2, bag: 1.2 }, all: 1.7, line: 'Has been looking for you too.' },
  foot: { name: 'The left foot', kind: 'centriole', asks: { thread: 1.2, bag: 1.2 }, all: 1.7, line: 'Was told there would be a message.' },
};
const DOUBLE = { 'food thread': 'Chase it', 'bag food': 'Eat half, keep half', 'code food': 'Read it, then eat it', 'bag thread': 'Carry it off', 'bag code': 'Copy it and file it', 'code thread': 'Learn it on the way' };
const AFTERWARDS = {
  eat: ['Digested. It had other plans.', 'Swallowed. You are now partly that.', 'Gone. Slightly salty.'], keep: ['It has a place now, and opinions about the others.', 'Moved in, with its own genes.'],
  store: ['Wrapped up for later.', 'In the bag. It is a good bag.'], copy: ['A small mistake, and rather a good one.', 'Copied. Nearly right, which is the point.'],
  move: ['You are somewhere else now.', 'A good thing somebody knew the way.'], leave: ['Off it goes.', 'You wave. You have nothing to wave with.'], lend: ['The creature feels clever, and does not know why.'],
};

// ---------------------------------------------------------------- who is coming
const steer = () => ({ next: null, left: 0, due: [], did: {}, done: {}, met: {}, out: null });
/** The very first visitors are picked, so that eating comes first and saving second. */
export const start = (lasting, seed, pick) => { const s = C.start(lasting, seed, pick, steer()); if (!lasting.runs.length && !pick) s.steer.due = ['swimmer', 'acid'].map((who) => ({ who, lvl: 0, gap: 0 })); return s; };
const awake = (s) => C.openActions(s).length > 0;
/** The traits you can answer this visitor with, as far as you know how. */
export const handles = (s, v) => Object.keys(v.asks).filter((t) => C.openActions(s).includes(ACTION_OF[t]));
const level = (n) => LEVELS.filter((x) => n >= x).length - 1;

/** Who may turn up here, and how likely: [{who, chance}]. Like finds like: a visitor is drawn to the traits it shares with you. */
export function expected(s) {
  const season = s.body && C.SEASONS[s.body.season].trait, sore = season && Object.keys(C.TISSUES).find((t) => C.TISSUES[t].trait === season); // a season brings its own visitors, wherever you are
  const here = Object.keys(CAST).filter((w) => { const v = CAST[w]; return (v.at === s.water || v.at === sore || v.at === (s.body ? 'body' : 'any') || v.beyond === s.puddle && C.obstacle(s)) && s.stage >= (v.from || 0) && !(v.once && s.steer.met[w]) && !s.waiting.some((x) => x.who === w); });
  const open = C.openActions(s), fresh = open.filter((a) => !s.steer.done[a]);
  const list = here.map((who) => { const v = CAST[who], on = v.twin ? [] : handles(s, v); const w0 = v.often || 1; let w = (v.twin ? 1.8 : 0.3) * w0; for (const t of on) w += w0 * Math.min(1.5, C.strength(s, t) / (v.asks[t] * ASKS[s.stage]));
    if (on.includes(season)) w *= 1.6; w /= 1 + (s.steer.met[who] || 0); if (!v.twin && !on.length) w = 0; if (fresh.length && !on.some((t) => fresh.includes(ACTION_OF[t]))) w *= 0.05; return { who, w }; }).filter((x) => x.w > 0);
  const all = list.reduce((n, x) => n + x.w, 0); return list.map(({ who, w }) => ({ who, chance: w / all })).sort((a, b) => b.chance - a.chance);
}
function draw(s) {
  const st = s.steer, i = st.due.findIndex((d) => d.gap <= 0); for (const d of st.due) d.gap--;
  if (i >= 0) { const [d] = st.due.splice(i, 1); st.next = { who: d.who, lvl: d.lvl, due: true }; return; }
  const list = expected(s); let x = random(s), at = list[0]; for (const l of list) { at = l; if ((x -= l.chance) <= 0) break; }
  st.next = { who: at?.who || (s.body ? 'lodger' : 'twin'), lvl: st.friend || 0 }; st.friend = 0;
}
/** Somebody comes because of what you did: next, before anybody who only happened to be on the way. gap: how many come first. */
function call(s, who, lvl, gap = 0) { const st = s.steer; if (gap || st.next?.due) st.due.push({ who, lvl, gap }); else st.next = { who, lvl, due: true }; }

const middle = (s) => { const l = s.parts.map((p) => p.size).sort((a, b) => a - b); return l[l.length >> 1] || 1; };
/** What somebody would be like if they turned up now, without the parts that are left to chance. */
export function sketch(s, { who, lvl }) {
  const v = CAST[who], p = s.body ? null : C.PUDDLES[s.puddle], asks = {}, best = [...C.TRAIT_IDS].sort((a, b) => C.strength(s, b) - C.strength(s, a)), big = [...s.parts].sort((a, b) => b.size - a.size)[0], raw = v.asks || { [best[0]]: v.twin, [best[1]]: v.twin };
  for (const t in raw) { const a = ACTION_OF[t]; asks[t] = Math.max(1, Math.round(raw[t] * ASKS[s.stage] * (p?.easy === a ? EASY : p?.hard === a ? HARD : 1))); }
  return { id: s.count, what: 'visitor', who, kind: v.kind || big?.kind || 'vacuole', asks, joined: LEVELS[lvl] };
}
const guest = (s, n) => ({ ...sketch(s, n), size: middle(s) + (CAST[n.who].big || 0) + Math.floor(random(s) * 3), luck: random(s) });
/** With no room at the wall, a newcomer is dealt with the way you dealt with its kind before, and the guests help themselves. */
function alone(s, who) {
  const v = CAST[who], can = v.asks ? handles(s, v).map((t) => ACTION_OF[t]) : ['eat'], a = s.steer.did[who] || can.find((x) => !C.cannot(s, x)) || 'eat', n = ALONE[a], r = C.rates(s);
  if (a === 'eat') s.energy += n * MIN * r.energy; if (a === 'copy') s.growth += n * MIN * r.growth; if (a === 'store') s.pot = Math.max(s.pot, Math.min(C.room(s), s.pot + n));
  if (a === 'move') { if (C.obstacle(s)) s.block = Math.max(0, s.block - shove(s) * n); else s.growth += n * MIN * r.growth; }
  const out = (s.steer.out ||= { n: 0 }); out.n++; out[a] = (out[a] || 0) + 1;
  const g = s.waiting.map((x, i) => [x, i]).sort((x, y) => level(x[0].joined) - level(y[0].joined) || x[0].joined - y[0].joined)[0][1]; s.waiting[g] = { ...s.waiting[g], joined: s.waiting[g].joined + 1 };
}
function arrive(s) {
  const n = s.steer.next; s.count++;
  s.waiting = s.waiting.map((x) => (CAST[x.who].rests && level(x.joined) < 3 ? { ...x, joined: LEVELS[level(x.joined) + 1] } : x));
  if (s.waiting.length < WAITING) { s.waiting.push(guest(s, n)); s.steer.met[n.who] = (s.steer.met[n.who] || 0) + 1; } else alone(s, n.who);
  draw(s); s.steer.left = EVERY;
}
/** A light cell can't eat. It lies in the sun and fills its bag between visitors instead. */
const sunbathe = (s) => { s.effort = C.is(s, 'light') && C.place(s).bright ? { store: 0.2 } : {}; };
export function tick(s, seconds) {
  let left = seconds;
  while (left > 1e-9) {
    sunbathe(s); const st = s.steer;
    if (!st.next) { if (awake(s)) { draw(s); st.left = 20; } else { const dt = Math.min(left, Math.max(1e-6, (C.nextStage(s) - s.growth) / C.rates(s).growth)); C.tick(s, dt); left -= dt; continue; } }
    const dt = Math.min(left, st.left); C.tick(s, dt); left -= dt; st.left -= dt; if (st.left <= 1e-9) arrive(s);
  }
}

// ---------------------------------------------------------------- answering
/** What a visitor brings for the first time in this run: actions, or doing both at once. */
export const lessons = (s, v) => { const l = handles(s, v).map((t) => ACTION_OF[t]).filter((a) => !s.steer.done[a]); return l.length || s.steer.done.both || handles(s, v).length < 2 ? l : ['both']; };
/** How well fed a visitor is, 0 to 3. */
export const lvlOf = (v) => level(v.joined);
/** [{trait, have, need, ok}] for some of a visitor's traits. One that is part of the furniture asks for nothing. */
export const needs = (s, v, traits = handles(s, v)) => traits.map((trait) => { const have = C.strength(s, trait), need = v.asks[trait]; return { trait, have, need, ok: !(trait === 'food' && C.is(s, 'light')) && (have >= need || lvlOf(v) >= 3) }; });
/** What an answer gives, compared to a plain one: more for a strong cell and for a well-fed visitor. */
const power = (s, v, t) => Math.max(0.7, Math.min(1.4, Math.sqrt(C.strength(s, t) / v.asks[t]))) * (1 + MORE * lvlOf(v)) * (CAST[v.who].all || 1);
/** What copying a visitor gives: the trait it has besides Code. */
export const giftOf = (v) => CAST[v.who].gift || Object.keys(v.asks).find((t) => t !== 'code');
export const sizeOf = (s, v) => v.size + (C.is(s, 'hunter') ? 2 : 0) + (lvlOf(v) + 1 >> 1);
/** Where it is heading. Inside a body that is where help is needed. */
export function heading(s, v) { const list = C.waters(s).filter((w) => w !== s.water), help = s.body && list.find((w) => C.TISSUES[w].trait === C.SEASONS[s.body.season].trait); return help || list[Math.floor(v.luck * list.length)]; }
/** The share of the obstacle one trip wears down. A fast traveller doesn't push harder, it only gets there sooner. */
const shove = (s) => C.wear(s) * PUSH / (C.pace(s, 'move') || 1);
const pushes = (s, v) => (C.obstacle(s) ? Math.min(s.block, shove(s) * (CAST[v.who].push || 1) * (1 + MORE * lvlOf(v))) : 0);
/** The parts that could take over its trait: two to choose from, or four for a library. */
function takers(s, v, t) { const list = s.parts.map((p, i) => [i, (v.luck * 97 * (i + 1)) % 1]).filter(([i]) => !C.traitsOf(s.parts[i]).includes(t)).sort((a, b) => a[1] - b[1]); return list.slice(0, C.is(s, 'library') ? 4 : 2).map(([i]) => i).sort((a, b) => a - b); }

/** Every answer to waiting visitor q. what: eat, keep, store, copy, lend, move, both or leave. then: who comes of it.
 *  Also: gives {energy, growth} at once, stash (minutes), pushes (share of the obstacle), water, place, trait, needs. */
export function options(s, q = 0) {
  const v = s.waiting[q]; if (!v) return []; const c = CAST[v.who], has = handles(s, v), out = [], r = C.rates(s), lvl = lvlOf(v), gift = giftOf(v);
  const minutes = (e, g) => ({ ...(e ? { energy: e * MIN * r.energy } : {}), ...(g ? { growth: g * MIN * r.growth } : {}) });
  const who = (traits) => (c.then && (c.then[0] === 'any' || traits.includes(c.then[0])) ? c.then[1] : null);
  const add = (what, tail, traits, name, text, more = {}) => { if (c.beyond && traits.length && C.obstacle(s)) more = { ...more, pushes: Math.min(s.block, (more.pushes || 0) + HELP * (1 + MORE * lvl)) }; const need = needs(s, v, traits), ok = need.every((n) => n.ok) && !more.no; out.push({ id: `settle:${v.id}:${what}${tail}`, what, action: traits.length ? ACTION_OF[traits[0]] : null, traits, needs: need, name, text, gives: {}, then: who(traits), cost: 0, legal: ok, ok, part: 'result', kind: 'settle', ...more }); };
  const meal = (k = 1) => { const m = power(s, v, 'food') * k * (c.eat || 1) * (C.is(s, 'hunter') ? 1.5 : 1); return minutes(MEAL[0] * m, MEAL[1] * m); };
  const stash = () => Math.min(C.room(s) - s.pot, STASH * power(s, v, 'bag') * (c.store || 1) * (C.is(s, 'larder') ? 1.4 : 1));
  const to = heading(s, v), T = C.TISSUES[to] || C.WATERS[to], go = { water: to, pushes: pushes(s, v) }, there = `the ${T.name.toLowerCase()}`;
  const extra = (t, what, tail, traits, name, more = {}) => { for (const i of takers(s, v, t)) { const p = s.parts[i]; add(what, `:${i}${tail}`, traits, name, `${C.PARTS[p.kind].name} gets ${C.TRAITS[t]}${p.extra && !C.KINDS[p.kind].traits.includes(p.extra) ? `, loses ${C.TRAITS[p.extra]}` : ''}${lvl >= 2 ? ' and grows a size' : ''}`, { place: i, trait: t, ...more }); } };

  if (has.includes('food')) { add('eat', '', ['food'], 'Eat it', 'Energy and some growth, now', { gives: meal() });
    const size = sizeOf(s, v), part = { kind: v.kind, extra: 'code' }, moved = 'Moves in with its own genes';
    if (s.parts.length < C.places(s)) add('keep', '', ['food'], 'Keep it', moved, { part: v.kind, size });
    else s.parts.forEach((p, i) => { if (C.related(s, p, part)) add('keep', `:${i}`, ['food'], 'Keep it', `${moved}, ${C.PARTS[p.kind].name.toLowerCase()} ${p.size} goes`, { part: v.kind, size, place: i }); }); }
  if (has.includes('bag')) add('store', ':stash', ['bag'], 'Save it', 'Into the bag', { stash: stash(), no: C.room(s) - s.pot < 0.05 });
  if (has.includes('code')) { extra(gift, 'copy', '', ['code'], 'Copy it');
    if (s.body) { const t = v.asks[C.SEASONS[s.body.season].trait] ? C.SEASONS[s.body.season].trait : gift; add('lend', '', ['code'], `Lend its ${C.TRAITS[t]}`, 'To the creature, until the season ends', { trait: t }); } }
  if (has.includes('thread')) add('move', `:${to}`, ['thread'], 'Go with it', `To ${there}`, go);
  if (has.length > 1) { const two = has, more = {}, say = DOUBLE[[...two].sort().join(' ')];
    if (two.includes('food')) more.gives = meal(); if (two.includes('bag')) more.stash = stash(); if (two.includes('thread')) Object.assign(more, go);
    if (two.includes('code')) extra(gift, 'both', two.includes('bag') ? ':stash' : '', two, say, more); else add('both', '', two, say, 'Both at once', more); }
  add('leave', '', [], 'Let it go', c.back ? 'Comes back bigger' : c.stays ? 'It is not going anywhere' : 'It will not be back', { gives: minutes(0, 0.8), again: !!(c.back || c.stays) });
  return out;
}

export const choices = (s) => [...C.partChoices(s), ...s.waiting.flatMap((_, q) => options(s, q)), ...C.potChoices(s)];
export const steering = () => [];
export function choose(s, cid) {
  if (!cid.startsWith('settle:')) { const done = C.choose(s, cid); sunbathe(s); return done; }
  const q = s.waiting.findIndex((x) => x.id === +cid.split(':')[1]), o = q >= 0 && options(s, q).find((x) => x.id === cid); if (!o?.legal) return false;
  const v = s.waiting[q], c = CAST[v.who], lvl = lvlOf(v), st = s.steer; s.waiting.splice(q, 1); st.out = null; for (const w of lessons(s, v)) st.done[w] = 1;
  if (o.gives.energy) s.energy += o.gives.energy; if (o.gives.growth) s.growth += o.gives.growth; if (o.stash) s.pot += o.stash;
  if (o.what === 'keep') { const p = { kind: v.kind, size: o.size }; if (!C.KINDS[v.kind].traits.includes('code')) p.extra = 'code'; if (o.place == null) s.parts.push(p); else s.parts[o.place] = p; }
  else if (o.trait && o.place != null) s.parts[o.place] = { ...s.parts[o.place], extra: o.trait, size: s.parts[o.place].size + (lvl >= 2 ? 1 : 0) };
  if (o.what === 'lend') s.body.lent = o.trait; if (o.pushes) s.block = Math.max(0, s.block - o.pushes);
  if (o.water) { const rest = s.waiting; s.waiting = [{ id: -1, what: 'arrive', to: [o.water] }]; C.choose(s, `settle:-1:go:${o.water}`); s.waiting = rest; // the shared rule also does a mail room's trade
    if (st.next && !st.next.due) { st.friend = 1; draw(s); } }                                                     // whoever was on the way lived in the old water. A guide introduces you
  if (o.what === 'leave') { if (c.back) call(s, v.who, Math.min(3, lvl + 1), 1); if (c.stays) call(s, v.who, lvl, 0); } else { st.did[v.who] = o.action; if (o.then) call(s, o.then, Math.min(2, lvl)); }
  const says = AFTERWARDS[o.what === 'both' ? o.action : o.what]; s.log.push({ t: s.t, text: says[v.id % says.length] }); if (s.log.length > 6) s.log.shift();
  sunbathe(s); if (C.nextStage(s) && s.growth >= C.nextStage(s)) C.tick(s, 1e-6); return true;
}

// ---------------------------------------------------------------- runs and the life inside a body
export function enterBody(s) { if (!C.enterBody(s)) return false; s.steer = steer(); s.steer.left = 20; s.log.push({ t: s.t, text: C.bodyText(s) }); sunbathe(s); draw(s); return true; }
export const leap = { ...C.leap, go: enterBody };
/** The puddles to pick from, in this version's words. */
export const starts = (l) => C.starts(l).map((x) => { const p = C.PUDDLES[x.id], ask = { eat: 'Eating', store: 'Saving', copy: 'Copying', move: 'Travelling' };
  return { ...x, text: `${p.text} ${p.easy ? `${ask[p.easy]} asks for less, ${ask[p.hard].toLowerCase()} for more. ` : ''}${p.waters.map((w) => C.WATERS[w].name).join(', ')}. In the way: ${p.block[0].toLowerCase()}, which asks for ${C.TRAITS[p.block[1]]}.` }; });

/** For the simulated player: there is nothing to steer, only answers to prefer. */
export function plan() {}
export const prefers = true;
