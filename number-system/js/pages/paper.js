// The official map: whole lamps only, no numbers yet. A pin will not stay in it, wherever it is put.
import { el, T, calm } from '../core.js';
import { play, feel } from '../sound.js';
import { portrait, loadMarks } from '../models/portrait.js';
import { opening as O } from './words-first.js';

const LAMPS = [28, 74, 120, 212, 258, 304], Y = x => 96 + Math.sin(x / 46) * 7;   // the Depot stands in the middle; nothing says on which side anything is
const hills = [[30, 52, 1], [64, 36, 0.8], [272, 44, 1], [300, 152, 0.9], [44, 158, 1.1], [150, 162, 0.7], [226, 30, 0.7]];
const MAP = `<svg viewBox="0 0 332 196" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="pm-a" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cdb684"/><stop offset=".05" stop-color="#efdfba"/><stop offset=".32" stop-color="#f1e3c2"/><stop offset=".335" stop-color="#dcc797"/><stop offset=".35" stop-color="#eddcb5"/><stop offset=".65" stop-color="#f1e3c2"/><stop offset=".665" stop-color="#dcc797"/><stop offset=".68" stop-color="#ecdab2"/><stop offset=".96" stop-color="#e6d3a6"/><stop offset="1" stop-color="#bfa671"/></linearGradient></defs>
<path fill="url(#pm-a)" d="M2 0H330L332 40 329 92 332 150 330 196H2L0 140 3 88 0 44z"/><path fill="none" stroke="#6b4e33" stroke-opacity=".28" d="M10 8H322V190H10zM12.500 10.500H319.500V187.500H12.500z"/>
<g fill="none" stroke="#6b4e33" stroke-opacity=".34">${hills.map(([x, y, k]) => [26, 17, 8].map((r, i) => `<path d="M${x - r * k} ${y + i}c${r * 0.3 * k}-${r * 0.72 * k} ${r * 1.5 * k}-${r * 0.8 * k} ${r * 2 * k} 1s-${r * 1.6 * k} ${r * 0.8 * k}-${r * 2 * k}-1z"/>`).join('')).join('')}</g>
<g stroke="#2a1c12" fill="none"><path stroke-width="2.200" d="M12 ${Y(12)}${Array.from({ length: 31 }, (_, i) => `L${12 + (i + 1) * 9.9} ${Y(12 + (i + 1) * 9.9).toFixed(1)}`).join('')}"/><path stroke-width=".9" stroke-opacity=".6" d="M12 ${Y(12) + 5}${Array.from({ length: 31 }, (_, i) => `L${12 + (i + 1) * 9.9} ${(Y(12 + (i + 1) * 9.9) + 5).toFixed(1)}`).join('')}"/></g>
<g stroke="#2a1c12" stroke-width="1.600" fill="#f8efd8">${LAMPS.map(x => `<path d="M${x} ${Y(x)}v-9"/><circle cx="${x}" cy="${Y(x) - 13}" r="4.600"/>`).join('')}</g>
<g transform="translate(166 ${Y(166)})"><path fill="#2a1c12" d="M-13 2v-15h26V2zM-17-12 0-25l17 13z"/><path fill="#f1e3c2" d="M-4 2v-9h8v9z"/></g>
<g transform="translate(294 166)" stroke="#6b4e33" fill="none" stroke-opacity=".7"><circle r="11"/><path d="M0-15 3 0 0 15-3 0zM-15 0 0-3 15 0 0 3z" fill="#6b4e33" fill-opacity=".45"/></g></svg>`;
const PIN = '<svg viewBox="0 0 56 76" aria-hidden="true"><path d="M27 36h2.600l-1.100 38z" fill="#5d6f80"/><path d="M28.500 36h1.300l-1.300 38z" fill="#26333f"/><circle cx="28" cy="22" r="16" fill="#1c7f73"/><circle cx="27" cy="20.500" r="14" fill="#57d3be"/><path d="M17 17c1-5 5-8 9-8" fill="none" stroke="#d9fff7" stroke-width="3" stroke-linecap="round"/></svg>';
const TIP = [28, 74];                                                     // where the point is, inside the 56 × 76 drawing

export function mapSheet(box, { light, onslip }) {
  let alive = true, held = null, busy = false, run = 0, slips = 0, at = [0, 0, 0], boxOf = null, clerk = null, wantClerk = false;
  const map = el('div.op-map'), scroll = el('div.op-scroll', { ariaHidden: 'true' }), pin = el('button.op-pin', { type: 'button', ariaLabel: T(...O.pin) }), ring = el('span.op-ring', { ariaHidden: 'true' });
  map.innerHTML = MAP; pin.innerHTML = PIN; pin.dataset.act = 'pin';
  const wrap = el('div.op-paper', {}, map, scroll, ring, pin); box.querySelector('.op-low').before(wrap);
  const css = ([x, y, r]) => `translate(${x - TIP[0]}px,${y - TIP[1]}px) rotate(${r}deg)`;
  const set = p => { at = p; pin.style.transform = css(p); };
  const area = () => { const w = wrap.getBoundingClientRect(), m = map.getBoundingClientRect(); return { x0: m.left - w.left, x1: m.right - w.left, y0: m.top - w.top, y1: m.bottom - w.top, W: w.width, H: w.height, ox: w.left, oy: w.top }; };
  const rest = () => { const a = area(); return [a.x0 + (a.x1 - a.x0) * 0.5, a.y1 + 1, 64]; };
  const lie = () => { set(rest()); ring.style.transform = `translate(${at[0]}px,${at[1]}px)`; };
  async function glide(frames, ms, easing = 'linear') {
    const end = frames.at(-1); if (calm() || !alive) return set(end);
    const a = pin.animate(frames.map(f => ({ transform: css(f), ...(f[3] ? { offset: f[3] } : {}) })), { duration: ms, easing }); set(end); await a.finished.catch(() => {});
  }
  // Let go: it stands for a moment, leans, slides down the paper into the rolled edge.
  async function fall([x, y]) {
    const me = ++run, a = area(), end = rest(), ok = () => alive && me === run && !held; busy = true; ring.hidden = true;
    const on = x > a.x0 + 4 && x < a.x1 - 4 && y > a.y0 && y < a.y1 - 6, lean = x > end[0] ? -1 : 1;
    if (on) {
      await glide([[x, y - 9, 0], [x, y, 0]], 80, 'ease-in'); if (!ok()) return; play.tick?.(); feel('tick');
      await glide([[x, y, 0], [x, y, 0, 0.45], [x, y, 7 * lean, 0.6], [x, y, -5 * lean, 0.75], [x, y, 62 * lean]], 860, 'ease-in-out'); if (!ok()) return;
    } else await glide([[x, y, 0], [x, y - 5, -8 * lean]], 150, 'ease-out');
    if (!ok()) return;
    const nx = Math.max(a.x0 + 26, Math.min(a.x1 - 26, x + 14 * lean)), far = Math.max(0, end[1] - y);
    await glide([[x, y, (on ? 62 : -8) * lean], [nx, end[1], 66 * lean]], 180 + Math.sqrt(far) * 26, 'cubic-bezier(.55,.05,.85,.5)'); if (!ok()) return; play.thud?.({ vol: 0.35 }); feel('tick');
    await glide([[nx, end[1], 66 * lean], [nx, end[1] - 9, 56 * lean], [nx, end[1], 66 * lean]], 220, 'ease-out'); if (!ok()) return;
    busy = false; slips++; ring.hidden = false; ring.style.transform = `translate(${nx}px,${end[1]}px)`; onslip();
  }
  const local = e => { const a = area(); return [e.clientX - a.ox, e.clientY - a.oy]; };
  const move = e => { if (!held || e.pointerId !== held.id) return; const [x, y] = local(e), a = area(); held.far ||= Math.hypot(x - held.x, y - held.y) > 6; if (!held.far) return;
    set([Math.max(12, Math.min(a.W - 12, x + held.dx)), Math.max(30, Math.min(a.H - 4, y + held.dy)), 0]); };
  const up = e => { if (!held || e.pointerId !== held.id) return; const far = held.far; held = null; pin.classList.remove('is-held'); if (far && e.type !== 'pointercancel') return fall(at); lie(); busy = false; ring.hidden = false; if (!calm()) pin.animate([{ transform: css(at) }, { transform: css([at[0], at[1] - 16, 20]) }, { transform: css(at) }], { duration: 320, easing: 'ease-out' }); };
  pin.addEventListener('pointerdown', e => { if (held || e.button > 0) return; e.preventDefault(); run++; busy = true; const [x, y] = local(e); held = { id: e.pointerId, x, y, dx: 0, dy: e.pointerType === 'mouse' ? 34 : -4 }; ring.hidden = true; pin.classList.add('is-held'); play.tick?.(); });   // on a phone the pin stands above the finger
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  map.addEventListener('pointerup', e => { if (!held && !busy) fly(local(e)); });                                             // a tap on the paper also puts it there
  async function fly(p) { run++; busy = true; ring.hidden = true; const from = at, me = run, a = area(); await glide([from, [(from[0] + p[0]) / 2, Math.max(36, Math.min(from[1], p[1]) - 24), 8], [p[0], p[1] - 9, 0]], 460, 'ease-in-out'); if (alive && me === run && a) fall(p); }
  pin.addEventListener('keydown', e => { const d = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
    if (d) { e.preventDefault(); e.stopPropagation(); run++; busy = false; const a = area(); ring.hidden = true; set([Math.max(12, Math.min(a.W - 12, at[0] + d[0])), Math.max(30, Math.min(a.H - 4, at[1] + d[1])), 0]); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!busy) fall(at); } });
  const lay = () => { const p = light(), b = box.getBoundingClientRect(), h = box.querySelector('.op-host').getBoundingClientRect(); if (p) wrap.style.setProperty('--light', `${Math.round(p[1] * h.height + h.top - b.top)}px`); if (!held && !busy) lie(); };
  addEventListener('resize', lay); lay(); wrap.classList.add('is-open'); pin.classList.add('is-in');
  async function pakka(on) { wantClerk = on; if (!on) { clerk?.remove(); clerk = null; return; } if (clerk) return; await loadMarks(); if (!alive || !wantClerk || clerk) return; clerk = el('div.op-clerk', { ariaHidden: 'true' }, portrait('pakka', { height: 150, turn: -0.35, lamp: [-0.9, 1.4, 2.2], power: 5 })); wrap.append(clerk); }
  const off = () => { alive = false; removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('resize', lay); };
  return {
    pakka, put() { if (busy || held) return; const p = light(), a = area(), h = box.querySelector('.op-host').getBoundingClientRect(); fly(slips % 2 || !p ? [a.x0 + (a.x1 - a.x0) * (0.2 + 0.6 * ((slips * 0.37) % 1)), (a.y0 + a.y1) / 2] : [p[0] * h.width + h.left - a.ox, p[1] * h.height + h.top - a.oy]); },
    get slips() { return slips; }, get pin() { return at.map(Math.round); }, get busy() { return busy || !!held; },
    where(n) { const a = area(); return n === 'pin' ? (r => [r.left + r.width / 2, r.top + r.height / 2])(pin.querySelector('circle').getBoundingClientRect()) : n === 'map' ? [a.ox + (a.x0 + a.x1) / 2, a.oy + (a.y0 + a.y1) / 2] : null; },
    away() { off(); wrap.classList.add('is-away'); setTimeout(() => wrap.remove(), calm() ? 0 : 420); }, dispose() { off(); wrap.remove(); },
  };
}
