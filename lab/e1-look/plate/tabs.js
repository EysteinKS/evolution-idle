// The tab bar is part of the plate: five small engravings.
import { TAU, rot, spline, ellipse, clamp } from './ink.js';
import { INK, WHITE, PAPER } from './gl.js';
import { C } from './organs.js';

export const TABS = [['cell', 'Cells'], ['creature', 'Creature'], ['tree', 'Science'], ['up', 'Upgrades'], ['goals', 'Goals']];
const ART = {
  cell(k, on) { k.solid(ellipse(13, 12, { n: 40 }), { tint: on ? C.rose : INK, a: 1, tone: on ? .5 : .6, line: 1.4, hatch: 'ray', rays: 40, flat: 3, col: on ? WHITE : INK });
    k.dot(0, 0, 10, INK); k.solid(ellipse(5, 5, { x: -2.5, y: -2 }), { tint: C.violet, a: 1, line: 1, gap: 2.5 }); k.dot(-2.5, -2, 1.9, WHITE); k.solid(rot(ellipse(4, 2.2), .5, 5, 4.5), { tint: C.vermilion, a: 1, line: .8, gap: 2 }); k.solid(rot(ellipse(3.6, 1.9), -.3, -3, 6.4), { tint: C.viridian, a: 1, line: .8, gap: 2 }); },
  creature(k) { k.flat([[9, 0], [18, -8], [15.5, 0], [18, 8]], { col: C.vermilion }); k.stroke([[9, 0], [18, -8], [15.5, 0], [18, 8]], { w: 1, closed: true });
    const p = spline([[-15, 3], [-8, -7], [2, -8], [12, -1.5], [12, 1.5], [3, 7], [-6, 8.5], [-15.5, 7], [-9, 3.5]], { closed: true, step: 1.5 }); k.solid(p, { tint: C.viridian, a: 1, gap: 2.6, line: 1.3, flat: 1 });
    k.dot(-5, -2, 4, WHITE); k.stroke(ellipse(4, 4, { x: -5, y: -2 }), { closed: true, w: 1 }); k.dot(-6, -1.6, 1.8); },
  tree(k) { k.stroke(spline([[0, 13], [1, 6], [0, 0]]), { w: 1.8 }); for (const s of [-1, 1]) k.solid(rot(ellipse(5.5, 2.4), s * .7 + (s < 0 ? Math.PI : 0), s * 6, 8), { tint: C.viridian, a: 1, gap: 2, line: 1 });
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU - Math.PI / 2; k.solid(rot(ellipse(5, 3.1), a, Math.cos(a) * 6.4, -3 + Math.sin(a) * 6.4), { tint: C.vermilion, a: 1, gap: 2.2, line: 1 }); } k.dot(0, -3, 3.6); k.dot(0, -3, 2.4, C.live); },
  up(k) { // an ammonite: what earlier runs left behind
    const p = Array.from({ length: 110 }, (_, i) => { const a = i / 109 * TAU * 2.6, r = 1.2 * Math.exp(a * .125); return [Math.cos(a + 1.1) * r, Math.sin(a + 1.1) * r]; });
    k.tube(p, { l: (u) => .5 + 3.9 * u ** 2.2, tint: C.ice, a: 1, gap: 2.6, tone: .56, line: 1.1 }); },
  goals(k) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; k.tube(rot(spline([[1, 0], [7, .6], [14, 0]], { step: 1.5 }), a), { l: (u) => 4.6 * (1 - u * .86), tint: C.coral, a: 1, gap: 2.4, line: 1.2 }); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; for (const r of [3, 6, 9]) k.dot(Math.cos(a) * r, Math.sin(a) * r, .8); } k.dot(0, 0, 1.3); },
};
export function tabIcons(k, B, rects, now) {
  const id = TABS.map(([t], i) => { const r = rects[i]; k.scale = 1; k.bone = 0; if (t === now) k.flat([[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h + 40], [r.x, r.y + r.h + 40]], { col: INK });
    const b = k.bone = B.add(); if (t === now) { k.dot(0, 0, 0); }
    ART[t](k, t === now); if (t === now && t !== 'cell') { /* the outlines carry on black because the tints are opaque */ } B.put(b, r.cx, r.y + 20); return [b, r.cx, r.y + 20, t === now]; });
  return (t, B) => { for (const [b, x, y, on] of id) B.put(b, x, y, on ? Math.sin(t * 1.7) * .1 : 0, on ? 1.08 : 1); };
}
