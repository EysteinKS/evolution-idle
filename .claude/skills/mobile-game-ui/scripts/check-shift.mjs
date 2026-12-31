#!/usr/bin/env node
// Taps every button on a page, each time from a fresh start, and reports what moved or changed size although it stayed on the screen.
// Also reports views that scroll, and text that is cut off. Works on any page; it knows nothing about the game.
//
//   node check-shift.mjs <url-or-file>... [options]
//
//   --size 360x640,390x844   phone sizes. Default: 360x640,360x570,411x748,390x844,430x932
//   --ready "<selector>"     wait for this before looking (default: the page has loaded and stands still)
//   --moves "<selector>"     things that are meant to move. In the page itself: the attribute data-moves. Holds for everything inside them too
//                            data-view="name" says which view a part of the page shows: what stands on another view is another thing, and has not moved
//   --may-scroll "<selector>" views that are meant to scroll. In the page itself: data-scrolls
//   --skip "<selector>"      buttons to leave alone
//   --only "<selector>"      tap only these
//   --walk 300 --seed 1      instead of every button once: this many random taps, one after another
//   --favour "<selector>"  on a walk: tap one of these two times out of three, when there is one. For the buttons that get a game further
//   --eval "<js>"            run this first, for example to set up a save. Runs before the page's own scripts
//   --min 1                  how many px count as a shift
//   --jobs 6                 pages open at once
//   --json out.json          everything that was found, for a before and after
//   --shot folder            a picture before and after every tap that shifts something
//
// What counts: a button, a picture, or anything with a colour or a border of its own, when its box changes. Words, when the same words stand somewhere else.
// In a walk, also what comes back from under a panel and stands somewhere else than before.
// What does not: words, pictures and boxes that were replaced, things that appeared or went, things that are covered, and things marked as meant to move.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const CONTROLS = 'button,a[href],input,select,textarea,summary,[role=button],[role=tab]';

// ── in the page: everything that can be seen, with where it is ──
export function look({ moves, mayScroll, controls }) {
  const exempt = ['[data-moves]', moves].filter(Boolean).join(','), free = ['[data-scrolls]', mayScroll].filter(Boolean).join(','), W = innerWidth, H = innerHeight, round = (x) => Math.round(x * 10) / 10;
  const hit = document.head.appendChild(document.createElement('style')); hit.textContent = '*{pointer-events:auto!important}';        // so that nothing hides from the question what lies on top
  const name = (e) => { const d = Object.entries(e.dataset).filter(([k, v]) => !['moves', 'scrolls', 'view'].includes(k) && v.length < 30 && !/[{"]/.test(v)).map(([k, v]) => `[${k}=${v}]`).join(''); return e.id ? `#${e.id}` : e.localName + view(e) + ((d && (e.matches(controls) || [...e.parentElement.children].some((k) => k !== e && plain(k) === plain(e))) && d) || (e.classList[0] ? `.${e.classList[0]}` : '')); };
  const view = (e) => (e.dataset.view === undefined ? '' : `(${e.dataset.view})`), plain = (e) => (e.id ? `#${e.id}` : e.localName + view(e) + (e.classList[0] ? `.${e.classList[0]}` : ''));
  const label = (e) => ((e.getAttribute('aria-label') || (e.matches('svg,img') && e.closest('[aria-label]')?.getAttribute('aria-label')) || e.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 44)) || '';
  const spot = (e, r) => {                                              // a point where it is really on top, or nothing
    for (const [a, b] of [[.5, .5], [.2, .5], [.8, .5], [.5, .2], [.5, .8], [.12, .12], [.88, .12], [.12, .88], [.88, .88]]) { const x = r.left + r.width * a, y = r.top + r.height * b; if (x < 0 || y < 0 || x >= W || y >= H) continue; const t = document.elementFromPoint(x, y); if (t && (t === e || e.contains(t))) return [x, y, 1]; if (t && t.contains(e) && t !== document.documentElement && t !== document.body) return [x, y, 0]; } return null; };
  const ink = (e) => { const t = e.localName === 'svg' ? e.innerHTML.replace(/<animate[^>]*>/g, '') : e.src || ''; let h = t.length; for (let i = 0; i < t.length; i += 7) h = (h * 31 + t.charCodeAt(i)) | 0; return h; };
  const painted = (s) => (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent') || s.backgroundImage !== 'none' || s.boxShadow !== 'none' || ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== 'none' && s[`border${k}Color`] !== 'rgba(0, 0, 0, 0)');
  const things = [], buttons = [], scrolls = [], cut = [], under = new Set(), count = new Map(), nth = (k) => { const n = count.get(k) || 0; count.set(k, n + 1); return n ? `${k}~${n}` : k; };
  const d = document.documentElement; if (d.scrollHeight > H + 1 && !/hidden|clip/.test(getComputedStyle(d).overflowY + getComputedStyle(document.body).overflowY)) scrolls.push({ what: 'the page', by: d.scrollHeight - H, free: !!(free && document.body.matches(free)) });
  const walk = (e, path, loose, up, clip) => {
    const s = getComputedStyle(e); if (s.display === 'none') return; const r = e.getBoundingClientRect(), meant = up.meant || e.matches(exempt), seen = s.visibility !== 'hidden' && s.opacity !== '0', on = seen && r.width > 1 && r.height > 1 && spot(e, r); if (s.opacity === '0') return; if (!on && seen && r.width > 1 && r.height > 1 && r.right > 0 && r.bottom > 0 && r.left < W && r.top < H) under.add(path).add(path.replace(/~\d+/g, ''));
    let me = up.key, said = s.display.startsWith('inline') ? up.said || '' : ''; const isButton = e.matches(controls), pic = e.matches('svg,img,canvas');
    if (on) {
      if (isButton || pic || painted(s)) { me = nth(path); things.push({ key: me, loose, up: up.key, kind: isButton ? 'button' : pic ? 'picture' : 'box', x: round(r.left), y: round(r.top), r: round(r.right), b: round(r.bottom), n: label(e), sel: plain(e), meant, ...(pic ? { ink: ink(e), said } : isButton ? { group: `${up.path || ''} ${Object.keys(e.dataset).sort()}` } : { text: (e.textContent.toLowerCase().match(/\p{L}{4,}/gu) || [...e.querySelectorAll('svg')].map(ink)).slice(0, 40) }) }); if (isButton && !e.disabled && on[2]) buttons.push({ key: me, loose, n: label(e) || plain(e), at: on.slice(0, 2), link: e.localName === 'a' && !/^#/.test(e.getAttribute('href') || '#') }); }
      if (/auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1) scrolls.push({ what: `${plain(e)} ${e.getAttribute('aria-label') || (e.querySelector('h1,h2,h3')?.textContent || '')}`.trim(), by: e.scrollHeight - e.clientHeight, free: !!(free && e.closest(free)) });
      // words are read as one sentence, however many inline pieces it is made of: a new sentence has not moved, it is new
      const nodes = []; if (s.display !== 'inline' || !up.inline) { const grab = (n) => { for (const k of n.childNodes) { if (k.nodeType === 3) { if (k.data.trim()) nodes.push(k); } else if (k.nodeType === 1 && !k.matches('svg,img') && getComputedStyle(k).display === 'inline') grab(k); } }; grab(e); }
      if (nodes.length) { const g = document.createRange(); let q = null; for (const n of nodes) { g.selectNodeContents(n); for (const z of g.getClientRects()) if (z.width) q = q ? { left: Math.min(q.left, z.left), top: Math.min(q.top, z.top), right: Math.max(q.right, z.right), bottom: Math.max(q.bottom, z.bottom) } : { left: z.left, top: z.top, right: z.right, bottom: z.bottom }; }
        const t = nodes.map((n) => n.data).join(' ').trim().replace(/\s+/g, ' '); said = t; if (q) { things.push({ key: nth(`${path.replace(/~\d+/g, '')} “${t}”`), up: me, kind: 'words', x: round(q.left), y: round(q.top), r: round(q.right), b: round(q.bottom), n: t.slice(0, 44), sel: plain(e), meant });
          const lee = (g.getClientRects()[0].height - parseFloat(s.fontSize) * 0.75) / 2 + 0.5; if (clip && s.clipPath === 'none' && (q.right > clip.right + 1.5 || q.left < clip.left - 1.5 || q.bottom > clip.bottom + lee || q.top < clip.top - lee)) cut.push(`${plain(e)} “${t.slice(0, 60)}”`); } } }
    if (pic) return; const c = /hidden|clip/.test(s.overflowX + s.overflowY) && seen ? r : clip, now = new Map(), was = new Map();
    for (const k of e.children) { if (k.matches('script,style,template')) continue; const a = name(k), b = plain(k), i = now.get(a) || 0, j = was.get(b) || 0; now.set(a, i + 1); was.set(b, j + 1); walk(k, `${path}>${a}${i ? `~${i}` : ''}`, `${loose}>${b}${j ? `~${j}` : ''}`, { key: me, meant, path, inline: 1, said }, c); } };
  walk(document.body, 'body', 'body', { key: '', meant: false }, null); hit.remove();
  return { things, buttons, scrolls, cut: [...new Set(cut)], under: [...under] };
}

// ── what is still there, and stands somewhere else ──
export function compare(before, after, min = 1) {
  const tally = (l, key) => { const n = new Map(); for (const t of l) { const k = key(t); if (k) n.set(k, (n.get(k) || 0) + 1); } return n; }, base = (k) => k.replace(/~\d+$/, '');
  const now = new Map(after.map((t) => [t.key, t])), old = new Set(before.map((t) => t.key)), moved = new Map(); let kept = 0;
  // a button that got another task is still the same button, when it is the only one of its kind there
  const kinds = (l) => tally(l, (t) => t.kind === 'button' && /\.[^>]*$/.test(t.loose) && base(t.loose)), k0 = kinds(before), k1 = kinds(after), row = tally(after, (t) => t.group), spare = new Map(after.filter((t) => t.kind === 'button' && !old.has(t.key) && k1.get(base(t.loose)) === 1 && row.get(t.group) === 1).map((t) => [base(t.loose), t]));
  const twins = (l) => tally(l, (t) => t.kind === 'words' && base(t.key)), w0 = twins(before), w1 = twins(after);
  // the same thing, or something new in its place? New words are a new sentence, another drawing is another picture, and a box is new when most of its words are gone
  const same = (a, b) => a.kind === b.kind && (a.kind === 'words' ? w0.get(base(a.key)) === w1.get(base(a.key)) : a.kind === 'picture' ? a.ink === b.ink && a.said === b.said : a.kind === 'box' && a.text.length ? a.text.filter((x) => b.text.includes(x)).length * 2 >= a.text.length : true);
  for (const a of before) { const b = now.get(a.key) || (a.kind === 'button' && k0.get(base(a.loose)) === 1 && spare.get(base(a.loose))); if (!b || !same(a, b)) continue; kept++; if (a.meant || b.meant) continue;
    const d = [b.x - a.x, b.y - a.y, b.r - a.r, b.b - a.b], px = Math.max(...d.map(Math.abs)); if (px < min) continue;
    moved.set(a.key, { key: a.key, up: a.up, kind: a.kind, n: a.n || b.n || a.sel, sel: a.sel, dx: Math.abs(d[0]) < Math.abs(d[2]) ? d[0] : d[2], dy: Math.abs(d[1]) < Math.abs(d[3]) ? d[1] : d[3], dw: d[2] - d[0], dh: d[3] - d[1], px, d: d.map((x) => Math.round(x)).join() }); }
  const list = [...moved.values()].filter((m) => { const u = moved.get(m.up); return !u || u.d !== m.d; });       // what is carried along by something larger is told once
  return { moved: list.sort((a, b) => b.px - a.px), kept: before.length ? kept / before.length : 1 }; }

// The page stands still: nothing is being animated, and two looks in a row find the same.
export async function still(page, most = 2500) {
  const sum = () => page.evaluate(() => { const busy = document.getAnimations().some((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity); let h = 0; for (const e of document.body.querySelectorAll('*')) { const r = e.getBoundingClientRect(); h = (h * 31 + r.left * 7 + r.top * 13 + r.width * 17 + r.height) % 1e9; } return busy ? -1 : Math.round(h * 100); });
  let was = null, same = 0; const end = Date.now() + most; await page.waitForTimeout(90); while (Date.now() < end) { const n = await sum(); same = n >= 0 && n === was ? same + 1 : 0; if (same > 1) return; was = n; await page.waitForTimeout(45); } }

const r1 = (x) => (Math.abs(x) < 0.05 ? 0 : Math.round(x * 10) / 10);
export const tell = (m) => `${m.kind} “${m.n}”${m.dx || m.dy ? ` moved ${r1(m.dx)}, ${r1(m.dy)}` : ''}${Math.abs(m.dw) >= 0.5 || Math.abs(m.dh) >= 0.5 ? ` grew ${r1(m.dw)} x ${r1(m.dh)}` : ''}`;

async function main() {
  const args = process.argv.slice(2), opt = (name, or) => { const i = args.indexOf(name); return i < 0 ? or : args.splice(i, 2)[1]; };
  const sizes = opt('--size', '360x640,360x570,411x748,390x844,430x932').split(',').map((s) => s.split('x').map(Number)), ready = opt('--ready'), skip = opt('--skip'), only = opt('--only'), steps = +opt('--walk', 0), seed = +opt('--seed', 1), setup = opt('--eval'), favour = opt('--favour'), min = +opt('--min', 1), jobs = +opt('--jobs', 6), json = opt('--json'), shots = opt('--shot'), asked = { moves: opt('--moves'), mayScroll: opt('--may-scroll'), controls: CONTROLS };
  if (!args.length) { console.error('Usage: check-shift.mjs <url-or-file>... [--size 360x640] [--moves selector] [--walk taps] … See the first lines of this file.'); process.exit(2); }
  const { chromium } = createRequire(import.meta.url)('playwright'), browser = await chromium.launch(), out = []; if (shots) mkdirSync(shots, { recursive: true });
  const urls = args.map((a) => (existsSync(a) ? pathToFileURL(resolve(a)).href : a)), short = (u) => u.replace(/^.*?\/\/[^/]*\//, '');
  // Every lane keeps one page and empties its storage before the next start: as good as a new visitor, and much faster.
  const idle = [], open = async (url, [width, height]) => { const errors = []; let at = idle.pop();
    if (!at) { const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce', deviceScaleFactor: shots ? 2 : 1 }), page = await context.newPage(); if (setup) await page.addInitScript(setup); await context.route((u) => !/^(localhost|127\.0\.0\.1)?$/.test(u.hostname), cached); at = { page, cdp: await context.newCDPSession(page), context }; }
    const { page, cdp, context } = at, heard = (e) => errors.push(e.message); try { await page.goto('about:blank'); await cdp.send('Storage.clearDataForOrigin', { origin: new URL(url).origin, storageTypes: 'local_storage,session_storage,indexeddb,cookies' }).catch(() => {}); await page.setViewportSize({ width, height }); page.on('pageerror', heard);
      await page.goto(url, { waitUntil: 'load' }); if (ready) await page.waitForSelector(ready, { state: 'attached', timeout: 30000 }); await page.evaluate(() => document.fonts.ready); await still(page); } catch (e) { await context.close().catch(() => {}); throw e; }
    return { page, errors, close: async () => { page.off('pageerror', heard); idle.push(at); } }; };
  // fonts and the like are fetched once, however often the page is opened
  const store = new Map(), cached = async (route) => { const u = route.request().url(); if (!store.has(u)) store.set(u, route.fetch().then(async (r) => ({ status: r.status(), headers: r.headers(), body: await r.body() })).catch(() => null)); const got = await store.get(u); return got ? route.fulfill(got) : route.abort(); };
  const see = (page) => page.evaluate(look, asked), allowed = async (page, list, which = only) => { const ok = await page.evaluate(([list, skip, only, controls]) => list.map((b) => { const e = document.elementFromPoint(...b.at)?.closest(controls); return !!e && !(skip && e.closest(skip)) && (!only || !!e.closest(only)); }), [list, skip, which, CONTROLS]); return list.filter((b, i) => ok[i] && !b.link); };
  const tap = async (page, b) => { await page.touchscreen.tap(...b.at); await still(page); };
  const note = async (rec, before, after, by, page, was, back = []) => { const { moved, kept } = compare(before.things.concat(back), after.things, min), t = { tap: by, moved: moved.map(({ n, kind, sel, dx, dy, dw, dh, px }) => ({ n, kind, sel, dx, dy, dw, dh, px })), px: moved[0]?.px || 0, kept: +kept.toFixed(2), scrolls: after.scrolls.filter((s) => !s.free), cut: after.cut }; rec.taps.push(t);
    if (shots && moved.length && was) { const f = `${shots}/${rec.id}-${String(rec.taps.length).padStart(2, '0')}`; writeFileSync(`${f}-a.png`, was); await page.screenshot({ path: `${f}-b.png` }); t.shot = f; } };

  const all = urls.flatMap((url) => sizes.map((size) => ({ url, size }))), work = [], every = async (url, size, rec, b, first) => { const at = first || (await open(url, size)); try { const before = await see(at.page), me = before.buttons.find((x) => x.key === b.key); if (!me) return; const was = shots && (await at.page.screenshot()); await tap(at.page, me); await note(rec, before, await see(at.page), b.n, at.page, was); rec.errors.push(...at.errors); } finally { await at.close(); } };
  for (const { url, size } of all) { const rec = { id: `${out.length}-${size.join('x')}`, url: short(url), size: size.join('x'), taps: [], errors: [], start: null }; out.push(rec);
    work.push(async () => { const first = await open(url, size), begin = await see(first.page), list = await allowed(first.page, begin.buttons); rec.start = { scrolls: begin.scrolls.filter((s) => !s.free), cut: begin.cut, buttons: list.length };
      if (!steps) { if (!list.length) return first.close(); list.forEach((b, i) => { if (i) work.push(() => every(url, size, rec, b)); }); return every(url, size, rec, list[0], first); }
      let x = seed; const chance = () => ((x = (x * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff); chance();
      let before = begin; const asleep = new Map(); /* what lies under a panel: it is looked at again when the panel has gone */ try { for (let i = 0; i < steps; i++) { const can = await allowed(first.page, before.buttons); if (!can.length) { rec.stuck = i; break; } const best = favour && chance() < 2 / 3 ? await allowed(first.page, can, favour) : [], from = best.length ? best : can, b = from[Math.floor(chance() * from.length)], was = shots && (await first.page.screenshot()); await tap(first.page, b); const after = await see(first.page); const now = new Set(after.things.map((t) => t.key)), under = new Set(after.under), hidden = (k) => !now.has(k) && under.has(k.replace(/ “[^]*$/, '').replace(/~\d+$/, ''));
        await note(rec, before, after, b.n, first.page, was, [...asleep.values()].filter((t) => now.has(t.key))); for (const t of before.things) if (hidden(t.key)) asleep.set(t.key, t); for (const k of asleep.keys()) if (!hidden(k)) asleep.delete(k); before = after; } } finally { rec.errors.push(...first.errors); await first.close(); } }); }
  const lane = async () => { for (;;) { const job = work.shift(); if (!job) { if (!lanes.busy) return; await new Promise((ok) => setTimeout(ok, 60)); continue; } lanes.busy++; try { await job(); } catch (e) { console.error('Could not look:', e.message.split('\n')[0]); lanes.failed = (lanes.failed || 0) + 1; } lanes.busy--; } }, lanes = { busy: 0 };
  await Promise.all(Array.from({ length: jobs }, lane)); await browser.close();

  // ── the report: the worst first, and the same thing told once ──
  let bad = 0; for (const r of out) { const sh = r.taps.filter((t) => t.moved.length).sort((a, b) => b.px - a.px), sc = new Map(), cut = new Set([...(r.start?.cut || []), ...r.taps.flatMap((t) => t.cut)]), scr = (w, s) => { const o = sc.get(s.what); if (!o || o.by < s.by) sc.set(s.what, { by: s.by, w: o?.w ?? w }); }; for (const s of r.start?.scrolls || []) scr('at the start', s); for (const t of r.taps) for (const s of t.scrolls) scr(`after “${t.tap}”`, s);
    r.sum = { taps: r.taps.length, shifts: sh.length, scrolls: sc.size, cut: cut.size, errors: r.errors.length }; bad += sh.length + sc.size + r.errors.length; console.log(`${r.size}  ${r.url}: ${r.taps.length} taps, ${sh.length} shift something, ${sc.size} views scroll${cut.size ? `, ${cut.size} texts cut off` : ''}`);
    for (const e of new Set(r.errors)) console.log(`  ! script error: ${e}`); for (const [k, s] of sc) console.log(`  ~ scrolls by ${s.by} px: ${k} (${s.w})`); for (const c of [...cut].slice(0, 6)) console.log(`  ✂ ${c}`);
    const told = new Map(); for (const t of sh) { const k = t.moved.slice(0, 3).map((m) => m.sel + m.kind).join(); (told.get(k) || told.set(k, []).get(k)).push(t); }
    for (const [, l] of [...told].slice(0, 12)) { const t = l[0]; console.log(`  > “${t.tap}”${l.length > 1 ? ` and ${l.length - 1} like it` : ''}: ${t.moved.length} thing${t.moved.length > 1 ? 's' : ''}, up to ${Math.round(t.px)} px`); for (const m of t.moved.slice(0, 3)) console.log(`      ${tell(m)}`); } }
  const total = (k) => out.reduce((n, r) => n + r.sum[k], 0); console.log(`\nTogether: ${total('taps')} taps, ${total('shifts')} shift something, ${total('scrolls')} views scroll, ${total('cut')} texts cut off, ${total('errors')} script errors${lanes.failed ? `, ${lanes.failed} could not be looked at` : ''}`);
  if (json) writeFileSync(json, JSON.stringify(out, null, 1)); process.exit(bad ? 1 : 0); }

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
