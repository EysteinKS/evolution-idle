// The three unlock trees. Every node adds to a number the rules read (small), unlocks a card, a treasure or an idea (card) or changes a rule (key).
//
// One line per node:  number  name | icon | levels | effect | from | flags
//   effect  stat amount      adds that much per level, see STATS
//           card family      the card can go in the deck of this tree's layer
//           world thing      the treasure can go in your world
//           idea name        the idea can come up in a town
//           key rule         a rule of its own, see KEYS
//   from    a, b:3           opens when node a has one level, or b has three. Another branch is written T4:2. Nothing: open from the start
//   flags   or=5             buying this shuts node 5 · pay=ideas  another layer's currency · goal=id · x2  twice the price
import { FAM, KINDS, WORLD, IDEAS, face, signsOf } from './cards.js?v=9d5148a';

const per = { F: 'Food', T: 'Thread', C: 'Code', B: 'Bag' }, s = (n) => (n === 1 ? '' : 's');
export const STATS = {
  food: (n) => `You begin with ${n} more food`, earn0: (n) => `The cell makes ${n}% more food`, kin0: (n) => `Every link makes ${n} more`, cheap0: (n) => `A new hand costs ${n}% less`,
  prize: (n) => `Whoever you beat leaves ${n} more food`, first: (n) => `The first card of a turn counts ${n} more`, force0: (n) => `+${n} against what is out there`, help: (n) => `The sign that helps against somebody counts ${n} more`, win: (n) => `A card that wins grows ${n} more`, cover: (n) => `Every hit on the cell is ${n} smaller`,
  hungry: (n) => `What is out there hits ${n}% less`, mild: (n) => `What is out there grows ${n}% less from turn to turn`, heal: (n) => `Parts heal ${n} more in a generation`, stay: (n) => `What stays in the ring grows ${n} more in a generation`,
  deed: (n) => `Cards at work lose a ${['third', 'quarter', 'fifth', 'sixth', 'seventh', 'eighth'][n] || `${3 + n}th`} of their number at a time, not a third`, copy: (n) => `Copies get +${n}`, combo: (n) => `What you mix gets +${n}`, read: (n) => `A Code part that reads a virus grows ${n} more`,
  gift: (n) => `Treasures and strangers wait ${n} turn${s(n)} longer`, find: (n) => `The chance that somebody means well is ${n}% higher`, gifts: (n) => `The card you choose at the end of an age gets +${n}`,
  genes: (n) => `${n}% more genes`, instincts: (n) => `${n}% more instincts`, ideas: (n) => `${n}% more ideas`,
  need1: (n) => `A creature needs ${n}% less`, need2: (n) => `A society needs ${n}% less`, need3: (n) => `The singularity costs ${n}% less`,
  ups0: (n) => `${1 + n} parts of the cell can go up in every generation`, ups1: (n) => `${1 + n} parts of the body can go up in every age`, up0: (n) => `What goes up from the cell gets +${n}`, up1: (n) => `What goes up from the body gets +${n}`,
  seed1: (n) => `${n} card${s(n)} of your choice wait${n === 1 ? 's' : ''} for a creature`, seed2: (n) => `${n} card${s(n)} of your choice wait${n === 1 ? 's' : ''} for a society`, ahead: (n) => `A life begins with ${n}% of the way to a creature`, ahead2: (n) => `A life begins with ${n}% of the way to a society`,
  grown: (n) => `A life begins with ${n} more part${s(n)} in place, if there is room`, grown1: (n) => `A creature wakes with ${n} more place${s(n)} filled`, wake: (n) => `Everything that waits for a creature gets +${n}`, wake2: (n) => `Everything that waits for a society gets +${n}`,
  force1: (n) => `+${n} for the animal, whatever the world asks`, soft: (n) => `The world asks ${n} less of the animal`, eats: (n) => `The animal eats ${n}% less`, inherit: (n) => `A young one keeps ${n}% more of what was there`, heal1: (n) => `The animal heals ${n} more in a generation`, feast: (n) => `A good generation gives ${n} food`, ark: (n) => `The great extinctions ask ${n}% less of the animal`,
  hunter: (n) => `Hunters find ${n}% more meat`, swarm: (n) => `Swarms: every young one is ${n} stronger`, herd: (n) => `Herds are asked ${n} less`, rooted: (n) => `Rooted: what stays on the body grows ${n} more`,
  folk: (n) => `A town begins with ${n} more ${n === 1 ? 'person' : 'people'}`, folkUp: (n) => `${n} more ${n === 1 ? 'person' : 'people'} with every age`, works: (n) => `Every work has room for ${n} more`, force2: (n) => `Raids are ${n} smaller`, smoke: (n) => `The town can stand ${n} more smoke`, trees: (n) => `The air clears ${n} more in a generation`, cheapidea: (n) => `Ideas cost ${n}% less`,
  fossil: (n) => `Each kind of fossil gives ${n}% more of all you keep` };
for (const k of 'FTCB') {
  STATS['start' + k] = (n) => `${per[k]} in your first deck starts with +${n}`; STATS['new' + k] = (n) => `${per[k]} that goes up from the cell gets +${n}`; STATS['late' + k] = (n) => `${per[k]} that goes up from the body gets +${n}`;
  STATS['earn' + k] = (n) => `${per[k]} in the cell makes ${n}% more`; STATS['body' + k] = (n) => `${per[k]} on the body counts ${n}% more`; STATS['town' + k] = (n) => `${per[k]} in the town does ${n}% more`; }
export const KEYS = {
  place0: 'The cell begins with one more place, up to seven.', place2: 'The town gets one more site.', slower: 'What turns up takes a turn longer.', hold: 'A card you hold back when a turn ends stays in your hand. Bought twice, you can hold back two, and they grow by 2.', free: 'One more new hand is free every turn.',
  show0: 'The cell draws one card more every turn.', show1: 'One more young to choose from in every generation.', show2: 'One more work to choose from in every age.', again: 'Once every turn, a new hand is free.',
  fuse: 'Two parts of one kind can be joined. They keep the larger number, and half of the other.', mutate: 'Copies drift. Every time the deck is shuffled, one card in it changes by 1 to 3, mostly upwards.',
  eater: 'Eating gives twice as much.', sunny: 'Every Food part makes 1 more.', quicklife: 'What is out there is a quarter stronger, and you keep 30% more genes.', slowlife: 'What is out there is a tenth weaker, and you keep 10% fewer genes.',
  fresh: 'Soot and hard light no longer turn your parts.', calm: 'Never more than two out there at once, apart from the great extinctions and the crowded pond.', strangers: 'Treasures and strangers wait until you take them.', edge: 'A card that shrinks somebody keeps three quarters of its number, not half.',
  loot: 'Whoever was 10 or more leaves a special card when you beat it.', domestic: 'Every treasure you take also leaves a card for the creature.',
  chooseway: 'You choose your creature’s way of life freely.', choosepath: 'You choose your society’s path freely.', twoways: 'A creature lives by two ways of life at once.', roads: 'You always choose between two roads.',
  immune: 'What has moved into the cell is gone after a generation.', infect: 'Whenever the animal gets through something, a card of that sign reaches the cell.', tough: 'The animal survives one more bad generation.',
  warm: 'The animal answers with 4 more, and eats a quarter more.', coldblood: 'The animal eats half, but winter and the ice ask 4 more.', big: 'The animal takes 2 more off every hit on the cell. It has one young fewer and eats a third more.', small: 'Two more young to choose from, but the animal takes nothing off hits on the cell.',
  reflex: 'The cell can mind itself from the first turn, not only when there is a creature.', habit: 'The creature can take its turn by itself, if you let it.', routine: 'The society can take its turn by itself, if you let it. It leaves ideas to you.',
  bones: 'A card of your last species waits for the next creature.', museum: 'Fossils count double.', down: 'With every age, the weakest place on the body grows by 4.',
  open: 'Six out of ten who turn up mean well.', closed: 'No thief and no lodger ever gets in, but hardly anybody means well.', patent: 'You keep 30% more ideas.', commons: 'Ideas cost a quarter less in the town.', gift4: 'You choose between four cards when an age ends, not three.', idea4: 'You choose between one more idea.',
  both: 'Both sides of every either-or can be yours.', outside: 'Something outside looks back. This is as far as the game goes, for now.', recall: 'Parts that are swapped out come back 2 stronger.' };

const CELL = [['F', 'Appetite', 'F', `
1 Amylase | enzyme | 3 | startF 1
2 Lipase | enzyme | 5 | earnF 10 | 1:2
3 Big mouth | eat | 2 | prize 1 | 1:2
4 Hard to swallow | hungry | 5 | hungry 3 | 2:2
5 Starch | | | card starch | 2:3
6 Packed lunch | granary | 5 | food 3 | 1:1
7 Pepsin | enzyme | 3 | startF 1 | 4:2
8 Second helping | eat | | key eater | 4:3 | or=9
9 Sunbathing | light | | key sunny | 4:3 | or=8
10 Leftovers | eat | 3 | prize 1 | 7:2
11 Trypsin | enzyme | 5 | earnF 15 | 7:3
12 Table manners | cooking | 4 | cheap0 5 | 6:3
13 Mitochondrion | | | card mito | 11:2 | goal=mito
14 Krebs cycle | mito | 5 | earnF 25 | 11:3, 13
15 Chloroplast | | | card chloroplast | 9, 13 | goal=green
16 Waste not | gut | 3 | feast 3 | 12:3
17 Combustion | mito | 10 | earn0 8 | 14:2`],
['T', 'Movement', 'T', `
1 Actin | fibre | 3 | startT 1
2 Tubulin | fibre | 5 | earnT 10 | 1:2
3 Flagellum | | | card flagellum | 1:2
4 Drifting | drift | 2 | gift 1 | 2:2
5 False foot | | | card foot | 2:3
6 Kinesin | fibre | 5 | cheap0 4 | 1:1
7 Dynein | fibre | 3 | startT 1 | 5, 2:4
8 River | | | world river | 4, 6:3
9 Early riser | light | | key free | 6:3
10 Spindle | | | card spindle | 7:2
11 Motor proteins | flagellum | 5 | earnT 15 | 7:3
12 Coasting | cilia | 5 | cheap0 3 | 9
13 Cilia | | | card cilia | 11:3
14 Scaffolding | fibre | 3 | heal 1 | 10, 11:3
15 Look again | eyes | | key again | 12:2
16 Tailwind | sails | 5 | earnT 25 | 13, 14
17 Up before the sun | light | | key free | 12:4, 15 | x2`],
['C', 'Inheritance', 'C', `
1 Base pairs | gene | 3 | startC 1
2 Codons | gene | 5 | earnC 10 | 1:2
3 Ribosome | | | card ribosome | 1:2
4 Proofreading | gene | 4 | heal 1 | 2:2
5 Plasmid | | | card plasmid | 2:3
6 Reading aloud | song | 2 | first 1 | 3, 4:2
7 Introns | gene | 3 | startC 1 | 4:2
8 A fourth letter | stories | | key show0 | 5, 6
9 Tide pool | | | world pool | 6:2
10 Receptor | | | card receptor | 8
11 Splicing | gene | 5 | earnC 15 | 7:3
12 Copies drift | copy | | key mutate | 7:3, 11:2
13 Nucleus | | | card nucleus | 11:3
14 Hybrid vigour | gene | | key fuse | 12, 13
15 Peace talks | virus | 2 | read 1 | 12 | goal=quiet
16 Non-coding region | gene | 5 | earnC 25 | 13, 11:4
17 Good library | nucleus | 4 | combo 1 | 8`],
['B', 'Membranes', 'B', `
1 Lipids | bubble | 3 | startB 1
2 Bilayer | membrane | 5 | earnB 10 | 1:2
3 Vacuole | | | card vacuole | 1:2
4 Hold one back | copy | | key hold | 2:1
5 Thick membrane | | | card membrane | 2:3
6 Cholesterol | bubble | 4 | hungry 3 | 1:3
7 Channels | bubble | 3 | startB 1 | 2:4, 5
8 Reserves | granary | 3 | heal 1 | 4
9 Coat of sugar | membrane | 2 | cover 1 | 6:2
10 Slow leak | bubble | 2 | deed 1 | 7:2
11 Osmosis | membrane | 5 | earnB 15 | 7:3
12 Iron | | | world iron | 6:3
13 Spore | | | card spore | 9, 11:2
14 Hold it longer | copy | | key hold | 8:2 | x2
15 Clay | | | world clay | 12, 9
16 Turgor | bubble | 5 | earnB 25 | 11:4, 13
17 Fresh air | rays | | key fresh | 10`],
['W', 'Workshop', '', `
1 Self-assembly | life | 3 | grown 1
2 Room for one more | place | | key place0 | 1:1
3 Settling in | life | 3 | heal 1 | 2
4 Good stock | life | 5 | earn0 8 | 1:2, 2
5 Folding | nucleus | 2 | combo 1 | 3:1
6 Practice | eat | 3 | deed 1 | 3:2
7 Kinship | copy | | stat | 4:3 | kin0 1
8 A third room | place | | key place0 | 7, 5:2
9 Deep roots | fibre | 3 | cover 1 | 6:2
10 Quick life | quick | | key quicklife | 9 | or=11
11 Slow life | spore | | key slowlife | 9 | or=10
12 Maturity | life | | stat | 9:3 | stay 1
13 Division of labour | life | 10 | earn0 8 | 8, 7
14 Kinship again | copy | | stat | 13:4 | kin0 1
15 A fourth room | place | | key place0 | 14, 12 | x2 pay=instincts
16 Long afternoons | light | | key slower | 10, 11, 12`],
['O', 'Out there', '', `
1 Curiosity | receptor | 3 | help 1
2 Hospitality | drift | 3 | find 6 | 1:1
3 Taste | eat | 2 | prize 1 | 1:2
4 Finders | river | 5 | find 4 | 2:2
5 Narrow escapes | quick | 2 | win 1 | 3
6 Never lazy | flagellum | | key edge | 5
7 Warming up | hungry | 3 | first 1 | 3:2
8 Rob the dead | bones | | key loot | 7:2 | goal=munch
9 Fair warning | receptor | 5 | mild 3 | 4:2
10 One mouth fewer | hungry | | key calm | 9:3
11 A longer goodbye | amber | | key strangers | 2:3, 4:3
12 Close enough | quick | 2 | force0 1 | 6, 5:2
13 Blunt force | giant | 4 | force0 1 | 1:3
14 Salt | | | world salt | 13:3
15 Good light | | | world light | 11
16 Solid ground | iron | 4 | gifts 1 | 14, 15
17 Thicker skin | guard | 3 | cover 1 | 12, 13:4`],
['U', 'Upwards', '', `
1 Cooperation | copy | 5 | genes 10
2 Sticking together | copy | 5 | need1 2 | 1:1
3 Signals | receptor | 3 | up0 1 | 1:2
4 A good word | gene | 5 | genes 12 | 1:3
5 A head start | flagellum | 4 | ahead 3 | 2:3
6 Colonies | swarm | 3 | seed1 1 | 3, 2:2
7 Germ line | eggs | 5 | genes 15 | 4:3
8 Shared work | copy | 5 | need1 2 | 5:2
9 Organisers | nucleus | 3 | wake 1 | 6:2
10 Instinct for it | brain | 5 | instincts 10 | 9 | pay=instincts
11 Many small steps | fibre | 10 | genes 10 | 7:3
12 Well begun | flagellum | 4 | ahead 3 | 8:3 | pay=instincts
13 Embryo | eggs | 1 | ups0 1 | 9:2, 3:3
14 Reflexes | receptor | | key reflex | 5, 4:3 | pay=instincts at=5
15 An idea of itself | brain | 5 | ideas 10 | 10:3 | pay=ideas
16 Old and well read | nucleus | 10 | genes 20 | 11:5 | pay=ideas`]];

const CREATURE = [['F', 'Teeth and claws', 'F', `
1 Enamel | teeth | 3 | newF 1
2 Bite | jaws | 5 | bodyF 6 | 1:2
3 Sharp corners | claws | 4 | force1 1 | 1:1
4 Teeth | | | card chloroplast | 2:2
5 Unfriendly | claws | 2 | soft 1 | 3:2
6 Canines | teeth | 3 | newF 1 | 4, 2:4
7 Second wind | gut | 3 | heal1 1 | 3:3
8 Gut | | | card starch | 6:2
9 Spite | claws | 3 | force1 1 | 5, 7:2
10 Chewing | teeth | 5 | bodyF 9 | 6:3
11 Hunter’s patience | teeth | 4 | hunter 25 | 7:3 | goal=hunter
12 Stamina | gut | 5 | eats 4 | 8, 10:2
13 Worthy opponents | rival | 3 | feast 5 | 9, 11
14 Raw meat | jaws | 5 | bodyF 12 | 10:4
15 A bite to share | drift | | key infect | 9
16 Warm blood | fire | | key warm | 12 | or=17
17 Cold blood | cold | | key coldblood | 12 | or=16
18 Apex | jaws | 10 | force1 1 | 14, 13:2`],
['T', 'Limbs', 'T', `
1 Joints | longlegs | 3 | newT 1
2 Stride | longlegs | 5 | bodyT 6 | 1:2
3 Warming up | longlegs | 5 | eats 3 | 1:1
4 Long legs | | | card flagellum | 2:2
5 Fins | | | card cilia | 3:2
6 Tendons | fibre | 3 | newT 1 | 4, 2:4
7 Shortcuts | roads | 3 | soft 1 | 3:3
8 Tail | fins | 2 | force1 1 | 5, 6:2
9 Trunk | | | card foot | 7:2
10 Gallop | longlegs | 5 | bodyT 9 | 6:3
11 Many hands | swarm | 4 | swarm 1 | 7:3 | goal=swarm
12 Wings | | | card mito | 8, 10:3 | goal=wings
13 Migration | wings | | key roads | 5, 8
14 Thermals | wings | 5 | bodyT 12 | 12, 10:4
15 Reef | | | world reef | 5
16 One step ahead | light | | key free | 9, 13 | x2
17 Tireless | longlegs | 5 | mild 3 | 7:3, 11:2`],
['C', 'Nerves', 'C', `
1 Synapses | brain | 3 | newC 1
2 Startle | brain | 5 | bodyC 6 | 1:2
3 Eyes | | | card receptor | 1:2
4 Memory | | | card ribosome | 2:2
5 Ears | | | card plasmid | 3
6 Myelin | gene | 3 | newC 1 | 4, 2:4
7 A fifth glance | eyes | | key show1 | 4
8 Birdsong | song | 4 | need2 3 | 5, 6:2
9 Learning | brain | 3 | inherit 4 | 7
10 Insight | brain | 5 | bodyC 9 | 6:3
11 Somebody awake | eyes | 4 | herd 1 | 8 | goal=herd
12 Brain | | | card nucleus | 10:3 | goal=brain
13 Nightlife | night | 3 | force1 1 | 5, 8
14 Dreams | night | 5 | bodyC 12 | 12, 10:4
15 Habits | stories | | key habit | 9, 6:2 | at=9
16 Copies of copies | copy | 3 | copy 1 | 9
17 Second thoughts | brain | | key show1 | 14:2, 15 | pay=ideas`],
['B', 'Hide', 'B', `
1 Keratin | skin | 3 | newB 1
2 Layers | fur | 5 | bodyB 6 | 1:2
3 Fur | | | card membrane | 1:2
4 Fat | | | card vacuole | 2:2
5 Winter stores | granary | 5 | food 8 | 1:1
6 Calluses | shell | 3 | newB 1 | 3, 2:4
7 Shell | | | card spore | 6:2
8 Eggs | | | card spindle | 4, 6:2
9 Hibernation | winter | 3 | eats 4 | 5:3
10 Hide | skin | 5 | bodyB 9 | 6:3
11 Deep rooted | spore | 4 | rooted 1 | 9 | goal=rooted
12 Burrow | walls | 4 | ark 6 | 7, 9:2
13 Second chances | eggs | | key tough | 8, 10:3 | goal=placenta
14 Blubber | fur | 5 | bodyB 12 | 10:4
15 White blood cells | guard | | key immune | 7, 13
16 Healing | medicine | 2 | heal1 1 | 8
17 Mild winters | winter | 5 | mild 3 | 12, 14`],
['G', 'Growth', '', `
1 Growing up | eggs | 5 | force1 1
2 One more limb | longlegs | | stat | 1:2 | grown1 1
3 What the egg knew | eggs | 3 | seed1 1 | 1:1
4 Early days | eggs | 3 | heal1 1 | 2
5 Birth weight | eggs | 3 | wake 1 | 3:2
6 Family likeness | copy | | stat | 4 | inherit 8
7 Another limb | longlegs | | stat | 6, 4:3 | grown1 1
8 Big | giant | | key big | 7 | or=9
9 Small | swarm | | key small | 7 | or=8
10 Proportion | shell | 5 | force1 1 | 4:2, 1:4
11 Well fed | gut | 5 | eats 4 | 5
12 Quick birth | eggs | 4 | need1 2 | 3:3, 5
13 Two at once | eggs | | key show1 | 8, 9 | x2 pay=ideas
14 Symmetry | wings | 2 | combo 1 | 6
15 Family traits | copy | | stat | 7, 14 | inherit 8
16 Room to breathe | cilia | | key slower | 10:3 | x2
17 Bulk | giant | 10 | force1 1 | 10:4, 15`],
['K', 'Kin and kind', '', `
1 Imprinting | brain | 5 | instincts 10
2 Company | swarm | 4 | gifts 1 | 1:1
3 Handing down | eggs | 3 | up1 1 | 1:2
4 Fossil record | bones | 4 | fossil 1 | 1:2
5 Pecking order | claws | 5 | instincts 12 | 1:4
6 Old bones | bones | | key bones | 4
7 Teaching the young | stories | 5 | need2 3 | 3
8 Free to choose | teeth | | key chooseway | 5:2
9 Amber | | | world amber | 6
10 Museum pieces | bones | | key museum | 4:4, 6 | goal=shelf
11 Gathering | swarm | 5 | instincts 15 | 5:3
12 Long childhood | eggs | 5 | need2 3 | 7:3
13 Two ways to live | swarm | | key twoways | 8, 11:3 | x2 goal=ways
14 What the cells remember | gene | 10 | genes 12 | 5:3
15 Grandparents | stories | 1 | ups1 1 | 3:3, 12
16 The first idea | brain | 5 | ideas 12 | 12:2 | pay=ideas
17 Instinct | brain | 10 | instincts 12 | 11:3`]];

const SOCIETY = [['F', 'Hearth', 'F', `
1 Embers | fire | 3 | lateF 1
2 Hearth | fire | 5 | townF 8 | 1:2
3 A second pot | cooking | 4 | folk 1 | 1:2
4 Farming | | | card starch | 2:2
5 Seconds | cooking | 5 | food 12 | 3
6 Charcoal | fire | 3 | lateF 1 | 4, 2:4
7 Crop rotation | farming | 5 | earnF 30 | 4
8 Fire | | | card chloroplast | 6:2
9 Harvest home | farming | 5 | feast 5 | 5:2
10 Furnace | fire | 5 | townF 12 | 6:3
11 Good soil | clay | 2 | folkUp 1 | 7:2, 8
12 Steam engine | | | card mito | 8, 10:3 | goal=steam
13 Steam for everyone | steam | | idea steam | 12, 10:4
14 Leftover night | cooking | | key again | 9:3
15 Compost | farming | 3 | trees 1 | 11
16 The grid | steam | 10 | townF 10 | 13`],
['T', 'Roads', 'T', `
1 Footpaths | roads | 3 | lateT 1
2 Milestones | roads | 5 | townT 8 | 1:2
3 Wheel | | | card flagellum | 1:2
4 Market | | | card foot | 2:2
5 Haggling | coins | 5 | cheapidea 2 | 4
6 Paving | roads | 3 | lateT 1 | 3, 2:4
7 Tolls | coins | 5 | food 12 | 3
8 Post | | | card plasmid | 6:2
9 Sails | | | card cilia | 4, 6:2 | goal=sails
10 Cobblestones | roads | 5 | townT 12 | 6:3
11 Timetables | wheel | 5 | cheapidea 2 | 7:3
12 Trade winds | sails | 3 | find 8 | 9
13 Open borders | drift | | key open | 12 | or=14
14 Closed borders | walls | | key closed | 12 | or=13
15 Express | wheel | 5 | townT 18 | 10:4
16 On top of the pile | copy | | key recall | 8
17 Rush hour | wheel | 2 | folkUp 1 | 11:3, 15`],
['C', 'Letters', 'C', `
1 Gossip | stories | 3 | lateC 1
2 Handwriting | stories | 5 | townC 8 | 1:2
3 Writing | | | card ribosome | 1:2
4 Medicine | medicine | | idea medicine | 2:2
5 Footnotes | printing | | key show2 | 3
6 Grammar | stories | 3 | lateC 1 | 3, 2:4
7 School | | | card spindle | 5, 6:2
8 Printing press | | | card nucleus | 6:3 | goal=printing
9 Spelling | stories | 5 | townC 12 | 6:3
10 Now in every home | printing | | idea printing | 8
11 Telescope | | | card receptor | 7, 9:2
12 Patents | laws | | key patent | 8 | or=13
13 Commons | swarm | | key commons | 8 | or=12
14 Computer | computer | | idea computer | 11, 9:4 | goal=computer
15 Peer review | stories | 3 | combo 1 | 7
16 Search | computer | | key show2 | 14
17 Encyclopedia | printing | 5 | townC 18 | 9:4, 14`],
['B', 'Walls', 'B', `
1 Doors | houses | 3 | lateB 1
2 Bricks | houses | 5 | townB 8 | 1:2
3 Granary | granary | 5 | food 15 | 1:2
4 Laws | laws | | idea laws | 2:2
5 Houses | | | card membrane | 3
6 Mortar | houses | 3 | lateB 1 | 4, 2:4
7 Walls | | | card spore | 6:2
8 Watchmen | walls | 5 | force2 1 | 1:1
9 Another street | houses | | key place2 | 2:2
10 Aqueduct | walls | 5 | townB 12 | 6:3
11 Neighbourhoods | houses | | stat | 9, 4 | works 1
12 Bank | | | card vacuole | 5, 7 | goal=bank
13 A new quarter | houses | | stat | 11, 10:2 | works 1
14 Night watch | walls | 4 | force2 1 | 8:3
15 Old town | houses | 3 | folk 2 | 9
16 Suburbs | houses | 2 | works 1 | 13
17 Skyline | houses | 5 | townB 18 | 10:4`],
['S', 'Science', '', `
1 Asking why | brain | 5 | cheapidea 2
2 Dissection | bones | 5 | force1 1 | 1:1
3 Breeding | farming | | key domestic | 2:2
4 Anatomy | bones | 5 | force1 1 | 2:2
5 Microscope | receptor | 5 | earn0 15 | 1:2
6 Hygiene | medicine | 2 | heal 1 | 5:2
7 Send it down | geneedit | | key down | 4:2, 5:3
8 Small doses | virus | 3 | read 1 | 6
9 Lenses | telescope | | idea telescope | 8
10 Selective breeding | eggs | 3 | wake 2 | 3
11 Yeast | bubble | 4 | food 12 | 5:3 | pay=genes
12 Gene editing | geneedit | | idea geneedit | 7, 9 | goal=edit
13 Cell culture | gene | 10 | genes 15 | 5:4 | pay=genes
14 Zoology | bones | 10 | instincts 15 | 4:3 | pay=instincts
15 Better questions | brain | 10 | cheapidea 1 | 7, 1:5
16 Both ways | wings | | key both | 12 | x2
17 Climate control | light | 5 | mild 4 | 8, 6:2`],
['Z', 'Foresight', '', `
1 Calendars | light | 5 | ideas 10
2 Apprentices | stories | 3 | seed2 1 | 1:1
3 Head for it | roads | 4 | ahead2 5 | 1:2
4 Heirlooms | coins | 3 | wake2 1 | 2
5 Archives | printing | 5 | ideas 12 | 1:3
6 Forecasts | telescope | 5 | need3 2 | 5:2
7 Crossroads | roads | | key choosepath | 2:2
8 Institutions | laws | 4 | need2 3 | 3:2
9 Cell to society | copy | 4 | ahead 3 | 8:2 | pay=genes
10 Big ideas | brain | | key idea4 | 5:3
11 Think tanks | brain | 5 | ideas 15 | 5:3
12 Long view | telescope | 5 | need3 2 | 6:3
13 A longer list | copy | | key gift4 | 11:2
14 Common sense | laws | 5 | smoke 2 | 11:3
15 Rehearsal | computer | 5 | need3 3 | 12:3, 10
16 Outside | star | | key outside | 15:3 | goal=end x2
17 Civil service | laws | | key routine | 2:3, 3:2 | at=6`]];

// ── from lines to nodes ──
// what a level used to cost in a node that has fewer levels now
export const refund = (n, from) => { let c = 0; for (let i = n.max; i < from; i++) c += Math.ceil(PRICE.base * PRICE.deep ** n.rank * 1.45 ** i); return c; };
const PRICE = { base: 2, deep: 1.5, level: { 2: 2.2, 3: 1.8, 4: 1.6, 5: 1.45, 10: 1.32 }, card: 2.2, key: 4 };
export const setPrice = (p) => Object.assign(PRICE, p);
function build(id, name, cur, shape, rows, layer) {
  const nodes = [], pre = id === 'creature' ? 'b' : id[0];
  rows.forEach(([letter, , , text], b) => {
    for (const line of text.trim().split('\n')) {
      const [head, icon, max, effect, from = '', flags = '', extra = ''] = line.split('|').map((x) => x.trim()), [, num, n] = head.match(/^(\d+) (.+)$/), me = `${pre}${letter}${num}`;
      const flag = (f) => flags.match(new RegExp(`${f}=(\\w+)`))?.[1]; let [what, amount] = effect.split(' ');
      const d = { id: me, b, n, icon, max: +max || 1, from: from ? from.split(',').map((x) => { const [r, l] = x.trim().split(':'); return [pre + (/^\d/.test(r) ? letter + r : r), +(l || 1)]; }) : [], or: flag('or') && pre + letter + flag('or'), rank: +(flag('at') || num) - 1, goal: flag('goal'), cur: flag('pay') || cur, times: / ?x2/.test(flags) ? 2 : 1 };
      if (what === 'card') Object.assign(d, { kind: 'card', card: amount, l: layer, s: signsOf(amount)[0], icon: face(amount, layer), n: KINDS[face(amount, layer)].n }); else if (what === 'world') Object.assign(d, { kind: 'card', world: amount, icon: amount, n: WORLD[amount].n }); else if (what === 'idea') Object.assign(d, { kind: 'card', idea: amount, s: IDEAS[amount].s });
      else if (what === 'key') Object.assign(d, { kind: 'key', key: amount, icon: icon || amount }); else if (what === 'stat') { const [s, a] = (flags.match(/^[a-z]+\d? \d+/) || [extra])[0].split(' '); Object.assign(d, { kind: 'key', stat: s, amount: +a }); }
      else Object.assign(d, { kind: 'small', stat: what, amount: +amount });
      nodes.push(d);
    } });
    return { id, name, cur, shape, branches: rows.map(([l, n, s]) => ({ id: l, name: n, s })), nodes };
}
export const TREES = [build('cell', 'Cell', 'genes', 'rings', CELL, 0), build('creature', 'Creature', 'instincts', 'branches', CREATURE, 1), build('society', 'Society', 'ideas', 'web', SOCIETY, 2)];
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
export function buy(M, n, times = 1) { let k = 0; while (k < times && stateOf(M, n) === 'can') { M.cur[n.cur] -= priceOf(n, levelOf(M, n.id)); M.lv[n.id] = levelOf(M, n.id) + 1; k++; } if (k && n.world && M.world[n.world] === undefined) M.world[n.world] = 'giant'; return k; }
// All the small steps in one tree that you can pay for, cheapest first. Cards, rules and either-ors are yours to choose. Without `real` it only counts.
export function buySmall(M, tree, real) {
  const N = real ? M : { ...M, cur: { ...M.cur }, lv: { ...M.lv }, world: { ...M.world } }, had = N.cur[tree.cur], small = tree.nodes.filter((n) => n.kind === 'small' && !n.or && n.cur === tree.cur), what = {}; let times = 0;
  for (;;) { let best = null, low = Infinity; for (const n of small) if (stateOf(N, n) === 'can') { const p = priceOf(n, levelOf(N, n.id)); if (p < low) { low = p; best = n; } } if (!best || !buy(N, best)) return { times, what, n: had - N.cur[tree.cur] }; times++; what[best.n] = (what[best.n] || 0) + 1; } }
export function textOf(n, level) {
  if (n.card) { const k = KINDS[face(n.card, n.l)]; return `${n.l ? `It can wait for a ${n.l === 1 ? 'creature' : 'society'}, if there is room for a card of your choice` : 'It can go in your first deck'}. ${k.t}.`; }
  if (n.world) return `It can turn up out there, if you want it to. ${WORLD[n.world].t}. When you have won it, it stays until the age ends, and gives again for every card you lay there. Treasure brings trouble, and you choose which.`;
  if (n.idea) { const x = IDEAS[n.idea]; return `The idea can come up in a town. ${x.town}.`; }
  if (n.key) return KEYS[n.key]; return level ? STATS[n.stat](+(n.amount * level).toFixed(1)) + '.' : ''; }
// Everything you own, added up: S.stat for numbers, S.key for rules. A rule bought twice counts twice.
export function sumUp(M) { const S = {};  for (const [id, l] of Object.entries(M.lv)) { const n = NODE[id]; if (!n || !l) continue; if (n.stat) S[n.stat] = (S[n.stat] || 0) + n.amount * l; if (n.key) S[n.key] = (S[n.key] || 0) + 1; if (n.idea) S['idea:' + n.idea] = 1; } return S; }
