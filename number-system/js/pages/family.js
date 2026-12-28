// #family: one card for each chapter whose script has one (chapter.family). Nothing here needs playing.
import { el } from '../core.js';
import { tx as raw } from '../ui/buttons.js';
import { CHAPTERS } from './start.js';
import { family as F } from './words.js';
import { chapterReady } from './ready.js';
import { top } from './top.js';

const tx = x => raw(x).replace(/ °C/g, '\u00a0°C');
export default async function (root, params, app) {
  app.title(...F.title);
  const cards = await Promise.all(CHAPTERS.map((c, i) => (chapterReady(i + 1) ? import(`../chapters/ch${i + 1}.js`).then(m => m.default.family || null) : null)));
  const ask = (label, q) => el('div.ask-one', {}, el('h3', {}, tx(label)), el('p.said', {}, tx(q.ask)), el('p', {}, el('b', {}, tx(F.answer)), ' ', tx(q.answer)));
  const line = (label, text) => el('p', {}, el('b', {}, tx(label)), ' ', tx(text)), first = cards.findIndex(Boolean);
  root.append(el('section.fam', {}, top(app, { title: F.title }), el('p.lead', {}, tx(F.lead)), el('div.fam-cards', {}, CHAPTERS.map((c, i) => {
    const f = cards[i], n = i + 1, name = `${n}. ${tx(c)}`; if (!f) return el('p.fam-soon', {}, el('span', {}, name), el('small', {}, tx(F.soon)));
    const sum = el('summary', {}, el('h2', {}, name), line(F.topic, f.topic)); sum.dataset.act = 'card:' + n;
    return el('details.fam-card', { open: i === first }, sum, line(F.done, f.done), ask(F.see, f.see), ask(F.others, f.others), el('div.ask-one', {}, el('h3', {}, tx(F.hear(...f.hear))), el('p', {}, tx(f.then)))); }))));
  window.__aha = { page: 'family', step: 'family', state: () => ({ cards: cards.map((f, i) => f && i + 1).filter(Boolean) }) };
  return { dispose() {} };
}
