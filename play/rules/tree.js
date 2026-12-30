// The three unlock trees. Every node adds to a number the rules read (small), unlocks a card (card) or changes a rule (key).
//
// One line per node:  number  name | icon | levels | effect | from | flags
//   effect  stat amount      adds that much per level, see STATS
//           card kind        the kind can go in your own deck
//           world thing      the thing can go in your world
//           key rule         a rule of its own, see KEYS
//   from    a, b:3           opens when node a has one level, or b has three. Another branch is written T4:2. Nothing: open from the start
//   flags   or=5             buying this shuts node 5 · pay=ideas  another layer's currency · goal=id · x2  twice the price
import { KINDS, WORLD, SUITS, isPlain } from './cards.js?v=aa88849';

const per = { F: 'Food', T: 'Thread', C: 'Code', B: 'Bag' }, more = (n, t) => `${n} more ${t}${n === 1 ? '' : 's'}`;
export const STATS = {
  energy: (n) => `You begin with ${n} more energy`,
  earn0: (n) => `The cell earns ${n}% more`,
  kin0: (n) => `Chains in the cell count ${n} more`, kin1: (n) => `Chains on the body count ${n} more`, kin2: (n) => `Chains in the society count ${n} more`,
  cheap0: (n) => `Cell draws cost ${n}% less`, cheap1: (n) => `Creature draws cost ${n}% less`, cheap2: (n) => `Society draws cost ${n}% less`,
  step: (n) => `Prices climb ${n}% less from draw to draw`, dear: (n) => `Prices climb ${n}% less from age to age`,
  eat: (n) => `Eating and burning give ${n}% more`,
  copy: (n) => `Copies arrive with +${n}`,
  drift: (n) => `The world draws from ${more(n, 'card')}, and takes the best`,
  dots0: (n) => `Parts in the cell start with ${n} dot${n === 1 ? '' : 's'}`, dots1: (n) => `Parts on the body start with ${n} dot${n === 1 ? '' : 's'}`, dots2: (n) => `Parts in the society start with ${n} dot${n === 1 ? '' : 's'}`,
  deed: (n) => `Cards at work lose a ${['third', 'quarter', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'][n] || `${3 + n}th`} of their number at a time, not a third`,
  merge: (n) => `Ordinary combining gives ${n} more`, combo: (n) => `Special pairs arrive with +${n}`,
  force0: (n) => `+${n} in encounters of the cell`, force1: (n) => `+${n} in encounters of the body`, force2: (n) => `+${n} in encounters of the society`,
  help: (n) => `The right suit counts ${n} more in encounters`, win: (n) => `A close win gives ${n} more`, close: (n) => `A win by up to ${2 + n} still counts as close`,
  wear: (n) => `Wearing something down takes off ${n} more`,
  fed: (n) => `The winner gains ${n} more for each card you fed`,
  gift: (n) => `Gifts arrive with +${n}`, prize: (n) => `Every win gives ${n}% more energy`,
  genes: (n) => `${n}% more genes`, instincts: (n) => `${n}% more instincts`, ideas: (n) => `${n}% more ideas`,
  need1: (n) => `A creature needs ${n}% less`, need2: (n) => `A society needs ${n}% less`, need3: (n) => `The singularity needs ${n}% less`,
  ups0: (n) => `${1 + n} parts of the cell go up for nothing each turn`, ups1: (n) => `${1 + n} parts of the body go up for nothing each turn`, ups2: (n) => `${1 + n} parts of the society go up for nothing each turn`,
  up0: (n) => `Cards going up from the cell get +${n}`, up1: (n) => `Cards going up from the body get +${n}`, up2: (n) => `Ideas count ${n} more towards the singularity`,
  ground: (n) => `Ground arrives with +${n}`, lay: (n) => `Cards laid on the ground count ${n} more`,
  mild: (n) => `Things out there grow ${n}% less from age to age`, hungry: (n) => `Hungry things take ${n}% less`,
  first: (n) => `The first card you place each turn gets +${n}`, settle: (n) => `Each dot earns ${n} more in the cell`,
  share1: (n) => `The body adds ${n}% more`, share2: (n) => `The society adds ${n}% more`,
  seed1: (n) => `${n} card${n === 1 ? '' : 's'} of your choice wait${n === 1 ? 's' : ''} in the creature deck`, seed2: (n) => `${n} card${n === 1 ? '' : 's'} of your choice wait${n === 1 ? 's' : ''} in the society deck`,
  ahead: (n) => `A run begins with ${n}% of the way to a creature`, ahead2: (n) => `A creature wakes with ${n}% of the way to a society`, grown: (n) => `A run begins with ${n} more ${n > 1 ? 'parts' : 'part'} in place, if there is room`,
  wake: (n) => `Everything that waits in the creature deck gets +${n}`, wake2: (n) => `Everything that waits in the society deck gets +${n}`,
  fossil: (n) => `Each kind of fossil gives ${n}% more of all you keep`, burden: (n) => `${n} burden${n === 1 ? '' : 's'} leave${n === 1 ? 's' : ''} your decks every age`,
  sell: (n) => `Cards you don’t choose give ${n}% of their number as energy`, keep: (n) => `Energy you keep grows by ${n}%, by a turn’s income at most`,
  hunter: (n) => `Hunters: ${n} more in encounters`, swarm: (n) => `Swarms: the copies are ${n} stronger`, herd: (n) => `Herds: every stranger you win adds ${n}% to everything`, rooted: (n) => `Rooted: each dot earns ${n} more`,
};
for (const s of 'FTCB') {
  STATS['start' + s] = (n) => `${per[s]} in your first deck starts with +${n}`; STATS['new' + s] = (n) => `${per[s]} that reaches the creature deck gets +${n}`; STATS['late' + s] = (n) => `${per[s]} that reaches the society deck gets +${n}`;
  STATS['earn' + s] = (n) => `${per[s]} in the cell earns ${n}% more`; STATS['body' + s] = (n) => `${per[s]} on the body earns ${n}% more`; STATS['town' + s] = (n) => `${per[s]} in the society earns ${n}% more`;
}
export const KEYS = {
  place0: 'The cell gets one more place.', place1: 'The body gets one more place.', place2: 'The society gets one more place.',
  hold: 'Every deck can hold back one more card. It is in your next hand.', free: 'One more cell draw is free every turn.',
  show0: 'Cell draws show one more card.', show1: 'Creature draws show one more card.', show2: 'Society draws show one more card.',
  again: 'One more time every turn, you can put a hand back and draw another, for nothing.',
  fuse: 'Two parts that make nothing new can be joined. The result has both suits and does both things.',
  mutate: 'Copies drift. Every time a deck is shuffled each copy changes by 1 to 3, mostly upwards. Now and then one wakes up as a card for the next layer.',
  bill: 'Once a turn, give a card up for good, for five turns of energy. The world will send you the bill.',
  mature: 'A part with all its dots grows by 1 every third turn.', age: 'Ages last one turn longer.',
  eater: 'Eating and burning give three times as much.', sunny: 'Food in the cell earns double.',
  quicklife: 'Ages are two turns shorter, and you keep 15% more genes.', slowlife: 'Ages last two turns longer, and when one ends, everything in place grows by 1.',
  fresh: 'Oxygen no longer harms the parts beside it.', calm: 'One of the two hungry things leaves the world deck.',
  strangers: 'Strangers stay until you win them over.', edge: 'An easy win no longer makes a card weaker.',
  chooseway: 'You choose your creature’s way of life freely.', choosepath: 'You choose your society’s path freely.', twoways: 'A creature lives by two ways of life at once.',
  immune: 'Cell cards can take part in encounters of the body.', infect: 'Every win of the body brings a stray bacterium to the cell deck.',
  loot: 'Something you have fed leaves three of its cards. You choose one.',
  warm: 'The body adds twice as much, and draws cost a quarter more.', coldblood: 'All draws cost 30% less.',
  big: 'The body has one place less, and its parts earn twice as much.', small: 'The body has two more places, and its cards count 2 less in encounters.',
  reflex: 'The cell can play its free draws by itself. You can switch it off.', habit: 'The creature can play its first draw by itself. You can switch it off.',
  routine: 'Habit can play the rest of a turn for you. It never tries anything new, and stops when there is something to choose.',
  bones: 'Your last species can turn up as old bones, with a card of its own.', museum: 'Fossils count double.',
  down: 'A society card can be sent down. The strongest part on the body, or in the cell, grows by half its number.', domestic: 'A visitor you win over with a society card joins the body’s deck as well.',
  open: 'Strangers turn up twice as often, and bring cards with +6.', closed: 'Weather can no longer reach you, and what society has in place earns 30% more.',
  patent: 'You keep 30% more ideas.', commons: 'Society draws cost half, and show one more card.',
  both: 'Both sides of every either-or can be yours.', outside: 'Something outside looks back. This is as far as the game goes, for now.',
  recall: 'Parts that are swapped out come back 2 stronger.',
};

const CELL = [['F', 'Appetite', 'F', `
1 Amylase | enzyme | 3 | startF 1
2 Lipase | enzyme | 5 | earnF 12 | 1:2
3 Engulf | | | card engulf | 1:2
4 Hunger | hungry | 5 | eat 15 | 2:2
5 Starch | | | card starch | 2:3
6 Packed lunch | vacuole | 5 | energy 8 | 1:1
7 Pepsin | enzyme | 3 | startF 1 | 4:2
8 Second helping | engulf | | key eater | 4:3 | or=9
9 Sunbathing | light | | key sunny | 4:3 | or=8
10 Lysosome | | | card lysosome | 7:2
11 Trypsin | lysosome | 5 | earnF 20 | 7:3
12 Table manners | enzyme | 4 | hungry 5 | 6:3
13 Mitochondrion | | | card mito | 11:2 | goal=mito
14 Krebs cycle | mito | 5 | earnF 30 | 11:3, 13
15 Chloroplast | | | card chloroplast | 9, 13 | goal=green
16 Waste not | waste | | key bill | 12:3
17 Combustion | breather | 10 | earn0 10 | 14:2`],
['T', 'Movement', 'T', `
1 Actin | fibre | 3 | startT 1
2 Tubulin | fibre | 5 | earnT 12 | 1:2
3 Flagellum | | | card flagellum | 1:2
4 Drifting | river | 2 | drift 1 | 2:2
5 False foot | | | card foot | 2:3
6 Kinesin | legs | 5 | cheap0 4 | 1:1
7 Dynein | fibre | 3 | startT 1 | 5, 2:4
8 River | | | world river | 4, 6:3
9 Early riser | light | | key free | 6:3
10 Spindle | | | card spindle | 7:2
11 Motor proteins | flagellum | 5 | earnT 20 | 7:3
12 Coasting | cilia | 5 | step 3 | 9
13 Cilia | | | card cilia | 11:3
14 Skeleton | | | card skeleton | 10, 11:3
15 Look again | eyes | | key again | 12:2
16 Tailwind | sails | 5 | earnT 30 | 13, 14
17 Up before the sun | light | | key free | 12:4, 15 | x2`],
['C', 'Inheritance', 'C', `
1 Base pairs | gene | 3 | startC 1
2 Codons | gene | 5 | earnC 12 | 1:2
3 Ribosome | | | card ribosome | 1:2
4 Proofreading | gene | 4 | copy 1 | 2:2
5 Plasmid | | | card plasmid | 2:3
6 Reading aloud | ribosome | 2 | first 1 | 3, 4:2
7 Introns | gene | 3 | startC 1 | 4:2
8 A fourth letter | memory | | key show0 | 5, 6
9 Tide pool | | | world pool | 6:2
10 Receptor | | | card receptor | 8
11 Splicing | plasmid | 5 | earnC 20 | 7:3
12 Copies drift | virus | | key mutate | 7:3, 11:2
13 Nucleus | | | card nucleus | 11:3
14 Hybrid vigour | stray | | key fuse | 12, 13
15 Quiet virus | | | card quiet | 12 | goal=quiet
16 Non-coding region | gene | 5 | earnC 30 | 13, 11:4
17 Good library | nucleus | 4 | combo 1 | 8`],
['B', 'Membranes', 'B', `
1 Lipids | bubble | 3 | startB 1
2 Bilayer | membrane | 5 | earnB 12 | 1:2
3 Vacuole | | | card vacuole | 1:2
4 Hold one back | | | key hold | 2:1
5 Thick membrane | | | card membrane | 2:3
6 Cholesterol | bubble | 4 | hungry 5 | 1:3
7 Channels | pump | 3 | startB 1 | 2:4, 5
8 Reserves | vacuole | 3 | keep 5 | 4
9 Slime | | | card slime | 6:2
10 Pump | | | card pump | 7:2
11 Osmosis | pump | 5 | earnB 20 | 7:3
12 Iron | | | world iron | 6:3
13 Spore | | | card spore | 9, 11:2
14 Hold two back | | | key hold | 8:2 | x2
15 Clay | | | world clay | 12, 9
16 Turgor | vacuole | 5 | earnB 30 | 11:4, 13
17 Fresh air | oxygen | | key fresh | 10`],
['W', 'The workshop', '', `
1 Self-assembly | spindle | 3 | grown 1
2 Room for one more | bubble | | key place0 | 1:1
3 Settling in | vacuole | 3 | dots0 1 | 2
4 Good stock | gene | 5 | earn0 10 | 1:2, 2
5 Folding | skeleton | 2 | merge 1 | 3:1
6 Practice | flagellum | 3 | deed 1 | 3:2
7 Kinship | cilia | | stat | 4:3 | kin0 1
8 A third room | bubble | | key place0 | 7, 5:2
9 Deep roots | spindle | 3 | settle 1 | 6:2
10 Quick life | flagellum | | key quicklife | 9 | or=11
11 Slow life | spore | | key slowlife | 9 | or=10
12 Maturity | vacuole | | key mature | 9:3
13 Division of labour | cilia | 10 | earn0 10 | 8, 7
14 Kinship again | cilia | | stat | 13:4 | kin0 1
15 A fourth room | bubble | | key place0 | 14, 12 | x2 pay=instincts
16 Long afternoons | light | | key age | 10, 11, 12`],
['O', 'Out there', '', `
1 Curiosity | receptor | 3 | force0 1
2 Hospitality | stranger | 3 | gift 1 | 1:1
3 Taste | engulf | 2 | help 1 | 1:2
4 Finders | stray | 5 | prize 20 | 2:2
5 Narrow escapes | quick | 2 | win 1 | 3
6 Never lazy | flagellum | | key edge | 5
7 Overfeeding | hungry | 3 | fed 1 | 3:2
8 Rob the dead | bones | | key loot | 7:2 | goal=munch
9 Fair warning | receptor | 5 | mild 4 | 4:2
10 One mouth fewer | hungry | | key calm | 9:3
11 A longer goodbye | stranger | | key strangers | 2:3, 4:3
12 Close enough | quick | 2 | close 1 | 6, 5:2
13 Blunt force | slime | 5 | wear 1 | 1:3
14 Salt | | | world salt | 13:3
15 Good light | | | world light | 11
16 Solid ground | iron | 4 | ground 1 | 14, 15
17 Thicker skin | slime | 5 | force0 1 | 12, 13:4`],
['U', 'Upwards', '', `
1 Cooperation | cilia | 5 | genes 10
2 Sticking together | slime | 5 | need1 2 | 1:1
3 Signals | receptor | 3 | up0 1 | 1:2
4 A good word | gene | 5 | genes 12 | 1:3
5 A head start | flagellum | 4 | ahead 2 | 2:3
6 Colonies | lysosome | 3 | seed1 1 | 3, 2:2
7 Germ line | spindle | 5 | genes 15 | 4:3
8 Shared work | cilia | 5 | need1 2 | 5:2
9 Organisers | nucleus | 3 | wake 1 | 6:2
10 Instinct for it | nerves | 5 | instincts 10 | 9 | pay=instincts
11 Many small steps | legs | 10 | genes 10 | 7:3
12 Well begun | flagellum | 4 | ahead 2 | 8:3 | pay=instincts
13 Embryo | eggs | 1 | ups0 1 | 9:2, 3:3
14 Reflexes | nerves | | key reflex | 5, 4:3 | pay=instincts at=5
15 An idea of itself | brain | 5 | ideas 10 | 10:3 | pay=ideas
16 Old and well read | nucleus | 10 | genes 20 | 11:5 | pay=ideas`]];

const CREATURE = [['F', 'Teeth and claws', 'F', `
1 Enamel | teeth | 3 | newF 1
2 Bite | jaws | 5 | bodyF 12 | 1:2
3 Sharp corners | claws | 4 | force1 1 | 1:1
4 Jaws | | | card jaws | 2:2
5 Claws | | | card claws | 3:2
6 Canines | teeth | 3 | newF 1 | 4, 2:4
7 Second wind | stamina | 5 | prize 25 | 3:3
8 Gut | | | card gut | 6:2
9 Venom | | | card venom | 5, 7:2
10 Chewing | teeth | 5 | bodyF 20 | 6:3
11 Hunter’s patience | hunter | 4 | hunter 1 | 7:3 | goal=hunter
12 Stamina | | | card stamina | 8, 10:2
13 Worthy opponents | hungry | 3 | fed 1 | 9, 11
14 Raw meat | jaws | 5 | bodyF 30 | 10:4
15 A bite to share | stray | | key infect | 9
16 Warm blood | stamina | | key warm | 12 | or=17
17 Cold blood | tail | | key coldblood | 12 | or=16
18 Apex | jaws | 10 | share1 6 | 14, 13:2`],
['T', 'Limbs', 'T', `
1 Joints | legs | 3 | newT 1
2 Stride | longlegs | 5 | bodyT 12 | 1:2
3 Warming up | legs | 5 | cheap1 4 | 1:1
4 Long legs | | | card longlegs | 2:2
5 Fins | | | card fins | 3:2
6 Tendons | legs | 3 | newT 1 | 4, 2:4
7 Shortcuts | roads | 5 | step 3 | 3:3
8 Tail | | | card tail | 5, 6:2
9 Something to hold | tail | | key hold | 7:2
10 Gallop | longlegs | 5 | bodyT 20 | 6:3
11 Many hands | swarm | 4 | swarm 1 | 7:3 | goal=swarm
12 Wings | | | card wings | 8, 10:3 | goal=wings
13 Migration | wings | 3 | drift 1 | 5, 8
14 Thermals | wings | 5 | bodyT 30 | 12, 10:4
15 Reef | | | world reef | 5
16 One draw ahead | light | | key free | 9, 13:2 | x2
17 Tireless | stamina | 5 | dear 3 | 7:4, 11:2`],
['C', 'Nerves', 'C', `
1 Synapses | nerves | 3 | newC 1
2 Startle | nerves | 5 | bodyC 12 | 1:2
3 Eyes | | | card eyes | 1:2
4 Memory | | | card memory | 2:2
5 Ears | | | card ears | 3
6 Myelin | nerves | 3 | newC 1 | 4, 2:4
7 A fifth glance | eyes | | key show1 | 4
8 Song | | | card song | 5, 6:2
9 Learning | memory | 2 | first 1 | 7
10 Insight | brain | 5 | bodyC 20 | 6:3
11 Somebody awake | herd | 4 | herd 2 | 8 | goal=herd
12 Brain | | | card brain | 10:3 | goal=brain
13 Nightlife | | | card nightlife | 5, 8
14 Dreams | nightlife | 5 | bodyC 30 | 12, 10:4
15 Habits | memory | | key habit | 9, 6:2 | at=9
16 Copies of copies | gene | 3 | copy 1 | 9
17 Second thoughts | brain | | key hold | 14:2, 15 | pay=ideas`],
['B', 'Hide', 'B', `
1 Keratin | skin | 3 | newB 1
2 Layers | fur | 5 | bodyB 12 | 1:2
3 Fur | | | card fur | 1:2
4 Fat | | | card fat | 2:2
5 Winter stores | fat | 5 | energy 25 | 1:1
6 Scales | shell | 3 | newB 1 | 3, 2:4
7 Shell | | | card shell | 6:2
8 Eggs | | | card eggs | 4, 6:2
9 Hibernation | burrow | 3 | keep 5 | 5:3
10 Hide | skin | 5 | bodyB 20 | 6:3
11 Deep rooted | rooted | 4 | rooted 1 | 9 | goal=rooted
12 Burrow | | | card burrow | 7, 9:2
13 Placenta | | | card placenta | 8, 10:3 | goal=placenta
14 Blubber | fat | 5 | bodyB 30 | 10:4
15 White blood cells | slime | | key immune | 7, 13
16 Healing | wound | 2 | burden 1 | 8
17 Mild winters | fur | 5 | mild 4 | 12, 14`],
['G', 'Growth', '', `
1 Growing up | eggs | 5 | share1 6
2 One more limb | legs | | key place1 | 1:2
3 What the egg knew | eggs | 3 | seed1 1 | 1:1
4 Early days | eggs | 3 | dots1 1 | 2
5 Birth weight | fat | 3 | wake 1 | 3:2
6 Family likeness | herd | | stat | 4 | kin1 1
7 Another limb | legs | | key place1 | 6, 4:3
8 Big | giant | | key big | 7 | or=9
9 Small | many | | key small | 7 | or=8
10 Proportion | skeleton | 5 | share1 10 | 4:2, 1:4
11 Well fed | gut | 5 | eat 20 | 5
12 Quick birth | eggs | 4 | need1 2 | 3:3, 5
13 A tail too many | tail | | key place1 | 8, 9 | x2 pay=ideas
14 Symmetry | wings | 2 | merge 1 | 6
15 Family traits | herd | | stat | 7, 14 | kin1 1
16 Room below | cilia | | key place0 | 10:3 | x2
17 Bulk | giant | 10 | share1 8 | 10:4, 15`],
['K', 'Kin and kind', '', `
1 Imprinting | nerves | 5 | instincts 10
2 Company | herd | 4 | gift 1 | 1:1
3 Handing down | eggs | 3 | up1 1 | 1:2
4 Fossil record | fossil | 4 | fossil 1 | 1:2
5 Pecking order | claws | 5 | instincts 12 | 1:4
6 Old bones | bones | | key bones | 4
7 Teaching the young | memory | 5 | need2 3 | 3
8 Free to choose | hunter | | key chooseway | 5:2
9 Amber | | | world amber | 6
10 Museum pieces | bones | | key museum | 4:4, 6 | goal=shelf
11 Gathering | herd | 5 | instincts 15 | 5:3
12 Long childhood | eggs | 5 | need2 3 | 7:3
13 Two ways to live | swarm | | key twoways | 8, 11:3 | x2 goal=ways
14 What the cells remember | gene | 10 | genes 12 | 5:3
15 Grandparents | memory | 1 | ups1 1 | 3:3, 12
16 The first idea | idea | 5 | ideas 12 | 12:2 | pay=ideas
17 Instinct | brain | 10 | instincts 12 | 11:3`]];

const SOCIETY = [['F', 'Hearth', 'F', `
1 Embers | fire | 3 | lateF 1
2 Hearth | fire | 5 | townF 12 | 1:2
3 Cooking | | | card cooking | 1:2
4 Farming | | | card farming | 2:2
5 Seconds | cooking | 5 | eat 25 | 3
6 Charcoal | fire | 3 | lateF 1 | 4, 2:4
7 Crop rotation | farming | 5 | earnF 40 | 4
8 Mine | | | card mine | 6:2
9 Harvest home | farming | 5 | energy 80 | 5:2
10 Furnace | mine | 5 | townF 20 | 6:3
11 Good soil | clay | 4 | ground 1 | 7:2, 8
12 Steam engine | | | card steam | 8, 10:3 | goal=steam
13 Bellows | steam | 5 | townF 30 | 12, 10:4
14 Leftover night | cooking | | key again | 9:3
15 Compost | waste | 3 | lay 1 | 11
16 The grid | steam | 10 | share2 8 | 13:2`],
['T', 'Roads', 'T', `
1 Footpaths | roads | 3 | lateT 1
2 Milestones | roads | 5 | townT 12 | 1:2
3 Wheel | | | card wheel | 1:2
4 Market | | | card market | 2:2
5 Haggling | market | 5 | sell 10 | 4
6 Paving | roads | 3 | lateT 1 | 3, 2:4
7 Tolls | roads | 5 | cheap2 4 | 3
8 Post | | | card post | 6:2
9 Sails | | | card sails | 4, 6:2 | goal=sails
10 Bridges | roads | 5 | townT 20 | 6:3
11 Timetables | post | 5 | step 3 | 7:3
12 Trade winds | sails | 3 | drift 1 | 9
13 Open borders | stranger | | key open | 12 | or=14
14 Closed borders | walls | | key closed | 12 | or=13
15 Express | wheel | 5 | townT 30 | 10:4
16 On top of the pile | post | | key recall | 8
17 Rush hour | wheel | 5 | dear 3 | 11:3, 15`],
['C', 'Letters', 'C', `
1 Gossip | stories | 3 | lateC 1
2 Handwriting | writing | 5 | townC 12 | 1:2
3 Writing | | | card writing | 1:2
4 Medicine | | | card medicine | 2:2
5 Footnotes | writing | | key show2 | 3
6 Grammar | stories | 3 | lateC 1 | 3, 2:4
7 School | | | card school | 5, 6:2
8 Printing press | | | card printing | 6:3 | goal=printing
9 Spelling | writing | 5 | townC 20 | 6:3
10 Misprints | printing | 3 | copy 1 | 8
11 Telescope | | | card telescope | 7, 9:2
12 Patents | laws | | key patent | 8 | or=13
13 Commons | herd | | key commons | 8 | or=12
14 Computer | | | card computer | 11, 9:4 | goal=computer
15 Peer review | school | 3 | combo 1 | 7
16 Search | computer | | key show2 | 14
17 Encyclopedia | writing | 5 | townC 30 | 9:4, 14`],
['B', 'Walls', 'B', `
1 Doors | houses | 3 | lateB 1
2 Bricks | houses | 5 | townB 12 | 1:2
3 Granary | | | card granary | 1:2
4 Laws | | | card laws | 2:2
5 Savings | granary | 4 | keep 5 | 3
6 Mortar | houses | 3 | lateB 1 | 4, 2:4
7 Walls | | | card walls | 6:2
8 Watchmen | walls | 5 | force2 1 | 1:1
9 Another street | houses | | key place2 | 2:2
10 Aqueduct | walls | 5 | townB 20 | 6:3
11 Neighbourhoods | laws | | stat | 9, 4 | kin2 1
12 Bank | | | card bank | 5:3, 7 | goal=bank
13 A new quarter | houses | | key place2 | 11, 10:2
14 Night watch | walls | 4 | hungry 5 | 8:3
15 Old town | houses | 3 | dots2 1 | 9
16 Suburbs | houses | | key place2 | 13 | x2
17 Skyline | walls | 5 | townB 30 | 10:4`],
['S', 'Science', '', `
1 Asking why | telescope | 5 | share2 8
2 Dissection | bones | 5 | share1 10 | 1:1
3 Breeding | farming | | key domestic | 2:2
4 Anatomy | skeleton | 5 | force1 1 | 2:2
5 Microscope | receptor | 5 | earn0 20 | 1:2
6 Hygiene | slime | 2 | burden 1 | 5:2
7 Send it down | geneedit | | key down | 4:2, 5:3
8 Antibiotics | | | card antibiotics | 6
9 Vaccine | | | card vaccine | 8
10 Selective breeding | eggs | 3 | wake 2 | 3
11 Yeast | bubble | 4 | grown 1 | 5:3 | pay=genes
12 Gene editing | | | card geneedit | 7, 9 | goal=edit
13 Cell culture | gene | 10 | genes 15 | 5:4 | pay=genes
14 Zoology | herd | 10 | instincts 15 | 4:3 | pay=instincts
15 Better questions | brain | 10 | share2 10 | 7, 1:5
16 Both ways | wings | | key both | 12 | x2
17 Climate control | light | 5 | mild 4 | 8, 6:2`],
['Z', 'Foresight', '', `
1 Calendars | light | 5 | ideas 10
2 Apprentices | school | 3 | seed2 1 | 1:1
3 Head for it | roads | 4 | ahead2 5 | 1:2
4 Heirlooms | granary | 3 | wake2 1 | 2
5 Archives | writing | 5 | ideas 12 | 1:3
6 Forecasts | telescope | 5 | need3 2 | 5:2
7 Crossroads | travellers | | key choosepath | 2:2
8 Institutions | laws | 4 | need2 3 | 3:2
9 Cell to society | cilia | 4 | ahead 2 | 8:2 | pay=genes
10 Big ideas | idea | 1 | ups2 1 | 5:3
11 Think tanks | brain | 5 | ideas 15 | 5:3
12 Long view | telescope | 5 | need3 2 | 6:3
13 Another hour | light | | key age | 11:2
14 Common sense | herd | 5 | up2 3 | 11:3
15 Rehearsal | computer | 5 | need3 3 | 12:3, 10
16 Outside | star | | key outside | 15:3 | goal=end x2
17 Civil service | laws | | key routine | 2:3, 3:2 | at=6`]];

// ── from lines to nodes ──
const PRICE = { base: 2, deep: 1.5, level: { 2: 2.2, 3: 1.8, 4: 1.6, 5: 1.45, 10: 1.32 }, card: 2.2, key: 4 };
export const setPrice = (p) => Object.assign(PRICE, p);
const title = (k) => (KINDS[k] || WORLD[k]).n;
function build(id, name, cur, shape, rows) {
  const nodes = [], pre = id === 'creature' ? 'b' : id[0];
  rows.forEach(([letter, , , text], b) => {
    for (const line of text.trim().split('\n')) {
      const [head, icon, max, effect, from = '', flags = '', extra = ''] = line.split('|').map((x) => x.trim()), [, num, n] = head.match(/^(\d+) (.+)$/), me = `${pre}${letter}${num}`;
      const flag = (f) => flags.match(new RegExp(`${f}=(\\w+)`))?.[1]; let [what, amount] = effect.split(' ');
      const d = { id: me, b, n, icon, max: +max || 1, from: from ? from.split(',').map((x) => { const [r, l] = x.trim().split(':'); return [pre + (/^\d/.test(r) ? letter + r : r), +(l || 1)]; }) : [], or: flag('or') && pre + letter + flag('or'), rank: +(flag('at') || num) - 1, goal: flag('goal'), cur: flag('pay') || cur, times: / ?x2/.test(flags) ? 2 : 1 };
      if (what === 'card') Object.assign(d, { kind: 'card', card: amount, icon: amount, n: title(amount) }); else if (what === 'world') Object.assign(d, { kind: 'card', world: amount, icon: amount, n: title(amount) });
      else if (what === 'key') Object.assign(d, { kind: 'key', key: amount, icon: icon || amount }); else if (what === 'stat') { const [s, a] = (flags.match(/^[a-z]+\d \d/) || [extra])[0].split(' '); Object.assign(d, { kind: 'key', stat: s, amount: +a }); }
      else Object.assign(d, { kind: 'small', stat: what, amount: +amount });
      nodes.push(d);
    } });
    return { id, name, cur, shape, branches: rows.map(([l, n, s]) => ({ id: l, name: n, s })), nodes };
}
export const TREES = [build('cell', 'Cell', 'genes', 'rings', CELL), build('creature', 'Creature', 'instincts', 'branches', CREATURE), build('society', 'Society', 'ideas', 'web', SOCIETY)];
export const NODE = Object.fromEntries(TREES.flatMap((t) => t.nodes.map((n) => [n.id, n])));

export const levelOf = (M, id) => M.lv[id] || 0;
export const priceOf = (n, level) => Math.ceil(PRICE.base * PRICE.deep ** n.rank * (n.kind === 'small' ? (PRICE.level[n.max] || 1.45) ** level : n.kind === 'card' ? PRICE.card : PRICE.key) * n.times);
export const open = (M, n) => (!n.from.length || n.from.some(([p, l]) => levelOf(M, p) >= Math.min(l, NODE[p].max))) && (!n.goal || !!M.goals[n.goal]);
export const shut = (M, n) => !!n.or && levelOf(M, n.or) > 0 && !levelOf(M, n.id) && !hasKey(M, 'both');
export const hasKey = (M, key) => Object.keys(M.lv).some((id) => M.lv[id] && NODE[id]?.key === key);
export function stateOf(M, n) { const l = levelOf(M, n.id); if (l >= n.max) return 'max'; if (shut(M, n)) return 'shut'; if (!open(M, n)) return 'locked'; return M.cur[n.cur] >= priceOf(n, l) ? 'can' : 'poor'; }
// what lies beside a node, in either direction, and whether it is too far off to say what it does: nothing next to it has been bought
export const BESIDE = Object.fromEntries(Object.keys(NODE).map((id) => [id, []])); for (const n of Object.values(NODE)) for (const [p] of n.from) { BESIDE[n.id].push(p); BESIDE[p].push(n.id); }
export const hidden = (M, n) => n.from.length > 0 && stateOf(M, n) === 'locked' && !BESIDE[n.id].some((id) => levelOf(M, id) > 0);
// Forks can be switched: a whole tree can be taken back between runs, for everything it cost.
export const spent = (M, tree) => { const out = {}; for (const n of tree.nodes) for (let i = 0; i < levelOf(M, n.id); i++) out[n.cur] = (out[n.cur] || 0) + priceOf(n, i); return out; };
export function takeBack(M, tree) { for (const [c, n] of Object.entries(spent(M, tree))) M.cur[c] += n; for (const n of tree.nodes) { delete M.lv[n.id]; if (n.world) delete M.world[n.world]; } }
export function buy(M, n, times = 1) { let k = 0; while (k < times && stateOf(M, n) === 'can') { M.cur[n.cur] -= priceOf(n, levelOf(M, n.id)); M.lv[n.id] = levelOf(M, n.id) + 1; k++; } if (k && n.world && M.world[n.world] === undefined) M.world[n.world] = n.world === 'light' ? 'dark' : 'hungry'; return k; }
// All the small steps in one tree that you can pay for, cheapest first. Cards, rules and either-ors are yours to choose. Without `real` it only counts.
export function buySmall(M, tree, real) {
  const N = real ? M : { ...M, cur: { ...M.cur }, lv: { ...M.lv }, world: { ...M.world } }, had = N.cur[tree.cur], small = tree.nodes.filter((n) => n.kind === 'small' && !n.or && n.cur === tree.cur), what = {}; let times = 0;
  for (;;) { let best = null, low = Infinity; for (const n of small) if (stateOf(N, n) === 'can') { const p = priceOf(n, levelOf(N, n.id)); if (p < low) { low = p; best = n; } } if (!best || !buy(N, best)) return { times, what, n: had - N.cur[tree.cur] }; times++; what[best.n] = (what[best.n] || 0) + 1; } }
export function textOf(n, level) {
  if (n.card) return `${title(n.card)} can go in ${KINDS[n.card].l ? `what waits for ${KINDS[n.card].l === 1 ? 'a creature' : 'a society'}` : 'your first deck'}. ${KINDS[n.card].here ? KINDS[n.card].here + '.' : ''}`;
  if (n.world) return `It can turn up in your world. ${WORLD[n.world].t}. ${WORLD[n.world].type === 'Ground' ? 'Treasure brings trouble, and you choose which.' : ''}`.trim();
  if (n.key) return KEYS[n.key]; return level ? STATS[n.stat](+(n.amount * level).toFixed(1)) + '.' : ''; }
// Everything you own, added up: S.stat for numbers, S.key for rules. A rule bought twice counts twice.
export function sumUp(M) { const S = {}; for (const [id, l] of Object.entries(M.lv)) { const n = NODE[id]; if (!n || !l) continue; if (n.stat) S[n.stat] = (S[n.stat] || 0) + n.amount * l; if (n.key) S[n.key] = (S[n.key] || 0) + 1; } return S; }
