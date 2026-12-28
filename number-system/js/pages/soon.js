// Any address that is not built yet: say so, and show what is open.
import { el } from '../core.js';
import { button, tx } from '../ui/buttons.js';
import { soon as S } from './words.js';
import { CHAPTERS } from './start.js';
import { READY, GAMES } from './ready.js';
export default async function (root, params, app) {
  window.__aha = { page: 'soon', step: 'soon', state: () => null }; await app.css('pages/doors');
  const hash = decodeURIComponent(location.hash.slice(1).replace(/%(?![0-9a-f]{2})/gi, '')), ch = /^ch([1-9])(-|$)/.exec(hash)?.[1], g = GAMES[hash.split('-')[0]], name = ch ? `${ch}. ${tx(CHAPTERS[ch - 1])}` : g ? tx([g[1], g[2]]) : '';
  const go = (text, to, act, kind) => button({ text, kind, act, wide: true, onclick: () => app.go(to) });
  root.append(el('section.planks.soon', {}, el('div.soon-mid', {}, name && el('h1', {}, name), el('p', {}, tx(S.title)), el('p.quiet', {}, tx(S.open)),
    el('div.quick-base', {}, READY.chapters.map((n, i) => go(`${n}. ${tx(CHAPTERS[n - 1])}`, 'ch' + n, 'open:ch' + n, i ? 'quiet' : 'main')), READY.games.map(id => go([GAMES[id][1], GAMES[id][2]], id, 'open:' + id, 'quiet')), button({ text: S.home, kind: 'text', act: 'home', onclick: () => app.go('start') })))));
}
