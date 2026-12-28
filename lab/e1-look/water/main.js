// Sunlit water: three screens in one sea. This file holds the words, the buttons and the clock.
import { Stage, GLASS, SHADE } from './gl.js';
import { Sheet, pebble } from './relief.js';
import { Cell, PARTS } from './cell.js';
import { Creature, PARTS as BODY } from './creature.js';
import { Tree, NODES } from './tree.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)'), phone = $('#phone'), canvas = $('#water');
const TINT = { rose: [.36, .055, .17], amber: [.34, .15, .025], cobalt: [.045, .13, .36], shade: [.012, .13, .145], violet: [.20, .07, .30], fern: [.03, .21, .10], gold: [1, .70, .16], hollow: [.03, .16, .20] };
const SCREENS = ['cell', 'creature', 'tree'];
let at = -1, W = 0, H = 0, now = 0, screen = '', stage, ui, cell, being, tree, last = 0, slabs = [], arts = [], raf = 0, fr = 0, costs = [];

// ------------------------------------------------------------- the words
const SHOP = [
  { id: 'lysosome', name: 'Lysosome', price: 4100, show: '4.1k', line: 'Eats the leftovers. Somebody has to.', tint: 'rose' },
  { id: 'golgi', name: 'Golgi body', price: 9800, show: '9.8k', line: 'Packs things. Ships things. Asks for nothing.', tint: 'amber' },
  { id: 'centriole', name: 'Centriole', price: 31000, show: '31k', line: 'Pulls the cell apart when it is time. Relax.', tint: 'cobalt' }];
$('.shop').innerHTML = SHOP.map((p) => `<button class="item" data-part="${p.id}" data-glass="${p.tint}"><i data-art="${p.id}"></i><span><b>${p.name}</b>${p.line}</span><span class="price" data-glass="gold" data-in="${p.id}">${p.show}</span></button>`).join('');
const TABS = [
  ['cell', 'Cells', '<path d="M3 14C2 6 9 2 15 3s11 4 10 11-7 10-13 9S4 20 3 14Z"/><circle cx="11" cy="12" r="4"/><path d="M18 8l3 1M17 18l4-2"/>'],
  ['creature', 'Creature', '<path d="M3 13C6 6 14 5 20 12l6-5-1 6 1 6-6-4C14 21 6 20 3 13Z"/><circle cx="9.5" cy="11.5" r="1.6"/><path d="M4 14l5 2"/>'],
  ['tree', 'Science', '<path d="M14 24v-8M14 16C8 16 6 12 6 8M14 16c6 0 8-4 8-8"/><circle cx="6" cy="5" r="3"/><circle cx="22" cy="5" r="3"/><circle cx="14" cy="7" r="3"/>'],
  ['upgrades', 'Upgrades', '<path d="M14 24C5 24 3 17 4 12c6 0 9 3 10 8 1-8 4-11 10-13 1 9-1 17-10 17Z"/>'],
  ['goals', 'Goals', '<path d="M14 3l3.2 6.8 7.3.8-5.4 5 1.5 7.3L14 19.200l-6.600 3.700 1.500-7.300-5.400-5 7.300-.8Z"/>']];
$('nav').innerHTML = TABS.map(([id, n, d]) => `<button data-tab="${id}"><svg viewBox="0 0 28 26" aria-hidden="true">${d}</svg>${n}</button>`).join('');
{ // growth: a wave that the light has run along for 64%
  const N = 60, p = (n) => Array.from({ length: n + 1 }, (_, i) => `${(i / N * 160).toFixed(1)} ${(7 + Math.sin(i * .62) * 3.2).toFixed(1)}`).join('L');
  $('.wave').innerHTML = `<svg viewBox="0 0 160 14" preserveAspectRatio="none"><path d="M${p(N)}" fill="none" stroke="#04302f" stroke-opacity=".32" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="M${p(Math.round(N * .64))}" fill="none" stroke="#04302f" stroke-width="5.500" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
const MUTATIONS = [
  { id: 'teeth', name: 'Second row of teeth', line: 'Rivals think twice.', tint: 'rose' },
  { id: 'skin', name: 'Thicker skin', line: 'Warmth stays in, opinions stay out.', tint: 'amber' },
  { id: 'eyes', name: 'Better night eyes', line: 'Hunts while others sleep.', tint: 'violet' }];
$('.choose').innerHTML = MUTATIONS.map((m) => `<button class="card" data-mut="${m.id}" data-glass="${m.tint}" aria-pressed="false"><i data-art="m_${m.id}"></i><b>${m.name}</b><span>${m.line}</span></button>`).join('');
const YES = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.500" fill="#ffd35c"/><path d="M4.400 8.300l2.500 2.500 4.700-5.400" stroke="#04302f"/></svg>', NO = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.600" stroke="#ffb7a0" stroke-dasharray="3 2.200"/><path d="M5.500 5.500l5 5m0-5l-5 5" stroke="#ffb7a0"/></svg>';
function habitat() { const teeth = being?.mut === 'teeth'; $('.habitat ul').innerHTML = [['Climate', 1], ['Food', 1], ['Rivals', teeth]].map(([n, ok]) => `<li class="${ok ? 'met' : 'not'}">${ok ? YES : NO}<span>${n}<small>${ok ? 'met' : 'not met'}</small></span></li>`).join(''); }
// science
$('#tree .scene').innerHTML = Object.entries(NODES).map(([k, n]) => `<button data-node="${k}"><span class="name">${n.name}</span></button><i class="tag" data-tag="${k}"></i>`).join('') + '<i class="or">or</i>';
const WORD = { owned: 'known', buy: 'can be bought', reach: 'not enough insight', locked: 'locked', gone: 'washed away' };
function science() {
  if (!tree) return; const box = $('#tree .scene'); $('#insight').textContent = tree.insight;
  for (const b of $$('[data-node]', box)) { const k = b.dataset.node, n = NODES[k], s = tree.state(k), tag = $(`[data-tag=${k}]`, box), wd = n.big ? 100 : Math.min(76, tree.R * 2 + 26); b.className = s; b.style.cssText = `left:${n.x - 8}px;top:${n.y - n.r - 5}px;width:${wd}px;height:${n.r + 5 + tree.label(n) + 8}px`; b.setAttribute('aria-label', `${n.name}, ${WORD[s]}`); b.setAttribute('aria-pressed', k === tree.sel);
    const show = s === 'buy' || s === 'reach'; tag.hidden = !show; tag.textContent = n.price; if (show) { tag.dataset.glass = 'gold'; tag.dataset.need = n.price; tag.style.cssText = `left:${n.x - 8 + n.r * .86}px;top:${n.y - n.r * .92}px`; tag.classList.toggle('short', s === 'reach'); } else delete tag.dataset.glass; }
  const a = NODES.stories, c = NODES.counting, or = $('.or', box); or.hidden = tree.gone.size > 0; or.style.cssText = `left:${(a.x + c.x) / 2 - 8}px;top:${(a.y + c.y) / 2}px`;
  const n = NODES[tree.sel], s = tree.state(tree.sel), need = (n.needs || []).filter((q) => !tree.have.has(q)).map((q) => NODES[q].name), other = n.fork && NODES[n.fork].name;
  const note = s === 'locked' ? `Needs ${need.join(n.any ? ' or ' : ' and ')}.` : s === 'gone' ? 'The tide took it. You chose the other.' : n.fork && s !== 'owned' ? `${n.name} or ${other}. The tide takes the one you leave.` : '';
  $('.panel').innerHTML = `<div><b>${n.name}</b><p>${n.line}</p>${note ? `<p class="note">${note}</p>` : ''}</div>` + (s === 'buy' ? `<button class="learn" data-learn data-glass="gold"><b>${n.price}</b>Learn</button>` : s === 'owned' ? '<span class="state"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>Known</span>' : s === 'reach' ? `<span class="learn short" data-glass="gold" data-need="${n.price}"><b>${n.price}</b>Learn</span>` : s === 'gone' ? '<span class="state off"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8q5-5 10 0t10 0M2 15q5-5 10 0t10 0"/></svg>Gone</span>' : '<span class="state off"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11h14v9H5ZM8 11V8a4 4 0 0 1 8 0v3"/></svg>Locked</span>');
}
let energy = 12400, seated = null;
const short = (n) => n < 1000 ? `${Math.floor(n)}` : `${(Math.floor(n / 100) / 10).toFixed(n < 1e5 ? 1 : 0)}k`;
function say(id, name, line) { const p = $(`#${id} .say`); p.firstChild.textContent = name; p.lastChild.textContent = line; }

// ------------------------------------------------------------- buttons made of sea glass
function measure() { try { cut(); } catch { ui.clear(); cut(); } } // a full sheet is wiped and cut again
function cut() {
  const box = phone.getBoundingClientRect(); if (!stage) return;
  slabs = $$('[data-glass]').map((e) => { const r = e.getBoundingClientRect(); if (!r.width) return null; const w = Math.round(r.width), h = Math.round(r.height), key = `${w}x${h}:${(r.top | 0) % 5}`;
    if (!ui.map[key]) { const seed = w * 7 + h * 13 + (r.top | 0); ui.add(key, { w, h, res: 2, inflate: Math.min(11, h * .22), scales: [[1, .75], [.35, .4]], soft: 1.2, color: (g) => { pebble(g, w, h, seed); g.fillStyle = '#fff'; g.fill(); } }); }
    return { e, key, x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, w, h, tint: e.dataset.glass, press: e._press ||= { x: 0, v: 0, down: false } }; }).filter(Boolean);
  arts = $$(`#${screen} [data-art]`); for (const a of arts) { const r = a.parentElement.getBoundingClientRect(); const card = a.parentElement.matches('.card'); a._at = r.width ? [r.left - box.left + (card ? r.width / 2 : 30), r.top - box.top + (card ? 27 : r.height / 2), a.closest('[data-glass]')] : null; }
}
function drawGlass(dt) {
  for (const s of slabs) {
    const p = s.press; for (let n = Math.ceil(dt * 120), h = dt / n; n-- > 0;) { p.v += (((p.down ? 1 : 0) - p.x) * 420 - p.v * 24) * h; p.x += p.v * h; } const k = 1 - p.x * .035, own = s.e.parentElement.closest('[data-glass]'), host = own ? own._press.x : 0, y = s.y + p.x * 1.5 + host * 1.5;
    const o = { s: k * (1 - host * .035), mat: GLASS, col: TINT[s.tint], fog: .16, flash: p.x * .5, sel: s.e.matches('.on,[aria-pressed=true]') ? 1 : 0 };
    if (s.tint === 'gold') { const id = s.e.dataset.in, it = SHOP.find((q) => q.id === id), need = +s.e.dataset.need; let full = it ? Math.min(1, energy / it.price) : need ? Math.min(1, tree.insight / need) : 1;
      if (it && it.id === seated) { o.col = TINT.hollow; stage.put(ui.map[s.key], s.x, y, o); continue; } if (full < 1) { full = Math.min(.8, full); o.col = TINT.hollow; stage.put(ui.map[s.key], s.x, y, o); const sp = ui.map[s.key]; // not enough yet: the glass is filling up
        const top = 1 - full; stage.use(sp.sheet); const w = sp.w / 2 * .9, h = sp.h * .84, n = 8, c = { col: s.h < 30 ? [.25, .125, .015] : [.40, .21, .03], flash: 0, sel: 0, lod: 0, fog: .2, mat: GLASS, ex: 0 }, i0 = stage.nv; for (let i = 0; i <= n; i++) { const u = i / n, wv = Math.sin(now * 2 + u * 7) * 1.6; stage.vert(s.x + (u * 2 - 1) * w, y - h / 2 + h * top + wv, sp.u0 + u * sp.w * sp.du, sp.v0 + top * sp.h * sp.dv, c, .95); stage.vert(s.x + (u * 2 - 1) * w, y + h / 2, sp.u0 + u * sp.w * sp.du, sp.v0 + sp.h * sp.dv, c, .95); if (i) { const q = i0 + i * 2; stage.tri(q - 2, q, q - 1); stage.tri(q, q + 1, q - 1); } } continue; }
      o.fog = .10; o.flash += .06 + .08 * Math.sin(now * 2 + s.y); }
    stage.put(ui.map[s.key], s.x, y, o);
  }
}

// ------------------------------------------------------------- frame
function layout() {
  const r = phone.getBoundingClientRect(); W = Math.round(r.width); H = Math.round(r.height); if (!W || !stage) return;
  stage.resize(W, H, Math.min(sharp, devicePixelRatio || 1)); ui.clear();
  const box = $('#cell .scene').getBoundingClientRect(); if (box.height) { const s = Math.min(W / 384, (box.height + 14) / 270), k = Math.min(1.16, Math.max(1, box.height / 270 / s)), y = box.top - r.top + box.height * (k > 1 ? .46 : .5); cell.place(W * .525, y, s, k); stage.fit = [.66, .7, .525, y / H + .1 * s]; cell.floor = $('.shop').getBoundingClientRect().top - r.top; hits('cell', PARTS, (k) => { const o = cell.P(PARTS[k].x, PARTS[k].y); return [o[0], o[1] - (box.top - r.top), Math.max(46, PARTS[k].r * 2 * s)]; }); }
  const bx = $('#creature .scene').getBoundingClientRect(); if (bx.height && being) { const s = Math.min(W / 402, bx.height / 222, 1.12); being.top = bx.top - r.top; being.floor = bx.bottom - r.top - 20; being.place(W * .47, bx.top - r.top + Math.min(bx.height * .54, bx.height - 104 * s) + 2 * s, s); being.update(0); stage.fit = [.3, being.floor / H, .5, .5]; stage.begin(); being.draw(); hits('creature', BODY, (k) => { const p = being.pos[k]; return [p[0] + 8, p[1] - (bx.top - r.top), { lure: 54, jaws: 92 * s, eyes: 78 * s, gills: 54, fins: 62, tail: 84 * s }[k]]; }); }
  if (screen === 'tree' && tree) { const top = $('.panel').getBoundingClientRect().top - r.top, key = `${W}x${H}:${Math.round(top)}`; if (tree.key !== key) { tree.key = key; tree.place(W, H, 0, top); } science(); }
  measure();
}
function hits(id, parts, at) { const e = $(`[data-hits=${id}]`); if (!e.children.length) e.innerHTML = Object.entries(parts).map(([k, p]) => `<button data-hit="${k}" aria-label="${p.name}"></button>`).join(''); for (const b of e.children) { const [x, y, d] = at(b.dataset.hit); b.style.cssText = `left:${x - 8}px;top:${y}px;width:${d}px;height:${d}px`; } }
function frame(ms) {
  raf = requestAnimationFrame(frame); const t0 = performance.now(), dt = Math.min(.1, (ms - last) / 1000 || .016); last = ms; if (!W) return; tick(dt); costs[fr++ % 240] = performance.now() - t0; pace(ms);
}
const dusk = (m, col) => stage.put(m.dusk, W / 2, H - 40, { sx: W / 8 * 1.1, sy: .86, mat: SHADE, col }); // the shade the tabs live in
// a phone that can't keep up gets a slightly softer picture instead of a slow one
let sharp = 2, since = 0, count = 0;
function pace(ms) { if (!since) { since = ms; return; } if (++count < 90) return; const each = (ms - since) / count; since = ms; count = 0; if (each > 23 && each < 70 && sharp > 1.4) { sharp -= .3; layout(); } }
function tick(dt) {
  now += dt; energy += dt * 86; stage.begin(); const goal = SCREENS.indexOf(screen); if (at < 0 || still.matches) at = goal; else at += Math.max(-dt * 3.2, Math.min(dt * 3.2, goal - at)); // from one screen to the next we swim through the water between them
  if (screen === 'cell') { stage.fog = [.1, .5, .45]; cell.update(dt); cell.water(W, H, cell.floor); cell.draw(); stage.put(cell.m.glow, W / 2, cell.floor - 20, { sx: W / 52, sy: 1.75, mat: SHADE, col: [.004, .115, .145], alpha: .96 }); dusk(cell.m, [.004, .085, .115]); drawGlass(dt); for (const a of arts) if (a._at) { const p = a._at[2]._press.x; stage.put(cell.m[a.dataset.art], a._at[0], a._at[1] + Math.sin(now * 1.3 + a._at[1]) * 1.6 - p * 3, { s: .73 + p * .1, rot: Math.sin(now * .7 + a._at[1]) * .09, flash: p, alpha: seated === a.dataset.art ? .25 : 1 }); } }
  if (screen === 'creature') { const h = stage.ghost; h[0] = being.X / W; h[1] = (being.floor + 12) / H; h[2] = .30 * being.s; h[3] = .018; stage.fog = [.12, .62, .62]; being.update(dt); being.water(W, H, being.floor); being.weeds(W, being.floor, false); being.draw(); being.weeds(W, being.floor, true); dusk(being.m, [.004, .105, .125]); drawGlass(dt);
    for (const a of arts) if (a._at) { const p = a._at[2]._press.x, on = being.mut === a.dataset.art.slice(2); stage.put(being.m[a.dataset.art], a._at[0], a._at[1] + Math.sin(now * 1.3 + a._at[0]) * 1.4 - p * 3, { s: .92 + p * .08 + (on ? .1 : 0), rot: Math.sin(now * .7 + a._at[0]) * .04, flash: p * .5 + (on ? .25 : 0) }); } }
  if (screen === 'tree') { tree.update(dt); const u = (now * .035 + .25) % 1, g = stage.ghost; g[0] = W * (1.35 - u * 1.75); g[1] = H * (.42 - .15 * Math.sin(u * 3)); g[2] = .16 - .28 * Math.sin(u * 5); g[3] = .68; tree.draw(); dusk(tree.S.map, [.004, .125, .14]); drawGlass(dt); }
  stage.draw(now, at, Math.max(0, 1 - Math.abs(goal - at) * 1.8));
}
let shown = '';
setInterval(() => { const s = short(energy); if (s !== shown && screen === 'cell') { shown = $('#energy').textContent = s; for (const p of SHOP) { const b = $(`[data-part=${p.id}]`), no = energy < p.price; b.classList.toggle('short', no); b.setAttribute('aria-label', `${p.name}, ${p.show}${no ? ', not enough energy yet' : ''}. ${p.line}`); } } }, 150);

// ------------------------------------------------------------- touch
phone.addEventListener('pointerdown', (e) => { const g = e.target.closest('button[data-glass]'); if (g) g._press && (g._press.down = true); });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) phone.addEventListener(ev, () => { for (const s of slabs) s.press.down = false; });
phone.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b || (!stage && !b.dataset.tab)) return; if (b._press) b._press.v += 9;
  if (b.dataset.tab) { if (SCREENS.includes(b.dataset.tab)) location.hash = b.dataset.tab; else toast('Still just water down here.'); }
  if (b.dataset.hit && screen === 'cell') { const k = b.dataset.hit; if (k === 'empty' && seated) { const p = SHOP.find((q) => q.id === seated); say('cell', p.name, p.line); } else say('cell', PARTS[k].name, PARTS[k].line); cell.touch(k); }
  if (b.dataset.hit && screen === 'creature') { const k = b.dataset.hit; say('creature', BODY[k].name, BODY[k].line); being.touch(k); }
  if (b.dataset.mut) { const m = MUTATIONS.find((q) => q.id === b.dataset.mut), same = being.mut === m.id; being.mut = same ? null : m.id; being.mutA = 0; for (const c of $$('.card')) c.setAttribute('aria-pressed', c === b && !same); habitat(); say('creature', m.name, m.line); if (m.id === 'teeth') being.openV = 8; if (m.id === 'eyes') being.want = [0, .1]; }
  if (b.dataset.node) { tree.sel = b.dataset.node; science(); measure(); }
  if ('learn' in b.dataset && tree.state(tree.sel) === 'buy') { tree.buy(tree.sel); science(); measure(); }
  if (b.dataset.part) { const p = SHOP.find((q) => q.id === b.dataset.part); if (seated) { say('cell', p.name, seated === p.id ? 'Moved in. Already complaining about the neighbours.' : 'No empty place left. Divide first.'); } else if (energy < p.price) { say('cell', p.name, 'Not enough energy yet. The glass is filling.'); } else { energy -= p.price; seated = p.id; cell.seat(p.id); cell.sel = 'empty'; say('cell', p.name, p.line); const tag = b.querySelector('.price'); tag.textContent = 'Moved in'; tag.classList.add('in'); measure(); } }
  if (still.matches) tick(.016);
});
let tt; function toast(s) { const t = $('#toast'); t.textContent = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1600); }

function open() {
  const s = SCREENS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'cell'; if (s === screen) return; screen = s;
  for (const id of SCREENS) $('#' + id).hidden = id !== s; for (const b of $$('nav button')) b.dataset.tab === s ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); if (s === 'creature' && stage && !being) { being = new Creature(stage); being.place(200, 300, 1); for (let i = 0; i < 40; i++) being.update(.05); } if (s === 'tree' && stage && !tree) { tree = new Tree(stage); tree.insight = 37; science(); } layout(); if (still.matches && stage) tick(.016);
}
say('cell', PARTS.mitoA.name, PARTS.mitoA.line); say('creature', BODY.jaws.name, BODY.jaws.line); habitat();
try { stage = new Stage(canvas); ui = new Sheet(stage, 1024, 2048); cell = new Cell(stage); cell.place(200, 300, 1); cell.warm(); } catch (e) { console.error(e); stage = null; phone.classList.add('plain'); phone.insertAdjacentHTML('beforeend', '<p class="sorry">This look is drawn with WebGL 2, and this browser does not offer it.</p>'); }
canvas.addEventListener('webglcontextlost', (e) => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => location.reload());
addEventListener('hashchange', open); open();
new ResizeObserver(() => { layout(); if (still.matches) tick(.016); }).observe(phone); document.fonts?.ready.then(measure);
const run = () => { cancelAnimationFrame(raf); if (!stage || document.hidden) return; if (still.matches) tick(.04); else { last = performance.now(); raf = requestAnimationFrame(frame); } };
document.addEventListener('visibilitychange', run); still.addEventListener('change', run); run();
// for the tests
window.__w = { costs, get cell() { return cell; }, get being() { return being; }, get tree() { return tree; }, stage, tick, get energy() { return energy; }, get now() { return now; } };
