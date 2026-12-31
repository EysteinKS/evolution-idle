// Everything that outlives a life: what you own, what you have found out, goals, challenges and fossils.
import { FAM, ON, PLAIN, MIX, isPlain, up, face, WAYS, EPITHETS, WATERS } from './cards.js?v=9d5148a';
import { start, mine } from './life.js?v=9d5148a'; import { TREES, NODE, refund, sumUp } from './tree.js?v=9d5148a';
export const CURS = ['genes', 'instincts', 'ideas'];
export const newMeta = () => ({ v: 3, cur: { genes: 0, instincts: 0, ideas: 0 }, earned: { genes: 0, instincts: 0, ideas: 0 }, lv: {}, known: {}, met: {}, goals: {}, ranks: {}, chal: null, runs: 0, sing: 0, best: 0,
  deck: { enzyme: 3, fibre: 3, gene: 3, bubble: 3 }, deck1: {}, deck2: {}, world: {}, fossils: [], shelf: {}, reached: 0, auto: {} });

// ── the decks you build between lives ── deck: the cell's. deck1 and deck2: what waits for a creature and a society
export const DECK = 12;
const nodes = TREES.flatMap((t) => t.nodes);
export const unlocked = (M, l) => [...nodes.filter((n) => n.card && n.l === l && M.lv[n.id]).map((n) => n.card), ...CHALLENGES.filter((q) => M.ranks[q.id] && (!l || up(q.card))).map((q) => q.card)].filter((f, i, a) => a.indexOf(f) === i);
// where a card of its own comes from: nobody else gives you that one for a deck
export const giverOf = (f) => CHALLENGES.find((q) => q.card === f);
export const deckKinds = (M) => [...Object.values(PLAIN), ...unlocked(M, 0)], waitKinds = (M, l) => (l ? [...Object.values(PLAIN), ...unlocked(M, l)] : deckKinds(M)), most = (f) => (isPlain(f) ? 6 : 2), deckCount = (d) => Object.values(d).reduce((a, b) => a + b, 0);
export const seedRoom = (M, l) => sumUp(M)['seed' + l] || 0, treasures = (M) => nodes.filter((n) => n.world && M.lv[n.id]).map((n) => n.world), ideasOf = (M) => nodes.filter((n) => n.idea && M.lv[n.id]).map((n) => n.idea);
// After a tree has been taken back: nothing in a deck or in the world that you no longer have.
export function tidy(M) { const have = (l) => waitKinds(M, l); [['deck', 0], ['deck1', 1], ['deck2', 2]].forEach(([d, l]) => { for (const k of Object.keys(M[d])) if (!have(l).includes(k)) delete M[d][k]; while (l && deckCount(M[d]) > seedRoom(M, l)) { const k = Object.keys(M[d]).at(-1); if (!--M[d][k]) delete M[d][k]; } });
  const plain = Object.values(PLAIN); while (deckCount(M.deck) < DECK) { const k = plain.sort((a, b) => (M.deck[a] || 0) - (M.deck[b] || 0))[0]; M.deck[k] = (M.deck[k] || 0) + 1; } for (const w of Object.keys(M.world)) if (!treasures(M).includes(w)) delete M.world[w]; }

// ── a life begins with everything you own ──
export function newLife(M, seed, water = waterOf(M)) { const S = sumUp(M); for (const [k, n] of Object.entries(extras(M))) S[k] = (S[k] || 0) + n; const deck1 = { ...M.deck1 }, last = S.bones && M.fossils.at(-1)?.parts[0]; if (last) deck1[last] = (deck1[last] || 0) + 1;
  return start({ seed, S, deck: M.deck, deck1, deck2: M.deck2, world: M.world, water, chal: M.chal?.id, rank: M.chal?.rank || 1, first: !M.runs, new2: M.reached < 2 }); }

// ── goals: a milestone with a condition, none of them secret ──
const made = (k) => (G) => !!G.st.made[k], met = (k, n) => (G) => (G.st.met[k] || 0) >= n, is = (G, w) => G.body.way === w || G.body.way2 === w, g = (id, l, n, t, pay, ok) => ({ id, l, n, t, pay, ok });
export const GOALS = [
  g('first', 0, 'Somewhere to start', 'Let a part of the cell go up.', 3, (G) => G.st.sent > 0),
  g('chain', 0, 'Holding hands', 'Fill the ring so that every part holds on to a neighbour.', 5, (G) => G.st.linked > 3 && G.st.linked >= G.cell.ring.length - 1),
  g('seven', 0, 'Seven beginnings', 'Find seven pairs that make something new.', 5, (G, M) => foundPairs(M) >= 7),
  g('busy', 0, 'All hands', 'Have three actions at work at once.', 6, (G) => G.st.busy > 2),
  g('munch', 0, 'Worthy opponent', 'Beat somebody of 15 or more.', 5, (G) => G.st.big >= 15),
  g('fed', 0, 'You made it worse', 'Beat somebody you have fed.', 5, (G) => (G.st.fed || 0) > 0),
  g('host', 0, 'Room for one more bed', 'Win over a stranger.', 5, (G) => (G.st.hosts || 0) > 0),
  g('ice', 0, 'Cold feet', 'Live through a great extinction.', 10, (G) => G.st.lived > 0),
  g('mito', 0, 'The lodger', 'Get a mitochondrion. A stray that is swallowed turns into one, and so does a lodger that is left alone until the age ends.', 6, made('mito')),
  g('creature', 0, 'First creature', 'Let enough go up, until something wakes.', 8, (G) => G.body.on),
  g('colony', 0, 'Quite a crowd', 'Have six parts in the ring.', 8, (G) => G.cell.ring.filter(mine).length > 5),
  g('rich', 0, 'Well laid', 'Lay three cards on one treasure.', 8, (G) => (G.st.lays || 0) > 2),
  g('green', 0, 'Lunch from above', 'Get a chloroplast. It moved in the same way.', 10, made('chloroplast')),
  g('breath', 0, 'Deep breath', 'Make 40 food in a single turn.', 12, (G) => G.st.food >= 40),
  g('air', 0, 'It was poison yesterday', 'Get something that breathes oxygen.', 15, made('breather')),
  g('quiet', 0, 'Peace talks', 'Let your Code parts read five viruses in one life.', 12, (G) => G.st.read > 4),
  g('nofood', 0, 'Living on air', 'Wake a creature with no Food in the ring.', 20, (G) => !!G.st.nofood),
  g('fed3', 0, 'You made it much worse', 'Beat somebody you have fed three times.', 25, (G) => (G.st.fed || 0) > 2),
  g('munch3', 0, 'A size too big', 'Beat somebody of 40 or more.', 25, (G) => G.st.big >= 40),
  g('early', 0, 'Early bird', 'Wake a creature before turn 10.', 40, (G) => G.body.on && G.body.born * 3 < 10),
  g('twenty', 0, 'Kitchen chemistry', 'Find twenty pairs that make something new.', 25, (G, M) => foundPairs(M) >= 20),
  g('mono', 0, 'One idea, many times', 'Fill the ring with a single sign.', 40, (G) => !!G.st.mono),
  g('hunter', 1, 'Top of the menu', 'As a hunter, get the better of four rivals in one life.', 6, (G) => is(G, 'hunter') && met('other', 4)(G)),
  g('swarm', 1, 'We are many', 'As a swarm, get through twelve generations.', 6, (G) => is(G, 'swarm') && (G.st.fine || 0) >= 12),
  g('herd', 1, 'Room for one more', 'As a herd, cross three rivers in one life.', 6, (G) => is(G, 'herd') && met('river', 3)(G)),
  g('rooted', 1, 'Stay', 'As something rooted, stand through three winters.', 6, (G) => is(G, 'rooted') && met('winter', 3)(G)),
  g('wings', 1, 'Off the ground', 'Let a mitochondrion go up. It turns into wings.', 8, made('wings')),
  g('brain', 1, 'A lot to think about', 'Let a nucleus go up. It turns into a brain.', 8, made('brain')),
  g('placenta', 1, 'Stay a while', 'Get through nine generations in a row.', 10, (G) => (G.st.row || 0) >= 9),
  g('society', 1, 'First society', 'Let enough go up from the body, until somebody builds a house.', 12, (G) => G.town.on),
  g('calm', 1, 'All kinds of weather', 'Get through a rival, a night, a winter, a river and a drought in one life.', 15, (G) => ['other', 'night', 'winter', 'river', 'lean'].every((k) => G.st.met[k])),
  g('ways', 1, 'Four ways to be', 'Leave a fossil of every way of life.', 20, (G, M) => new Set(Object.keys(M.shelf).map((k) => k.split(':')[0])).size >= 4),
  g('doom', 1, 'Three times lucky', 'Live through three great extinctions in one life.', 25, (G) => G.st.lived > 2),
  g('shelf', 1, 'A small museum', 'Collect eight kinds of fossil.', 30, (G, M) => Object.keys(M.shelf).length >= 8),
  g('big', 1, 'Bigger than its shadow', 'Have a body part of 60 or more.', 30, (G) => G.st.body >= 60),
  g('raid', 2, 'Somebody cross', 'Send raiders home without losing anybody.', 6, (G) => (G.st.held || 0) > 0),
  g('sails', 2, 'Following the wind', 'Let fins go up. They turn into sails.', 6, made('sails')),
  g('printing', 2, 'Now with fewer mistakes', 'Let a brain go up. It turns into a printing press.', 8, made('printing')),
  g('steam', 2, 'Boiling point', 'Let wings go up. They turn into a steam engine.', 8, made('steam')),
  g('bank', 2, 'Standing room only', 'Have 25 people in one town.', 8, (G) => (G.st.folk || 0) >= 25),
  g('computer', 2, 'Thinking it over', 'Have five ideas in one life.', 15, (G) => G.st.ideas > 4),
  g('edit', 2, 'All the way up', 'Let eight parts of the body go up in one life.', 15, (G) => G.st.sent2 > 7),
  g('towns', 2, 'Every kind of town', 'Have been all six kinds of society.', 25, (G, M) => new Set(Object.keys(M.shelf).map((k) => k.split(':')[1]).filter((p) => p && p !== 'none')).size >= 6),
  g('all', 2, 'Three layers deep', 'Fill the ring, the body and the town.', 25, (G) => G.town.on && G.cell.ring.every(mine) && ON.every((p) => G.body.on_[p]) && G.town.works.every(Boolean)),
  g('pairs', 2, 'Taking notes', `Find ${Object.keys(MIX).length - 2} of the ${Object.keys(MIX).length} pairs that make something new.`, 30, (G, M) => foundPairs(M) >= Object.keys(MIX).length - 2),
  g('end', 2, 'The singularity', 'Have the last idea there is.', 100, (G) => !!G.over?.won),
  g('end2', 2, 'It was in a hurry', 'Have the last idea before turn 60.', 300, (G) => !!G.over?.won && G.turn < 60)];
export const foundPairs = (M) => Object.values(M.known).filter(Boolean).length;
// A goal this life can no longer reach is not worth pointing at.
const gone = (q, G) => !!G && ((G.body.on && ((WAYS[q.id] && !is(G, q.id)) || ['nofood', 'early'].includes(q.id))) || (q.id === 'early' && G.turn > 9) || (G.chal === 'alone' && ['host', 'rich'].includes(q.id)) || (q.id === 'end2' && G.turn > 59) || (G.chal === 'pure' && q.id === 'seven'));
export const aim = (M, G) => GOALS.find((q) => q.id === M.pin && !M.goals[q.id]) || GOALS.find((q) => !M.goals[q.id] && !gone(q, G) && (q.l === 0 || M.reached >= q.l || [1, G?.body.on, G?.town.on][q.l]));
// After every move: what you have found out is yours for good, and so is a goal
export function checkGoals(G, M) { const got = []; Object.assign(M.known, G.found); for (const q of GOALS) if (!M.goals[q.id] && q.ok(G, M)) { M.goals[q.id] = 1; const c = CURS[q.l]; M.cur[c] += q.pay; M.earned[c] += q.pay; (M.prize ??= {})[c] = (M.prize[c] || 0) + q.pay; got.push(q); } return got; }

// ── challenges: one rule is different, three ranks each ──
export const TARGETS = ['Wake a creature', 'Wake a society', 'Wake a society, at twice the price'];
export const passed = (G) => !!G.chal && (G.rank === 1 ? G.body.on : G.town.on);
// card: what the first rank gives you, for a deck. No tree has it
const c = (id, icon, card, n, t, line, gives, text) => ({ id, icon, card, n, t, line, gives, text });
export const CHALLENGES = [
  c('comet', 'comet', 'engulf', 'Comet', 'The life ends after turn 24.', 'It is quite pretty, until it isn’t.', { ahead: 5 }, 'A life begins with 5% of the way to a creature'),
  c('snow', 'cold', 'breather', 'Snowball Earth', 'The cell makes a third less food.', 'White from pole to pole. Good for contrast.', { earn0: 10 }, 'The cell makes 10% more food'),
  c('mono', 'gene', 'slime', 'Monoculture', 'Your first deck is one plain card, twelve times.', 'What could go wrong, all at once?', { combo: 1 }, 'What you mix gets +1'),
  c('queen', 'quick', 'quiet', 'The Red Queen', 'Things out there grow nearly twice as fast.', 'You run, to stay where you are.', { mild: 4 }, 'What is out there grows 4% less from turn to turn'),
  c('alone', 'night', 'stray', 'Nobody else', 'No treasures, no strangers, and no card when an age ends.', 'The universe is quiet. You check the batteries.', { gifts: 2 }, 'The card you choose at the end of an age gets +2'),
  c('pure', 'bubble', 'pump', 'No mixing', 'Nothing can be mixed.', 'Everyone keeps to themselves, and nothing happens.', { startF: 1, startT: 1, startC: 1, startB: 1 }, 'Every card in your first deck starts with +1'),
  c('poor', 'lean', 'lysosome', 'Hand to mouth', 'Half of your food is gone at the end of every turn.', 'No cupboards.', { food: 12 }, 'You begin with 12 more food'),
  c('dying', 'bones', 'skeleton', 'The Great Dying', 'With every age, the strongest card of a deck dies out.', 'Nine in ten didn’t make it. You are the tenth.', { up0: 1, up1: 1 }, 'What goes up gets +1')];
const reachedRank = (G) => (G.over?.won ? 3 : G.town.on ? 2 : G.body.on ? 1 : 0);
export function extras(M) { const s = {}; for (const q of CHALLENGES) for (const [k, n] of Object.entries(q.gives)) if (M.ranks[q.id]) s[k] = (s[k] || 0) + n * M.ranks[q.id]; return s; }

// ── fossils ──
export const speciesName = (way, fams) => { const p = fams.map((f) => face(f, 1)).find((k) => EPITHETS[k]); return `${WAYS[way].genus} ${EPITHETS[p] || 'simplex'}`; };
export const bodyOf = (G) => ON.map((p) => G.body.on_[p]).filter(Boolean).sort((a, b) => b.m - a.m).map((x) => x.f), nameOf = (G) => speciesName(G.body.way, bodyOf(G));
export const SING_PAY = 10;                      // every singularity adds this many per cent to all you keep
export const shelfBonus = (M, s = sumUp(M)) => Object.keys(M.shelf).length * (3 + (s.fossil || 0)) * (s.museum ? 2 : 1) + waterBonus(M) + SING_PAY * (M.sing || 0);

// ── waters ──
export const FIRST_WATER = 2;                       // the first lives begin in the open sea; after that you choose
// Three waters to choose from, never the one you just left. The same for the same life, so they can be shown before you start over.
export function offer(M, run = M.runs, last = M.last) {
  if (run < FIRST_WATER) return ['sea']; const pool = Object.keys(WATERS).slice(1, 5 + Math.floor((run - FIRST_WATER) / 2)).filter((k) => k !== last), out = []; let r = Math.imul((M.salt || 1) + run * 7919, 0x9e3779b1) >>> 0;
  while (out.length < 3 && pool.length) { r = Math.imul(r ^ (r >>> 15), 0x2c1b3c6d) >>> 0; out.push(pool.splice(r % pool.length, 1)[0]); } return out; }
export const waterOf = (M) => { const o = offer(M); return o.includes(M.water) ? M.water : o[0]; };
export const WATER_PAY = 4;                          // per cent more of everything you keep, for a first creature and for a first society in a water
export const waterBonus = (M) => WATER_PAY * Object.values(M.waters || {}).reduce((a, b) => a + b, 0);

// ── starting over ──
// A plain share of the growth, so that you can see what a life is worth, and the first one is worth something.
export const PAY = { k: [1 / 9, 1 / 14, 1 / 3] };
export function payout(G, M) { const s = G.S, shelf = 1 + shelfBonus(M, s) / 100, out = {};
  CURS.forEach((cur, l) => { out[cur] = Math.floor(PAY.k[l] * G.got[l] * (1 + (s[cur] || 0) / 100) * shelf * (cur === 'genes' ? (s.quicklife ? 1.3 : s.slowlife ? 0.9 : 1) : 1) * (cur === 'ideas' && s.patent ? 1.3 : 1)); }); return out; }
// Every kind you have had gets its picture on the shelf.
export const meet = (G, M) => { const see = (f, l) => { if (FAM[f]) M.met[face(f, l)] = 1; }; for (const p of [...G.cell.ring, ...G.cell.hand, ...G.cell.deck, ...G.cell.disc]) if (p) see(p.f, 0); for (const p of [...ON.map((q) => G.body.on_[q]), ...G.body.hand, ...G.body.disc]) if (p) see(p.f, 1); if (G.town.on) for (const p of [...G.town.works, ...G.town.hand, ...G.town.disc]) if (p) see(p.f, 2); for (const k in G.st.made) M.met[k] = 1; };
export function finish(G, M) {
  meet(G, M); checkGoals(G, M); const pay = payout(G, M); for (const cur of CURS) { M.cur[cur] += pay[cur]; M.earned[cur] += pay[cur]; } M.runs++; M.best = Math.max(M.best, pay.genes); M.far = Math.max(M.far || 0, G.turn); M.reached = Math.max(M.reached, reachedRank(G));
  let fossil = null; if (G.body.on) { const way = G.body.way, path = G.town.path || null, parts = bodyOf(G), key = `${way}:${path || 'none'}`; fossil = { way, path, name: nameOf(G), parts, turn: G.turn, run: M.runs, isNew: !M.shelf[key] }; const old = M.shelf[key]; if (!old || old.best < G.got[1]) M.shelf[key] = { ...fossil, best: G.got[1], n: (old?.n || 0) + 1 }; else old.n++; M.fossils = [...M.fossils.slice(-2), fossil]; }
  let rank = 0; if (G.chal && passed(G) && G.rank > (M.ranks[G.chal] || 0)) M.ranks[G.chal] = rank = G.rank;
  const was = M.waters?.[G.water] || 0, at = G.water === 'sea' ? 0 : Math.min(2, reachedRank(G)), first = at > was ? at : 0; if (first) (M.waters ??= {})[G.water] = at; M.last = G.water; M.water = null;
  if (G.over?.won) M.sing = (M.sing || 0) + 1; M.chal = null; checkGoals(G, M); const prize = M.prize || {}; delete M.prize; return { pay, prize, fossil, rank, chal: G.chal, water: first ? G.water : null, first, more: first ? WATER_PAY * (at - was) : 0 };
}

// ── when a life has given what it had ── what it pays for each turn, against the best it has done. ago: how long since it was worth more
export const pace = (G, M) => { const p = payout(G, M), n = CURS.reduce((a, c, l) => a + p[c] * [1, 3, 6][l], 0) / Math.max(4, G.turn), best = Math.max(G.best || 0, n); return { n, best, past: G.turn > 24 && n < 0.7 * best }; };

// ── somebody who has played before the rules changed ── levels that no longer exist are paid back, and pairs that make something now are no longer known as nothing
export function migrate(M) { delete M.acts; for (const id of Object.keys(M.lv)) { const n = NODE[id]; if (!n) delete M.lv[id]; else if (M.lv[id] > n.max) { M.cur[n.cur] += refund(n, M.lv[id]); M.lv[id] = n.max; } } for (const p of Object.keys(M.known)) if (MIX[p]) { if (M.known[p]) M.known[p] = MIX[p]; else delete M.known[p]; } else M.known[p] = 0; tidy(M); return M; }
