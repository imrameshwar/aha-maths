// The CUT wheel: a heavy steel drum lying on its side. Drag it, flick it, press − and +, or use the arrow keys. It clicks at every number.
import { el, T, calm } from '../../core.js';
import { tx, button } from '../../ui/index.js';

export function makeDial({ value, min, max, word, name, act = 'cut', onchange }) {
  const tape = el('div.tape', { ariaHidden: 'true' }), ribs = el('div.ribs', { ariaHidden: 'true' }), wheel = el('div.wheel', { tabIndex: 0, role: 'spinbutton' }, ribs, tape, el('span.wheel-word', { ariaHidden: 'true' }, tx(word)));
  wheel.dataset.act = act; for (const [k, v] of Object.entries({ 'aria-label': tx(name), 'aria-valuemin': min, 'aria-valuemax': max })) wheel.setAttribute(k, v);
  const mk = (sign, d, key) => { const b = button({ text: sign, kind: 'quiet', act: `${act}:${key}`, label: d > 0 ? ['One more', 'एक ज़्यादा'] : ['One less', 'एक कम'] }); let t = 0, held = false; const stop = () => clearTimeout(t);
    b.addEventListener('pointerdown', () => { held = false; let ms = 150; const go = () => { held = true; to(goal + d); ms = Math.max(38, ms * 0.93); t = setTimeout(go, ms); }; t = setTimeout(go, 400); }); for (const e of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(e, stop); b.addEventListener('click', () => { if (!held) to(goal + d); held = false; }); return b; };
  const less = mk('−', -1, 'down'), more = mk('+', 1, 'up'), box = el('div.cut', {}, less, wheel, more), spans = Array.from({ length: 7 }, () => tape.appendChild(el('span')));
  let goal = value, pos = value, v = 0, raf = 0, last = 0, grip = null, spin = false; const keep = x => Math.max(min, Math.min(max, x)), PX = max > 40 ? 27 : 40;
  const paint = () => {
    const mid = Math.round(pos), w = wheel.clientWidth / 2 || 90;
    spans.forEach((s, i) => { const n = mid + i - 3, a = (n - pos) * 0.5; const on = n >= min && n <= max && Math.abs(a) < 1.4; s.style.visibility = on ? '' : 'hidden'; if (!on) return; if (s.textContent !== `${n}`) s.textContent = n; s.style.transform = `translateX(${(Math.sin(a) * w * 0.92).toFixed(1)}px) scaleX(${Math.cos(a).toFixed(3)}) scale(${(1 - 0.34 * Math.min(1, Math.abs(n - pos))).toFixed(3)})`; s.classList.toggle('on', n === goal); });
    ribs.style.backgroundPositionX = `${(-pos * w * 0.44).toFixed(1)}px`;
  };
  const say = () => { wheel.setAttribute('aria-valuenow', goal); less.disabled = goal === min; more.disabled = goal === max; };
  const tell = n => { if (n === goal) return; goal = n; say(); onchange?.(n); };
  const loop = now => {
    raf = 0; const dt = Math.min(0.04, (now - last) / 1000 || 0.016); last = now;
    if (grip) { v = v * 0.6 + (grip.pos - pos) / dt * 0.4; pos = grip.pos; tell(keep(Math.round(pos))); }
    else if (spin && Math.abs(v) > 7) { pos += v * dt; v *= Math.exp(-dt * 3.6); if (pos < min || pos > max) { pos = keep(pos); v = 0; } tell(keep(Math.round(pos))); }                      // still spinning
    else { spin = false; v += ((goal - pos) * 520 - v * 27) * dt; pos += v * dt; if (Math.abs(goal - pos) < 0.004 && Math.abs(v) < 0.05) { pos = goal; v = 0; paint(); return; } }                  // falls into its notch
    paint(); raf = requestAnimationFrame(loop);
  };
  const run = () => { if (calm() && !grip) { pos = goal; v = 0; return paint(); } if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  function to(n) { n = keep(n); v = 0; spin = false; tell(n); run(); }
  wheel.addEventListener('pointerdown', e => { if (grip || e.button > 0) return; e.preventDefault(); wheel.focus({ preventScroll: true }); wheel.setPointerCapture(e.pointerId); grip = { x: e.clientX, from: pos, pos, id: e.pointerId, moved: false }; wheel.classList.add('is-down'); run(); });
  wheel.addEventListener('pointermove', e => { if (grip?.id !== e.pointerId) return; const d = grip.x - e.clientX; if (Math.abs(d) > 5) grip.moved = true; const p = grip.from + d / PX; grip.pos = p < min ? min + (p - min) * 0.25 : p > max ? max + (p - max) * 0.25 : p; });
  for (const n of ['pointerup', 'pointercancel']) wheel.addEventListener(n, e => { if (grip?.id !== e.pointerId) return; const g = grip; grip = null; wheel.classList.remove('is-down'); if (!g.moved && n === 'pointerup') { const r = wheel.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5; v = 0; if (Math.abs(x) > 0.14) return to(goal + Math.sign(x)); } spin = !calm(); if (Math.abs(v) < 7) v *= 0.3; run(); });
  wheel.addEventListener('keydown', e => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10, Home: -999, End: 999 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); to(goal + d); } });
  Object.assign(box, { wheel, set(n) { if (n === goal) return; spin = false; goal = keep(n); say(); run(); }, stop() { cancelAnimationFrame(raf); } }); Object.defineProperty(box, 'value', { get: () => goal });
  const seen = new ResizeObserver(paint); seen.observe(wheel); say(); return box;
}
