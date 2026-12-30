// The Field Guide kit: every piece that more than one page uses, as HTML. No rules, no state. See kit.html for all of it on one sheet.
import { art, suit, glyph } from './art.js?v=70d7fbe'; import { fmt, sign } from './util.js?v=70d7fbe';
import { KINDS } from '../rules/cards.js?v=70d7fbe'; import * as R from '../rules/run.js?v=70d7fbe';
export const MINUS = '−';
// the colours of a card, or of a kind given by name
export const tint = (c) => { const s = typeof c === 'string' ? KINDS[c]?.s || 'B' : R.suits(c); return `k${s[0]}${s[1] ? ` and${s[1]}` : ''}`; };
const more = (c) => `${R.isBurden(c) ? ' burden' : ''}${c.g ? ' great' : ''}`, pc = (c) => `<span class="pc${c.x ? ' duo' : ''}">${art(c.k)}${c.x ? art(c.x) : ''}</span>`;
export const plate = (c, w = 64, { cls = '' } = {}) => `<span class="plate ${tint(c)}${more(c)} ${cls}" style="--w:${w}px"><span class="n">${c.v ?? ''}</span><span class="sg">${suit(R.suits(c))}</span>${pc(c)}</span>`;
export const slip = (c) => `<span class="slip ${tint(c)}${more(c)}"><span class="n">${c.v ?? ''}</span>${art(c.k)}${c.x ? art(c.x) : ''}</span>`;
export const disc = (c, w = 64, { cls = '' } = {}) => `<span class="disc ${tint(c)}${more(c)} ${cls}" style="--w:${w}px"><span class="k">${c.v}${suit(R.suits(c))}</span>${pc(c)}</span>`;
export const dots = (n, max) => `<span class="dots" aria-label="${n} of ${max} dots">${Array.from({ length: max }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;
// What a number was and what it becomes. The change is large, the sum it belongs to is small.
export const change = (d, from, unit = '', size = 'n3') => `<span class="ch"><span class="n ${size}">${sign(d)}</span> <span class="from">${unit}${from === undefined ? '' : `${unit ? ', ' : ''}${fmt(from)} to ${fmt(from + d)}`}</span></span>`;
export const was = (n, from, size = 'n2') => `<span class="ch"><span class="n ${size}">${fmt(n)}</span> <span class="from">was ${fmt(from)}</span></span>`;

// Steps of a rod: one band is 1, 5, 25, 100 … so that the largest thing on the page has at most 24 bands. Everything on one page uses the same step.
export const stepFor = (top) => [1, 5, 25, 100, 500, 2500, 1e4, 1e5, 1e6, 1e9].find((s) => top / s <= 24) || 1e12;
// A rod n high. own: how much of it your card covers, bonus: what its sign adds. h: pixels for the largest number `top` on this page.
export const rod = (n, { top = n, h = 90, w = 9, own = 0, bonus = 0, c = 'var(--F)', step = stepFor(top), ink = 'var(--i,var(--ink))', paper = 'var(--g,var(--paper))' } = {}) => {
  const u = h / Math.max(1, top), H = Math.max(5, n * u), y = (v) => H - Math.min(n, v) * u; let o = `<rect x="0" y="0" width="${w}" height="${H.toFixed(1)}" fill="${ink}"/>`;
  for (let i = 0; i < n; i += step) { const a = y(Math.min(n, i + step)), b = y(i); if ((i / step) % 2 || i < own + bonus) o += `<rect x="1.2" y="${(a + 0.7).toFixed(1)}" width="${w - 2.4}" height="${Math.max(0.8, b - a - 1.4).toFixed(1)}" fill="${paper}"/>`; }
  const f = Math.min(n, own), q = Math.min(n, own + bonus); if (f) o += `<rect x="1.2" y="${(y(f) + 0.7).toFixed(1)}" width="${w - 2.4}" height="${Math.max(0.8, f * u - 1.4).toFixed(1)}" fill="${c}"/>`; if (q > f) o += `<rect x="1.2" y="${(y(q) + 0.7).toFixed(1)}" width="${w - 2.4}" height="${Math.max(0.8, (q - f) * u - 1.4).toFixed(1)}" fill="${c}" opacity=".5"/>`;
  for (let i = step; i < Math.min(n, q); i += step) if (step * u > 3) o += `<rect x="1.2" y="${(y(i) - 0.4).toFixed(1)}" width="${w - 2.4}" height=".9" fill="${ink}"/>`;
  return `<svg class="rod" width="${w}" height="${H.toFixed(1)}" viewBox="0 0 ${w} ${H.toFixed(1)}" aria-hidden="true">${o}</svg>`; };
// How large a thing is drawn when its number is n and the largest here is top: never so small that you can't see what it is.
export const sized = (n, top, max, min = max * 0.55) => Math.round(Math.max(min, max * Math.sqrt(Math.min(1, n / Math.max(1, top)))));
export const scale = (f, { at, th } = {}) => `<span class="scale" style="--f:${Math.max(0, Math.min(100, f)).toFixed(1)}%${at === undefined ? '' : `;--at:${at}%`}${th ? `;--th:${th}px` : ''}"><i data-moves></i><u></u>${at === undefined ? '' : '<s></s>'}</span>`;

// What is known about a pair: a kind it makes, 'join', 'no' when it was tried and makes nothing new, 'ask' when it never was.
export const mark = (v, w = 26) => (v === 'ask' ? '<span class="mark" aria-label="never tried">?</span>' : v === 'no' ? `<span class="mark no" aria-label="makes nothing new">✕</span>` : v === 'join' ? `<span class="mark">+</span>` : `<span class="slip ${tint(v)}" style="height:${w}px">${art(v)}</span>`);
export const pairof = (a, b, w = 26) => `<span class="over2" style="--w:${w}px"><i class="${tint(a)}"></i><i class="${tint(b)}"></i></span>`;
// The foot of a page. go: what the button does, in the player's words. data: attributes for the button.
export const foot = ({ back = 'Back', backData = 'data-do="close"', go, small = '', data = '', off = false }) => `<div class="foot${go ? '' : ' bare'}"><button class="corner${back.length > 5 ? ' long' : ''}" ${backData}>${back}</button>${go ? `<button class="go" ${data}${off ? ' disabled' : ''}>${go}${small ? `<small>${small}</small>` : ''}</button>` : ''}</div>`;
// Room for the longest of `all`, with `now` in it: what stands below doesn't move when the words change. The others are there, but can't be seen or read.
export const room = (now, all, tag = 'span') => { const long = [...new Set(all)].filter((x) => x && x !== now).sort((a, b) => bare(b).length - bare(a).length).slice(0, 8); return `<${tag} class="room"><span>${now}</span>${long.map((x) => `<span aria-hidden="true">${x}</span>`).join('')}</${tag}>`; }, bare = (x) => x.replace(/<[^>]+>/g, '');
export const icon = (k) => glyph(k);
