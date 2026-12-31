// What you are told the first time, one thing at a time. Each lies there until you close it, or until you have done what it is about.
import * as R from '../rules/life.js'; import { VISITORS } from '../rules/cards.js'; import { glyph, half, suit } from './art.js';
const comes = (G) => G.row.find((w) => !R.good(w) && !w.here), hungry = (G) => comes(G) && VISITORS[comes(G).k][0];
// id, when it is said, when it is over, and what: [picture, title, text]
export const LESSONS = [
  ['pick', (x) => x.life1 && x.turn === 1 && !x.played, (x) => x.played, () => [glyph('kin'), 'Pick a card, then a place', 'Next to its own sign it links up, and links make food.']],
  ['end', (x) => x.life1 && x.turn === 1 && x.played, (x) => x.turn > 1, (x) => (R.income(x.G) ? [glyph('energy'), 'Good. Now end the turn', `The links make ${R.income(x.G)} food. Then you get a new hand.`] : [glyph('energy'), 'Nothing is linked now', 'So nothing makes food. End the turn, and mend it with the next card.'])],
  ['one', (x) => x.life1 && x.turn === 2 && !x.played, (x) => x.played || x.turn > 2, () => [glyph('comes'), 'One card from every hand', 'On one of your parts it can swap or combine. Tap one to see what each would do.']],
  ['meet', (x) => x.life1 && x.turn > 1 && !x.played && comes(x.G), (x) => !comes(x.G), (x) => [half(comes(x.G).k, 1), `${hungry(x.G)} is on its way`, `A card of ${comes(x.G).n} beats it, and a ${suit(R.helpOf(comes(x.G)))} counts ${R.helpN(x.G)} more there. Tap it to see what it does.`]],
  ['up', (x) => x.lifting && !x.G.body.on, (x) => !x.lifting, () => [glyph('up'), 'A generation is over', 'A part can go up now, towards something larger. A new kind counts double.']],
  ['hand', (x) => x.at === 0 && x.turn > 3 && x.played && R.canDraw(x.G), (x) => !x.played, (x) => [glyph('draw'), 'You can have another hand', `One more card to play, for ${R.handPrice(x.G)} food. Each new hand costs more than the last.`]],
  ['body', (x) => x.at === 1 && x.G.body.on, (x) => x.at !== 1, () => [glyph('comes'), 'One of the young lives on', 'The world asks one place for a number. The sign it wants counts double.']],
  ['town', (x) => x.at === 2 && x.G.town.on && x.G.town.hand.length, (x) => x.at !== 2, () => [glyph('place'), 'Build, and share out people', 'Whoever works makes things. Whoever is idle stands guard.']],
];
export function lessons(S, said) { let now = null; return { teach(lifting) { const G = S.G, M = S.M; if (!G || G.over) return; const x = { G, lifting, life1: !!G.first && G.turn < 7, turn: G.turn, at: G.at, played: [G.cell, G.body, G.town][G.at].played }; if (now && now[2](x)) { said.drop('lesson'); now = null; } if (now && said.has('lesson')) return; now = null; const l = LESSONS.find(([id, when]) => !M.seen?.['l:' + id] && when(x)); if (!l) return; (M.seen ??= {})['l:' + l[0]] = 1; now = l; const [pic, h, t] = l[3](x); said.say({ pic, h, t, stay: 1, kind: 'lesson', key: 'lesson' }); }, reset() { now = null; } }; }
