// A cell, and things out there that do more than bite. A small version on purpose, with its own numbers. No page, no pictures: only what happens.
//
// Two kinds of thing come to the cell. BITERS count down, hit a part, and leave. TROUBLES count down, move in, and stay:
// what they do lasts until you beat them or the age ends. Every one says beforehand what it will do, and to what.
const clone = (o) => structuredClone(o);
export const KINDS = { enzyme: ['Enzyme', 'F'], fibre: ['Fibre', 'T'], gene: ['Gene', 'C'], bubble: ['Bubble', 'B'], spindle: ['Spindle', 'T'], membrane: ['Membrane', 'B'], ribosome: ['Ribosome', 'C'], mito: ['Mitochondrion', 'F'], lysosome: ['Lysosome', 'B'], cilia: ['Cilia', 'T'], plasmid: ['Plasmid', 'C'], flagellum: ['Flagellum', 'T'], virus: ['Virus', 'N'], lodger: ['The lodger', 'N'] };
export const BITERS = { hungry: 'Something hungry', many: 'A swarm', quick: 'Something quick', giant: 'Something enormous', cold: 'The ice' };
export const TROUBLES = { numb: 'Something numbing', thief: 'A thief', fog: 'Fog', lodger: 'A lodger', virus: 'A virus', rays: 'Hard sunlight' };
export const SIGNS = { F: 'Food', T: 'Thread', C: 'Code', B: 'Bag' };
export const nm = (k) => KINDS[k]?.[0] || BITERS[k] || TROUBLES[k], who = (k) => TROUBLES[k] || BITERS[k], low = (t) => t[0].toLowerCase() + t.slice(1), sign = (k) => KINDS[k]?.[1];
export const AGE = 4, LAST = 12, PLACES = 5, HAND = 3, EXTRA = 18, FEWEST = 3, ICE = 20, KIN = 2, RENT = 2, HELD = 2, MOST = 6;
// the numbers that were tuned with bot.mjs
export const TUNE = { base: 5, grow: 0.42, numb: 4, thief: 4, fog: 5, lodger: 4, virus: 4, rays: 5, more: 0.4, reads: 1, wild: 2, bite: 1, signs: 2, seen: 1, copies: 2, duck: 1, burst: 1, numbX: 0, thiefX: 0, fogX: 0, lodgerX: 0.3, virusX: 0.3, raysX: 0 };
export const age = (t) => Math.ceil(t / AGE), ageEnd = (t) => age(t) * AGE;

// a random number that is part of the position, so that a position can be copied and played again
const rnd = (G) => { G.s = (G.s + 0x6d2b79f5) | 0; let t = Math.imul(G.s ^ (G.s >>> 15), 1 | G.s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (G, a, b) => a + Math.floor(rnd(G) * (b - a + 1)), pick = (G, l) => l[Math.floor(rnd(G) * l.length)], shuffle = (G, l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd(G) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const card = (G, k, v) => ({ k, v, id: ++G.ids }), part = (c) => ({ k: c.k, v: c.v, m: c.v, id: c.id });
const mine = (p) => p && !p.rogue && p.k !== 'lodger';                      // a part that still works for you
const from = (l, i) => { for (let d = 0; d < l.length; d++) if (l[(i + d) % l.length] && !(TUNE.duck && l[(i + d) % l.length].k === 'lodger')) return (i + d) % l.length; return -1; }, next = (l, i) => { const j = from(l, (i + 1) % l.length); return j; };
const over = (G, won, h, p) => { G.over = { won, h, p }; return G; };
export const loose = (G) => [...G.hand, ...G.deck, ...G.disc], has = (G, k) => G.row.find((w) => w.k === k && w.here);
// your best card outside the cell: that is the one they are after. What sits in the cell is out of their reach
export const best = (G) => loose(G).filter((c) => c.k !== 'virus').sort((a, b) => b.v - a.v || a.id - b.id)[0];

// ── what is true right now ──
// it puts everything to sleep that has the sign of your best card. Only while it is here
export const sleepers = (G) => { const s = []; for (const c of [...loose(G)].filter((x) => x.k !== 'virus').sort((a, b) => b.v - a.v || a.id - b.id)) if (!s.includes(sign(c.k)) && s.length < TUNE.signs) s.push(sign(c.k)); return s.join(''); };
export const asleep = (G, c) => { const w = has(G, 'numb'); return !!w && c.k !== 'virus' && w.sign.includes(sign(c.k)); };
export const room = (G) => (has(G, 'fog') ? TUNE.seen : HAND);
export const chain = (G, i) => { const L = G.cell, s = mine(L[i]) && sign(L[i].k); if (!s) return 0; let n = 0; for (const d of [1, -1]) for (let j = (i + d + PLACES) % PLACES; j !== i && mine(L[j]) && sign(L[j].k) === s; j = (j + d + PLACES) % PLACES) { n++; if (n >= PLACES - 1) return n; } return n; };
export const earns = (G, i) => (mine(G.cell[i]) ? G.cell[i].v + KIN * chain(G, i) : 0), income = (G) => G.cell.reduce((a, _, i) => a + earns(G, i), 0);
// which place a thing is after, and which card
export const aimAt = (G, w) => (w.k === 'rays' ? G.cell.reduce((b, p, i) => (mine(p) && (b < 0 || p.v > G.cell[b].v) ? i : b), -1) : from(G.cell, w.aim)), after = (G, w) => (w.k === 'numb' || w.k === 'thief' ? best(G) : null);

// ── who comes ──
const visitor = (G, k, n, t) => ({ id: ++G.ids, k, n, t, aim: int(G, 0, PLACES - 1), trouble: k in TROUBLES });
function trouble(G) { const here = G.row.map((w) => w.k), l = G.pool.filter((k) => !here.includes(k) && !(here.some((x) => x === 'numb' || x === 'fog') && (k === 'numb' || k === 'fog'))); if (!l.length) return biter(G);     // never two locks on your hand at once
  const k = pick(G, l), n = TUNE[k] + Math.round((G.turn - 1) * TUNE.more) + int(G, 0, 1), w = visitor(G, k, n, 2); G.row.push(w); if (rnd(G) < TUNE[k + 'X']) biter(G); }
function biter(G) { const big = TUNE.base + (G.turn - 1) * TUNE.grow, k = pick(G, G.turn < 4 ? ['hungry', 'many', 'quick'] : ['hungry', 'many', 'quick', 'giant']); G.row.push(visitor(G, k, Math.round(k === 'giant' ? big + 4 : k === 'many' ? big - 2 : big) + int(G, -1, 1), k === 'giant' ? 4 : k === 'quick' ? 2 : 3)); }
const COMES = [0, 'b', 'b', 't', 'b', 't', 'b', 'b', 't', 'b', 't', 'b', ''];     // by turn. The first ones are there from the start
function deal(G) { G.hand = []; while (G.hand.length < room(G)) { if (!G.deck.length) { if (!G.disc.length) break; G.deck = shuffle(G, G.disc); G.disc = []; } G.hand.push(G.deck.pop()); } return G; }
export function start(seed, pool = Object.keys(TROUBLES)) {
  const G = { turn: 1, s: seed | 0, ids: 0, pool, energy: 0, used: { in: 0, out: 0 }, cell: [], deck: [], hand: [], disc: [], row: [], log: [], over: null, st: {} };
  G.cell = [['mito', 4], ['spindle', 3], ['cilia', 3], ['ribosome', 3], ['membrane', 3]].map(([k, v]) => part(card(G, k, v)));
  G.deck = shuffle(G, [['enzyme', 6], ['gene', 5], ['fibre', 5], ['lysosome', 4], ['bubble', 3], ['enzyme', 3], ['gene', 3], ['fibre', 2], ['bubble', 2]].map(([k, v]) => card(G, k, v)));
  G.row.push({ ...visitor(G, 'cold', ICE, LAST), aim: 0 }, visitor(G, 'hungry', 5, 3)); trouble(G); return deal(G); }

// ── what you can do ──
// one card into the cell and one out there, every turn. More cost energy. t: { to: 'cell', i } or { to: 'meet', id }
const side = (t) => (t.to === 'meet' ? 'out' : 'in');
export const cost = (G, t) => (G.used[side(t)] ? EXTRA : 0);
export const targets = (G) => [...G.row.map((w) => ({ to: 'meet', id: w.id })), ...G.cell.map((_, i) => ({ to: 'cell', i }))];
export function ok(G, h, t) { const c = G.hand[h]; if (G.over || !c || asleep(G, c) || cost(G, t) > G.energy) return false; return c.k !== 'virus' || (t.to === 'cell' && mine(G.cell[t.i]) && sign(G.cell[t.i].k) === 'C'); }     // only a part that can read takes a virus in
// what a card does there, before anything happens
export function tell(G, h, t) { const c = G.hand[h]; if (t.to === 'meet') { const w = G.row.find((x) => x.id === t.id); return c.v >= w.n ? { win: true, card: c.v + 1 } : { left: w.n - c.v, card: c.v >> 1, eaten: c.v < 2 }; }
  const old = G.cell[t.i], foe = old && !mine(old); if (c.k === 'virus') return { reads: true, old, now: old.v + TUNE.reads }; return foe ? (c.v >= old.v ? { out: true, old } : { left: old.v - c.v, card: c.v >> 1, eaten: c.v < 2, old, foe }) : { old, now: c.v }; }
export function play(G0, h, t) { const G = clone(G0), c = G.hand[h], x = tell(G, h, t), say = (s) => G.log.push(s), back = () => { if (x.eaten) return say(`Your ${low(nm(c.k))} is gone.`); c.v = x.card; G.disc.push(c); }; G.energy -= cost(G, t); G.used[side(t)]++; G.hand.splice(h, 1); G.log = [];
  if (t.to === 'meet') { const w = G.row.find((q) => q.id === t.id); if (x.win) { G.row = G.row.filter((q) => q !== w); G.st[w.k + (w.here ? ' late' : ' early')] = (G.st[w.k + (w.here ? ' late' : ' early')] || 0) + 1; c.v++; G.disc.push(c); if (w.bag) { w.bag.v += HELD; G.disc.push(w.bag); say(`You have your ${low(nm(w.bag.k))} back, and it has learned a thing or two: ${w.bag.v}.`); } else say(`${who(w.k)} ${w.k === 'fog' ? 'lifts' : 'is gone'}. Your card grows to ${c.v}.`); } else { w.n = x.left; say(`${who(w.k)} is down to ${w.n}.`); back(); } }
  else { const old = G.cell[t.i]; if (x.reads) { old.v = x.now; old.m += TUNE.reads; G.st['virus read'] = (G.st['virus read'] || 0) + 1; say(`${nm(old.k)} reads the virus, and keeps the good bits: ${old.v}.`); } else if (x.foe) { old.v = x.left; say(`${nm(old.k)} is down to ${old.v}.`); back(); } else { G.cell[t.i] = part(c); if (x.out) { say(old.k === 'lodger' ? 'The lodger is out on the street.' : `The wild ${low(nm(old.k))} is cut out, and gone for good.`); G.st[(old.rogue ? 'rays' : 'lodger') + ' late'] = (G.st[(old.rogue ? 'rays' : 'lodger') + ' late'] || 0) + 1; } else if (old) { G.disc.push({ k: old.k, v: old.m, id: old.id }); say(`${nm(c.k)} takes over. ${nm(old.k)} goes to the deck, and heals there.`); } else say(`${nm(c.k)} fills the empty place.`); } }
  return few(G); }
const few = (G) => (loose(G).filter((c) => c.k !== 'virus').length < FEWEST ? over(G, false, 'Out of cards', 'Fewer than three left that do anything. Life went on, elsewhere.') : G);

const weakest = (G) => G.cell.reduce((b, p, i) => (mine(p) && (b < 0 || p.v < G.cell[b].v) ? i : b), -1);
// ── the end of a turn ──
// who acts now
export const due = (G) => G.row.filter((w) => !w.here && w.t <= 1);
// everything the end of this turn does, in numbers and in order: hits first, then who moves in, then what grows
export function ahead(G0) { const G = clone(G0), hits = [], news = [];
  G.energy += income(G);
  for (const w of due(G)) if (!w.trouble) { let n = w.n, i = aimAt(G, w), go = PLACES; const h = { id: w.id, k: w.k, n, steps: [] }; while (n > 0 && i >= 0 && go--) { const p = G.cell[i], d = Math.min(n, p.v); n -= d; p.v -= d; h.steps.push({ i, d, gone: !p.v }); if (!p.v) { if (p.rogue || p.k === 'lodger') news.push({ k: 'shot', i, was: p.k }); G.cell[i] = null; } i = next(G.cell, i); } hits.push(h); }
  G.row = G.row.filter((w) => !hits.some((h) => h.id === w.id));
  if (!G.cell.some(Boolean)) return { G, hits, news };
  for (const w of due(G)) { if (w.k === 'virus') { for (let k = 0; k < TUNE.copies; k++) G.disc.push(card(G, 'virus', 0)); G.row = G.row.filter((x) => x !== w); news.push({ k: 'virus', id: w.id }); }
    else if (w.k === 'lodger') { let i = G.cell.findIndex((p) => !p); if (i < 0) i = aimAt(G, w); const old = G.cell[i]; if (old && mine(old)) G.disc.push({ k: old.k, v: old.m, id: old.id }); G.cell[i] = { k: 'lodger', v: w.n, m: w.n, id: w.id, new: true }; G.row = G.row.filter((x) => x !== w); news.push({ k: 'lodger', i, id: w.id, out: old?.k }); }
    else if (w.k === 'rays') { const i = aimAt(G, w), p = G.cell[i]; G.row = G.row.filter((x) => x !== w); if (p) { p.rogue = true; p.new = true; news.push({ k: 'rogue', i, id: w.id }); } }
    else { if (w.k === 'thief') { const c = best(G); if (!c) continue; for (const l of ['hand', 'deck', 'disc']) G[l] = G[l].filter((x) => x.id !== c.id); w.bag = c; } if (w.k === 'numb') w.sign = sleepers(G); w.here = true; w.t = 0; news.push({ k: w.k, id: w.id, card: w.bag?.k }); } }
  for (const c of G.hand) if (c.k === 'virus' && TUNE.burst) { const i = weakest(G); if (i < 0) break; news.push({ k: 'burst', i }); if ((G.cell[i].v -= TUNE.burst) < 1) G.cell[i] = null; }
  G.cell.forEach((p, i) => { if (!p || mine(p)) return; if (p.new) { delete p.new; return; } if (p.rogue) p.v += TUNE.wild; p.m = Math.max(p.m, p.v); for (const j of [(i + 1) % PLACES, (i + PLACES - 1) % PLACES]) if (mine(G.cell[j])) { if ((G.cell[j].v -= TUNE.bite) < 1) G.cell[j] = null; news.push({ k: 'eats', i: j, by: i }); } });
  return { G, hits, news }; }
export function end(G0) { const x = ahead(G0), G = x.G, t = G.turn; G.log = []; const last = x.hits.filter((h) => h.steps.length).at(-1);
  const lost = (h, p) => over(G, false, h, p);
  for (const h of x.hits) G.log.push(`${who(h.k)} hits for ${h.n}.`);
  for (const n of x.news) G.log.push({ virus: 'Two virus cards lie in your deck.', lodger: 'The lodger moves in.', rogue: 'One of your own stops listening.', numb: 'Two signs fall asleep.', thief: `The thief has your ${low(nm(n.card || 'gene'))}.`, fog: 'Fog. You can’t see far.', shot: 'The hit took what you wanted rid of. Thank you.' }[n.k] || '');
  if (!G.cell.some(mine)) return lost(last?.k === 'cold' ? 'The ice took you' : G.cell.some(Boolean) ? 'None of it is you any more' : 'Nothing left to live in', last?.k === 'cold' ? `It asked for ${ICE} from the first turn on.` : G.cell.some(Boolean) ? 'The cell is doing fine. It just isn’t yours.' : last ? `${who(last.k)} took the last part. It had been counting down out loud.` : 'It came apart from the inside, one small burst at a time.');
  if (t >= LAST) return over(G, true, 'You lived through the ice', `Three ages, and ${G.cell.filter(mine).length} parts still answer to you.`);
  for (const w of G.row) if (!w.here) w.t--;
  // unused virus cards copy themselves
  const v = G.hand.filter((c) => c.k === 'virus').length, all = loose(G).filter((c) => c.k === 'virus').length; for (let i = 0; i < Math.min(v, MOST - all); i++) { G.disc.push(card(G, 'virus', 0)); G.log.push('An unused virus has copied itself.'); }
  G.disc.push(...G.hand); G.hand = [];
  if (t % AGE === 0) { for (const w of G.row.filter((q) => q.here)) { G.st[w.k + ' stayed'] = (G.st[w.k + ' stayed'] || 0) + 1; G.log.push(w.k === 'thief' ? `The thief is gone, and so is your ${low(nm(w.bag.k))}.` : w.k === 'fog' ? 'The fog lifts by itself.' : 'What was asleep wakes up.'); } G.row = G.row.filter((w) => !w.here); G.cell.forEach((p, i) => { if (p?.k === 'lodger') { G.cell[i] = { k: 'mito', v: p.v + RENT, m: p.v + RENT, id: p.id }; G.st['lodger stayed'] = (G.st['lodger stayed'] || 0) + 1; G.log.push('The lodger pays rent now. It has become a part of you.'); } }); G.fresh = age(t) + 1; } else delete G.fresh;
  G.turn++; G.used = { in: 0, out: 0 }; if (G.row.filter((w) => w.k !== 'cold').length < 4) { if (COMES[G.turn] === 't') trouble(G); else if (COMES[G.turn] === 'b') biter(G); }
  deal(G); return few(G); }
