// The cell as a picture, and the panel for its parts. The same in every version, so that only the steering differs.
// Adapted from Kin in E2. Style rules start with .pic and .prt.
import { icon } from '../e2-engine/parts.js';
import { fmt, time } from '../shared/util.js';
import * as C from './cell.js';

const MARK = {
  food: '<path d="M0-6.5 6.8 5.5H-6.8Z"/>', code: '<path d="M0-7 7 0 0 7-7 0Z"/>',
  thread: '<path d="M-6.5 2.5C-4-6-1.5-4 0 0S4 6 6.5-2.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
  bag: '<circle r="4.9" fill="none" stroke="currentColor" stroke-width="3.2"/>',
};
/** The mark of a trait: triangle, diamond, wave, ring. Always with its own colour, never by colour alone. */
export const mark = (t, size = 13) => `<svg class="mark ${t}" width="${size}" height="${size}" viewBox="-8 -8 16 16" fill="currentColor" aria-hidden="true">${MARK[t]}</svg>`;
const TRAIT_OF = { food: 'food', meal: 'food', code: 'code', thread: 'thread', bag: 'bag' };
export const per = (n) => (n < 0.995 ? n.toFixed(2) : n < 9.95 ? n.toFixed(1) : fmt(n));
export const pct = (n) => `${Math.round(n * 100)}%`;
export const wait = (game, cost) => { const need = cost - game.state.energy; return need > 0 ? `, in ${time(need / game.rates().energy)}` : ''; };
const x1 = (b) => (1 + b).toFixed(1), lower = (k) => C.PARTS[k].name.toLowerCase();
export const change = (a, b) => (Math.abs(b / a - 1) < 1e-6 ? '' : ` → <span class="${b > a ? 'up' : 'down'}">${per(b)}</span>`);
/** Colours of the traits and shared bits. Put it once in your view: <style>${BASE}</style> */
export const BASE = `
#stage{--food:light-dark(#a4500a,#f2a65a);--code:light-dark(#5a46b8,#b5a8ff);--thread:light-dark(#a02a68,#f58fc0);--bag:light-dark(#00695f,#5fd3c4)}
#stage .food{color:var(--food)}#stage .code{color:var(--code)}#stage .thread{color:var(--thread)}#stage .bag{color:var(--bag)}#stage .up{color:var(--good);font-weight:650}#stage .down{color:var(--bad);font-weight:650}
.pic{position:relative;min-height:0;height:100%;touch-action:manipulation}.pic>svg{position:absolute;inset:0;width:100%;height:100%}
.pic .body{fill:var(--card)}.pic .wall{fill:none;stroke:var(--line);stroke-width:4}.pic .grown{fill:none;stroke:var(--ink);stroke-width:4;stroke-linecap:round}
.pic .bond{fill:none;stroke:currentColor;stroke-width:1.5;opacity:.3}.pic .bond.plain{color:var(--soft);stroke-dasharray:1.5 5}.pic .bond.mine{stroke-width:3;opacity:.95}.pic .bond.new{stroke-width:3;opacity:.95;stroke-dasharray:7 5}.pic .tok.plain{color:var(--soft)}
.pic .part{position:absolute;left:0;top:0;width:58px;height:60px;margin:-30px 0 0 -29px;padding:0;border:0;background:none;display:block;min-height:0}.pic .part:active:not(:disabled){transform:none}
.pic .disc{position:absolute;left:7px;top:0;width:44px;height:44px;border-radius:50%;background:var(--card);border:1.5px solid var(--line);display:grid;place-items:center}
.pic .part[aria-pressed=true]{background:none;color:var(--ink)}.pic .part[aria-pressed=true] .disc{border:3px solid var(--ink)}
.pic .size{z-index:1;position:absolute;right:2px;top:-3px;min-width:19px;height:19px;border-radius:10px;padding:0 4px;background:var(--sunk);border:1.5px solid var(--card);font-size:12.5px;line-height:16px;font-weight:650;text-align:center}.pic .can .size{background:var(--act);color:var(--onact)}
.pic .tag{z-index:1;position:absolute;left:50%;transform:translateX(-50%);bottom:0;display:flex;align-items:center;gap:2px;font-size:12.5px;font-weight:650;line-height:16px;background:var(--card);border-radius:8px;padding:0 4px;white-space:nowrap}.pic .tag .extra{border-bottom:2px solid currentColor;display:grid}
.pic .empty .disc{border:2px dashed var(--act);color:var(--act);font-size:26px;line-height:1}.pic .try .disc{border:3px dashed var(--act)}.pic .lit .disc{box-shadow:0 0 0 4px var(--sunk)}
.prt{display:flex;flex-direction:column;gap:5px;height:100%;min-height:0}.prt .fill{flex:1;min-height:0;line-height:1.26}.prt h3{font-size:16.5px;line-height:1.2;display:flex;align-items:center;gap:7px;flex-wrap:wrap}.prt h3 small{font-weight:400}
.prt .chip{display:inline-flex;align-items:center;gap:3px;font-size:13px;font-weight:650}.prt .tray{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}.prt .tray button{flex-direction:column;gap:0;padding:2px;min-height:44px;font-size:12px;line-height:1.1}.prt .tray button>span{display:flex;align-items:center;gap:2px}
.prt .tray button[aria-pressed=true]{background:var(--card);color:var(--ink);border:3px solid var(--ink);padding:0}.prt .far{border-style:dashed;color:var(--soft)}.prt .do{display:flex;gap:6px}.prt .do button{flex-direction:column;gap:0;line-height:1.15;min-height:46px}.prt .do .main{flex:1}.prt .do small{color:inherit}`;

/** onPick(place) is called when a part or an empty place is tapped.
 *  Returns {draw(then?), frame(real, speed), pick(place|null), selected, light(places)}. Call draw() in update(); `then` is a state from after(), shown as a preview. */
export function picture(box, game, onPick) {
  box.innerHTML = `<div class="pic"><svg aria-hidden="true"><path class="body"/><path class="wall"/><path class="grown" pathLength="1"/><g class="lines"></g><g class="toks"></g></svg><div class="parts"></div></div>`;
  const pic = box.firstElementChild, $ = (q) => pic.querySelector(q), partsEl = $('.parts'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W = 0, H = 0, pos = [], goal = [], list = [], drawn = '', clock = 0, sel = null, lit = [];
  const s = () => game.state;
  function layout(n) {
    const g = 0.74 + 0.26 * Math.min(1, (n - 3) / 5), rx = Math.min(W / 2 - 3, 190) * g, ry = Math.min(H / 2 - 3, rx * 1.12 + 20) * (H < 260 ? 1 : g), a = rx - 32, b = ry - 34, N = 720, pts = [], len = [0];
    for (let i = 0; i <= N; i++) { const t = -Math.PI / 2 + i / N * 2 * Math.PI; pts.push([a * Math.cos(t), b * Math.sin(t)]); if (i) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], (pts[i][1] - pts[i - 1][1]) * (H < 260 ? 1.6 : 1))); }
    goal = Array.from({ length: n }, (_, k) => { const w = len[N] * k / n, p = pts[len.findIndex((l) => l >= w - 1e-9)]; return [p[0] + W / 2, p[1] + H / 2 - 2]; });
    const d = `M${W / 2} ${H / 2 - ry}a${rx} ${ry} 0 0 1 0 ${2 * ry}a${rx} ${ry} 0 0 1 0 ${-2 * ry}Z`; for (const c of ['.body', '.wall', '.grown']) $(c).setAttribute('d', d);
  }
  const mid = (p, q, f) => [(p[0] + q[0]) / 2 * (1 - f) + W / 2 * f, (p[1] + q[1]) / 2 * (1 - f) + H / 2 * f], along = (p, m, q, t) => [(1 - t) ** 2 * p[0] + 2 * t * (1 - t) * m[0] + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * m[1] + t * t * q[1]];
  function draw(then = null) {
    if (W !== pic.clientWidth || H !== pic.clientHeight) { W = pic.clientWidth; H = pic.clientHeight; pos = []; drawn = ''; }
    const st = s(), now = C.inspect(st), next = then && C.inspect(then), n = C.places(st); if (sel != null && sel >= n) sel = null;
    const can = st.parts.map((p, i) => game.choices().find((c) => c.id === `grow:${i}`)?.ok), up = C.nextStage(st), f = up ? Math.max(0, Math.min(1, (st.growth - C.thisStage(st)) / (up - C.thisStage(st)))) : 1; $('.grown').setAttribute('stroke-dasharray', `${f} 2`);
    const key = JSON.stringify([now.map((p) => [p.kind, p.size, p.bonus, p.extra]), next?.map((p) => [p.kind, p.size, p.bonus, p.extra]), can, n, sel, lit, W, H]); if (key === drawn) return; drawn = key;
    layout(n); pos = goal.map((g, i) => (pos[i] && !calm && game.speed ? pos[i] : g));
    partsEl.innerHTML = goal.map((_, i) => { const p = now[i], q = next?.[i], show = q || p, press = `aria-pressed="${sel === i}"`; if (!show) return `<button class="part empty" data-i="${i}" ${press} aria-label="Empty place"><span class="disc">+</span></button>`;
      const trying = q && (p?.kind !== q.kind || p?.extra !== q.extra), m = q && p && Math.abs(q.bonus - p.bonus) > 1e-6 ? `<span class="${q.bonus > p.bonus ? 'up' : 'down'}">${x1(p.bonus)}→${x1(q.bonus)}</span>` : `×${x1(show.bonus)}`, own = C.KINDS[show.kind].traits;
      return `<button class="part ${trying ? 'try' : ''} ${can[i] && !next ? 'can' : ''} ${lit.includes(i) ? 'lit' : ''}" data-i="${i}" ${press} aria-label="${C.PARTS[show.kind].name}, size ${show.size}, ${C.traitsOf(show).map((t) => C.TRAITS[t]).join(' and ')}"><span class="disc">${icon(show.kind, Math.round(23 + 2 * Math.min(show.size, 8)))}</span><span class="size">${show.size}</span><span class="tag">${m[0] === '<' ? '' : C.traitsOf(show).map((t) => (own.includes(t) ? mark(t, 12) : `<span class="extra ${t}">${mark(t, 12)}</span>`)).join('')}${m}</span></button>`; }).join('');
    const old = new Set(then ? C.bonds(st).map((b) => `${b.from}>${b.to}${b.why}`) : []);
    list = C.bonds(then || st).map((b) => ({ ...b, trait: TRAIT_OF[b.why], mine: b.from === sel || b.to === sel, fresh: !!then && !old.has(`${b.from}>${b.to}${b.why}`) }));
    $('.lines').innerHTML = list.map((b) => `<path class="bond ${b.trait || 'plain'} ${b.fresh ? 'new' : b.mine ? 'mine' : ''}"/>`).join('');
    $('.toks').innerHTML = list.map((b) => `<g class="tok ${b.trait || 'plain'}" fill="currentColor">${b.trait ? MARK[b.trait] : '<circle r="2.4"/>'}</g>`).join(''); put(); tokens();
  }
  function put() { [...partsEl.children].forEach((b, i) => { b.style.left = pos[i][0] + 'px'; b.style.top = pos[i][1] + 'px'; }); const paths = $('.lines').children;
    list.forEach((b, i) => { const p = pos[b.from] || goal[b.from] || [W / 2, H / 2], q = pos[b.to] || [W / 2, H / 2], m = mid(p, q, b.trait ? 0.5 : 0.15); Object.assign(b, { p, m, q }); paths[i].setAttribute('d', `M${p[0]} ${p[1]}Q${m[0]} ${m[1]} ${q[0]} ${q[1]}`); }); }
  function tokens() { const toks = $('.toks').children, go = Math.min(1, clock / 0.55), ease = go * go * (3 - 2 * go), beat = Math.max(0, (clock - 0.55) / 0.45);
    list.forEach((b, i) => { if (calm) { toks[i].style.display = 'none'; return; } const [x, y] = along(b.p, b.m, b.q, 0.12 + ease * 0.7); toks[i].setAttribute('transform', `translate(${x} ${y}) scale(${b.trait ? 0.72 : 1})`); toks[i].style.opacity = go < 0.08 || go >= 1 ? 0 : b.mine || b.fresh ? 1 : 0.7; });
    if (!calm) for (const d of partsEl.querySelectorAll('.part:not(.empty) .disc')) d.style.transform = `scale(${1 + 0.1 * Math.sin(Math.min(1, beat * 2.2) * Math.PI)})`; }
  partsEl.onclick = (e) => { const b = e.target.closest('.part'); if (b) onPick(+b.dataset.i); };
  return { draw, light(places) { lit = places; drawn = ''; }, pick(i) { sel = i; drawn = ''; }, get selected() { return sel; }, where: (i) => pos[i],
    frame(real, speed = 1) { let moving = false; pos.forEach((p, i) => { const g = goal[i], dx = g[0] - p[0], dy = g[1] - p[1]; if (Math.abs(dx) + Math.abs(dy) > 0.3) { const f = Math.min(1, real * 7) || 1; pos[i] = [p[0] + dx * f, p[1] + dy * f]; moving = true; } }); if (moving) put(); if (calm) return; clock = (clock + real / (speed >= 60 ? 1.7 : speed >= 10 ? 2.3 : 3.2)) % 1; tokens(); } };
}

/** The panel for one place: what the part does, grow it, or choose who moves in or takes over. Needs about 180 px of height at 336 px width.
 *  preview(then|null) is called when the player tries somebody on. Returns {draw(place)}; done(id) is called after a purchase. */
export function partsPanel(box, game, preview, done) {
  box.innerHTML = '<div class="prt"></div>'; const el = box.firstElementChild; let at = null, kind = null, tray = false, want = null, shown = '';
  const chips = (p) => C.traitsOf(p).map((t) => `<span class="chip ${t}">${mark(t)}${C.TRAITS[t]}</span>`).join(''), opt = (id) => game.choices().find((c) => c.id === id), id = () => (want ? (game.state.parts[at] ? `swap:${at}:${want}` : `add:${want}`) : null);
  const show = () => preview(tray && id() ? C.after(game.state, id()) : null);
  function draw(i) {
    if (i !== at || kind !== game.state.parts[i]?.kind) { at = i; kind = game.state.parts[i]?.kind; tray = !kind; want = null; show(); } const s = game.state, p = s.parts[at]; if (!p) tray = true; let html = '';
    if (tray) { const kinds = p ? C.PART_IDS.filter((k) => k !== p.kind && C.related(s, p, { kind: k })) : C.PART_IDS, c = want && opt(id()), then = want && C.after(s, id()), r = C.rates(s), q = then && C.rates(then);
      const info = !want ? `<p>${p ? `<b>Who takes over from the ${lower(p.kind)}?</b> ${s.genes.loose ? 'Anyone can.' : 'Only relatives can: parts that share a trait.'} The newcomer keeps size ${p.size}.` : '<b>Who moves in?</b> Tap one to see what it does to the others.'}</p>`
        : `<h3>${C.PARTS[want].name} ${chips({ kind: want })}</h3><p>${C.textOf(want)}.</p>${q ? `<p><small>Energy ${per(r.energy)}${change(r.energy, q.energy)}/s. Growth ${per(r.growth)}${change(r.growth, q.growth)}/s.</small></p>` : `<p><small>Turns up at stage ${C.KINDS[want].from + 1}, or in somebody's catch.</small></p>`}`;
      html = `<div class="tray" ${p ? `style="grid-template-columns:repeat(${Math.max(4, kinds.length)},1fr)"` : ''}>${kinds.map((k) => `<button data-k="${k}" class="${C.known(s, k) ? '' : 'far'}" aria-pressed="${want === k}" aria-label="${C.PARTS[k].name}"><span>${icon(k, 24)}${C.KINDS[k].traits.map((t) => mark(t, 12)).join('')}</span>${C.known(s, k) ? (C.KINDS[k].makes[0] ? (C.KINDS[k].makes[1] ? 'both' : 'energy') : 'growth') : `stage ${C.KINDS[k].from + 1}`}</button>`).join('')}</div><div class="fill">${info}</div>
        <div class="do">${p ? '<button data-do="back">Back</button>' : ''}${c ? `<button class="main ${c.ok ? 'go' : ''}" data-do="yes" ${c.ok ? '' : 'disabled'}><b>${p ? `${C.PARTS[p.kind].name} out, ${lower(want)} in` : 'Put it to work'}</b><small>${C.known(s, want) ? `${fmt(c.cost)} energy${wait(game, c.cost)}` : 'Not yet'}</small></button>` : ''}</div>`;
    } else { const me = C.inspect(s)[at], c = opt(`grow:${at}`), r = C.rates(s), q = C.rates(C.after(s, c.id)), all = C.bonds(s), from = {}; for (const b of all) if (b.to === at) { const k = s.parts[b.from].kind; from[k] = (from[k] || 0) + b.plus; } const gives = all.filter((b) => b.from === at).reduce((n, b) => n + b.plus, 0);
      const add = [[q.energy - r.energy, 'energy'], [q.growth - r.growth, 'growth']].filter(([v]) => v > 1e-9);
      html = `<div class="fill"><h3>${C.PARTS[p.kind].name} <small>size ${p.size}</small> ${chips(p)}</h3><p>${C.textOf(p.kind)}.</p><p>${me.bonus ? `<b>Gets +${pct(me.bonus)}</b> ${Object.entries(from).sort((x, y) => y[1] - x[1]).map(([k]) => icon(k, 18)).join('')} ` : 'Gets nothing from the others. '}${gives ? `<b>Gives +${pct(gives)}</b>. ` : ''}${me.favoured ? `Likes it here: +${pct(C.place(s).favour)}.` : ''}</p></div>
        <div class="do"><button class="main ${c.ok ? 'go' : ''}" data-do="grow" ${c.ok ? '' : 'disabled'}><b>Grow to size ${p.size + 1}${add.length ? `, +${per(add[0][0])} ${add[0][1]}/s` : ''}</b><small>${fmt(c.cost)} energy${wait(game, c.cost)}</small></button><button data-do="swap"><b>Swap</b></button></div>`; }
    if (html !== shown) { shown = html; const f = document.activeElement?.closest?.('.prt [data-k],.prt [data-do]'), q = f && (f.dataset.k ? `[data-k="${f.dataset.k}"]` : `[data-do="${f.dataset.do}"]`); el.innerHTML = html; if (q) el.querySelector(q)?.focus({ preventScroll: true }); }
  }
  el.onclick = (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.k) want = b.dataset.k; else if (b.dataset.do === 'back') { tray = false; want = null; } else if (b.dataset.do === 'swap') { tray = true; want = null; }
    else { const cid = b.dataset.do === 'grow' ? `grow:${at}` : id(); want = null; tray = false; preview(null); game.choose(cid); done?.(cid); } show(); draw(at); };
  return { draw };
}
