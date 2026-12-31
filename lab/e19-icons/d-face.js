// The faces. e: eyes [x, y, size, how]: how 'd' is a dot, 'o' an open eye with a pupil, 'z' a closed lid. m: mouths. b: brows. drop: the drawing's own lines give way.
import { U, V, E, stroke, path } from './pen.js?v=187c183';
export const FACE = {
  enzyme: { e: [[11, 28.500, 2.200, 'd'], [20, 31, 2.200, 'd']], m: [U('11,36 15.500,39 21,38')], drop: 1 },
  cilia: { e: [[24.500, 18.500, 2, 'd'], [31.500, 22, 2, 'd']], m: [U('23,24.500 25.500,27.500 29,28')], drop: 1 },
  gene: { e: [[20, 22.500, 3, 'o'], [28, 22.500, 3, 'o']] },
  bubble: { e: [[14, 27.500, 2.200, 'd'], [24, 27.500, 2.200, 'd']], m: [U('15,34 19.500,36.500 24,34')], drop: 0 },
  shell: { e: [[37, 38.500, 3, 'o']] },
  hungry: { e: [[8, 4, 3.200, 'o'], [29, 4, 3.200, 'o']], b: [V('4,0 11,1.500'), V('33,0 26,1.500')] },
  quick: { e: [[26, 24, 3.200, 'o', 0.35]], b: [V('22,19.500 30,21')] },
  giant: { e: [[36.500, 26, 3, 'o', -0.6]], b: [V('32,21 40,23.500')] },
  numb: { e: [[17, 18.500, 3, 'z'], [31, 18.500, 3, 'z']] },
  lodger: { e: [[19.800, 19.500, 3, 'o'], [28.200, 19.500, 3, 'o']], b: [V('15.500,15 22.500,17.500'), V('32.500,15 25.500,17.500')], bq: 1 },
  thief: { e: [[14.500, 12, 3, 'o', -0.7]], b: [V('10.500,10.500 18,7.500')], bq: 1 },
  virus: { e: [[19.300, 15.500, 2.700, 'o'], [28.700, 15.500, 2.700, 'o']], b: [V('15.500,10.500 22.500,13.500'), V('32.500,10.500 25.500,13.500')], m: [] },
};
// Pasted paper eyes, for the cut-out prints: only eyes, and in other places.
export const PASTED = { enzyme: [[18, 30, 3], [27.500, 27, 3]], cilia: [[23, 18, 2.600], [31, 20.500, 2.600]], gene: [[9, 24, 2.400], [15, 20, 2.400]], bubble: [[17, 22, 3.200], [29, 20, 3.200]], shell: [[41, 13, 3]], hungry: [[31, 17, 3.400]], quick: [[14, 29, 2.600], [20, 34, 2.600]], giant: [[21, 28, 2.400]], numb: [[18, 19, 3], [30, 19, 3]], lodger: [[20.500, 13, 2.800], [27.500, 13, 2.800]], thief: [[39, 19, 2.800]], virus: [[20.500, 24, 2.800], [28.500, 25, 2.800]] };
const open = ([x, y, r, , dx = 0]) => [['ei', path(E(x, y, r + 1))], ['ep', path(E(x, y, r))], ['ei', path(E(x + (dx || 0.4), y + 0.4, r * 0.56))]];
// set: which direction. on: what the body is there, 'light' or 'dark'. mode: all, eyes or none
export function face(k, dir, mode, w = 1) { if (!mode || mode === 'none') return [];
  if (dir === 'print') return (PASTED[k] || []).flatMap(open); const f = FACE[k]; if (!f) return []; const cut = dir === 'signs' || dir === 'inks' || dir === 'wood', dk = dir === 'signs' || dir === 'wood', out = [];
  for (const e of f.e || []) { const [x, y, r, how] = e; if (how === 'z') out.push([dk ? 'q' : 'k', stroke(U(`${x - r},${y - 0.5} ${x},${y + r * 0.75} ${x + r},${y - 0.5}`), () => 2.100 * w)]); else if (how === 'o' || cut) out.push(...open([x, y, how === 'o' ? r : r + 0.7, 'o', e[4]])); else out.push(['k', path(E(x, y, r))]); }
  if (mode === 'all') { for (const m of f.m || []) out.push([dk ? 'q' : 'k', stroke(m, () => 2.200 * w)]); for (const b of f.b || []) out.push([dk || (f.bq && dir !== 'today') ? 'q' : 'k', stroke(b, () => 2.200 * w)]); } return out; }
