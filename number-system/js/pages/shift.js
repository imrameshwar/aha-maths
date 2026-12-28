// "Whose shift?": asked once, after the first door. Up to four marks, kept on this phone only.
import { T, get, set, el, shift, calm } from '../core.js';
import { button } from '../ui/buttons.js';
import { marks } from '../ui/where.js';
import { sheet } from '../ui/sheet.js';
import { shift as S } from './words-first.js';

export function askShift(then = () => {}) {
  let done = false; const end = () => { if (!done) { done = true; then(); } };
  const s = sheet({ title: S.who, onclose: end, body: [el('p.quiet', { style: 'margin-bottom:1rem' }, T(...S.note)),
    marks({ value: get('who', null), onpick: k => { shift(k); setTimeout(() => s.shut(), calm() ? 0 : 320); } }), !get('who', null) && button({ text: S.skip, kind: 'text', act: 'not-now', onclick: () => s.shut() })].filter(Boolean) });
  return s;
}
export function firstShift(app, then) { if (get('asked-who', false) || get('who', null)) return then(); set('asked-who', true); askShift(then); }
