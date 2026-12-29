// Small versions of ways to lose. Simplified on purpose: one move is one turn, and every example uses the same cell and the same visitors.
const clone = (o) => JSON.parse(JSON.stringify(o));
const N = { hungry: 'Something hungry', many: 'A swarm', stranger: 'A lost stranger', toxic: 'Something poisonous', quick: 'Something quick', giant: 'Something enormous', amber: 'Amber', cold: 'The ice' };
const COMES = { 2: [['stranger', 4, 3]], 3: [['toxic', 6, 3]], 4: [['quick', 4, 2]], 5: [['giant', 11, 4]], 6: [['amber', 7, 3]], 7: [['hungry', 8, 3]], 8: [['quick', 7, 2]], 9: [['toxic', 9, 3]], 10: [['many', 8, 2]] };
export const LAST = 10, PLACES = 5, HP = 12;
const visitor = ([k, v, t]) => ({ k, v, t, T: t, good: k === 'stranger' || k === 'amber' });
const end = (G, dead, h, p) => { G.over = { dead, h, p }; return G; };

// The four that share a table, and the mix. `hp`, `eat`, `body`, `crowd` and `ice` say which rules are on.
function wild(on) {
  const start = () => { const G = { turn: 1, hp: HP, sel: 0, log: '', cards: [['enzyme', 5], ['spindle', 4], ['membrane', 3], ['ribosome', 2], ['vacuole', 1]].map(([k, v]) => ({ k, v })), row: [['hungry', 6, 3], ['many', 3, 2]].map(visitor), over: null };
    if (on.body) G.parts = [['nucleus', 5], ['mito', 4], ['cilia', 3], ['lysosome', 3], ['skeleton', 2]].map(([k, v]) => ({ k, v })); if (on.ice) G.row.unshift(visitor(['cold', 20, 10])); return aim(G); };
  const aim = (G) => { if (on.body) for (const w of G.row) if (!w.good && !G.parts[w.aim]?.v) w.aim = G.parts.reduce((b, p, i) => (p.v > 0 && (b < 0 || p.v > G.parts[b].v) ? i : b), -1); return G; };
  const moves = (G) => [...G.cards.flatMap((_, c) => G.row.map((_, w) => ({ to: 'meet', c, w }))), ...(on.body ? G.parts.flatMap((p, i) => (p.v > 0 ? [{ to: 'mend', i }] : [])) : G.cards.map((_, c) => ({ to: 'grow', c })))];
  const see = (G, c, w) => (c.v >= w.v ? 0 : on.eat && c.v <= 1 ? w.v + 2 : w.v - c.v);
  function play(G0, m) { const G = clone(G0), say = []; 
    if (m.to === 'grow') { G.cards[m.c].v += 2; say.push('Your card grows by 2.'); }
    if (m.to === 'mend') { G.parts[m.i].v += 3; say.push('The part mends by 3.'); }
    if (m.to === 'meet') { const c = G.cards[m.c], w = G.row[m.w], left = see(G, c, w);
      if (!left) { G.row.splice(m.w, 1); if (w.good) { G.cards.push({ k: w.k === 'amber' ? 'flagellum' : 'plasmid', v: 4 }); say.push(`${N[w.k]} joins you: a new card of 4.`); } else { c.v++; say.push(`${N[w.k]} is gone, and your card grows by 1.`); } }
      else { if (on.eat && c.v <= 1) { G.cards.splice(m.c, 1); say.push(`${N[w.k]} ate your card and grows by 2.`); } else { c.v = Math.max(1, c.v - 1); say.push(`${N[w.k]} shrinks to ${left}. Your card is worn down by 1.`); } w.v = left; } }
    if (!on.crowd) for (const w of [...G.row]) { if (--w.t > 0) continue; if (w.good) { G.row.splice(G.row.indexOf(w), 1); say.push(`${N[w.k]} moved on.`); continue; }
      w.t = w.T; G.by = w.k; G.hit = (G.hit || 0) + 1;
      if (on.hp) { G.hp -= w.v; say.push(`${N[w.k]} hits you for ${w.v}.`); } 
      else if (on.body) { const p = G.parts[w.aim]; if (!p) continue; const was = p.v; p.v = Math.max(0, p.v - w.v); say.push(p.v ? `${N[w.k]} takes ${was - p.v} off a part.` : `${N[w.k]} destroys a part.`); aim(G); }
      else if (on.eat) { if (!G.cards.length) continue; let i = 0; G.cards.forEach((c, j) => { if (c.v < G.cards[i].v) i = j; }); G.cards.splice(i, 1); say.push(`${N[w.k]} eats your weakest card.`); } 
      if (w.k === 'cold') G.row.splice(G.row.indexOf(w), 1); }
    if (G.hp <= 0) return end(G, true, `Killed by ${N[G.by].toLowerCase()}`, on.ice && G.by === 'cold' ? 'It had been on the calendar the whole time.' : 'It counted down out loud. Nobody can say it was rude.');
    if (on.body && !G.parts.some((p) => p.v > 0)) return end(G, true, 'Nothing left to live in', 'The membrane is fine. It is just that there is nobody home.');
    if (on.eat && G.cards.length < 3) return end(G, true, 'Out of cards', 'Fewer than three left, so there is no hand to draw. Life went on, elsewhere.');
    G.turn++; if (G.turn <= LAST) for (const x of COMES[G.turn] || []) G.row.push(visitor(x)); if (on.crowd) for (const x of { 4: [['many', 2, 2]], 8: [['many', 5, 2]] }[G.turn] || []) G.row.push(visitor(x));
    if (on.crowd && G.row.length >= PLACES) return end(G, true, 'Overrun', 'Five neighbours. You could have lived with four.');
    G.sel = Math.min(G.sel, G.cards.length - 1); G.log = say.join(' '); if (G.turn > LAST) return end(G, false, `Alive after ${LAST} turns`, on.ice ? 'The ice came, looked at you, and left.' : 'Nobody expected this, least of all the cell.'); return aim(G); }
  return { start, moves, play, see, on };
}
const say = (G, t) => { G.log = t; return G; };
export const RULES = {
  timers: wild({ hp: true }), cards: wild({ eat: true }), body: wild({ body: true }), crowd: wild({ crowd: true }), mix: wild({ hp: true, eat: true, ice: true }),
  // An extinction asks for one number at a turn you have known from the start.
  ice: { start: () => ({ turn: 1, size: 8, step: 2, need: 27, at: 7, over: null, log: '' }), moves: () => ['grow', 'eat'],
    play(G0, m) { const G = clone(G0); if (m === 'grow') { G.size += G.step; say(G, `You grow by ${G.step}.`); } else { G.step++; say(G, `From now on you grow by ${G.step}.`); }
      if (G.turn === G.at) { if (G.size < G.need) return end(G, true, G.need > 30 ? 'The second ice took you' : 'The ice took you', `It asked for ${G.need}. You had ${G.size}. It does not haggle.`); if (G.at > 7) return end(G, false, 'You lived through both', 'There is a word for this. The word is “crocodile”.'); G.step++; G.at = 13; G.need = 60; say(G, `You lived through it, and now grow by ${G.step}. The next one asks for 60.`); }
      G.turn++; return G; } },
  // Every part finds 2 food. What it eats grows as the world gets poorer.
  hunger: { start: () => ({ turn: 1, parts: 3, store: 6, genes: 0, over: null, log: '' }), eats: (t) => 1 + Math.floor((t - 1) / 2), moves: (G) => [...(G.store >= 3 ? ['grow'] : []), 'forage', ...(G.parts > 1 ? ['shed'] : [])],
    play(G0, m) { const G = clone(G0), e = this.eats(G.turn); if (m === 'grow') { G.parts++; G.store -= 3; } if (m === 'shed') { G.parts--; G.store += 3; } if (m === 'forage') G.store += 3; G.store += G.parts * (2 - e); G.genes += G.parts; say(G, m === 'grow' ? 'One more part, one more mouth.' : m === 'shed' ? 'You ate a part of yourself. It tasted familiar.' : 'You find 3 more food.');
      if (G.store < 0) { const lost = Math.min(G.parts, Math.ceil(-G.store / 2)); G.parts -= lost; G.store = 0; say(G, `Not enough food. You lose ${lost} ${lost > 1 ? 'parts' : 'part'}.`); } if (!G.parts) return end(G, true, 'Starved', 'You were magnificent. You were also expensive.');
      if (G.turn === LAST) return end(G, false, `Alive after ${LAST} turns`, G.parts < 3 ? 'Small, plain and still here. That is how it is usually done.' : 'Large and fed. Enjoy it.'); G.turn++; if (this.eats(G.turn) > e) G.log += ` The world gets poorer: every part now eats ${this.eats(G.turn)}.`; return G; } },
  // What you make is what poisons you.
  waste: { max: 12, start: () => ({ turn: 1, waste: 2, heat: 0, genes: 0, breathe: false, over: null, log: '' }), moves: (G) => ['hard', 'easy', ...(!G.breathe && G.genes >= 20 ? ['breathe'] : [])], makes: (G, m) => (m === 'hard' ? 2 + G.heat : m === 'easy' ? -2 : -Math.ceil(G.waste / 2)) + (G.turn > 5 ? 1 : 0), earns: (G, m) => (m === 'hard' ? 5 + G.heat * 2 : m === 'easy' ? 2 : -20),
    play(G0, m) { const G = clone(G0), d = this.makes(G, m); G.genes += this.earns(G, m); G.waste = Math.max(0, G.waste + d); if (m === 'hard') G.heat++; if (m === 'breathe') G.breathe = true; say(G, m === 'hard' ? 'You run faster, and next time faster still.' : m === 'easy' ? 'The water clears a little.' : 'The poison turns out to be breathable. Everybody pretends this was the plan.');
      if (G.waste >= this.max) return end(G, true, 'Poisoned by yourself', 'No predator, no comet. Only enthusiasm.'); if (G.turn === LAST) return end(G, false, `Alive after ${LAST} turns`, 'And the water is nearly drinkable.'); G.turn++; return G; } },
  // Three sick cards in one draw.
  sick: { start(r) { return this.draw({ turn: 1, good: 11, bad: 1, genes: 0, over: null, log: '' }, r); }, risk: (g, b) => (b < 3 ? 0 : (b * (b - 1) * (b - 2)) / ((g + b) * (g + b - 1) * (g + b - 2))), moves: () => ['play', 'heal'],
    draw(G, r) { let g = G.good, b = G.bad; G.hand = [0, 1, 2].map(() => { const sick = r() * (g + b) < b; if (sick) b--; else g--; return sick; }); return G; },
    play(G0, m, r) { const G = clone(G0), n = G.hand.filter(Boolean).length; if (m === 'heal') { G.bad -= n; say(G, n ? `You throw out ${n} sick ${n > 1 ? 'cards' : 'card'}.` : 'There was nothing to throw out.'); } else { G.genes += 3 * (3 - n); say(G, `${3 - n} healthy ${n === 2 ? 'card' : 'cards'} at work.`); }
      if (G.turn === LAST) return end(G, false, `Alive after ${LAST} turns`, 'A bit pale, perhaps.'); const more = G.turn < 5 ? 1 : 2; G.bad += more; G.log += more > 1 ? ' Two more fall ill.' : ' One more falls ill.'; G.turn++; this.draw(G, r); return G.hand.every(Boolean) ? end(G, true, 'Sick from within', 'Three cards, three parasites. They are very sorry, and doing well.') : G; } },
  age: { start: () => ({ turn: 1, size: 5, step: 2, life: 8, mended: 0, over: null, log: '' }), moves: (G) => ['grow', 'eat', ...(G.mended < 2 ? ['mend'] : [])],
    play(G0, m) { const G = clone(G0); if (m === 'grow') { G.size += G.step; say(G, `You grow by ${G.step}.`); } if (m === 'eat') { G.step++; say(G, `From now on you grow by ${G.step}.`); } if (m === 'mend') { G.life += 2; G.mended++; say(G, 'You mend yourself: two more turns, minus this one.'); }
      if (G.turn >= G.life) return end(G, true, 'Died of old age', `Size ${G.size}. Nothing went wrong. That is the problem with it.`); G.turn++; return G; } },
};
