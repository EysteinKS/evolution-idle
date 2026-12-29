// Everything that is printed on a card. No rules here, only what the rules look up.
//
// A kind: l layer, n name, type, s suits (F food, T thread, C code, B bag), v number, up what it becomes one layer up,
// here what it says about its place on the board, fx the rule behind that line, line the joke.
// Its deed follows its first suit, unless it has a deed of its own.
export const SUITS = { F: 'Food', T: 'Thread', C: 'Code', B: 'Bag' };
export const LAYERS = [
  { id: 'cell', name: 'Cell', into: 'the cell', cur: 'genes', next: 'a creature' },
  { id: 'creature', name: 'Creature', into: 'the body', cur: 'instincts', next: 'a society' },
  { id: 'society', name: 'Society', into: 'the society', cur: 'ideas', next: 'the singularity' }];
export const DEEDS = {
  eat: { n: 'Eat', t: 'energy now', w: 'energy, more for a higher number' },
  drift: { n: 'Drift', t: 'the world draws a card', w: 'the world draws the best of three cards' },
  copy: { n: 'Copy', t: 'your strongest part here gets a copy in the deck', w: 'your strongest part here gets a copy in the deck' },
  store: { n: 'Store', t: 'one more draw is free', w: 'one more draw is free' },
  burn: { n: 'Burn', t: 'one to three turns of energy now' },
  release: { n: 'Let loose', t: 'every visitor here shrinks' },
  spread: { n: 'Spread', t: 'one more of it joins the deck' },
  compost: { n: 'Compost', t: 'your weakest part here grows' },
  heal: { n: 'Heal', t: 'one burden becomes a plain card' },
  cleanse: { n: 'Cleanse', t: 'every burden and every stray becomes a plain card' },
  edit: { n: 'Edit', t: 'the strongest part on the body grows by a quarter of its number' } };
export const DEED_OF = { F: 'eat', T: 'drift', C: 'copy', B: 'store' };

const P = 'Part', H = 'Habit', D = 'Deed', X = 'Burden', F = 'Find';
const k = (l, n, type, s, v, up, here, fx, line, extra) => ({ l, n, type, s, v, up, here, fx, line, ...extra });
export const KINDS = {
  // ── cell ──
  enzyme: k(0, 'Enzyme', P, 'F', 3, 'teeth', '', '', 'Cuts food into smaller food.'),
  fibre: k(0, 'Fibre', P, 'T', 2, 'legs', '', '', 'A thread with ambitions.'),
  gene: k(0, 'Snippet', P, 'C', 2, 'nerves', '', '', 'Knows one thing, and says it often.'),
  bubble: k(0, 'Bubble', P, 'B', 2, 'skin', '', '', 'An inside and an outside. A good start.'),
  flagellum: k(0, 'Flagellum', P, 'T', 3, 'longlegs', '2 more for every Food here', 'perFood', 'A bundle of threads that rows towards lunch.'),
  vacuole: k(0, 'Vacuole', P, 'B', 3, 'fat', 'Grows by 1 every third turn', 'fills', 'A bag. That is the whole idea.'),
  ribosome: k(0, 'Ribosome', P, 'C', 3, 'memory', 'The first card you place each turn gets +1', 'first', 'Reads genes aloud, in protein.'),
  lysosome: k(0, 'Lysosome', P, 'FB', 4, 'gut', '3 more for every visitor here', 'perVisitor', 'A stomach the size of nothing.'),
  plasmid: k(0, 'Plasmid', P, 'C', 3, 'ears', 'Cards at work in the cell are used up half as fast', 'deedplus', 'A spare gene, passed around like gossip.'),
  starch: k(0, 'Starch', P, 'FB', 3, 'fat', 'Energy you keep grows by a tenth, by a turn’s income at most', 'interest10', 'Sunshine, for later.'),
  foot: k(0, 'False foot', P, 'TB', 3, 'claws', '+3 in every encounter of the cell, however many there are', 'grab', 'It is not a foot. It is just going that way.'),
  spindle: k(0, 'Spindle', P, 'CT', 3, 'eggs', 'Your strongest part here gets a copy every age', 'ageCopy', 'Pulls until there are two of you.'),
  skeleton: k(0, 'Skeleton', P, 'T', 4, 'tail', 'The weakest part here grows by 1 every turn', 'raise', 'Bones, for somebody who hasn’t any.'),
  membrane: k(0, 'Thick membrane', P, 'B', 4, 'fur', 'Hungry things take half as much', 'half', 'Skin, before there was anybody to wear it.', { meet: 3 }),
  engulf: k(0, 'Engulf', D, 'F', 4, 'jaws', 'Never a part', '', 'Dinner is a matter of perspective.', { meet: 5 }),
  receptor: k(0, 'Receptor', P, 'CT', 4, 'eyes', 'You see what the world draws next', 'hear', 'Somebody has to answer the door.'),
  pump: k(0, 'Pump', P, 'BC', 4, 'stamina', 'Draws cost a fifth less', 'back', 'In, out, in, out. It has never asked why.'),
  slime: k(0, 'Slime', P, 'B', 4, 'shell', 'Poison does nothing to you', 'clean', 'Unpleasant, and proud of it.', { meet: 3 }),
  spore: k(0, 'Spore', P, 'B', 4, 'burrow', 'With five dots it earns four times as much', 'late', 'It can wait. It is extremely good at waiting.'),
  stray: k(0, 'Stray bacterium', F, 'FC', 1, 'nerves', '', '', 'Lost, small, and full of potential.'),
  mito: k(0, 'Mitochondrion', P, 'F', 4, 'stamina', 'The parts beside it earn double', 'beside2', 'Has its own genes and never lets you forget it.', { deed: 'burn' }),
  chloroplast: k(0, 'Chloroplast', P, 'FC', 5, 'gut', '2 more for each of its dots', 'perDot', 'Eats light. Smug about it.', { deed: 'burn' }),
  breather: k(0, 'Breathing', P, 'F', 7, 'stamina', 'The parts beside it earn triple', 'beside3', 'The poison became fuel.', { deed: 'burn' }),
  nucleus: k(0, 'Nucleus', P, 'C', 5, 'brain', 'Code here earns 1.5 times as much', 'code2', 'The library. No food or drinks.'),
  cilia: k(0, 'Cilia', P, 'T', 6, 'fins', '2 more for every other part here', 'perPart', 'Rowing, but as a team.'),
  quiet: k(0, 'Quiet virus', P, 'C', 5, 'placenta', 'Copying makes one copy more', 'copy2', 'It settled down and learned the language.'),
  oxygen: k(0, 'Oxygen', X, 'C', 5, null, 'The parts beside it earn half', 'beside05', 'Somebody’s waste. Poison, for now.', { deed: 'release', meet: 5 }),
  virus: k(0, 'Old virus', X, 'C', 3, null, 'Earns nothing', 'none', 'It came for a visit millions of years ago.', { deed: 'spread' }),
  waste: k(0, 'Waste', X, 'F', 2, null, 'Earns nothing', 'none', 'Everybody’s, and therefore nobody’s.', { deed: 'compost' }),
  // ── creature ──
  teeth: k(1, 'Teeth', P, 'F', 4, 'fire', '', '', 'Small stones with a purpose.'),
  legs: k(1, 'Legs', P, 'T', 4, 'roads', '', '', 'For leaving, mostly.'),
  nerves: k(1, 'Nerves', P, 'C', 4, 'stories', '', '', 'Bad news, delivered quickly.'),
  skin: k(1, 'Skin', P, 'B', 4, 'houses', '', '', 'Keeps you in.'),
  jaws: k(1, 'Jaws', P, 'F', 6, 'cooking', 'Every win feeds you one turn more', 'feast', 'Lights the room, then closes it.', { meet: 5 }),
  claws: k(1, 'Claws', P, 'FT', 5, 'mine', '+2 in encounters for every Food on the body', 'claw', 'A handshake you remember.', { meet: 4 }),
  gut: k(1, 'Gut', P, 'FB', 5, 'cooking', 'Eating gives 1.5 times as much', 'gut', 'Seven metres of patience.'),
  venom: k(1, 'Venom', P, 'FC', 6, 'medicine', '+4 in every encounter of the body', 'venom', 'A short conversation.', { meet: 5 }),
  stamina: k(1, 'Stamina', P, 'F', 5, 'farming', 'Draw prices rise more slowly', 'slow', 'Not the fastest. Still coming, though.'),
  longlegs: k(1, 'Long legs', P, 'T', 5, 'wheel', 'The first draw from this deck is half price', 'cheap', 'Mostly leg, with some animal on top.'),
  fins: k(1, 'Fins', P, 'TB', 5, 'sails', 'Every weather out there adds 10% to everything', 'swim', 'Legs were a phase.'),
  tail: k(1, 'Tail', P, 'T', 5, 'sails', 'Cards that are too weak come back unhurt', 'safe', 'Balance, and something to say with it.'),
  wings: k(1, 'Wings', P, 'TB', 8, 'sails', 'Nothing can block the way up', 'over', 'Skin between long fingers, and a lot of nerve.', { meet: 3 }),
  memory: k(1, 'Memory', P, 'C', 5, 'writing', 'Every draw shows one more card', 'four', 'Where the food was. Also where the teeth were.'),
  eyes: k(1, 'Eyes', P, 'C', 5, 'telescope', 'The world draws from two more cards, and takes the best', 'look', 'The same gene steered your cell towards the light.'),
  ears: k(1, 'Ears', P, 'CT', 5, 'post', 'You see what the world draws next', 'hear', 'Two jaw bones moved up and took a new job. Really.'),
  song: k(1, 'Song', P, 'CT', 6, 'stories', 'Strangers bring two cards instead of one', 'song', 'Says “this is my tree” in eleven verses.'),
  brain: k(1, 'Brain', P, 'C', 8, 'school', 'Code on the body earns double', 'brain', 'Uses a fifth of your food to worry.'),
  nightlife: k(1, 'Nightlife', P, 'CT', 6, 'telescope', 'Quick things can’t touch your draws', 'night', 'Everyone scary is asleep. Almost everyone.'),
  fur: k(1, 'Fur', P, 'B', 5, 'houses', 'Weather does nothing to you', 'warm', 'Warmth stays in, opinions stay out.'),
  fat: k(1, 'Fat', P, 'B', 5, 'granary', 'Hungry things take half as much', 'half', 'Tomorrow’s lunch, already packed.'),
  shell: k(1, 'Shell', P, 'B', 6, 'walls', 'Poison does nothing to you', 'clean', 'A house you can’t be late for.', { meet: 4 }),
  eggs: k(1, 'Eggs', P, 'B', 5, 'granary', 'Your strongest part here gets a copy every age', 'ageCopy', 'Plan B, in a box.'),
  burrow: k(1, 'Burrow', P, 'B', 6, 'mine', 'Every deck can hold one more card back', 'burrow', 'Occupied.'),
  placenta: k(1, 'Placenta', P, 'BC', 6, 'medicine', 'Cards you send up get +2', 'birth', 'Built with a gene from a virus. Really.'),
  herd: k(1, 'Live in herds', H, 'BC', 6, 'laws', 'Chains count 1 more here', 'kin2', 'Somebody is always awake. Usually Kevin.'),
  wound: k(1, 'Old wound', X, 'F', 1, null, 'Earns nothing', 'none', 'What you get for looking away.', { deed: 'compost' }),
  parasite: k(1, 'Parasite', X, 'C', 2, null, 'Earns nothing. Fed to a visitor, it halves it', 'none', 'Family, by its own account.', { deed: 'spread' }),
  // ── society ──
  fire: k(2, 'Fire', P, 'F', 7, 'idea', '', '', 'Handle with care. Nobody did.'),
  roads: k(2, 'Roads', P, 'T', 7, 'idea', '', '', 'Worn by feet, then argued about.'),
  stories: k(2, 'Stories', P, 'C', 7, 'idea', '', '', 'Memory you can lend to others.'),
  houses: k(2, 'Houses', P, 'B', 7, 'idea', '', '', 'Skin, but for everybody at once.'),
  cooking: k(2, 'Cooking', P, 'F', 8, 'idea', 'Eating gives double', 'cook', 'Digestion, outsourced.'),
  farming: k(2, 'Farming', P, 'F', 8, 'idea', 'Food in the cell earns double', 'farm', 'The grass tamed you. It was very patient.'),
  mine: k(2, 'Mine', P, 'FB', 9, 'idea', 'The ground counts double', 'dig', 'Somebody asked what was under the hill.'),
  steam: k(2, 'Steam engine', P, 'F', 13, 'idea', 'Food here earns double. Leaves smoke every age', 'steam', 'Boiling water, taken seriously.'),
  wheel: k(2, 'Wheel', P, 'T', 8, 'idea', 'The first draw from this deck is half price', 'cheap', 'Invented once. Reinvented weekly.'),
  sails: k(2, 'Sails', P, 'T', 9, 'idea', 'Every weather out there adds 10% to everything', 'swim', 'The wind was going there anyway.'),
  market: k(2, 'Market', P, 'TB', 8, 'idea', 'Cards you don’t choose are sold for energy', 'sell', 'Two fish for a goat. No refunds.'),
  post: k(2, 'Post', P, 'TC', 8, 'idea', 'Cards you send up arrive on top of the next deck', 'top', 'Neither snow nor rain. Dogs, sometimes.'),
  irontools: k(2, 'Iron tools', P, 'T', 11, 'idea', '+4 in every encounter, everywhere', 'tools', 'Needs iron, fire, and somebody cross.', { meet: 5 }),
  writing: k(2, 'Writing', P, 'C', 8, 'idea', 'Every draw shows one more card', 'four', 'Invented for receipts. Poetry came later.'),
  medicine: k(2, 'Medicine', P, 'C', 8, 'idea', 'Poison does nothing to you', 'clean', 'First, do no harm. Second, try the leeches.', { deed: 'heal', meet: 4 }),
  school: k(2, 'School', P, 'CB', 10, 'idea', 'New cards arrive with +3', 'teach', 'Sit still and learn about running.'),
  printing: k(2, 'Printing press', P, 'C', 11, 'idea', 'Copying makes one copy more', 'copy2', 'Made mistakes affordable.'),
  telescope: k(2, 'Telescope', P, 'CT', 10, 'idea', 'The world draws from two more cards, and takes the best', 'look', 'Bad news for the centre of the universe.'),
  antibiotics: k(2, 'Antibiotics', P, 'C', 10, 'idea', 'Things out there grow more slowly', 'mild', 'Found by not doing the dishes.', { deed: 'cleanse', meet: 5 }),
  vaccine: k(2, 'Vaccine', P, 'CB', 11, 'idea', 'Burdens earn their number, like anybody else', 'tame', 'A wanted poster for your blood.', { deed: 'heal' }),
  computer: k(2, 'Computer', P, 'C', 15, 'idea', 'Code earns double, in every layer', 'compute', 'Sand that we tricked into thinking.'),
  geneedit: k(2, 'Gene editing', P, 'CT', 14, 'idea', 'Cards you send up get +4', 'edit', 'Learned from the bacteria in yogurt.', { deed: 'edit' }),
  granary: k(2, 'Granary', P, 'B', 8, 'idea', 'Energy you keep grows by a quarter, by a turn’s income at most', 'interest25', 'You store the grain. The mice hear about it.'),
  walls: k(2, 'Walls', P, 'B', 10, 'idea', 'Hungry things take half as much, and nothing can block the way up', 'wall', 'Keeps them out, or you in. Views differ.', { meet: 5 }),
  bank: k(2, 'Bank', P, 'B', 12, 'idea', 'Energy you keep grows by half, by a turn’s income at most', 'interest50', 'A granary for things you can’t eat.'),
  laws: k(2, 'Laws', H, 'B', 9, 'idea', 'Chains count 1 more in the cell', 'kinAll', 'Queues, invented.'),
  superstition: k(2, 'Superstition', X, 'C', 4, null, 'Earns nothing', 'none', 'It works if you believe it. It doesn’t work.', { deed: 'spread' }),
  smoke: k(2, 'Smoke', X, 'F', 3, null, 'Food in the cell earns a fifth less', 'soot', 'The smell of progress.', { deed: 'burn' }),
};
// Some cards do something of their own in an encounter, besides their number and their sign.
for (const K of Object.values(KINDS)) if (K.meet) K.here += `${K.here ? '. ' : ''}Counts ${K.meet} more in an encounter`;
export const PLAIN = [{ F: 'enzyme', T: 'fibre', C: 'gene', B: 'bubble' }, { F: 'teeth', T: 'legs', C: 'nerves', B: 'skin' }, { F: 'fire', T: 'roads', C: 'stories', B: 'houses' }];
export const isPlain = (k) => PLAIN.some((p) => Object.values(p).includes(k));

// Pairs that make something new. Every other pair makes the part bigger.
const PAIRS = `
enzyme+enzyme lysosome, fibre+fibre flagellum, gene+gene plasmid, bubble+bubble vacuole, bubble+enzyme starch, enzyme+gene ribosome,
bubble+fibre foot, fibre+gene spindle, bubble+gene nucleus,
fibre+flagellum cilia, flagellum+flagellum cilia, flagellum+foot cilia, fibre+spindle skeleton, fibre+foot skeleton, enzyme+foot engulf, engulf+foot engulf,
bubble+vacuole membrane, vacuole+vacuole membrane, foot+foot slime, membrane+starch spore, membrane+vacuole spore, membrane+membrane slime, slime+starch spore,
gene+membrane receptor, membrane+plasmid receptor, foot+gene receptor, enzyme+membrane pump, membrane+ribosome pump, vacuole+ribosome pump,
enzyme+stray mito, engulf+stray mito, lysosome+stray mito, foot+stray mito, mito+stray chloroplast, starch+stray chloroplast, vacuole+stray chloroplast,
mito+oxygen breather, chloroplast+oxygen breather, gene+virus quiet, nucleus+virus quiet, plasmid+virus quiet, ribosome+virus quiet,
gene+plasmid nucleus, plasmid+plasmid nucleus, enzyme+waste starch, lysosome+waste vacuole, waste+waste slime, slime+oxygen lysosome,
teeth+teeth jaws, legs+teeth claws, nerves+teeth venom, skin+teeth gut, legs+legs longlegs, legs+nerves ears, legs+skin fins, nerves+nerves memory, nerves+skin eyes, skin+skin fur,
longlegs+skin wings, fins+fur wings, fins+longlegs wings, fins+legs tail, fins+fins tail, longlegs+longlegs tail, gut+longlegs stamina, longlegs+teeth stamina, gut+gut fat, gut+skin fat, fur+skin shell, claws+skin shell, shell+shell shell,
claws+fur burrow, claws+claws burrow, fat+skin eggs, shell+nerves eggs, ears+ears song, ears+nerves song, ears+memory song, memory+memory brain, eyes+memory brain, eyes+nerves brain,
ears+eyes nightlife, eyes+fur nightlife, eyes+eyes nightlife, fur+nerves herd, fur+memory herd, fur+song herd, claws+jaws jaws, jaws+nerves venom,
skin+wound fur, nerves+wound memory, eyes+wound memory, parasite+skin placenta, eggs+parasite placenta, gut+parasite placenta,
fire+fire farming, fire+roads mine, fire+stories medicine, fire+houses cooking, roads+roads wheel, roads+stories post, houses+roads market, stories+stories writing, houses+stories laws, houses+houses granary,
houses+mine walls, laws+houses walls, granary+mine walls, granary+market bank, market+market bank, granary+laws bank, houses+writing school, laws+writing school, writing+stories school,
wheel+writing printing, mine+writing printing, post+writing printing, market+roads sails, wheel+market sails, post+roads sails, fire+mine steam, mine+mine steam, mine+wheel steam,
sails+writing telescope, sails+stories telescope, post+sails telescope, farming+medicine antibiotics, granary+medicine antibiotics, medicine+school vaccine, medicine+medicine vaccine, laws+medicine vaccine,
printing+steam computer, school+steam computer, irontools+printing computer, medicine+printing geneedit, computer+medicine geneedit, antibiotics+writing geneedit, antibiotics+vaccine geneedit,
superstition+writing laws, medicine+superstition vaccine, stories+superstition stories, laws+smoke farming, smoke+school medicine`;
export const COMBOS = Object.fromEntries(PAIRS.split(',').map((x) => x.trim().split(/\s+/)).filter((x) => x.length === 2 && KINDS[x[1]]).map(([p, r]) => [p.split('+').sort().join('+'), r]).filter(([p, r]) => p !== `${r}+${r}`));
export const pair = (a, b) => [a, b].sort().join('+');
export const combo = (a, b) => COMBOS[pair(a, b)];

// ── what is out there ──
// help: the suit that adds to your number. Visitors come in three sizes. Everything else concerns every layer.
export const WORLD = {
  hungry: { n: 'Something hungry', short: 'Hungry', type: 'Visitor', s: 'F', help: 'B', t: 'Takes a fifth of what you earn', as: ['A bigger cell. It has seen you too.', 'It lives nearby, and would like to live nearer.', 'An army, and it skipped lunch.'] },
  quick: { n: 'Something quick', short: 'Quick', type: 'Visitor', s: 'T', help: 'F', t: 'Snatches a card from every draw', as: ['Here, there, and through you.', 'Gone before you finish the thought.', 'Riders. They are just looking.'] },
  toxic: { n: 'Something poisonous', short: 'Poisonous', type: 'Visitor', s: 'C', help: 'T', t: 'Your strongest part here loses 1 every turn', as: ['It makes the water taste of regret.', 'Bright colours. Usually a warning.', 'A rumour, and it spreads.'] },
  stubborn: { n: 'Something in the way', short: 'In the way', type: 'Visitor', s: 'B', help: 'C', t: 'No card can go up from here', as: ['It was here first.', 'Very large, and very asleep.', 'The neighbours have built a gate.'] },
  many: { n: 'Something small, and a lot of it', short: 'So many', type: 'Visitor', s: 'F', help: 'F', t: 'Grows by 1 every turn', as: ['Two of them. No, four.', 'Ants. It is always ants.', 'Cousins, arriving with luggage.'] },
  mimic: { n: 'Something that looks like you', short: 'Lookalike', type: 'Visitor', s: 'C', help: 'T', t: 'As strong as your best part here. Beat it for a copy of that part', as: ['Same shape. Worse manners.', 'It has your walk.', 'They have started a rival newspaper.'] },
  thief: { n: 'Something with your card', short: 'A thief', type: 'Visitor', s: 'T', help: 'C', t: 'It took your best card. Beat it, and the card comes back 5 stronger', as: ['It says it found it.', 'Magpie, probably.', 'Taxes.'] },
  old: { n: 'Something old and asleep', short: 'Asleep', type: 'Visitor', s: 'B', help: 'B', t: 'Harmless until the age ends. Then it wakes, much larger', as: ['It was sleeping before there was a night.', 'You took it for a hill.', 'An old grudge between two villages.'] },
  giant: { n: 'Something enormous', short: 'Enormous', type: 'Visitor', s: 'B', help: 'F', t: 'Wear it down. It takes a fifth of what you earn', as: ['You can see one side of it.', 'That was only the foot.', 'An empire. It has opinions about you.'] },
  plague: { n: 'A plague', short: 'Plague', type: 'Visitor', s: 'C', help: 'B', t: 'The society adds only half. Only cell cards can fight it', as: ['', '', 'It doesn’t care about your walls.'] },
  bill: { n: 'Something you gave up', short: 'The bill', type: 'Visitor', s: 'C', help: 'C', t: 'Your draws show one card fewer. Only one suit can hurt it', as: ['You didn’t need it. Until now.', 'Like vitamin C. You used to make your own.', 'It was in the old books. You sold the books.'] },
  stranger: { n: 'A lost stranger', short: 'Stranger', type: 'Visitor', s: 'B', help: 'F', kind: true, t: 'Harmless. Win it over, or it leaves with the age', as: ['Small, and looking for a home.', 'It follows you, at a polite distance.', 'Traders. They know a man who knows a man.'] },
  bones: { n: 'Old bones', short: 'Old bones', type: 'Visitor', s: 'C', help: 'C', kind: true, stays: true, t: 'Your last species. Win them over and learn one of its cards', as: ['Somebody you used to be.', 'Somebody you used to be.', 'A museum piece. It looks familiar.'] },
  amber: { n: 'Amber', short: 'Amber', type: 'Visitor', s: 'T', help: 'T', kind: true, stays: true, t: 'Something rare is stuck inside. Crack it', as: ['A drop of slow light.', 'It has been holding its breath.', 'Do not clone anything.'] },
  cold: { n: 'Cold', short: 'Cold', type: 'Weather', s: 'T', help: 'F', t: 'Draws cost 1.5 times as much', as: ['It will pass. In a hundred thousand years.'] },
  dry: { n: 'Drought', short: 'Drought', type: 'Weather', s: 'F', help: 'B', hits: 'F', t: 'Food earns half', as: ['Everyone meets at the last waterhole.'] },
  storm: { n: 'Storm', short: 'Storm', type: 'Weather', s: 'T', help: 'C', hits: 'T', t: 'Thread earns half', as: ['Hold on to something. No, not that.'] },
  dark: { n: 'Darkness', short: 'Darkness', type: 'Weather', s: 'C', help: 'F', hits: 'C', t: 'Code earns half', as: ['Somebody moved the sun.'] },
  flood: { n: 'Flood', short: 'Flood', type: 'Weather', s: 'B', help: 'T', hits: 'B', t: 'Bag earns half', as: ['The sea has come to see how you are doing.'] },
  light: { n: 'Good light', short: 'Good light', type: 'Ground', s: 'F', brief: true, t: 'Everything earns 3% more for each number. Gone when the age ends', as: ['Somebody left the sun on.'] },
  vent: { n: 'Hot vent', short: 'Hot vent', type: 'Ground', s: 'F', t: 'Earns its number for the cell', as: ['Possibly where all this started.'] },
  clay: { n: 'Clay', short: 'Clay', type: 'Ground', s: 'F', t: 'Ordinary combining gives 1 more for every 5, up to 8', as: ['Sticky, patient, and good at holding hands.'] },
  river: { n: 'River', short: 'River', type: 'Ground', s: 'T', t: 'Draws cost 1% less for each number, down to half', as: ['It knows the way.'] },
  pool: { n: 'Tide pool', short: 'Tide pool', type: 'Ground', s: 'C', t: 'New cards arrive with a third of its number on top, up to 8', as: ['Twice a day, everything starts again.'] },
  salt: { n: 'Salt', short: 'Salt', type: 'Ground', s: 'C', t: '+1 in every encounter for every 5', as: ['Every nerve you have runs on it.'] },
  iron: { n: 'Iron', short: 'Iron', type: 'Ground', s: 'B', t: 'Everything earns 2% more for each number', as: ['Patient stuff. Meets fire later.'] },
  reef: { n: 'Reef', short: 'Reef', type: 'Ground', s: 'B', t: 'The body adds 2% more for each number', as: ['A city, before there were citizens.'] },
};
export const TROUBLES = ['hungry', 'cold', 'dry', 'toxic', 'storm', 'dark', 'flood'];
// What an age makes of you. `did` is something you did, `out` something that is out there. One card for each layer.
export const CHANGES = [
  { did: 'eat', t: 'You ate a lot', c: ['lysosome', 'gut', 'cooking'] }, { did: 'drift', t: 'You kept moving', c: ['flagellum', 'longlegs', 'wheel'] },
  { did: 'copy', t: 'You made copies', c: ['spindle', 'eggs', 'writing'] }, { did: 'store', t: 'You saved up', c: ['starch', 'fat', 'granary'] },
  { did: 'win', t: 'You won', c: ['foot', 'venom', 'walls'] }, { did: 'feed', t: 'You fed them', c: ['engulf', 'jaws', 'market'] },
  { did: 'merge', t: 'You mixed things', c: ['plasmid', 'placenta', 'school'] }, { did: 'lay', t: 'You dug in', c: ['slime', 'burrow', 'mine'] },
  { did: 'rise', t: 'You sent parts up', c: ['ribosome', 'memory', 'post'] },
  { out: 'hungry', t: 'Something hungry is about', c: ['membrane', 'claws', 'walls'] }, { out: 'toxic', t: 'Something poisonous is about', c: ['slime', 'shell', 'medicine'] },
  { out: 'quick', t: 'Something quick is about', c: ['receptor', 'nightlife', 'post'] }, { out: 'stubborn', t: 'Something is in the way', c: ['skeleton', 'wings', 'walls'] },
  { out: 'many', t: 'There are a lot of them', c: ['foot', 'herd', 'laws'] }, { out: 'stranger', t: 'Somebody came by', c: ['receptor', 'song', 'market'] },
  { out: 'cold', t: 'It got cold', c: ['spore', 'fur', 'cooking'] }, { out: 'dry', t: 'It got dry', c: ['vacuole', 'stamina', 'granary'] },
  { out: 'storm', t: 'It got windy', c: ['skeleton', 'tail', 'sails'] }, { out: 'dark', t: 'It got dark', c: ['receptor', 'eyes', 'telescope'] }, { out: 'flood', t: 'The water rose', c: ['foot', 'fins', 'sails'] },
  { t: 'Nobody knows why', c: ['pump', 'ears', 'farming'] }, { t: 'It was an accident', c: ['vacuole', 'stamina', 'laws'] }, { t: 'It ran in the family', c: ['skeleton', 'wings', 'telescope'] }];
export const GIFTS = [['stray', 'stray', 'flagellum', 'vacuole', 'ribosome', 'engulf', 'membrane', 'foot'], ['eyes', 'fur', 'longlegs', 'fat', 'memory', 'stamina', 'claws', 'ears'], ['farming', 'granary', 'laws', 'writing', 'medicine', 'wheel', 'market']];
export const RARE = [['mito', 'chloroplast', 'nucleus', 'cilia', 'skeleton'], ['wings', 'brain', 'song', 'nightlife', 'burrow'], ['steam', 'telescope', 'school', 'printing', 'bank']];

// ── what kind of creature, and what kind of society ──
export const WAYS = {
  hunter: { n: 'Hunter', s: 'F', plus: 'After every win of the body, the next creature draw is free. The body gets +3 in encounters.', minus: 'Something new turns up at the body every age.', line: 'Leans forward, even asleep.', genus: 'Rapax' },
  swarm: { n: 'Swarm', s: 'T', plus: 'Creature draws cost half. Every card you place on the body leaves a smaller copy in the deck, and in encounters a card counts 3 more for each of its kind in place.', minus: 'A kind that isn’t there counts 2 less.', line: 'One of them is probably in charge.', genus: 'Copiosus' },
  herd: { n: 'Herd', s: 'C', plus: 'Chains on the body count 1 more, and strangers bring two cards.', minus: 'Hungry things take 1.5 times as much.', line: 'Agrees with itself, eventually.', genus: 'Gregarius' },
  rooted: { n: 'Rooted', s: 'B', plus: 'Body parts gather dots twice as fast, up to eight, and earn 1 more for each.', minus: 'A body part can’t be swapped out before it has three dots.', line: 'Not lazy. Committed.', genus: 'Sedens' } };
export const WAY_OF = { F: 'hunter', T: 'swarm', C: 'herd', B: 'rooted' };
export const PATHS = {
  farmers: { n: 'Farmers', needs: ['gut', 'fat', 'stamina', 'eggs'], card: 'farming', plus: 'Food earns twice as much in every layer, and counts 6 more on its way up.', line: 'Up early, and not quiet about it.' },
  builders: { n: 'Builders', needs: ['fur', 'shell', 'burrow', 'claws'], card: 'walls', plus: 'The society has one more place.', line: 'It will be finished by autumn.' },
  travellers: { n: 'Travellers', needs: ['longlegs', 'fins', 'tail', 'wings', 'stamina'], card: 'sails', plus: 'Draws from the society deck cost half. When you make the world draw, the next one is free.', line: 'Home is wherever the soup is.' },
  storytellers: { n: 'Storytellers', needs: ['memory', 'song', 'ears', 'brain', 'eyes', 'herd'], card: 'writing', plus: 'Draws from the society deck show one more card. Every special pair you make, anywhere, also counts a fifth of its number as ideas.', line: 'It was this big, and it had wings.' },
  warriors: { n: 'Warriors', needs: ['jaws', 'claws', 'venom', 'nightlife'], card: 'mine', plus: '+4 in every encounter, and every win feeds you one turn more.', line: 'Peaceful people. Ask anyone who is left.' },
  muddlers: { n: 'Muddlers', needs: [], card: 'superstition', plus: 'Every society card you place gets +1.', line: 'Nobody is sure how, but it works.' } };
// The second half of a species’ name, from its most telling part.
export const EPITHETS = { teeth: 'dentatus', legs: 'ambulans', nerves: 'nervosus', skin: 'mollis', jaws: 'mordax', claws: 'unguis', gut: 'edax', venom: 'venenosus', stamina: 'pertinax', longlegs: 'longipes', fins: 'natans', tail: 'caudatus', wings: 'volans', memory: 'memor', eyes: 'videns', ears: 'auritus', song: 'cantans', brain: 'anxius', nightlife: 'nocturnus', fur: 'hirsutus', fat: 'rotundus', shell: 'testudo', eggs: 'ovifer', burrow: 'latens', placenta: 'mirabilis', herd: 'socialis', wound: 'infelix', parasite: 'hospitalis' };

// ── where a life begins: one rule for the whole run, chosen among three ──
export const WATERS = {
  sea: { at: 'in the open sea', n: 'Open sea', icon: 'flood', line: 'Water, in every direction.', t: 'No rule of its own.' },
  vents: { at: 'in a vent field', n: 'Vent field', icon: 'vent', line: 'Boiling, poisonous, and the best address in town.', t: 'One more cell draw is free every turn, but half the energy you don’t use is lost.' },
  pond: { at: 'in a crowded pond', n: 'Crowded pond', icon: 'many', line: 'Everybody is somebody’s lunch.', t: 'The world draws two cards at a time, and whoever you beat leaves one card more.' },
  tide: { at: 'on a tidal flat', n: 'Tidal flat', icon: 'pool', line: 'Twice a day, the sea forgets about you.', t: 'Every other turn the tide is in, and hands show 2 cards more. When it is out, they show 1 less.' },
  salt: { at: 'in a salt lake', n: 'Salt lake', icon: 'salt', line: 'Few neighbours. Excellent storage.', t: 'Parts settle twice as fast, but every layer has one place less.' },
  ice: { at: 'under the ice', n: 'Under the ice', icon: 'cold', line: 'So quiet you can hear yourself divide.', t: 'The world doesn’t draw when your deck runs out, but what comes is 1.25 times as strong. What goes up counts 1.25 times.' },
  mud: { at: 'on a mudbank', n: 'Mudbank', icon: 'clay', line: 'Some say it all began in mud. The mud agrees.', t: 'What you mix in comes back whole, and special pairs arrive with +4 for every age. The cell has one place less.' },
  deep: { at: 'in the dark deep', n: 'Dark deep', icon: 'dark', line: 'No light, no calendar, no two alike.', t: 'Every different kind in place adds 5% to everything. Two of a kind in one layer earn half.' },
  rain: { at: 'in a rain pool', n: 'Rain pool', icon: 'storm', line: 'Gone by Thursday.', t: 'Ages are two turns shorter, and you may take two of the changes they bring.' },
};

// Discoveries. On its way to the singularity a society passes five marks, and at each it chooses one of three. They last for the run.
// gives: numbers and rules as in the trees. fx: the effect of a card. room: places more, layer by layer.
export const ERAS = [{ at: 0.02, n: 'The fields' }, { at: 0.05, n: 'The alphabet' }, { at: 0.1, n: 'The press' }, { at: 0.25, n: 'The engine' }, { at: 0.5, n: 'The grid' }];
const f = (tier, n, art, t, line, x) => ({ tier, n, art, t, line, ...x });
export const FINDS = {
  beer: f(0, 'Fermentation', 'cooking', 'Eating and burning give three times as much', 'Bread came second. Priorities.', { fx: 'ferment' }),
  dogs: f(0, 'Dogs', 'stranger', 'Strangers stay until you win them over, and gifts arrive with +8', 'They applied for the job themselves.', { gives: { strangers: 1, gift: 8 } }),
  calendar: f(0, 'The calendar', 'light', 'One more cell draw is free every turn', 'The moon, but with meetings.', { gives: { free: 1 } }),
  canals: f(0, 'Canals', 'river', 'The cell gets one more place', 'Mostly ditches. Very good ditches.', { room: [1, 0, 0] }),
  coins: f(0, 'Coins', 'market', 'Cards you don’t choose are sold for energy', 'Small, round and very persuasive.', { fx: 'sell' }),
  alphabet: f(0, 'Paper', 'writing', 'Every draw shows one more card', 'Now nothing can be forgotten. Pity.', { gives: { show0: 1, show1: 1, show2: 1 } }),
  pots: f(0, 'Pottery', 'clay', 'Every deck can hold back one more card, and what you hold back grows by 3 a turn', 'A bowl. Everything changed after the bowl.', { fx: 'cellar', gives: { hold: 1 } }),
  soap: f(0, 'Soap', 'bubble', 'Poison does nothing, and two burdens leave your decks every age', 'Strangely controversial at first.', { fx: 'clean', gives: { burden: 2 } }),
  radio: f(1, 'Radio', 'song', 'Chains count 3 more in every layer', 'Is anybody there? Mostly adverts.', { gives: { kin0: 3, kin1: 3, kin2: 3 } }),
  zero: f(1, 'Zero', 'computer', 'Code earns double, in every layer', 'Nothing, written down at last.', { fx: 'compute' }),
  descent: f(1, 'Evolution', 'bones', 'The second of a kind counts double too on its way up', 'You will have questions about your grandparents.', { gives: { twice: 1 } }),
  line: f(1, 'The assembly line', 'steam', 'One more part goes up for nothing from every layer', 'Any colour, as long as it’s black.', { gives: { ups0: 1, ups1: 1, ups2: 1 } }),
  germs: f(1, 'Germ theory', 'antibiotics', 'Burdens earn their number, like anybody else', 'It was the hands, doctor.', { fx: 'tame' }),
  concrete: f(1, 'Concrete', 'walls', 'The society gets two more places', 'Rock, but on time.', { room: [0, 0, 2] }),
  peas: f(1, 'Genetics', 'geneedit', 'Everything you send up counts 4 more, and arrives 4 stronger', 'It was mostly peas.', { gives: { up0: 4, up1: 4, up2: 4 } }),
  bread: f(1, 'Fertiliser', 'farming', 'Food in the cell earns double', 'Air, turned into bread.', { fx: 'farm' }),
  umbrella: f(1, 'Insurance', 'vaccine', 'Weather can’t reach you, and hungry things take half as much', 'It covers everything except what happened.', { fx: 'warm', gives: { hungry: 50 } }) };
