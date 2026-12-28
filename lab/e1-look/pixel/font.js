// Three typefaces drawn for this grid. TEXT is for reading, TINY for labels, BIG for the numbers that matter.
import { dot } from './gfx.js';
import { IDX } from './palette.js';
const parse = (src, base) => { const f = {}; for (const row of src.trim().split('\n')) { const [ch, top, bits] = row.trim().split(' '); const rows = bits.split('/'); f[ch === '_' ? ' ' : ch] = { w: rows[0].length, top: +top, rows }; } f.base = base; return f; };
export const TEXT = parse(`
_ 0 ..
a 2 XX./..X/.XX/X.X/.XX
b 0 X../X../XX./X.X/X.X/X.X/XX.
c 2 .XX/X../X../X../.XX
d 0 ..X/..X/.XX/X.X/X.X/X.X/.XX
e 2 .X./X.X/XXX/X../.XX
f 0 .X/X./XX/X./X./X./X.
g 2 .XX/X.X/X.X/X.X/.XX/..X/XX.
h 0 X../X../XX./X.X/X.X/X.X/X.X
i 0 X/./X/X/X/X/X
j 0 .X/../.X/.X/.X/.X/.X/.X/X.
k 0 X../X../X.X/X.X/XX./X.X/X.X
l 0 X./X./X./X./X./X./.X
m 2 XXXX./X.X.X/X.X.X/X.X.X/X.X.X
n 2 XX./X.X/X.X/X.X/X.X
o 2 .X./X.X/X.X/X.X/.X.
p 2 XX./X.X/X.X/X.X/XX./X../X..
q 2 .XX/X.X/X.X/X.X/.XX/..X/..X
r 2 X.X/XX./X../X../X..
s 2 .XX/X../.X./..X/XX.
t 1 X./XX/X./X./X./.X
u 2 X.X/X.X/X.X/X.X/.XX
v 2 X.X/X.X/X.X/X.X/.X.
w 2 X.X.X/X.X.X/X.X.X/X.X.X/.X.X.
x 2 X.X/X.X/.X./X.X/X.X
y 2 X.X/X.X/X.X/X.X/.XX/..X/XX.
z 2 XXX/..X/.X./X../XXX
A 0 .XX./X..X/X..X/XXXX/X..X/X..X/X..X
B 0 XXX./X..X/X..X/XXX./X..X/X..X/XXX.
C 0 .XXX/X.../X.../X.../X.../X.../.XXX
D 0 XXX./X..X/X..X/X..X/X..X/X..X/XXX.
E 0 XXX/X../X../XX./X../X../XXX
F 0 XXX/X../X../XX./X../X../X..
G 0 .XXX/X.../X.../X.XX/X..X/X..X/.XXX
H 0 X..X/X..X/X..X/XXXX/X..X/X..X/X..X
I 0 XXX/.X./.X./.X./.X./.X./XXX
J 0 ..X/..X/..X/..X/..X/X.X/.X.
K 0 X..X/X..X/X.X./XX../X.X./X..X/X..X
L 0 X../X../X../X../X../X../XXX
M 0 X...X/XX.XX/X.X.X/X.X.X/X...X/X...X/X...X
N 0 X..X/XX.X/XX.X/X.XX/X.XX/X..X/X..X
O 0 .XX./X..X/X..X/X..X/X..X/X..X/.XX.
P 0 XXX./X..X/X..X/XXX./X.../X.../X...
Q 0 .XX./X..X/X..X/X..X/X..X/X.X./.X.X
R 0 XXX./X..X/X..X/XXX./X.X./X..X/X..X
S 0 .XXX/X.../X.../.XX./...X/...X/XXX.
T 0 XXX/.X./.X./.X./.X./.X./.X.
U 0 X..X/X..X/X..X/X..X/X..X/X..X/.XX.
V 0 X.X/X.X/X.X/X.X/X.X/X.X/.X.
W 0 X...X/X...X/X...X/X.X.X/X.X.X/X.X.X/.X.X.
X 0 X.X/X.X/X.X/.X./X.X/X.X/X.X
Y 0 X.X/X.X/X.X/.X./.X./.X./.X.
Z 0 XXX/..X/..X/.X./X../X../XXX
0 0 .XX./X..X/X..X/X..X/X..X/X..X/.XX.
1 0 ..X./.XX./..X./..X./..X./..X./.XXX
2 0 .XX./X..X/...X/..X./.X../X.../XXXX
3 0 XXX./...X/...X/.XX./...X/...X/XXX.
4 0 ..X./.XX./X.X./X.X./XXXX/..X./..X.
5 0 XXXX/X.../XXX./...X/...X/X..X/.XX.
6 0 .XX./X.../X.../XXX./X..X/X..X/.XX.
7 0 XXXX/...X/..X./..X./.X../.X../.X..
8 0 .XX./X..X/X..X/.XX./X..X/X..X/.XX.
9 0 .XX./X..X/X..X/.XXX/...X/...X/.XX.
. 6 X
, 6 .X/.X/X.
: 3 X/./.
! 0 X/X/X/X/X/./X
? 0 XX./..X/..X/.X./.X./.../.X.
- 4 XXX
' 0 X/X
/ 0 ..X/..X/.X./.X./.X./X../X..
+ 2 .X./.X./XXX/.X./.X.
% 0 X..X/X..X/..X./..X./.X../X..X/X..X
( 0 .X/X./X./X./X./X./.X
) 0 X./.X/.X/.X/.X/.X/X.
· 3 X
`, 7);
TEXT[':'] = { w: 1, top: 2, rows: ['X', '.', '.', '.', 'X'] };
export const TINY = parse(`
_ 0 .
A 0 .X./X.X/XXX/X.X/X.X
B 0 XX./X.X/XX./X.X/XX.
C 0 .XX/X../X../X../.XX
D 0 XX./X.X/X.X/X.X/XX.
E 0 XXX/X../XX./X../XXX
F 0 XXX/X../XX./X../X..
G 0 .XX/X../X.X/X.X/.XX
H 0 X.X/X.X/XXX/X.X/X.X
I 0 X/X/X/X/X
J 0 ..X/..X/..X/X.X/.X.
K 0 X.X/X.X/XX./X.X/X.X
L 0 X../X../X../X../XXX
M 0 X...X/XX.XX/X.X.X/X...X/X...X
N 0 X..X/XX.X/X.XX/X..X/X..X
O 0 .X./X.X/X.X/X.X/.X.
P 0 XX./X.X/XX./X../X..
Q 0 .X./X.X/X.X/XX./.XX
R 0 XX./X.X/XX./X.X/X.X
S 0 .XX/X../.X./..X/XX.
T 0 XXX/.X./.X./.X./.X.
U 0 X.X/X.X/X.X/X.X/XXX
V 0 X.X/X.X/X.X/X.X/.X.
W 0 X...X/X...X/X.X.X/X.X.X/.X.X.
X 0 X.X/X.X/.X./X.X/X.X
Y 0 X.X/X.X/.X./.X./.X.
Z 0 XXX/..X/.X./X../XXX
0 0 XXX/X.X/X.X/X.X/XXX
1 0 .X./XX./.X./.X./XXX
2 0 XX./..X/.X./X../XXX
3 0 XX./..X/.X./..X/XX.
4 0 X.X/X.X/XXX/..X/..X
5 0 XXX/X../XX./..X/XX.
6 0 .XX/X../XXX/X.X/XXX
7 0 XXX/..X/.X./.X./.X.
8 0 XXX/X.X/XXX/X.X/XXX
9 0 XXX/X.X/XXX/..X/XX.
k 0 X../X.X/XX./XX./X.X
. 4 X
- 2 XX
+ 1 .X./XXX/.X.
/ 0 ..X/..X/.X./X../X..
% 0 X.X/..X/.X./X../X.X
: 1 X/./X
! 0 X/X/X/./X
' 0 X/X
`, 5);
export const BIG = parse(`
_ 0 ...
0 0 .XXX./XX.XX/XX.XX/XX.XX/XX.XX/XX.XX/XX.XX/.XXX.
1 0 ..XX./.XXX./..XX./..XX./..XX./..XX./..XX./.XXXX
2 0 .XXX./XX.XX/...XX/..XX./.XX../XX.../XX.../XXXXX
3 0 XXXX./...XX/...XX/.XXX./...XX/...XX/...XX/XXXX.
4 0 ...XX/..XXX/.X.XX/X..XX/XXXXX/...XX/...XX/...XX
5 0 XXXXX/XX.../XX.../XXXX./...XX/...XX/XX.XX/.XXX.
6 0 .XXX./XX.../XX.../XXXX./XX.XX/XX.XX/XX.XX/.XXX.
7 0 XXXXX/...XX/...XX/..XX./..XX./.XX../.XX../.XX..
8 0 .XXX./XX.XX/XX.XX/.XXX./XX.XX/XX.XX/XX.XX/.XXX.
9 0 .XXX./XX.XX/XX.XX/XX.XX/.XXXX/...XX/...XX/.XXX.
. 6 XX/XX
k 0 XX.../XX.../XX.XX/XXXX./XXX../XXXX./XX.XX/XX.XX
`, 8);
const gap = (f) => 1;
export function width(f, s) { let w = 0; if (f === TINY) s = s.replace(/[a-jl-z]/g, (c) => c.toUpperCase()); for (const ch of s) w += (f[ch] || f['?'] || f[' ']).w + gap(f); return w - 1; }
export function text(f, s, x, y, c, shadow) {
  if (f === TINY) s = s.replace(/[a-jl-z]/g, (ch) => ch.toUpperCase());
  if (shadow) text(f, s, x, y + 1, shadow);
  c = typeof c === 'string' ? IDX[c] : c; x = Math.round(x); y = Math.round(y);
  for (const ch of s) { const g = f[ch] || f['?'] || f[' ']; for (let j = 0; j < g.rows.length; j++) for (let k = 0; k < g.w; k++) if (g.rows[j][k] === 'X') dot(x + k, y + g.top + j, c); x += g.w + 1; }
  return x;
}
export const textC = (f, s, x, y, c, sh) => text(f, s, Math.round(x - width(f, s) / 2), y, c, sh);
export const textR = (f, s, x, y, c, sh) => text(f, s, x - width(f, s), y, c, sh);
// Breaks at a sentence if both halves fit, otherwise as evenly as it can: no single word left alone on a line.
export function wrap(f, s, max) {
  if (width(f, s) <= max) return [s];
  const cuts = [...s.matchAll(/ /g)].map((m) => [s.slice(0, m.index), s.slice(m.index + 1)]).filter((p) => p.every((q) => width(f, q) <= max));
  const cost = (p) => Math.max(...p.map((q) => width(f, q))) - (/[.]$/.test(p[0]) ? 200 : /,$/.test(p[0]) ? 14 : 0);
  if (cuts.length) return cuts.reduce((a, b) => (cost(b) < cost(a) ? b : a));
  const out = []; let cur = ''; for (const word of s.split(' ')) { const next = cur ? `${cur} ${word}` : word; if (cur && width(f, next) > max) { out.push(cur); cur = word; } else cur = next; } out.push(cur); return out;
}
