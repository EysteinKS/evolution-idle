#!/usr/bin/env node
// Opens a page at phone and desktop sizes and reports what breaks the one-screen rules.
// Usage: node check-screen.mjs <url-or-file> [--shot folder] [--eval "js to run first"]
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const shot = opt('--shot');
const setup = opt('--eval');
const target = args[0];
if (!target) { console.error('Usage: check-screen.mjs <url-or-file> [--shot folder] [--eval js]'); process.exit(2); }

const { chromium } = createRequire(import.meta.url)('playwright');
const url = existsSync(target) ? pathToFileURL(resolve(target)).href : target;
if (shot) mkdirSync(shot, { recursive: true });

const sizes = [['small-phone', 360, 640], ['phone', 390, 844], ['phone-with-bars', 411, 748], ['large-phone', 430, 932], ['desktop', 1280, 800]];
const MIN_TARGET = 44, MIN_TEXT = 12;

const browser = await chromium.launch();
const run = async ([name, width, height]) => {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 600 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url, { waitUntil: 'load' });
  if (setup) await page.evaluate(setup);
  await page.waitForTimeout(500);
  const found = await page.evaluate(([minTarget, minText]) => {
    const label = (e) => (e.getAttribute('aria-label') || e.innerText || e.id || e.className || e.tagName).toString().trim().replace(/\s+/g, ' ').slice(0, 40);
    const seen = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && s.opacity !== '0'; };
    const all = [...document.body.querySelectorAll('*')].filter(seen);
    const d = document.documentElement, out = [];
    if (d.scrollHeight > innerHeight + 1) out.push(`page scrolls: ${d.scrollHeight} px tall in ${innerHeight}`);
    if (d.scrollWidth > innerWidth + 1) out.push(`page is too wide: ${d.scrollWidth} px in ${innerWidth}`);
    const scrolls = (e) => { const s = getComputedStyle(e); return /auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1; };
    for (const e of all.filter(scrolls)) out.push(`panel scrolls: "${label(e)}" ${e.scrollHeight} px in ${e.clientHeight}`);
    for (const e of all.filter((e) => e.matches('button,a[href],input,select,textarea,[role=button]'))) {
      const r = e.getBoundingClientRect();
      if (r.width < minTarget || r.height < minTarget) out.push(`small target: "${label(e)}" ${Math.round(r.width)} x ${Math.round(r.height)}`);
    }
    const small = all.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < minText);
    for (const e of small.slice(0, 5)) out.push(`small text: "${label(e)}" ${getComputedStyle(e).fontSize}`);
    return out;
  }, [MIN_TARGET, MIN_TEXT]);
  if (shot) await page.screenshot({ path: `${shot}/${name}.png` });
  await page.close();
  return { name, width, height, problems: [...errors.map((e) => `script error: ${e}`), ...found] };
};
const results = await Promise.all(sizes.map(run));
await browser.close();

let count = 0;
for (const r of results) {
  console.log(`${r.name} ${r.width} x ${r.height}: ${r.problems.length ? '' : 'ok'}`);
  for (const p of r.problems) { console.log(`  - ${p}`); count++; }
}
process.exit(count ? 1 : 0);
