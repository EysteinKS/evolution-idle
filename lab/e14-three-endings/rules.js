// Three layers, three endings. Small versions on purpose, with their own numbers. No page, no pictures: only what happens.
const clone = (o) => JSON.parse(JSON.stringify(o));
export const KINDS = { enzyme: ['Enzyme', 'F'], fibre: ['Fibre', 'T'], gene: ['Gene', 'C'], bubble: ['Bubble', 'B'], spindle: ['Spindle', 'T'], membrane: ['Membrane', 'B'], ribosome: ['Ribosome', 'C'], mito: ['Mitochondrion', 'F'], lysosome: ['Lysosome', 'B'], cilia: ['Cilia', 'T'], plasmid: ['Plasmid', 'C'], flagellum: ['Flagellum', 'T'],
  teeth: ['Teeth', 'F'], legs: ['Legs', 'T'], eyes: ['Eyes', 'C'], fins: ['Fins', 'T'], brain: ['Brain', 'C'], stamina: ['Stamina', 'F'], fat: ['Fat', 'B'], claws: ['Claws', 'T'], fur: ['Fur', 'B'], wings: ['Wings', 'T'],
  houses: ['Houses', 'B'], market: ['Market', 'T'], mine: ['Mine', 'C'], steam: ['Steam engine', 'T'], printing: ['Printing press', 'F'] };
export const WILD = { hungry: 'Something hungry', many: 'A swarm', toxic: 'Something poisonous', quick: 'Something quick', giant: 'Something enormous', stranger: 'A lost stranger', cold: 'The ice' };
export const nm = (k) => (KINDS[k] ? KINDS[k][0] : WILD[k]), low = (t) => t[0].toLowerCase() + t.slice(1);
// a random number that is part of the position, so that a position can be copied and played again
const rnd = (G) => { G.s = (G.s + 0x6d2b79f5) | 0; let t = Math.imul(G.s ^ (G.s >>> 15), 1 | G.s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (G, a, b) => a + Math.floor(rnd(G) * (b - a + 1)), pick = (G, l) => l[Math.floor(rnd(G) * l.length)], shuffle = (G, l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd(G) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const sum = (l) => l.reduce((a, p) => a + (p ? p.v : 0), 0), alive = (l) => l.filter(Boolean).length, end = (G, won, h, p) => { G.over = { won, h, p }; return G; };
const nextTo = (l, i) => { for (let d = 1; d <= l.length; d++) if (l[(i + d) % l.length]) return (i + d) % l.length; return -1; }, from = (l, i) => (l[i] ? i : nextTo(l, i));

// ── the cell, and all three together ─────────────────────────────
export const EXTRA = 18, FEWEST = 3, SMOKE = [-2, 1, 3, 5];      // what a turn of rest, easy, hard and mad work does to the air
function life({ last, ice, all }) {
  const R = { last, all, ice, mark: 12, goal: all ? 16 : 0, wakes: all ? [4, 8] : [] };
  const card = (k, v) => ({ k, v }), part = (c) => c && ({ k: c.k, v: c.v, m: c.m || c.v });
  const refill = (G) => { G.hand = []; while (G.hand.length < 3) { if (!G.deck.length) { if (!G.disc.length) break; G.deck = shuffle(G, G.disc); G.disc = []; } G.hand.push(G.deck.pop()); } return G; };
  const visitor = (G, k, n, t) => ({ id: ++G.ids, k, n, t, good: k === 'stranger', aim: int(G, 0, 4), more: 0 });
  const arrive = (G) => { const room = 4 - G.row.filter((w) => w.k !== 'cold').length; if (room < 1 || (G.turn > 1 && G.turn === last)) return;
    const t = G.turn, big = Math.round(5 + t * R.grow), k = t > 2 && rnd(G) < 0.2 ? 'stranger' : pick(G, t < 4 ? ['hungry', 'many', 'quick'] : ['hungry', 'many', 'toxic', 'quick', 'giant']), w = visitor(G, k, k === 'giant' ? big + 4 : k === 'many' ? Math.max(2, big - 2) : k === 'stranger' ? Math.round(big * 0.7) : big + int(G, -1, 1), k === 'giant' ? 4 : k === 'quick' ? 2 : 3);
    if (G.town && !w.good) { w.more = R.smog(G.town.smoke); w.n += w.more; } G.row.push(w); };
  Object.assign(R, { grow: all ? 0.5 : 0.35, crowd: all ? 7 : 5, smog: (s) => Math.floor(s / 3),
    start(seed) { const G = { turn: 1, s: seed | 0, ids: 0, energy: 0, used: { in: 0, out: 0 }, cell: [['mito', 4], ['spindle', 3], ['ribosome', 3], ['membrane', 3], ['cilia', 2]].map(([k, v]) => part(card(k, v))), disc: [], row: [], body: null, town: null, hungry: 0, over: null, log: [], beat: 0 };
      G.deck = shuffle(G, [['enzyme', 6], ['gene', 5], ['fibre', 4], ['lysosome', 4], ['bubble', 3], ['enzyme', 3], ['gene', 3], ['fibre', 2], ['bubble', 2]].map(([k, v]) => card(k, v)));
      G.row.push({ ...visitor(G, 'cold', ice, last), aim: 0 }, visitor(G, 'hungry', 5, 3), visitor(G, 'many', 3, 2)); return refill(G); },
    side: (t) => (t.to === 'meet' ? 'out' : 'in'), cost: (G, t) => (G.used[R.side(t)] ? EXTRA : 0), ok: (G, t) => !G.over && R.cost(G, t) <= G.energy, cards: (G) => G.deck.length + G.disc.length + G.hand.length,
    can: (G, i) => !G.over && G.hand[i] && R.targets(G).some((t) => R.ok(G, t)),
    targets: (G) => [...G.row.map((w) => ({ to: 'meet', id: w.id })), ...G.cell.map((_, i) => ({ to: 'cell', i })), ...(G.body || []).map((_, i) => ({ to: 'body', i }))],
    // what a card does there, before anything happens
    tell(G, i, t) { const c = G.hand[i]; if (t.to === 'meet') { const w = G.row.find((x) => x.id === t.id); return c.v >= w.n ? { win: true, card: c.v + 1 } : { left: w.n - c.v, card: c.v >> 1, eaten: c.v <= 1 }; } const b = G[t.to][t.i]; return { was: b?.v || 0, now: c.v, old: b }; },
    play(G0, i, t) { const G = clone(G0), c = G.hand[i], x = R.tell(G, i, t); G.energy -= R.cost(G, t); G.used[R.side(t)]++; G.hand.splice(i, 1); G.log = [];
      if (t.to === 'meet') { const at = G.row.findIndex((w) => w.id === t.id), w = G.row[at];
        if (x.win) { G.row.splice(at, 1); c.v++; G.disc.push(c); G.beat++; if (w.good) { G.disc.push(card(pick(G, ['plasmid', 'flagellum', 'lysosome']), Math.max(3, w.n))); G.log.push('The stranger stays, as a new card.'); } else G.log.push(`${nm(w.k)} is gone. Your card grows to ${c.v}.`); }
        else { w.n = x.left; if (x.eaten) G.log.push(`${nm(w.k)} ate your card, and still has ${w.n}.`); else { c.v = x.card; G.disc.push(c); G.log.push(`${nm(w.k)} shrinks to ${w.n}. Your card is down to ${c.v}.`); } } }
      else { const old = G[t.to][t.i]; G[t.to][t.i] = part(c); if (old) { G.disc.push(card(old.k, old.m)); G.log.push(`${nm(c.k)} takes over. ${nm(old.k)} goes to the deck, and heals there.`); } else G.log.push(`${nm(c.k)} fills the empty place.`); }
      return R.few(G); },
    few: (G) => (R.cards(G) < FEWEST ? end(G, false, 'Out of cards', 'Fewer than three left, so there is no hand to draw. Life went on, elsewhere.') : G),
    // eating a part of the body: it is gone, and it is food
    shed(G0, i) { const G = clone(G0), b = G.body[i]; if (!b || G.shed) return G; G.body[i] = null; G.energy += b.v * 2; G.shed = 1; G.log = [`You eat your own ${low(nm(b.k))}. It tastes familiar.`]; return G; },
    dial(G0, d) { const G = clone(G0); G.town.dial = d; return G; },
    skin: (G) => (G.body ? alive(G.body) : 0),
    // Where every hit of this turn goes, part by part. A hit falls on the part it aims at, the rest on the next one, and the rest of that goes up a layer.
    // With nothing above, it goes on round the ring.
    hits(G0) { const G = clone(G0), out = []; for (const w of G.row) { if (w.t > 1 || w.good) continue; const skin = Math.min(w.n, R.skin(G)); let n = w.n - skin; const h = { id: w.id, k: w.k, n: w.n, skin, steps: [] };
        for (const l of ['cell', 'body']) { const L = G[l]; if (!L || n <= 0) continue; let i = from(L, l === 'cell' ? w.aim : 0), most = G.body ? 2 : L.length; while (n > 0 && i >= 0 && most-- && L[i]) { const d = Math.min(n, L[i].v); n -= d; L[i].v -= d; h.steps.push({ l, i, d, gone: !L[i].v }); if (!L[i].v) L[i] = null; i = nextTo(L, i); } }
        if (n > 0 && G.town) { const d = Math.min(n, G.town.ideas); if (d) h.steps.push({ l: 'town', i: 0, d }); G.town.ideas -= d; n -= d; } h.rest = n; out.push(h); } return { hits: out, after: G }; },
    // what the next end of a turn brings, in numbers
    ahead(G) { const { hits, after } = R.hits(G), earn = sum(after.cell), eats = after.body ? sum(after.body) : 0, T = after.town, d = T?.dial || 0, food = G.energy + earn - eats, o = { hits, after, earn, eats, food, hungry: !!after.body && food < 0 };
      if (T) { o.think = Math.ceil(sum(after.body) / 3); o.ideas = d * o.think; if (o.hungry) o.ideas = Math.floor(o.ideas / 2); o.smoke = Math.max(0, T.smoke + SMOKE[d]); const per = SMOKE[d]; o.full = per > 0 ? G.turn + Math.ceil((R.mark - T.smoke) / per) - 1 : 0; } return o; },
    end(G0) { const x = R.ahead(G0), G = x.after; G.log = []; G.told = x.hits; const killer = x.hits.filter((h) => h.steps.length).at(-1);
      for (const h of x.hits) G.log.push(`${nm(h.k)} hits for ${h.n - h.skin}.`);
      G.row = G.row.filter((w) => { if (--w.t > 0) return true; if (w.good) G.log.push('The stranger moves on.'); return false; });
      if (!alive(G.cell) && !G.body) return end(G, false, killer.k === 'cold' ? 'The ice took you' : 'Nothing left to live in', killer.k === 'cold' ? `It asked for ${ice} from the first turn on. You had ${sum(G0.cell)} between you.` : `${nm(killer.k)} took the last part. It had been counting down out loud.`);
      G.energy = Math.max(0, x.food);
      if (G.body) { if (!alive(G.body)) return end(G, false, 'The body is gone', `${killer ? `${nm(killer.k)} hit the cell, and what was left of the hit came up here.` : 'It ate itself, one part at a time.'}`); G.hungry = x.hungry ? G.hungry + 1 : 0; if (x.hungry) G.log.push(`Not enough food: hungry turn ${G.hungry} of 3.`);
        if (G.hungry > 2) return end(G, false, 'Starved', alive(G.cell) ? `The body eats ${x.eats} a turn, and the cell sends up ${x.earn}. It had been like that for three turns.` : 'No cell means no food. It took three turns to find out.'); }
      if (G.town) { const T = G.town; T.ideas += x.ideas; T.smoke = x.smoke; if (T.smoke >= R.mark) return end(G, false, 'Lost in its own smoke', 'Nobody attacked it. It was doing really well, right up to the end.');
        if (T.dial) { const j = G.cell.reduce((b, p, i) => (p && p.m - p.v > (b < 0 ? 0 : G.cell[b].m - G.cell[b].v) ? i : b), -1); if (j >= 0) { G.cell[j].v = Math.min(G.cell[j].m, G.cell[j].v + 2); G.mended = j; } else delete G.mended; } }
      if (G.turn >= last) return end(G, !G.town || G.town.ideas >= R.goal, G.town ? (G.town.ideas >= R.goal ? 'All three, still standing' : 'Still here, and rather quiet') : 'You lived through the ice', G.town ? (G.town.ideas >= R.goal ? `Fed, breathing, and ${G.town.ideas} ideas. Some of them were good.` : `Nobody died. But it took ${R.goal} ideas to be remembered, and you had ${G.town.ideas}.`) : `It hit for ${x.hits.find((h) => h.k === 'cold')?.n || 0}, looked at what was left, and moved on.`);
      G.turn++; G.used = { in: 0, out: 0 }; G.shed = 0; G.disc.push(...G.hand); G.hand = [];
      if (G.turn === R.wakes[0]) { G.body = [{ k: 'legs', v: 3, m: 3 }, { k: 'eyes', v: 3, m: 3 }, null, null]; G.woke = 'body'; } else if (G.turn === R.wakes[1]) { G.town = { dial: 1, smoke: 0, ideas: 0 }; G.woke = 'town'; } else delete G.woke;
      arrive(G); if (G.turn > R.crowd && G.turn % 2) arrive(G); refill(G); return R.few(G); } });
  return R; }

// ── the creature: a body that eats ───────────────────────────────
export const TEETH = 3, FAT = 8;
export const body = { last: 10, goal: 90, cap: 10, places: 6,
  start(seed) { const G = { turn: 1, s: seed | 0, food: 6, parts: [['teeth', 2], ['legs', 2], ['eyes', 2]].map(([k, v]) => ({ k, v })), hungry: 0, got: 0, over: null, log: [], lean: 0 };
    const w = int(G, 4, 6), long = int(G, 2, 3); G.comes = Array.from({ length: 14 }, (_, i) => { const t = i + 1; return t >= w && t < w + long ? int(G, 1, 3) : t > w + long + 1 && rnd(G) < 0.3 ? int(G, 3, 5) : int(G, 8, 11); }); return this.offer(G); },
  offer(G) { G.offers = shuffle(G, [['brain', 6], ['stamina', 4], ['claws', 5], ['wings', 5], ['fur', 3], ['teeth', 2], ['fat', 2], ['fins', 3]]).slice(0, 2).map(([k, v]) => ({ k, v })); return G; },
  moves: (G) => [{ to: 'go' }, ...(G.parts.length < 6 ? G.offers.map((_, i) => ({ to: 'grow', i })) : []), ...(G.parts.length > 1 ? G.parts.map((_, i) => ({ to: 'eat', i })) : [])],
  max: (G) => 10 + FAT * G.parts.filter((p) => p.k === 'fat').length,
  // one turn on, for a body and a choice. `seen`: the food from below
  turn(G, m = { to: 'go' }, seen = G.comes[G.turn - 1]) { const parts = [...G.parts]; let more = 0; if (m.to === 'grow') { parts.push(G.offers[m.i]); more = -G.offers[m.i].v; } if (m.to === 'eat') more = parts.splice(m.i, 1)[0].v * 2;
    const find = TEETH * parts.filter((p) => p.k === 'teeth').length, all = sum(parts), eats = all, had = G.food + more, left = had + seen + find - eats, hungry = left < 0, max = this.max({ parts });
    return { parts, find, seen, more, eats, left: Math.max(0, Math.min(max, left)), lost: Math.max(0, left - max), hungry, short: Math.max(0, -left), max, got: hungry ? 0 : all }; },
  // this turn and the three after it, if the body stays as the choice leaves it
  ahead(G, m) { const out = []; let H = clone(G), q = m; for (let k = 0; k < 4 && H.turn <= this.last; k++) { const x = this.turn(H, q); H.parts = x.parts; H.food = x.left; H.hungry = x.hungry ? H.hungry + 1 : 0; out.push({ ...x, turn: H.turn, row: H.hungry }); if (H.hungry > 2) break; H.turn++; q = undefined; } return out; },
  end(G0, m) { const G = clone(G0), x = this.turn(G, m), was = m.to === 'eat' ? G.parts[m.i] : 0; G.parts = x.parts; G.food = x.left; G.got += x.got; G.hungry = x.hungry ? G.hungry + 1 : 0; if (x.hungry) G.lean++;
    G.log = [m.to === 'eat' ? `You eat your own ${low(nm(was.k))}. It tastes familiar.` : m.to === 'grow' ? `${nm(x.parts.at(-1).k)}. One more thing to feed.` : 'You carry on as you are.', x.hungry ? `Hungry turn ${G.hungry} of 3.` : ''];
    if (G.hungry > 2) return end(G, false, 'Starved', `It ate ${x.eats} a turn. The world had ${x.seen + x.find}. It was magnificent, and expensive.`); if (G.got >= this.goal) return end(G, true, 'Somebody puts up a fence', `${G.got} instincts by turn ${G.turn}. A society wakes, and it is hungry too.`);
    if (G.turn >= this.last) return end(G, false, 'Alive, and nothing more', `${G.got} instincts. A society takes ${this.goal}. Small and careful is how most animals do it, and most animals have no society.`); G.turn++; return this.offer(G); } };

// ── the society: it works, and it smokes ─────────────────────────
export const HARD = [0, 1, 2], SMOKES = [0, 1, 3];
export const town = { last: 10, goal: 110, mark: 24, sick: 12, tree: 6, way: 10,
  opens: [[1, 'houses', 2, 1], [1, 'market', 3, 1], [3, 'mine', 4, 2], [5, 'steam', 6, 3], [7, 'printing', 5, 1]],
  start(seed) { const G = { turn: 1, s: seed | 0, smoke: 2, ideas: 0, trees: 3, works: [], past: [2], over: null, log: [] }; const mix = shuffle(G, [[3, 'mine', 4, 2], [5, 'steam', 6, 3], [7, 'printing', 5, 1]].map((x) => x.slice(1))); G.opens = [3, 5, 7].map((t, i) => [t, ...mix[i]]); for (const [, k, i, s] of this.opens.slice(0, 2)) G.works.push({ k, i, s, d: 1 }); return G; },
  smokeOf: (w, d = w.d) => Math.ceil((w.s * SMOKES[d]) / (w.better ? 2 : 1)), ideasOf: (w, d = w.d) => w.i * HARD[d],
  clean(G, m) { const t = G.trees + (m?.to === 'tree' ? 1 : 0); return G.smoke >= this.sick ? Math.ceil(t / 2) : t; },
  moves(G) { return [{ to: 'none' }, ...(G.ideas >= this.tree ? [{ to: 'tree' }] : []), ...(G.ideas >= this.way && this.worst(G) >= 0 ? [{ to: 'way', i: this.worst(G) }] : [])]; },
  worst(G) { let b = -1, v = -1; G.works.forEach((w, i) => { const x = w.better ? -1 : this.smokeOf(w) * 10 + w.s; if (x > v) { v = x; b = i; } }); return b; },
  turn(G, m = { to: 'none' }) { const works = G.works.map((w, i) => (m.to === 'way' && m.i === i ? { ...w, better: 1 } : w)), make = works.reduce((a, w) => a + this.smokeOf(w), 0), clean = this.clean(G, m), ideas = works.reduce((a, w) => a + this.ideasOf(w), 0), pay = m.to === 'tree' ? this.tree : m.to === 'way' ? this.way : 0; return { works, make, clean, ideas, pay, smoke: Math.max(0, G.smoke + make - clean) }; },
  // the smoke of every turn to come, if nothing changes
  ahead(G, m) { const H = clone(G), out = []; let q = m; while (H.turn <= this.last) { const x = this.turn(H, q); if (q?.to === 'tree') H.trees++; H.works = x.works; H.smoke = x.smoke; out.push({ turn: H.turn, smoke: x.smoke }); if (x.smoke >= this.mark) break; H.turn++; q = undefined; } return { all: out, hit: out.at(-1).smoke >= this.mark ? out.at(-1).turn : 0 }; },
  dial(G0, i) { const G = clone(G0); G.works[i].d = (G.works[i].d + 1) % 3; return G; },
  end(G0, m = { to: 'none' }) { const G = clone(G0), x = this.turn(G, m); G.works = x.works; if (m.to === 'tree') G.trees++; G.ideas += x.ideas - x.pay; G.log = [m.to === 'tree' ? 'You plant trees. They say nothing, but they get on with it.' : m.to === 'way' ? `${nm(G.works[m.i].k)}: somebody opens a window, and calls it progress.` : '']; const sick = G.smoke < this.sick && x.smoke >= this.sick; G.smoke = x.smoke; G.past.push(x.smoke); if (sick) G.log.push('The forest is coughing. From here it cleans half as much.');
    if (G.smoke >= this.mark) return end(G, false, 'Lost in its own smoke', `${x.make} up the chimney every turn, and the trees took ${x.clean}. There was no enemy. There were plenty of ideas.`); if (G.turn >= this.last) return G.ideas >= this.goal ? end(G, true, 'Clever, and still breathing', `${G.ideas} ideas, and a sky.`) : end(G, false, 'A nice village', `${G.ideas} ideas. It takes ${this.goal} to get off the ground. The air is lovely.`); G.turn++;
    for (const [t, k, i, s] of G.opens) if (t === G.turn) { G.works.push({ k, i, s, d: 1, fresh: 1 }); G.log.push(`Somebody has built a ${low(nm(k))}.`); } else for (const w of G.works) if (w.k !== k) delete w.fresh; return G; } };

export const GAMES = { cell: life({ last: 10, ice: 18 }), body, town, all: life({ last: 12, ice: 30, all: true }) };
