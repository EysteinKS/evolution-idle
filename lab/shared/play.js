// The page around a rule experiment: switching versions, speeding up time, resets, saving. Versions only bring rules and a view.
import { el, fmt, time, load, save } from './util.js';
import { openVerdict } from './verdict.js';
const SPEEDS = [[0, 'Pause'], [1, '1×'], [10, '10×'], [60, '60×']];

/** versions: [{ rules, view }]; see lab/e2-engine/README.md for the contract. Optional in rules: starts(lasting), worlds to pick from before a run, and leap: {name, text, ok(state), go(state)}, a jump ahead. */
export function play({ key, title, question, versions, stages, resetStage }) {
  const app = el(`<div id="lab"><div class="row"><a class="btn" href="../" aria-label="Back to the lab">‹</a><div class="seg" id="versions" role="group" aria-label="Version">${versions.map((v, i) => `<button data-i="${i}">${v.rules.name}</button>`).join('')}</div><button id="help" aria-label="What is this?">?</button></div>
    <div id="stage"></div>
    <div id="foot"><div class="row"><div id="clock"></div><button id="reset"></button></div>
    <div class="row"><div class="seg" id="speeds" role="group" aria-label="Speed of time">${SPEEDS.map(([s, l]) => `<button data-s="${s}" ${s ? '' : 'aria-label="Pause"'}>${s ? l : '❚❚'}</button>`).join('')}</div><button id="away">+8 h</button><button id="verdict">Verdict</button></div></div></div>`);
  document.body.append(app);
  const $ = (s) => app.querySelector(s), stage = $('#stage');
  let at = 0, cur, view, speed = load(key + ':speed') ?? 10, last = 0, lastDraw = 0, lastSave = 0;

  const fresh = (rules) => { const lasting = { genes: 0, owned: {}, runs: [] }; return { version: rules.saveVersion || 1, lasting, state: rules.start(lasting, 1) }; };
  const games = versions.map(({ rules }) => { const s = load(`${key}:${rules.id}`); return s && s.version === (rules.saveVersion || 1) ? s : fresh(rules); });
  const store = () => { save(`${key}:${cur.rules.id}`, games[at]); save(key + ':speed', speed); };

  // What a view is given. Views change the game only through choose().
  const handle = () => ({
    get state() { return games[at].state; }, get lasting() { return games[at].lasting; }, get speed() { return speed; },
    choices: () => cur.rules.choices(games[at].state), rates: () => cur.rules.rates(games[at].state),
    choose: (id) => { cur.rules.choose(games[at].state, id); view.update(); drawFrame(); store(); },
  });
  function open(i) {
    if (cur) { store(); view.destroy?.(); }
    stage.replaceChildren(); at = i; cur = versions[i]; save(key + ':at', i);
    for (const b of $('#versions').children) b.setAttribute('aria-pressed', +b.dataset.i === i);
    view = cur.view.mount(stage, handle()); view.update(); drawFrame();
    if (!load(`${key}:seen:${cur.rules.id}`)) intro();
  }
  function drawFrame() {
    const g = games[at], s = g.state, pay = cur.rules.payout(s), ready = !!g.before || s.stage >= resetStage && pay > 0;
    $('#clock').innerHTML = `Run ${g.lasting.runs.length + 1}, ${time(s.t)}<small>${stages[s.stage].name}, ${s.stage + 1} of ${stages.length}</small>`;
    $('#reset').disabled = !ready; $('#reset').className = ready ? 'go' : '';
    $('#reset').textContent = g.before ? `Back out of the ${cur.rules.leap.out || 'jump'}` : ready ? `Reset for ${pay} ${pay === 1 ? 'gene' : 'genes'}` : `Reset opens at stage ${resetStage + 1}`;
    for (const b of $('#speeds').children) b.setAttribute('aria-pressed', +b.dataset.s === speed);
  }
  const dialog = (html, act, closable = true) => { const d = el(`<dialog>${html}</dialog>`); d.onclick = (e) => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) act?.(b.dataset.do, d, b); if (b?.dataset.do === 'close') d.close(); };
    if (!closable) d.oncancel = (e) => e.preventDefault(); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); return d; };
  const busy = () => !!document.querySelector('dialog[open]');

  const intro = () => { save(`${key}:seen:${cur.rules.id}`, 1); dialog(`<h2>${cur.rules.name}</h2><p>${cur.rules.idea}</p><p>${cur.rules.tryThis || ''}</p><p><small>Plain shapes on purpose. Play past the first reset, try the other versions, then press Verdict. Time only passes while this page is open.</small></p><div class="row"><button class="grow" data-do="again">Start over</button><button class="grow go" data-do="close" autofocus>Play</button></div>${leap()}`, (a, d) => {
    if (a === 'again') { d.close(); again(); } if (a === 'leap') jump(d); }); };
  const again = () => { const wipe = () => { games[at] = fresh(cur.rules); open(at); store(); }, { runs } = games[at].lasting; if (!runs.length && games[at].state.t < 60) { wipe(); return; }
    dialog(`<h2>Start over from nothing?</h2><p>This removes everything in ${cur.rules.name}: ${runs.length ? `${runs.length} finished ${runs.length === 1 ? 'run' : 'runs'}, all genes and` : ''} this cell. The other versions stay as they are.</p><div class="row"><button class="grow" data-do="wipe">Remove it</button><button class="grow go" data-do="close" autofocus>Keep it</button></div>`, (a, d) => { if (a === 'wipe') { d.close(); wipe(); } }); };
  const leap = () => { const l = cur.rules.leap; return l?.ok(games[at].state) ? `<button data-do="leap" class="item"><span><b>${l.name}</b><small>${l.text}</small></span></button>` : ''; };
  const jump = (d) => { const g = games[at]; g.before = JSON.parse(JSON.stringify(g.state)); cur.rules.leap.go(g.state); d.close(); open(at); store(); };
  function between() {
    const g = games[at], { rules } = cur;
    const body = () => `<h2>You have ${g.lasting.genes} ${g.lasting.genes === 1 ? 'gene' : 'genes'}</h2><p><small>${g.lasting.runs.map((r, i) => `Run ${i + 1}: ${time(r.t)}, stage ${r.stage + 1}`).slice(-3).join('. ')}. Genes stay, the cell does not.</small></p>
      <div class="list">${rules.genes(g.lasting).map((x) => `<button class="item ${x.owned ? 'owned' : ''}" data-do="${x.id}" ${x.ok ? '' : 'disabled'}><span><b>${x.name}</b><small>${x.text}</small></span><span class="price">${x.owned ? 'Owned' : `${x.cost} ${x.cost === 1 ? 'gene' : 'genes'}`}</span></button>`).join('')}</div>
      <div class="row"><button class="grow go" data-do="${starts.length ? 'worlds' : 'start'}">${starts.length ? 'Where to?' : `Start run ${g.lasting.runs.length + 1}`}</button></div>`;
    const starts = rules.starts?.(g.lasting) ?? [];
    const worlds = () => `<h2>Where does the next one live?</h2><div class="list">${starts.map((x) => `<button class="item" data-do="start" data-pick="${x.id}"><span><b>${x.name}</b><small>${x.text}</small></span></button>`).join('')}</div><div class="row"><button class="grow" data-do="genes">Back to the genes</button></div>`;
    dialog(body(), (a, d, b) => {
      if (a === 'worlds' || a === 'genes') { d.innerHTML = a === 'genes' ? body() : worlds(); return; }
      if (a === 'start') { g.state = rules.start(g.lasting, g.lasting.runs.length + 1, b.dataset.pick); g.waiting = false; d.close(); open(at); }
      else { rules.buyGene(g.lasting, a); d.innerHTML = body(); } store(); }, false);
  }
  const doReset = () => { const g = games[at], s = g.state; g.lasting.genes += cur.rules.payout(s); g.lasting.runs.push({ t: Math.round(s.t), stage: s.stage, genes: cur.rules.payout(s) }); g.waiting = true; store(); between(); };

  $('#versions').onclick = (e) => { const b = e.target.closest('button'); if (b) open(+b.dataset.i); };
  $('#speeds').onclick = (e) => { const b = e.target.closest('button'); if (b) { speed = +b.dataset.s; drawFrame(); store(); } };
  $('#help').onclick = intro;
  $('#reset').onclick = () => { const g = games[at]; if (g.before) { g.state = g.before; delete g.before; open(at); store(); return; } const s = g.state, pay = cur.rules.payout(s); dialog(`<h2>End this run?</h2><p>The cell starts over as a ${stages[0].name.toLowerCase()}. You keep ${pay} ${pay === 1 ? 'gene' : 'genes'} to spend on the next runs.</p><div class="row"><button class="grow" data-do="close">Keep growing</button><button class="grow go" data-do="yes">Reset</button></div>${leap()}`, (a, d) => { if (a === 'yes') { d.close(); doReset(); } if (a === 'leap') jump(d); }); };
  $('#away').onclick = () => { const g = games[at], b = { e: g.state.energy, g: g.state.growth, s: g.state.stage }; cur.rules.tick(g.state, 8 * 3600); view.update(); drawFrame(); store();
    dialog(`<h2>Eight hours later</h2><p>${fmt(g.state.energy - b.e)} energy and ${fmt(g.state.growth - b.g)} growth while you were away.${g.state.stage > b.s ? ` Now a ${stages[g.state.stage].name.toLowerCase()}.` : ''}</p><div class="row"><button class="grow go" data-do="close">Carry on</button></div>`); };
  $('#verdict').onclick = () => openVerdict({ key, title, question, items: versions.map(({ rules }, i) => ({ id: rules.id, name: rules.name, facts: () => { const r = games[i].lasting.runs; return r.length ? `${r.length} ${r.length === 1 ? 'run' : 'runs'} finished, first reset after ${time(r[0].t)}` : games[i].state.t > 60 ? 'no reset yet' : 'not played'; } })) });
  addEventListener('pagehide', store); document.addEventListener('visibilitychange', () => { if (document.hidden) store(); });

  const loop = (now) => {
    const real = Math.min(0.25, (now - last) / 1000 || 0); last = now;
    if (!busy() && speed && real) { cur.rules.tick(games[at].state, real * speed); view.frame?.(real, speed); }
    if (now - lastDraw > 120) { lastDraw = now; if (!busy()) { view.update(); drawFrame(); } }
    if (now - lastSave > 3000) { lastSave = now; store(); }
    requestAnimationFrame(loop);
  };
  const want = versions.findIndex((v) => v.rules.id === location.hash.slice(1));
  open(want >= 0 ? want : Math.min(load(key + ':at') ?? 0, versions.length - 1));
  if (games[at].waiting) between();
  requestAnimationFrame(loop);
  window.lab = { get game() { return games[at]; }, get rules() { return cur.rules; }, open, redraw() { view.update(); drawFrame(); } }; // for tests
}
