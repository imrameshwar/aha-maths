import { el, T } from '../core.js';
import { tx, button, row } from './buttons.js';
import { ico } from './icons.js';

const arrows = (box, sel) => box.addEventListener('keydown', e => {
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  const all = [...box.querySelectorAll(sel)].filter(b => !b.disabled), i = all.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault(); e.stopPropagation(); all[(i + step + all.length) % all.length].focus();
});

// Answer cards. items: strings, pairs or { big: '−2', text }. across: short answers side by side.
export function choices({ items, label, across = false, chosen = null, onpick }) {
  const box = el('div.cards' + (across ? '.across' : ''), { role: 'radiogroup' });
  box.setAttribute('aria-label', tx(label || ['Answers', 'जवाब']));
  const cards = items.map((it, i) => {
    const o = typeof it === 'object' && !Array.isArray(it) ? it : { text: it };
    const c = el('button.card', { type: 'button', role: 'radio' }, o.big && el('span.big', {}, tx(o.big)), o.text && el('span', {}, tx(o.text)), ico('tick'));
    c.setAttribute('aria-checked', i === chosen); c.dataset.act = `choice:${i}`;
    c.onclick = () => { box.pick(i); onpick?.(i); };
    return c;
  });
  box.append(...cards); arrows(box, '.card');
  box.pick = i => cards.forEach((c, k) => c.setAttribute('aria-checked', k === i));
  box.lock = (on = true) => cards.forEach(c => { c.disabled = on; });
  return box;
}
const line = d => { const s = el('span', { ariaHidden: 'true' }); s.innerHTML = `<svg viewBox="0 0 56 12"><path d="${d}"/></svg>`; return s; };
// lock(true) until an answer is chosen, so that nothing jumps when it wakes.
export function sureness({ onpick, ask = ['How sure are you?', 'कितना भरोसा है?'] }) {
  const mk = (text, act, d) => { const b = button({ text, kind: 'quiet', act, onclick: () => onpick(act) }); b.prepend(line(d)); return b; };
  const box = el('div.sure', { role: 'group' }, el('p.q', {}, tx(ask)), row(mk(['Maybe', 'शायद'], 'maybe', 'M2 6c5-7 8 7 13 0s8 7 13 0 8 7 13 0 8 5 13 0'), mk(['Confident', 'भरोसा है'], 'confident', 'M2 6h52')));
  box.lock = (on = true) => { box.classList.toggle('off', on); box.querySelectorAll('button').forEach(b => { b.disabled = on; }); };
  return box;
}
export function verdict({ onpick, act = '' }) {
  return row(button({ text: ['Send back', 'लौटाइए'], kind: 'return', icon: 'send', act: 'send-back' + act, onclick: () => onpick('send-back') }),
    button({ text: ['Stamp', 'मुहर'], kind: 'stamp', icon: 'stamp', act: 'stamp' + act, onclick: () => onpick('stamp') }));
}
export const WAYS = { see: [['See it', 'देखिए'], 'hand'], work: [['Work it', 'कीजिए'], 'chalk'], break: [['Break it', 'तोड़िए'], 'crack'] };
export function paths({ value, only = ['see', 'work', 'break'], onpick }) {
  const box = el('div.ways', { role: 'radiogroup' });
  box.style.setProperty('--n', only.length); box.setAttribute('aria-label', T('How to go on', 'कैसे चलना है'));
  const set = v => box.querySelectorAll('.way').forEach(b => b.setAttribute('aria-checked', b.dataset.act === 'path:' + v));
  box.append(...only.map(k => { const b = el('button.way', { type: 'button', role: 'radio', onclick: () => { set(k); onpick?.(k); } }, ico(WAYS[k][1]), tx(WAYS[k][0])); b.dataset.act = 'path:' + k; return b; }));
  set(value); arrows(box, '.way'); return box;
}
// Tap the reasons in order; tap again to take one out. onchange([2, 0, …])
export function order({ items, onchange }) {
  let picked = [];
  const box = el('div.cards', { role: 'group' });
  const cards = items.map((it, i) => { const c = el('button.card', { type: 'button', onclick: () => { picked = picked.includes(i) ? picked.filter(x => x !== i) : [...picked, i]; draw(); onchange?.([...picked]); } }, el('span.ord'), el('span', {}, tx(it))); c.dataset.act = `tile:${i}`; return c; });
  const draw = () => cards.forEach((c, i) => { const at = picked.indexOf(i); c.firstChild.textContent = at < 0 ? '' : at + 1; c.setAttribute('aria-pressed', at >= 0); });
  box.append(...cards); draw(); return box;
}
