import { el, T, num } from '../core.js';
import { tx, button } from './buttons.js';

const repeat = (b, fn) => {                                             // hold to keep going
  let t; const stop = () => clearTimeout(t);
  b.addEventListener('pointerdown', () => { const go = ms => { t = setTimeout(() => { fn(); go(90); }, ms); }; go(420); });
  for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, stop);
  b.addEventListener('click', fn);
};
// A drum of numbers: up is greater. Buttons, drag, arrow keys.
export function dial({ value = 0, min = -12, max = 12, label = ['Number', 'संख्या'], small = false, act = 'dial', onchange }) {
  const reel = el('div.reel'), H = 3.2;
  const drum = el('div.drum', { tabIndex: 0, role: 'spinbutton' }, reel), spans = new Map();
  for (const [k, v] of Object.entries({ 'aria-label': tx(label), 'aria-valuemin': min, 'aria-valuemax': max })) drum.setAttribute(k, v);
  const mk = (sign, d, name) => { const b = button({ text: sign, kind: 'quiet', act: `${act}:${name}`, label: d > 0 ? ['One more', 'एक ज़्यादा'] : ['One less', 'एक कम'] }); repeat(b, () => set(value + d)); return b; };
  const less = mk('−', -1, 'down'), more = mk('+', 1, 'up');
  function set(v, quiet) {
    v = Math.max(min, Math.min(max, v)); const moved = v !== value; value = v;
    for (let n = v - 3; n <= v + 3; n++) if (n >= min && n <= max && !spans.has(n)) { const s = el('span', {}, num(n)); s.style.top = `${-n * H}rem`; spans.set(n, s); reel.append(s); }
    spans.forEach((s, n) => s.classList.toggle('on', n === v));
    reel.style.transform = `translateY(${v * H}rem)`;
    drum.setAttribute('aria-valuenow', v); drum.setAttribute('aria-valuetext', num(v)); less.disabled = v === min; more.disabled = v === max;
    if (moved && !quiet) onchange?.(v);
  }
  let y0 = null, v0;
  drum.addEventListener('pointerdown', e => { y0 = e.clientY; v0 = value; drum.setPointerCapture(e.pointerId); });
  drum.addEventListener('pointermove', e => { if (y0 !== null) set(v0 + Math.round((e.clientY - y0) / 40)); });
  for (const e of ['pointerup', 'pointercancel']) drum.addEventListener(e, () => { y0 = null; });
  drum.addEventListener('keydown', e => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); set(value + d); } });
  const box = el('div.dial' + (small ? '.small' : ''), {}, less, drum, more);
  box.set = v => set(v, true); Object.defineProperty(box, 'value', { get: () => value });
  set(value, true); return box;
}
export function keypad({ onchange, minus = false, point = false, max = 6 } = {}) {
  let v = '';
  const out = el('output', { ariaLive: 'polite' }, '\u00a0');
  const tap = k => { if (k === 'del') v = v.slice(0, -1); else if (k === '−') v = v[0] === '−' ? v.slice(1) : '−' + v; else if (k === '.' ? !v.includes('.') : v.replace(/\D/g, '').length < max) v += k; out.textContent = v || '\u00a0'; onchange?.(v); };
  const keys = [...'1234567890', point && '.', minus && '−', 'del'].filter(Boolean).map(k => button({ text: k === 'del' ? '⌫' : k, kind: 'quiet', act: `key:${k === '−' ? 'minus' : k === '.' ? 'point' : k}`, label: k === 'del' ? ['Rub out', 'मिटाइए'] : undefined, onclick: () => tap(k) }));
  const box = el('div.keypad', {}, out, el('div.keys' + (keys.length > 12 ? '.many' : ''), {}, keys));
  Object.defineProperty(box, 'value', { get: () => v }); return box;
}
export function slider({ min = 0, max = 10, step = 1, value = 0, label, ends, show = num, act = 'slider', disabled = false, oninput }) {
  const out = el('output'), i = el('input', { type: 'range', min, max, step, disabled });
  i.value = value; i.dataset.act = act; i.setAttribute('aria-label', tx(label));
  const draw = () => { out.textContent = show(+i.value); i.style.setProperty('--p', `${(i.value - min) / (max - min) * 100}%`); i.setAttribute('aria-valuetext', out.textContent); };
  i.addEventListener('input', () => { draw(); oninput?.(+i.value); }); draw();
  const box = el('div.slider', {}, el('div.top', {}, el('span', {}, tx(label)), out), i, ends && el('div.ends', {}, el('span', {}, tx(ends[0])), el('span', {}, tx(ends[1]))));
  box.input = i; return box;
}
export const dials = (...d) => el('div.dials', {}, d);
