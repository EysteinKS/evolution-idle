// Split: the parts of the cell divide the four actions between them. You call an action, and every part that can do it goes to work on it.
// The two called last make a habit, and a habit that is kept up is learnt. State: s.steer = {order, known, got, since}. See NOTES.md.
import * as C from '../cell.js';
export * from '../cell.js';
export const id = 'split', name = 'Split', saveVersion = 4;
export const idea = 'Your parts share the work. Call an action, and every part that can do it goes there. One stays behind on what you called before, and the rest carry on, also while you are away.';
export const tryThis = 'The two things you called last make a habit. Eating and moving is hunting: you pick the prey. Keep it up and your cell learns it for good, so that you can call something else.';

const { ACTIONS, ACTION_IDS, TRAITS, KINDS, PARTS, WATERS, TISSUES, MIN } = C;
/** All of the cell's effort together, minutes for a first level at an ordinary pace, what a level adds, and minutes of growth it brings. */
const POWER = 0.9, LEARN = 10, SKILL = 0.25, GIFT = 3, HOARD = 3;
const carries = (p, t) => C.traitsOf(p).includes(t), weigh = (parts) => parts.reduce((n, p) => n + p.size, 0);
/** What two actions at once turn into. on: the result it bends. body: the same thing inside a creature. */
export const HABITS = {
  hunt: { of: ['eat', 'move'], name: 'Hunting', to: 'hunt', body: 'Patrolling', on: 'catch', text: 'You pick the prey: any catch can be anyone who lives here.' },
  hoard: { of: ['eat', 'store'], name: 'Hoarding', to: 'hoard', body: 'Fattening', on: 'catch', text: 'A catch can go into the bag instead, and wait there.' },
  steal: { of: ['eat', 'copy'], name: 'Stealing', to: 'steal genes', body: 'Sampling', on: 'catch', text: 'A catch leaves one of its traits to a part you choose. The rest is lunch.' },
  migrate: { of: ['store', 'move'], name: 'Migrating', to: 'migrate', body: 'Delivering', on: 'arrive', text: 'Unpack the bag on arrival and it gives energy and growth, not one of the two.' },
  spores: { of: ['store', 'copy'], name: 'Backing up', to: 'back up', body: 'Remembering', on: 'copy', text: 'There is always a spare copy, so you can keep every mistake at once.' },
  mingle: { of: ['copy', 'move'], name: 'Mingling', to: 'mingle', body: 'Signalling', on: 'arrive', text: 'On arrival, a part you choose gets the trait of that place.' },
};
export const HABIT_IDS = Object.keys(HABITS);
export const habitOf = (a, b) => HABIT_IDS.find((h) => a !== b && HABITS[h].of.includes(a) && HABITS[h].of.includes(b)) || null;
export const habitName = (s, h) => (s.body ? HABITS[h].body : HABITS[h].name);

// ---------------------------------------------------------------- who does what
export const start = (lasting, seed, pick) => settle(C.start(lasting, seed, pick, { order: [...ACTION_IDS], known: {}, got: {}, since: 0 }));
/** The actions that somebody in the cell can do now, last called first. */
export const line = (s, order = s.steer.order) => order.filter((a) => !C.cannot(s, a) && s.parts.some((p) => carries(p, ACTIONS[a].trait)));
/** The action every part works on, or null: the last one called that it has the trait for. The smallest one that can stays behind on the one called before. */
export function jobs(s, order = s.steer.order) {
  const [a, b] = line(s, order), can = (p, x) => carries(p, ACTIONS[x].trait), out = s.parts.map((p) => order.find((x) => can(p, x)) || null);
  if (b && !out.includes(b) && out.filter((x) => x === a).length > 1) { let stay = -1; s.parts.forEach((p, i) => { if (can(p, b) && (stay < 0 || p.size < s.parts[stay].size)) stay = i; }); out[stay] = b; }
  return out;
}
/** The share of the cell that works on each action. */
export function shares(s, order) { const j = jobs(s, order), all = weigh(s.parts) || 1, out = { eat: 0, store: 0, copy: 0, move: 0 }; s.parts.forEach((p, i) => { if (j[i]) out[j[i]] += p.size / all; }); return out; }
/** The two actions called last, if both have somebody on them. */
export function habit(s, order = s.steer.order) { const [a, b] = line(s, order); return b && jobs(s, order).includes(b) ? habitOf(a, b) : null; }
/** How much better an action is for what the cell has learnt: bigger meals for eating, more speed for the others. */
export const practised = (s, a) => 1 + SKILL * Object.values(s.steer.got).flat().filter((x) => x === a).length;
function settle(s) { const e = shares(s); s.effort = {}; for (const a of ACTION_IDS) if (e[a]) s.effort[a] = e[a] * POWER * (a === 'eat' ? 1 : practised(s, a)); return s; }
export const called = (order, a) => [a, ...order.filter((x) => x !== a)];

// ---------------------------------------------------------------- learning: every next level takes twice as long
/** The share of the cell that carries both traits of a habit. They teach the others. */
export const teachers = (s, h) => { const [x, y] = HABITS[h].of.map((a) => ACTIONS[a].trait); return weigh(s.parts.filter((p) => carries(p, x) && carries(p, y))) / (weigh(s.parts) || 1); };
/** The trait of the moment: that of the water, or of the season inside a body. Habits that use it are learnt faster. */
export const lesson = (s) => (s.body ? C.SEASONS[s.body.season].trait : C.place(s).trait);
export const fits = (s, h) => HABITS[h].of.some((a) => ACTIONS[a].trait === lesson(s));
/** Seconds the first level of a habit takes from nothing. */
export const learning = (s, h) => (LEARN * MIN) / (0.5 + 1.5 * teachers(s, h)) / (fits(s, h) ? 1.5 : 1);
/** What a habit has had so far, in first levels: level 1 takes 1, level 2 takes 2 more, level 3 takes 4 more. */
const practice = (s, h) => (s.steer.known[h] || 0) + (h === habit(s) ? (s.t - s.steer.since) / learning(s, h) : 0);
export const level = (s, h) => Math.floor(Math.log2(practice(s, h) + 1 + 1e-9));
export const learnt = (s, h) => level(s, h) > 0;
/** The way to the next level: {done 0..1, left in seconds}, if the cell keeps this habit up. */
export function ahead(s, h) { const n = level(s, h), all = 2 ** n, had = Math.max(0, practice(s, h) - (all - 1)); return { done: had / all, left: (all - had) * learning(s, h) }; }
/** What the cell learnt and you haven't looked at yet. take:<habit>:<action> */
export const lessons = (s) => HABIT_IDS.filter((h) => level(s, h) > (s.steer.got[h] || []).length).flatMap((h) => { const n = (s.steer.got[h] || []).length + 1; return HABITS[h].of.map((a) => ({ id: `take:${h}:${a}`, habit: h, level: n, action: a, name: `Better at ${{ eat: 'eating', store: 'storing', copy: 'copying', move: 'moving' }[a]}`, text: `${a === 'eat' ? 'Meals give' : { store: 'Fills', copy: 'Goes', move: 'Goes' }[a]} ${Math.round(SKILL * 100)}% ${a === 'eat' ? 'more' : 'faster'} this run`, gives: { growth: minutes(s, GIFT * n, 'growth') }, cost: 0, legal: true, ok: true, part: 'habit', kind: 'learn' })); });
/** The habits that have a say in a result: the one it was made under, and all that were learnt by then. */
export const madeBy = (s, r) => r.habits || HABIT_IDS.filter((h) => h === habit(s) || learnt(s, h));
/** Writes down what happened since the last choice. The division changes only in choose(), so this is exact. */
function record(s) { const h = habit(s), known = { ...s.steer.known }; if (h) known[h] = practice(s, h); s.waiting = s.waiting.map((r) => (r.habits ? r : { ...r, habits: madeBy(s, r) })); s.steer = { ...s.steer, known, since: s.t }; }

// ---------------------------------------------------------------- choices
/** call:<action> */
export const steering = (s) => ACTION_IDS.map((a) => { const no = C.cannot(s, a), ok = !no && line(s)[0] !== a; return { id: `call:${a}`, action: a, name: ACTIONS[a].name, text: no || ACTIONS[a].does, cost: 0, legal: ok, ok, part: 'steer', kind: 'steer' }; });
const minutes = (s, m, what) => m * MIN * C.rates(s)[what], place = (s, w) => (s.body ? TISSUES : WATERS)[w];
const wrapped = (s) => HOARD * practised(s, 'eat');
/** Meals with what the cell learnt about eating. */
const cooked = (s, list) => list.map((o) => (o.id.endsWith(':digest') ? { ...o, gives: { energy: o.gives.energy * practised(s, 'eat'), growth: o.gives.growth * practised(s, 'eat') } } : o));
/** The state as if result q were somebody else. */
export const as = (s, q, kind) => ({ ...s, waiting: s.waiting.map((r, i) => (i === q ? { ...r, kind, name: C.place(s).home.find((x) => x[0] === kind)?.[1] || r.name } : r)) });
/** What habits add to a result. Ids: habit:<result>:<what>... and as:<kind>:<any other id>, for a prey you picked yourself. */
export function extras(s, q = 0, picky = true) {
  const r = s.waiting[q]; if (!r) return []; const by = madeBy(s, r).filter((h) => HABITS[h].on === r.what), out = [], digest = cooked(s, C.options(s, q)).find((o) => o.id.endsWith(':digest'));
  const add = (h, x, action, name, text, gives = {}, more = {}) => by.includes(h) && out.push({ id: `habit:${r.id}:${x}`, habit: h, action, name, text, legal: true, ok: true, gives, cost: 0, part: 'result', kind: 'settle', ...more });
  if (r.what === 'catch') { if (s.pot < C.room(s)) add('hoard', 'wrap', 'store', 'Wrap it up', `${wrapped(s).toFixed(1)} minutes into the bag`);
    for (const t of KINDS[r.kind].traits) s.parts.forEach((p, i) => { if (!carries(p, t)) add('steal', `gene:${t}:${i}`, 'copy', `${PARTS[p.kind].name} gets ${TRAITS[t]}`, 'The rest is lunch', digest.gives, { place: i, trait: t }); });
    if (picky && by.includes('hunt')) for (const [kind] of C.place(s).home) if (kind !== r.kind) { const x = as(s, q, kind); for (const o of [...C.options(x, q), ...extras(x, q, false)]) if (/:(keep|gene)/.test(o.id)) out.push({ ...o, id: `as:${kind}:${o.id}`, habit: 'hunt' }); } }
  const fit = r.what === 'copy' ? r.offers.filter((x) => s.parts[x.i] && !carries(s.parts[x.i], x.trait)).length : 0; if (fit > 1) add('spores', 'all', 'copy', fit > 2 ? 'Keep them all' : 'Keep both', 'Every part named here gets its mistake');
  if (r.what === 'arrive') for (const w of r.to) if (w !== s.water) { const { name, trait } = place(s, w);
    if (s.pot >= 1) add('migrate', `unpack:${w}`, 'move', `Unpack at the ${name.toLowerCase()}`, 'The bag gives energy and growth', { energy: minutes(s, 2 * s.pot, 'energy'), growth: minutes(s, s.pot, 'growth') }, { water: w });
    s.parts.forEach((p, i) => { if (!carries(p, trait)) add('mingle', `swap:${w}:${i}`, 'move', `Go to the ${name.toLowerCase()}, ${PARTS[p.kind].name.toLowerCase()} gets ${TRAITS[trait]}`, 'Picked up from the locals', {}, { water: w, place: i, trait }); }); }
  return out;
}
export const options = (s, q = 0) => [...cooked(s, C.options(s, q)), ...extras(s, q)];
const listed = new WeakMap();
/** Remembered until something changes: the picture asks for this list once per part. */
export function choices(s) {
  const key = [s.t, s.energy, s.growth, s.pot, s.stage, s.water, s.block, s.count, s.waiting.map((r) => r.id + r.what), s.steer.order, Object.values(s.steer.got).flat().length, s.body?.fed, s.body?.season, s.parts.map((p) => p.kind + p.size + p.extra)].join(); let l = listed.get(s);
  if (l?.key !== key) listed.set(s, l = { key, list: [...C.partChoices(s), ...steering(s), ...lessons(s), ...s.waiting.flatMap((_, q) => options(s, q)), ...C.potChoices(s)] }); return l.list;
}

const gain = (s, g) => { s.energy += g.energy || 0; s.growth += g.growth || 0; if (C.nextStage(s) && s.growth >= C.nextStage(s)) C.tick(s, 1e-6); };
function act(s, cid) {
  const [verb, a, b, c, d] = cid.split(':'), give = (i, t) => { s.parts[i] = { ...s.parts[i], extra: t }; };
  if (verb === 'call') { if (!steering(s).find((x) => x.id === cid)?.ok) return false; s.steer = { ...s.steer, order: called(s.steer.order, a) }; return true; }
  if (verb === 'do') { const l = HABITS[a] && s.steer.order.filter((x) => HABITS[a].of.includes(x)); if (!l || l.some((x) => C.cannot(s, x))) return false; s.steer = { ...s.steer, order: called(called(s.steer.order, l[1]), l[0]) }; return true; }
  if (verb === 'take') { const o = lessons(s).find((x) => x.id === cid); if (!o) return false; s.steer = { ...s.steer, got: { ...s.steer.got, [a]: [...(s.steer.got[a] || []), b] } }; gain(s, o.gives); return true; }
  if (verb === 'as') { const rest = cid.slice(4 + a.length), q = s.waiting.findIndex((r) => r.id === +rest.split(':')[1]); if (q < 0 || !extras(s, q).some((x) => x.id === cid)) return false; s.waiting = as(s, q, a).waiting; return act(s, rest); }
  if (verb === 'settle' && b === 'digest') { const q = s.waiting.findIndex((r) => r.id === +a), o = q >= 0 && options(s, q).find((x) => x.id === cid); if (!o) return false; s.waiting.splice(q, 1); gain(s, o.gives); return true; }
  if (verb !== 'habit') return C.choose(s, cid);
  const q = s.waiting.findIndex((r) => r.id === +a), r = s.waiting[q], o = r && extras(s, q, false).find((x) => x.id === cid); if (!o) return false;
  if (b === 'unpack' || b === 'swap') { if (C.choose(s, `settle:${r.id}:go:${c}`) === false) return false; if (b === 'swap') give(+d, o.trait); else s.pot = 0; gain(s, o.gives); return true; }
  if (b === 'wrap') s.pot = Math.min(C.room(s), s.pot + wrapped(s)); if (b === 'gene') give(+d, c);
  if (b === 'all') for (const x of r.offers) if (s.parts[x.i] && !carries(s.parts[x.i], x.trait)) give(x.i, x.trait);
  s.waiting.splice(q, 1); gain(s, o.gives); return true;
}
/** Ids: those of cell.js, call:<action>, do:<habit> (calls both), take:<habit>:<action>, habit:… and as:… */
export function choose(s, cid) { record(s); if (act(s, cid) === false) return false; settle(s); return true; }
/** Entering a body changes the parts, so the work is divided again. What was learnt stays. */
export const enterBody = (s) => { record(s); if (C.enterBody(s) === false) return false; settle(s); return true; };
export const leap = { ...C.leap, go: enterBody };

/** For the simulated player: learn what the wish allows, the quickest first, and then divide as close to the wish as the parts allow. */
const ORDERS = ((all) => { const mix = (l) => (l.length < 2 ? [l] : l.flatMap((x, i) => mix([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r]))); return mix(all); })([...ACTION_IDS]);
export function plan(s, wish) {
  const w = (a) => wish[a] || 0, sum = ACTION_IDS.reduce((n, a) => n + w(a), 0); if (!sum) { s.effort = {}; return; }
  for (let l; (l = lessons(s).sort((x, y) => w(y.action) - w(x.action) || C.pace(s, y.action) - C.pace(s, x.action))[0]);) choose(s, l.id);
  const now = habit(s), may = (h) => HABITS[h].of.every((a) => w(a) > 0 && line(s).includes(a)); if (now && may(now) && s.steer.aim === now + level(s, now)) { if (!s.effort[s.steer.order[0]]) settle(s); return; }
  const next = HABIT_IDS.filter(may).sort((x, y) => ahead(s, x).left - ahead(s, y).left)[0]; let order;
  if (next) { const [x, y] = [...HABITS[next].of].sort((p, q) => w(q) - w(p) || C.pace(s, q) - C.pace(s, p)); order = called(called(s.steer.order, y), x); }
  else { let best = null; for (const o of ORDERS) { const e = shares(s, o), off = ACTION_IDS.reduce((n, a) => n + Math.abs(e[a] - (C.cannot(s, a) ? 0 : w(a)) / sum), 0); if (!best || off < best.off - 1e-9) best = { off, o }; } order = best.o; }
  record(s); s.steer = { ...s.steer, order, aim: next ? next + level(s, next) : '' }; settle(s);
}
