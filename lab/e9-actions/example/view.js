// The least screen that shows everything. The real versions should do much better.
import { fmt } from '../../shared/util.js';
import * as C from '../cell.js';
import { BASE, picture, partsPanel, per, mark, pct } from '../picture.js';

const CSS = `${BASE}
.v-example{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr) auto 200px;gap:6px}.v-example .top{display:flex;justify-content:space-between;line-height:1.2}
.v-example .acts{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}.v-example .acts button{flex-direction:column;gap:0;font-size:13px;line-height:1.15;padding:2px}
.v-example .res{display:grid;gap:4px;align-content:start}.v-example .res button{justify-content:flex-start;text-align:left;font-size:13px;line-height:1.15;min-height:44px}`;

export function mount(stage, game) {
  stage.innerHTML = `<style>${CSS}</style><div class="v-example"><div class="top"></div><div class="cell"></div><div class="acts"></div><div class="panel"></div></div>`;
  const $ = (q) => stage.querySelector(q), s = () => game.state; let then = null, seen = '';
  const pic = picture($('.cell'), game, (i) => { const n = s().parts.length; pic.pick(i > n ? n : i); update(); });
  const parts = document.createElement('div'); parts.style.height = '100%'; const panel = partsPanel(parts, game, (t) => { then = t; pic.draw(then); }, () => {});
  function update() {
    const st = s(), r = game.rates(), me = C.IDENTITIES[C.identity(st)], next = C.nextStage(st);
    $('.top').innerHTML = `<div><b>${fmt(st.energy)}</b> energy<small> +${per(r.energy)}/s</small><br><small><b>${me.name}</b>, ${C.place(st).name.toLowerCase()}</small></div><div><b>${fmt(st.growth)}</b>${next ? ` of ${fmt(next)}` : ''} growth<small> +${per(r.growth)}/s</small><br><small>${st.body ? `${C.SEASONS[st.body.season].name}, copes ${pct(C.coping(st))}` : C.obstacle(st) ? `${C.obstacle(st).name} ${pct(st.block)}` : ''}</small></div>`;
    const acts = game.choices().filter((c) => c.kind === 'steer').map((c) => { const a = c.action; return `<button data-c="${c.id}" ${c.ok ? '' : 'disabled'} aria-pressed="${st.steer.doing === a}"><b>${mark(C.ACTIONS[a].trait)} ${c.name}</b><small>${a === 'store' ? `${st.pot.toFixed(0)}/${C.room(st).toFixed(0)}` : pct(st.work[a])}</small></button>`; }).join('');
    if ($('.acts').innerHTML !== acts) $('.acts').innerHTML = acts;
    if (pic.selected == null) { const w = st.waiting[0], o = [...(w ? C.options(st, 0) : []), ...C.potChoices(st)].slice(0, 4), html = `<div class="res"><b>${w ? w.name || w.what : 'Nothing waiting'}</b>${o.map((x) => `<button data-c="${x.id}" ${x.ok ? '' : 'disabled'}><span><b>${x.name}</b><br><small>${x.text}</small></span></button>`).join('')}</div>`; if (html !== seen || parts.isConnected) { seen = html; $('.panel').innerHTML = html; } }
    else { if (!parts.isConnected) { $('.panel').replaceChildren(parts); seen = ''; } panel.draw(pic.selected); }
    pic.draw(then);
  }
  stage.onclick = (e) => { const b = e.target.closest('[data-c]'); if (b && !b.disabled) { game.choose(b.dataset.c); return; } if (!e.target.closest('.part,.prt,button')) { pic.pick(null); then = null; update(); } };
  if (!s().parts.length) pic.pick(0);
  return { update, frame: (real, speed) => pic.frame(real, speed) };
}
