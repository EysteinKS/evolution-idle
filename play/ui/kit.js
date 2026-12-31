// The Field Guide kit: every piece that more than one page uses, as HTML. No rules, no state.
import { art, pen, half, suit } from './art.js?v=a77d4db'; import { KINDS, face, signOf } from '../rules/cards.js?v=a77d4db';
export const MINUS = '−';
// the colour of a sign, of a family or of a face
export const tint = (k) => `k${k in { F: 1, T: 1, C: 1, B: 1, N: 1 } ? k : KINDS[k]?.s || signOf(k)}`;
// a card { f, v } with the face it has in this layer
export const plate = (c, l = 0, w = 64) => `<span class="plate ${tint(c.f)}" style="--w:${w}px"><span class="n">${c.v ?? ''}</span><span class="sg">${c.f === 'lodger' ? '' : suit(signOf(c.f) === 'N' ? 'F' : signOf(c.f))}</span><span class="pc">${c.f === 'lodger' || c.f === 'virus' ? half(c.f) : pen(face(c.f, l), w < 46 ? 1 : 0)}</span></span>`;
export const disc = (k, w = 64) => `<span class="disc ${tint(k)}" style="--w:${w}px"><span class="pc">${art(k)}</span></span>`;
export const pin = (k) => `<i class="pin ${tint(k)}">${art(k, 1)}</i>`;
export const dots = (n, max) => `<span class="dots" aria-label="${n} of ${max} dots">${Array.from({ length: max }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;
// What is known about a pair: a kind it makes, 'no' when it was tried and makes nothing, 'ask' when it never was.
export const mark = (v) => (v === 'ask' ? '<span class="mark" aria-label="never tried">?</span>' : v === 'no' ? '<span class="mark no" aria-label="makes nothing">✕</span>' : pin(v));
// The foot of a page. go: what the button does, in the player's words. data: attributes for the button.
export const foot = ({ back = 'Back', backData = 'data-do="close"', go, small = '', data = '', off = false }) => `<div class="foot${go ? '' : ' bare'}"><button class="corner${back.length > 5 ? ' long' : ''}" ${backData}>${back}</button>${go ? `<button class="go" ${data}${off ? ' disabled' : ''}>${go}${small ? `<small>${small}</small>` : ''}</button>` : ''}</div>`;
// Room for the longest of `all`, with `now` in it: what stands below doesn't move when the words change. The others are there, but can't be seen or read.
export const room = (now, all, tag = 'span') => { const long = [...new Set(all)].filter((x) => x && x !== now).sort((a, b) => bare(b).length - bare(a).length).slice(0, 8); return `<${tag} class="room"><span>${now}</span>${long.map((x) => `<span aria-hidden="true">${x}</span>`).join('')}</${tag}>`; }, bare = (x) => x.replace(/<[^>]+>/g, '');
