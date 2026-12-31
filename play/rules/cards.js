// What there is: the families of cards and their three faces, what they do, what they make together, and everything that comes from outside. Only words and numbers, no rules.

// One card, three faces. It is a cell part, turns over when it goes up, and is a body part, and then a work in the town. The number and the sign stay.
export const SIGNS = { F: 'Food', T: 'Thread', C: 'Code', B: 'Bag' }, PLAIN = { F: 'enzyme', T: 'fibre', C: 'gene', B: 'bubble' };
export const LAYERS = [{ id: 'cell', name: 'Cell' }, { id: 'creature', name: 'Creature' }, { id: 'society', name: 'Society' }];
// family | sign | then for each face: key, name, what it does there, a remark
const LINES = `
enzyme F | enzyme, Enzyme, , Cuts food into smaller food. | jaws, Jaws, , Lights the room and then closes it. | cooking, Cooking, , Digestion outsourced.
starch F | starch, Starch, Makes 2 food by itself, Sunshine for later. | gut, Gut, On the belly: the animal eats a third less, Seven metres of patience. | farming, Farming, Whoever works here feeds 1 more, The grass tamed you. It was very patient.
mito F | mito, Mitochondrion, Its links make double, Has its own genes and never lets you forget it. | wings, Wings, On the legs: a river asks half, Skin between long fingers and a lot of nerve. | steam, Steam engine, Work here counts double and so does its smoke, Boiling water taken seriously.
chloroplast F | chloroplast, Chloroplast, Makes 2 food for each neighbour of another sign, Eats light. Smug about it. | teeth, Teeth, On the head: a beaten rival is meat, Small stones with a purpose. | fire, Fire, Whoever works here warms: winter and the ice ask 1 less, Handle with care. Nobody did.
fibre T | fibre, Fibre, , A thread with ambitions. | claws, Claws, , A handshake you remember. | roads, Roads, , Worn by feet and then argued about.
flagellum T | flagellum, Flagellum, Swims aside: hits go past it, A bundle of threads that rows towards lunch. | longlegs, Long legs, On the legs: you choose between two roads, Mostly leg with some animal on top. | wheel, Wheel, Whoever works here carries 1 more, Invented once. Reinvented weekly.
cilia T | cilia, Cilia, What turns up takes a turn longer, Rowing but as a team. | fins, Fins, A river counts them three times, Legs were a phase. | sails, Sails, Whoever carries here also feeds 1, The wind was going there anyway.
gene C | gene, Snippet, , Knows one thing and says it often. | song, Song, , Says “this is my tree” in eleven verses. | stories, Stories, , Memory you can lend to others.
receptor C | receptor, Receptor, You draw one card more, Somebody has to answer the door. | eyes, Eyes, On the head: one more young to choose from, The same gene steered your cell towards the light. | telescope, Telescope, Whoever works here thinks 1 more, Bad news for the centre of the universe.
nucleus C | nucleus, Nucleus, Its neighbours grow 1 more in a generation, The library. No food or drinks. | brain, Brain, On the head: a young one keeps more of what was there, Uses a fifth of your food to worry. | printing, Printing press, An idea costs 3 less, Made mistakes affordable.
bubble B | bubble, Bubble, , An inside and an outside. A good start. | skin, Skin, , Keeps you in. | granary, Granary, , You store the grain. The mice hear about it.
membrane B | membrane, Thick membrane, Every hit is 1 smaller, Skin before there was anybody to wear it. | fur, Fur, Winter and the ice count it three times, Warmth stays in. Opinions stay out. | houses, Houses, 2 more people with every age, Skin but for everybody at once.
spore B | spore, Spore, Eaten: it goes back to your deck whole, It can wait. It is extremely good at waiting. | shell, Shell, On the back: takes 3 more off each hit on the cell, A house you can’t be late for. | walls, Walls, No thief and no lodger gets in, Keeps them out or you in. Views differ.`;
export const FAM = {}, KINDS = {};
for (const line of LINES.trim().split('\n')) { const [head, ...faces] = line.split(' | '), [f, s] = head.split(' '); FAM[f] = faces.map((x) => x.split(', ')[0]).concat(s);
  faces.forEach((x, l) => { const [k, n, t, ...rest] = x.split(', '); KINDS[k] = { n, l, s, f, t, line: rest.join(', ') }; }); }
KINDS.gene.n = 'Snippet'; KINDS.lodger = { n: 'Lodger', l: 0, s: 'N', f: 'lodger', t: '', line: 'It says it is only for the night.' }; KINDS.virus = { n: 'Virus', l: 0, s: 'N', f: 'virus', t: '', line: 'It came for a visit.' };
export const FAMS = Object.keys(FAM), SPECIAL = FAMS.filter((f) => !Object.values(PLAIN).includes(f)), isPlain = (f) => Object.values(PLAIN).includes(f);
export const face = (f, layer) => FAM[f]?.[layer] || f, signOf = (f) => FAM[f]?.[3] || 'N';

// What two families make. It is the same in all three games: what a bubble and an enzyme are in the cell, skin and jaws are on the body.
export const pair = (a, b) => [a, b].sort().join('+');
const MAKES = { starch: 'enzyme+bubble, chloroplast+bubble, enzyme+spore', mito: 'starch+flagellum, starch+cilia, starch+nucleus', chloroplast: 'mito+receptor, mito+gene, starch+receptor',
  flagellum: 'fibre+enzyme, fibre+mito', cilia: 'fibre+fibre, flagellum+flagellum, fibre+membrane, flagellum+bubble', receptor: 'gene+enzyme, gene+membrane, gene+cilia', nucleus: 'gene+bubble, gene+spore, receptor+receptor',
  membrane: 'bubble+bubble, bubble+fibre, membrane+enzyme', spore: 'membrane+membrane, nucleus+membrane, starch+membrane, nucleus+bubble' };
export const MIX = {}; for (const [k, l] of Object.entries(MAKES)) for (const p of l.split(', ')) MIX[pair(...p.split('+'))] = k;
export const mixOf = (a, b) => (FAM[a] && FAM[b] ? MIX[pair(a, b)] || null : null);

// ── actions of the cell: a card goes in, works every turn, and is used up ──
export const ACTS = {
  eat: { n: 'Eat', s: 'F', at: 4, t: (n) => `Gives ${n} food every turn, and less each time` },
  guard: { n: 'Guard', s: 'B', at: 7, t: (n) => `Takes ${n} off the first hit every turn, and less each time` },
  drift: { n: 'Drift', s: 'T', at: 10, t: (n) => `Whoever is ${n} or less comes no closer. Something may float by` },
  copy: { n: 'Copy', s: 'C', at: 13, t: (n) => `Every turn, a copy of your strongest part goes into the deck, up to ${n}` } };

// ── out there ──
export const VISITORS = { hungry: ['Something hungry', 'Hungry'], quick: ['Something quick', 'Quick'], giant: ['Something enormous', 'Enormous'], many: ['A swarm', 'A swarm'], cold: ['The ice', 'The ice'], air: ['Bad air', 'Bad air'], comet: ['The comet', 'The comet'],
  numb: ['Something numbing', 'Numbing'], lodger: ['A lodger', 'A lodger'], thief: ['A thief', 'A thief'], virus: ['A virus', 'A virus'], rays: ['Soot and hard light', 'Soot'] };
// The sign that helps against each of them, and what helps about it. It adds to the number of the card
export const HELPS = { hungry: ['B', 'Teeth don’t like skin'], quick: ['F', 'Something with teeth catches it'], giant: ['C', 'It is large, and easy to talk to'], many: ['F', 'They are only here for the food'], cold: ['F', 'Something to burn'], air: ['C', 'Somebody has to learn to breathe it'], comet: ['B', 'Close everything, and wait'],
  numb: ['T', 'It can’t numb who has left'], lodger: ['C', 'Read it the house rules'], thief: ['T', 'Run after it'], virus: ['B', 'Keep the door shut'], rays: ['C', 'Somebody has to mend the letters'],
  river: ['T', 'Whoever rows gets there'], iron: ['F', 'It wants a fire'], clay: ['B', 'It sticks to skin'], salt: ['C', 'Every signal runs on it'], light: ['F', 'Somebody has to eat it'], pool: ['C', 'It is full of new ideas'], reef: ['B', 'Walls like other walls'], amber: ['T', 'Pull'] };
export const TROUBLE = ['numb', 'lodger', 'thief', 'virus', 'rays'], ENDS = ['cold', 'air', 'comet'];
// What every age brings to the cell by itself. The first is while the cell is alone.
export const BRINGS = [['numb', 'lodger'], ['virus', 'lodger'], ['many', 'thief'], ['rays', 'numb']];
// Good things that turn up, if you put them in your world. Each brings a trouble of your choice.
export const WORLD = {
  river: { n: 'River', short: 'River', t: 'Draw three more cards', line: 'It knows the way.' },
  iron: { n: 'Iron', short: 'Iron', t: 'Your strongest part grows by 4', line: 'Patient stuff. Meets fire later.' },
  clay: { n: 'Clay', short: 'Clay', t: 'Everything in the ring grows by 1', line: 'Sticky, patient, and good at holding hands.' },
  salt: { n: 'Salt', short: 'Salt', t: 'Everybody out there loses 4', line: 'Every nerve you have runs on it.' },
  light: { n: 'Good light', short: 'Good light', t: '6 food, and 4 more for each Food part', line: 'Somebody left the sun on.' },
  pool: { n: 'Tide pool', short: 'Tide pool', t: 'A special card, 2 stronger, joins your hand', line: 'Twice a day, everything starts again.' },
  reef: { n: 'Reef', short: 'Reef', t: 'All cards in your deck grow by 1', line: 'A city, before there were citizens.' },
  amber: { n: 'Amber', short: 'Amber', t: 'A copy of your strongest card joins the deck', line: 'Do not clone anything.' } };
export const TROUBLES = { numb: 'Numbing', lodger: 'A lodger', thief: 'A thief', virus: 'A virus', giant: 'Enormous' };

// ── the animal ──
export const PLACES = { head: 'Head', back: 'Back', belly: 'Belly', legs: 'Legs' }, ON = Object.keys(PLACES);
// What the world asks: one place, one number, and one sign that counts double. pic: which drawing
export const ASKS = { other: { n: 'A rival', at: ['head', 'legs'], s: 'F', pic: 'rival' }, night: { n: 'Night', at: ['head'], s: 'C', pic: 'night' }, winter: { n: 'Winter', at: ['back'], s: 'B', pic: 'winter' }, river: { n: 'A river', at: ['legs'], s: 'T', pic: 'river' }, lean: { n: 'Drought', at: ['belly'], s: 'F', pic: 'lean' },
  ice: { n: 'The ice', at: ['back'], s: 'B', pic: 'cold', end: 1 }, air: { n: 'Bad air', at: ['belly'], s: 'C', pic: 'air', end: 1 }, comet: { n: 'The comet', at: ['legs'], s: 'T', pic: 'comet', end: 1 } };
export const WAYS = {
  hunter: { n: 'Hunter', s: 'F', t: 'Meets others. Win, and there is meat', line: 'Leans forward, even asleep.', genus: 'Rapax', as: 'a hunter', asks: ['other', 'other', 'night', 'winter', 'river', 'lean'] },
  swarm: { n: 'Swarm', s: 'T', t: 'Two more young to choose from', line: 'One of them is probably in charge.', genus: 'Copiosus', as: 'a swarm', asks: ['lean', 'lean', 'other', 'night', 'winter', 'river'] },
  herd: { n: 'Herd', s: 'C', t: 'You choose between two roads, and both ask 2 less', line: 'Agrees with itself, eventually.', genus: 'Gregarius', as: 'a herd', asks: ['river', 'river', 'winter', 'other', 'lean', 'night'] },
  rooted: { n: 'Rooted', s: 'B', t: 'What stays on the body grows twice as fast', line: 'Has never missed an appointment.', genus: 'Radicans', as: 'something rooted', asks: ['winter', 'winter', 'lean', 'night', 'river', 'lean'] } };

// ── the town ──
export const PATHS = {
  farmers: { n: 'Farmers', icon: 'farming', needs: ['gut', 'jaws', 'teeth'], t: 'Whoever feeds, feeds 1 more', line: 'Up early, and not quiet about it.' },
  builders: { n: 'Builders', icon: 'houses', needs: ['shell', 'fur', 'skin'], t: 'Every work has room for 2 more', line: 'It will be finished by autumn.' },
  travellers: { n: 'Travellers', icon: 'wheel', needs: ['longlegs', 'fins', 'wings'], t: 'Whoever carries, carries 1 more', line: 'Home is wherever the soup is.' },
  storytellers: { n: 'Storytellers', icon: 'stories', needs: ['song', 'eyes', 'brain'], t: 'Whoever thinks has 1 idea more', line: 'It was this big, and it had wings.' },
  warriors: { n: 'Warriors', icon: 'walls', needs: ['claws', 'jaws', 'teeth'], t: 'Every hit on the cell is 3 smaller', line: 'They started it. Everybody says so.' },
  muddlers: { n: 'Muddlers', icon: 'laws', needs: [], t: '3 more people, and no plan', line: 'It has worked so far.' } };
// Ideas: each changes a rule in all three games, and each brings trouble of its own. e: how far the town must have come
export const IDEAS = {
  cooking: { n: 'Cooking', s: 'F', e: 0, icon: 'cooking', cell: 'Food parts make double', body: 'Eats a quarter less', town: 'Whoever feeds, feeds 1 more', bad: 'virus', why: 'Cattle bring measles' },
  farming: { n: 'Farming', s: 'F', e: 0, icon: 'farming', cell: 'Every empty place makes 2 food', body: 'Every young one is 1 stronger', town: '2 more people with every age', bad: 'many', why: 'Full barns bring swarms' },
  writing: { n: 'Writing', s: 'C', e: 0, icon: 'stories', cell: 'You draw one card more', body: 'One more young to choose from', town: 'New ideas cost 4 less', bad: 'thief', why: 'Letters bring thieves' },
  walls: { n: 'Walls', s: 'B', e: 0, icon: 'walls', cell: 'Every hit is 2 smaller', body: 'The back helps with everything, by half', town: 'Whoever cleans, cleans 1 more', bad: 'many', why: 'Crowded towns bring swarms' },
  wheel: { n: 'The wheel', s: 'T', e: 0, icon: 'wheel', cell: 'A new hand costs half', body: 'Its legs are asked 3 less', town: 'Every work has room for 2 more', bad: 'thief', why: 'Roads work both ways' },
  medicine: { n: 'Medicine', s: 'C', e: 1, icon: 'medicine', lock: 1, cell: 'What moved in is gone after a generation', body: 'Survives one more bad generation', town: '3 more people', bad: 'tough', why: 'What survives medicine is 2 stronger' },
  sails: { n: 'Sails', s: 'T', e: 1, icon: 'sails', cell: 'Every sign in the ring makes 2 food', body: 'You choose between two roads', town: 'Whoever carries, carries 1 more', bad: 'lodger', why: 'Somebody always travels along' },
  laws: { n: 'Laws', s: 'B', e: 1, icon: 'laws', lock: 1, cell: 'No part stops listening', body: 'When it falls, the town stands', town: '2 less smoke in every generation', bad: 'lodger', why: 'Somebody always finds the loophole' },
  printing: { n: 'Printing', s: 'C', e: 1, icon: 'printing', lock: 1, cell: 'A copy stays when a part goes up', body: 'A copy stays when a part goes up', town: 'Whoever thinks has 1 idea more', bad: 'virus', why: 'What is copied can be copied wrong' },
  telescope: { n: 'The telescope', s: 'C', e: 1, icon: 'telescope', lock: 1, cell: 'What turns up takes a turn longer', body: 'Night asks half', town: 'You choose between four ideas', bad: 'numb', why: 'Nobody looks down any more' },
  steam: { n: 'Steam', s: 'F', e: 2, icon: 'steam', lock: 1, cell: 'One new hand a turn is free', body: 'A river asks 6 less', town: 'All work counts double. So does its smoke', bad: 'rays', why: 'Soot turns parts against you' },
  computer: { n: 'The computer', s: 'C', e: 2, icon: 'computer', lock: 1, cell: 'Every card you draw is 1 stronger', body: 'Answers with 3 more', town: 'Ideas cost a quarter less', bad: 'virus', why: 'That kind of virus, too' },
  geneedit: { n: 'Gene editing', s: 'C', e: 2, icon: 'geneedit', lock: 1, cell: 'Mixing adds 3 more', body: 'A young one keeps all of what was there', town: 'Nobody new gets in from outside', bad: 'rays', why: 'You cut in the wrong place once' } };
export const STAR = { id: 'star', n: 'The singularity', icon: 'star', after: 5 };

// ── where a life begins ──
export const WATERS = {
  sea: { at: 'in the open sea', n: 'Open sea', icon: 'river', line: 'Water, in every direction.', t: 'No rule of its own.' },
  vents: { at: 'in a vent field', n: 'Vent field', icon: 'fire', line: 'Boiling, poisonous, and the best address in town.', t: 'Every Food part makes 2 more, but a quarter of the food you keep is lost with every generation.' },
  pond: { at: 'in a crowded pond', n: 'Crowded pond', icon: 'many', line: 'Everybody is somebody’s lunch.', t: 'There is always one more out there, and whoever you beat leaves a card as strong as they were.' },
  tide: { at: 'on a tidal flat', n: 'Tidal flat', icon: 'pool', line: 'Twice a day, the sea forgets about you.', t: 'Every other turn you draw two cards more, and in between one less.' },
  salt: { at: 'in a salt lake', n: 'Salt lake', icon: 'salt', line: 'Few neighbours. Excellent storage.', t: 'What stays in the ring grows twice as fast, but the cell has one place less.' },
  ice: { at: 'under the ice', n: 'Under the ice', icon: 'cold', line: 'So quiet you can hear yourself divide.', t: 'What turns up is 1.25 times as strong, and so is every card that goes up.' },
  mud: { at: 'on a mudbank', n: 'Mudbank', icon: 'clay', line: 'Some say it all began in mud. The mud agrees.', t: 'Mixing adds 3 more, but the cell has one place less.' },
  deep: { at: 'in the dark deep', n: 'Dark deep', icon: 'night', line: 'No light, no calendar, no two alike.', t: 'Every different kind in the ring makes 2 food. Links make half.' },
  rain: { at: 'in a rain pool', n: 'Rain pool', icon: 'winter', line: 'Gone by Thursday.', t: 'After every generation all your cards grow by 1, and everybody out there grows twice as fast.' } };

export const EPITHETS = { jaws: 'mordax', gut: 'edax', wings: 'volans', teeth: 'dentatus', claws: 'unguis', longlegs: 'longipes', fins: 'natans', song: 'cantans', eyes: 'videns', brain: 'anxius', skin: 'mollis', fur: 'hirsutus', shell: 'testudo' };
