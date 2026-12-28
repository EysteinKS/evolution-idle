// Buttons, bars and tabs, grown from the same matter as the animals.
import { BONE, EMBER, RED, LAMP, MAT, TAU, ellipse, curve } from './gl.js';

export const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const fmt = (n, steady) => { const a = Math.abs(n); if (a < 1000) return String(Math.floor(n + 1e-9)); const u = a < 1e6 ? [1e3, 'k'] : [1e6, 'M'], v = Math.floor(n / u[0] * 10 + 1e-6) / 10; return (v >= 10 && v % 1 === 0 && !steady ? v.toFixed(0) : v.toFixed(1)) + u[1]; };

/** An egg case: a soft rectangle with a curling horn at each upper corner. */
export function pod(s, r, { base = .3 } = {}) {
  const p = s.part({ x: r.x + r.w / 2, y: r.y + r.h / 2, base, dur: .7 }), w = r.w / 2, H = r.h / 2, n = 72;
  const out = ellipse(1, 1, n).map(([x, y]) => { const e = .30, X = Math.sign(x) * Math.abs(x) ** e, Y = Math.sign(y) * Math.abs(y) ** e; return [X * w * (1 - .012 * Y), Y * H - (Y < 0 ? 2.5 * Math.cos(X * 1.5) - 2.5 : 0)]; });
  s.fan(out, MAT.pod);
  for (const d of [-1, 1]) { const x = d * (w - 7), y = -H + 4; s.line(curve([[x - d * 6, y - 1], [x + d * 3, y - 3], [x + d * 8.5, y - 9], [x + d * 5, y - 14], [x + d * 1, y - 11]], 7), 1, RED, { w: 1.1, taper: .5 }); s.bead(x + d * 1, y - 11, 1.5, BONE, { ph: 1, w: .9, lum: .5 }); }
  return p;
}
/** A ring of lamps around a small picture: how much of the price you already have. */
export function lamps(s, x, y, r, share, n = 12) { const p = s.part({ x, y, base: Math.floor(share * n + 1e-6) / n - .5 / n, dur: .8 }); for (let i = 0; i < n; i++) { const a = -TAU / 4 + (i + .5) / n * TAU; s.bead(Math.cos(a) * r, Math.sin(a) * r, 2.1, LAMP + EMBER, { ph: i / n, w: .85, lum: .55 }); } return p; }
/** A bar that is a comb row. Lit plates count, the rest wait. */
export function combBar(s, r, share) { const p = s.part({ base: share, dur: 1.2, sel: 1 }); const y = r.y + r.h / 2, pts = Array.from({ length: 30 }, (_, i) => [r.x + 2 + (r.w - 4) * i / 29, y + 1.5 - Math.sin(i / 29 * Math.PI) * 3]); s.comb(pts, 4.6, r.h * 1.05, 1.05); return p; }
/** The stem that the tabs hang from. */
export function stem(s, nav, at) { const p = s.part({ base: .5 }), y = nav.y + 1, lit = s.part({ base: 1 }); s.on(p); s.line([[nav.x, y], [nav.x + nav.w, y]], .5, RED, { w: .8 }); for (let i = 0; i < 5; i++) { const x = nav.x + nav.w * (i + .5) / 5; if (i === at) { s.on(lit); s.bead(x, y, 3.4, BONE, { w: 1.1, lum: 1.8 }); s.on(p); } else s.bead(x, y, 1.9, LAMP + BONE, { ph: 9, w: 1, lum: 0 }); } }

const dot = (x, y, r = 1.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" stroke="none"/>`;
export const ICONS = {
  Cells: `<path d="M12 3.2c5.4 0 9 3.9 9 8.6 0 2.6-1 4.6-2.4 6-1-1.2-2.4-1.4-3.4-.4-.9 1-.7 2.300.2 3.200-1 .3-2.200.5-3.400.5-5.400 0-9-4-9-9.100 0-5 3.600-8.800 9-8.800z"/><circle cx="10.500" cy="10.500" r="3.400"/>${dot(10.5, 10.5, 1.3)}${dot(16.4, 8.6, 1.1)}${dot(7, 16, 1.1)}`,
  Creature: `<path d="M21.500 6.500l-3 4.200 3 4.300c-2.300.2-4-.8-5.200-2.200-1.300 3-4.300 5.700-8.300 5.700-3.300 0-5.200-1.700-5.500-4.300l5 .2-1-1.700-3.700-.700c.3-3.800 3.300-6 6.700-6 3 0 5.500 1.500 6.800 3.700 1.200-1.700 3-3 5.200-3.200z"/>${dot(8.6, 9.6, 1.5)}${dot(6.5, 16.3, 1)}${dot(9.6, 16, 1)}`,
  Science: `<path d="M12 21v-7M12 14c-3 0-5-1.500-5.500-4.500M12 14c3 0 5-1.500 5.500-4.500M12 14V8"/><circle cx="12" cy="5" r="2.600"/><circle cx="5.700" cy="7" r="2.200"/><circle cx="18.300" cy="7" r="2.200"/>${dot(12, 5, 1)}`,
  Upgrades: `<path d="M12 2.500c2.800 2.600 4.300 5.600 4.300 9.500H7.700c0-3.900 1.500-6.900 4.300-9.500z"/><path d="M7.900 9L4.500 12.200h3.200M16.100 9l3.400 3.200h-3.200M8.500 12c0 3-2.500 3.500-2.500 7M10.800 12.500c0 3.500-.800 4.500-.800 8.500M13.200 12.500c0 3.500.800 4.500.800 8.500M15.500 12c0 3 2.500 3.500 2.500 7"/>${dot(12, 8.5, 1.3)}`,
  Goals: `<path d="M4 20.500c0-8 2.500-13.500 9.500-14.500"/><circle cx="17" cy="7" r="3.200"/>${dot(17, 7, 1.4)}<path d="M17 1.200v1.200M22.800 7h-1.200M21 3l-.9.900M21 11l-.9-.9"/>`,
};
export const icon = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
