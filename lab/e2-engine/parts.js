// Fixed for every version, so that only the rule differs. Don't edit from a version.
export const PARTS = {
  chloroplast: { name: 'Chloroplast', does: 'Turns light into energy' },
  mitochondrion: { name: 'Mitochondrion', does: 'Gets more out of every meal' },
  ribosome: { name: 'Ribosome', does: 'Builds protein, so the cell grows' },
  vacuole: { name: 'Vacuole', does: 'Keeps things for later' },
  flagellum: { name: 'Flagellum', does: 'Swims to where the food is' },
  lysosome: { name: 'Lysosome', does: 'Eats the leftovers' },
  golgi: { name: 'Golgi body', does: 'Packs and ships what the others make' },
  nucleus: { name: 'Nucleus', does: 'Tells everyone else what to do' },
  centriole: { name: 'Centriole', does: 'Pulls the cell apart when it is time' },
};
export const PART_IDS = Object.keys(PARTS);
/** Growing into the next stage gives one more place for a part. A reset opens at RESET_STAGE. */
export const STAGES = [
  { name: 'Bubble', places: 3 }, { name: 'Cell', places: 4 }, { name: 'Big cell', places: 5 }, { name: 'Crowded cell', places: 6 },
  { name: 'Ready to divide', places: 7 }, { name: 'Overdue', places: 8 }, { name: 'Frankly enormous', places: 9 },
];
export const RESET_STAGE = 4; // index into STAGES
/** Plain shapes, 48 x 48, drawn around 0,0. Same shape for a part in every version. Use inside an <svg>. */
const SHAPES = {
  chloroplast: '<ellipse rx="20" ry="13"/><path d="M-10-7v14M-3-9v18M4-9v18M11-7v14" fill="none"/>',
  mitochondrion: '<rect x="-21" y="-11" width="42" height="22" rx="11"/><path d="M-14 4c3-12 6-12 8 0s5 0 7-7 6-4 7 5" fill="none"/>',
  ribosome: '<circle cy="-6" r="9"/><circle cy="8" r="12"/>',
  vacuole: '<circle r="18"/><circle r="11" stroke-dasharray="4 4" fill="none"/>',
  flagellum: '<circle cx="-12" r="8"/><path d="M-4 0c5-14 9-14 12 0s7 14 13 0" fill="none"/>',
  lysosome: '<path d="M17-6A18 18 0 1 0 17 6L2 0Z"/>',
  golgi: '<path d="M-18-10q18-9 36 0M-20-2q20-10 40 0M-18 6q18-9 36 0M-14 14q14-7 28 0" fill="none" stroke-width="4"/>',
  nucleus: '<circle r="19"/><circle r="7"/>',
  centriole: '<path d="M-16-16 16 16M16-16-16 16" stroke-width="7"/><circle r="5"/>',
};
export const glyph = (id) => `<g class="glyph glyph-${id}">${SHAPES[id]}</g>`;
/** A stand-alone icon. Colour comes from CSS: fill = var(--card), stroke = currentColor. */
export const icon = (id, size = 32) => `<svg class="icon" width="${size}" height="${size}" viewBox="-24 -24 48 48" fill="var(--card)" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SHAPES[id]}</svg>`;
