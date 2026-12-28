// Fits the coarse grid to the screen, runs the clock, and lays invisible buttons over the picture.
import * as G from './gfx.js';
import * as cell from './cell.js';
import * as creature from './creature.js';
import * as tree from './tree.js';
import { note } from './world.js';
const SCREENS = { cell, creature, tree }, GOES = { 'tab-cells': 'cell', 'tab-creature': 'creature', 'tab-science': 'tree' };
const SOON = { 'tab-upgrades': ['Upgrades', 'Still buried. Bring a small brush.'], 'tab-goals': ['Goals', 'One flag, no pole. We are working on it.'] };
const phone = document.querySelector('#phone'), canvas = document.querySelector('canvas'), keys = document.querySelector('#keys'), said = document.querySelector('#said');
const ctx = canvas.getContext('2d', { alpha: false }), calm = matchMedia('(prefers-reduced-motion: reduce)');
const state = Object.fromEntries(Object.entries(SCREENS).map(([k, s]) => [k, s.create()]));
let name = 'cell', image, out, unit = 3, t = 10, last = 0, raf = 0, hits = [], synced = -1, old = null, swap = 0;

function fit() {
  // One art pixel is a whole number of device pixels, as close to 3 CSS pixels as that allows.
  const dpr = devicePixelRatio || 1, w = Math.min(innerWidth, 430), h = innerWidth > 430 ? Math.min(innerHeight, 932) : innerHeight, p = Math.max(1, Math.round(3 * dpr)); unit = p / dpr;
  phone.style.cssText = `width:${w}px;height:${h}px;left:${Math.round((innerWidth - w) / 2 * dpr) / dpr}px;top:${Math.round((innerHeight - h) / 2 * dpr) / dpr}px`;
  G.resize(Math.ceil(w / unit - 0.02), Math.ceil(h / unit - 0.02)); canvas.width = G.W; canvas.height = G.H; canvas.style.width = `${G.W}px`; canvas.style.height = `${G.H}px`; canvas.style.transform = `scale(${unit})`; // A transform is exact where a fractional CSS width would be rounded.
  image = ctx.createImageData(G.W, G.H); out = new Uint32Array(image.data.buffer); old = null; synced = -1; wake();
}
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function paint(dt) {
  hits = SCREENS[name].draw(state[name], t, dt, calm.matches);
  if (old) { swap += dt / 0.45; if (swap >= 1.4) old = null; else for (let y = 0, k = 0; y < G.H; y++) for (let x = 0; x < G.W; x++, k++) if (swap - (1 - y / G.H) * 0.4 < (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16) G.P[k] = old[k]; } // Screens dissolve through a dither, from the ground up.
  G.flush(out); ctx.putImageData(image, 0, 0);
  if (synced < 0 || t - synced > 0.4) sync();
}
function sync() {
  synced = t; const seen = new Set();
  hits.forEach((h, k) => {
    seen.add(h.id); let b = keys.querySelector(`[data-id="${h.id}"]`); if (!b) { b = document.createElement('button'); b.type = 'button'; b.dataset.id = h.id; }
    if (keys.children[k] !== b) keys.insertBefore(b, keys.children[k] || null);
    const w = Math.max(15, h.w), hh = Math.max(15, h.h), x = Math.max(0, Math.min(G.W - w, h.x - (w - h.w) / 2)), y = h.y - (hh - h.h) / 2, box = [x, y, w, hh].map((v) => Math.round(v * unit));
    if (b.dataset.box !== String(box)) { b.dataset.box = box; b.style.cssText = `left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px`; }
    if (b.getAttribute('aria-label') !== h.name) b.setAttribute('aria-label', h.name);
    if (h.on !== undefined && b.getAttribute('aria-pressed') !== String(h.on)) b.setAttribute('aria-pressed', h.on);
    if (b.getAttribute('aria-disabled') !== String(!!h.off)) b.setAttribute('aria-disabled', !!h.off);
  });
  for (const b of [...keys.children]) if (!seen.has(b.dataset.id)) b.remove();
  const line = (state[name].said || []).join(': '); if (said.textContent !== line) said.textContent = line;
}
function frame(now) {
  raf = requestAnimationFrame(frame); if (now - last < 31) return; // Thirty pictures a second is plenty for pixels.
  const dt = Math.min(0.1, (now - last) / 1000); last = now; t += dt; paint(dt);
}
function wake() { cancelAnimationFrame(raf); if (document.hidden) return; if (calm.matches) { paint(1); sync(); } else { last = performance.now() - 40; raf = requestAnimationFrame(frame); } }
function go(next) { if (!SCREENS[next] || next === name) return; old = calm.matches ? null : G.P.slice(); swap = 0; name = next; synced = -1; note.until = 0; wake(); }
keys.addEventListener('click', (e) => {
  const id = e.target.closest('button')?.dataset.id; if (!id) return;
  if (GOES[id]) { location.hash = GOES[id]; return; }
  if (SOON[id]) { [note.title, note.body] = SOON[id]; note.until = t + 3; } else { note.until = 0; SCREENS[name].tap(state[name], id, t); }
  synced = -1; if (calm.matches) { paint(0.03); t += 6; paint(0.03); sync(); }
});
addEventListener('hashchange', () => go(location.hash.slice(1) || 'cell'));
addEventListener('resize', fit); document.addEventListener('visibilitychange', wake); calm.addEventListener('change', wake);
if (SCREENS[location.hash.slice(1)]) name = location.hash.slice(1);
fit();
