// #map: the official map again, now with the nine chapters as lamps on the Line. What is not built yet is drawn in pencil.
import { el, get, set } from '../core.js';
import { tx } from '../ui/buttons.js';
import { CHAPTERS } from './start.js';
import { map as M } from './words.js';
import { GAMES, gameArt, gameReady, chapterReady, pageReady } from './ready.js';
import { top } from './top.js';

const PIN = '<svg viewBox="0 0 28 40" aria-hidden="true"><path d="M13 18h2l-1 21z" fill="#26333f"/><circle cx="14" cy="11" r="9.500" fill="#1c7f73"/><circle cx="13.500" cy="10.300" r="8.300" fill="#57d3be"/><path d="M8 9c.5-3 2.500-4.500 5-4.800" fill="none" stroke="#d9fff7" stroke-width="2" stroke-linecap="round"/></svg>';
export default async function (root, params, app) {
  const last = +/\d/.exec(get('last', '') || '')?.[0] || 0, done = get('done', []); app.title(...M.title);
  const link = (hash, act, cls, ...kids) => { const a = el('a' + cls, { href: '#' + hash }, ...kids); a.dataset.act = act; return a; };
  const opened = n => !!(get('ch' + n) || last === n || done.includes(n));
  const stop = (c, i) => {
    const n = i + 1, ok = chapterReady(n), [id, [, en, hi]] = Object.entries(GAMES)[i], g = gameReady(id), open = g && (opened(n) || !ok || get('done-' + id, []).length > 0), art = el('span.gi'), name = [en, hi];
    art.innerHTML = gameArt[id]; const here = el('span.here-pin', { title: tx(M.you) }); here.innerHTML = PIN;
    return el('li' + (ok ? '' : '.pencil') + (done.includes(n) ? '.done' : ''), {},
      link('ch' + n, 'ch:' + n, '.map-chap', el('span.map-lamp', {}, `${n}`), el('span.t', {}, tx(c)), last === n && here, last === n && el('span.sr', {}, tx(M.you)), !ok && el('span.sr', {}, tx(M.pencil))),
      open || !g ? link(id, 'game:' + id, '.map-game' + (g ? '' : '.pencil'), art, el('span', {}, tx(name))) : el('p.map-game.map-later', {}, art, el('span', {}, tx(name), el('small', {}, tx(M.opens).replace('{n}', n)))));
  };
  const place = (id, hash, ok = true) => link(hash, id, '.map-place' + (ok ? '' : '.pencil'), tx(M[id]));
  root.append(el('section.map-page', {}, top(app, { title: M.title }), el('div.map-night', { ariaHidden: 'true' }), el('div.chart', {}, el('p.map-key', {}, tx(M.pencil)), el('ol.map-line', { ariaLabel: tx(M.chapters) }, CHAPTERS.map(stop)),
    el('nav.map-places', { ariaLabel: tx(M.more) }, place('ways', 'doors'), place('practice', 'practice', pageReady('practice')), place('shop', 'shop', pageReady('shop')), place('daily', 'daily-1', pageReady('daily')), place('family', 'family'), place('settings', 'settings'), (() => { const a = place('again', 'opening'); a.addEventListener('click', () => set('opening', null)); return a; })()))));
  window.__aha = { page: 'map', step: 'map', state: () => ({ last, done }) };
  return { dispose() {} };
}
