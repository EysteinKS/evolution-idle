// The parts of the cell, drawn from their real shapes. Rows of letters are palette colours, see palette.js.
import { sprite, turn, flipY, springy, rect } from './gfx.js';
import * as G from './gfx.js';
import { IDX } from './palette.js';
// Mitochondrion: two membranes, the inner one a single folded ribbon.
const ribbon = (s) => s.replace(/11/g, '12');
export const MITO = sprite([
  '......MMMMMMMMMMMMMM......',
  '...MMMpppppppppprrrrMMM...',
  '..MppppprrrrrrrrrrrrrrrM..',
  '.MpprrRRRRRRRRRRRRRRRRrrM.',
  '.MprR' + ribbon('R1111RRRR1111RRR11') + 'rM.'.slice(0, 3),
  'MpprR' + ribbon('111111RR111111RR11').slice(0, 18) + 'rRM',
  'MprR.' .replace('.', 'R') + ribbon('11RR11RR11RR11RR11') + 'rRM',
  'MprRR' + ribbon('11RR11RR11RR11RR11') + 'rRM',
  'MprRR' + ribbon('11RR11RR11RR11RR11') + 'rRM',
  'MrrRR' + ribbon('11RR111111RR111111') + 'rRM',
  '.MrrR' + ribbon('11RRR1111RRRR1111R') + 'RM.',
  '.MrrrRRRRRRRRRRRRRRRRRrRM.',
  '..MrrrrrrrrrrrrrrrrrRRRM..',
  '...MMMRRRRRRRRRRRRRRMMM...',
  '......MMMMMMMMMMMMMM......'], { cols: [12, 13], rows: [7, 6] });
// Chloroplast: a lens full of stacked discs.
export const CHLORO = sprite(`
.........HHHHHHHHH.........
.....HHHHgggggGGGGHHHH.....
...HHggggGhhhhhhhhhGGGHH...
..HgggGhhhhhhhhhhhhhhhGGH..
.HggGhhhhhhhhhhhhhhhhhhhGH.
.HgGhhhhhhhhhhhhhhhhhhhhGH.
HgGhhhhhhhhhhhhhhhhhhhhhhGH
HgGhhhhhhhhhhhhhhhhhhhhhhGH
HgGhhhhhhhhhhhhhhhhhhhhhhGH
HGhhhhhhhhhhhhhhhhhhhhhhhhH
.HGhhhhhhhhhhhhhhhhhhhhhhH.
.HGhhhhhhhhhhhhhhhhhhhhhhH.
..HGhhhhhhhhhhhhhhhhhhhhH..
...HHGhhhhhhhhhhhhhhhhHH...
.....HHHHhhhhhhhhhHHHH.....
.........HHHHHHHHH.........`, { cols: [9, 17], rows: [2, 12] });
export const STACKS = [[4, 5, 4], [11, 4, 5], [18, 5, 4]]; // x, first row, discs
function stacked(lit) { const s = { ...CHLORO, d: CHLORO.d.slice() }, put = (x, y, c) => { s.d[y * s.w + x] = IDX[c]; };
  for (let x = 4; x < 23; x++) put(x, 7, 'G');
  STACKS.forEach(([x, y, n]) => { for (let k = 0; k < n; k++) for (let i = 0; i < 5; i++) { put(x + i, y + k * 2, k < lit ? (i < 3 ? 'w' : 'y') : i < 3 ? 'g' : 'G'); if (y + k * 2 + 1 < 14) put(x + i, y + k * 2 + 1, 'H'); } });
  return s; }
export const CHLORO_F = [0, 1, 2, 3, 4, 5].map((n) => springy(stacked(n)));
const M2 = springy(MITO), M2F = springy(flipY({ ...MITO, d: MITO.d }));
// Folds flipped, shell not: chewing.
function chew() { const f = flipY(MITO), d = MITO.d.slice(); for (let y = 4; y < 11; y++) for (let x = 5; x < 23; x++) d[y * 26 + x] = f.d[y * 26 + x]; return { ...MITO, d }; }
export const MITO_F = [springy(MITO), springy(chew())];
export const MITO_T = [springy(turn(MITO)), springy(turn(chew()))];
// Ribosome: a big half sitting on a small one, with the strand running between them.
export const RIBO = [sprite(`
.UUU.
UvVVU
UVVuU
.UUU.
UVuU.
.UU..`), sprite(`
.UUU.
UvVVU
UVVuU
UUUUU
.....
UVuU.
.UU..`)];
// Lysosome: a bag of acid with crumbs in it.
export const LYSO = [sprite(`
.....MMMMM.....
...MMpppprMM...
..MppprrrrrRM..
.MpprrrrrrrrRM.
.MprryrrrOrrRM.
MpprrrrrrrrrrRM
MprrrOOrrryrrRM
MprryrrrrrrrrRM
MprrrrrrOOrrrRM
MrrrOrrrrOrrRRM
.MrrrrryrrrrRM.
.MrrrrrrrrrRRM.
..MRrrOrrrRRM..
...MMRRRRRMM...
.....MMMMM.....`, { cols: [7, 6], rows: [7, 3] }), sprite(`
.....MMMMM.....
...MMppppMMM...
..MppprrrM.....
.MpprrrrM......
.MprryrM.......
MpprrrrM.......
MprrrOM........
MprryrM........
MprrrrM........
MrrrOrrM.......
.MrrrrryM......
.MrrrrrrrM.....
..MRrrOrrRMMM..
...MMRRRRRMM...
.....MMMMM.....`, { cols: [3, 4], rows: [7, 3] })];
// Golgi body: a pile of curved sacs, budding parcels at the rim.
export const GOLGI = [sprite(`
.OOO.............
OyyYOOOOOOO...OO.
OYooYyyyyyYOOOyYO
.OOOooYYYYYyyyYYO
.OO.OOOoooooYYooO
OyYOO..OOOOOOOOO.
OYoYyyOOOO...OOO.
.OOoYYyyyyOOOyYO.
.OOOOoYYYYyyyYoO.
OyYO.OOooooooOO..
OYoYOO.OOOOOOOO..
.OooYyyOOOOOyYO..
..OOoYYyyyyyYoO..
....OOoooooooO...
......OOOOOOO....`, { cols: [8, 9], rows: [5, 9] })];
// Centriole: two barrels of nine triple tubes, one seen from the end, one from the side.
export const CENTRI = [sprite(`
....JJJJJ.......
..JJiIJiIJJ.....
.JiIJJIJJiIJ....
.JIJ.JJJ.JIJ....
JiJ.J...J.JiJ...
JIJJ.....JJIJ...
JJIJ.....JIJJ...
JiJ.J...J.JiJJJ.
.JIJ.JJJ.JIJiIiJ
.JiIJJIJJiIJjIjJ
..JJiIJiIJJJiIiJ
...JJJJJJJJiJIjJ
....JiIiIiIjJiJ.
....JIjIjIjIJjJ.
.....JJJJJJJJJ..`, { cols: [6, 7], rows: [5, 8] })];
export const SPRING = { lyso: LYSO.map(springy), golgi: GOLGI.map(springy), centri: CENTRI.map(springy) };
// Things that travel.
export const SUGAR = [sprite(`
..OO..
.OwyO.
OwyyYO
OyyYoO
.OYoO.
..OO..`), sprite(`
.OOOO.
OwyyYO
OwyyYO
OyYYoO
OYYooO
.OOOO.`)];
export const SPARK = [sprite(`
...o...
...Y...
..wyw..
oYywyYo
..wyw..
...Y...
...o...`), sprite(`
o.....o
.Y...Y.
..www..
..www..
..www..
.Y...Y.
o.....o`)];
export const NOTE = [sprite(`
.UU...U
UvvU.Uv
v..vUv.
....v..`), sprite(`
U...UU.
vU.UvvU
.vUv..v
..v....`)];
export const PROTEIN = [sprite(`
.MM..
MprMM
MrRpr
.MMrR
...MM`)];
export const CRUMB = [sprite(`
.MM.
MOoM
MOOM
.MM.`)];
