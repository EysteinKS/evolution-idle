import { icon } from '../parts.js';
import { fmt } from '../../shared/util.js';
export function mount(stage, game) {
  stage.innerHTML = `<style>.v-example{height:100%;display:grid;grid-template-rows:auto 1fr;gap:6px}.v-example .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;align-content:start}.v-example .grid button{flex-direction:column;font-size:13px;line-height:1.15;gap:2px}</style>
  <div class="v-example"><p class="now"></p><div class="grid"></div></div>`;
  const now = stage.querySelector('.now'), grid = stage.querySelector('.grid');
  grid.innerHTML = game.choices().map((c) => `<button data-id="${c.id}">${icon(c.part)}<span class="n"></span><b class="c"></b></button>`).join('');
  grid.onclick = (e) => { const b = e.target.closest('button'); if (b) game.choose(b.dataset.id); };
  return { update() { const s = game.state, r = game.rates(); now.textContent = `${fmt(s.energy)} energy (+${fmt(r.energy)}/s), ${fmt(s.growth)} growth (+${fmt(r.growth)}/s)`;
    game.choices().forEach((c, i) => { const b = grid.children[i]; b.disabled = !c.ok; b.querySelector('.n').textContent = c.name; b.querySelector('.c').textContent = fmt(c.cost); }); } };
}
