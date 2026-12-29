// Every page of the game: what it answers, which saved situation shows it, and the taps that lead there. {slot} and the like come from the situation.
const T = (l) => `[data-tab="${l}"]`, to = (p) => `.pages [data-to="${p}"]`, run = '[data-do="run"]', pick = (k, v) => `[data-pick="${k}"][data-v="${v}"]`;
export const PARTS = [
  ['The first life', 'paper', [
    { id: 'cover', n: 'You are life', q: 'What is this?', state: 'new' },
    { id: 'first', n: 'The first turn', q: 'What do I do now?', state: 'first' },
    { id: 'hand', n: 'The first cards', q: 'Which of the three?', state: 'first', taps: ['[data-draw="0"]'] }]],
  ['Playing', 'blue', [
    { id: 'cell', n: 'A cell', q: 'What can this card do?', state: 'cell', taps: ['[data-hand="{hand}"]'] },
    { id: 'part', n: 'Playing on a part', q: 'Swap, send up or combine?', state: 'cell', taps: ['[data-hand="{hand}"]', '[data-slot="{slot}"]'] },
    { id: 'action', n: 'Setting to work', q: 'What do I get, and for how long?', state: 'cell', taps: ['[data-hand="{ahand}"]', '[data-act="{aact}"]'] },
    { id: 'meet', n: 'Meeting something', q: 'Can I beat it, and what if I don’t?', state: 'cell', taps: ['[data-hand="{mhand}"]', '[data-world="{mworld}"]'] },
    { id: 'body', n: 'A creature', q: 'What does the body add?', state: 'body' },
    { id: 'bodypart', n: 'Playing on the body', q: 'Is this one worth more up there?', state: 'body', taps: ['[data-hand="{hand}"]', '[data-slot="{slot}"]'] },
    { id: 'town', n: 'A society', q: 'And what do they add?', state: 'town' },
    { id: 'three', n: 'All three at once', q: 'Where shall I draw?', state: 'three' }]],
  ['Looking closer', 'paper', [
    { id: 'card', n: 'One part', q: 'What is it, and what does it earn?', state: 'three', taps: [T(0), '[data-slot="1"]'] },
    { id: 'acts', n: 'Actions', q: 'What can I set to work?', state: 'three', taps: [T(0), '[data-do="act"],.sock'] },
    { id: 'sums', n: 'What a turn earns', q: 'Where does it all come from?', state: 'three', taps: ['[data-do="sums"]'] },
    { id: 'ages', n: 'The ages', q: 'What happens, and when?', state: 'three', taps: ['[data-do="age"]'] },
    { id: 'grow', n: 'What comes next', q: 'What am I growing into?', state: 'pair', taps: ['[data-do="skip"]', '[data-do="grow"]'] }]],
  ['Something happens', 'yellow', [
    { id: 'pair', n: 'A new pair', q: 'What did I just make?', state: 'pair', taps: ['[data-hand="{hand}"]', '[data-slot="{slot}"]', '[data-key="merge"]', '[data-go]'] },
    { id: 'gift', n: 'A gift', q: 'Which card do I take?', state: 'gift' },
    { id: 'spoils', n: 'What it leaves behind', q: 'And which of these?', state: 'spoils' },
    { id: 'oxygen', n: 'A new age', q: 'Why did everything change?', state: 'oxygen', taps: ['[data-do="end"]'] },
    { id: 'age', n: 'How the age changed you', q: 'Which change stays?', state: 'age' },
    { id: 'creature', n: 'It opens its eyes', q: 'What am I now?', state: 'creature' },
    { id: 'society', n: 'A society wakes', q: 'What kind of people?', state: 'society' },
    { id: 'idea', n: 'A discovery', q: 'Which idea catches on?', state: 'idea' }]],
  ['Stop or go on', 'red', [
    { id: 'run', n: 'Worth going on?', q: 'Does this life still pay?', state: 'slow', taps: [run] },
    { id: 'decks', n: 'Your decks', q: 'What is still to come?', state: 'three', taps: [run, to('decks')] },
    { id: 'sure', n: 'Start over?', q: 'What do I keep?', state: 'slow', taps: [run, '[data-do="over"]'] },
    { id: 'end', n: 'The end of a creature', q: 'How did it go?', state: 'slow', taps: [run, '[data-do="over"]', '[data-do="yes"]'] },
    { id: 'end0', n: 'The end of a cell', q: 'And without bones?', state: 'gift', taps: ['.picks button', '.moment .go', run, '[data-do="over"]', '[data-do="yes"]'] },
    { id: 'comet', n: 'The comet', q: 'What just happened?', state: 'comet', taps: ['[data-do="end"]', '.moment [data-i="-1"]'] },
    { id: 'star', n: 'The singularity', q: 'Is that it?', state: 'star', taps: ['[data-hand="{hand}"]', '[data-slot="{slot}"]', '[data-key="rise"]', '[data-go]'] }]],
  ['Between lives', 'blue', [
    { id: 'life', n: 'The next life', q: 'Where do I begin, and with what?', state: 'b47' },
    { id: 'news', n: 'New this time', q: 'What did I open up?', state: 'spent', taps: [to('news')] },
    { id: 'deck', n: 'First deck', q: 'What do I start with?', state: 'b15', taps: [to('deck')] },
    { id: 'wait', n: 'Waiting cards', q: 'What waits for the creature?', state: 'b47', taps: [to('wait')] },
    { id: 'world', n: 'Your world', q: 'What can turn up out there?', state: 'b60', taps: [to('world')] },
    { id: 'challenge', n: 'Challenges', q: 'What would make it harder?', state: 'b47', taps: [to('challenge')] }]],
  ['What stays', 'black', [
    { id: 'tree0', n: 'The cell’s tree', q: 'What can I buy?', state: 'b15', taps: [to('trees')] },
    { id: 'whole', n: 'The whole tree', q: 'How far have I come?', state: 'b47', taps: [to('trees'), '[data-act="whole"]'] },
    { id: 'node', n: 'One node', q: 'What does it do, and what does it lead to?', state: 'b15', taps: [to('trees'), '[data-act="next"]'] },
    { id: 'tree1', n: 'The creature’s tree', q: 'And for the body?', state: 'b47', taps: [to('trees'), '.tv-tabs [data-i="1"]'] },
    { id: 'tree2', n: 'The society’s tree', q: 'And for the people?', state: 'b60', taps: [to('trees'), '.tv-tabs [data-i="2"]'] },
    { id: 'goals', n: 'Things to spot', q: 'What could I try?', state: 'b15', taps: [to('goals')] },
    { id: 'fossils', n: 'What you were', q: 'Which ones are missing?', state: 'b60', taps: [to('shelf')] },
    { id: 'kinds', n: 'What there is', q: 'What goes with what?', state: 'b47', taps: [to('shelf'), pick('sh', 0), '.kinds button:nth-child(2)'] }]],
  ['How it works', 'paper', [
    { id: 'h1', n: 'A turn', q: 'How do I play?', state: 'b5', taps: [to('help')] },
    { id: 'h2', n: 'Parts', q: 'What does a part do?', state: 'b5', taps: [to('help'), pick('hp', 'parts')] },
    { id: 'h3', n: 'Out there', q: 'What comes at me?', state: 'b5', taps: [to('help'), pick('hp', 'out')] },
    { id: 'h4', n: 'Later', q: 'Where is this going?', state: 'b5', taps: [to('help'), pick('hp', 'more')] }]],
];
export const SEE = PARTS.flatMap(([, , l]) => l);
