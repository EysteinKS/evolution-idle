// One thing at a time: the cell does what you chose until you choose something else.
import * as C from '../cell.js';
export * from '../cell.js';
export const id = 'one', name = 'One thing', saveVersion = 1;
export const idea = 'Your cell always does one thing: eat, store, copy or move. It keeps at it until you choose something else, also while you are away.';
export const tryThis = 'Parts with the right trait make an action faster. A cell that earns well is not always a cell that does things well.';
export const start = (lasting, seed, pick) => C.start(lasting, seed, pick, { doing: null });
/** do:<action> */
export const steering = (s) => C.ACTION_IDS.map((a) => { const no = C.cannot(s, a); return { id: `do:${a}`, action: a, name: C.ACTIONS[a].name, text: no || C.ACTIONS[a].does, cost: 0, legal: !no && s.steer.doing !== a, ok: !no && s.steer.doing !== a, part: 'steer', kind: 'steer' }; });
export const choices = (s) => [...C.partChoices(s), ...steering(s), ...s.waiting.flatMap((_, q) => C.options(s, q)), ...C.potChoices(s)];
export function choose(s, cid) {
  if (!cid.startsWith('do:')) return C.choose(s, cid);
  const a = cid.slice(3); if (!C.ACTIONS[a] || C.cannot(s, a)) return false; s.steer.doing = a; s.effort = { [a]: 1 }; return true;
}
/** For the simulated player: follow a wish such as {eat: 2, move: 1} as well as this version allows. */
export function plan(s, wish) {
  const may = C.ACTION_IDS.filter((a) => wish[a] > 0 && !C.cannot(s, a)), done = (s.steer.done ||= {}); if (!may.length) return;
  if (s.steer.doing) done[s.steer.doing] = (done[s.steer.doing] || 0) + 1;
  const a = may.sort((x, y) => (done[x] || 0) / wish[x] - (done[y] || 0) / wish[y])[0]; if (a !== s.steer.doing && !(Object.values(done).reduce((n, x) => n + x, 0) % 12 && !C.cannot(s, s.steer.doing || 'eat'))) choose(s, `do:${a}`);
}
