// Everything that outlives a run: what you own, what you have found out, goals, challenges and fossils.
import { chain } from './run.js?v=dac3d43';
import { KINDS, COMBOS, PLAIN, pair, WAYS, PATHS, EPITHETS, WORLD, WATERS } from './cards.js?v=dac3d43';
import { NODE, TREES, levelOf, sumUp } from './tree.js?v=dac3d43';

export const CURS = ['genes', 'instincts', 'ideas'];
export const newMeta = () => ({ v: 1, cur: { genes: 0, instincts: 0, ideas: 0 }, earned: { genes: 0, instincts: 0, ideas: 0 }, lv: {}, known: {}, met: {}, goals: {}, ranks: {}, chal: null, runs: 0, sing: 0, best: 0,
  deck: { enzyme: 3, fibre: 3, gene: 3, bubble: 3 }, deck1: {}, deck2: {}, world: {}, fossils: [], shelf: {}, reached: 0, auto: {} });

// ── the decks you build between runs ──
export const DECK = 12;
export const unlocked = (M, l) => [...TREES.flatMap((t) => t.nodes).filter((n) => n.card && KINDS[n.card].l === l && M.lv[n.id]).map((n) => n.card), ...CHALLENGES.filter((q) => M.ranks[q.id] && KINDS[q.card].l === l).map((q) => q.card)];
export const deckKinds = (M) => [...Object.values(PLAIN[0]), ...unlocked(M, 0)];
export const most = (k) => (Object.values(PLAIN[0]).includes(k) ? 6 : 2);
export const deckCount = (d) => Object.values(d).reduce((a, b) => a + b, 0);
export const seedRoom = (M, l) => sumUp(M)['seed' + l] || 0;
export const treasures = (M) => TREES.flatMap((t) => t.nodes).filter((n) => n.world && M.lv[n.id]).map((n) => n.world);

// ── goals: a milestone with a condition ──
const made = (k) => (G) => !!G.st.made[k], full = (G, l) => G.lay[l].board.every(Boolean);
const g = (id, l, n, t, pay, ok) => ({ id, l, n, t, pay, ok });
export const GOALS = [
  g('first', 0, 'Somewhere to start', 'Send a part up, so that the cell grows.', 3, (G) => Object.keys(G.sent[0]).length > 0),
  g('chain', 0, 'Holding hands', 'Have a chain of five in the cell.', 5, (G) => Math.max(...chain(G, 0)) >= 5),
  g('seven', 0, 'Seven beginnings', 'Combine cards into something new, seven times.', 5, (G, M) => foundPairs(M) >= 7),
  g('busy', 0, 'All hands', 'Have four actions busy at once.', 6, (G) => G.lay.some((L) => Object.values(L.act).filter(Boolean).length > 3)),
  g('colony', 0, 'Quite a crowd', 'Grow the cell into a cluster.', 8, (G) => G.stage > 3),
  g('munch', 0, 'Worthy opponent', 'Beat something you have fed.', 5, (G) => G.st.fedWin > 0),
  g('mito', 0, 'The lodger', 'Make a mitochondrion. Somebody has to move in.', 6, made('mito')),
  g('creature', 0, 'First creature', 'Grow the cell until something wakes up.', 8, (G) => G.lay[1].open),
  g('green', 0, 'Lunch from above', 'Make a chloroplast. It moved in the same way.', 10, made('chloroplast')),
  g('breath', 0, 'Deep breath', 'Turn oxygen into breathing.', 12, made('breather')),
  g('quiet', 0, 'Peace talks', 'Make a quiet virus.', 12, made('quiet')),
  g('nofood', 0, 'Living on air', 'Wake a creature with no Food in the cell.', 20, (G) => G.lay[1].open && G.st.nofood),
  g('munch3', 0, 'You made it worse', 'Beat something you have fed three times.', 25, (G) => G.st.fedWin > 2),
  g('early', 0, 'Early bird', 'Wake a creature before turn 14.', 40, (G) => G.at1 && G.at1 < 14),
  g('mono', 0, 'One idea, many times', 'Fill the cell with a single suit.', 40, (G) => full(G, 0) && [...'FTCB'].some((s) => G.lay[0].board.every((c) => (KINDS[c.k].s + (c.x ? KINDS[c.x].s : '')).includes(s)))),
  g('hunter', 1, 'Top of the menu', 'As a hunter, win five encounters of the body in one run.', 6, (G) => is(G, 'hunter') && G.st.bodyWins >= 5),
  g('swarm', 1, 'We are many', 'As a swarm, have 20 cards in the creature deck.', 6, (G) => is(G, 'swarm') && deckSize(G, 1) >= 20),
  g('herd', 1, 'Room for one more', 'As a herd, win over three strangers in one run.', 6, (G) => is(G, 'herd') && G.st.friends >= 3),
  g('rooted', 1, 'Stay', 'As a rooted creature, have three parts with eight dots.', 6, (G) => is(G, 'rooted') && G.lay[1].board.filter((c) => c?.p >= 8).length >= 3),
  g('wings', 1, 'Off the ground', 'Make wings.', 8, made('wings')),
  g('brain', 1, 'A lot to think about', 'Make a brain.', 8, made('brain')),
  g('placenta', 1, 'Stay a while', 'Make a placenta. A parasite can help.', 10, made('placenta')),
  g('society', 1, 'First society', 'Send enough up from the body.', 12, (G) => G.lay[2].open),
  g('calm', 1, 'Good neighbours', 'Win over six strangers in one run.', 15, (G) => G.st.friends >= 6),
  g('ways', 1, 'Four ways to be', 'Leave a fossil of every way of life.', 20, (G, M) => new Set(Object.keys(M.shelf).map((k) => k.split(':')[0])).size >= 4),
  g('shelf', 1, 'A small museum', 'Collect eight kinds of fossil.', 30, (G, M) => Object.keys(M.shelf).length >= 8),
  g('big', 1, 'Bigger than its shadow', 'Have a body part of 40 or more.', 30, (G) => G.lay[1].board.some((c) => c?.v >= 40)),
  g('irontools', 2, 'Somebody cross', 'Make iron tools. You need iron, and something from the society.', 6, made('irontools')),
  g('sails', 2, 'Following the wind', 'Make sails.', 6, made('sails')),
  g('printing', 2, 'Now with fewer mistakes', 'Make a printing press.', 8, made('printing')),
  g('steam', 2, 'Boiling point', 'Make a steam engine.', 8, made('steam')),
  g('bank', 2, 'Money in a building', 'Make a bank.', 8, made('bank')),
  g('computer', 2, 'Thinking sand', 'Make a computer.', 15, made('computer')),
  g('edit', 2, 'Full circle', 'Make gene editing.', 15, made('geneedit')),
  g('towns', 2, 'Every kind of town', 'Have been all six kinds of society.', 25, (G, M) => new Set(Object.keys(M.shelf).map((k) => k.split(':')[1]).filter((p) => p && p !== 'none')).size >= 6),
  g('all', 2, 'Three layers deep', 'Fill the cell, the body and the society.', 25, (G) => G.lay[2].open && full(G, 0) && full(G, 1) && full(G, 2)),
  g('pairs', 2, 'Taking notes', 'Combine cards into something new, sixty times.', 30, (G, M) => foundPairs(M) >= 60),
  g('end', 2, 'The singularity', 'Send enough up from the society.', 100, (G) => G.won),
  g('end2', 2, 'It was in a hurry', 'Reach the singularity before turn 30.', 300, (G) => G.won && G.wonAt < 30)];
const is = (G, w) => G.way === w || G.way2 === w, deckSize = (G, l) => { const L = G.lay[l]; return L.deck.length + L.disc.length + L.held.length + L.back.length + L.board.filter(Boolean).length; };
export const foundPairs = (M) => Object.values(M.known).filter(Boolean).length;
// What you know about one kind and every other kind you have had in the same layer. r: what they make, 0 for nothing new, undefined for never tried.
export const pairsWith = (M, k) => Object.keys(KINDS).filter((x) => KINDS[x].l === KINDS[k].l && (M.met[x] || Object.values(PLAIN[KINDS[k].l]).includes(x))).map((x) => ({ k: x, r: M.known[pair(k, x)] }));
// The goal to aim for: the one you chose, or else the first you haven't reached in a layer you have seen.
// A goal this run can no longer reach is not worth pointing at.
const gone = (q, G) => !!G && ((G.way && WAYS[q.id] && !is(G, q.id)) || (G.lay[1].open && ['nofood', 'early'].includes(q.id)) || (q.id === 'early' && G.turn > 8) || (q.id === 'end2' && G.turn > 29) || (G.chal === 'pure' && /^Make /.test(q.t)));
export const aim = (M, G) => GOALS.find((q) => q.id === M.pin && !M.goals[q.id]) || GOALS.find((q) => !M.goals[q.id] && !gone(q, G) && (q.l === 0 || M.reached >= q.l || G?.lay[q.l].open));
export function checkGoals(G, M) { const got = []; M.acts = [...new Set([...(M.acts || []), ...G.acts])]; M.stage = Math.max(M.stage || 0, G.stage); for (const q of GOALS) if (!M.goals[q.id] && q.ok(G, M)) { M.goals[q.id] = 1; const c = CURS[q.l]; M.cur[c] += q.pay; M.earned[c] += q.pay; (G.prize ??= {})[c] = (G.prize[c] || 0) + q.pay; got.push(q); } return got; }

// ── challenges: one rule is different, three ranks each ──
export const TARGETS = ['Wake a creature', 'Wake a society', 'Wake a society when waking anything takes twice as much'];
export const passed = (G) => !!G.chal && G.lay[G.rank === 1 ? 1 : 2].open;
const c = (id, icon, n, t, line, gives, text, card) => ({ id, icon, n, t, line, gives, text, card });      // the first rank opens a card you can't get in any other way
export const CHALLENGES = [
  c('comet', 'comet', 'Comet', 'The run ends after turn 24.', 'It is quite pretty, until it isn’t.', { ahead: 5 }, 'A run begins with 5% of the way to a creature', 'irontools'),
  c('snow', 'cold', 'Snowball Earth', 'Cold never leaves, and nothing keeps it out.', 'White from pole to pole. Good for contrast.', { cheap0: 6, cheap1: 6, cheap2: 6 }, 'All draws cost 6% less', 'oxygen'),
  c('mono', 'gene', 'Monoculture', 'Your first deck is one plain card, twelve times.', 'What could go wrong, all at once?', { combo: 1 }, 'Special pairs arrive with +1', 'parasite'),
  c('queen', 'quick', 'The Red Queen', 'Things out there grow nearly twice as fast.', 'You run, to stay where you are.', { mild: 6 }, 'Things out there grow 6% less', 'virus'),
  c('alone', 'stranger', 'Nobody else', 'No strangers, ever.', 'The universe is quiet. You check the batteries.', { gift: 2 }, 'Gifts arrive with +2', 'stray'),
  c('pure', 'bubble', 'No mixing', 'Nothing can be combined.', 'Everyone keeps to themselves, and nothing happens.', { startF: 1, startT: 1, startC: 1, startB: 1 }, 'Every card in your first deck starts with +1', 'herd'),
  c('poor', 'hungry', 'Hand to mouth', 'Energy you don’t use is gone when the turn ends.', 'No cupboards.', { energy: 25, keep: 3 }, 'You begin with 25 more energy, and what you keep grows by 3%', 'waste'),
  c('dying', 'bones', 'The Great Dying', 'Every age, the strongest part of every layer dies out.', 'Nine in ten didn’t make it. You are the tenth.', { up0: 1, up1: 1 }, 'Cards going up get +1', 'breather')];
const reachedRank = (G) => (G.won ? 3 : G.lay[2].open ? 2 : G.lay[1].open ? 1 : 0);

// After a tree has been taken back: nothing in a deck or in the world that you no longer have.
export function tidy(M) { const have = (l) => (l ? unlocked(M, l) : deckKinds(M)); [['deck', 0], ['deck1', 1], ['deck2', 2]].forEach(([d, l]) => { for (const k of Object.keys(M[d])) if (!have(l).includes(k)) delete M[d][k]; while (l && deckCount(M[d]) > seedRoom(M, l)) { const k = Object.keys(M[d]).at(-1); if (!--M[d][k]) delete M[d][k]; } });
  const plain = Object.values(PLAIN[0]); while (deckCount(M.deck) < DECK) { const k = plain.sort((a, b) => (M.deck[a] || 0) - (M.deck[b] || 0))[0]; M.deck[k] = (M.deck[k] || 0) + 1; } for (const w of Object.keys(M.world)) if (!treasures(M).includes(w)) delete M.world[w]; }

// ── fossils ──
export const speciesName = (way, parts) => { const p = [...parts].filter((k) => EPITHETS[k] && KINDS[k].type !== 'Burden').sort((a, b) => KINDS[b].v - KINDS[a].v)[0]; return `${WAYS[way].genus} ${EPITHETS[p] || 'simplex'}`; };
export const nameOf = (G) => speciesName(G.way, G.lay[1].board.filter(Boolean).sort((a, b) => b.v - a.v).slice(0, 1).map((x) => x.k));
export const SING_PAY = 10;                      // every singularity adds this many per cent to all you keep
export const shelfBonus = (M, s = sumUp(M)) => Object.keys(M.shelf).length * (3 + (s.fossil || 0)) * (s.museum ? 2 : 1) + waterBonus(M) + SING_PAY * (M.sing || 0);

// What challenges and other lasting things add to the numbers a run starts from.
export const FIRST_WATER = 2;                       // the first runs begin in the open sea; after that you choose
// Three waters to choose from, never the one you just left. The same for the same run, so they can be shown before you start over.
export function offer(M, run = M.runs, last = M.last) {
  if (run < FIRST_WATER) return ['sea']; const pool = Object.keys(WATERS).slice(1, 5 + Math.floor((run - FIRST_WATER) / 2)).filter((k) => k !== last), out = []; let r = Math.imul((M.salt || 1) + run * 7919, 0x9e3779b1) >>> 0;
  while (out.length < 3 && pool.length) { r = Math.imul(r ^ (r >>> 15), 0x2c1b3c6d) >>> 0; out.push(pool.splice(r % pool.length, 1)[0]); } return out; }
export const waterOf = (M) => { const o = offer(M); return o.includes(M.water) ? M.water : o[0]; };
export const WATER_PAY = 4;                          // per cent more of everything you keep, for a first creature and for a first society in a water
export const waterBonus = (M) => WATER_PAY * Object.values(M.waters || {}).reduce((a, b) => a + b, 0);
export function extras(M) { const s = {}; for (const q of CHALLENGES) for (const [k, n] of Object.entries(q.gives)) if (M.ranks[q.id]) s[k] = (s[k] || 0) + n * M.ranks[q.id]; return s; }

// ── starting over ──
// A plain share of the growth, so that you can see what a run is worth, and the first one is worth something.
export const PAY = { k: [1 / 18, 1 / 8, 1 / 9], pow: [1, 1, 1] };
export function payout(G, M) { const s = G.S, shelf = 1 + shelfBonus(M, s) / 100, out = {};
  CURS.forEach((cur, l) => { out[cur] = Math.floor(PAY.k[l] * G.lay[l].got ** PAY.pow[l] * (1 + (s[cur] || 0) / 100) * shelf * (cur === 'genes' && s.quicklife ? 1.15 : 1) * (cur === 'ideas' && s.patent ? 1.3 : 1)); }); return out; }
// What a run gives per turn, and when that was at its best. This is how you can see that a run is past its peak.
export const pace = (G, M) => CURS.reduce((a, c) => a + payout(G, M)[c], 0) / G.turn;
// Every kind you have had in a deck gets its picture on the shelf.
export const meet = (G, M) => { for (const L of G.lay) for (const pile of [L.board, L.deck, L.disc, L.held, L.back]) for (const c of pile) if (c) M.met[c.k] = 1; };
export function clock(G, M) { meet(G, M); const r = pace(G, M); if (r >= (G.peak?.r || 0)) G.peak = { r, t: G.turn }; }
export function finish(G, M) {
  meet(G, M);
  const pay = payout(G, M); for (const cur of CURS) { M.cur[cur] += pay[cur]; M.earned[cur] += pay[cur]; } M.runs++; M.best = Math.max(M.best, pay.genes); M.reached = Math.max(M.reached, reachedRank(G));
  let fossil = null; if (G.way) { const parts = G.lay[1].board.filter(Boolean).map((x) => x.k), key = `${G.way}:${G.path || 'none'}`; fossil = { way: G.way, path: G.path, name: nameOf(G), parts, turn: G.turn, run: M.runs, isNew: !M.shelf[key] }; const old = M.shelf[key]; if (!old || old.best < G.lay[1].got) M.shelf[key] = { ...fossil, best: G.lay[1].got, n: (old?.n || 0) + 1 }; else old.n++; M.fossils = [...M.fossils.slice(-2), fossil]; }
  let rank = 0; if (G.chal) { if (passed(G) && G.rank > (M.ranks[G.chal] || 0)) M.ranks[G.chal] = rank = G.rank; }
  const was = M.waters?.[G.water] || 0, at = G.water === 'sea' ? 0 : Math.min(2, reachedRank(G)), first = at > was ? at : 0; if (first) (M.waters ??= {})[G.water] = at; M.last = G.water; M.water = null;
  if (G.won) M.sing = (M.sing || 0) + 1; M.chal = null; checkGoals(G, M); return { pay, prize: G.prize || {}, fossil, rank, chal: G.chal, water: first ? G.water : null, first, more: first ? WATER_PAY * (at - was) : 0 };
}
