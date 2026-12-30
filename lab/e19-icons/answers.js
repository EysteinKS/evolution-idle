// Where the answers of the icon workshop are kept (the same way as in E16): at once on this device, and in the page's own database when there is one.
// One document per question id: { id, choice: [name], note, later, at }. The newest `at` wins.
const KEY = 'icon-workshop'; let A = {}, db = null, tell = 'Saving …'; const last = {}, busy = {}, heard = new Set();
try { A = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* no storage here */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(A)); } catch { /* no storage here */ } }, say = (t, fresh) => { tell = t; heard.forEach((f) => f(t, fresh)); };
export const all = () => A, get = (id) => A[id], status = () => tell, hear = (f) => { heard.add(f); return () => heard.delete(f); };
async function push(id) { if (!db || busy[id]) return; busy[id] = 1; try { while (last[id] !== A[id].at) { const v = JSON.parse(JSON.stringify(A[id])); await db.doc(`answers/${id}`).set(v); last[id] = v.at; } say('Saved.'); } catch { say('Not saved online. It is kept on this device.'); } busy[id] = 0; }
export function answer(id, p) { A[id] = { id, choice: [], note: '', later: false, ...A[id], ...p, at: new Date().toISOString() }; keep(); if (!db) say(tell); push(id); }
export async function connect() { try { db = (await window.claude?.use?.('db')) ?? null; if (!db) return say('Kept on this device only.'); const s = await db.collection('answers').get(); let fresh = false; for (const d of s.docs) { const v = d.data(); if (!v?.at) continue; if (!A[d.id] || v.at > A[d.id].at) { A[d.id] = { ...v }; fresh = true; } if (A[d.id].at === v.at) last[d.id] = v.at; } keep(); say('Saved.', fresh); for (const id in A) if (last[id] !== A[id].at) push(id); } catch { db = null; say('Not saved online. It is kept on this device.'); } }
