// Is every body one animal? Puts together each card in each place, and many mixed bodies, and lists what doesn't fit: node play/test-body.mjs [how many mixed ones] [first number]
// A few stay on the list: a deep back over a thin belly between wide legs. It fails when more than one in 200 is wrong.
// It works on the outlines alone, without a browser. Sizes are in the steps of BODY in ui/paper/creature.js: the ground is 0, a back is about 150 long.
import { readFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > y) !== (e > y) && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; };
const area = (P) => Math.abs(P.reduce((s, [x, y], i) => { const [a, b] = P[(i + 1) % P.length]; return s + x * b - a * y; }, 0)) / 2;
const frame = (P) => { const X = P.map((p) => p[0]), Y = P.map((p) => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };
// L: the pieces from back to front, each { pl, P: its outline, x, y: where its pin is }. Returns what is wrong, in words. box: the room there is, [left, top, right, bottom].
export function judge(L, box) { const bad = [], no = (what, n) => bad.push([what, Math.round(n * 100) / 100]), of = (pl) => L.filter((q) => q.pl === pl), [back] = of('back'), [belly] = of('belly'), [head] = of('head'), [tail] = of('tail'), legs = of('legs'), near = legs.slice(2), size = {}, seen = {};
  for (const q of L) { const [a, b, c, d] = (q.f = frame(q.P)); if (a < box[0] || b < box[1] || c > box[2] || d > box[3]) no(`${q.pl} leaves the page`, Math.max(box[0] - a, box[1] - b, c - box[2], d - box[3])); }
  // how much of each piece can be seen. These limits, and those of the sizes below, lie just outside what the bodies reach today: they catch a step back, they don't say that everything inside them is pretty
  for (const q of [head, tail, back, belly, near[0], near[1]]) { const i = L.indexOf(q), [a, b, c, d] = q.f; let all = 0, free = 0; for (let x = a + 1; x < c; x += 3) for (let y = b + 1; y < d; y += 3) if (inside(q.P, x, y)) { all++; if (!L.slice(i + 1).some((o) => inside(o.P, x, y))) free++; } seen[q === near[1] ? 'front leg' : q.pl] = free / all; }
  for (const [pl, least] of [['head', 0.95], ['tail', 0.25], ['back', 0.33], ['belly', 0.12], ['legs', 0.6], ['front leg', 0.28]]) if (seen[pl] < least) no(`${pl} is hidden`, seen[pl]);
  // proportions, against the trunk
  const trunk = area(back.P) + area(belly.P) * 0.5; for (const q of [head, tail, near[0]]) size[q.pl] = area(q.P) / trunk; for (const [pl, least, most] of [['head', 0.2, 2], ['tail', 0.04, 0.5], ['legs', 0.035, 0.45]]) if (size[pl] < least || size[pl] > most) no(`${pl} is ${size[pl] < least ? 'too small' : 'too large'}`, size[pl]);
  // every pin goes through both papers. The head may hang on the edge of the trunk with its own paper round the pin
  const body = [back.P, belly.P]; for (const q of [head, tail, ...near]) { if (!inside(q.P, q.x, q.y)) no(`${q.pl}: the pin is beside its paper`, 1); if (!body.some((P) => inside(P, q.x, q.y))) no(`${q.pl} hangs in the air`, 1); }
  // back and belly lie on each other, the belly is off the ground and not above the back
  const col = (P, x) => { const Y = []; P.forEach(([a, b], i) => { const [c, d] = P[(i + 1) % P.length]; if (a <= x !== c <= x) Y.push(b + ((x - a) / (c - a)) * (d - b)); }); return Y.length ? [Math.min(...Y), Math.max(...Y)] : null; }; let held = 0, over = 0; for (let x = back.f[0] + 14; x <= back.f[2] - 14; x += 3) { const a = col(back.P, x), b = col(belly.P, x); if (a && b) { if (a[1] > b[0] + 3) held += 3; over = Math.max(over, a[0] - b[0]); } } if (held < 27) no('back and belly hardly touch', held); if (over > 6) no('belly looks over the back', over); if (belly.f[3] > -3) no('belly on the ground', belly.f[3]);
  // feet: the near ones on the ground, the far ones a little further up, and nothing below them
  for (const q of near) if (Math.abs(q.f[3]) > 1.5) no('foot off the ground', q.f[3]); for (const q of legs.slice(0, 2)) if (q.f[3] > 1 || q.f[3] < -9) no('far foot off the ground', q.f[3]); for (const q of [head, tail]) if (q.f[3] > 0) no(`${q.pl} in the ground`, q.f[3]);
  return { bad, size, seen }; }

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  // the paper wants a page to be drawn on. Nothing is drawn here
  Object.assign(globalThis, { window: { devicePixelRatio: 1 }, matchMedia: () => ({ matches: false }), addEventListener: () => {}, document: { createElement: () => ({ getContext: () => ({}) }) } });
  const P = await import('./ui/paper/paper.js'), C = await import('./ui/paper/creature.js'), R = await import('./rules/cards.js'); Object.assign(P.PARTS, JSON.parse(readFileSync(new URL('./ui/paper/parts.json', import.meta.url), 'utf8'))); for (const p in C.BLANK) P.PARTS['skin.' + p] = C.BLANK[p];
  const KINDS = R.FAMS.map((f) => R.face(f, 1)), ON = ['head', 'back', 'belly', 'legs'], Z = C.BODY.box, box = [Z.x, -Z.h, Z.x + Z.w, 1], rnd = P.rng(+(process.argv[3] || 5)), any = (L) => L[Math.floor(rnd() * L.length)], many = +(process.argv[2] || 2000);
  const wear = (b) => { const B = Object.fromEntries(ON.map((p) => [p, b[p] ? { k: b[p], v: b.v || 14 } : null])); B.tail = B.back; return B; }, name = (b) => ON.map((p) => b[p] || '–').join(' '), wrong = new Map(), range = {}; let poor = 0, n = 0;
  const look = (b, who) => { n++; const { L } = C.body(wear(b)), r = judge(L.map((q) => ({ pl: q.pl, P: q.P, x: q.x, y: q.y })), box); if (r.bad.length) poor++; for (const [w, v] of r.bad) { if (!wrong.has(w)) wrong.set(w, []); wrong.get(w).push([v, who]); } for (const [pl, v] of Object.entries(r.size)) { const q = (range[pl] ||= [9, '', 0, '']); if (v < q[0]) [q[0], q[1]] = [v, who]; if (v > q[2]) [q[2], q[3]] = [v, who]; } };
  for (const p of ON) for (const k of KINDS) { if (!P.PARTS[`${k}.${p}`]) console.log('✗ no cutout for', k, p); for (const o of ['jaws', 'shell', 'heart', null]) look({ ...Object.fromEntries(ON.map((q) => [q, o])), [p]: k }, `${k}.${p} on ${o || 'nothing'}`); }
  for (let i = 0; i < many; i++) { const b = { v: 1 + Math.floor(rnd() * 40) }; for (const p of ON) b[p] = rnd() < 0.15 ? null : any(KINDS); look(b, name(b)); }
  for (const [w, L] of [...wrong].sort((a, b) => b[1].length - a[1].length)) { L.sort((a, b) => b[0] - a[0]); console.log('✗', w, `${L.length} ×`, L.slice(0, 3).map(([v, who]) => `${who} (${v})`).join(' · ')); }
  for (const [pl, q] of Object.entries(range)) console.log(pl, 'against the trunk: from', q[0].toFixed(2), `(${q[1]})`, 'to', q[2].toFixed(2), `(${q[3]})`);
  console.log(n, 'bodies', poor, 'with something wrong'); process.exitCode = poor > n / 200 ? 1 : 0; }
