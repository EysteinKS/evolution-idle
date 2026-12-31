// What the three rounds share: the life in front of you, and small helpers.
import * as P from './paper.js?v=9d5148a'; import { PLACES, CARDS } from './creature.js?v=9d5148a'; import { KINDS } from '../e13-guide/rules/cards.js?v=9d5148a';
const Q = new URLSearchParams(location.search);
const list = (k, d) => (Q.get(k) ? Q.get(k).split(',').map((x) => { const [n, v, u] = x.split('.'); return KINDS[n] ? { k: n, v: +v || KINDS[n].v || 9, hurt: +u || 0 } : null; }) : d);
const body = list('body', [['jaws', 14], ['shell', 17], ['gut', 9], ['longlegs', 8], ['fins', 6]].map(([k, v]) => ({ k, v })));
export const T = { r: +(Q.get('r') || 1), m: Q.get('m') || 'creature', a: +(Q.get('a') || 0), place: Q.get('place') || 'head', way: Q.get('way') || 'hunter', paper: +(Q.get('paper') ?? 1), t: Q.get('t'), icons: Q.get('icons') === '1',
  body: Object.fromEntries(PLACES.map((p, i) => [p, body[i]])), cell: list('cell', [['enzyme', 6], ['mito', 13], ['starch', 9], ['chloroplast', 20], ['gene', 12], ['cilia', 7]].map(([k, v]) => ({ k, v }))),
  soc: { age: +(Q.get('age') || 2), smoke: +(Q.get('smoke') ?? 0.35), folk: 3, left: +(Q.get('left') || 5), ideas: list('ideas', [['houses', 14], ['farming', 9], ['post', 12], ['mine', 17]].map(([k, v]) => ({ k, v }))) } };
while (T.soc.ideas.length < 4) T.soc.ideas.push(null);
// Bigger numbers for cards that are put in by hand, so every build shows a spread. The same card always gets the same.
export const value = (k) => 5 + (P.hash(k) % 23); export const cellSuits = () => T.cell.filter(Boolean).map((x) => KINDS[x.k].s[0]); export const societyState = () => ({ ...T.soc, body: T.body, head: T.body.head, cell: cellSuits() });
export const chip = (k, v, on, t) => `<button data-${k}="${v}" aria-pressed="${on}">${t}</button>`; export const TABS = [['cell', 'Cell'], ['creature', 'Creature'], ['society', 'Society']];
