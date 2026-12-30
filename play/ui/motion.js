// How this book moves. Everything here is flat paper and ink, worked by hand:
//  1. Paper slides, ink is struck or wiped on. Nothing fades slowly, glows, floats or bounces.
//  2. A thing comes from where it was and goes to where it will be. A page is cut out of what you touched, and folds back into it.
//  3. What is on its way to a hit gathers speed and lands at full speed. What is put down leaves fast and stops dead.
//  4. Three lengths: a strike (90 ms), a move (160 ms), a page (260 ms). Everything longer is made of those, laid end to end.
//  5. Every edge that travels is slanted, like the corner at the foot of the page.
//  6. The game is always already saved. A tap ends all motion at once, and is carried out.
// Only transform, opacity and clip-path move, so the browser never has to lay the page out again.
import { el, calm, $ } from './util.js?v=05d552a';

export const HIT = 90, MOVE = 160, PAGE = 260;
export const OUT = 'cubic-bezier(.1,.8,.2,1)', IN = 'cubic-bezier(.6,0,.95,.45)', STRIKE = 'cubic-bezier(.2,.9,.3,1)';
let rate = 1, stage = null, on = true; const live = new Set(), later = new Set();
export const pace = (r) => { rate = r; };                       // 0.25 is quarter speed, for looking
export const moves = () => on && !calm();
export const busy = () => live.size + later.size > 0;
export const quietly = (fn) => { on = false; try { return fn(); } finally { on = true; } };

// One motion. `at`: when it begins, in ms; until then the thing stands as in the first frame.
export function go(n, frames, { ms = MOVE, at = 0, ease = OUT, then } = {}) {
  if (!n) return; if (!moves()) { then?.(); return; }
  const a = n.animate(frames, { duration: ms / rate, delay: at / rate, easing: ease, fill: then ? 'both' : 'backwards' }), run = { a, end() { if (!live.delete(run)) return; a.onfinish = null; then?.(); if (then) a.cancel(); } };
  live.add(run); a.onfinish = run.end; return a; }
// Something that is not a motion, at its moment: a number that changes, a thing taken away. finish() does it at once.
export function step(at, fn) { if (!moves() || at <= 0) return fn(); const s = { at, fn, id: setTimeout(() => { later.delete(s); fn(); }, at / rate) }; later.add(s); }
export const real = (ms) => ms / rate, left = (due) => Math.max(0, (due - performance.now()) * rate);
// Everything is where it belongs, now.
export function finish() { if (!live.size && !later.size) return; for (const r of [...live]) { r.a.finish(); r.end(); } const l = [...later].sort((a, b) => a.at - b.at); later.clear(); for (const s of l) { clearTimeout(s.id); s.fn(); } }
let tapped = null; export const touched = () => tapped;           // where the last tap was: what opens next comes out of it
for (const e of ['pointerdown', 'click', 'keydown']) addEventListener(e, (v) => { finish(); const b = v.target?.closest?.('button'); if (b) tapped = box(b); }, true);
document.addEventListener('visibilitychange', () => document.hidden && finish());

// ── things that only exist while they move: they lie on a sheet of their own above the page ──
const sheet = () => (stage?.isConnected ? stage : ($('#app') || document.body).appendChild(stage = el('<div class="mo-stage" aria-hidden="true"></div>')));
export const box = (n) => { const r = n?.getBoundingClientRect(); return r && r.width ? { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 } : null; };
export function ghost(what, r, { cls = '', w = r.w, h = r.h } = {}) { if (!moves()) return null; const o = sheet().getBoundingClientRect(), n = el(`<div class="mo-ghost ${cls}"></div>`); if (typeof what === 'string') n.innerHTML = what; else n.append(what); Object.assign(n.style, { left: r.cx - w / 2 - o.left + 'px', top: r.cy - h / 2 - o.top + 'px', width: w + 'px', height: h + 'px' }); stage.append(n); return n; }
const T = (x, y, s = 1, q = 0) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${q}deg) scale(${s.toFixed(3)})`;
// From one place to the next, `via` as many as you like. Each leg: { to: box, s, ms, ease, turn }. Gone at the end.
export function travel(n, r, legs, { at = 0, then, hold = 0, clip } = {}) {
  if (!n) { then?.(); return; } const all = legs.reduce((a, l) => a + l.ms, 0) + hold, f = [{ transform: T(0, 0), offset: 0, easing: legs[0].ease || OUT, ...(clip ? { clipPath: clip[0] } : {}) }]; let t = 0;
  legs.forEach((l, i) => { t += l.ms; f.push({ transform: T(l.to.cx - r.cx, l.to.cy - r.cy, l.s ?? 1, l.turn || 0), offset: Math.min(1, t / all), easing: legs[i + 1]?.ease || 'linear', ...(clip ? { clipPath: clip[1] } : {}) }); });
  if (hold) f.push({ ...f.at(-1), offset: 1 }); go(n, f, { ms: all, at, ease: 'linear', then: () => { n.remove(); then?.(); } }); return at + all; }

// ── the words of this language ──
// Struck like type: comes down large, presses into the paper, stands.
export const strike = (n, { at = 0, from = 1.5 } = {}) => go(n, [{ opacity: 0, scale: from, easing: IN }, { opacity: 1, scale: 1 + (from - 1) * 0.8, offset: 0.1, easing: IN }, { opacity: 1, scale: 0.9, offset: 0.55, easing: OUT }, { opacity: 1, scale: 1 }], { ms: HIT * 1.5, at, ease: 'linear' });
// Already there, and hit from above.
export const press = (n, { at = 0, to = 0.86, ms = HIT } = {}) => go(n, [{ scale: 1 }, { scale: to, offset: 0.35 }, { scale: 1 }], { ms, at });
// Landed on by something that was on its way: not there before.
export const land = (n, { at = 0, from = 0.84 } = {}) => go(n, [{ opacity: 0, scale: from }, { opacity: 1, scale: from, offset: 0.02 }, { opacity: 1, scale: 1 }], { ms: HIT, at });
// Slid in from (dx, dy), or out to it.
export const slide = (n, dx, dy, o = {}) => go(n, [{ translate: `${dx} ${dy}` }, { translate: '0 0' }], o);
export const slideOff = (n, dx, dy, o = {}) => go(n, [{ translate: '0 0' }, { translate: `${dx} ${dy}` }], { ease: IN, ...o });
// A figure of a pop-up book: stands up from its foot, or folds flat.
const foot = (n) => { if (n) n.style.transformOrigin = '50% 100%'; return n; };
export const stand = (n, o = {}) => go(foot(n), [{ scale: '1 0' }, { scale: '1 1' }], o);
export const fold = (n, o = {}) => go(foot(n), [{ scale: '1 1' }, { scale: '1.06 0' }], { ease: IN, ...o });
// Ink wiped on behind a slanted edge. s: how slanted, in px. side: where the hand begins.
export const wipe = (n, { side = 'left', s = 14, ms = MOVE, at = 0, ease = OUT } = {}) => go(n, [{ clipPath: { left: `polygon(-${s}px -20px,0 -20px,-${s}px 120%,-${s}px 120%)`, right: `polygon(calc(100% + ${s}px) -20px,calc(100% + ${s}px) -20px,calc(100% + ${s}px) 120%,100% 120%)`, corner: 'polygon(100% 100%,100% 100%,100% 100%,100% 100%)' }[side] }, { clipPath: { left: `polygon(-${s}px -20px,calc(100% + ${2 * s}px) -20px,calc(100% + ${s}px) 120%,-${s}px 120%)`, right: `polygon(0 -20px,calc(100% + ${s}px) -20px,calc(100% + ${s}px) 120%,-${s}px 120%)`, corner: 'polygon(100% -100%,100% 100%,-100% 100%,0% 0%)' }[side] }], { ms, at, ease });
// "No": two short knocks sideways.
export const no = (n) => go(n, [{ translate: '0 0' }, { translate: '-5px 0' }, { translate: '4px 0' }, { translate: '-2px 0' }, { translate: '0 0' }], { ms: MOVE, ease: 'linear' });

// ── pages ── a page is cut out of the thing you touched: the near corner arrives first, so every edge is slanted on the way.
const quad = (p) => `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
function cut(page, from) { const r = page.getBoundingClientRect(), f = from || { x: r.right - 2, y: r.bottom - 2, w: 1, h: 1 }, a = f.x - r.left, b = f.y - r.top, W = r.width, H = r.height, src = [[a, b], [a + f.w, b], [a + f.w, b + f.h], [a, b + f.h]], dst = [[0, 0], [W, 0], [W, H], [0, H]], d = src.map((p, i) => Math.hypot(p[0] - dst[i][0], p[1] - dst[i][1])), m = Math.max(...d) || 1;
  return [quad(src), quad(src.map((p, i) => { const k = 0.92 - 0.5 * (d[i] / m); return [p[0] + (dst[i][0] - p[0]) * k, p[1] + (dst[i][1] - p[1]) * k]; })), quad(dst)]; }
export function open(page, from, { at = 0, ms = PAGE, then } = {}) { if (!page || !moves()) return then?.(); const [a, b, c] = cut(page, from); go(page, [{ clipPath: a, opacity: 0 }, { clipPath: a, opacity: 1, offset: 0.001 }, { clipPath: b, opacity: 1, offset: 0.34 }, { clipPath: c, opacity: 1 }], { ms, at, ease: OUT, then }); }
// The page that was there folds back into what it came from. `page` is taken out of the game and thrown away when it is shut.
// The corner furthest from there goes first, so this too has slanted edges all the way.
export function shut(page, to, { at = 0, ms = MOVE, ease = OUT } = {}) {
  if (!page) return; if (!moves()) return page.remove(); sheet().append(page); page.inert = true; const r = page.getBoundingClientRect(), m = to || { x: innerWidth, y: innerHeight, w: 0, h: 0 }, W = r.width, H = r.height, a = m.x - r.left, b = m.y - r.top;
  const dst = [[a, b], [a + m.w, b], [a + m.w, b + m.h], [a, b + m.h]], src = [[0, 0], [W, 0], [W, H], [0, H]], d = src.map((p, i) => Math.hypot(p[0] - dst[i][0], p[1] - dst[i][1])), far = Math.max(...d) || 1, mid = [a + m.w / 2, b + m.h / 2], curve = ease === IN ? (t) => t ** 2.4 : (t) => 1 - (1 - t) ** 2.6;
  const f = Array.from({ length: 9 }, (_, i) => { const t = i / 8, z = Math.max(0, (t - 0.82) / 0.18); return { clipPath: quad(src.map((p, k) => { const w = 0.3 * (1 - d[k] / far), u = curve(Math.min(1, Math.max(0, (t / 0.82 - w) / (1 - w)))), x = p[0] + (dst[k][0] - p[0]) * u, y = p[1] + (dst[k][1] - p[1]) * u; return [x + (mid[0] - x) * z, y + (mid[1] - y) * z]; })) }; });
  go(page, f, { ms, at, ease: 'linear', then: () => page.remove() }); }

// ── numbers ── set like type: they change in a few hard steps, never as a blur.
export function count(n, from, to, { at = 0, ms = MOVE, say = String, gain } = {}) { if (!n) return; if (!moves()) { n.textContent = say(to); return; } const k = 5; if (from !== null) n.textContent = say(from); else from = to - (gain || 0); for (let i = 1; i <= k; i++) step(at + (ms * i) / k, () => { n.textContent = say(i === k ? to : from + (to - from) * (1 - (1 - i / k) ** 2)); }); }
