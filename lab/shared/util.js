// Small helpers shared by every experiment.
export const fmt = (n) => {
  if (!isFinite(n)) return '∞';
  const a = Math.abs(n);
  if (a < 10) return (Math.floor(n * 10 + 1e-9) / 10).toString();
  if (a < 1000) return Math.floor(n + 1e-9).toString();
  const units = ['k', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'];
  const e = Math.min(Math.floor(Math.log10(a) / 3), units.length), v = n / 10 ** (3 * e);
  return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : Math.floor(v)) + units[e - 1];
};
/** Game time: 45 s, 12 min, 1 h 20 min, 2 d 3 h */
export const time = (s) => {
  s = Math.max(0, Math.round(s));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60), h = Math.floor(m / 60), d = Math.floor(h / 24);
  return d ? `${d} d ${h % 24} h` : h ? `${h} h ${m % 60} min` : `${m} min`;
};
/** The same seed always gives the same numbers. Keep the seed in the state, never use Math.random in rules. */
export const random = (state, key = 'seed') => {
  let t = (state[key] = (state[key] + 0x6d2b79f5) | 0);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const load = (key) => { try { return JSON.parse(localStorage.getItem('evolution-lab:' + key)); } catch { return null; } };
export const save = (key, value) => { try { localStorage.setItem('evolution-lab:' + key, JSON.stringify(value)); } catch { /* private window: play on without saving */ } };
