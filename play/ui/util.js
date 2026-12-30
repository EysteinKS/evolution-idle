// Small helpers for the screens.
export const $ = (s, r = document) => r.querySelector(s);
export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const clone = (o) => JSON.parse(JSON.stringify(o));
const UNITS = ['k', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'];
export const fmt = (n) => { const a = Math.abs(n); if (!isFinite(n)) return '∞'; if (a < 1000) return String(Math.round(n)); const e = Math.min(Math.floor(Math.log10(a) / 3), UNITS.length), v = n / 1000 ** e; return (Math.abs(v) < 10 ? v.toFixed(2) : Math.abs(v) < 100 ? v.toFixed(1) : String(Math.floor(v))) + UNITS[e - 1]; };
export const tiny = (n) => (n < 1000 ? String(Math.round(n)) : fmt(n).replace(/^(\d)\.(\d)\d/, '$1.$2').replace(/^(\d\d)\.\d/, '$1'));
export const sign = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + fmt(Math.abs(n));
export const low = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s), cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
export const many = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;
export const coin = (n, cur) => `${fmt(n)} ${n === 1 ? cur.replace(/s$/, '') : cur}`;
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// The colours of the place you are in, on the page and on the edge of the phone's own bar.
export const flood = (water, part) => { const r = document.documentElement; r.dataset.water = water; $('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(r).getPropertyValue(part).trim()); };
// The lab opens these same screens with a save of its own (window.LAB), and leaves the player's alone.
export const LAB = globalThis.LAB || {}, KEY = LAB.save || 'evolution-idle:save', MINE = LAB.save ? `${LAB.save}-mine` : 'evolution-idle:mine';
export const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
export const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } };
