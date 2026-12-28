// Small things used in the frame around every screen: tab icons, currency marks, ticks.
import { sprite } from './gfx.js';
export const TAB = {
  cells: sprite(`
...fffff...
.ffbaabbff.
.fbabcvvuf.
fbabcvVVuUf
fabccVu8wUf
fbbccuu88Uf
fbccccuUUcf
fbcrrcccccf
.fcprrcchf.
.ffccccgff.
...fffff...`),
  creature: sprite(`
.......yy..
......f..o.
...ffff.oY.
..fbbbff...
ffbvv8bcf..
fdbvw8bccf.
.fdbbbccff.
fdf1w1wff..
ff.oYYof...
....ooo....`),
  science: sprite(`
.....y.....
....yYy....
....YoY....
...yYoYy...
...YooOY...
...YoOOo...
....OOO....
.6.66666.6.
.565656565.
..5555555..
..6666666..`),
  upgrades: sprite(`
...55555...
..5222225..
.522333225.
.523555325.
52353235325
52352525325
52353355325
.5233333225
.55222222.5
...55555552
.......5555`),
  goals: sprite(`
..88.......
..8rr8888..
..8rprrrr88
..8rprrrr8.
..8rrrrr8..
..8rrRRrr8.
..8RR888R88
..88.......
..88.......
..88.......
.6666......`),
};
export const BOLT = sprite(`
...yY.
..yYo.
.yYo..
yYYYYo
..YYo.
..Yo..
.Yo...
.o....`);
export const TWO = sprite(`
.888.888.
8ab888bb8
8bvU8bvU8
8bbb8bbc8
8cc888cc8
.888.888.`);
export const BOLT_INK = sprite(`
..88
.88.
8888
.88.
88..`);
export const EYE = sprite(`
..uuuuu..
.uwvVvwu.
uwvV88vwu
uwvV88Vwu
.uwvVVwu.
..uuuuu..`);
export const EYE_INK = sprite(`
..888..
.8...8.
8..8..8
.8...8.
..888..`);
export const CHECK = sprite(`
.....w
....ww
w..ww.
wwww..
.ww...`);
export const DONE = sprite(`
......H
.....Hh
H...HhH
hH.HhH.
hhHhH..
.hhH...
..H....`);
export const CROSS = sprite(`
w...w
ww.ww
.www.
ww.ww
w...w`);
