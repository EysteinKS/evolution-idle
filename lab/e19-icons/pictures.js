// Fetches the cut prints: one by one here in the lab, out of a single file in the published workshop.
import { prints } from './draw.js?v=eeb6266'; const at = (n) => new URL(n, import.meta.url).href; export let scene = (n) => at(`scenes/${n}.webp`);
export async function pictures(pack) { const cuts = await fetch(at('prints/prints.json')).then((r) => r.json()), names = Object.keys(cuts).flatMap((n) => [n, `${n}.s`]); if (pack) scene = (n) => pack[`scenes/${n}`]; prints(cuts, Object.fromEntries(names.map((n) => [n, pack ? pack[`prints/${n}`] : at(`prints/${n}.png`)])));
  await Promise.all(names.map((n) => { const i = new Image(); i.src = pack ? pack[`prints/${n}`] : at(`prints/${n}.png`); return i.decode().catch(() => 0); })); }
