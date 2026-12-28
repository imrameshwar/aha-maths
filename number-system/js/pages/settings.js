// #settings: everything about this phone, on one page.
import { el, get, set, lang, shift, forget } from '../core.js';
import { button, tx } from '../ui/buttons.js';
import { choices } from '../ui/choose.js';
import { marks } from '../ui/where.js';
import { sheet, lever, setting } from '../ui/sheet.js';
import { setSound } from '../sound.js';
import { settings as W, doors as D } from './words.js';
import { top } from './top.js';

const SIZES = [1, 1.25, 1.5], kept = () => { try { localStorage.setItem('aha-test', '1'); localStorage.removeItem('aha-test'); return true; } catch { return false; } };
let note = null;
export default async function (root, params, app) {
  app.title(...W.title); window.__aha = { page: 'settings', step: 'settings', state: () => ({ lang: lang(), sound: get('sound', false), read: get('read', false), flat: get('flat', false), calm: get('calm', null), text: get('text', 1), who: get('who', null), done: get('done', []) }) };
  const again = () => (kept() ? location.reload() : app.redraw());          // chapters keep their place in memory: start them afresh for the next person
  const redo = (k, v) => { set(k, v); app.redraw(); };
  const wipe = () => { const s = sheet({ title: W.clearAsk, body: [el('p', { style: 'margin:.25rem 0 1.25rem' }, tx(W.clearNote)), el('div.stack', {}, button({ text: W.keep, act: 'keep', wide: true, onclick: () => s.shut() }), button({ text: W.yes, kind: 'quiet', act: 'clear-yes', wide: true, onclick: () => { forget(); try { sessionStorage.setItem('aha-cleared', '1'); } catch { note = W.cleared; } s.shut(); again(); } }))] }); };
  try { if (sessionStorage.getItem('aha-cleared')) { sessionStorage.removeItem('aha-cleared'); note = W.cleared; } } catch { /* no storage */ }
  const size = choices({ items: SIZES.map((x, i) => ({ big: 'A', text: W.sizes[i] })), across: true, label: W.size, chosen: SIZES.indexOf(get('text', 1)), onpick: i => redo('text', SIZES[i]) }); size.classList.add('sizes'); [...size.children].forEach((b, i) => { b.dataset.act = `text:${i + 1}`; });
  root.append(el('section.set-page', {}, top(app, { title: W.title }), el('div.set', {},
    note && el('p.done-note', { role: 'status' }, tx(note)),
    el('section', {}, setting({ text: W.language, value: lang() === 'hi' ? 'English' : 'हिंदी', act: 'language', onclick: () => redo('lang', lang() === 'hi' ? 'en' : 'hi') }),
      lever({ text: W.sound, on: get('sound', false), act: 'sound', onchange: setSound }), lever({ text: W.read, note: W.readNote, on: get('read', false), act: 'read', onchange: v => set('read', v) }),
      lever({ text: W.flat, note: W.flatNote, on: get('flat', false), act: 'flat', onchange: v => set('flat', v) }), lever({ text: W.calm, on: get('calm', matchMedia('(prefers-reduced-motion: reduce)').matches), act: 'calm', onchange: v => redo('calm', v) })),
    el('section', {}, el('h2', {}, tx(W.size)), size),
    el('section', {}, el('h2', {}, tx(W.who)), el('p.quiet', {}, tx(W.whoNote)), marks({ value: get('who', null), onpick: k => { const had = get('who', null); if (had === k) return; shift(k); if (had) again(); } })),
    el('section', {}, button({ text: W.clear, kind: 'text', act: 'clear', onclick: wipe }), el('p.quiet', {}, tx(W.promise))))));
  note = null; return { dispose() {} };
}
