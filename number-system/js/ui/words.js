import { el, T } from '../core.js';
import { tx, button } from './buttons.js';
import { ico } from './icons.js';

const PEOPLE = { vahida: [['Vahida', 'वहीदा'], 'lantern'], pakka: [['Pakka', 'पक्का'], 'stamp'], noor: [['Noor', 'नूर'], 'person'], you: [['You', 'आप'], 'person'], wire: [['WIRE', 'तार'], 'wire'] };
// Keeps a number with the word before it: 'Floor 2' never breaks. (Tests: treat U+00A0 as a space.)
// And a Hindi pair like कौन-सी stays on one line.
// In the sign face the dot of मं runs into the ि of ज़ि and is lost: a little room between them (.am) keeps it.
const dots = x => x.split(/(मं)(?=ज़ि|ज़ि)/).map((y, i) => (i % 2 ? el('span.am', {}, y) : y));
export const glue = t => tx(t).replace(/ (?=−?\d+[.,?!।]?(\s|$))/g, '\u00a0').split(/([\u0900-\u097f]+-[\u0900-\u097f]+)/).flatMap((x, i) => (i % 2 ? [el('span.nb', {}, x)] : dots(x)));
export const nameOf = who => (PEOPLE[who] ? T(...PEOPLE[who][0]) : '');

// One spoken line. who: vahida, pakka, noor, you, wire (a printed telegram) or narrator.
export function say({ who = 'narrator', text, past = false }) {
  const p = PEOPLE[who], head = p && el('span.who', {}, ico(p[1]), nameOf(who));
  if (who === 'wire') return el('div.wire', {}, head, el('p', {}, glue(text)));
  const s = el(`div.say.${who}${past ? '.past' : ''}`, {}, head, el('p', {}, glue(text)));
  return s;
}
export const ask = text => el('h2.ask', {}, glue(text));
export const task = text => el('h2.task', {}, glue(text));

// Chalk on the wall. parts: '3 − 5 = ' or ['3 − 5 = ', { mine: '−2' }, { lit: '(−2)' }]
export function sum(parts, { small } = {}) {
  return el('p.sum' + (small ? '.small' : ''), {}, [parts].flat().map(p => (typeof p === 'string' ? p : el('span.' + Object.keys(p)[0], {}, Object.values(p)[0]))));
}
// A word that shows a picture when tapped: term(['rail', 'रेल'], { pic: '<svg…>', means: [en, hi] })
export function term(word, { pic, means }) {
  const b = el('button.term', { type: 'button', ariaExpanded: 'false' }, tx(word));
  b.dataset.act = 'term';
  let card;
  const shut = () => { card?.remove(); card = null; b.setAttribute('aria-expanded', 'false'); removeEventListener('pointerdown', away, true); };
  const away = e => { if (!b.contains(e.target)) shut(); };
  b.onclick = () => {
    if (card) return shut();
    const p = el('div'); p.innerHTML = pic;
    card = el('div.term-pic', { role: 'status' }, p, el('p', {}, el('b', {}, tx(word)), tx(means)));
    document.body.append(card); b.setAttribute('aria-expanded', 'true'); addEventListener('pointerdown', away, true);
  };
  b.addEventListener('keydown', e => e.key === 'Escape' && shut());
  return b;
}
export function log(lines, title = ['Shift log', 'पाली की डायरी']) {
  return el('section.log', {}, el('h3', {}, tx(title)), el('ul', {}, lines.map(l => el('li', {}, tx(l)))));
}
const MUG = '<svg viewBox="0 0 48 56"><path class="steam" d="M17 14c-4-4 4-6 0-11M27 14c-4-4 4-6 0-11"/><path class="tea" d="M8 24h28v18a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z"/><path class="cup" d="M6 20h32v22a10 10 0 0 1-10 10H16A10 10 0 0 1 6 42zM38 26h3a5 5 0 0 1 5 5v2a7 7 0 0 1-8 7"/></svg>';
// Stop 2 of 3: two mugs of tea are full.
export function rest({ stop, of, text, onNext, onStop, next = ['Carry on', 'आगे बढ़िए'], leave = ['Stop here for now', 'अभी यहीं रुकिए'] }) {
  const mugs = Array.from({ length: of }, (_, i) => { const m = el('span.mug' + (i < stop ? '.full' : '') + (i === stop - 1 ? '.now' : '')); m.innerHTML = MUG; return m; });
  return el('section.rest', {}, el('div.mugs', { ariaHidden: 'true' }, mugs), el('p', {}, glue(text)), el('p.quiet', {}, T('Your place is saved.', 'आप यहीं से आगे बढ़ेंगे।')),
    onNext && button({ text: next, act: 'next', onclick: onNext }), onStop && button({ text: leave, kind: 'text', act: 'stop', onclick: onStop }));
}
// Three chalk ticks over whoever is speaking. at: place.at(who), or null. Lives in .pic
export function speaks(pic, at) {
  pic.querySelector('.speaks')?.remove();
  if (!at) return;
  const w = document.createElement('div');
  w.innerHTML = '<svg class="speaks" viewBox="0 0 48 24" aria-hidden="true"><path d="M12 20 5 12"/><path d="M24 15V4"/><path d="m36 20 7-8"/></svg>';
  const s = w.firstChild; s.style.left = `${at[0] * 100}%`; s.style.top = `${at[1] * 100}%`; pic.append(s);
}
