// Slips of paper over the foot of the picture: what has happened, and what you should know. None of them ever goes by itself after a while.
// `stay`: it lies there until you close it. The others are answers to what you just did, and leave with your next move.
import { el, $ } from './util.js?v=9d5148a'; import * as Mo from './motion.js?v=9d5148a';
const MOST = 5;

export function slips(app) {
  const box = el('<div class="slips" aria-live="polite"></div>'); app.append(box); let all = [], ids = 0;
  const html = (s, n) => `<button data-moves class="slip-a ${s.kind || ''}${n > 1 ? ' stack' : ''}" data-close="${s.id}"><span class="fig">${s.pic || ''}</span><span class="txt"><b>${s.h}</b>${s.t ? `<small>${s.t}</small>` : ''}</span><span class="x" aria-label="Close">${n > 1 ? `<i>${n}</i>` : ''}✕</span></button>`;
  // the newest lies on top, and says how many there are
  function draw() { box.innerHTML = all.length ? html(all.at(-1), all.length) : ''; box.hidden = !all.length; }
  function close(id) { const n = $(`[data-close="${id}"]`, box), s = all.find((x) => x.id === id); if (!s) return; all = all.filter((x) => x !== s); if (!n || !Mo.moves()) return draw(); const r = n.getBoundingClientRect(), o = box.getBoundingClientRect(), g = n.cloneNode(true); draw(); box.hidden = false; g.removeAttribute('data-close'); g.classList.add('going'); g.style.cssText = `top:${r.top - o.top}px`; box.append(g); Mo.slideOff(g, '104%', '0', { then: () => { g.remove(); box.hidden = !all.length; } }); }
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-close]'); if (b) close(+b.dataset.close); });
  return {
    // key: only one of these at a time, the last one said
    say(s) { if (!s?.h) return; all = all.filter((x) => x.stay && (!s.key || x.key !== s.key)); all.push({ id: ++ids, ...s }); while (all.length > MOST) all.shift(); draw(); const n = box.querySelector(`[data-close="${ids}"]`); Mo.slide(n, '0', '130%'); if (s.stay) Mo.strike($('.fig>*', n), { at: 110, from: 1.7 }); },
    // your next move: answers go, news stays
    pass(key) { const n = all.length; all = all.filter((x) => x.stay && x.key !== key); if (all.length !== n) draw(); },
    drop(key) { const n = all.length; all = all.filter((x) => x.key !== key); if (all.length !== n) draw(); }, clear() { all = []; draw(); }, has: (key) => all.some((x) => x.key === key), get stays() { return all.some((x) => x.stay); }, get n() { return all.length; } };
}
