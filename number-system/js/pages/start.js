// The start page: the valley from index.html, the two ways in, and the nine chapters on their cable.
import { el, T, get, set, lang, calm } from '../core.js';
import { button, iconButton, tx } from '../ui/buttons.js';
import { marks, markArt } from '../ui/where.js';
import { sheet, openSettings } from '../ui/sheet.js';

export const CHAPTERS = [
  ['The Silence in 304', '304 की चुप्पी'], ['The Floor Under Zero', 'शून्य के नीचे की मंज़िल'], ['Three Rotis, Four Plates', 'तीन रोटी, चार थालियाँ'],
  ['The Bridge That Fell Short', 'छोटा पड़ गया पुल'], ['A Piece of a Piece', 'टुकड़े का टुकड़ा'], ['Ten Times Closer', 'दस गुना पास'],
  ['Percent of What?', 'किसका प्रतिशत?'], ['No Next Number', 'अगली संख्या कोई नहीं'], ['The Missing Point', 'वह जगह, जो नक्शे में नहीं थी'],
];
const go = (hash, act, node) => { node.dataset.act = act; node.href = '#' + hash; return node; };

export default async function (root, params, app) {
  const last = get('last', null), done = get('done', []), now = last ? +/\d/.exec(last)?.[0] : 0;      // last: 'ch2'; done: [1, 2]
  const halo = document.querySelector('.v-halo');
  // Tap the light: when you stop, it answers with as many taps.
  let taps = 0, timer;
  const blink = () => { halo.classList.remove('hit'); void halo.getBoundingClientRect(); halo.classList.add('hit'); };
  const light = el('button.far-light', { type: 'button', ariaLabel: T('The light', 'रोशनी'), onclick() {
    taps++; blink(); clearTimeout(timer);
    timer = setTimeout(function answer() { if (!taps) { timer = setTimeout(() => halo.classList.remove('hit'), 900); return; } taps--; blink(); timer = setTimeout(answer, 360); }, 900);
  } });
  light.dataset.act = 'light';

  const who = get('who', null);
  const mark = who && el('button.btn-icon', { type: 'button', ariaLabel: T('Whose shift?', 'किसकी पाली?'), onclick() {
    const s = sheet({ title: ['Whose shift?', 'किसकी पाली?'], body: marks({ value: who, onpick: v => { set('who', v); setTimeout(() => { s.shut(); app.redraw(); }, calm() ? 0 : 260); } }) });
  } });
  if (mark) { mark.innerHTML = markArt(who).replace('<svg', '<svg width="36" height="36"'); mark.dataset.act = 'who'; }

  const bar = el('div.bar', {}, mark, button({ text: lang() === 'hi' ? 'English' : 'हिंदी', kind: 'text', act: 'lang', onclick() { set('lang', lang() === 'hi' ? 'en' : 'hi'); app.redraw(); } }),
    iconButton({ icon: 'settings', label: ['Settings', 'सेटिंग'], act: 'settings', onclick: () => openSettings(app) }));
  bar.querySelector('[data-act=lang]').lang = lang() === 'hi' ? 'en' : 'hi';

  const title = el('div.title', {}, el('h1', {}, ...(lang() === 'hi' ? ['नक्शे ', el('br'), 'पर नहीं'] : ['Not on ', el('br'), 'the Map'])), el('p', {}, T('Someone is signalling to us.', 'कोई हमें इशारा कर रहा है।')));
  const doors = el('div.doors', {},
    now ? go(last, 'carry-on', el('a.btn-main.wide', {}, el('span', {}, T('Carry on', 'आगे बढ़िए'), el('span.sub', {}, `${now}. ${tx(CHAPTERS[now - 1])}`)))) : go('ch1', 'from-start', el('a.btn-main.wide', {}, T('From the start', 'शुरू से'))),
    go('doors', 'doors', el('a.btn-quiet.wide', {}, T('Puzzles and other ways in', 'पहेलियाँ और दूसरे रास्ते'))),
    el('div.pair', {}, go('map', 'skip-story', el('a.btn-text', {}, T('Skip story', 'कहानी छोड़ें'))),
      iconButton({ icon: 'down', label: ['More below', 'नीचे और भी है'], act: 'more', onclick: () => root.querySelector('.below').scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }) }),
      go('practice', 'practise', el('a.btn-text', {}, T('Practise only', 'सिर्फ़ अभ्यास')))));

  const chain = el('ol.chain', {}, CHAPTERS.map((c, i) => el('li' + (done.includes(i + 1) ? '.done' : '') + (now === i + 1 ? '.now' : ''), {}, go(`ch${i + 1}`, `ch:${i + 1}`, el('a', {}, el('span.n', {}, `${i + 1}`), el('span.lamp'), el('span', {}, tx(c)))))));
  const below = el('div.below', {},
    el('section.chain-box', {}, el('p.lead', {}, T('Nine chapters, 27 short sittings, roughly 2 to 2½ hours in all.', 'नौ अध्याय, 27 छोटी बैठकें, कुल लगभग दो से ढाई घंटे।')), chain),
    go('daily-1', 'daily', el('a.tag', {}, el('b', {}, T('Got two minutes?', 'दो मिनट हैं?')), T('40% off, or 30% and then 10%?', '40% छूट, या पहले 30%, फिर 10%?'))),
    el('div.foot', {}, go('family', 'family', el('a.btn-quiet', {}, T('For the family', 'घर वालों के लिए')))),
    el('p.quiet.promise', {}, T('No ads, no chat, no names. Nothing leaves this phone.', 'न विज्ञापन, न चैट, न नाम। कुछ भी इस फ़ोन से बाहर नहीं जाता।')));
  root.append(el('div.start', {}, el('section.hero', {}, light, title, doors, bar), below));
  return { dispose() { clearTimeout(timer); } };
}
