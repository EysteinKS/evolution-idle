// The rare moments, each with a small opening of its own, about a second long. The page is already there underneath: a tap goes straight to it.
import * as Mo from './motion.js?v=aa88849'; import { el } from './util.js?v=aa88849';
const { HIT, MOVE, PAGE, IN, OUT, go, step, box, strike, press, land, slide, stand, wipe } = Mo, INK = { F: '#f98f36', T: '#f4799b', C: '#9b90f4', B: '#4cbf97' };
const scene = (d, html, cls = '') => { let f = d.querySelector('.mo-frame'); if (!f) d.append(f = el('<div class="mo-frame" aria-hidden="true"></div>')); const n = el(`<div class="mo-scene ${cls}">${html}</div>`); f.append(n); return n; };
const off = (n, at) => go(n, [{ clipPath: 'polygon(0% 0%,0% 0%,200% 0%,200% 0%,0% 200%)' }, { clipPath: 'polygon(0% 0%,0% 0%,0% 0%,0% 0%,0% 0%)' }], { at, ms: PAGE, ease: OUT, then: () => n.remove() });      // taken off by its corner

const SCENES = {
  // two become one: printed over each other, struck, and there it is
  pair(d, t) { const [A, B] = d.querySelectorAll('.twoc>.disc'), R = d.querySelector('.made2>.disc'), eq = d.querySelector('.made2>.n'), a = box(A), b = box(B), r = box(R); if (!r) return t; const k = r.w / a.w * 0.82, m = 150;
    [[A, a, -1], [B, b, 1]].forEach(([n, q, s]) => { const x = r.cx - q.cx, y = r.cy - q.cy, T = (dx, z) => `translate(${(x + dx).toFixed(1)}px,${y.toFixed(1)}px) scale(${z})`; n.style.mixBlendMode = 'multiply'; n.style.zIndex = 2; n.style.position = 'relative';
      go(n, [{ transform: T(s * 230, k), easing: IN }, { transform: T(s * r.w * 0.2, k), offset: 0.42, easing: 'linear' }, { transform: T(s * r.w * 0.14, k), offset: 0.56, easing: IN }, { transform: T(0, k * 0.9), offset: 0.68, easing: OUT }, { transform: 'none' }], { at: t, ms: 480, ease: 'linear', then: () => { n.style.mixBlendMode = n.style.zIndex = n.style.position = ''; } }); });
    land(R, { at: t + 326, from: 0.8 }); strike(eq, { at: t + 440 }); return t + 340; },
  // one picture: it stands up, as in a pop-up book
  one(d, t) { stand(d.querySelector('.made2>*'), { at: t }); return t + 60; },
  // a hand of rows is laid down, one after another
  rows(d, t) { d.querySelectorAll('.picks>button').forEach((n, i) => slide(n, '105%', '0', { at: t + i * 45 })); return t; },
  cover(d, t) { land(d.querySelector('.cover>*'), { at: t, from: 0.7 }); return t + 80; },
  // it was on time
  comet(d, t) { const p = d.querySelector('.made2>*'), b = box(p), w = innerWidth, s = scene(d, '<i class="mo-tail"></i><b></b>', 'comet'); s.style.left = b.cx - d.getBoundingClientRect().left + 'px'; s.style.top = b.cy + 'px'; const far = `translate(${w}px,${-w * 1.15}px)`;
    go(s, [{ transform: far }, { transform: 'none' }], { at: t, ms: 300, ease: IN, then: () => s.remove() }); go(d, [{ translate: '0 0' }, { translate: '-9px 11px' }, { translate: '6px -5px' }, { translate: '0 0' }], { at: t + 300, ms: MOVE, ease: 'linear' }); strike(p, { at: t + 296, from: 1.6 }); return t + 400; },
  // everything there is, drawn together into one point
  star(d, t) { const p = d.querySelector('.made2>*'), b = box(p), D = d.getBoundingClientRect(), R = Math.hypot(Math.max(b.cx - D.left, D.right - b.cx), Math.max(b.cy - D.top, D.bottom - b.cy)); t -= 60; [...'BFTC'].forEach((s, i) => { const n = scene(d, '', 'ring'); Object.assign(n.style, { left: b.cx - D.left - R + 'px', top: b.cy - D.top - R + 'px', width: 2 * R + 'px', height: 2 * R + 'px', background: INK[s], zIndex: 9 - i }); go(n, [{ transform: 'scale(1)' }, { transform: 'scale(0)' }], { at: t + i * 90, ms: PAGE, ease: IN, then: () => n.remove() }); }); strike(p, { at: t + 500, from: 0.2 }); return t + 540; },
  // eyes, and then what they belong to
  eyes(d, t) { const s = scene(d, '<span class="eye"><i></i></span><span class="eye"><i></i></span>', 'wakes'); s.querySelectorAll('.eye').forEach((n, i) => { go(n, [{ scale: '1 0' }, { scale: '1 1' }], { at: t + i * 50 }); go(n.firstChild, [{ translate: '0 0' }, { translate: '0 0', offset: 0.18 }, { translate: '-13px 3px', offset: 0.3 }, { translate: '-13px 3px', offset: 0.52 }, { translate: '13px 3px', offset: 0.64 }, { translate: '13px 3px', offset: 0.84 }, { translate: '0 -4px' }], { at: t + MOVE, ms: 520, ease: 'linear' }); }); off(s, t + 700); d.querySelectorAll('.kinds4>button>:first-child').forEach((n, i) => stand(n, { at: t + 780 + i * 45 })); return t + 760; },
  // roofs go up along a line
  town(d, t) { const H = [[40, 'F'], [62, 'B'], [46, 'C'], [92, 'T'], [56, 'F'], [74, 'B'], [44, 'T']], s = scene(d, `<div class="row">${H.map(([h, c]) => `<span style="--h:${h}px;--c:${INK[c]}"></span>`).join('')}</div>`, 'wakes'); s.querySelectorAll('span').forEach((n, i) => stand(n, { at: t + 40 + [3, 1, 5, 0, 6, 2, 4][i] * 55 })); off(s, t + 700); d.querySelectorAll('.kinds4>button>:first-child').forEach((n, i) => stand(n, { at: t + 780 + i * 35 })); return t + 760; },
};
// Opens the page `d` out of `from` at `at`, and plays its opening. Then its title is wiped on, and the words after it.
export function arrive(d, { kind = 'one', from, at = 0 } = {}) { if (!Mo.moves()) return 0; Mo.open(d, from, { at }); const t = SCENES[kind](d, at + (from ? 150 : 170)); wipe(d.querySelector('header'), { at: t }); d.querySelectorAll('.say>p,.about>p,.bornwith').forEach((n, i) => wipe(n, { at: t + 70 + i * 50 })); return t + 200; }
