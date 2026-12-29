// One run, from a single cell to the moment you start over. No screen, no clock, no Math.random.
import { KINDS, LAYERS, DEED_OF, WORLD, PLAIN, GIFTS, RARE, CHANGES, WAYS, WAY_OF, PATHS, TROUBLES, combo, pair, isPlain, WATERS, FINDS, ERAS } from './cards.js?v=dac3d43';
import { sumUp } from './tree.js?v=dac3d43';
import { extras, waterOf } from './meta.js?v=dac3d43';

export const FLOOR = [8, 4, 4], HELP = 4, MOST = 99;      // you draw as often as you can pay for; 99 only keeps a simulated player from going on forever
// The numbers that set the pace. The simulated player can try others.
export const PACE = { need: [3000, 9000, 5000], base: [5, 16, 80], step: 2.6, dear: 1.5, share: 32, grow: 1.4, kin: 2, easy: 5, age: 6, climb: 0.15, fed: 4, back: 5, again: 2.5, rank: 2, adapt: 1, family: 2, rise: [150, 900, 5000], riseStep: 8, riseClimb: 0.15, keepUp: [0.7, 0.6, 1.7], winUp: 1, spoils: [0.2, 0.5, 0.9], young: 0.5, look: 3, eat: 5, small: 3, stage: [0, 15, 60, 180, 500, 1200] };
const S = (G, k) => G.S[k] || 0, pct = (G, k) => 1 + S(G, k) / 100;

// ── chance ──
const rnd = (G) => { let t = (G.r = (G.r + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (G, a) => a[Math.floor(rnd(G) * a.length)];
const shuffle = (G, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(G) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ── a card in play: k kind, v number, p dots, x a second kind joined to it, g great, copy ──
const mk = (G, k, v) => ({ id: G.next++, k, v: v ?? KINDS[k].v, p: 0 });
export const suits = (c) => (c.x ? [...new Set(KINDS[c.k].s + KINDS[c.x].s)].join('') : KINDS[c.k].s);
export const fxs = (c) => (c.x ? [KINDS[c.k].fx, KINDS[c.x].fx] : [KINDS[c.k].fx]);
export const isBurden = (c) => KINDS[c.k].type === 'Burden';
const share = (a, b) => [...suits(a)].some((s) => suits(b).includes(s));
export const maxDots = (G, l) => (l === 1 && isWay(G, 'rooted') ? 8 : 5);
export const isWay = (G, w) => G.way === w || G.way2 === w;

export const has = (G, l, fx) => G.lay[l].board.some((c) => c && fxs(c).includes(fx));
export const count = (G, fx) => (G.fx?.includes(fx) ? 1 : 0) + G.lay.reduce((a, L) => a + L.board.filter((c) => c && fxs(c).includes(fx)).length, 0);      // two of them do twice as much
export const any = (G, fx) => !!G.fx?.includes(fx) || has(G, 0, fx) || has(G, 1, fx) || has(G, 2, fx);
export const age = (G) => Math.floor((G.turn - 1) / G.len) + 1;
export const ageLeft = (G) => G.len - ((G.turn - 1) % G.len);
const slower = (G) => (1 - Math.min(80, S(G, 'mild')) / 100) * (any(G, 'mild') ? 0.75 : 1) * (G.chal === 'queen' ? 1.8 : 1);
const harder = (G, a) => Math.round(((a * (a - 1)) / 2 + (a - 1)) * PACE.grow * slower(G));
export const need = (G, l) => Math.round(PACE.need[l] * (G.rank > 2 ? PACE.rank : 1) * (l === 2 ? PACE.again ** (G.sing || 0) : 1) * (1 - Math.min(70, S(G, 'need' + (l + 1))) / 100));
export const holds = (G) => S(G, 'hold') + (any(G, 'burrow') ? 1 : 0);

// ── the start ──
export const FIRST = { world: 5 };             // the very first run meets the world a little later, and actions when the cell has grown a little
export const BORN = 2;                          // a cell begins with this many parts already in place
export function newRun(M, seed, water = waterOf(M)) {
  const s = sumUp(M); for (const [k, n] of Object.entries(extras(M))) s[k] = (s[k] || 0) + n;
  const big = s.big ? -1 : 0, small = s.small ? 2 : 0, chal = M.chal || null, rank = chal ? Math.min(3, (M.ranks[chal] || 0) + 1) : 1;
  const G = { sing: M.sing || 0, r: seed | 0, next: 1, turn: 1, len: Math.max(3, PACE.age + (s.age || 0) + (s.slowlife ? 2 : 0) - (s.quicklife ? 2 : 0) - (water === 'rain' ? 2 : 0)), S: s, water, chal, rank, energy: 8 + (s.energy || 0), paid: 0, drawn: 0, free: 1 + (s.free || 0) + (water === 'vents' ? 1 : 0), more: 0, placed: 0, again: s.again || 0,
    first: !M.runs, acts: M.runs ? [...(M.acts || ['eat'])] : [], stage: 0,
    lay: [4 + (s.place0 || 0) - (water === 'mud' ? 1 : 0), 5 + (s.place1 || 0) + big + small, 5 + (s.place2 || 0)].map((n) => n - (water === 'salt' ? 1 : 0)).map((n, l) => ({ open: l === 0, deck: [], disc: [], held: [], back: [], board: Array(n).fill(null), act: {}, sent: 0, got: 0 })),
    row: [], wdeck: [], wdisc: [], hand: null, lean: { F: 0, T: 0, C: 0, B: 0 }, way: null, way2: null, path: null, ask: null, did: {}, log: [], won: false, over: false,
    sent: [{}, {}, {}], bones: M.fossils.at(-1)?.parts?.filter((k) => KINDS[k].type !== 'Burden') || [],
    st: { fedWin: 0, friends: 0, made: {}, wins: 0, bodyWins: 0, plays: {}, nofood: false, merges: 0, turns: 0 } };
  let first = Object.entries(M.deck);
  if (chal === 'mono') { const n = { F: 0, T: 0, C: 0, B: 0 }; for (const [k, c] of first) n[KINDS[k].s[0]] += c; const top = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; first = [[PLAIN[0][top], 12]]; }
  for (const [k, n] of first) for (let i = 0; i < n; i++) G.lay[0].deck.push(mk(G, k, KINDS[k].v + S(G, 'start' + KINDS[k].s[0])));
  shuffle(G, G.lay[0].deck);
  const born = [];
  for (let i = 0; i < Math.min((G.first ? 1 : BORN) + S(G, 'grown'), G.lay[0].board.length); i++) { const j = G.lay[0].deck.findIndex((c) => !isBurden(c)), c = G.lay[0].deck.splice(j, 1)[0]; if (c) { c.p = 1 + S(G, 'dots0'); c.now = 1; born.push(c); } }
  // they lie next to their own kind, so that a better start is a chain you can see
  for (let i = 0; born.length; i++) { const last = G.lay[0].board[i - 1], j = last ? born.findIndex((c) => share(c, last)) : 0; G.lay[0].board[i] = born.splice(Math.max(0, j), 1)[0]; }
  [[1, M.deck1, 'new', 'wake'], [2, M.deck2, 'late', 'wake2']].forEach(([l, d, a, b]) => { let room = S(G, 'seed' + l); for (const [k, n] of Object.entries(d || {})) for (let i = 0; i < n && room > 0; i++, room--) G.lay[l].disc.push(mk(G, k, KINDS[k].v + S(G, a + KINDS[k].s[0]) + S(G, b))); });
  G.lay[0].sent = Math.round(need(G, 0) * Math.min(65, S(G, 'ahead')) / 100);
  const w = ['hungry', ...(s.calm ? [] : ['hungry']), 'quick', 'toxic', 'stubborn', 'cold', 'dry', 'vent'];
  if (chal !== 'alone') w.push('stranger', 'stranger', 'stranger', ...(s.open ? ['stranger', 'stranger', 'stranger'] : []));
  G.wdeck = w.map((k) => ({ k, z: 0 }));
  for (const [t, trouble] of Object.entries(M.world)) if (trouble) { G.wdeck.push({ k: t, z: 0 }); if (WORLD[t].type === 'Ground') G.wdeck.push({ k: trouble, z: 0 }); }
  shuffle(G, G.wdeck);
  if (chal === 'snow') G.row.push({ id: G.next++, k: 'cold', z: 0, v: 99, fed: [], help: 'F', stuck: true });
  if (!G.first) for (let i = 0; i < 3; i++) worldDraw(G);
  grown(G); gift(G); G.log = []; if (water !== 'sea') say(G, `${WATERS[water].n}. ${WATERS[water].t}`); return G;
}
const say = (G, t) => { G.log.push(t); };

// A run that was saved before cards came back to the hand goes on under the new rules.
export function mend(G) { if (G) for (const L of G.lay) { L.back ??= []; L.act ??= {}; for (const a in L.act) if (L.act[a] && !works(L.act[a])[a]) { L.back.push(L.act[a]); L.act[a] = null; } } return G; }

// ── the world ──
const isVisitor = (w) => WORLD[w.k].type === 'Visitor';
export const visitors = (G, l) => G.row.filter((w) => isVisitor(w) && w.z === l);
export const here = (G, l) => G.row.filter((w) => !isVisitor(w) || w.z === l || (w.k === 'plague' && l === 0) || (l === 0 && w.z === 1 && G.S.immune));
const calmWeather = (G) => any(G, 'warm') || G.S.closed;
export const weather = (G, k) => G.row.some((w) => w.k === k && (w.stuck || !calmWeather(G)));
const ground = (G, k) => G.row.filter((w) => w.k === k).reduce((a, w) => a + w.v, 0) * (any(G, 'dig') ? 2 : 1);
const takes = (w) => w.k === 'hungry' || w.k === 'giant' || (w.k === 'old' && w.woke);
export const nextWorld = (G) => { if (!any(G, 'hear') || G.still) return null; const top = G.wdeck.slice(-looks(G)).reverse().sort((a, b) => rank(G, b) - rank(G, a))[0]; return top || null; };

const canCome = (G, w) => (isVisitor(w) ? G.lay[w.z].open && visitors(G, w.z).length < 2 : G.row.filter((x) => !isVisitor(x)).length < 3 && !G.row.some((x) => x.k === w.k));
// The world looks at this many cards and draws the best of them.
const looks = (G) => 1 + S(G, 'drift') + (any(G, 'look') ? 2 : 0), rank = (G, w) => (!canCome(G, w) ? -1 : WORLD[w.k].kind ? 4 : WORLD[w.k].type === 'Ground' ? 3 : isVisitor(w) ? 2 : 1);
const worldTurn = (G, n) => { worldDraw(G, n); if (G.water === 'pond') worldDraw(G, n); };
export function worldDraw(G, choices = 1) {
  if (G.still || (G.first && G.turn < FIRST.world)) return null;                    // a preview never gives away what the world is about to draw
  const seen = [], n = choices - 1 + looks(G);
  for (let i = 0; i < n; i++) { if (!G.wdeck.length) G.wdeck = shuffle(G, G.wdisc.splice(0)); if (G.wdeck.length) seen.push(G.wdeck.pop()); }
  if (n > 1) seen.sort((a, b) => rank(G, b) - rank(G, a)); const w = seen.shift(); G.wdisc.push(...seen); if (!w) return null;
  if (!canCome(G, w)) { G.wdisc.push(w); return null; }
  return arrive(G, w);
}
function arrive(G, w) {
  const W = WORLD[w.k], z = w.z, best = Math.max(0, ...(W.type === 'Weather' ? G.lay : [G.lay[z]]).flatMap((L) => L.board.map((c) => c?.v || 0)));
  let v = Math.max([4, 8, 13][z] + Math.floor(rnd(G) * 3) + harder(G, age(G)), Math.round(best * (PACE.keepUp[0] + PACE.keepUp[1] * rnd(G)))); v = Math.min(v, Math.max([6, 10, 16][z], Math.round(Math.max(best, ...G.lay[z].deck.map((c) => c.v), 1) * PACE.keepUp[2])));      // the world keeps up with you, and never runs away from you
  if (G.water === 'ice') v = Math.round(v * QUIET.v);
  if (W.type === 'Ground') v = 4 + Math.floor(rnd(G) * 3) + S(G, 'ground');
  if (W.kind) v = W.stays ? Math.round(v * 1.2) : v - 1; if (w.k === 'many') v = Math.max(2, v - 2); if (w.k === 'mimic') v = Math.max(3, best); if (w.k === 'old') v = Math.round(v * 1.2); if (w.k === 'giant') v = Math.round(v * 1.8);
  const c = { id: G.next++, k: w.k, z, v, fed: [], help: w.help || (W.kind && !W.stays ? pick(G, [...'FTCB']) : W.help) };
  if (w.once) c.once = true;
  if (isVisitor(w)) c.gift = w.k === 'amber' ? pick(G, RARE[z]) : w.k === 'bones' ? pick(G, G.bones.filter((k) => KINDS[k].l === z)) || pick(G, GIFTS[z]) : w.k === 'mimic' ? (G.lay[z].board.filter((b) => b && !isBurden(b)).sort((a, b) => b.v - a.v)[0]?.k || PLAIN[z].C) : W.kind ? pick(G, GIFTS[z]) : PLAIN[z][W.s];
  if (w.k === 'thief') { const all = [...G.lay[z].deck, ...G.lay[z].disc].filter((x) => !isBurden(x)).sort((a, b) => b.v - a.v)[0]; if (!all || size(G, z) <= FLOOR[z]) { G.wdisc.push(w); return null; } for (const pile of ['deck', 'disc']) G.lay[z][pile] = G.lay[z][pile].filter((x) => x !== all); c.fed.push(all); c.v = Math.round(v * 0.7) + all.v; }
  G.row.push(c); say(G, `${W.n} turns up.`); return c;
}
function leave(G, w) { G.row = G.row.filter((x) => x !== w); if (!w.once) G.wdisc.push({ k: w.k, z: w.z }); }

// ── what everything earns ──
// The places lie in a ring, so every part has two neighbours.
const near = (i, n) => (n < 2 ? [] : n === 2 ? [1 - i] : [(i + n - 1) % n, (i + 1) % n]);
// Neighbours that share a suit are linked, and parts that are linked, directly or through others, are one chain.
const idle = (G, c, tame = any(G, 'tame')) => !c || (!tame && (fxs(c).includes('none') || c.k === 'smoke'));
export function links(G, l) { const B = G.lay[l].board, n = B.length, tame = any(G, 'tame'), out = []; for (let i = 0; i < n; i++) for (const j of near(i, n)) if (i < j && !idle(G, B[i], tame) && !idle(G, B[j], tame) && share(B[i], B[j])) out.push({ i, j, s: [...suits(B[i])].find((s) => suits(B[j]).includes(s)) }); return out; }
// How long the chain is that each place is part of. Alone is 1, an empty place 0.
export function chain(G, l) { const B = G.lay[l].board, tame = any(G, 'tame'), of = B.map((c, i) => (idle(G, c, tame) ? -1 : i)), root = (i) => { while (of[i] !== i) i = of[i]; return i; }; for (const { i, j } of links(G, l)) of[root(i)] = root(j); const n = {}; of.forEach((q, i) => { if (q >= 0) { const r = root(i); n[r] = (n[r] || 0) + 1; } }); return of.map((q, i) => (q < 0 ? 0 : n[root(i)])); }
export const beside = (G, l, i) => near(i, G.lay[l].board.length);
// What a part gets for every other part in its chain, layer by layer.
export const kinBonus = (G) => [PACE.kin + S(G, 'kin0') + (any(G, 'kinAll') ? 1 : 0), PACE.kin + S(G, 'kin1') + (has(G, 1, 'kin2') ? 1 : 0) + (isWay(G, 'herd') ? 1 : 0), PACE.kin + S(G, 'kin2')];
export function earn(G) {
  const code = any(G, 'compute'), farmers = G.path === 'farmers', tame = any(G, 'tame'), hit = ['dry', 'storm', 'dark', 'flood'].filter((k) => weather(G, k)).map((k) => WORLD[k].hits);
  const base = kinBonus(G), stat = ['earn', 'body', 'town'];
  const slots = G.lay.map((L, l) => {
    const B = L.board, long = chain(G, l);
    const e = B.map((c, i) => {
      if (!long[i]) return 0; const f = fxs(c), s = suits(c); let x = c.v + base[l] * (long[i] - 1);
      if (l === 0) x += c.p * S(G, 'settle'); if (l === 1 && isWay(G, 'rooted')) x += c.p * (1 + S(G, 'rooted'));
      if (f.includes('perFood')) x += 2 * B.filter((d) => d && suits(d).includes('F')).length;
      if (f.includes('perPart')) x += 2 * B.filter((d, j) => d && j !== i).length;
      if (f.includes('perVisitor')) x += 3 * visitors(G, l).length;
      if (f.includes('perDot')) x += 2 * c.p;
      if (f.includes('late') && c.p >= 5) x *= 4;
      if (c.g) x *= 2;
      x *= 1 + Math.max(...[...s].map((q) => S(G, stat[l] + q))) / 100;
      if (s.includes('F')) { if (farmers) x *= 2; if (l === 0) { if (G.S.sunny) x *= 2; if (any(G, 'farm')) x *= 2; if (!tame && G.lay[2].board.some((d) => d?.k === 'smoke')) x *= 0.8; } if (l === 2 && has(G, 2, 'steam')) x *= 2; }
      if (s.includes('C')) { if (code) x *= 2; if (l === 0 && has(G, 0, 'code2')) x *= 1.5; if (l === 1 && has(G, 1, 'brain')) x *= 2; }
      if (l === 1 && G.S.big) x *= 2; if (l === 2 && G.S.closed) x *= 1.3;
      if (G.water === 'deep' && B.some((d, j) => d && j !== i && kindOf(d) === kindOf(c))) x /= 2;
      for (const q of hit) if (s.includes(q)) { x /= 2; break; }
      return x; });
    if (l === 0) B.forEach((c, i) => { if (!c) return; let m = 1; for (const j of near(i, B.length)) { const f = B[j] ? fxs(B[j]) : []; if (f.includes('beside2')) m += 1; if (f.includes('beside3')) m += 2; if (f.includes('beside05') && !G.S.fresh) e[i] /= 2; } e[i] *= m; });
    return e; });
  const sum = (a) => a.reduce((x, y) => x + y, 0), storms = G.row.filter((w) => WORLD[w.k].type === 'Weather').length;
  const body = 1 + (sum(slots[1]) / PACE.share) * pct(G, 'share1') * (G.S.warm ? 2 : 1) * (1 + ground(G, 'reef') * 0.02);
  const soc = 1 + (sum(slots[2]) / PACE.share) * pct(G, 'share2') * (G.row.some((w) => w.k === 'plague') ? 0.5 : 1);
  const other = (1 + ground(G, 'iron') * 0.02) * (1 + ground(G, 'light') * 0.03) * (1 + 0.1 * storms * count(G, 'swim')) * (isWay(G, 'herd') ? 1 + (G.st.friends * S(G, 'herd')) / 100 : 1) * (G.water === 'deep' ? 1 + 0.05 * G.lay.reduce((a, L) => a + new Set(L.board.filter((c) => c && !isBurden(c)).map(kindOf)).size, 0) : 1);
  const mult = body * soc * other * pct(G, 'earn0');
  const bite = 0.2 * (any(G, 'half') ? 0.5 : 1) * (has(G, 2, 'wall') ? 0.5 : 1) * (isWay(G, 'herd') ? 1.5 : 1) * (1 - Math.min(80, S(G, 'hungry')) / 100);
  const cell = sum(slots[0]) + ground(G, 'vent'), gross = cell * mult, total = Math.floor(gross * (1 - bite) ** G.row.filter(takes).length);
  return { slots, cell, body, soc, other, mult, total, lost: Math.floor(gross) - total, bite };
}

// What one part of the body or the society adds to everything the cell earns: 0.5 is half as much again.
export const adds = (E, l, i) => { const all = E.slots[l].reduce((x, y) => x + y, 0); return all ? ((l === 1 ? E.body : E.soc) - 1) * E.slots[l][i] / all : 0; };

// ── drawing ──
export const dearerEach = (G) => 1 + (PACE.dear - 1) * (1 - Math.min(60, S(G, 'dear')) / 100), dearer = (G) => dearerEach(G) ** (age(G) - 1);      // every age makes everything cost more
export const price = (G, l) => {
  if ((l === 0 && G.free > 0) || G.lay[l].gift) return 0;
  const step = 1 + (PACE.step - 1 - (has(G, 1, 'slow') ? 0.4 : 0)) * (1 - Math.min(60, S(G, 'step')) / 100);
  let p = PACE.base[l] * dearer(G) * step ** (G.paid + Math.max(0, G.paid) ** 2 * PACE.climb) * (1 - Math.min(80, S(G, 'cheap' + l)) / 100);
  if (weather(G, 'cold')) p *= 1.5; p *= 1 - Math.min(50, ground(G, 'river')) / 100; if (G.S.warm) p *= 1.25; if (G.S.coldblood) p *= 0.7;
  if (l === 1 && isWay(G, 'swarm')) p /= 2; if (l === 2 && G.path === 'travellers') p /= 2; if (l === 2 && G.S.commons) p *= 0.5;
  if (l && has(G, l, 'cheap') && !G.lay[l].drawn) p /= 2; p *= 1 - 0.2 * Math.min(3, count(G, 'back'));
  return Math.max(1, Math.round(p)); };
export const tide = (G) => (G.water !== 'tide' ? 0 : G.turn % 2 ? 2 : -1);
export const shows = (G, l) => Math.min(6, Math.max(2, 3 + tide(G) + has(G, 0, 'four') + has(G, 1, 'four') + has(G, 2, 'four') + S(G, 'show' + l) + (l === 2 && G.path === 'storytellers' ? 1 : 0) + (l === 2 && G.S.commons ? 1 : 0) + (G.more > 0 ? 1 : 0) - (G.row.some((w) => w.k === 'quick') && !any(G, 'night') ? 1 : 0) - (G.row.some((w) => w.k === 'bill') ? 1 : 0)));
export const size = (G, l) => { const L = G.lay[l]; return L.deck.length + L.disc.length + L.held.length + L.back.length + L.board.filter(Boolean).length + Object.values(L.act).filter(Boolean).length + (G.hand?.l === l ? G.hand.cards.length : 0); };
export const waiting = (G, l) => G.lay[l].deck.length + G.lay[l].disc.length + G.lay[l].held.length + G.lay[l].back.length;
export const canDraw = (G, l) => !G.hand && !G.ask && !G.find && !G.over && G.lay[l].open && G.drawn < MOST && waiting(G, l) > 0 && G.energy >= price(G, l);
function reshuffle(G, l) {
  const L = G.lay[l]; L.deck = shuffle(G, L.disc); L.disc = [];
  if (G.S.mutate) for (const c of [...L.deck]) if (c.copy) { c.v = Math.max(1, c.v + pick(G, [-1, 1, 1, 2, 3])); const up = KINDS[c.k].up; if (l < 2 && up && L.deck.length > 1 && G.lay[l + 1].open && rnd(G) < 0.08) { L.deck[L.deck.indexOf(c)] = young(G, l, c); isNew(G, l + 1, mk(G, up, KINDS[up].v + Math.floor(c.v / PACE.small))); say(G, `A copy wakes up as ${KINDS[up].n.toLowerCase()}.`); } }
  if (l === 0 && G.shuffled !== G.turn) { G.shuffled = G.turn; say(G, G.first && G.turn < FIRST.world ? 'The cell deck has run out, and starts over.' : `The cell deck starts over, and the world draws ${{ pond: 'two cards', ice: 'nothing' }[G.water] || 'a card'}.`); if (G.water !== 'ice') worldTurn(G); if (G.path === 'travellers') G.lay[2].gift = 1; }
}
function take(G, l, n) { const L = G.lay[l], out = []; while (out.length < n) { if (!L.deck.length) { if (!L.disc.length) break; reshuffle(G, l); if (!L.deck.length) break; } out.push(L.deck.pop()); } return out; }
export function draw(G, l) {
  if (!canDraw(G, l)) return false; const L = G.lay[l], n = shows(G, l), p = price(G, l); G.energy -= p; if (l === 0 && G.free > 0) G.free--; else if (L.gift) L.gift--; else G.paid++; G.drawn++; L.drawn = true; if (G.more > 0) G.more--;
  const came = L.back.splice(0); G.hand = { l, cards: [...take(G, l, n), ...came, ...L.held.splice(0)] }; if (came.length) G.hand.came = came.map((c) => c.id); if (G.hand.cards.length) return true; G.hand = null; G.energy += p; return false; }
export const canAgain = (G) => !!G.hand && G.again > 0 && !G.hand.kept;
export function again(G) { if (!canAgain(G)) return false; const { l, cards } = G.hand; G.again--; const n = cards.length, L = G.lay[l], fresh = take(G, l, n); L.disc.push(...cards); G.hand = { l, cards: fresh.length ? fresh : take(G, l, n) }; if (!G.hand.cards.length) G.hand = null; return true; }
export const welcome = (G) => Math.min(8, Math.floor(ground(G, 'pool') / 3)) + (any(G, 'teach') ? 3 : 0);      // what every new card gets on its way in
const isNew = (G, l, c, top) => { c.v += welcome(G); if (top) G.lay[l].deck.push(c); else G.lay[l].disc.push(c); return c; };

// ── where a card can go ──
export const bonus = (G, l) => S(G, 'force' + l) + (any(G, 'tools') ? 4 : 0) + Math.floor(ground(G, 'salt') / 5) + (G.path === 'warriors' ? 4 : 0) + (l === 0 && has(G, 0, 'grab') ? 3 : 0)
  + (l === 1 ? (has(G, 1, 'venom') ? 4 : 0) + (has(G, 1, 'claw') ? 2 * G.lay[1].board.filter((c) => c && suits(c).includes('F')).length : 0) + (isWay(G, 'hunter') ? 3 + S(G, 'hunter') : 0) - (G.S.small ? 2 : 0) : 0);
// How many times it has been fed. A card it stole counts too.
export const stars = (w) => (w.ate || 0) + w.fed.length;
export const helped = (c, w) => suits(c).includes(w.help);
export const pack = (G, l, c) => { if (l !== 1 || !isWay(G, 'swarm')) return 0; const n = G.lay[1].board.filter((b) => b && (b.k === c.k || b.x === c.k)).length; return n ? 3 * n : -2; };
export const force = (G, l, c, w) => Math.max(1, c.v + pack(G, l, c) + (helped(c, w) ? HELP + S(G, 'help') : 0) + (KINDS[c.k].meet || 0) + bonus(G, l));
export const deedOf = (c) => KINDS[c.k].deed || DEED_OF[suits(c)[0]];
export const blocked = (G, l) => !any(G, 'over') && !any(G, 'wall') && visitors(G, l).some((w) => w.k === 'stubborn');
export const canMeet = (G, l, c, w) => (w.stuck ? false : w.k === 'plague' ? l === 0 : w.k === 'bill' ? w.z === l && helped(c, w) : !isVisitor(w) || w.z === l || (l === 0 && w.z === 1 && !!G.S.immune));
export const SETTLED = 2;                       // dots a part needs before it can go up
// One part a turn goes up for nothing from each layer. More cost energy, and the price climbs steeply.
export const ups = (G, l) => Math.max(0, 1 + S(G, 'ups' + l) - (G.lay[l].rose || 0));   // how many more may go up for nothing
// A price in energy, not in turns of income: that way more energy always buys more.
export const riseCost = (G, l) => { if (ups(G, l) > 0) return 0; const n = (G.lay[l].rose || 0) - S(G, 'ups' + l); return Math.max(1, Math.round(PACE.rise[l] * dearer(G) * PACE.riseStep ** (n - 1 + PACE.riseClimb * (n - 1) ** 2))); };
export const ready = (G, l, b) => !!KINDS[b.k].up && !b.now && b.p >= SETTLED && !blocked(G, l);
export const canRise = (G, l, b) => ready(G, l, b) && (ups(G, l) > 0 || G.energy >= riseCost(G, l));
export const melts = (c, w) => w.k === 'iron' && KINDS[c.k].l === 2 && suits(c).includes('F');
export function places(G, idx) {
  const { l, cards } = G.hand, c = cards[idx], K = KINDS[c.k], L = G.lay[l], out = [], spare = size(G, l) > FLOOR[l];   // only what is gone for good asks for a card to spare
  if (K.type !== 'Deed') L.board.forEach((b, i) => { if (!b) return out.push({ to: 'slot', i });
    if (!(l === 1 && isWay(G, 'rooted') && b.p < 3)) out.push({ to: 'push', i });
    if (canRise(G, l, b)) out.push({ to: 'rise', i }); });
  if (G.chal !== 'pure') L.board.forEach((b, i) => { if (b) out.push({ to: 'merge', i }); });
  for (const a of G.acts) if (works(c)[a]) out.push({ to: 'act', a });
  if (G.S.bill && spare && !isBurden(c) && G.quit !== G.turn) out.push({ to: 'quit' });
  if (G.S.down && l === 2 && !isBurden(c) && (G.lay[1].board.some(Boolean) || G.lay[0].board.some(Boolean))) out.push({ to: 'down' });
  for (const w of here(G, l)) {
    if (WORLD[w.k].type === 'Ground') { if (suits(c).includes(WORLD[w.k].s) || melts(c, w)) out.push({ to: 'lay', id: w.id }); continue; }
    if (canMeet(G, l, c, w)) out.push({ to: 'meet', id: w.id });
    if (isVisitor(w) && w.z === l && stars(w) < 3 && w.k !== 'bill' && w.k !== 'plague') out.push({ to: 'feed', id: w.id }); }
  if (L.held.length < holds(G)) out.push({ to: 'hold' });
  return out;
}
const fuses = (G, b, c) => !!G.S.fuse && !b.x && !c.x && b.k !== c.k && !isPlain(b.k) && !isPlain(c.k) && !isBurden(b) && !isBurden(c) && KINDS[c.k].fx && KINDS[b.k].fx;
// What combining two cards would do: a new kind, a joined card, or only growth.
export function mix(G, b, c) {
  const r = !b.x && !c.x && combo(b.k, c.k), top = Math.max(b.v, c.v), more = S(G, 'merge') + Math.min(8, Math.floor(ground(G, 'clay') / 5));
  if (r) return { r, v: Math.max(KINDS[r].v, top + 1) + S(G, 'combo') + (G.water === 'mud' ? 4 * age(G) : 0) }; if (fuses(G, b, c)) return { x: c.k, v: top + 1 + more };
  return { v: top + (share(b, c) ? 2 : 1) + more }; }
const lift = (G, l) => S(G, 'up' + l) + (has(G, 1, 'birth') ? 2 : 0) + (any(G, 'edit') ? 4 : 0);
// The first time a kind goes up it counts double, the second time once, and after that half. A joined card is a kind of its own.
export const kindOf = (c) => (c.x ? pair(c.k, c.x) : c.k);
export const novelty = (G, l, c) => [2, G.S.twice ? 2 : 1][G.sent[l][kindOf(c)] || 0] ?? 0.5;
// Every layer starts from low numbers: a card arrives with its new kind's own number, and a third of the old one on top.
// Family helps: every other part in its chain adds to what a part is worth on its way up.
export const family = (G, l, c) => PACE.family * Math.max(0, (chain(G, l)[G.lay[l].board.indexOf(c)] || 1) - 1);
export const weight = (G, l, c) => Math.max(1, Math.round((c.v + c.p + family(G, l, c) + lift(G, l) + (G.path === 'farmers' && suits(c).includes('F') ? 6 : 0)) * novelty(G, l, c) * (G.water === 'ice' ? QUIET.up : 1)));
export const QUIET = { up: 1.25, v: 1.25 };              // under the ice nobody comes by, and there is time to grow
export const upValue = (G, l, c) => { const u = KINDS[c.k].up; return l === 2 ? 0 : KINDS[u].v + Math.floor(c.v / PACE.small) + lift(G, l) + S(G, (l ? 'late' : 'new') + KINDS[u].s[0]); };

// Two of a kind is enough up there. From the third on, a part makes the weaker of the two stronger instead of adding a card.
export const TWINS = 2;
export function twin(G, l, b) { const u = KINDS[b.k].up, N = G.lay[l + 1]; if (l === 2 || b.x || b.g) return null; const same = [...N.deck, ...N.disc, ...N.back, ...N.held].filter((c) => c.k === u && !c.x); return same.length < TWINS ? null : same.sort((a, b) => a.v - b.v)[0]; }
export const twinned = (G, l, b) => { const c = twin(G, l, b); return c && Math.max(c.v, upValue(G, l, b) + welcome(G)) + 1; };

// ── deeds ──
export const deedDots = (G, l, p) => p;
export const strongest = (G, l, but) => G.lay[l].board.filter((b) => b && b !== but && !isBurden(b)).sort((a, b) => b.v - a.v)[0];
const appetite = (G) => pct(G, 'eat') * (G.S.eater ? 3 : 1) * (any(G, 'ferment') ? 3 : 1);
const did = (G, k) => { G.did ??= {}; G.did[k] = (G.did[k] || 0) + 1; (G.all ??= {})[k] = (G.all[k] || 0) + 1; };
// ── what you do in one layer fills the deck of the next ──
// Besides the parts you send up, three things leave a card there: the first time you use up each action, every growth stage
// of the cell, and what stands in place when the next layer wakes. A society can't leave anything further up.
const leaves = (G, l, k, why) => { if (l > 1 || !k) return null; const c = isNew(G, l + 1, mk(G, k, KINDS[k].v + S(G, (l ? 'late' : 'new') + KINDS[k].s[0]))); (G.left ??= []).push({ l, k, v: c.v, why }); return c; };
export const DOES = Object.fromEntries(CHANGES.filter((x) => x.did).map((x) => [x.did, x]));
function milestone(G) { const k = Object.keys(G.all || {}).filter((d) => DOES[d] && !G.told?.[d]).sort((a, b) => G.all[b] - G.all[a])[0]; if (!k) return; (G.told ??= {})[k] = 1; leaves(G, 0, DOES[k].c[1], DOES[k].t); }
// What you win with and put to work shapes the creature too, not only what you send up.
const leans = (G, l, c, n) => { if (l === 0) for (const s of suits(c)) G.lean[s] += n / suits(c).length; };
// ── what comes back ──
// Playing a card gives one back to your hand: it is there the next time you draw from that deck. Two things don't: a card
// on an empty place, and a card at work in an action, which comes back when it is used up. So a deck never gets smaller by itself.
export const MOSTBACK = 3;
const back = (G, l, c) => { const L = G.lay[l]; L.back.push(c); while (L.back.length > MOSTBACK) L.disc.push(L.back.shift()); };
// What is left of a card that became part of something else: a plain one of its first suit, with half its number.
export const rest = (l, c) => { const k = PLAIN[l][suits(c)[0]]; return { k, v: Math.max(KINDS[k].v, Math.ceil(c.v * PACE.young)) }; };
const young = (G, l, c) => { const x = rest(l, c); return mk(G, x.k, x.v); };
export const half = (v) => Math.max(1, Math.ceil(v / 2));

// ── actions: a card lies in the slot and does its thing every turn, until it is used up. They are yours, and never touch an encounter ──
export const SLOTS = ['eat', 'store', 'drift', 'copy'];
const SLOT = { eat: 'eat', burn: 'eat', compost: 'eat', drift: 'drift', copy: 'copy', spread: 'copy', edit: 'copy', store: 'store', heal: 'store', cleanse: 'store' };
// Which slots a card fits, and what it does there: its own deed first, then what its suits do.
export const works = (c) => { const own = KINDS[c.k].deed, out = SLOT[own] ? { [SLOT[own]]: own } : {}; if (!isBurden(c) && KINDS[c.k].type !== 'Deed') for (const s of suits(c)) out[DEED_OF[s]] ??= DEED_OF[s]; return out; };
// Working uses up a third of the number, rounded up.
export const wear = (G, l, v) => { const n = Math.ceil(v / (3 + S(G, 'deed'))); return l === 0 && has(G, 0, 'deedplus') ? Math.ceil(n / 2) : n; };
export const lasts = (G, l, v) => { let n = 0; while (v > 0 && n < 99) { v -= wear(G, l, v); n++; } return n; };
// What is left of a card depends on how it was used: eaten food is an empty bag, an empty bag is mostly string, and so on.
export const LEAVES = { eat: 'B', store: 'T', drift: 'C', copy: 'F' };
export const left = (l, a) => PLAIN[l][LEAVES[a]];
// Eating draws something hungry, and drifting makes friends: one more of them in the world deck, once.
export const AFTER = { eat: 'hungry', drift: 'stranger' };
function work(G, l, a) {
  const L = G.lay[l], c = L.act[a]; if (!c) return; const en = G.energy, said = G.log.length; deed(G, l, c, 0, null, works(c)[a]); const news = G.log.splice(said);
  c.v -= wear(G, l, c.v); (G.worked ??= []).push({ l, a, k: c.k, e: G.energy - en, t: news.filter((t) => !/energy\.$/.test(t)), over: c.v <= 0 });
  if (c.v > 0) return; L.act[a] = null; back(G, l, mk(G, left(l, a))); const now = G.worked.at(-1);
  if (!(G.used ??= {})[l + a]) { G.used[l + a] = 1; const n = leaves(G, l, DOES[a].c[l + 1], DOES[a].t); if (n) now.t.push(`The ${LAYERS[l + 1].id} gets ${KINDS[n.k].n.toLowerCase()}.`); }
  if (l) { const s = suits(c)[0], k = PLAIN[l - 1][s], n = isNew(G, l - 1, mk(G, k, Math.max(KINDS[k].v, half(c.from || 1)))); now.t.push(`The ${LAYERS[l - 1].id} gets ${KINDS[k].n.toLowerCase()} ${n.v}.`); }
  if (AFTER[a] && !(a === 'drift' && G.chal === 'alone')) G.wdeck.splice(Math.floor(rnd(G) * (G.wdeck.length + 1)), 0, { k: AFTER[a], z: l, once: true }); }
// What the slots will bring in energy when this turn ends.
export const workIncome = (G) => { const E = earn(G); let n = 0; G.lay.forEach((L, l) => { for (const a in L.act) { const c = L.act[a], w = c && works(c)[a]; if (w === 'eat') n += Math.round(eaten(G, E, c.v, PACE.eat)); else if (w === 'burn') n += Math.round(E.total * 0.5 * appetite(G)); } }); return n; };
export const eaten = (G, E, v, by) => v * by * E.mult * appetite(G) * (any(G, 'cook') ? 2 : 1) * (any(G, 'gut') ? 1.5 : 1);
// Without `slot` it is a part on its way out, and its dots count.
export function deed(G, l, c, pips, but, slot) {
  const L = G.lay[l], kind = slot || deedOf(c), p = deedDots(G, l, pips), E = G.pays || earn(G), half = Math.floor(p / 2); did(G, { burn: 'eat', compost: 'eat', release: 'win' }[kind] || kind); const get = (e, t) => { e = Math.round(e); G.energy += e; say(G, t(e)); };
  if (kind === 'eat') get(eaten(G, E, c.v, slot ? PACE.eat : 3 + 1.5 * p), (e) => `${KINDS[c.k].n} brings ${e} energy.`);
  if (kind === 'burn') get(E.total * (slot ? 0.5 : 1.5 + p * 0.3) * appetite(G), (e) => `Burned for ${e} energy.`);
  if (kind === 'drift' && G.path === 'travellers') G.lay[2].gift = 1;
  if (kind === 'drift') worldTurn(G, (slot ? PACE.look : 1) + half + (['flagellum', 'cilia'].includes(c.k) ? 1 : 0));
  if (kind === 'copy') { const s = strongest(G, l, but) || c; for (let i = 0; i < 1 + count(G, 'copy2'); i++) { const n = isNew(G, l, mk(G, s.k, Math.max(KINDS[s.k].v, slot ? Math.min(c.v, s.v) : 0) + half + S(G, 'copy'))); n.copy = 1; if (s.x) n.x = s.x; } say(G, `A copy of ${KINDS[s.k].n.toLowerCase()} joins the deck.`); }
  if (kind === 'store') { const n = 1 + Math.floor(p / 4); if (l === 0) G.free += n; else L.gift = (L.gift || 0) + n; say(G, `${n > 1 ? 'Two draws are' : 'One draw is'} free.`); }
  if (kind === 'release') for (const w of visitors(G, l)) w.v = Math.max(1, w.v - c.v - p);
  if (kind === 'spread') L.disc.push(mk(G, c.k));
  if (kind === 'compost') { const b = L.board.filter((x) => x && x !== c && !isBurden(x)).sort((a, b) => a.v - b.v)[0]; if (b) { b.v += 3 + p; say(G, `${KINDS[b.k].n} grows to ${b.v}.`); } }
  if (kind === 'heal') lose(G, 1 + half); if (kind === 'cleanse') { lose(G, 99); G.lay.forEach((M, z) => { M.board = M.board.map((x) => { if (!x || !isBurden(x)) return x; M.disc.push(young(G, z, x)); return null; }); for (const f of ['deck', 'disc']) M[f] = M[f].map((x) => (x.k === 'stray' ? young(G, z, x) : x)); }); if (G.hand) G.hand.cards = G.hand.cards.map((x) => (isBurden(x) ? young(G, G.hand.l, x) : x)); }
  if (kind === 'edit') { const b = strongest(G, 1); if (b) { b.v += Math.floor(c.v / 4) + p; say(G, `${KINDS[b.k].n} grows to ${b.v}.`); } }
}
function lose(G, n) { for (const z of [2, 1, 0]) for (const f of ['back', 'disc', 'deck']) { const M = G.lay[z]; for (let i = M[f].length - 1; i >= 0 && n > 0; i--) if (isBurden(M[f][i])) { M[f][i] = young(G, z, M[f][i]); n--; } } }

// ── encounters ──
// Close and easy are measured against the size of what you meet: 2 and 5 while everything is small.
export const isClose = (G, m, w) => m >= 0 && m <= Math.max(2, Math.floor(w.v / 12)) + S(G, 'close');
export const isEasy = (m, w) => m >= Math.max(PACE.easy, Math.floor(w.v / 4));
export function after(G, c, w, m) { const fed = stars(w); if (m < 0) return any(G, 'safe') ? c.v : Math.max(1, c.v - 1); return Math.max(1, c.v + (isClose(G, m, w) ? 2 + S(G, 'win') : isEasy(m, w) && !fed && !G.S.edge ? -1 : 0)) + (PACE.fed + S(G, 'fed')) * fed; }
// A fight that could have gone either way brings home the most, an easy one very little.
export const spoils = (G, w, m = 0) => earn(G).total * (PACE.spoils[isClose(G, m, w) ? 2 : isEasy(m, w) ? 0 : 1] + 0.5 * stars(w) + count(G, 'feast') + (G.path === 'warriors' ? 1 : 0)) * pct(G, 'prize');
export const wearing = (G, c) => c.v + S(G, 'wear');
// What you overcome changes you: a win counts its number towards the next layer.
export const winWorth = (G, w) => Math.round(w.v * PACE.winUp);
// Some encounters add a card to the deck: whoever you win over joins you, and whoever you have fed leaves something behind.
export const gives = (w) => !!w.gift && (!!WORLD[w.k].kind || w.k === 'mimic' || (w.k === 'thief' ? stars(w) > 1 : stars(w) > 0));
function beat(G, l, w, c, m) {
  const W = WORLD[w.k], fed = stars(w), z = w.z, e = Math.round(spoils(G, w, m)); if (c) { leans(G, KINDS[c.k].l, c, w.v); c.v = after(G, c, w, m); if (fed >= 3 && !c.g) { c.g = 1; say(G, `${KINDS[c.k].n} is great now.`); } }
  climb(G, c ? KINDS[c.k].l : l, winWorth(G, w)); leave(G, w); if (w.k === 'stubborn') worldTurn(G); G.st.wins++; if (c) { const t = isClose(G, m, w) ? 'close' : isEasy(m, w) ? 'easyWins' : 'clear'; G.st[t] = (G.st[t] || 0) + 1; } did(G, 'win'); if (z === 1 || l === 1) { G.st.bodyWins++; if (isWay(G, 'hunter')) G.lay[1].gift = 1; } G.st.fedWin = Math.max(G.st.fedWin, w.k === 'thief' ? fed - 1 : fed);
  for (const f of w.fed) { f.v += PACE.back; G.lay[KINDS[f.k].l].disc.push(f); }
  if (gives(w)) { const n = W.kind && (any(G, 'song') || isWay(G, 'herd')) ? 2 : 1, more = G.water === 'pond' ? 1 : 0; for (let i = 0; i < n + more; i++) isNew(G, z, mk(G, i && (w.k === 'stranger' || i >= n) ? pick(G, GIFTS[z]) : w.gift, Math.max(KINDS[w.gift].v, Math.floor(w.v / 3)) + S(G, 'gift') + (W.kind && G.S.open ? 6 : 0)));
    if (W.kind) { G.st.friends++; if (l === 2 && G.S.domestic) isNew(G, 1, mk(G, PLAIN[1][w.help], Math.max(4, Math.floor(w.v / 3)))); } }
  if (l === 1 && G.S.infect) isNew(G, 0, mk(G, 'stray'));
  if (fed && G.S.loot && w.k !== 'thief') { const pool = [...GIFTS[z], PLAIN[z][W.s], pick(G, RARE[z])]; G.loot = { l: z, cards: [0, 1, 2].map(() => mk(G, pick(G, pool), 0)) }; for (const x of G.loot.cards) x.v = KINDS[x.k].v + Math.floor(w.v / 5) + S(G, 'gift'); }
  G.energy += e; say(G, W.type === 'Weather' ? `${W.n} is over.` : W.kind ? `${W.n.replace(/^A lost/, 'The')} ${w.k === 'bones' ? 'remember you' : w.k === 'amber' ? 'cracks' : 'joins you'}.` : `${W.n} is dealt with.`);
}
// When an age ends you change, by what you did and by what was out there. Three to choose from, for the highest layer that is awake.
export function adapt(G) {
  const l = G.lay[2].open ? 2 : G.lay[1].open ? 1 : 0, own = new Set([...G.lay[l].board, ...G.lay[l].deck, ...G.lay[l].disc].filter(Boolean).map((c) => c.k)), out = [], taken = new Set();
  const list = CHANGES.map((x) => ({ x, w: (x.did ? (G.did?.[x.did] || 0) : x.out ? (G.row.some((v) => v.k === x.out) ? 3 : 0) : 0.2) * (own.has(x.c[l]) ? 0.3 : 1) })).filter((q) => q.w > 0);
  while (out.length < 3 && list.length) { let r = rnd(G) * list.reduce((a, q) => a + q.w, 0), i = list.findIndex((q) => (r -= q.w) <= 0); if (i < 0) i = list.length - 1; const { x } = list.splice(i, 1)[0], k = x.c[l]; if (taken.has(k)) continue; taken.add(k); out.push([k, x.t]); }
  G.did = {}; if (out.length) G.loot = { l, age: age(G), why: out.map((x) => x[1]), cards: out.map(([k]) => mk(G, k, KINDS[k].v + (age(G) - 1) * PACE.adapt + S(G, ['start', 'new', 'late'][l] + KINDS[k].s[0]))) }; }
export function takeLoot(G, i) { const L = G.loot, c = L?.cards[i]; if (c) isNew(G, L.l, c, !!L.age || !!L.stage); if (c && L.age && G.water === 'rain' && !L.two && L.cards.length > 1) { L.cards.splice(i, 1); L.why.splice(i, 1); L.two = 1; } else { G.loot = null; gift(G); } }

// ── playing a card ──
export function play(G, M, idx, o) {
  const { l, cards } = G.hand, L = G.lay[l], c = cards.splice(idx, 1)[0], K = KINDS[c.k], w = o.id && G.row.find((x) => x.id === o.id); G.st.plays[o.to] = (G.st.plays[o.to] || 0) + 1; if (['feed', 'merge', 'lay', 'rise'].includes(o.to)) did(G, o.to);
  const place = (i) => { if (!G.placed) c.v += S(G, 'first') + count(G, 'first'); G.placed++; if (l === 2 && G.path === 'muddlers') c.v++; c.p = Math.min(maxDots(G, l), S(G, 'dots' + l)); c.now = 1; L.board[i] = c; if (l === 1 && isWay(G, 'swarm')) { const n = mk(G, c.k, Math.max(1, c.v - 1 + S(G, 'swarm'))); n.copy = 1; if (c.x) n.x = c.x; L.disc.push(n); } };
  const out = (b) => { b.p = 0; if (G.S.recall) b.v += 2; back(G, l, b); };
  if (o.to === 'hold') { L.held.push(c); G.hand.kept = 1; if (!cards.length) G.hand = null; return true; }   // holding one back does not use up the play
  if (o.to === 'slot') place(o.i);
  if (o.to === 'push') { const b = L.board[o.i]; deed(G, l, b, b.p, b); L.board[o.i] = null; out(b); place(o.i); }
  if (o.to === 'rise') { G.energy -= riseCost(G, l); L.rose = (L.rose || 0) + 1; rise(G, l, L.board[o.i]); L.board[o.i] = null; place(o.i); }
  if (o.to === 'merge') { const b = L.board[o.i], x = mix(G, b, c), key = pair(b.k, c.k); G.st.merges++; back(G, l, G.water === 'mud' && !isBurden(c) ? c : young(G, l, c));
    if (x.r) { const n = mk(G, x.r, x.v); n.p = b.p; if (b.g || c.g) n.g = 1; L.board[o.i] = n; G.st.made[x.r] = 1; G.st.pairs = (G.st.pairs || 0) + 1; if (!M.known[key]) { M.known[key] = x.r; G.st.found = x.r; } M.met[x.r] = 1; say(G, `${KINDS[x.r].n}!`); if (G.path === 'storytellers') { const n = Math.ceil(x.v / 5); climb(G, 2, n); say(G, `They tell it for years. ${n} ideas.`); finished(G); } }
    else { b.v = x.v; if (c.g) b.g = 1; if (x.x) { b.x = x.x; G.st.fused = (G.st.fused || 0) + 1; say(G, `${KINDS[b.k].n} and ${KINDS[c.k].n.toLowerCase()} are one now.`); } else if (!b.x && !c.x && M.known[key] === undefined) M.known[key] = 0; } }
  if (o.to === 'act') { const old = L.act[o.a]; if (old) back(G, l, old); c.p = 0; c.from = c.v; leans(G, l, c, c.v); L.act[o.a] = c; G.worked = []; work(G, l, o.a); }
  if (o.to === 'quit') { G.quit = G.turn; const e = earn(G).total * 5; G.energy += e; G.wdeck.splice(Math.floor(rnd(G) * (G.wdeck.length + 1)), 0, { k: 'bill', z: l, help: suits(c)[0], once: true }); G.st.gave = (G.st.gave || 0) + 1; say(G, `${K.n} is gone for good. ${e} energy.`); }
  if (o.to === 'down') { const b = strongest(G, 1) || strongest(G, 0); if (b) { b.v += Math.ceil(c.v / 2); say(G, `${KINDS[b.k].n} grows to ${b.v}.`); } back(G, l, young(G, l, c)); }
  if (o.to === 'meet') { const f = force(G, l, c, w); if (f >= w.v) beat(G, l, w, c, f - w.v); else { w.v = Math.max(1, w.v - wearing(G, c)); c.v = after(G, c, w, -1); say(G, `${WORLD[w.k].n} shrinks to ${w.v}.`); } back(G, l, c); }
  if (o.to === 'feed') { if (c.k === 'parasite') { w.v = Math.max(1, Math.floor(w.v / 2)); say(G, `${WORLD[w.k].n} does not feel well.`); back(G, l, young(G, l, c)); } else { w.v += c.v; w.ate = (w.ate || 0) + 1; c.v = half(c.v); back(G, l, c); say(G, `${WORLD[w.k].n} grows to ${w.v}.`); } }
  if (o.to === 'lay') { if (melts(c, w)) { isNew(G, 2, mk(G, 'irontools', Math.max(11, c.v + 4))); G.st.made.irontools = 1; M.met.irontools = 1; M.forged = 1; say(G, 'Iron tools!'); back(G, l, young(G, l, c)); } else { w.v += c.v + S(G, 'lay'); c.v = half(c.v); back(G, l, c); } }
  sold(G, cards); L.disc.push(...cards); G.hand = null; return true;
}
function sold(G, cards) { if (any(G, 'sell') || S(G, 'sell')) G.energy += Math.round(cards.reduce((a, x) => a + x.v, 0) * earn(G).mult * ((any(G, 'sell') ? 0.6 : 0) + S(G, 'sell') / 100)); }
export function skip(G) { const { l, cards } = G.hand; sold(G, cards); G.lay[l].disc.push(...cards); G.hand = null; }

// Progress towards the next layer. Enough of it in the society is the singularity.
function climb(G, l, n) { const L = G.lay[l]; L.sent += n; L.got += n; if (l === 0) grown(G); if (l === 2) finished(G); else if (!G.lay[l + 1].open && L.sent >= need(G, l)) { const N = G.lay[l + 1]; while (N.deck.length + N.disc.length < 4) N.disc.push(mk(G, PLAIN[l + 1][pick(G, [...'FTCB'])])); wake(G, l + 1); } }
function finished(G) { if (G.lay[2].sent >= need(G, 2) && !G.won) { G.won = true; G.wonAt = G.turn; } discover(G); }
// ── discoveries: a society that has come far enough chooses one of three, for the rest of the run ──
export const era = (G) => G.eras || 0, nextEra = (G) => ERAS[era(G)] && { ...ERAS[era(G)], sent: Math.ceil(need(G, 2) * ERAS[era(G)].at) };
const news = (G, id) => { const F = FINDS[id]; return !(id === 'alphabet' && [0, 1, 2].every((l) => shows(G, l) > 5)) && !G.finds?.includes(id) && !G.passed?.includes(id) && !(F.fx && any(G, F.fx)) && !(F.gives && Object.keys(F.gives).every((k) => ['strangers', 'twice'].includes(k) && G.S[k])); };
function discover(G) { const e = nextEra(G); if (G.still || G.find || !e || G.lay[2].sent < e.sent) return;
  const tier = era(G) < 2 ? 0 : 1, ids = shuffle(G, Object.keys(FINDS).filter((id) => news(G, id))).sort((a, b) => (FINDS[b].tier === tier) - (FINDS[a].tier === tier)).slice(0, 3); G.eras = era(G) + 1; if (ids.length) G.find = { n: e.n, ids }; }
export function takeFind(G, i) { const id = G.find?.ids[i]; if (!id) return; const F = FINDS[id]; (G.passed ??= []).push(...G.find.ids); G.find = null; (G.finds ??= []).push(id); if (F.fx) (G.fx ??= []).push(F.fx); for (const [k, n] of Object.entries(F.gives || {})) G.S[k] = (G.S[k] || 0) + n; F.room?.forEach((n, l) => { for (let j = 0; j < n; j++) G.lay[l].board.push(null); }); discover(G); }
function rise(G, l, b) {
  const L = G.lay[l], w = weight(G, l, b), v = upValue(G, l, b); L.sent += w; L.got += w; G.sent[l][kindOf(b)] = (G.sent[l][kindOf(b)] || 0) + 1; leans(G, l, b, w); if (l === 0) grown(G);
  if (l === 2) { finished(G); back(G, 2, young(G, 2, b)); return; }
  const N = G.lay[l + 1], same = twin(G, l, b), more = twinned(G, l, b); back(G, l, young(G, l, b)); if (same) same.v = more; else { const n = mk(G, KINDS[b.k].up, v); if (!isPlain(n.k)) G.st.made[n.k] = 1; if (b.g) n.g = 1; const x = b.x && KINDS[b.x].up; if (x && x !== n.k && KINDS[x].fx) n.x = x; isNew(G, l + 1, n, has(G, 2, 'top') && N.open); }
  if (!N.open && L.sent >= need(G, l)) { while (N.deck.length + N.disc.length < 4) N.disc.push(mk(G, PLAIN[l + 1][suits(b)[0]])); wake(G, l + 1); }
}

// ── a layer wakes up: the choice of what it is ──
export function wayOptions(G) { const o = [...'FTCB'].sort((a, b) => G.lean[b] - G.lean[a]), top = G.lean[o[0]] || 1; return o.filter((s, i) => i === 0 || G.S.chooseway || G.lean[s] >= top * 0.6).map((s) => WAY_OF[s]); }
export const pathOpen = (G, p) => !PATHS[p].needs.length || !!G.S.choosepath || G.lay[1].board.some((c) => c && (PATHS[p].needs.includes(c.k) || PATHS[p].needs.includes(c.x)));
export const STARTERS = 2;
function wake(G, l) {
  for (const k of new Set(G.lay[l - 1].board.filter((b) => b && !isBurden(b) && !isPlain(b.k)).map((b) => KINDS[b.k].up))) leaves(G, l - 1, k, 'It stood in place');
  const L = G.lay[l]; L.open = true; G.opened = l; G['at' + l] = G.turn; L.deck = shuffle(G, [...L.deck, ...L.disc]); L.disc = [];
  if (l === 1) { G.lay[1].sent = Math.round(need(G, 1) * Math.min(80, S(G, 'ahead2')) / 100); }
  G.ask = { l, options: l === 1 ? wayOptions(G) : Object.keys(PATHS).filter((p) => pathOpen(G, p)), two: l === 1 && !!G.S.twoways };
}
export function settle(G, choice, start = [], second = null) {
  const { l } = G.ask, L = G.lay[l]; G.ask = null;
  if (l === 1) { G.st.nofood = !G.lay[0].board.some((c) => c && suits(c).includes('F')); G.way = choice; if (second && second !== choice && G.S.twoways) G.way2 = second; }
  else { G.path = choice; if (choice === 'builders') L.board.push(null); L.deck.push(mk(G, PATHS[choice].card)); shuffle(G, L.deck); }
  start.slice(0, STARTERS).forEach((id) => { const i = L.deck.findIndex((c) => c.id === id), j = L.board.indexOf(null); if (i < 0 || j < 0) return; const c = L.deck.splice(i, 1)[0]; c.p = S(G, 'dots' + l); L.board[j] = c; });
  const w = ['hungry', 'quick', 'toxic', 'stubborn', ...(G.chal === 'alone' ? [] : ['stranger', 'stranger', ...(G.S.open ? ['stranger', 'stranger'] : [])]), ...(l === 1 ? ['many'] : ['old', 'plague', 'thief'])].map((k) => ({ k, z: l })); if (G.S.bones && G.bones.length && l === 1) w.push({ k: 'bones', z: 1 });
  G.wdeck.push(...w); shuffle(G, G.wdeck); worldTurn(G); say(G, l === 1 ? 'A creature wakes up.' : 'A society wakes up.');
}

// ── the cell grows up in stages, and each one gives it something ──
export const STAGES = [{ n: 'Droplet' }, { n: 'Cell', gives: 'place' }, { n: 'Busy cell', gives: 'gift' }, { n: 'Crowded cell', gives: 'place' }, { n: 'Cluster', gives: 'gift' }, { n: 'Mat', gives: 'grow' }];
export const stageAt = (G, i) => Math.round((PACE.stage[i] * need(G, 0)) / PACE.need[0]);
export const nextStage = (G) => (G.stage + 1 < STAGES.length ? { ...STAGES[G.stage + 1], i: G.stage + 1, at: stageAt(G, G.stage + 1), act: SLOTS.find((a) => !G.acts.includes(a)) } : null);
function grown(G) { const L = G.lay[0]; while (G.stage + 1 < STAGES.length && L.sent >= stageAt(G, G.stage + 1)) { const s = STAGES[++G.stage]; (G.grew ??= []).push(G.stage); milestone(G);
    if (s.gives === 'place') L.board.push(null); if (s.gives === 'grow') for (const c of L.board) if (c && !isBurden(c)) c.v += 3; if (s.gives === 'gift') G.due = (G.due || 0) + 1;
    const a = SLOTS.find((x) => !G.acts.includes(x)); if (a) G.acts.push(a); } gift(G); }
function gift(G) { if (!G.due || G.loot || G.still) return; G.due--; const pool = shuffle(G, [...new Set([...GIFTS[0], ...RARE[0]])]).slice(0, 3); G.loot = { l: 0, stage: 1, cards: pool.map((k) => mk(G, k, KINDS[k].v + 1 + S(G, 'gift'))) }; }

// How many turns the next layer is away, at the pace of the last few turns. Nothing until there is a pace to speak of.
export function eta(G) { const t = G.trail || [], l = t[0]?.l; if (t.length < 3 || (l === 2 && G.won)) return null; const each = (t.at(-1).n - t[0].n) / (t.length - 1), left = need(G, l) - G.lay[l].sent; return each > 0 && left > 0 ? { l, n: Math.ceil(left / each) } : null; }

// What energy you keep grows by when the turn ends: never more than a turn's income.
export const interest = (G) => Math.floor(Math.min(G.energy * (Math.max(any(G, 'interest50') ? 0.5 : 0, any(G, 'interest25') ? 0.25 : 0, any(G, 'interest10') ? 0.1 : 0) + S(G, 'keep') / 100), earn(G).total));

// ── the end of a turn, and of an age ──
export function endTurn(G) {
  if (G.hand) skip(G); G.log = []; if (G.ask || G.find || G.over) return false;
  const due = earn(G);                               // what the button promised, before the new turn changes anything
  G.energy += interest(G); if (G.water === 'vents') G.energy = Math.ceil(G.energy / 2); if (G.chal === 'poor') G.energy = 0;
  if (!any(G, 'clean')) for (const w of G.row) if (w.k === 'toxic') { const b = strongest(G, w.z); if (b && b.v > 1) b.v--; }
  for (const w of G.row) if (w.k === 'many') w.v++;
  const top = [0, 1, 2].map((l) => strongest(G, l)).filter(Boolean).sort((a, b) => b.v - a.v)[0]; if (top && top.v > (G.st.top?.v || 0)) G.st.top = { k: top.k, v: top.v };
  const up = G.lay[2].open ? 2 : G.lay[1].open ? 1 : 0; G.trail = [...(G.trail?.[0]?.l === up ? G.trail : []), { l: up, n: G.lay[up].sent }].slice(-6);
  const old = age(G), here = G.next; G.turn++; G.paid = G.drawn = G.placed = 0; G.free = 1 + S(G, 'free') + (G.water === 'vents' ? 1 : 0); G.again = S(G, 'again');
  if (G.first) { if (G.turn === FIRST.world) { const w = arrive(G, { k: 'hungry', z: 0 }); w.v = 3; } if (G.turn === FIRST.world + 2) arrive(G, { k: 'stranger', z: 0 }); }
  G.lay.forEach((L, l) => { L.drawn = false; L.rose = 0; const most = maxDots(G, l), third = G.turn % 3 === 0;
    for (const c of L.board) if (c) { delete c.now; if (third && c.p >= most && G.S.mature) c.v++; c.p = Math.min(most, c.p + (l === 1 && isWay(G, 'rooted') ? 2 : 1) * (G.water === 'salt' ? 2 : 1)); if (third && fxs(c).includes('fills')) c.v++; }
    if (any(G, 'cellar')) for (const c of L.held) c.v += 3;
    if (has(G, l, 'raise')) { const b = L.board.filter((x) => x && !isBurden(x)).sort((a, b) => a.v - b.v)[0]; if (b) b.v++; } });
  G.energy += due.total; G.worked = []; G.pays = due; G.lay.forEach((L, l) => { for (const a of SLOTS) work(G, l, a); }); delete G.pays; if (age(G) > old) newAge(G, here);
  if (G.chal === 'comet' && G.turn > 24) { G.over = true; say(G, 'The comet lands.'); }
  return true;
}
// What is left alone until an age ends leaves a burden, and half the time in the layer below: the layers send each other bad cards.
const BAD = { hungry: ['virus', 'parasite', 'superstition'], toxic: ['waste', 'wound', 'superstition'] };
function newAge(G, here) {                              // who turned up just now, stays for the new age
  const a = age(G), grew = harder(G, a) - harder(G, a - 1); G.newAge = a; say(G, 'A new age. Everything out there grows.'); lose(G, S(G, 'burden')); if (G.S.slowlife) for (const L of G.lay) for (const c of L.board) if (c && !isBurden(c)) c.v++;
  for (const w of [...G.row]) { const W = WORLD[w.k]; if (w.stuck) continue; if (W.brief) { G.row = G.row.filter((x) => x !== w); G.wdisc.push({ k: w.k, z: w.z }); continue; } if (W.type === 'Ground') continue;
    if (W.kind && !W.stays && !G.S.strangers && w.id < here) { for (const f of w.fed) G.lay[KINDS[f.k].l].disc.push(f); leave(G, w); continue; }
    w.v += grew; if (w.k === 'old' && !w.woke) { w.woke = 1; w.v = Math.round(w.v * 1.6); say(G, 'Something old wakes up.'); }
    if (BAD[w.k]) { const z = Math.max(0, w.z - (rnd(G) < 0.5 ? 1 : 0)), n = BAD[w.k][z]; G.lay[z].disc.push(mk(G, n)); say(G, `${W.n} leaves ${z === w.z ? 'you' : `the ${LAYERS[z].id}`} ${{ virus: 'an old virus', parasite: 'a parasite', wound: 'an old wound' }[n] || KINDS[n].n.toLowerCase()}.`); } }
  G.lay.forEach((L, l) => { if (has(G, l, 'ageCopy')) for (let i = 0; i < 1 + count(G, 'copy2'); i++) { const s = strongest(G, l), n = isNew(G, l, mk(G, s.k, KINDS[s.k].v + S(G, 'copy'))); n.copy = 1; if (s.x) n.x = s.x; }
    if (l === 2 && has(G, 2, 'steam')) L.disc.push(mk(G, 'smoke'));
    if (G.chal === 'dying' && L.open) { const b = strongest(G, l); if (b && L.board.filter(Boolean).length > 1) { L.board[L.board.indexOf(b)] = null; L.disc.push(mk(G, PLAIN[l][suits(b)[0]])); say(G, `${KINDS[b.k].n} dies out.`); } } });
  const top = G.lay[2].open ? 2 : G.lay[1].open ? 1 : 0, add = (k, z = top) => G.wdeck.splice(Math.floor(rnd(G) * (G.wdeck.length + 1)), 0, { k, z });
  if (a === 2) { G.lay[0].disc.push(mk(G, 'oxygen')); add(pick(G, ['storm', 'dark', 'flood'])); } if (a === 3) { G.lay[0].disc.push(mk(G, 'waste')); add('many'); add(pick(G, ['storm', 'dark', 'flood'])); } if (a === 4) { add('mimic'); add('old'); } if (a === 5) add('thief'); if (a >= 6) add('giant');
  if (isWay(G, 'hunter') && G.lay[1].open && visitors(G, 1).length < 2) arrive(G, { k: pick(G, ['hungry', 'quick', 'toxic', 'many']), z: 1, once: true });
  adapt(G);
}
