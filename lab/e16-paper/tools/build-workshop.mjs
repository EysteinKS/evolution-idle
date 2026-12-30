#!/usr/bin/env node
// Copies the look workshop (round four) into a folder that stands on its own: an index.html and only what it needs, with relative paths.
// Usage: node build-workshop.mjs <folder>. The folder is emptied first, so give it one of its own.
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync, readdirSync, existsSync, statSync } from 'node:fs'; import { dirname, join, relative, resolve } from 'node:path'; import { fileURLToPath } from 'node:url';
const out = process.argv[2] && resolve(process.argv[2]), lab = resolve(dirname(fileURLToPath(import.meta.url)), '..'), top = resolve(lab, '../..'); if (!out) { console.error('Usage: build-workshop.mjs <folder>'); process.exit(2); }
if (existsSync(out) && readdirSync(out).length && !existsSync(join(out, 'index.html'))) { console.error(`${out} is not empty and is not a workshop. Nothing was done.`); process.exit(2); } rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
// Follow the imports from round4.js, inside this repository.
const files = new Set(), walk = (f) => { if (files.has(f)) return; files.add(f); for (const m of readFileSync(f, 'utf8').matchAll(/(?:from|import)\s*\(?\s*'(\.[^']+)'/g)) walk(resolve(dirname(f), m[1])); }; walk(join(lab, 'round4.js')); for (const n of ['round4.css', 'parts.json']) files.add(join(lab, n)); 
for (const f of files) { const to = join(out, relative(top, f)); if (relative(top, f).startsWith('..')) throw new Error('outside the repository: ' + f); mkdirSync(dirname(to), { recursive: true }); cpSync(f, to); }
// All the pictures in one file, so that a phone asks once and not a hundred times.
writeFileSync(join(out, relative(top, lab), 'pictures.json'), '{\n' + readdirSync(join(lab, 'parts')).filter((n) => n.endsWith('.png')).map((n) => `${JSON.stringify(n.slice(0, -4))}: "data:image/png;base64,${readFileSync(join(lab, 'parts', n)).toString('base64')}"`).join(',\n') + '\n}\n');
const at = './' + relative(top, lab) + '/';
writeFileSync(join(out, 'index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Look workshop</title>
<meta name="claude:search" content="A workshop for the look of a phone card game about life. For the cell, the creature and the society you choose colour, cut, labels, ground and more, one at a time, and see each choice at once in a large picture made of old engravings. The last view shows the three layers together.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#17161c">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Besley:ital,wght@0,500..900;1,500..700&family=Libre+Franklin:wght@500..800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${at}round4.css">
<style>html,body{margin:0;height:100%;background:#e6e6e4}#app{height:100vh;height:100dvh}.wait{margin:0;padding:40vh 24px 0;text-align:center;font:700 19px/1.3 Besley,serif;color:#17161c}</style>
</head>
<body><div id="app"><p class="wait">Cutting out the prints …</p></div><script type="module" src="${at}workshop.js"></script></body>
</html>
`);
writeFileSync(join(out, relative(top, lab), 'workshop.js'), `// Opens round four by itself. Made by tools/build-workshop.mjs.
import * as P from './paper.js'; import { show } from './round4.js';
const fonts = ['800 18px Besley', 'italic 600 13px Besley', '700 13px "Libre Franklin"'].map((f) => document.fonts.load(f)), late = new Promise((r) => setTimeout(r, 2500));
await fetch(new URL('pictures.json', import.meta.url)).then((r) => r.json()).then(P.pack);
await Promise.all([P.open(), Promise.race([Promise.all(fonts).catch(() => 0), late])]);
// The waiting line stays until the prints are here, but never for more than eight seconds.
await Promise.race([P.need(Object.keys(P.PARTS)), new Promise((r) => setTimeout(r, 8000))]).catch(() => 0);
const app = document.querySelector('#app'); app.textContent = ''; let was = innerWidth; show(app);
// Turning the phone draws it again. A keyboard that slides in does not.
addEventListener('resize', () => { if (innerWidth !== was && !document.querySelector('.note4')) { was = innerWidth; show(app); } }); document.body.dataset.ready = 1;
`);
const all = []; const list = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? list(join(d, e.name)) : all.push(join(d, e.name)))); list(out); console.log(`${all.length} files, ${Math.round(all.reduce((s, f) => s + statSync(f).size, 0) / 1024)} kB, in ${out}`); if (all.length > 200) { console.error('More than 200 files.'); process.exit(1); }
