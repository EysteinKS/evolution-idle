// The smallest thing that satisfies the contract. Boring on purpose: it is what a version must beat.
import { PARTS, PART_IDS, STAGES, RESET_STAGE } from '../parts.js';
export const id = 'example', name = 'Example', saveVersion = 1;
export const idea = 'Every part just adds a number.';
export const tryThis = 'Nothing much. This only shows how a version is put together.';
const GROWTH = [0, 40, 220, 900, 3200, 14000, 70000]; // growth needed for each stage
const MAKES = { chloroplast: [0.5, 0], mitochondrion: [0.8, 0], ribosome: [0, 0.35], vacuole: [0.2, 0.1], flagellum: [0.6, 0], lysosome: [0.4, 0.1], golgi: [0.2, 0.3], nucleus: [0.3, 0.3], centriole: [0, 0.6] };
export const start = (lasting, seed) => ({ seed, t: 0, energy: 12, growth: 0, stage: 0, boost: 1 + 0.5 * (lasting.owned.quick || 0), levels: {} });
export const rates = (s) => { let e = 0.15, g = 0.02; for (const p in s.levels) { e += MAKES[p][0] * s.levels[p]; g += MAKES[p][1] * s.levels[p]; } return { energy: e * s.boost, growth: g * s.boost }; };
export function tick(s, dt) { const r = rates(s); s.t += dt; s.energy += r.energy * dt; s.growth += r.growth * dt; while (s.stage < STAGES.length - 1 && s.growth >= GROWTH[s.stage + 1]) s.stage++; }
export const choices = (s) => PART_IDS.map((p) => { const n = s.levels[p] || 0, cost = Math.ceil((10 + 6 * PART_IDS.indexOf(p)) * 1.35 ** n);
  const room = n > 0 || Object.keys(s.levels).length < STAGES[s.stage].places;
  return { id: p, part: p, kind: 'build', name: `${PARTS[p].name}${n ? ` ${n} → ${n + 1}` : ''}`, text: PARTS[p].does, cost, ok: room && s.energy >= cost, legal: room }; });
export function choose(s, id) { const c = choices(s).find((x) => x.id === id); if (!c?.ok) return false; s.energy -= c.cost; s.levels[id] = (s.levels[id] || 0) + 1; return true; }
export const build = (s) => ({ ...s.levels });
export const payout = (s) => (s.stage < RESET_STAGE ? 0 : Math.floor(2 * (s.growth / GROWTH[RESET_STAGE]) ** 0.5));
export const nextStage = (s) => GROWTH[s.stage + 1] ?? null;
export const genes = (l) => [{ id: 'quick', name: 'Quick metabolism', text: 'Everything works 50% faster', cost: 2, owned: !!l.owned.quick, ok: !l.owned.quick && l.genes >= 2 }];
export function buyGene(l, id) { const g = genes(l).find((x) => x.id === id); if (!g?.ok) return false; l.genes -= g.cost; l.owned[id] = 1; return true; }
