// One fixed palette for all three screens. Every colour has a one-letter name, used in the sprite grids.
// Ramps run light to dark and shift in hue: light leans to yellow, shadow leans to violet.
const RAMPS = [
  ['0', '#fff3cf', '1', '#ffd9a0', '2', '#ffb285', '3', '#f3877f', '4', '#cf6284', '5', '#9a4b84', '6', '#683b78', '7', '#432d62', '8', '#271f47'], // sea, sky, rock
  ['a', '#f0fdd2', 'b', '#baf2be', 'c', '#77dbae', 'd', '#3fb6a4', 'e', '#268190', 'f', '#245577'], // living skin
  ['y', '#fff69c', 'Y', '#ffd440', 'o', '#f8992f', 'O', '#c8592f'], // energy, flame
  ['p', '#ffa673', 'r', '#ee5f4e', 'R', '#b23552', 'M', '#702650'], // muscle, mitochondria
  ['g', '#dff06c', 'G', '#96d140', 'h', '#4b9c47', 'H', '#246a55'], // leaves
  ['v', '#dcc6ff', 'V', '#a789f0', 'u', '#725ac7', 'U', '#493b90'], // nucleus, eyes, insight
  ['i', '#d8f8f5', 'I', '#91d8ec', 'j', '#51a1d8', 'J', '#396aaf'], // clear water, glass
  ['w', '#fffef2'],
];
export const HEX = ['#000000'];           // index 0 is "nothing"
export const IDX = { '.': 0, ' ': 0 };
const up = [0], down = [0], ramp = [0];
for (const [r, list] of RAMPS.entries()) {
  const n = list.length / 2, first = HEX.length;
  for (let k = 0; k < n; k++) {
    IDX[list[k * 2]] = first + k; HEX.push(list[k * 2 + 1]);
    up.push(k ? first + k - 1 : -1); down.push(k < n - 1 ? first + k + 1 : -2); ramp.push(r);
  }
}
const W = IDX.w, INK = IDX['8'];
const rgb = HEX.map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)));
const lum = rgb.map(([r, g, b]) => (r * 0.3 + g * 0.59 + b * 0.11) / 255);
// Light and shadow are steps along a ramp, never a blend, so nothing on screen leaves the palette.
export const UP = Uint8Array.from(up, (v, k) => (v === -1 ? (k === W ? W : IDX['0']) : v)); UP[IDX['0']] = W;
export const DOWN = Uint8Array.from(down, (v) => (v === -2 ? INK : v)); DOWN[W] = IDX['0']; DOWN[IDX.f] = IDX['7']; DOWN[IDX.U] = IDX['7']; DOWN[IDX.M] = IDX['7']; DOWN[IDX.H] = IDX.f;
// Dusk: the same picture with the lamps out. Used for everything the science tree has not reached.
export const DUSK = Uint8Array.from(lum, (l, k) => (k ? IDX[l > 0.86 ? '4' : l > 0.68 ? '5' : l > 0.42 ? '6' : l > 0.24 ? '7' : '8'] : 0));
export const RGBA = Uint32Array.from(rgb, ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0);
