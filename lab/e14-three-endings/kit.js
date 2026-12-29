// The pieces every page here uses, in the Field Guide look.
import { art, glyph } from './art.js'; import { KINDS } from './rules.js';
export const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)], calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const kc = (k) => `k${KINDS[k]?.[1] || 'N'}`;
export const plate = (c, w = 62) => `<span class="plate ${kc(c.k)}" style="--w:${w}px"><span class="n">${c.v}</span><span class="pc">${art(c.k)}</span></span>`;
// a part is as full as it is healthy
export const disc = (p, w = 56) => `<span class="disc ${kc(p.k)} full" style="--w:${w}px;--f:${Math.round((p.v / (p.m || p.v)) * 100)}%"><span class="k">${p.v}</span><span class="pc">${art(p.k)}</span></span>`;
export const rod = (n, top, h, w = 8) => { const u = h / top, H = n * u, step = top > 24 ? 5 : 1; let o = `<rect width="${w}" height="${H.toFixed(1)}" fill="var(--ink)"/>`; for (let i = step; i < n; i += step * 2) { const a = H - Math.min(n, i + step) * u, b = H - i * u; o += `<rect x="1.2" y="${(a + 0.6).toFixed(1)}" width="${w - 2.4}" height="${Math.max(0.8, b - a - 1.2).toFixed(1)}" fill="var(--g,var(--paper))"/>`; } return `<svg class="rod" width="${w}" height="${H.toFixed(1)}" aria-hidden="true">${o}</svg>`; };
export const bolt = '<svg class="bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.500 1.500L4 14h6.500l-1 8.500L19.500 9.500H13z"/></svg>';
export const dots = (n, max) => `<span class="dots" aria-label="${n} of ${max}">${Array.from({ length: max }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;
export { art, glyph };
