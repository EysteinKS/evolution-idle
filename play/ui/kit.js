// The Field Guide kit: every piece that more than one page uses, as HTML. No rules, no state.
import { art, pen, half, suit } from './art.js?v=0f38818'; import { KINDS, face, signsOf } from '../rules/cards.js?v=0f38818';
export const MINUS = '−';
// the colour of a sign, of a family or of a face. A card with two signs has the second colour in its corner
export const tint = (k) => { const s = k in { F: 1, T: 1, C: 1, B: 1, N: 1 } ? k : KINDS[k]?.s || signsOf(k); return `k${s[0]}${s[1] ? ` and${s[1]}` : ''}`; };
export const suits = (s) => [...s].filter((x) => x !== 'N').map(suit).join('');
// a card { f, v } with the face it has in this layer
export const plate = (c, l = 0, w = 64) => `<span class="plate ${tint(c.f)}${c.v > 99 && signsOf(c.f).length > 1 ? ' w3' : ''}" style="--w:${w}px"><span class="n">${c.v ?? ''}</span><span class="sg">${suits(signsOf(c.f))}</span><span class="pc">${c.f === 'lodger' || c.f === 'virus' ? half(c.f) : pen(face(c.f, l), w < 46 ? 1 : 0)}</span></span>`;
export const disc = (k, w = 64) => `<span class="disc ${tint(k)}" style="--w:${w}px"><span class="pc">${art(k)}</span></span>`;
export const pin = (k) => `<i class="pin ${tint(k)}">${art(k, 1)}</i>`;
export const dots = (n, max) => `<span class="dots" aria-label="${n} of ${max} dots">${Array.from({ length: max }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;
// What is known about a pair: a kind it makes, 'no' when it was tried and makes nothing, 'ask' when it never was.
export const mark = (v) => (v === 'ask' ? '<span class="mark" aria-label="never tried">?</span>' : v === 'no' ? '<span class="mark no" aria-label="makes nothing">✕</span>' : pin(v));
// The foot of a page. go: what the button does, in the player's words. data: attributes for the button.
export const foot = ({ back = 'Back', backData = 'data-do="close"', go, small = '', data = '', off = false }) => `<div class="foot${go ? '' : ' bare'}"><button class="corner${back.length > 5 ? ' long' : ''}" ${backData}>${back}</button>${go ? `<button class="go" ${data}${off ? ' disabled' : ''}>${go}${small ? `<small>${small}</small>` : ''}</button>` : ''}</div>`;
// Room for the longest of `all`, with `now` in it: what stands below doesn't move when the words change. The others are there, but can't be seen or read.
export const room = (now, all, tag = 'span') => { const long = [...new Set(all)].filter((x) => x && x !== now).sort((a, b) => bare(b).length - bare(a).length).slice(0, 8); return `<${tag} class="room"><span>${now}</span>${long.map((x) => `<span aria-hidden="true">${x}</span>`).join('')}</${tag}>`; }, bare = (x) => x.replace(/<[^>]+>/g, '');
// A measuring rod beside something, to scale. `own` of it is covered by your card, and `bonus` by the help of its sign.
export const stepFor = (top) => [1, 5, 25, 100, 500, 2500, 1e4, 1e5, 1e6, 1e9].find((s) => top / s <= 24) || 1e12;
// A rod n high. own: how much of it your card covers, bonus: what its sign adds. h: pixels for the largest number `top` on this page.
export const rod = (n, { top = n, h = 90, w = 9, own = 0, bonus = 0, c = 'var(--F)', step = stepFor(top), ink = 'var(--i,var(--ink))', paper = 'var(--g,var(--paper))' } = {}) => {
  const u = h / Math.max(1, top), H = Math.max(5, n * u), y = (v) => H - Math.min(n, v) * u; let o = `<rect x="0" y="0" width="${w}" height="${H.toFixed(1)}" fill="${ink}"/>`;
  for (let i = 0; i < n; i += step) { const a = y(Math.min(n, i + step)), b = y(i); if ((i / step) % 2 || i < own + bonus) o += `<rect x="1.2" y="${(a + 0.7).toFixed(1)}" width="${w - 2.4}" height="${Math.max(0.8, b - a - 1.4).toFixed(1)}" fill="${paper}"/>`; }
  const f = Math.min(n, own), q = Math.min(n, own + bonus); if (f) o += `<rect x="1.2" y="${(y(f) + 0.7).toFixed(1)}" width="${w - 2.4}" height="${Math.max(0.8, f * u - 1.4).toFixed(1)}" fill="${c}"/>`; if (q > f) o += `<rect x="1.2" y="${(y(q) + 0.7).toFixed(1)}" width="${w - 2.4}" height="${Math.max(0.8, (q - f) * u - 1.4).toFixed(1)}" fill="${c}" opacity=".5"/>`;
  for (let i = step; i < Math.min(n, q); i += step) if (step * u > 3) o += `<rect x="1.2" y="${(y(i) - 0.4).toFixed(1)}" width="${w - 2.4}" height=".9" fill="${ink}"/>`;
  return `<svg class="rod" width="${w}" height="${H.toFixed(1)}" viewBox="0 0 ${w} ${H.toFixed(1)}" preserveAspectRatio="none" aria-hidden="true">${o}</svg>`; };
