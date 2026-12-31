// One thing at a time: you point at something, and the cell goes for it. What there is to point at is always in sight.
// cell.js still does all the sums. This file decides what the cell is busy with and who and what turns up as a result.
import * as C from '../cell.js';
import { random } from '../../shared/util.js';
export * from '../cell.js';
export const id = 'one', name = 'One thing', saveVersion = 2;
export const idea = 'Your cell always does one thing. You see what there is to go after: somebody to eat, a part to copy, another water, an empty bag. Point at it, and it goes.';
export const tryThis = 'When it can’t go on, it falls back on what it did before. So choose the filler first and the good part last, then put the phone away.';

const { MIN, ACTION_IDS, KINDS, TRAIT_IDS } = C;
const SIGHT = 3;             // how many are about in each water, and how many parts are ready to be copied
const FRESH = 14 * MIN;      // somebody new turns up this often, in every water with room
/** Who turns up: [chance, sizes above yours, how long it takes]. A big one is one long job and a big meal, a small one a quick snack. */
const BUILDS = [[0.27, 0, 1], [0.33, 1, 1.3], [0.24, 2, 1.8], [0.16, 3, 3]];
const BURN = 8, BUILD = 3.3; // minutes of energy, or of growth, in a catch your own size
const SELF = 0.5;            // what is left of a catch the cell had to digest by itself
export const FILL = 0.55;    // how much of its effort a cell puts into the bag. At full effort storing beats everything else
export const WAITING = 3;
/** What the sun does for a light cell here: less than cell.js says, as it stores with part of its effort. At full effort the sunny puddle plays itself. */
export const IDENTITIES = { ...C.IDENTITIES, light: { ...C.IDENTITIES.light, gives: `Makes ${Math.round(40 * FILL)}% more energy while it stores in bright water` } };

// ---------------------------------------------------------------- what is in sight
const middle = (s) => { const l = s.parts.map((p) => p.size).sort((a, b) => a - b); return l[l.length >> 1] || 1; };
/** The size a visitor would have as a part. They come in sizes around yours, and a hunter takes bigger ones. */
export const sizeOf = (s, v) => Math.max(1, middle(s) + v.d + (C.is(s, 'hunter') ? 2 : 0));
export const here = (s) => s.steer.here[s.water] || [];
function somebody(s, w) {
  const st = s.steer, home = (s.body ? C.TISSUES : C.WATERS)[w].home, there = st.here[w]; let x = home[Math.floor(random(st) * home.length)];
  if (there.some((v) => v.kind === x[0])) x = home[Math.floor(random(st) * home.length)]; // rather somebody else
  let r = random(st), b = BUILDS.find(([p]) => (r -= p) < 0) || BUILDS[0]; if (b[2] > 2 && there.some((v) => v.w > 2)) b = BUILDS[1]; // one giant at a time
  there.push({ id: ++st.n, kind: x[0], name: x[1], d: b[1], w: b[2], done: 0 });
}
function page(s) { // a part that is ready to be copied, wrongly
  const st = s.steer, free = s.parts.map((_, i) => i).filter((i) => !st.pages.some((p) => p.i === i)); if (!free.length) return false;
  const rest = free.filter((i) => i !== st.last), pick = rest.length ? rest : free; st.pages.push({ id: ++st.n, i: pick[Math.floor(random(st) * pick.length)], r: Math.floor(random(st) * 6), done: 0 }); return true;
}
/** The two traits that could slip into this part. */
export function slips(s, p) { const part = s.parts[p.i], no = part ? TRAIT_IDS.filter((t) => !C.traitsOf(part).includes(t)) : []; return no.map((_, k) => no[(k + p.r) % no.length]).slice(0, 2); }
const offers = (s, p) => { const next = C.is(s, 'library') ? s.steer.pages.filter((x) => x !== p).slice(0, 1) : []; return [p, ...next].flatMap((x) => slips(s, x).map((trait) => ({ i: x.i, trait }))); };
function look(s) { const st = s.steer; for (const w of C.waters(s)) if (!st.here[w]) { st.here[w] = []; for (let i = 0; i < SIGHT; i++) somebody(s, w); } while (st.pages.length < SIGHT && page(s)); }

export function start(lasting, seed, pick) {
  const s = C.start(lasting, seed, pick, { order: [], to: null, way: 0, here: {}, pages: [], fresh: FRESH, n: 0, last: -1, seed: seed * 104729 + 71, news: null });
  look(s); return s;
}
export function enterBody(s) { if (!C.enterBody(s)) return false; const st = s.steer; Object.assign(st, { to: null, way: 0, here: {}, fresh: FRESH, news: null }); st.order = st.order.filter((a) => a !== 'move'); look(s); aim(s); return true; }
export const leap = { ...C.leap, go: enterBody };

// ---------------------------------------------------------------- what the cell is busy with
/** Why there is nothing to do for an action at the moment, or null. */
export function over(s, a) {
  const no = C.cannot(s, a); if (no) return no;
  if (a === 'eat' || a === 'copy') { if (s.waiting.length >= WAITING) return 'Three things wait for you'; if (a === 'eat' ? !here(s).length : !s.steer.pages.length) return 'Nobody left here'; }
  if (a === 'store' && s.pot >= C.room(s) - 1e-9 && !(C.is(s, 'light') && C.place(s).bright)) return 'The bag is full';
  if (a === 'move' && !s.steer.to && !C.obstacle(s)) return 'Pick a water';
  return null;
}
/** The action it is at: the one you chose last, or when that can't go on the one before it. */
export const doing = (s) => s.steer.order.find((a) => !over(s, a)) || (snacks(s) ? 'eat' : null);
/** Nothing else left and no room for another result: then it eats what it catches by itself, and gets half of it. */
export const snacks = (s) => s.steer.order.includes('eat') && !C.cannot(s, 'eat') && s.waiting.length >= WAITING && here(s).length > 0 && s.steer.order.every((a) => over(s, a));
/** What it falls back on after this. */
export const fallback = (s) => { const now = doing(s); return s.steer.order.find((a) => a !== now && (a === 'move' ? C.obstacle(s) && !C.cannot(s, a) : !C.cannot(s, a) && (a !== 'store' || !over(s, a)))) || null; };
const first = (s, a) => (a === 'eat' ? here(s)[0] : a === 'copy' ? s.steer.pages[0] : null);
/** Points cell.js at the one thing. Returns {a, it}: the action and who or what it is after. */
function aim(s) {
  const a = doing(s), it = first(s, a), st = s.steer; s.effort = a ? { [a]: it?.w ? 1 / it.w : a === 'store' ? FILL : 1 } : {};
  if (it) s.work[a] = it.done; if (a === 'move') s.work.move = st.to ? st.way : 0; return { a, it };
}
/** {a, it, to, done 0..1, left: seconds} of what it is doing, for the screen. */
export function busy(s) {
  const a = doing(s); if (!a) return null; const it = first(s, a), o = C.obstacle(s);
  if (it) return { a, it, done: it.done, left: (1 - it.done) * C.takes(s, a, 1 / (it.w || 1)) };
  if (a === 'store') return { a, done: s.pot / C.room(s), left: Math.max(0, C.room(s) - s.pot) / C.filling(s, FILL) * MIN };
  return s.steer.to ? { a, to: s.steer.to, done: s.steer.way, left: (1 - s.steer.way) * C.takes(s, a) } : { a, to: null, done: 1 - o.left, left: o.left / C.wear(s) };
}
const news = (s, what, more = {}) => { s.steer.news = { what, t: s.t, ...more }; };
export function tick(s, seconds, alone = false) {
  const st = s.steer; let left = seconds, guard = 0; look(s);
  while (left > 1e-9 && guard++ < 1e5) {
    const { a, it } = aim(s), b = busy(s); if (alone && (!a || snacks(s))) break;
    let dt = Math.min(left, st.fresh); if (b && !(a === 'store' && b.left <= 0)) dt = Math.min(dt, b.left); dt = Math.max(dt, 1e-6);
    const n = s.count, wall = s.block, w = s.waiting; if (a === 'move') s.waiting = []; C.tick(s, dt); left -= dt; st.fresh -= dt;
    if (it) it.done = s.work[a]; if (a === 'move') { if (st.to) st.way = s.work.move; s.work.move = 0; }
    if (s.count > n && a === 'move') { if (st.to) { C.choose(s, `settle:${s.waiting[0].id}:go:${st.to}`); news(s, 'arrived', { water: st.to }); st.to = null; st.way = 0; st.order = [...st.order.filter((x) => x !== 'move'), 'move']; } }
    else if (s.count > n) { const r = s.waiting.find((x) => x.id === s.count);
      if (a === 'eat') { st.here[s.water] = here(s).filter((v) => v !== it); if (!r) s.energy += (SELF * BURN * it.w - 1) * MIN * C.rates(s).energy; else Object.assign(r, { kind: it.kind, name: it.name, size: sizeOf(s, it), w: it.w }); }
      if (a === 'copy') { if (r) Object.assign(r, { offers: offers(s, it), of: it.i }); st.pages = st.pages.filter((p) => p !== it); st.last = it.i; } }
    if (a === 'move') s.waiting = w; if (wall > 0 && s.block <= 0) news(s, 'through');
    if (st.fresh <= 1e-6) { st.fresh = FRESH; for (const x of C.waters(s)) if (st.here[x] && st.here[x].length < SIGHT) somebody(s, x); }
    look(s);
  }
  aim(s); return seconds - left;
}
/** How long it can go on without you, and what waits by then. */
export function alone(s, most = 12 * 3600) { const c = C.after(s, 'open:none', () => true); c.energy = s.energy; const t = tick(c, most, true); return { t, waiting: c.waiting.length, pot: c.pot, block: c.block }; }

// ---------------------------------------------------------------- choices
const byId = (list) => [...list].sort((a, b) => a.id - b.id); // so that cards stay where they are when you point at one
/** What there is to go after. do:eat:<visitor>  do:copy:<page>  do:move:<water>  do:move:push  do:store  */
export function targets(s, a) {
  const no = C.cannot(s, a), now = busy(s), T = s.body ? C.TISSUES : C.WATERS;
  const c = (x, name, more) => { const mine = now?.a === a && more.mine; return { id: `do:${a}${x === '' ? '' : ':' + x}`, action: a, name, text: no || C.ACTIONS[a].does, cost: 0, legal: !no && !mine, ok: !no && !mine, part: 'steer', kind: 'steer', ...more, mine }; };
  if (a === 'eat') return byId(here(s)).map((v) => c(v.id, v.name, { mine: v === here(s)[0], it: v, secs: (1 - v.done) * C.takes(s, a, 1 / v.w), done: v.done }));
  if (a === 'copy') return byId(s.steer.pages).map((p) => c(p.id, C.PARTS[s.parts[p.i].kind].name, { mine: p === s.steer.pages[0], it: p, secs: (1 - p.done) * C.takes(s, a), done: p.done }));
  if (a === 'store') return [c('', 'Fill the bag', { mine: true, secs: Math.max(0, C.room(s) - s.pot) / (C.filling(s, FILL) || 1e-9) * MIN, done: s.pot / C.room(s) })];
  const o = C.obstacle(s), w = C.waters(s).filter((x) => x !== s.water).map((x) => c(x, T[x].name, { mine: now?.to === x, to: x, secs: (1 - (s.steer.to === x ? s.steer.way : 0)) * C.takes(s, a), done: s.steer.to === x ? s.steer.way : 0 }));
  return o ? [...w, c('push', o.name, { mine: now?.a === 'move' && !now.to, push: true, secs: o.left / (C.wear(s) || 1e-12), done: 1 - o.left })] : w;
}
export const steering = (s) => ACTION_IDS.flatMap((a) => targets(s, a));
/** As in cell.js, but a big catch is a big meal, and like the bag it becomes energy or growth: settle:<id>:digest or settle:<id>:build. */
export function options(s, q = 0) {
  const r = s.waiting[q], out = C.options(s, q); if (r?.what !== 'catch') return out;
  const m = MIN * (r.w || 1) * (C.is(s, 'hunter') ? 1.5 : 1), x = C.rates(s), eat = out.find((o) => o.id.endsWith(':digest')), go = out.find((o) => o.id.endsWith(':drop'));
  Object.assign(eat, { name: 'Burn it', text: 'All of it becomes energy', gives: { energy: BURN * m * x.energy } }); Object.assign(go, { id: `settle:${r.id}:build`, name: 'Build with it', text: 'All of it becomes growth', gives: { growth: BUILD * m * x.growth } }); return out;
}
export const choices = (s) => [...C.partChoices(s), ...steering(s), ...s.waiting.flatMap((_, q) => options(s, q)), ...C.potChoices(s)];
export function choose(s, cid) {
  const st = s.steer;
  if (!cid.startsWith('do:')) {
    const [verb, rid, how] = cid.split(':'), q = verb === 'settle' && (how === 'digest' || how === 'build') ? s.waiting.findIndex((r) => r.id === +rid && r.what === 'catch') : -1;
    if (q >= 0) { const g = options(s, q).find((o) => o.id === cid).gives; s.energy += g.energy || 0; s.growth += g.growth || 0; s.waiting.splice(q, 1); } else if (!C.choose(s, cid)) return false;
    look(s); aim(s); if (C.nextStage(s) && s.growth >= C.nextStage(s)) tick(s, 1e-6); return true;
  }
  const [, a, x] = cid.split(':'); if (!C.ACTIONS[a] || C.cannot(s, a)) return false;
  if (a === 'eat' || a === 'copy') { const list = a === 'eat' ? here(s) : st.pages, i = x ? list.findIndex((v) => v.id === +x) : 0; if (i < 0 || !list.length) return false; list.unshift(...list.splice(i, 1)); }
  if (a === 'move') { if (x && x !== 'push') { if (x === s.water || !C.waters(s).includes(x)) return false; if (st.to !== x) st.way = 0; st.to = x; } else { if (!C.obstacle(s)) return false; st.to = null; } }
  st.order = [a, ...st.order.filter((y) => y !== a)]; st.news = null; aim(s); return true;
}
export const after = (s, cid, how = choose) => C.after(s, cid, how);

// ---------------------------------------------------------------- the simulated player
const gain = (s, c) => { const r = C.rates(s), q = C.rates(c); return (Math.log(q.energy / r.energy) + Math.log(q.growth / r.growth)) / 2; };
/** The best a visitor could do as a part: {gain, i} against the cell as it is. */
export function asPart(s, v) { const part = { kind: v.kind, size: sizeOf(s, v), ...(KINDS[v.kind].traits.includes('code') ? {} : { extra: 'code' }) }; let best = null;
  const tryAt = (i) => { const c = { ...s, parts: [...s.parts] }; c.parts[i] = part; const g = gain(s, c); if (!best || g > best.gain) best = { gain: g, i, cell: c }; };
  if (s.parts.length < C.places(s)) tryAt(s.parts.length); else s.parts.forEach((p, i) => { if (C.related(s, p, part)) tryAt(i); }); return best; }
export function asSlip(s, o) { const c = { ...s, parts: [...s.parts] }; c.parts[o.i] = { ...c.parts[o.i], extra: o.trait }; return { gain: gain(s, c), cell: c }; }
/** What a target is worth in minutes of income, per minute of work. A rule of thumb, not the truth. */
const K = [1.4, 3, 1, 3, 2]; // how much the simulated player likes eating, copying, storing, pushing and travelling
export function worth(s, c, H = 30) {
  const t = Math.max(0.5, c.secs / MIN);
  if (c.action === 'eat') return K[0] * Math.max(0.4 * BURN * c.it.w * (C.is(s, 'hunter') ? 1.5 : 1), (asPart(s, c.it)?.gain || 0) * H) / t;
  if (c.action === 'copy') return K[1] * Math.max(0.5, ...offers(s, c.it).map((o) => asSlip(s, o).gain * H)) / t;
  if (c.action === 'store') return over(s, 'store') ? 0 : K[2] * 0.82 * FILL * C.pace(s, 'store');
  const place = K[3] * 0.16 * H / (1 / (C.wear(s) || 1e-12) / MIN);
  if (c.push) return place; const there = { ...s, water: c.to };
  return K[4] * (gain(s, there) * H + (here(there).length - here(s).length) * 0.8 + (C.is(s, 'mail') ? 2.5 : 0)) / t + (C.obstacle(s) ? place : 0);
}
export function plan(s, wish) {
  const sign = [s.count, s.waiting.length >= WAITING, s.stage, s.water, here(s).map((v) => v.id).sort(), s.block <= 0, over(s, 'store') ? 1 : 0, JSON.stringify(wish), s.body?.season, Math.floor(s.t / (5 * MIN))].join(), st = s.steer; if (st.sign === sign) return; st.sign = sign;
  const list = ACTION_IDS.filter((a) => wish[a] > 0 && (a === 'move' || !over(s, a))).flatMap((a) => targets(s, a).filter((c) => c.ok || c.mine).map((c) => [c, worth(s, c) * wish[a]])).sort((x, y) => y[1] - x[1]);
  st.order = st.order.filter((a) => wish[a] > 0); const best = list[0]; if (best && !best[0].mine && best[1] > 0) choose(s, best[0].id);
}
