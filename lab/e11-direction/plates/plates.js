// Five pictures of one direction. What is yours is flat colour, what is out there is engraving, and what would happen is a paper label.
import { art, suit, glyph } from '../shared/art.js';
import { cell, BODY, LINKS, CHAINS } from './cell.js';

const $ = document.getElementById('stage');
const ball = '<img class="ball" src="img/ball.webp" alt="energy">';
const sig = (s) => [...s].map((x) => `<i class="sig s-${x}">${suit(x)}</i>`).join('');
const cls = (s) => `k${s[0]}${s[1] ? ` split and${s[1]}` : ''}`;
const card = (k, n, s, name, c = '') => `<span class="card ${cls(s)} ${c}"><b>${n}</b><i class="sg">${suit(s)}</i>${art(k)}<em>${name}</em></span>`;
const tile = (k, n, s, c = '') => `<span class="tile ${cls(s)} ${c}">${n !== '' ? `<b>${n}</b>` : ''}<i class="sg">${suit(s)}</i>${art(k)}</span>`;
const pips = (n, of) => `<i class="pips" aria-hidden="true">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</i>`;
const shut = '<a class="shut" href="#table" aria-label="Back to the table"><svg viewBox="0 0 20 20" width="20" height="20"><path d="M3 3l14 14M17 3L3 17" stroke="currentColor" stroke-width="2.6"/></svg></a>';

let way = 0;
const fit = (el, make) => { const r = el.getBoundingClientRect(); el.innerHTML = make(r.width, r.height); };

const pick = (k) => $.querySelectorAll('[data-way]').forEach((b) => b.addEventListener('click', () => { way = +b.dataset.way; SCREENS[k](); $.querySelector(`[data-way="${way}"]`).focus({ preventScroll: true }); }));

const SCREENS = {
  table() {
    $.innerHTML = `
    <header class="run-head"><span><b>Turn 14</b> age 3 ${pips(3, 5)}<small>2 turns left</small></span><a href="#run">keep <b>41</b> genes</a></header>
    <section class="out" aria-label="Encounters">
      <a class="enc hungry" href="#meet"><img src="img/jaws.webp" alt=""><u class="tag no">6 short</u><span class="ask"><b>12</b>${sig('B')}</span><strong>Something hungry</strong><small>eats 10% a turn</small></a>
      <span class="enc stranger"><img src="img/bunny.webp" alt=""><u class="tag no">2 short</u><span class="ask"><b>8</b>${sig('T')}</span><strong>A lost stranger</strong><small>has a gift</small></span>
      <span class="enc cold"><img src="img/snow.webp" alt=""><u class="tag">6 + 4 wins</u><span class="ask"><b>10</b>${sig('F')}</span><strong>Cold</strong><small>Food earns ½</small></span>
    </section>
    <section class="body" aria-label="The cell"></section>
    <section class="acts" aria-label="Actions">
      <span class="act"><i class="sig s-F">${suit('F')}</i><strong>Eat</strong><u class="tag">+18 ${ball} 3 turns</u></span>
      <span class="act"><i class="sig s-B">${suit('B')}</i><strong>Store</strong><small>empty</small></span>
      <span class="act busy">${tile('fibre', 5, 'T')}<strong>Drift</strong><small>4 turns</small></span>
      <span class="act none"><i class="sig">?</i><small>not yet</small></span>
    </section>
    <section class="hand" aria-label="Your hand">
      ${card('enzyme', 6, 'F', 'Enzyme', 'up')}<q>Cuts food into smaller food.</q><span title="An inside and an outside. A good start.">${card('bubble', 4, 'B', 'Bubble')}</span><span title="Reads genes aloud, in protein.">${card('ribosome', 5, 'C', 'Ribosome')}</span>
    </section>
    <footer class="bar">
      <button class="deck"><i></i><span><b>Draw <em>8 ${ball}</em></b><small>5 of 14 left</small></span></button>
      <span class="purse">${ball}<b>126</b></span>
      <button class="paper end"><b>End turn</b><em>+68 ${ball}</em></button>
    </footer>`;
    fit($.querySelector('.body'), (w, h) => {
      const cy = h / 2 + 5, rx = Math.min(w / 2 - 24, 200), ry = Math.min(h / 2 - 16, rx * 0.86);
      return cell({ w, h, cx: w / 2, cy, rx, ry, grown: 0.584, tap: { 0: '#part' }, total: `<b>+68</b><small>a turn</small>`, note: true })
        + `<div class="corner bl"><strong>Crowded cell</strong><br><b>292</b> of 500</div><div class="corner br"><b>at 500:</b> a gift,<br>a new action</div>`
        + `<u class="tag at" style="left:${w / 2}px;top:${cy - ry - 7}px">3 ways, one <b>?</b></u>`
        + `<u class="tag at" style="left:${w / 2 + rx * 0.7}px;top:${cy + ry * 0.17}px">+6</u>`;
    });
  },

  part() {
    const W = [
      { t: ['Swap, and', 'send it up'], from: 68, to: 52, good: `${tile('eggs', '', 'CT')}<p><b class="nb">292 ▴ 311</b> growth. Grown up, it joins the creature deck.</p>`, back: `${tile('gene', 2, 'C')}<span>Snippet</span>`, go: 'Swap, and send it up' },
      { t: ['Swap,', 'and copy'], from: 68, to: 52, good: `${tile('skeleton', 9, 'T')}<p><b>A second Skeleton</b> joins your deck.</p>`, back: `${tile('spindle', 4, 'CT')}<span>Spindle</span>`, go: 'Swap, and copy' },
      { t: ['Combine', 'the two'], from: 68, to: 69, good: `<span class="tile what"><b>?</b></span><p><b>Never tried.</b> At worst the Spindle grows by 1.</p>`, back: `${tile('enzyme', 3, 'F')}<span>Enzyme</span>`, go: 'Combine' },
    ], w = W[way];
    $.innerHTML = `
    <header class="pan-head"><span>${tile('enzyme', 6, 'F')}<b>Enzyme</b><em>over</em>${tile('spindle', 4, 'CT')}<b>Spindle</b></span>${shut}</header>
    <section class="body"></section>
    <section class="ways w${way}">
      ${W.map((x, i) => `<button class="way${i === way ? ' chosen' : ''}" data-way="${i}" aria-pressed="${i === way}"><h2>${x.t.join('<br>')}</h2>
        <div class="r1"><span class="num"><s>${x.from}</s> ${x.to < x.from ? '▾' : '▴'} <b>${x.to}</b></span></div>
        <div class="r2">${x.good}</div><div class="r3">${x.back}</div></button>`).join('')}
      <i class="lab l1">a turn</i><i class="lab l2">for good</i><i class="lab l3">back</i>
    </section>
    <a class="paper go c${way}" href="#table">${w.go}</a>`;
    fit($.querySelector('.body'), (W0, h) => {
      const swap = way < 2, parts = BODY.map((p) => ({ ...p }));
      if (swap) { parts[0] = { k: 'enzyme', n: 6, s: 'F', d: 0, e: 6, name: 'Enzyme', was: 8 }; parts[5].e = 9; parts[5].was = 13; parts[6].e = 11; parts[6].was = 15; parts[1].e = 9; parts[1].was = 15; }
      else { parts[0].mark = '?'; parts[0].e = 9; parts[0].was = 8; }
      const cy = h / 2 + 4, rx = Math.min(W0 / 2 - 24, 200), ry = Math.min(h / 2 - 14, rx * 0.86);
      return cell({ w: W0, h, cx: W0 / 2, cy, rx, ry, grown: way === 0 ? 0.622 : 0.584, parts, links: swap ? [LINKS[0], LINKS[3]] : LINKS, chains: swap ? [[5, 6, 'chain of 2, +2 each', 'T'], CHAINS[1]] : CHAINS, total: `<b>+${w.to}</b><small>${w.to < 68 ? '▾ from 68' : '▴ from 68'}</small>` });
    });
    pick('part');
  },

  meet() {
    const W = [
      { t: 'Wear it down', to: 6, less: true, then: 'It stays, at half.', back: tile('enzyme', 5, 'F') },
      { t: 'Feed it', to: 18, then: `It eats on. Beat it later: <b>a card</b>, more energy, <b>+4</b> on the winner.`, back: tile('enzyme', 3, 'F') },
    ], w = W[way];
    const tooth = (i) => `<svg viewBox="0 0 20 26" class="${i < 6 ? 'mine' : i < 10 ? 'help' : 'gap'}"><path d="M2 1h16c-1 9-4 17-8 24C6 18 3 10 2 1z"/></svg>`;
    $.innerHTML = `
    <section class="scene">
      <span class="beast"><img src="img/jaws.webp" alt="">${card('enzyme', 6, 'F', 'Enzyme')}</span>
      <h1>Something<br>hungry</h1>${shut}
      <div class="stat"><p class="big">12</p><p><b>eats 7 ${ball}</b><br>when this turn ends</p><p><b>grows</b><br>in 2 turns</p></div>
    </section>
    <q class="says">A bigger cell. It has seen you too.</q>
    <section class="tally"><div class="teeth" role="img" aria-label="6 of the 12 it takes. A Bag would add 4.">${Array.from({ length: 12 }, (_, i) => tooth(i)).join('')}</div>
      <p><b>6</b> of the 12</p><p>${sig('B')} a Bag would add 4</p></section>
    <section class="ways two w${way}">
      ${W.map((x, i) => `<button class="way${i === way ? ' chosen' : ''}" data-way="${i}" aria-pressed="${i === way}"><h2>${x.t}</h2>
        <div class="r1"><span class="num"><s>12</s> ${x.less ? '▾' : '▴'} <b>${x.to}</b></span><img src="img/jaws.webp" alt="" style="height:${x.to * 3.1 + 8}px"></div><div class="r2"><p>${x.then}</p></div><div class="r3">${x.back}<span>Enzyme</span></div></button>`).join('')}
      <i class="lab l1">it is</i><i class="lab l2">then</i><i class="lab l3">back</i>
    </section>
    <a class="paper go c${way ? 3 : 0}" href="#table">${w.t}</a>`;
    pick('meet');
  },

  run() {
    const got = [0, 0, 1, 1, 2, 2, 3, 3, 4, 5, 6, 6, 5, 3];
    $.innerHTML = `
    <header class="pan-head"><span><b>Crowded cell</b><em>turn 14, age 3</em></span>${shut}</header>
    <section class="voice"><img src="img/old.webp" alt="An old radiolarian"><q>The genes are drying up. The gift is nine turns off. A creature is not in this life.</q></section>
    <section class="stalks"><h2>Genes, turn by turn <em>now 3, and falling</em></h2>
      <div role="img" aria-label="Genes each turn brought: ${got.join(', ')}">${got.map((g, i) => `<span class="${i > 11 ? 'late' : ''}${g ? '' : ' nil'}" style="--g:${g}"><b>${g}</b><i></i></span>`).join('')}</div>
    </section>
    <section class="fork">
      <div><p class="huge">41</p><h2>genes, if you stop</h2><i class="depth"><i style="width:28%"></i><i style="width:6.8%"></i></i><p>33 growth, 8 goals.<br>Your best run kept 118.</p><a class="stop" href="#end">Start over</a></div>
      <div><p class="huge">9</p><h2>turns, if you go on</h2><i class="depth"><i style="width:58.4%"></i></i><p>292 of 500 growth, for<br>a gift, a fourth action.</p><a class="paper" href="#table">Go on</a></div>
    </section>
    <section class="also">
      <p><b>Crowded pond</b><span><q>Everybody is somebody’s lunch.</q> Two cards come at a time.</span></p>
      <p><b>Found</b><span>4 new pairs</span></p>
      <p><b>Deck</b><span>14 cards, 6 in the body, 1 at work</span></p>
    </section>
    <nav>${[['deck', 'Decks'], ['tree', 'Trees'], ['goal', 'Goals'], ['fossil', 'Shelf'], ['help', 'Rules']].map(([g, n]) => `<button>${glyph(g)}<span>${n}</span></button>`).join('')}</nav>`;
  },

  end() {
    const gone = [['sun', 'a'], ['lamp', 'b'], ['star', 'c'], ['bottle', 'd'], ['coral', 'e'], ['jaws', 'f'], ['bunny', 'g'], ['legs', 'h']];
    $.innerHTML = `
    <header><i>Your life, drawn from what is left.</i></header>
    <section class="plate">
      ${gone.map(([n, c]) => `<img class="gone ${c}" src="img/${n}.webp" alt="">`).join('')}
      <div class="body"></div>
      <img class="old" src="img/old.webp" alt="An old radiolarian, still here"><q>Nine in ten species did not make it. You were in good company.</q>
    </section>
    <section class="cap"><h1>The Great Dying.</h1><i>252 million years ago</i>
      <p class="sum">It asked for <b>60</b>. You had <b>41</b>.</p>
      <p class="keep">You keep <b>112 genes</b> and <b>three new pairs</b> for the book.</p>
      <a class="again" href="#table">Begin again</a></section>`;
    fit($.querySelector('.body'), (w, h) => cell({ w, h, cx: w / 2, cy: h / 2, rx: w * 0.5, ry: w * 0.4, fossil: true, band: 10, inner: 0.5 }));
  },
};

let last = '';
const show = () => { const k = location.hash.slice(1); const s = SCREENS[k] ? k : 'table'; if (s !== last) way = 0; last = s; $.className = s; SCREENS[s](); };
addEventListener('hashchange', show); addEventListener('resize', show);
show();
document.fonts?.ready.then(show);
