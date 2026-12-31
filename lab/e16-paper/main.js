// The lab page: four rounds, kept side by side. Each round draws itself; what they share is in state.js.
import * as P from './paper.js?v=187c183'; import { T, chip } from './state.js?v=187c183'; import * as one from './round1.js?v=187c183'; import * as two from './round2.js?v=187c183'; import * as three from './round3.js?v=187c183'; import * as four from './round4.js?v=187c183';
const $ = document.querySelector('#app'), ROUND = { 1: one, 2: two, 3: three, 4: four };
function draw() { P.calm(); $.innerHTML = `<nav class="rounds"><b class="h">Puppets</b>${[[1, 'Wide'], [2, 'Pages'], [3, 'Life'], [4, 'Looks']].map(([n, t]) => chip('r', n, T.r === n, `${n} ${t}`)).join('')}</nav><div class="body"></div>`; const b = $.lastChild; ROUND[T.r].show(b); }
$.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b?.dataset.r) { T.r = +b.dataset.r; if (T.r < 3 && T.m === 'small') T.m = 'creature'; T.a = 0; draw(); } });
await P.open(); await Promise.all([P.need(Object.keys(P.PARTS)), document.fonts.load('800 18px Besley'), document.fonts.load('700 13px "Libre Franklin"')]);
draw(); let was = innerWidth + 'x' + innerHeight; addEventListener('resize', () => { const now = innerWidth + 'x' + innerHeight; if (now !== was && !document.querySelector('.note4')) { was = now; draw(); } }); document.body.dataset.ready = 1;
