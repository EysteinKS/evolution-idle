// Answer what turns up: visitors come to the cell, and what it is made of decides the answers.
import * as C from '../cell.js';
export * from '../cell.js';
export const id = 'meet', name = 'Answer', saveVersion = 1;
export const idea = 'Your cell does not go looking for trouble. Visitors turn up, up to three wait for you, and what your cell is made of decides how you can answer: eat, store, copy or move.';
export const tryThis = 'Every trait gives another answer, and a stronger one gives more. The same visitor can be dinner, a new part, a lesson or a guide.';
export const start = (lasting, seed, pick) => { const s = C.start(lasting, seed, pick, {}); s.effort = { meet: 1.15 }; return s; };
export const steering = () => [];
export const choices = (s) => [...C.partChoices(s), ...s.waiting.flatMap((_, q) => C.options(s, q)), ...C.potChoices(s)];
export const choose = C.choose;
/** For the simulated player: there is nothing to steer, only answers to prefer. */
export function plan() {}
export const prefers = true;
