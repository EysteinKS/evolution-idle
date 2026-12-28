// Split the effort: all four run at once, and you divide six drops of effort between them.
import * as C from '../cell.js';
export * from '../cell.js';
export const id = 'split', name = 'Split', saveVersion = 1;
export const idea = 'Your cell has six drops of effort. You divide them between eating, storing, copying and moving, and all four go on at once, also while you are away.';
export const tryThis = 'Parts with the right trait make an action faster, so put effort where your cell is strong, or where you need something.';
export const DROPS = 6;
export const start = (lasting, seed, pick) => C.start(lasting, seed, pick, { drops: { eat: 0, store: 0, copy: 0, move: 0 } });
export const free = (s) => DROPS - Object.values(s.steer.drops).reduce((n, x) => n + x, 0);
const apply = (s) => { s.effort = {}; for (const a of C.ACTION_IDS) if (s.steer.drops[a]) s.effort[a] = s.steer.drops[a] / DROPS; };
/** put:<action> takes a free drop, or one from the action with the most. take:<action> gives one back. */
export const steering = (s) => C.ACTION_IDS.flatMap((a) => { const no = C.cannot(s, a), n = s.steer.drops[a]; return [
  { id: `put:${a}`, action: a, name: `More ${C.ACTIONS[a].name.toLowerCase()}`, text: no || C.ACTIONS[a].does, cost: 0, legal: !no && n < DROPS, ok: !no && n < DROPS, part: 'steer', kind: 'steer' },
  { id: `take:${a}`, action: a, name: `Less ${C.ACTIONS[a].name.toLowerCase()}`, text: '', cost: 0, legal: n > 0, ok: n > 0, part: 'steer', kind: 'steer' }]; });
export const choices = (s) => [...C.partChoices(s), ...steering(s), ...s.waiting.flatMap((_, q) => C.options(s, q)), ...C.potChoices(s)];
export function choose(s, cid) {
  const [verb, a] = cid.split(':'), d = s.steer.drops; if (verb !== 'put' && verb !== 'take') return C.choose(s, cid);
  if (!C.ACTIONS[a]) return false; if (verb === 'take') { if (!d[a]) return false; d[a]--; apply(s); return true; }
  if (C.cannot(s, a) || d[a] >= DROPS) return false; if (!free(s)) { const from = C.ACTION_IDS.filter((x) => x !== a && d[x]).sort((x, y) => d[y] - d[x])[0]; d[from]--; } d[a]++; apply(s); return true;
}
/** For the simulated player: follow a wish such as {eat: 2, move: 1} as well as this version allows. */
export function plan(s, wish) {
  const may = C.ACTION_IDS.filter((a) => wish[a] > 0 && !C.cannot(s, a)), sum = may.reduce((n, a) => n + wish[a], 0), d = { eat: 0, store: 0, copy: 0, move: 0 }; if (!may.length) return;
  for (let i = 0; i < DROPS; i++) { const a = may.sort((x, y) => d[x] / wish[x] - d[y] / wish[y])[0]; d[a]++; } void sum; s.steer.drops = d; apply(s);
}
