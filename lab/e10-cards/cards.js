// Every kind of card. s: suits (F food, T thread, C code, B bag), v: number, up: what it becomes one layer up,
// here: what it does on the board, fx: the rule behind that line. A deed follows the suit unless the card has its own.
export const SUITS = { F: 'Food', T: 'Thread', C: 'Code', B: 'Bag' };
export const LAYERS = [
  { name: 'Cell', place: 'In the cell', board: 'the cell' },
  { name: 'Creature', place: 'On the body', board: 'the body' },
  { name: 'Society', place: 'In the society', board: 'the society' }];
export const DEEDS = {
  eat: { n: 'Eat', t: 'energy now' }, drift: { n: 'Drift', t: 'the world draws a card' },
  copy: { n: 'Copy', t: 'your strongest part here gets a copy in the deck' }, store: { n: 'Store', t: 'your next draw is cheaper and shows one more card' },
  engulf: { n: 'Engulf', t: 'swallow the weakest visitor here' }, burn: { n: 'Burn', t: 'two turns of energy now' },
  release: { n: 'Let loose', t: 'every visitor here shrinks' }, spread: { n: 'Spread', t: 'one more of it joins the deck' },
  heal: { n: 'Heal', t: 'one burden leaves the game' } };
export const DEED_OF = { F: 'eat', T: 'drift', C: 'copy', B: 'store' };
const P = 'Part', H = 'Habit', D = 'Deed', X = 'Burden', F = 'Find';
const k = (l, n, type, s, v, up, here, fx, line, extra) => ({ l, n, type, s, v, up, here, fx, line, ...extra });
export const KINDS = {
  // cell
  enzyme: k(0, 'Enzyme', P, 'F', 3, 'teeth', '', '', 'Cuts food into smaller food.'),
  fibre: k(0, 'Fibre', P, 'T', 2, 'legs', '', '', 'A thread with ambitions.'),
  gene: k(0, 'Loose gene', P, 'C', 2, 'nerves', '', '', 'Knows one thing, and says it often.'),
  bubble: k(0, 'Bubble', P, 'B', 2, 'skin', '', '', 'An inside and an outside. A good start.'),
  flagellum: k(0, 'Flagellum', P, 'T', 3, 'longlegs', '2 more for every Food here', 'perFood', 'A bundle of threads that rows towards lunch.'),
  vacuole: k(0, 'Vacuole', P, 'B', 3, 'fat', 'Grows by 1 every third turn', 'fills', 'A bag. That is the whole idea.'),
  ribosome: k(0, 'Ribosome', P, 'C', 3, 'memory', 'The first card you place each turn gets +1', 'first', 'Reads genes aloud, in protein.'),
  membrane: k(0, 'Thick membrane', P, 'B', 4, 'fur', 'Hungry things take half as much', 'half', 'Skin, before there was anybody to wear it.'),
  engulf: k(0, 'Engulf', D, 'F', 4, 'jaws', '', '', 'Dinner is a matter of perspective.', { deed: 'engulf' }),
  stray: k(0, 'Stray bacterium', F, 'FC', 1, 'nerves', '', '', 'Lost, small, and full of potential.'),
  mito: k(0, 'Mitochondrion', P, 'F', 4, 'stamina', 'The parts beside it earn double', 'beside2', 'Has its own genes and never lets you forget it.', { deed: 'burn' }),
  breather: k(0, 'Breathing', P, 'F', 7, 'stamina', 'The parts beside it earn triple', 'beside3', 'The poison became fuel.', { deed: 'burn' }),
  lysosome: k(0, 'Lysosome', P, 'FB', 4, 'fat', '3 more for every visitor here', 'perVisitor', 'A stomach the size of nothing.'),
  nucleus: k(0, 'Nucleus', P, 'C', 5, 'eyes', 'Code here earns half as much again', 'code2', 'The library. No food or drinks.'),
  cilia: k(0, 'Cilia', P, 'T', 6, 'longlegs', '1 more for every other part here', 'perPart', 'Rowing, but as a team.'),
  quiet: k(0, 'Quiet virus', P, 'C', 5, 'placenta', 'Copies are made twice', 'copy2', 'It settled down and learned the language.'),
  oxygen: k(0, 'Oxygen', X, 'C', 5, null, 'The parts beside it earn half', 'beside05', 'Somebody’s waste. Poison, for now.', { deed: 'release' }),
  virus: k(0, 'Old virus', X, 'C', 3, null, 'Earns nothing', 'none', 'It came for a visit millions of years ago.', { deed: 'spread' }),
  // creature
  teeth: k(1, 'Teeth', P, 'F', 4, 'fire', '', '', 'Small stones with a purpose.'),
  legs: k(1, 'Legs', P, 'T', 4, 'roads', '', '', 'For leaving, mostly.'),
  nerves: k(1, 'Nerves', P, 'C', 4, 'stories', '', '', 'Bad news, delivered quickly.'),
  skin: k(1, 'Skin', P, 'B', 4, 'houses', '', '', 'Keeps you in.'),
  longlegs: k(1, 'Long legs', P, 'T', 5, 'roads', 'The first draw from this deck is half price', 'cheap', 'Mostly leg, with some animal on top.'),
  jaws: k(1, 'Jaws', P, 'F', 6, 'fire', 'Every win feeds you one turn more', 'feast', 'Lights the room, then closes it.'),
  fat: k(1, 'Fat', P, 'B', 5, 'granary', 'Hungry things take half as much', 'half', 'Tomorrow’s lunch, already packed.'),
  fur: k(1, 'Fur', P, 'B', 5, 'houses', 'Weather does nothing to you', 'warm', 'Warmth stays in, opinions stay out.'),
  memory: k(1, 'Memory', P, 'C', 5, 'writing', 'Every draw shows one more card', 'four', 'Where the food was. Also where the teeth were.'),
  eyes: k(1, 'Eyes', P, 'C', 5, 'writing', 'Drift chooses between two more cards', 'look', 'The same gene steered your cell towards the light.'),
  stamina: k(1, 'Stamina', P, 'F', 5, 'farming', 'Draw prices rise more slowly', 'slow', 'Not the fastest. Still coming, though.'),
  placenta: k(1, 'Placenta', P, 'BC', 5, 'medicine', 'Cards you send up get +2', 'birth', 'Built with a gene from a virus. Really.'),
  wings: k(1, 'Wings', P, 'TB', 7, 'roads', 'Nothing can block the way up', 'over', 'Skin between long fingers, and a lot of nerve.'),
  venom: k(1, 'Venom', P, 'FC', 7, 'medicine', '+4 in every encounter of the body', 'venom', 'A short conversation.'),
  herd: k(1, 'Live in herds', H, 'B', 6, 'laws', 'Shared suits count double here', 'kin2', 'Somebody is always awake. Usually Kevin.'),
  wound: k(1, 'Old wound', X, 'F', 1, null, 'Earns nothing', 'none', 'What you get for looking away.'),
  // society
  fire: k(2, 'Fire', P, 'F', 7, 'idea', 'Eating gives double', 'cook', 'Handle with care. Nobody did.'),
  roads: k(2, 'Roads', P, 'T', 7, 'idea', '', '', 'Worn by feet, then argued about.'),
  stories: k(2, 'Stories', P, 'C', 7, 'idea', '', '', 'Memory you can lend to others.'),
  houses: k(2, 'Houses', P, 'B', 7, 'idea', 'Weather does nothing to you', 'warm', 'Skin, but for everybody at once.'),
  granary: k(2, 'Granary', P, 'B', 8, 'idea', 'Energy you keep grows by a quarter', 'interest', 'You store the grain. The mice hear about it.'),
  writing: k(2, 'Writing', P, 'C', 8, 'idea', 'Every draw shows one more card', 'four', 'Invented for receipts. Poetry came later.'),
  farming: k(2, 'Farming', P, 'F', 8, 'idea', 'Food in the cell earns double', 'farm', 'The grass tamed you. It was very patient.'),
  medicine: k(2, 'Medicine', P, 'C', 8, 'idea', 'Poison does nothing to you', 'clean', 'First, do no harm. Second, try the leeches.', { deed: 'heal' }),
  laws: k(2, 'Laws', H, 'B', 9, 'idea', 'Shared suits count double in the cell', 'kinAll', 'Queues, invented.'),
  irontools: k(2, 'Iron tools', P, 'T', 11, 'idea', '+4 in every encounter, everywhere', 'tools', 'Needs iron, fire, and somebody cross.'),
  geneedit: k(2, 'Gene editing', P, 'CT', 12, 'idea', 'Cards you send up get +4', 'edit', 'Learned from the bacteria in yogurt.'),
  superstition: k(2, 'Superstition', X, 'C', 4, null, 'Earns nothing', 'none', 'It works if you believe it. It doesn’t work.'),
};
// Pairs that make something new. Every other pair only makes the part bigger.
export const COMBOS = {
  'engulf+stray': 'mito', 'enzyme+stray': 'mito', 'mito+oxygen': 'breather', 'fibre+fibre': 'flagellum', 'enzyme+enzyme': 'lysosome', 'flagellum+flagellum': 'cilia', 'fibre+flagellum': 'cilia',
  'bubble+gene': 'nucleus', 'bubble+enzyme': 'lysosome', 'bubble+bubble': 'vacuole', 'enzyme+gene': 'ribosome', 'membrane+bubble': 'vacuole', 'nucleus+virus': 'quiet', 'gene+virus': 'quiet',
  'legs+skin': 'wings', 'nerves+teeth': 'venom', 'skin+skin': 'herd', 'nerves+nerves': 'memory', 'nerves+skin': 'eyes', 'skin+wound': 'fur', 'fat+skin': 'fur', 'legs+legs': 'longlegs', 'teeth+teeth': 'jaws',
  'fire+fire': 'farming', 'stories+stories': 'writing', 'houses+houses': 'granary', 'houses+stories': 'laws', 'medicine+writing': 'geneedit', 'medicine+stories': 'geneedit', 'superstition+writing': 'laws', 'fire+stories': 'medicine' };
export const combo = (a, b) => COMBOS[[a, b].sort().join('+')];
{ for (const p of Object.keys(COMBOS)) { const q = p.split('+').sort().join('+'); if (q !== p) { COMBOS[q] = COMBOS[p]; delete COMBOS[p]; } } }

// The world. help: the suit that adds 4. Visitors come in three sizes, everything else concerns everyone.
export const SIZES = ['tiny', 'large', 'huge'];
export const WORLD = {
  hungry: { n: 'Something hungry', type: 'Visitor', s: 'F', help: 'B', t: 'Takes a fifth of what you earn', as: ['A bigger cell. It has seen you too.', 'It lives nearby, and would like to live nearer.', 'An army, and it skipped lunch.'] },
  quick: { n: 'Something quick', type: 'Visitor', s: 'T', help: 'F', t: 'Snatches a card from every draw', as: ['Here, there, and through you.', 'Gone before you finish the thought.', 'Riders. They are just looking.'] },
  toxic: { n: 'Something poisonous', type: 'Visitor', s: 'C', help: 'T', t: 'Your strongest part here loses 1 every turn', as: ['It makes the water taste of regret.', 'Bright colours. Usually a warning.', 'A rumour, and it spreads.'] },
  stubborn: { n: 'Something in the way', type: 'Visitor', s: 'B', help: 'C', t: 'No card can go up from here', as: ['A wall of slime. It was here first.', 'Very large, and very asleep.', 'The neighbours have built a gate.'] },
  stranger: { n: 'A lost stranger', type: 'Visitor', s: 'B', help: 'F', kind: true, t: 'Harmless. Win it over, or it leaves with the age', as: ['Small, and looking for a home.', 'It follows you, at a polite distance.', 'Traders. They know a man who knows a man.'] },
  cold: { n: 'Cold', type: 'Weather', s: 'T', help: 'F', t: 'Draws cost half as much again', as: ['It will pass. In a hundred thousand years.'] },
  dry: { n: 'Drought', type: 'Weather', s: 'F', help: 'B', t: 'Food earns half', as: ['Everyone meets at the last waterhole.'] },
  vent: { n: 'Hot vent', type: 'Ground', s: 'F', t: 'Earns its number for the cell. Food laid here is added', as: ['Possibly where all this started.'] },
  iron: { n: 'Iron', type: 'Ground', s: 'B', t: 'Everything earns 2% more for each number. Bag laid here is added', as: ['Patient stuff.'] },
  pool: { n: 'Tide pool', type: 'Ground', s: 'C', t: 'New cards arrive with a third of its number on top. Code laid here is added', as: ['Twice a day, everything starts again.'] },
};
export const TROUBLES = ['hungry', 'cold', 'dry', 'toxic'];
export const PLAIN = [{ F: 'enzyme', T: 'fibre', C: 'gene', B: 'bubble' }, { F: 'teeth', T: 'legs', C: 'nerves', B: 'skin' }, { F: 'fire', T: 'roads', C: 'stories', B: 'houses' }];
export const GIFTS = [['stray', 'stray', 'flagellum', 'vacuole', 'ribosome', 'engulf', 'membrane'], ['eyes', 'fur', 'longlegs', 'fat', 'memory', 'stamina'], ['farming', 'granary', 'laws', 'writing', 'medicine']];
