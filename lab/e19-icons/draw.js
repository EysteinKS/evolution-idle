// One icon in one direction, as a small SVG. The colours come from the page: --i ink, --wash the second colour, --q what is cut out of the black, --c the ground.
import { path } from './pen.js?v=eeb6266';
import B from './d-same.js?v=eeb6266'; import T from './d-today.js?v=eeb6266'; import { sharp, engraved } from './d-lines.js?v=eeb6266'; import { wood } from './d-wood.js?v=eeb6266'; import { signs } from './d-signs.js?v=eeb6266'; import { inks } from './d-inks.js?v=eeb6266'; import { rock } from './d-rock.js?v=eeb6266'; import { dark } from './d-dark.js?v=eeb6266'; import { face, FACE } from './d-face.js?v=eeb6266';
const L = (q) => [q].flat(2).filter(Boolean);
const today = (k, { weight = 1 } = {}) => { const q = T[k]; if (!q) return null; const s = 2.500 * weight; return { lay: [['w', (q.w || '') + (q.u || '')], ['l', (q.w || '') + (q.l || ''), s], ['k', q.k || '']] }; };
const same = (k, { weight = 1 } = {}) => { const q = B[k]; if (!q) return null; return { rot: q.rot, lay: [['l', path(L(q.b)), 2.500 * weight], ['w', path(L(q.f)) + path(L(q.u))], ['l', path(L(q.f)) + path(L(q.l)) + path(L(q.lx)), 2.500 * weight], ['k', path(L(q.k))], ['q', path(L(q.q))], ['p', path(L(q.p)), 2]] }; };
export const SETS = { today, same, sharp, inks, signs, engraved, wood, print: 1, rock, dark };
let CUTS = {}; const URLS = {}; export const prints = (cuts, urls) => { CUTS = cuts; Object.assign(URLS, urls); let s = document.querySelector('#prints'); if (!s) { s = document.createElement('style'); s.id = 'prints'; document.head.append(s); } s.textContent = Object.entries(URLS).map(([n, u]) => `.pr-${n.replace('.', '-')}{--m:url("${u}")}`).join(''); };
const mem = new Map();
// o: { face: all | eyes | none, weight, small }
export function icon(dir, k, o = {}) { const id = [dir, k, o.face, o.weight, o.small ? 1 : 0].join(); if (!mem.has(id)) mem.set(id, make(dir, k, o)); return mem.get(id); }
function make(dir, k, { face: mode = 'none', weight = 1, small = 0 } = {}) { const w = weight, tag = (rot, scale) => { const t = [scale ? `translate(24 24) scale(${scale}) translate(-24 -24)` : '', rot ? `rotate(${rot} 24 24)` : ''].join(' ').trim(); return t ? ` transform="${t}"` : ''; };
  const draw = (lay, r) => lay.filter((z) => z[1]).map(([c, d, s]) => (c === 'w' ? `<g class="w"><path${r} d="${d}"/></g>` : `<path class="${c}"${r}${s ? ` stroke-width="${s}"` : ''} d="${d}"/>`)).join(''), svg = (t, c = '') => `<svg class="${c}" viewBox="0 0 48 48" aria-hidden="true">${t}</svg>`;
  if (dir === 'print') { const c = CUTS[k]; if (!c) return ''; const f = face(k, dir, mode); return `<span class="ic print">${svg(`<path class="w" d="M${c.map((p) => p.join(' ')).join('L')}z"/>`)}<i class="pr-${k}${small ? '-s' : ''}"></i>${f.length ? svg(draw(f, '')) : ''}</span>`; }
  const plain = dir === 'rock' || dir === 'dark'; let q = SETS[dir]?.(k, { weight: w, small }); if (!q) return ''; let f = [];
  if (dir === 'today') { const t = T[k], s = 2.500 * w; if (mode !== 'none') f = [['l', t.el || '', s], ['k', t.ek || '']]; if (mode === 'all') f.push(['l', t.ml || '', s], ['k', t.mk || '']); }
  else if (!plain) { f = face(k, dir, mode, w); if (f.length && FACE[k].drop && dir !== 'today') q = bare(dir, k, { weight: w, small }) || q; }
  const r = tag(q.rot, q.scale); return svg((q.block ? `<path class="bk" d="${q.block}"/>` : '') + draw(q.lay, r) + draw(f, r), `ic ${dir}`); }
// The same drawing without its inner lines, to make room for a face.
function bare(dir, k, o) { const b = B[k], keep = { l: b.l, k: b.k }; b.l = L(b.l).filter((z) => z.P.length === 2 || z.hair); if (k === 'cilia') { b.l = keep.l.slice(0, -1); b.k = []; } if (k === 'enzyme') b.l = []; const q = SETS[dir](k, { ...o, face: 1 }); Object.assign(b, keep); return q; }
