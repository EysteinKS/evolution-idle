// The painter: takes orders and returns painted plates. Runs as a worker so the sheet keeps moving while it is being painted.
import { Plate } from './paint.js';
import { parts, cell } from './parts.js';
import { beast, shallows } from './beast.js';
import { things, vine } from './things.js';

const SETS = { parts, beast, things };
export const find = (id) => { const [set, name, arg] = id.split('/'); if (name === 'cell') return cell(+arg); if (name === 'shallows') return shallows(+arg); if (name === 'vine') { const [w, h, own] = arg.split('x'); return vine(+w, +h, own); } return SETS[set][name]; };
export const paint = ({ id, scale, sketch }) => { const part = find(id), p = new Plate(part.box, scale, { seed: part.seed || 3, sketch }); part.paint(p); return p.done(); };

if (typeof document === 'undefined') { self.onmessage = (e) => { const d = paint(e.data); self.postMessage({ job: e.data, d }, [d.data.buffer]); }; self.postMessage({ ready: 1 }); }
