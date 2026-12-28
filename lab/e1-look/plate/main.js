import { createPress, MAX_BONES } from './gl.js';
import { Ink, Bones } from './ink.js';
import { tabIcons, TABS } from './tabs.js';
import * as cell from './cell.js';
import * as creature from './creature.js';
import * as tree from './tree.js';

const $ = (s) => document.querySelector(s), plate = $('#plate'), canvas = $('canvas'), main = $('main'), nav = $('nav');
const scenes = { cell, creature, tree }, calm = matchMedia('(prefers-reduced-motion: reduce)');
const press = createPress(canvas);
canvas.addEventListener('webglcontextlost', (e) => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => location.reload());
if (!press) main.textContent = 'This plate is printed with WebGL 2, which this browser does not offer.';

nav.innerHTML = TABS.map(([id, name]) => `<button data-t="${id}">${name}</button>`).join('');
nav.onclick = (e) => { const t = e.target.closest('button')?.dataset.t; if (scenes[t]) location.hash = t; else scene?.nudge?.(t); };

let scene, name, bones, state, tabs, size = '', last = 0, time = 0, raf = 0, slow = 0, quality = 1, cost = [];
const rectOf = (e) => { const r = e.getBoundingClientRect(), p = plate.getBoundingClientRect(); return { x: r.left - p.left, y: r.top - p.top, w: r.width, h: r.height, cx: r.left - p.left + r.width / 2, cy: r.top - p.top + r.height / 2 }; };

function open() {
  name = scenes[location.hash.slice(1)] ? location.hash.slice(1) : 'cell'; scene = scenes[name];
  main.className = name; main.innerHTML = scene.html; for (const b of nav.children) { if (b.dataset.t === name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
  scene.open({ $: (s) => main.querySelector(s), $$: (s) => [...main.querySelectorAll(s)], plate, wake: () => { if (calm.matches) paint(performance.now()); } });
  time = 0; build(); }
function build() {
  if (!press) return; const w = plate.clientWidth, h = plate.clientHeight, dpr = Math.min(devicePixelRatio || 1, 3) * quality; size = `${w}x${h}`;
  press.resize(w, h, dpr); const ink = new Ink(); bones = new Bones(MAX_BONES);
  state = { time: 0, bones: bones.d, scene: 0, rect: [0, 0, 0, 0], caps: new Float32Array(96), capP: new Float32Array(96), n: 0, body: new Float32Array(4), harm: new Float32Array(12), bend: [0, 0, 0, 0], bendX: [0, 1], bendN: 0, washA: [0, 0, 0, 0], washB: [0, 0, 0, 0] };
  scene.build(ink, bones, state, { w, h, rectOf });
  tabs = tabIcons(ink, bones, [...nav.children].map(rectOf), name); press.load(ink); paint(performance.now()); }
function paint(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; time += dt; const a = performance.now();
  state.time = calm.matches ? 3 : time; scene.frame(state.time, calm.matches ? 0 : dt, state, bones, calm.matches); tabs(state.time, bones); press.draw(state);
  cost.push(performance.now() - a); if (cost.length > 240) cost.shift(); }
function loop(now) { raf = requestAnimationFrame(loop); const gap = now - last; if (gap < 14) return; paint(now);  // no more than 60 a second
  // A phone that can't keep up gets a coarser plate instead of a stuttering one.
  if (!/[?&]full/.test(location.search)) { slow = gap > 30 ? slow + 1 : Math.max(0, slow - 2); if (slow > 60 && quality > .55 && gap < 400) { quality *= .8; slow = 0; build(); } } }
function run() { cancelAnimationFrame(raf); if (!press || document.hidden) return; last = performance.now(); if (calm.matches) paint(last); else raf = requestAnimationFrame(loop); }

addEventListener('hashchange', open); document.addEventListener('visibilitychange', run); calm.addEventListener('change', run);
new ResizeObserver(() => { if (`${plate.clientWidth}x${plate.clientHeight}` !== size) build(); }).observe(plate);
const at = (e) => { const p = plate.getBoundingClientRect(); return [e.clientX - p.left, e.clientY - p.top]; };
plate.addEventListener('pointermove', (e) => scene.point?.(...at(e))); plate.addEventListener('pointerdown', (e) => scene.point?.(...at(e)));
globalThis.plateCost = () => { const s = [...cost].sort((a, b) => a - b); return { median: s[s.length >> 1], p95: s[Math.floor(s.length * .95)], n: s.length }; };
open(); run(); document.fonts?.ready.then(build);
