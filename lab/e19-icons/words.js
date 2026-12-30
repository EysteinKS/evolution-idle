// The questions, their options and what is said about them.
export const NONE = 'None of these';
export const KIND = { enzyme: ['Enzyme', 'F', 6], cilia: ['Cilia', 'T', 7], gene: ['Snippet', 'C', 12], bubble: ['Bubble', 'B', 9], mito: ['Mito', 'F', 13], jaws: ['Jaws', 'F', 14], longlegs: ['Long legs', 'T', 8], eyes: ['Eyes', 'C', 9], shell: ['Shell', 'B', 17], wings: ['Wings', 'T', 6], cooking: ['Cooking', 'F', 9], sails: ['Sails', 'T', 17], stories: ['Stories', 'C', 11], houses: ['Houses', 'B', 14], steam: ['Steam', 'F', 12],
  hungry: ['Hungry', 'W', 14], quick: ['Quick', 'W', 8], giant: ['Enormous', 'W', 31], numb: ['Numbing', 'W', 10], lodger: ['Lodger', 'W', 6], thief: ['Thief', 'W', 12], virus: ['Virus', 'W', 9] };
export const VISITORS = ['hungry', 'quick', 'giant', 'numb', 'lodger', 'thief', 'virus'];
// at: where a slip or a flag stands, in the picture's own 390 points, for the low and for the high picture. to: where its line goes
export const LAYERS = { cell: { n: 'Cell', cards: ['enzyme', 'cilia', 'gene', 'bubble', 'mito'], come: [['virus', 0], ['lodger', 1], ['hungry', 2], ['numb', 4]], sample: 'enzyme' }, creature: { n: 'Creature', cards: ['jaws', 'longlegs', 'eyes', 'shell', 'wings'], come: [['hungry', 0], ['giant', 1], ['quick', 2], ['thief', 3]], sample: 'jaws' }, society: { n: 'Society', cards: ['cooking', 'sails', 'stories', 'houses', 'steam'], come: [['thief', 0], ['lodger', 2], ['virus', 2], ['numb', 5]], sample: 'cooking' } };
export const Q = [
  { id: 'ICON-CARDS', k: 'cards', n: 'Cards', pick: 'sharp', o: [
    ['today', 'Today', 'The icons as they are. Friendly and very clear. The smiles and the round shapes are what makes them cute.'],
    ['same', 'Same pen', 'The line and colour of today, but it draws the real thing: a skull, a helix, an ammonite. The smallest step.'],
    ['sharp', 'Sharp pen', 'The same drawings with a pointed nib and black shade. More bite. A little restless on the slips.'],
    ['inks', 'Two inks', 'No outlines, only flat shapes, like science books from 1960. Fresh and light. The pale parts fade on the slips.'],
    ['signs', 'Signs', 'One black shape with a few cuts, like the picture charts of the 1930s. Clearest when small, and the least warm.'],
    ['engraved', 'Engraved', 'Thin lines and printed shade, like an old seed packet. Closest to the pictures. It turns grey on the slips.'],
    ['wood', 'Woodcut', 'A black block with the light cut out of it. The most mood. Of the suit’s colour only a frame is left.'],
    ['print', 'Old print', 'Cut out of the same books as the pictures. It all belongs together, but some are hard to tell apart when small.']] },
  { id: 'ICON-VISITORS', k: 'visitors', n: 'Visitors', pick: 'rock', o: [
    ['cards', 'As the cards', 'Whatever you chose for the cards. One hand drew everything. Only the blue tells a visitor from a card.'],
    ['today', 'Today', 'The visitors as they are, with their big eyes and teeth. The funniest, and the most like a cartoon.'],
    ['rock', 'Rock carving', 'Pecked into stone, as people drew what they feared. No card looks like it. Not very exact.'],
    ['dark', 'Half seen', 'A hole in the page, and only what the light catches. A bit creepy, and heavy in a row of four.'],
    ['wood', 'Woodcut', 'Beasts from an old book about beasts. Set apart by the black block, but not if the cards are woodcuts too.'],
    ['print', 'Old print', 'Real animals out of the old books. The frog-fish is hard to beat. There is no old print of a virus, so that is a stand-in.']] },
  { id: 'ICON-FACES', k: 'faces', n: 'Faces', pick: 'visitors', o: [
    ['all', 'Everybody', 'As today: whatever comes out of a cell smiles at you. Lots of character, and the main reason it looks cute.'],
    ['visitors', 'Only visitors', 'Your cards are things, your visitors are somebody. So a face means: watch out.'],
    ['eyes', 'Only eyes', 'Eyes, but no smiles and no brows. They just look at you. Odder, and a bit alien.'],
    ['none', 'Nobody', 'No faces. An animal keeps the eye it really has. Calm and serious, with the least character.']] },
  { id: 'ICON-COLOUR', k: 'colour', n: 'Colour', pick: 'off', o: [
    ['off', 'Beside the line', 'The pale colour sits a little to the side, as if the printer was in a hurry. As today.'],
    ['in', 'In the line', 'The colour stays exactly inside the lines. Tidier, and more like any other app.'],
    ['white', 'White paper', 'White inside, not the suit’s pale colour. Brighter, and more like something cut out.'],
    ['inked', 'Only black', 'Black on the suit’s colour and nothing else. Strict, and the suits get stronger. A little flat when large.'],
    ['night', 'On black', 'Pale lines on black. Dramatic, but a card shows less of its suit, and who is here stands out less.']] },
  { id: 'ICON-LINE', k: 'line', n: 'Line', pick: 'as', o: [
    ['fine', 'Fine', 'Lighter, more like a book. The lines get thin on the slips.'],
    ['as', 'As drawn', 'Made for the size on the cards.'],
    ['bold', 'Heavy', 'Louder, and easier from a distance. Small details fill up.']] }];
export const WEIGHT = { fine: 0.74, as: 1, bold: 1.32 };
// What does not go together, said in words. n: the choices as they are now
export const but = (q, n) => { const vis = n.visitors === 'cards' ? n.cards : n.visitors, name = (d) => Q[0].o.concat(Q[1].o).find((x) => x[0] === d)[1];
  if (q === 'cards') return n.cards === 'today' && n.faces !== 'all' ? 'You see them without their smiles now: that is under Faces.' : '';
  if (q === 'faces') return vis === 'rock' || vis === 'dark' ? `${name(vis)} has no faces, so this only changes the cards.` : n.cards === 'print' ? 'On old prints a face is a pair of pasted eyes.' : '';
  if (q === 'colour') return n.colour === 'inked' && n.cards === 'inks' ? 'Two inks can’t do without its second ink, so it keeps it.' : n.colour === 'night' && n.cards === 'wood' ? 'A woodcut is on black already.' : n.colour === 'night' && n.cards === 'print' ? 'Old prints stay black on pale paper.' : n.colour === 'in' && (n.cards === 'wood') ? 'A woodcut has no second colour, so nothing changes.' : n.colour === 'off' && n.cards === 'wood' ? 'A woodcut has no second colour, so nothing changes.' : '';
  if (q === 'line') { const still = [n.cards, vis].filter((d, i, a) => ['inks', 'print', 'rock'].includes(d) && a.indexOf(d) === i); return still.length ? `${still.map(name).join(' and ')} ${still.length > 1 ? 'have' : 'has'} no lines to change.` : ''; } return ''; };
