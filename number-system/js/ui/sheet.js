import { el, T } from '../core.js';
import { tx, iconButton } from './buttons.js';

// Slides up from the thumb on a phone, in from the right on a wide screen. Escape and a tap outside close it.
export function sheet({ title, body, onclose }) {
  const d = el('dialog.sheet', { ariaLabel: tx(title) });
  const shut = () => d.close();
  d.append(el('header', {}, el('h2', {}, tx(title)), iconButton({ icon: 'close', label: ['Close', 'बंद कीजिए'], act: 'close', onclick: shut })), ...[body].flat());
  d.addEventListener('click', e => { if (e.target === d) shut(); });
  d.addEventListener('close', () => { d.remove(); onclose?.(); });
  document.body.append(d); d.showModal(); d.shut = shut; return d;
}
// A lever: on or off. set(true) from outside does not call onchange.
export function lever({ text, note, on = false, act, onchange, disabled = false }) {
  const b = el('button.setting', { type: 'button', role: 'switch', disabled }, el('span', {}, tx(text), note && el('small', {}, tx(note))), el('span.lever'));
  const set = v => { on = v; b.setAttribute('aria-checked', v); };
  if (act) b.dataset.act = act;
  b.onclick = () => { set(!on); onchange?.(on); }; b.set = set; set(on); return b;
}
export function setting({ text, value, act, onclick }) {
  const b = el('button.setting', { type: 'button', onclick }, el('span', {}, tx(text)), value && el('span.val', {}, tx(value)));
  if (act) b.dataset.act = act; return b;
}
// The one settings sheet. app: { redraw() } from js/app.js
export async function openSettings(app, extra = []) {
  const { get, set, lang } = await import('../core.js');
  const d = sheet({ title: ['Settings', 'सेटिंग'], body: [
    setting({ text: ['Language', 'भाषा'], value: lang() === 'hi' ? 'English' : 'हिंदी', act: 'lang', onclick: () => { set('lang', lang() === 'hi' ? 'en' : 'hi'); d.shut(); app.redraw(); } }),
    lever({ text: ['Sound', 'आवाज़'], on: get('sound', false), act: 'sound', onchange: async v => (await import('../sound.js')).setSound(v) }),
    lever({ text: ['Read to me', 'पढ़कर सुनाइए'], on: get('read', false), act: 'read', onchange: v => { set('read', v); app.redraw(); } }),
    lever({ text: ['Flat picture', 'सपाट तस्वीर'], note: ['Same numbers, no 3D', 'वही संख्याएँ, 3D के बिना'], on: get('flat', false), act: 'flat', onchange: v => { set('flat', v); app.redraw(); } }),
    lever({ text: ['Less movement', 'कम हलचल'], on: get('calm', matchMedia('(prefers-reduced-motion: reduce)').matches), act: 'calm', onchange: v => { set('calm', v); app.redraw(); } }),
    ...extra ] });
  return d;
}
