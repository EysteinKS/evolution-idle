// What all three plates share: labels with leader lines, the swinging needle, and the little windows on the cards.
import { TAU, rnd, clamp, ellipse } from './ink.js';
import { INK, WHITE, PAPER } from './gl.js';
import { C } from './organs.js';

export const SUN = `<svg viewBox="-8 -8 16 16" aria-hidden="true"><path fill="currentColor" d="${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU, r = i % 2 ? 4.7 : i % 4 ? 6.4 : 7.8; return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`; }).join('')}Z"/><circle r="2.6" fill="var(--live)"/></svg>`;

export class Notes {
  lead = null; v = [0, 0, 0, 0]; ends = {};
  /** items: id, name, x (0..1 across), y (px from the top, negative from the bottom), al(ign), to (where the line ends), hit, r */
  build(k, B, ui, pic, items, chosen, onTap) {
    const box = ui.$('.pic'); for (const e of box.querySelectorAll('.tag,.hit')) e.remove();
    k.scale = 1; k.bone = B.add('leaders'); this.ends = {};
    for (const it of items) { const t = document.createElement('span'); t.className = 'tag'; t.dataset.p = it.id; t.textContent = it.name; box.append(t);
      const x = it.x * pic.w, y = it.y < 0 ? pic.h + it.y : it.y, w = t.offsetWidth, l = it.al === 'l' ? x : it.al === 'r' ? x - w : x - w / 2, E = it.to; t.style.left = `${l}px`; t.style.top = `${y - 7}px`;
      const A = [clamp(E[0], pic.x + l + 5, pic.x + l + w - 5), pic.y + y + (E[1] > pic.y + y ? 9 : -9)];
      if (Math.abs(E[1] - A[1]) < 9) { A[0] = pic.x + (E[0] > pic.x + l + w / 2 ? l + w + 4 : l - 4); A[1] = pic.y + y; }
      this.ends[it.id] = [...E, ...A]; k.stroke([A, E], { w: 3, mode: 5 }); if (it.dot !== false) { k.dot(E[0], E[1], 2.6, INK); k.dot(E[0], E[1], 1.7, WHITE); }
      const h = Math.max(46, it.r * 2), b = document.createElement('button'); b.className = 'hit'; b.setAttribute('aria-label', it.name); b.style.cssText = `left:${it.hit[0] - pic.x - h / 2}px;top:${it.hit[1] - pic.y - h / 2}px;width:${h}px;height:${h}px`; b.onclick = () => onTap(it.id); box.append(b); }
    k.bone = B.add('needle'); k.stroke([[0, 0], [1, 0]], { w: 4.6 }); k.stroke([[0, 0], [1, 0]], { w: 2.4, col: C.live }); k.bone = B.add('knob'); k.stroke(ellipse(8, 8), { w: 3.6, closed: true }); k.stroke(ellipse(8, 8), { w: 1.6, closed: true, col: C.live });
    this.lead = this.ends[chosen]?.slice() || null; this.v = [0, 0, 0, 0]; }
  /** Two springs, one at each end, so it swings and overshoots. */
  frame(B, chosen, t, dt, calm) {
    const N = B.names, q = this.ends[chosen]; if (!q) { B.put(N.needle, 0, 0, 0, 0); B.put(N.knob, 0, 0, 0, 0); return; }
    const l = this.lead ||= q.slice(); for (let i = 0; i < 4; i++) { this.v[i] += ((q[i] - l[i]) * (i < 2 ? 130 : 70) - this.v[i] * (i < 2 ? 12 : 11)) * dt; l[i] += this.v[i] * dt; if (calm) l[i] = q[i]; }
    B.put(N.needle, l[2], l[3], Math.atan2(l[1] - l[3], l[0] - l[2]), Math.max(1, Math.hypot(l[0] - l[2], l[1] - l[3]) - 8), 1); B.put(N.knob, l[0], l[1], 0, 1 + .08 * Math.sin(t * 4)); }
}

export function cardWindow(k, r) {
  k.scale = 1; k.bone = 0; k.flat([[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]], { col: INK });
  const q = rnd(r.x | 0), m = Math.min(r.w, r.h) * .43; for (let i = 0; i < 26; i++) k.dot(r.x + 5 + q() * (r.w - 10), r.y + 5 + q() * (r.h - 10), .5 + q() * .5, PAPER, .75);
  for (let j = 1; j < 4; j++) { const e = ellipse(m + j * 4, m + j * 4, { x: r.cx, y: r.cy, a0: 2.4 + j * .1, a1: 4.6 - j * .1 }), s = { w: 1.2 - j * .25, col: PAPER, taper: .3 }; k.stroke(e, s); k.stroke(e.map(([x, y]) => [2 * r.cx - x, 2 * r.cy - y]), s); }
  return r; }
