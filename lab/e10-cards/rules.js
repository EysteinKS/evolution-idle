// The rules, without any screen. The page and the simulated player both use this file.
import { KINDS, COMBOS, DEEDS, DEED_OF, WORLD, PLAIN, GIFTS, LAYERS, SIZES, combo } from './cards.js';

export const AGE = 6, FLOOR = [8, 4, 4], HELP = 4, MAXPIPS = 5;
// The numbers that set the pace. The simulated player can try others.
export const PACE = { need: [36, 180, 420], base: [2, 12, 70], step: 2.6, dear: 1.5, share: 32, grow: 1.4, pay: 0.65, kin: 2, easy: 5 };

// ── between runs ─────────────────────────────────────────────
export const NODES = [
  { id: 'flagellum', b: 0, cost: 2, n: 'Flagellum', t: 'You can put it in your first deck.', kind: 'flagellum' },
  { id: 'vacuole', b: 0, cost: 3, n: 'Vacuole', t: 'You can put it in your first deck.', kind: 'vacuole' },
  { id: 'ribosome', b: 0, cost: 4, n: 'Ribosome', t: 'You can put it in your first deck.', kind: 'ribosome' },
  { id: 'engulf', b: 0, cost: 5, n: 'Engulf', t: 'You can put it in your first deck.', kind: 'engulf' },
  { id: 'membrane', b: 0, cost: 6, n: 'Thick membrane', t: 'You can put it in your first deck.', kind: 'membrane' },
  { id: 'hold1', b: 1, cost: 3, n: 'Hold one back', t: 'Keep one of the cards you don’t play.' },
  { id: 'strong1', b: 1, cost: 5, n: 'Good stock', t: 'Your first cards start with +1.' },
  { id: 'place6', b: 1, cost: 8, n: 'Room for one more', t: 'The cell gets a sixth place.' },
  { id: 'hold2', b: 1, cost: 12, n: 'Hold two back', t: 'Keep two cards.' },
  { id: 'strong2', b: 1, cost: 16, n: 'Better stock', t: 'Your first cards start with another +2.' },
  { id: 'iron', b: 2, cost: 3, n: 'Iron', t: 'Iron can turn up in your world.', world: 'iron' },
  { id: 'pool', b: 2, cost: 5, n: 'Tide pool', t: 'A tide pool can turn up in your world.', world: 'pool' },
  { id: 'free', b: 2, cost: 7, n: 'Early riser', t: 'Your second draw each turn is free as well.' },
  { id: 'cradle', b: 2, cost: 12, n: 'Cradle', t: 'A creature needs 30% less.' },
  { id: 'torch', b: 2, cost: 18, n: 'Torch', t: 'A society needs 30% less.' }];
export const newMeta = () => ({ v: 1, genes: 0, earned: 0, owned: {}, known: {}, goals: {}, runs: 0, best: 0, deck: { enzyme: 3, fibre: 3, gene: 3, bubble: 3 }, world: {} });
export const DECK_SIZE = 12;
export const maxOf = (k) => (PLAIN[0].F === k || PLAIN[0].T === k || PLAIN[0].C === k || PLAIN[0].B === k ? 6 : 2);
export const canBuy = (M, n) => !M.owned[n.id] && M.genes >= n.cost && NODES.filter((x) => x.b === n.b).slice(0, NODES.filter((x) => x.b === n.b).indexOf(n)).every((x) => M.owned[x.id]);
export function buy(M, n) { if (!canBuy(M, n)) return false; M.genes -= n.cost; M.owned[n.id] = 1; if (n.world) M.world[n.world] = 'hungry'; return true; }

export const GOALS = [
  { id: 'creature', n: 'First creature', t: 'Send enough up from the cell.', pay: 3, ok: (G) => G.lay[1].open },
  { id: 'nofood', n: 'Living on air', t: 'Wake a creature with no Food in the cell.', pay: 4, ok: (G) => G.lay[1].open && G.st.nofood },
  { id: 'munch', n: 'Worthy opponent', t: 'Beat something you have fed.', pay: 3, ok: (G) => G.st.fedWin > 0 },
  { id: 'munch2', n: 'You made it worse', t: 'Beat something you have fed three times.', pay: 6, ok: (G) => G.st.fedWin > 2 },
  { id: 'seven', n: 'Seven beginnings', t: 'Find seven combinations.', pay: 5, ok: (G, M) => Object.values(M.known).filter((x) => x).length >= 7 },
  { id: 'breath', n: 'Deep breath', t: 'Turn oxygen into breathing.', pay: 4, ok: (G) => G.st.made.breather },
  { id: 'society', n: 'First society', t: 'Send enough up from the body.', pay: 8, ok: (G) => G.lay[2].open },
  { id: 'calm', n: 'Good neighbours', t: 'Win over four strangers in one run.', pay: 5, ok: (G) => G.st.friends >= 4 },
  { id: 'tools', n: 'Somebody cross', t: 'Make iron tools.', pay: 6, ok: (G) => G.st.made.irontools },
  { id: 'end', n: 'The singularity', t: 'Send enough up from the society.', pay: 20, ok: (G) => G.won }];

// ── a run ────────────────────────────────────────────────────
const rnd = (G) => { let t = (G.r = (G.r + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (G, a) => a[Math.floor(rnd(G) * a.length)];
const shuffle = (G, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(G) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mk = (G, k, v) => ({ id: G.next++, k, v: v ?? KINDS[k].v, p: 0 });
export const suits = (c) => KINDS[c.k].s;
export const age = (G) => Math.floor((G.turn - 1) / AGE) + 1;
export const ageLeft = (G) => AGE - ((G.turn - 1) % AGE);
const harder = (a) => Math.round(((a * (a - 1)) / 2 + (a - 1)) * PACE.grow);   // 0, 2, 5, 9, 14, 20 …
export const need = (G, l) => Math.round(PACE.need[l] * ((l === 0 && G.cradle) || (l === 1 && G.torch) ? 0.7 : 1));

export function newRun(M, seed) {
  const G = { r: seed | 0, next: 1, turn: 1, energy: 8, draws: 0, more: 0, placed: 0, lay: [0, 1, 2].map((l) => ({ open: l === 0, deck: [], disc: [], held: [], board: Array(l === 0 ? (M.owned.place6 ? 6 : 5) : 5).fill(null), sent: 0 })),
    row: [], wdeck: [], wdisc: [], hand: null, holds: (M.owned.hold1 ? 1 : 0) + (M.owned.hold2 ? 1 : 0), firsts: M.owned.free ? 2 : 1, cradle: M.owned.cradle, torch: M.owned.torch, passed: 0, log: [], won: false,
    st: { fedWin: 0, friends: 0, made: {}, wins: 0, plays: {}, nofood: false, high: 0, fights: 0 } };
  const plus = (M.owned.strong1 ? 1 : 0) + (M.owned.strong2 ? 2 : 0);
  for (const [k, n] of Object.entries(M.deck)) for (let i = 0; i < n; i++) G.lay[0].deck.push(mk(G, k, KINDS[k].v + plus));
  shuffle(G, G.lay[0].deck);
  G.wdeck = ['hungry', 'hungry', 'quick', 'toxic', 'stubborn', 'stranger', 'stranger', 'stranger', 'cold', 'dry', 'vent'].map((k) => ({ k, z: 0 }));
  for (const [t, trouble] of Object.entries(M.world)) if (trouble) G.wdeck.push({ k: t, z: 0 }, { k: trouble, z: 0 });
  shuffle(G, G.wdeck);
  worldDraw(G); worldDraw(G); worldDraw(G);
  G.log = [];
  return G;
}
const say = (G, t) => { G.log.push(t); };
export const has = (G, l, fx) => G.lay[l].board.some((c) => c && KINDS[c.k].fx === fx);
const any = (G, fx) => has(G, 0, fx) || has(G, 1, fx) || has(G, 2, fx);
export const here = (G, l) => G.row.filter((w) => WORLD[w.k].type !== 'Visitor' || w.z === l);
const visitors = (G, l) => G.row.filter((w) => WORLD[w.k].type === 'Visitor' && w.z === l);
export const weather = (G, k) => !any(G, 'warm') && G.row.some((w) => w.k === k);
const ground = (G, k) => G.row.filter((w) => w.k === k).reduce((a, w) => a + w.v, 0);
const near = (i, n) => [i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter((j) => j >= 0 && j < n);

// what each place earns, and the whole turn
export function earn(G) {
  const slots = G.lay.map((L, l) => {
    const B = L.board, kin = (l === 0 && any(G, 'kinAll')) || (l === 1 && has(G, 1, 'kin2')) ? PACE.kin + 1 : PACE.kin;
    const e = B.map((c, i) => {
      if (!c) return 0; const K = KINDS[c.k]; if (K.fx === 'none') return 0;
      let x = c.v; for (let j = 0; j < B.length; j++) if (j !== i && B[j] && KINDS[B[j].k].fx !== 'none' && [...K.s].some((s) => suits(B[j]).includes(s))) x += kin;
      if (K.fx === 'perFood') x += 2 * B.filter((d) => d && suits(d).includes('F')).length;
      if (K.fx === 'perPart') x += B.filter((d, j) => d && j !== i).length;
      if (K.fx === 'perVisitor') x += 3 * visitors(G, l).length;
      return x; });
    if (l === 0) B.forEach((c, i) => { if (!c) return; const F = suits(c).includes('F');
      if (suits(c).includes('C') && has(G, 0, 'code2')) e[i] *= 1.5;
      if (F && any(G, 'farm')) e[i] *= 2; if (F && weather(G, 'dry')) e[i] /= 2;
      for (const j of near(i, B.length)) { const f = B[j] && KINDS[B[j].k].fx; if (f === 'beside2') e[i] *= 2; if (f === 'beside3') e[i] *= 3; if (f === 'beside05') e[i] /= 2; } });
    return e; });
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const body = 1 + sum(slots[1]) / PACE.share, soc = 1 + sum(slots[2]) / PACE.share, iron = 1 + ground(G, 'iron') * 0.02, mult = body * soc * iron;
  const bite = any(G, 'half') ? 0.1 : 0.2, hungry = G.row.filter((w) => w.k === 'hungry').length;
  const gross = (sum(slots[0]) + ground(G, 'vent')) * mult, total = Math.floor(gross * (1 - bite) ** hungry);
  return { slots, body, soc, iron, mult, total, lost: Math.floor(gross) - total };
}
export const price = (G, l) => {
  if (l === 0 && G.draws < G.firsts) return 0;
  let p = PACE.base[l] * PACE.dear ** (age(G) - 1) * (has(G, 1, 'slow') ? PACE.step - 0.4 : PACE.step) ** G.draws; if (weather(G, 'cold')) p *= 1.5; if (l === 1 && has(G, 1, 'cheap') && !G.lay[1].drawn) p /= 2;
  return Math.round(p); };
export const shows = (G) => Math.max(2, 3 + (any(G, 'four') ? 1 : 0) + (G.more > 0 ? 1 : 0) - (G.row.some((w) => w.k === 'quick') ? 1 : 0));
const size = (G, l) => { const L = G.lay[l]; return L.deck.length + L.disc.length + L.held.length + L.board.filter(Boolean).length + (G.hand?.l === l ? G.hand.cards.length : 0); };
export const deckSize = size;
export const canDraw = (G, l) => !G.hand && G.lay[l].open && G.lay[l].deck.length + G.lay[l].disc.length + G.lay[l].held.length > 0 && G.energy >= price(G, l);

export function draw(G, l) {
  if (!canDraw(G, l)) return false;
  const L = G.lay[l], n = shows(G); G.energy -= price(G, l); G.draws++; L.drawn = true; if (G.more > 0) G.more--;
  const cards = []; while (cards.length < n) { if (!L.deck.length) { if (!L.disc.length) break; L.deck = shuffle(G, L.disc); L.disc = []; if (l === 0 && G.shuffled !== G.turn) { G.shuffled = G.turn; say(G, 'A generation passes, and the world draws.'); worldDraw(G); } } cards.push(L.deck.pop()); }
  G.hand = { l, cards: [...cards, ...L.held] }; L.held = []; return true;
}

function worldDraw(G, choices = 1) {
  if (G.still) return null;                    // a preview never gives away what the world is about to draw
  const seen = []; for (let i = 0; i < choices; i++) { if (!G.wdeck.length) G.wdeck = shuffle(G, G.wdisc.splice(0)); if (G.wdeck.length) seen.push(G.wdeck.pop()); }
  const fits = (w) => (WORLD[w.k].type === 'Visitor' ? G.lay[w.z].open && visitors(G, w.z).length < 2 : G.row.filter((x) => WORLD[x.k].type !== 'Visitor').length < 3 && !G.row.some((x) => x.k === w.k));
  const rank = (w) => (!fits(w) ? -1 : WORLD[w.k].type === 'Ground' ? 3 : w.k === 'stranger' ? 2 : 1);
  seen.sort((a, b) => rank(b) - rank(a)); const w = seen.shift(); G.wdisc.push(...seen); if (!w) return null;
  if (!fits(w)) { G.wdisc.push(w); return null; }
  const W = WORLD[w.k], ground = W.type === 'Ground';
  const c = { id: G.next++, k: w.k, z: w.z, v: ground ? 4 + Math.floor(rnd(G) * 3) : [4, 8, 13][w.z] + Math.floor(rnd(G) * 3) + harder(age(G)) - (W.kind ? 1 : 0), fed: [], help: W.kind ? pick(G, [...'FTCB']) : W.help };
  if (W.type === 'Visitor') c.gift = W.kind ? pick(G, GIFTS[w.z]) : PLAIN[w.z][W.s];
  G.row.push(c); say(G, `${W.n} turns up.`); return c;
}
const isNew = (G, l, c) => { const extra = Math.floor(ground(G, 'pool') / 3); c.v += extra; G.lay[l].disc.push(c); return c; };

// ── where a card can go ──────────────────────────────────────
export const bonus = (G, l) => (l === 1 && has(G, 1, 'venom') ? 4 : 0) + (any(G, 'tools') ? 4 : 0);
export const force = (G, l, c, w) => c.v + (suits(c).includes(w.help) ? HELP : 0) + bonus(G, l);
export const deedOf = (c) => KINDS[c.k].deed || DEED_OF[suits(c)[0]];
export const blocked = (G, l) => !any(G, 'over') && visitors(G, l).some((w) => w.k === 'stubborn');
export function places(G, idx) {
  const { l, cards } = G.hand, c = cards[idx], K = KINDS[c.k], L = G.lay[l], out = [], eat = size(G, l) > FLOOR[l];
  if (K.type !== 'Deed') L.board.forEach((b, i) => { if (!b) return out.push({ to: 'slot', i }); out.push({ to: 'push', i }); if (KINDS[b.k].up && b.p > 0 && !blocked(G, l)) out.push({ to: 'rise', i }); });
  if (eat) L.board.forEach((b, i) => { if (b) out.push({ to: 'merge', i }); });
  out.push({ to: 'act' });
  for (const w of here(G, l)) {
    if (WORLD[w.k].type === 'Ground') { if (eat && (suits(c).includes(WORLD[w.k].s) || (w.k === 'iron' && c.k === 'fire'))) out.push({ to: 'lay', id: w.id }); }
    else { out.push({ to: 'meet', id: w.id }); if (WORLD[w.k].type === 'Visitor' && w.fed.length < 3) out.push({ to: 'feed', id: w.id }); } }
  if (L.held.length < G.holds) out.push({ to: 'hold' });
  return out;
}
export const mergeGain = (b, c) => ([...suits(b)].some((s) => suits(c).includes(s)) ? 2 : 1);
export const upValue = (G, l, c) => { const u = KINDS[KINDS[c.k].up]; return Math.max(u ? u.v : 0, c.v + 1) + (has(G, 1, 'birth') ? 2 : 0) + (has(G, 2, 'edit') ? 4 : 0); };
export const weight = (G, c) => c.v + c.p + (has(G, 1, 'birth') ? 2 : 0) + (has(G, 2, 'edit') ? 4 : 0);
export const genes = (G) => Math.floor(G.passed ** PACE.pay);

export function deed(G, l, c, pips) {
  const L = G.lay[l], kind = deedOf(c), m = earn(G).mult;
  if (kind === 'eat') { const e = Math.round(c.v * (3 + 1.5 * pips) * m * (has(G, 2, 'cook') ? 2 : 1)); G.energy += e; say(G, `${KINDS[c.k].n} brings ${e} energy.`); }
  if (kind === 'burn') { const e = Math.round(earn(G).total * (1.5 + pips * 0.3)); G.energy += e; say(G, `Burned for ${e} energy.`); }
  if (kind === 'drift') worldDraw(G, 1 + Math.floor(pips / 2) + (has(G, 1, 'look') ? 2 : 0) + (c.k === 'flagellum' || c.k === 'cilia' ? 1 : 0));
  if (kind === 'copy') { const s = L.board.filter((b) => b && KINDS[b.k].type !== 'Burden').sort((a, b) => b.v - a.v)[0] || c; for (let i = 0; i < (any(G, 'copy2') ? 2 : 1); i++) isNew(G, l, mk(G, s.k, KINDS[s.k].v + Math.floor(pips / 2))); say(G, `A copy of ${KINDS[s.k].n} joins the deck.`); }
  if (kind === 'store') { G.draws = Math.max(Math.min(G.draws, G.firsts), G.draws - 1 - Math.floor(pips / 2)); G.more = 1; say(G, 'The next draw is cheaper, and shows one more card.'); }
  if (kind === 'engulf') { const w = visitors(G, l).filter((x) => x.v <= c.v + 2 + pips).sort((a, b) => b.v - a.v)[0]; if (w) beat(G, l, w, null, 9); else G.energy += Math.round(c.v * 2 * m); }
  if (kind === 'release') for (const w of visitors(G, l)) w.v = Math.max(1, w.v - c.v - pips);
  if (kind === 'spread') L.disc.push(mk(G, c.k));
  if (kind === 'heal') for (const M of G.lay) { const i = M.disc.findIndex((x) => KINDS[x.k].type === 'Burden'); if (i >= 0) { M.disc.splice(i, 1); break; } const j = M.deck.findIndex((x) => KINDS[x.k].type === 'Burden'); if (j >= 0) { M.deck.splice(j, 1); break; } }
}
function leave(G, w) { G.row = G.row.filter((x) => x !== w); G.wdisc.push({ k: w.k, z: w.z }); }
function beat(G, l, w, c, margin) {
  const W = WORLD[w.k], stars = w.fed.length; leave(G, w); G.st.wins++; G.st.fedWin = Math.max(G.st.fedWin, stars);
  if (c) { if (margin <= 2) c.v += 2; else if (margin >= PACE.easy && !stars) c.v = Math.max(1, c.v - 1); c.v += 3 * stars; }
  for (const f of w.fed) { f.v += 4; G.lay[l].disc.push(f); }
  if (W.type === 'Visitor') { isNew(G, l, mk(G, w.gift, Math.max(KINDS[w.gift].v, Math.floor(w.v / 3)))); if (W.kind) G.st.friends++; }
  const e = Math.round(earn(G).total * (0.5 + 0.5 * stars + (has(G, 1, 'feast') ? 1 : 0))); G.energy += e;
  say(G, W.type === 'Weather' ? `${W.n} is over.` : W.kind ? 'The stranger stays.' : `${W.n} is dealt with.`);
}

export function play(G, M, idx, o) {
  const { l, cards } = G.hand, L = G.lay[l], c = cards.splice(idx, 1)[0], K = KINDS[c.k]; G.st.plays[o.to] = (G.st.plays[o.to] || 0) + 1;
  const place = (i) => { if (!G.placed && any(G, 'first')) c.v += 1; G.placed++; c.p = 0; L.board[i] = c; };
  if (o.to === 'slot') place(o.i);
  if (o.to === 'push') { const b = L.board[o.i], p = b.p; L.board[o.i] = null; b.p = 0; deed(G, l, b, p); if (b.k === 'virus') L.disc.push(b); else L.disc.push(b); place(o.i); }
  if (o.to === 'merge') { const b = L.board[o.i], r = combo(b.k, c.k), key = [b.k, c.k].sort().join('+');
    if (r) { const n = mk(G, r, Math.max(KINDS[r].v, Math.max(b.v, c.v) + 1)); n.p = b.p; L.board[o.i] = n; G.st.made[r] = 1; if (!M.known[key]) { M.known[key] = r; G.st.found = r; } say(G, `${KINDS[r].n}!`); }
    else { b.v = Math.max(b.v, c.v) + mergeGain(b, c); if (M.known[key] === undefined) M.known[key] = 0; } }
  if (o.to === 'act') { deed(G, l, c, 0); L.disc.push(c); }
  if (o.to === 'meet') { const w = G.row.find((x) => x.id === o.id), f = force(G, l, c, w); G.st.fights++; if (f >= w.v) beat(G, l, w, c, f - w.v); else { w.v -= c.v; c.v = Math.max(1, c.v - 1); say(G, `${WORLD[w.k].n} shrinks to ${w.v}.`); } L.disc.push(c); }
  if (o.to === 'feed') { const w = G.row.find((x) => x.id === o.id); w.v += c.v; w.fed.push(c); say(G, `${WORLD[w.k].n} grows to ${w.v}.`); }
  if (o.to === 'lay') { const w = G.row.find((x) => x.id === o.id); if (w.k === 'iron' && c.k === 'fire') { isNew(G, 2, mk(G, 'irontools', Math.max(11, c.v + 4))); G.st.made.irontools = 1; say(G, 'Iron tools!'); } else w.v += c.v; }
  if (o.to === 'rise') { const b = L.board[o.i]; L.board[o.i] = null; rise(G, l, b); place(o.i); }
  if (o.to === 'hold') L.held.push(c);
  if (o.to === 'hold') return true;            // holding one back does not use up the play
  L.disc.push(...cards); G.hand = null; return true;
}
function rise(G, l, b) {
  const v = upValue(G, l, b), w = weight(G, b), L = G.lay[l]; G.passed += w * [1, 2, 4][l]; L.sent += w; L.disc.push(mk(G, PLAIN[l][suits(b)[0]]));
  if (l === 2) { if (L.sent >= need(G, 2)) G.won = true; return; }
  G.lay[l + 1].disc.push(mk(G, KINDS[b.k].up, v)); if (!G.lay[l + 1].open && G.lay[l + 1].disc.length >= 3 && L.sent >= need(G, l)) open(G, l + 1);
}
export function skip(G) { const L = G.lay[G.hand.l]; L.disc.push(...G.hand.cards); G.hand = null; }
function open(G, l) {
  G.lay[l].open = true; G.opened = l; if (l === 1) G.st.nofood = !G.lay[0].board.some((c) => c && suits(c).includes('F')); G['at' + l] = G.turn;
  G.wdeck.push(...['hungry', 'quick', 'toxic', 'stubborn', 'stranger', 'stranger'].map((k) => ({ k, z: l }))); shuffle(G, G.wdeck); worldDraw(G);
  say(G, l === 1 ? 'A creature wakes up.' : 'A society wakes up.');
}
export function endTurn(G) {
  if (G.hand) skip(G); G.log = [];
  if (any(G, 'interest')) G.energy = Math.floor(G.energy * 1.25);
  if (!any(G, 'clean')) for (const w of G.row) if (w.k === 'toxic') { const b = G.lay[w.z].board.filter((c) => c && KINDS[c.k].fx !== 'none').sort((a, b) => b.v - a.v)[0]; if (b && b.v > 1) b.v--; }
  const old = age(G); G.turn++; G.draws = 0; G.placed = 0; for (const L of G.lay) { L.drawn = false; for (const c of L.board) if (c) { if (c.p < MAXPIPS) c.p++; if (KINDS[c.k].fx === 'fills' && (G.turn % 3 === 0)) c.v++; } }
  G.energy += earn(G).total;
  if (age(G) > old) { const a = age(G); say(G, 'A new age. Everything out there grows.');
    for (const w of [...G.row]) { const W = WORLD[w.k]; if (W.type === 'Ground') continue; if (W.kind) { leave(G, w); G.lay[w.z].disc.push(...w.fed); continue; } w.v += Math.round(a * PACE.grow);
      if (w.k === 'hungry') G.lay[w.z].disc.push(mk(G, ['virus', 'wound', 'superstition'][w.z])); }
    if (a === 2) { G.lay[0].disc.push(mk(G, 'oxygen')); say(G, 'Oxygen joins your cell deck. It is poison, for now.'); } worldDraw(G); }
}
export function finish(G, M) { const g = genes(G); M.genes += g; M.earned += g; M.runs++; M.best = Math.max(M.best, g); return g; }
export function checkGoals(G, M) { const got = []; for (const q of GOALS) if (!M.goals[q.id] && q.ok(G, M)) { M.goals[q.id] = 1; M.genes += q.pay; M.earned += q.pay; got.push(q); } return got; }
