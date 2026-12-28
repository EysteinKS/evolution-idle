// The verdict panel. GitHub Pages can't store anything for us, so the verdict is copied and pasted into the chat.
import { el, load, save } from './util.js';
/** items: [{id, name, facts?: () => string}], choices: the three answers for each */
export function openVerdict({ key, title, question, items, choices = ['Play again', 'Change it', 'Drop it'] }) {
  const v = load(key + ':verdict') || {};
  const d = el(`<dialog aria-label="Your verdict"><h2>${question}</h2><div class="list">${items.map((it) => `<div><b>${it.name}</b><div class="seg" data-id="${it.id}" style="margin-top:4px">${choices.map((c) => `<button aria-pressed="${v[it.id] === c}">${c}</button>`).join('')}</div></div>`).join('')}</div>
    <textarea aria-label="Note" placeholder="What made the difference?" style="margin-top:10px"></textarea>
    <div class="row"><button class="grow" data-do="close">Back</button><button class="grow go" data-do="copy">Copy verdict</button></div></dialog>`);
  const note = d.querySelector('textarea'); note.value = v.note || '';
  const text = () => `${title}\n${items.map((it) => `- ${it.name}: ${v[it.id] || 'no verdict'}${it.facts ? ` (${it.facts()})` : ''}`).join('\n')}${v.note ? `\nNote: ${v.note}` : ''}`;
  d.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const seg = b.closest('.seg');
    if (seg) { v[seg.dataset.id] = v[seg.dataset.id] === b.textContent ? undefined : b.textContent; for (const x of seg.children) x.setAttribute('aria-pressed', x.textContent === v[seg.dataset.id]); save(key + ':verdict', v); }
    if (b.dataset.do === 'close') d.close();
    if (b.dataset.do === 'copy') { try { await navigator.clipboard.writeText(text()); b.textContent = 'Copied. Paste it in the chat'; } catch { note.value = text(); note.style.height = '150px'; note.select(); b.textContent = 'Copy the text above'; } }
  };
  note.oninput = () => { v.note = note.value.trim(); save(key + ':verdict', v); };
  d.onclose = () => d.remove();
  document.body.append(d); d.showModal();
}
