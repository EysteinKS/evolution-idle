// Three games that share cards. One life of 36 turns: every turn the cell, every third turn the animal, every ninth turn the town.
// Cards go up, rules and trouble come down. No page and no pictures here, only what happens. All numbers were tuned with bot.mjs.
const clone = (o) => structuredClone(o);
// One card, three faces. The number and the sign stay.
export const FAM = { enzyme: ['jaws', 'cooking', 'F'], starch: ['gut', 'farming', 'F'], mito: ['wings', 'steam', 'F'], chloroplast: ['teeth', 'fire', 'F'], flagellum: ['longlegs', 'wheel', 'T'], cilia: ['fins', 'sails', 'T'], fibre: ['claws', 'roads', 'T'], receptor: ['eyes', 'telescope', 'C'], nucleus: ['brain', 'printing', 'C'], gene: ['song', 'stories', 'C'], membrane: ['fur', 'houses', 'B'], bubble: ['skin', 'granary', 'B'], spore: ['shell', 'walls', 'B'] };
export const face = (c, layer) => (layer ? FAM[c.f]?.[layer - 1] : c.f) || c.f, sign = (c) => FAM[c?.f]?.[2] || 'N';
export const SIGNS = { F: 'Food', T: 'Thread', C: 'Code', B: 'Bag' }, PLAIN = { F: 'enzyme', T: 'fibre', C: 'gene', B: 'bubble' };
export const GEN = 3, AGE = 9, LAST = 36, PLACES = 5, HAND = 3, SITES = 4, SLOTS = 3, BAD = 3;
export const TUNE = { extra: 6, base: 4, grow: 0.32, trouble: 4, tgrow: 0.26, wild: 2, ask: 5, askGrow: 1.5, food0: 12, folk0: 8, folkUp: 3, feeds: 2, line: 24, trees: 1, price0: 11, priceUp: 5, ice: 32, iceAsk: 34, meat: 1, eats: 1, crowd: 0.5, few: 3, ageUp: 1, lone: 0 };
export const AGES = ['The wild', 'The fields', 'The town', 'The engine'];
// what every age brings to the cell by itself
export const BRINGS = [['numb', 'lodger'], ['virus', 'lodger'], ['many', 'thief'], ['rays', 'numb']];
export const VISITORS = { hungry: 'Something hungry', quick: 'Something quick', giant: 'Something enormous', many: 'A swarm', cold: 'The ice', numb: 'Something numbing', lodger: 'A lodger', thief: 'A thief', virus: 'A virus', rays: 'Soot and hard light' };
export const TROUBLE = ['numb', 'lodger', 'thief', 'virus', 'rays'];
// Ideas: each changes a rule in all three games, and each brings trouble of its own
export const IDEAS = {
  cooking: { n: 'Cooking', s: 'F', cell: 'Food parts earn double', body: 'Eats a quarter less', town: 'Every cook feeds 1 more', bad: 'virus', why: 'Cattle bring measles' },
  writing: { n: 'Writing', s: 'C', cell: 'You draw four cards', body: 'Four young, not three', town: 'New ideas cost 4 less', bad: 'thief', why: 'Letters bring thieves' },
  medicine: { n: 'Medicine', s: 'C', cell: 'What moved in is gone after a generation', body: 'Survives four bad generations, not three', town: '3 more people', bad: 'tough', why: 'What survives medicine is 2 stronger' },
  walls: { n: 'Walls', s: 'B', cell: 'Every hit is 2 smaller', body: 'The back helps with everything, by half', town: 'Every cleaner cleans 1 more', bad: 'many', why: 'Crowded towns bring swarms' },
  steam: { n: 'Steam', s: 'F', cell: 'The second card is free', body: 'The road asks 6 less', town: 'All work counts double. So does its smoke', bad: 'rays', why: 'Soot turns parts against you' },
  printing: { n: 'Printing', s: 'C', cell: 'A copy stays when a part goes up', body: 'A copy stays when a part goes up', town: 'Every thinker has 1 idea more', bad: 'virus', why: 'What is copied can be copied wrong' },
  sails: { n: 'Sails', s: 'T', cell: 'Food for every kind of part, 1 each', body: 'You choose between two roads', town: 'Every carrier carries 1 more', bad: 'lodger', why: 'Somebody always travels along' } };
export const JOBS = { head: 'Meets', back: 'Shields', belly: 'Feeds', legs: 'Moves' }, ON = Object.keys(JOBS);
// What the world asks of an animal: one place, one number, and one sign that counts double
export const ASKS = { other: { n: 'A rival', at: ['head', 'legs'], s: 'F' }, night: { n: 'Night', at: ['head'], s: 'C' }, winter: { n: 'Winter', at: ['back'], s: 'B' }, river: { n: 'A river', at: ['legs'], s: 'T' }, lean: { n: 'Drought', at: ['belly'], s: 'F' }, ice: { n: 'The ice', at: ['back'], s: 'B' } };
export const WAYS = { hunter: { n: 'Hunter', t: 'Meets others. Win, and there is meat', asks: ['other', 'other', 'night', 'winter', 'river', 'lean'] }, herd: { n: 'Herd', t: 'Takes the road. You choose one of two', asks: ['river', 'river', 'winter', 'other', 'lean', 'night'] }, rooted: { n: 'Rooted', t: 'Stays, whatever the weather. What stays on grows twice as fast', asks: ['winter', 'winter', 'lean', 'night', 'river', 'lean'] }, swarm: { n: 'Swarm', t: 'Five young instead of three', asks: ['lean', 'lean', 'other', 'night', 'winter', 'river'] } };

// chance is part of the position, so a position can be copied and played again
const rnd = (G) => { G.s = (G.s + 0x6d2b79f5) | 0; let t = Math.imul(G.s ^ (G.s >>> 15), 1 | G.s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (G, a, b) => a + Math.floor(rnd(G) * (b - a + 1)), pick = (G, l) => l[Math.floor(rnd(G) * l.length)], shuffle = (G, l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd(G) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const card = (G, f, v) => ({ id: ++G.ids, f, v }), part = (c) => ({ ...c, m: c.v }), healed = (p) => ({ id: p.id, f: p.f, v: p.m || p.v });
const draw = (G, L, n) => { while (L.hand.length < n) { if (!L.deck.length) { if (!L.disc.length) break; L.deck = shuffle(G, L.disc.map((c) => (c.full ? { id: c.id, f: c.f, v: c.full } : c))); L.disc = []; } L.hand.push(L.deck.pop()); } };
export const gen = (G) => Math.ceil(G.turn / GEN), age = (G) => Math.ceil(G.turn / AGE), has = (G, i) => G.town.kept.includes(i), layers = (G) => (G.town.on ? 3 : G.body.on ? 2 : 1);
const over = (G, won, h, p) => { G.over = { won, h, p }; return G; };

// ── the cell: arrange ──
export const mine = (p) => !!p && !p.rogue && p.f !== 'lodger', here = (G, k) => G.row.find((w) => w.here && w.k === k);
// a part earns by belonging: 1 food for each neighbour of its sign, so 2 for every link. Alone it earns TUNE.lone
export const near = (G, i) => { const L = G.cell.ring; return mine(L[i]) ? [1, -1].filter((d) => { const q = L[(i + d + PLACES) % PLACES]; return mine(q) && sign(q) === sign(L[i]); }).length : 0; };
export const earns = (G, i) => { const p = G.cell.ring[i]; return mine(p) ? (TUNE.lone + near(G, i)) * (has(G, 'cooking') && sign(p) === 'F' ? 2 : 1) : 0; };
export const income = (G) => G.cell.ring.reduce((a, _, i) => a + earns(G, i), 0) + (has(G, 'sails') ? new Set(G.cell.ring.filter(mine).map(sign)).size : 0);
const loose = (G) => [...G.cell.hand, ...G.cell.deck, ...G.cell.disc].filter((c) => c.f !== 'virus');
export const best = (G) => loose(G).sort((a, b) => b.v - a.v || a.id - b.id)[0], sleeps = (G) => { const n = {}; for (const c of loose(G)) n[sign(c)] = (n[sign(c)] || 0) + c.v; return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || 'F'; };
export const asleep = (G, c) => { const w = here(G, 'numb'); return !!w && c.f !== 'virus' && sign(c) === w.sign; };
export const shield = (G) => (G.body.on ? ON.filter((p) => G.body.on_[p]).length : 0) + (has(G, 'walls') ? 2 : 0);
const seatFrom = (L, i) => { for (let d = 0; d < PLACES; d++) if (L[(i + d) % PLACES]) return (i + d) % PLACES; return -1; };
export const aimAt = (G, w) => { const L = G.cell.ring; if (w.k === 'rays') return L.reduce((b, p, i) => (mine(p) && (b < 0 || p.v > L[b].v) ? i : b), -1); if (w.k === 'lodger') { const e = L.findIndex((p) => !p); if (e >= 0) return e; } return seatFrom(L, w.aim); };
const visitor = (G, k, n, t, from) => ({ id: ++G.ids, k, n: Math.max(2, Math.round(n)), t, aim: int(G, 0, PLACES - 1), ...(from ? { from } : {}) });
function biter(G) { const n = TUNE.base + G.turn * TUNE.grow, crowd = has(G, 'walls') || age(G) === 3, k = crowd && rnd(G) < TUNE.crowd ? 'many' : pick(G, G.turn < 6 ? ['hungry', 'quick'] : ['hungry', 'quick', 'giant']); G.row.push(visitor(G, k, (k === 'giant' ? n * 1.4 : k === 'quick' ? n * 0.8 : n) + int(G, -1, 1), k === 'giant' ? 4 : k === 'quick' ? 2 : 3, k === 'many' && has(G, 'walls') ? 'walls' : '')); }
function trouble(G) { const mineToo = G.town.kept.filter((i) => TROUBLE.includes(IDEAS[i].bad)), l = [...BRINGS[age(G) - 1].filter((k) => k !== 'many').map((k) => [k, '']), ...mineToo.map((i) => [IDEAS[i].bad, i]), ...(G.town.smoke * 2 >= TUNE.line ? [['rays', 'smoke']] : [])].filter(([k]) => !G.row.some((w) => w.k === k) && !(k === 'virus' && [...G.cell.hand, ...G.cell.deck, ...G.cell.disc].some((c) => c.f === 'virus'))); if (!l.length) return biter(G); const [k, from] = pick(G, l); G.row.push(visitor(G, k, TUNE.trouble + G.turn * TUNE.tgrow + (has(G, 'medicine') ? 2 : 0) + int(G, 0, 1), 2, from)); }
// the first card of a turn is free, and so is filling an empty place. Anything more costs food
const fills = (G, t) => t?.to === 'cell' && !G.cell.ring[t.i];
export const extra = (G, t) => (!G.cell.played || fills(G, t) ? 0 : has(G, 'steam') && G.cell.played < 2 ? 0 : TUNE.extra);
export const targets = (G) => [...G.row.map((w) => ({ to: 'meet', id: w.id })), ...G.cell.ring.map((_, i) => ({ to: 'cell', i }))];
export function ok(G, h, t) { const c = G.cell.hand[h]; if (G.over || G.at !== 0 || !c || asleep(G, c) || extra(G, t) > G.food) return false; const p = t.to === 'cell' && G.cell.ring[t.i]; return c.f !== 'virus' || (mine(p) && sign(p) === 'C'); }
// what a card would do there, before anything happens
export function tell(G, h, t) { const c = G.cell.hand[h], half = Math.floor(c.v / 2); if (t.to === 'meet') { const w = G.row.find((x) => x.id === t.id); return c.v >= w.n ? { win: true, now: c.v + 1 } : { left: w.n - c.v, now: half }; }
  const old = G.cell.ring[t.i]; if (c.f === 'virus') return { reads: true, old, now: old.v + 1 }; if (old && !mine(old)) return c.v >= old.v ? { out: true, old } : { foe: true, old, left: old.v - c.v, now: half }; return { old }; }
export function play(G0, h, t) { const G = clone(G0), C = G.cell, c = C.hand[h], x = tell(G, h, t); G.food -= extra(G, t); if (!fills(G, t)) C.played++; C.hand.splice(h, 1); G.log = []; const worn = () => { if (x.now) C.disc.push({ ...c, v: x.now, full: c.full || c.v }); };      // it rests, and is itself again when the deck is shuffled
  if (t.to === 'meet') { const w = G.row.find((q) => q.id === t.id); if (x.win) { G.row = G.row.filter((q) => q !== w); C.disc.push({ ...c, v: x.now }); if (w.bag) C.disc.push({ ...w.bag, v: w.bag.v + 1 }); G.beaten = (G.beaten || 0) + 1; } else { w.n = x.left; worn(); } }
  else if (x.reads) { x.old.v++; x.old.m = Math.max(x.old.m, x.old.v); } else if (x.foe) { x.old.v = x.left; worn(); } else { C.ring[t.i] = part(c); if (mine(x.old)) C.hand.push(healed(x.old)); }
  return G; }
// the end of a turn, worked out before it happens. ev: what will happen, in order
export function ahead(G0) { const G = clone(G0), L = G.cell.ring, ev = []; G.food += income(G); const due = G.row.filter((w) => !w.here && w.t <= 1), s = shield(G); let rest = 0;
  for (const w of due.filter((w) => !TROUBLE.includes(w.k))) { let n = Math.max(0, w.n - (w.k === 'cold' ? 0 : s)), i = seatFrom(L, w.aim); const e = { k: 'hit', id: w.id, who: w.k, n, steps: [] }; for (let go = 0; n > 0 && i >= 0 && go < PLACES; go++) { const d = Math.min(n, L[i].v); n -= d; L[i].v -= d; e.steps.push({ i, d, gone: !L[i].v }); if (!L[i].v) L[i] = null; i = seatFrom(L, (i + 1) % PLACES); } if (n > 0) { e.rest = n; rest += n; } ev.push(e); }
  for (const w of due.filter((w) => TROUBLE.includes(w.k))) { const e = { k: w.k, id: w.id }; if (w.k === 'virus') { G.cell.disc.push(card(G, 'virus', 0), card(G, 'virus', 0)); w.out = 1; } else if (w.k === 'lodger') { const i = aimAt(G, w), old = L[i]; if (mine(old)) G.cell.disc.push(healed(old)); L[i] = { id: w.id, f: 'lodger', v: w.n, m: w.n }; e.i = i; w.out = 1; } else if (w.k === 'rays') { const i = aimAt(G, w); w.out = 1; if (i >= 0) { L[i].rogue = L[i].fresh = true; e.i = i; } } else { if (w.k === 'thief') { const c = best(G); if (!c) continue; for (const l of ['hand', 'deck', 'disc']) G.cell[l] = G.cell[l].filter((x) => x.id !== c.id); w.bag = c; e.card = c; } if (w.k === 'numb') w.sign = e.sign = sleeps(G); w.here = true; } ev.push(e); }
  G.row = G.row.filter((w) => !w.out && !(due.includes(w) && !TROUBLE.includes(w.k)));
  for (const c of G.cell.hand) if (c.f === 'virus') { const i = L.reduce((b, p, j) => (mine(p) && (b < 0 || p.v < L[b].v) ? j : b), -1); if (i >= 0) { ev.push({ k: 'burst', i }); if (!--L[i].v) L[i] = null; } if ([...G.cell.deck, ...G.cell.disc].filter((x) => x.f === 'virus').length < 5) G.cell.disc.push(card(G, 'virus', 0)); }
  L.forEach((p, i) => { if (!p?.rogue) return; if (p.fresh) { delete p.fresh; return; } p.v += TUNE.wild; p.m = Math.max(p.m, p.v); for (const j of [(i + 1) % PLACES, (i + PLACES - 1) % PLACES]) if (mine(L[j])) { ev.push({ k: 'eaten', i: j, by: i }); if (!--L[j].v) L[j] = null; } });
  if (rest && G.body.on) { const p = ev.some((e) => e.who === 'cold') && G.body.on_.back ? 'back' : ON.filter((q) => G.body.on_[q]).sort((a, b) => G.body.on_[b].v - G.body.on_[a].v)[0]; if (p) { const q = G.body.on_[p], d = Math.min(q.v, rest); q.v -= d; ev.push({ k: 'up', p, d, gone: !q.v }); if (!q.v) G.body.on_[p] = null; } }
  return { G, ev }; }
const wakeCell = (G) => { const C = G.cell; C.disc.push(...C.hand); C.hand = []; C.played = 0; draw(G, C, HAND + (has(G, 'writing') ? 1 : 0)); };
export function endTurn(G0) { const x = ahead(G0), G = x.G; G.log = x.ev; if (!G.cell.ring.some(mine) && !G.body.on) return over(G, false, 'Nothing left to live in', 'A cell with nobody above it. That was all of you.');
  for (const w of G.row) if (!w.here) w.t--;
  if (G.turn % GEN) return next(G);
  // a generation is over: what stayed in the ring has grown
  for (const p of G.cell.ring) if (mine(p)) { p.m++; p.v = Math.min(p.m, p.v + 2); }
  if (has(G, 'medicine')) { G.row = G.row.filter((w) => { if (w.here && w.bag) G.cell.disc.push(w.bag); return !w.here; }); G.cell.ring = G.cell.ring.map((p) => (p && !mine(p) ? null : p)); }
  if (G.turn % AGE === 0) { G.row = G.row.filter((w) => !w.here); G.cell.ring = G.cell.ring.map((p) => (p?.f === 'lodger' ? { id: p.id, f: 'mito', v: p.v + 1, m: p.v + 1 } : p)); }
  if (!G.body.on) birth(G); G.at = 1; const B = G.body; B.played = 0; B.sent = 0; B.disc.push(...B.hand); B.hand = []; draw(G, B, (B.way === 'swarm' ? 5 : HAND) + (has(G, 'writing') ? 1 : 0)); return G; }
function next(G) { G.at = 0; G.turn++; const t = (G.turn - 1) % GEN; if (G.row.filter((w) => w.k !== 'cold').length < 3) (t === 1 ? trouble : biter)(G); if (G.turn === LAST - 8) G.row.unshift({ ...visitor(G, 'cold', TUNE.ice, 9), aim: 0 }); wakeCell(G); return G; }

// ── the animal: adapt ──
function birth(G) { const B = G.body; B.on = true; B.on_ = { head: part(card(G, 'enzyme', 4)), back: null, belly: null, legs: part(card(G, 'fibre', 3)) }; B.deck = shuffle(G, [['membrane', 4], ['flagellum', 4], ['receptor', 4], ['starch', 4], ['spore', 3], ['cilia', 3], ['chloroplast', 3]].map(([f, v]) => card(G, f, v))); }
export const askN = (G, g) => Math.round(TUNE.ask + g * TUNE.askGrow);
const newAsk = (G, g, not) => { if (g > LAST / GEN) return null; const k = g >= LAST / GEN ? 'ice' : pick(G, WAYS[G.body.way].asks.filter((x) => x !== not)); return { k, n: k === 'ice' ? TUNE.iceAsk : askN(G, g) }; };
export function live(G0, way) { const G = clone(G0); G.body.way = way; const g = gen(G); G.body.asks = [0, 1, 2].map((i) => newAsk(G, g + i)); if (way === 'herd') G.body.other = newAsk(G, g, G.body.asks[0].k); if (way === 'swarm') draw(G, G.body, 5); return G; }
export const forks = (G) => G.body.on && (G.body.way === 'herd' || has(G, 'sails')) && !!G.body.other;
export function road(G0) { const G = clone(G0), B = G.body; [B.asks[0], B.other] = [B.other, B.asks[0]]; return G; }
export const carried = (G) => G.town.works.reduce((a, w) => a + (w && sign(w) === 'T' ? w.at * does(G, 'T') : 0), 0);
export const asked = (G, a = G.body.asks[0]) => Math.max(1, a.n - Math.floor(carried(G) / 2) - (has(G, 'steam') && a.k === 'river' ? 6 : 0));
export const counts = (G, p, a) => { const q = G.body.on_[p]; return q ? q.v * (sign(q) === ASKS[a.k].s ? 2 : 1) : 0; };
// the place that answers, and with how much
export const answer = (G, a = G.body.asks[0]) => { const p = ASKS[a.k].at.slice().sort((x, y) => counts(G, y, a) - counts(G, x, a))[0], back = has(G, 'walls') && p !== 'back' ? Math.floor((G.body.on_.back?.v || 0) / 2) : 0; return { p, n: counts(G, p, a) + back }; };
export const eats = (G) => Math.ceil(ON.reduce((a, p) => a + (G.body.on_[p]?.v || 0), 0) * TUNE.eats * (has(G, 'cooking') ? 0.75 : 1));
export const mostBad = (G) => BAD + (has(G, 'medicine') ? 1 : 0);
// a young one takes over half of what stood there
export const inherits = (old) => (old ? Math.floor(old.m / 2) : 0);
export function grow(G0, h, p) { const G = clone(G0), B = G.body, c = B.hand[h], old = B.on_[p]; B.hand.splice(h, 1); B.on_[p] = { ...part({ ...c, v: c.v + inherits(old) }), fresh: true }; if (old) B.disc.push({ ...healed(old), v: old.m - inherits(old) }); B.played = 1; return G; }
// a part of the ring goes up, turns over, and is one of the young. Once in a generation
export function sendUp(G0, i) { const G = clone(G0), p = G.cell.ring[i]; G.body.sent = 1; G.body.hand.push(healed(p)); G.cell.ring[i] = has(G, 'printing') ? { ...p, id: ++G.ids } : null; if (!has(G, 'printing')) G.cell.disc.push(card(G, PLAIN[sign(p)], 2)); return G; }
export function preview(G) { const need = eats(G), work = made(G), food = G.food + work.food, a = G.body.asks[0], n = asked(G, a), w = answer(G, a), good = w.n >= n; return { need, food, fed: food >= need, a, n, w, good, meat: good && G.body.way === 'hunter' && a.k === 'other' ? n * TUNE.meat : 0, bad: !good || food < need, work }; }
export function generation(G0) { const x = preview(G0), G = clone(G0), B = G.body, T = G.town; G.log = []; G.food = Math.max(0, x.food - x.need) + x.meat; for (const p of ON) { const q = B.on_[p]; if (!q) continue; if (q.fresh) delete q.fresh; else if (B.way === 'rooted') { q.m++; q.v++; } q.v = Math.min(q.m, q.v + 2); } const w = B.on_[x.w.p]; if (x.good && w) { w.m++; w.v++; } B.bad = x.bad ? B.bad + 1 : 0; const cold = x.a.k === 'ice' ? Math.max(0, x.n - x.w.n) : 0; G.last = { fed: x.fed, good: x.good, a: x.a, p: x.w.p, cold };
  if (T.on) { T.ideas += x.work.ideas; T.smoke = Math.max(0, T.smoke + x.work.smoke); if (T.smoke >= TUNE.line) return over(G, false, 'It did it to itself', 'The animal could carry the town. Nobody could breathe there.'); }
  if (cold) { if (!T.on) return over(G, false, 'The ice took you', `It asked for ${x.n}, and the back had ${x.w.n}.`); T.people -= cold; trim(G); if (T.people < TUNE.few) return over(G, false, 'The ice took the town', `The animal was ${cold} short, and the rest went up. That was one of you for each.`); }
  if (B.bad >= mostBad(G)) { if (!T.on) return over(G, false, 'The last of its kind', `${mostBad(G)} bad generations in a row. Something else lives here now.`); T.people = Math.floor(T.people / 2); for (const p of ON) if (B.on_[p]) { const q = B.on_[p]; q.v = q.m = Math.max(1, Math.ceil(q.m / 2)); } B.bad = 0; G.last.fell = true; trim(G); if (T.people < TUNE.few) return over(G, false, 'Too few to go on', 'The animal fell, and the town was on it.'); }
  if (G.turn >= LAST) return over(G, true, 'You lived through the ice', `${T.people} people see the spring, on the back of something with ${ON.filter((p) => B.on_[p]).length} parts.`);
  B.asks.shift(); B.asks.push(newAsk(G, gen(G) + 3)); B.asks = B.asks.filter(Boolean); B.other = B.way === 'herd' || has(G, 'sails') ? newAsk(G, gen(G) + 1, B.asks[0].k) : null; if (B.asks[0].k === 'ice') B.other = null;
  if (G.turn % AGE) return next(G);
  for (const w of T.works) if (w && w.at >= w.v) w.v++;      // a full house builds on
  if (!T.on) found(G); G.at = 2;
  // with every age, all the cards in the three decks grow
  for (const L of [G.cell, B, T]) for (const l of ['deck', 'disc', 'hand']) for (const c of L[l]) if (c.f !== 'virus') { c.v += TUNE.ageUp; if (c.full) c.full += TUNE.ageUp; }
  T.played = T.sent = 0; T.disc.push(...T.hand); T.hand = []; draw(G, T, HAND); if (T.born) { T.people += TUNE.folkUp; } const p = price(G); if (!T.born || (T.ideas >= p && T.kept.length < SLOTS)) { if (T.born) T.ideas -= p; T.offer = shuffle(G, Object.keys(IDEAS).filter((i) => !T.kept.includes(i))).slice(0, 3); } T.born = true; return G; }

// ── the town: govern ──
function found(G) { const T = G.town; T.on = true; T.people = TUNE.folk0; T.works = [{ ...card(G, 'enzyme', 4), at: 0 }, { ...card(G, 'gene', 4), at: 0 }, null, null]; T.deck = shuffle(G, [['membrane', 4], ['fibre', 4], ['nucleus', 4], ['enzyme', 5], ['bubble', 3], ['cilia', 3]].map(([f, v]) => card(G, f, v))); }
export const price = (G) => TUNE.price0 + TUNE.priceUp * Math.max(0, G.town.kept.length - 1) - (has(G, 'writing') ? 4 : 0);
// what one pair of hands does in a generation, by the sign of the work
export const does = (G, s) => ({ F: TUNE.feeds + (has(G, 'cooking') ? 1 : 0), T: 1 + (has(G, 'sails') ? 1 : 0), C: 1 + (has(G, 'printing') ? 1 : 0), B: 1 + (has(G, 'walls') ? 1 : 0) }[s] * (has(G, 'steam') ? 2 : 1));
export function made(G) { const o = { food: 0, ideas: 0, smoke: 0, carry: 0 }; if (!G.town.on) return o; const st = has(G, 'steam') ? 2 : 1; for (const w of G.town.works) { if (!w?.at) continue; const s = sign(w), n = w.at * does(G, s); if (s === 'F') o.food += n; if (s === 'C') o.ideas += n; if (s === 'T') o.carry += n; if (s === 'B') o.smoke -= n; else o.smoke += w.at * st; } o.smoke -= TUNE.trees; return o; }
export const idle = (G) => G.town.people - G.town.works.reduce((a, w) => a + (w?.at || 0), 0);
const trim = (G) => { while (idle(G) < 0 && G.town.works.some((x) => x?.at)) { const w = G.town.works.filter((x) => x?.at).sort((a, b) => b.at - a.at)[0]; w.at--; } };
export function build(G0, h, i) { const G = clone(G0), T = G.town, c = T.hand[h], old = T.works[i]; T.hand.splice(h, 1); const more = old ? Math.floor(old.v / 2) : 0; T.works[i] = { ...c, v: c.v + more, at: 0 }; if (old) { T.disc.push({ id: old.id, f: old.f, v: old.v - more }); T.works[i].at = Math.min(c.v + more, old.at); } T.played = 1; return G; }
export function lift(G0, p) { const G = clone(G0), q = G.body.on_[p]; G.town.sent = 1; G.town.hand.push(healed(q)); G.body.on_[p] = has(G, 'printing') ? { ...q, id: ++G.ids } : null; return G; }
export function staff(G0, i, d) { const G = clone(G0), w = G.town.works[i]; if (!w) return G; const n = Math.max(0, Math.min(w.v, w.at + d)); if (n - w.at <= idle(G)) w.at = n; return G; }
export function keep(G0, k) { const G = clone(G0), T = G.town; T.kept.push(k); T.offer = null; if (k === 'medicine') T.people += 3; return G; }
export const rule = (G0) => next(clone(G0));

export function start(seed) { const G = { turn: 1, at: 0, s: seed | 0, ids: 0, food: TUNE.food0, row: [], log: [], over: null, cell: { ring: [], deck: [], hand: [], disc: [], played: 0 }, body: { on: false, on_: {}, deck: [], hand: [], disc: [], bad: 0, asks: [] }, town: { on: false, works: [], deck: [], hand: [], disc: [], kept: [], ideas: 0, smoke: 0, people: 0 } };
  G.cell.ring = [['enzyme', 4], ['chloroplast', 3], ['flagellum', 3], ['receptor', 3], ['membrane', 4]].map(([f, v]) => part(card(G, f, v))); G.cell.deck = shuffle(G, [['enzyme', 5], ['starch', 4], ['chloroplast', 2], ['fibre', 5], ['cilia', 4], ['flagellum', 2], ['gene', 5], ['nucleus', 4], ['receptor', 2], ['bubble', 5], ['spore', 4], ['membrane', 2]].map(([f, v]) => card(G, f, v)));
  G.row.push(visitor(G, 'hungry', 5, 3)); draw(G, G.cell, HAND); return G; }
