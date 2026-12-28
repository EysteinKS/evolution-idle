import { Engine, BONE, SEA } from './gl.js';
import { icon, stem } from './ui.js';

const TABS = ['Cells', 'Creature', 'Science', 'Upgrades', 'Goals'], SCREENS = { cell: 0, creature: 1, tree: 2 };
const app = document.querySelector('#app'), canvas = app.querySelector('canvas'), root = app.querySelector('#screen'), nav = app.querySelector('nav');
nav.innerHTML = TABS.map((n) => `<button data-tab="${n}">${icon(n)}<span>${n}</span></button>`).join('');

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ctx = {
  engine: new Engine(canvas), t: 0, motion: 1, pointer: { x: 0, y: 0, t: -9, down: false }, at: 0,
  rect(el) { const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }; },
  chrome(s) { stem(s, ctx.rect(nav), ctx.at); },
  finger(s) { const p = s.part({ base: 0, show: 1 }); s.bead(0, 0, .1, SEA, { w: 3.2, lum: 6 }); s.bead(0, 0, .1, BONE, { w: 2.2, lum: 3 }); return ctx.fingerPart = p; },
};
window.look = ctx; // for tests
if (!ctx.engine.ready) app.classList.add('flat'); // no WebGL2: the words and buttons still work
const calmDown = () => { ctx.motion = ctx.engine.motion = calm.matches ? 0 : 1; }; calmDown(); calm.addEventListener('change', calmDown);

let screen, name;
async function open() {
  const want = location.hash.slice(1), next = SCREENS[want] === undefined ? 'cell' : want; if (next === name) return; name = next; ctx.at = SCREENS[name];
  const mod = await import(`./${name}.js`); if (next !== name) return; screen?.leave(); root.className = name; screen = ctx.screen = mod.mount(ctx, root);
  [...nav.children].forEach((b, i) => i === ctx.at ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')); fit();
}
function fit() { if (!screen) return; const r = app.getBoundingClientRect(); ctx.engine.resize(Math.round(r.width), Math.round(r.height)); screen.build(); }
addEventListener('hashchange', open); new ResizeObserver(fit).observe(app); document.fonts?.ready.then(fit);
nav.onclick = (e) => { const b = e.target.closest('button'), i = TABS.indexOf(b?.dataset.tab), to = Object.keys(SCREENS)[i]; if (to) location.hash = to; else if (b) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); } };

const P = ctx.pointer;
// a stroke through the water wakes everything along it, however fast the finger went
const point = (e) => { const a = app.getBoundingClientRect(), x = e.clientX - a.left, y = e.clientY - a.top, fresh = ctx.t - P.t > .3, n = fresh ? 1 : Math.min(20, Math.ceil(Math.hypot(x - P.x, y - P.y) / 12) || 1); for (let i = 1; i <= n; i++) ctx.engine.disturb(P.x + (x - P.x) * (fresh ? 1 : i / n), P.y + (y - P.y) * (fresh ? 1 : i / n), P.down ? 30 : 15, P.down ? 1.7 : .8, ctx.t); P.x = x; P.y = y; P.t = ctx.t; };
app.addEventListener('pointerdown', (e) => { P.down = true; P.t = -9; point(e); ctx.engine.disturb(P.x, P.y, 52, 1.6, ctx.t); }); app.addEventListener('pointermove', point);
for (const n of ['pointerup', 'pointercancel', 'pointerleave']) app.addEventListener(n, () => { P.down = false; });

let last = 0, raf = 0, pokeV = 0; ctx.cost = [];
function loop(now) {
  raf = requestAnimationFrame(loop); if (now - last < 11) return; /* 60 a second is plenty on a fast screen */ const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!screen || !ctx.engine.scene) return; const a = performance.now(); ctx.t += dt; const t = ctx.t, E = ctx.engine;
  // jelly gives way under a finger
  const want = P.down ? 11 : 0; pokeV += ((want - E.poke[2]) * 170 - pokeV * 11) * dt; E.poke[2] += pokeV * dt * ctx.motion; E.poke[0] = P.x; E.poke[1] = P.y;
  const f = ctx.fingerPart; if (f) { f.x = P.x; f.y = P.y; f.base += ((P.down ? 1 : t - P.t < .5 ? .5 : 0) - f.base) * Math.min(1, dt * 6); }
  screen.frame(t, dt); E.draw(t); ctx.cost.push(performance.now() - a); if (ctx.cost.length > 240) ctx.cost.shift();
}
const go = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
document.addEventListener('visibilitychange', go); open(); go();
