import { el, T } from '../core.js';
import { ico } from './icons.js';

export const tx = x => (Array.isArray(x) ? T(...x) : x);        // a pair ['English', 'हिंदी'], or a finished string
const CLASS = { main: 'btn-main', quiet: 'btn-quiet', stamp: 'btn-stamp', return: 'btn-return', text: 'btn-text' };

export function button({ text, kind = 'main', act, icon, iconAfter, wide, disabled = false, onclick, label }) {
  const b = el('button.' + CLASS[kind] + (wide ? '.wide' : ''), { type: 'button', disabled, onclick }, icon && ico(icon), el('span', {}, tx(text)), iconAfter && ico(iconAfter));
  if (act) b.dataset.act = act;
  if (label) b.setAttribute('aria-label', tx(label));
  b.busy = on => { b.classList.toggle('is-busy', on); b.setAttribute('aria-busy', on); };
  return b;
}
// word: a short word under the picture, for tools whose picture alone could puzzle somebody
export function iconButton({ icon, label, word, act, onPic, pressed, disabled = false, onclick }) {
  const b = el('button.btn-icon' + (onPic ? '.on-pic' : '') + (word ? '.worded' : ''), { type: 'button', disabled, onclick, title: tx(label) }, ico(icon), word && el('span', { ariaHidden: 'true' }, tx(word)));
  b.setAttribute('aria-label', tx(label));
  if (act) b.dataset.act = act;
  if (pressed !== undefined) b.setAttribute('aria-pressed', pressed);
  b.icon = name => b.replaceChildren(ico(name));
  return b;
}
// One plate does one thing to one kind of object. art: an <svg> node or our own fixed svg text.
export function plate({ sign = '', art, count, label, act, disabled = false, onclick, name }) {
  const pic = el('span.art', { ariaHidden: 'true' });
  if (typeof art === 'string') pic.innerHTML = art; else if (art) pic.append(art);
  const n = el('span.count');
  const b = el('button.plate', { type: 'button', disabled, onclick }, sign && el('span.sgn', { ariaHidden: 'true' }, sign), pic, el('span.word', {}, tx(label), n));
  if (act) b.dataset.act = act;
  if (name) b.setAttribute('aria-label', tx(name));
  b.count = c => { n.textContent = c === undefined ? '' : `×${c}`; };
  b.count(count);
  const ends = ['pointerup', 'pointercancel'], up = () => { b.classList.remove('is-down'); for (const e of ends) window.removeEventListener(e, up); };
  b.addEventListener('pointerdown', () => { if (b.disabled) return; b.classList.add('is-down'); for (const e of ends) window.addEventListener(e, up, { passive: true }); });   // on the window only while pressed: a listener left there keeps the whole old game in memory
  return b;
}
export const row = (...kids) => el('div.row', {}, ...kids);
export const stoneArt = '<svg viewBox="0 0 44 40"><path d="M22 0v9" stroke="#B8BCBC" stroke-width="2.500"/><path d="M8 11 35 9l5 26-34 3z" fill="#8FA0B0"/><path d="m8 11 27-2-6 5-19 1.500z" fill="#B7C5D1"/><text x="23" y="32" font-family="Yatra One" font-size="16" text-anchor="middle" fill="#111C28">−1</text></svg>';
export const balloonArt = '<svg viewBox="0 0 44 40"><path d="M22 40c-3-4 3-5 0-9" fill="none" stroke="#B8BCBC" stroke-width="2"/><path d="M22 0c10 0 15 7 15 14S29 30 22 31C15 30 7 21 7 14S12 0 22 0z" fill="#F08A5D"/><path d="M14 6c-3 3-3 6-3 8" fill="none" stroke="#FFD3BA" stroke-width="2.500" stroke-linecap="round"/><text x="22" y="21" font-family="Yatra One" font-size="15" text-anchor="middle" fill="#2A1108">+1</text></svg>';
