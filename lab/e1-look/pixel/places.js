// The fourteen discoveries, each a place on the stacks.
import { sprite, flipX } from './gfx.js';
const flames = [`
.....y.....
....yy.....
....yYy....
...yYYy.y..
..yYooYyy..
..YooooYy..
.yYoOOooYy.
.YooORRooY.
.YoORrrRoY.
..oORrrRo..
.MMoRRRoMM.
MROMMMMMORM
.MM.....MM.`, `
...........
......y....
.y...yy....
.yy.yYY....
..yyYoYy...
..yYoooYy..
.yYooOooYy.
.YooORRooY.
.YoORrrROY.
..oORrrRo..
.MMoRRRoMM.
MROMMMMMORM
.MM.....MM.`, `
...y.......
...yy......
...yYy..y..
..yYYy.yy..
..YooYyYy..
.yYoooYoY..
.YooOOooYy.
.YoORROooY.
.YoRrrROoY.
..oRrrROo..
.MMoRRRoMM.
MROMMMMMORM
.MM.....MM.`].map((s) => sprite(s));
export const FOLK = [sprite(`
.bccc.
cv8ccd
ccccdd
yYYodd
.eeee.
.e..e.`), sprite(`
.bccc.
cv8ccd
ccccdd
yYYodd
.eeee.
..ee..`)];
export const FOLK_R = FOLK.map(flipX);
export const BUBBLE = sprite(`
.88888888.
8wwwwYwww8
8wwwYYYww8
8wwYYoYYw8
8wwYoOoYw8
8wwwoOoww8
.88wwwwww8
...8ww888.
....8w8...
.....8....`);
export const ART = {
  fire: flames,
  tools: [sprite(`
..8888.........
.8i00I8OO......
8i00IIjoO......
8iIIIj8.OO.....
.8jjj8...OO....
..888.....OO...
...........Oo..
....OOOOOOOOoO.
...OooooooooOO.
..OoyyoooyyooO.
..OoyoOOOoyooO.
..OOooyyyooOOO.
..ORRRRRRRRRRO.
..ORORRORRORRO.
.OORORRORRORROO`)],
  herbs: [sprite(`
...h......vv....
..hGh..h.vwwv...
.hGgGhhGh.vv.r..
..hGhGgGh.h.rpr.
...h..hGhhG..r..
.h.G...h..Gh.h.h
hGhG.h.G.hG..GhG
.hGGhGhGhGGhhGh.
..hGGhGGGhGGGh..
.OOOOOOOOOOOOOO.
.OooooooooooooO.
.OoOOoooOOoooOO.
..ORRRRRRRRRRO..
..OOOOOOOOOOOO..`)],
  farming: [sprite(`
..y...y...y...y..
.yYy.yYy.yYy.yYy.
.YoY.YoY.YoY.YoY.
.yYy.yYy.yYy.yYy.
.YoY.YoY.YoY.YoY.
..G...G...G...G..
.hG..hG..hG..hG..
..Gh..Gh..Gh..Gh.
..G...G...G...G..
..G...G...G...G..
OOhOOOhOOOhOOOhOO
OoOOoOoOOoOoOOoOO
MOMOMMOMOMMOMOMMO`)],
  word: [sprite(`.`)],
  medicine: [sprite(`
.....8888.......
.....8oo8.......
....888888......
.....8iI8.......
....8iwII8......
...8iwIIII8.....
..8iIIIIIIj8....
..8ggGGGGGG8....
.8gGGrrGGGrG8...
.8gGrprrrrrh8...
.8GrM8rrrrGh8...
.8GGrrrrGGrh8...
..8GGGGGGhh8....
..88hhhhHH8.....
....888888......`)],
  maps: [sprite(`
.88..........88.
811888888888O118
8121000000001218
.81000bb00r0r18.
.8100bccb00r018.
.81000bb00r0r18.
.810000000O0018.
.810OO0OO000018.
.81O00O0000bb18.
.810000000bcb18.
8121111111111218
8228888888888228
.88....OO....88.
.......OO.......
......8OO8......`)],
  stories: [sprite(`
....8888888.....
..884444444488..
.84433333333448.
.8433333r3333348
8433r3rrrrr33348
843rrrrr8rrr3348
8433r3rrrr3rr348
843r333333333348
8433333Y33333348
84333YYyYY333348
8443333Y33333448
.844333333334448
.88444444444488.
..888888888888..`)],
  counting: [sprite(`
.88888888888888.
8oOoOoOoOoOoOoO8
8O1rr1rr1111rrO8
8oOrrOrrOOOOrro8
8O1RR1RR1111RRO8
8o111111111111o8
8O1cc1111cc1ccO8
8oOccOOOOccOcco8
8O1ee1111ee1eeO8
8o111111111111o8
8O1jj1jj1jj1jjO8
8oOjjOjjOjjOjjo8
8O1JJ1JJ1JJ1JJO8
8oOoOoOoOoOoOoO8
.88888888888888.`)],
  glass: [sprite(`
...8888.........
..855558........
.85444558...88..
.844444458.8oo8.
8545885458.8iI8.
8488oo8848.8iI8.
848oyyo8488iwII8
848yyyy8488wIIj8
848YyyY848iwIIj8
8488YY88488IIjJ8
85455554588IjJJ8
.8555555588iIj8.
.88888888.8888..`), sprite(`
...8888.........
..855558........
.85444558...88..
.844444458.8oo8.
8545885458.8iI8.
8488YY8848.8iI8.
848oyyo8488iwII8
848yywy8488wIIj8
848oyyy848iwIIj8
8488oY88488IIjJ8
85455554588IjJJ8
.8555555588iIj8.
.88888888.8888..`)],
  breeding: [sprite(`
.....8888.......
....8ccrr8......
...8bccprr8.....
..8bacccprr8....
..8baccccrrr8...
.8bbccccprrrr8..
.8bcceccrrRrr8..
.8cccccprrrrr8..
.8ccccccrrrRr8..
..8cceccprrr8...
.OO8dccrrrR8OO..
OoYo8dddRR8oYoO.
OYoYoY8888YoYoYO
.OOoYoYoYoYoYOO.
...OOOOOOOOOO...`)],
  writing: [sprite(`
............ww..
...........wIw..
.888888...wIw...
8000000888Iw888.
80666066080I0018
8000000180000018
8066066180666018
8000000180000018
8066606180660618
8000000180000018
8111111281111128
.88888888888888.`)],
  lenses: [sprite(`
.............88.
...........88Yo8
.........88YoII8
.......88yYo8iwI
.....88yYoo88iI8
...88yYooo8..88.
..8yYYoo88......
..8Yoo88........
...888O8O.......
.....8O8O8......
....8O.8O.8.....
....8O.8O.O8....
...8O..8O..O8...
...88..88..88...`)],
};
export const LOCK = sprite(`
.888.
8...8
88888
83338
83838
88888`);
export const LAMP = sprite(`
.8.
8y8
8Y8
.8.
.7.
.7.
.7.`);
export const BOARDS = sprite(`
OO..........OO
oOO........OOo
.8oOO....OOo8.
...8oOOOOo8...
....OOooOO....
..OOo8..8oOO..
OOo8......8oOO
o8..........8o`);
