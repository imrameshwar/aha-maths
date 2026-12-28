import { el, T, num, calm } from '../core.js';
import { tx } from './buttons.js';

// Progress in a chapter: lamps along the wire, squares are resting places. set(i) moves on.
export function progress({ stops, at = 0 }) {                             // stops: ['scene','scene','rest','scene', …]
  const box = el('div.wireline', { role: 'img' });
  const set = n => {
    box.replaceChildren(...stops.flatMap((s, i) => [i ? el('i' + (i <= n ? '.done' : '')) : null, el('b' + (s === 'rest' ? '.stop' : '') + (i < n ? '.done' : i === n ? '.now' : ''))]).filter(Boolean));
    box.setAttribute('aria-label', T(`Part ${n + 1} of ${stops.length}`, `${stops.length} में से हिस्सा ${n + 1}`));
  };
  box.set = set; set(at); return box;
}
// Nothing is ever locked: now, done, open.
export function levels({ count, now, done = [], names = [], onpick }) {
  return el('nav.levels', { ariaLabel: T('Levels', 'स्तर') }, Array.from({ length: count }, (_, i) => {
    const n = i + 1, b = el('button.level' + (done.includes(n) ? '.done' : ''), { type: 'button', onclick: () => onpick?.(n) }, `${n}`);
    b.dataset.act = `level:${n}`; if (n === now) b.setAttribute('aria-current', 'true');
    b.setAttribute('aria-label', [T('Level', 'स्तर'), n, names[i] && tx(names[i]), done.includes(n) ? T('done', 'हो गया') : ''].filter(Boolean).join(' ')); return b;
  }));
}
// The Address Strip. from..to is what is drawn; dark is where the light can still be (one or two gaps).
//   strip({ from: -2, to: 2, marks: [-2, -1, 0, 1, 2], dark: [[-2, -1], [1, 2]], metres: '1,000', line: [en, hi] })
//   s.shrink([[1, 2]], { metres, line }) closes the gap and leaves the place it had in pale teal.
export function strip({ from, to, marks, dark, metres, line, names = {} }) {
  const W = 340, L = 16, y = 40, x = v => L + (v - from) / (to - from) * (W - 2 * L), NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${W} 74`); s.setAttribute('aria-hidden', 'true');
  const add = (tag, at, cls, text) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute('class', cls); for (const k in at) e.setAttribute(k, at[k]); if (text !== undefined) e.textContent = text; s.append(e); return e; };
  const m = el('p.metres'), l = el('p.line'), box = el('section.strip', {}, s, m, l);
  box.setAttribute('aria-label', T('Where the light can be', 'रोशनी कहाँ हो सकती है'));
  let now;
  function draw(gaps, old) {
    s.replaceChildren(); now = gaps;
    add('line', { x1: 2, x2: W - 2, y1: y, y2: y }, 'cable');
    old?.forEach(([a, b]) => add('rect', { x: x(a), y: y - 11, width: x(b) - x(a), height: 22, rx: 2 }, 'gone'));
    for (const [a, b] of gaps) {
      add('rect', { x: x(a) + 5, y: y - 13, width: Math.max(x(b) - x(a) - 10, 5), height: 26, rx: 2 }, 'dark');
      add('path', { d: `M${x(a) + 5} ${y - 19}v-6M${x(b) - 5} ${y - 19}v-6M${x(a) + 5} ${y - 22}H${x(b) - 5}`, fill: 'none' }, 'width');
      add('circle', { cx: (x(a) + x(b)) / 2 + (x(b) - x(a)) * 0.02, cy: y, r: 3.5 }, 'guess');
    }
    for (const v of marks) {
      add('circle', { cx: x(v), cy: y, r: 10 }, 'halo'); add('circle', { cx: x(v), cy: y, r: v === 0 ? 6 : 5 }, v === 0 ? 'lampdot' : 'lampdot');
      if (v === 0) add('circle', { cx: x(v), cy: y, r: 10 }, 'zero');
      add('text', { x: x(v), y: 70 }, '', names[v] ?? num(v));
    }
  }
  const words = (a, b) => { m.textContent = a ? T(`The dark part is ${a} m long.`, `अँधेरा हिस्सा ${a} मी लंबा है।`).replace(/ (?=m |मी )/, '\u00a0') : ''; l.textContent = b ? tx(b) : ''; };
  draw(dark); words(metres, line);
  box.shrink = (gaps, { metres: a, line: b } = {}) => {
    const old = now, run = k => draw(gaps.map(([p, q]) => { const o = old.find(([c, d]) => c <= p && d >= q) || [p, q]; return [o[0] + (p - o[0]) * k, o[1] + (q - o[1]) * k]; }), old);
    words(a, b);
    if (calm()) return run(1);
    const t0 = performance.now(), tick = t => { const k = Math.min(1, (t - t0) / 900), e = 1 - (1 - k) ** 3; run(e); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  };
  return box;
}
// "Whose shift?": up to four marks, kept on this phone only.
const M = {
  kite: [['Kite', 'पतंग'], '#C9553A', '<path d="M32 6 54 28 32 50 10 28zM32 6v44M10 28h44M32 50c6 3-4 6 2 11"/>'],
  mango: [['Mango', 'आम'], '#B97A16', '<path d="M34 14c16 0 22 14 16 27S26 58 16 48s-4-16 2-22 6-12 16-12zM34 14c-1-4 1-7 5-9M36 12c6-7 13-6 16-3-5 6-11 6-16 3z"/>'],
  drum: [['Drum', 'ढोल'], '#1C7F73', '<path d="M14 18v26c0 5 8 9 18 9s18-4 18-9V18"/><ellipse cx="32" cy="18" rx="18" ry="8"/><path d="m14 26 9 24 9-22 9 22 9-24M54 6 40 17"/>'],
  bell: [['Bell', 'घंटी'], '#7A5BA0', '<path d="M12 46c6-5 5-12 6-20 1-9 6-14 14-14s13 5 14 14c1 8 0 15 6 20zM32 12V6M26 46c0 8 12 8 12 0"/>'],
};
export function marks({ value, onpick }) {
  const box = el('div.marks', { role: 'radiogroup', ariaLabel: T('Whose shift?', 'किसकी पाली?') });
  const set = v => [...box.children].forEach(b => b.setAttribute('aria-checked', b.dataset.act === 'mark:' + v));
  box.append(...Object.entries(M).map(([k, [name, hue, d]]) => { const b = el('button.mark', { type: 'button', role: 'radio', onclick: () => { set(k); onpick?.(k); } }); b.innerHTML = `<svg viewBox="0 0 64 64" style="--hue:${hue}">${d}</svg><i></i>`; b.setAttribute('aria-label', tx(name)); b.dataset.act = 'mark:' + k; return b; }));
  set(value); return box;
}
export const markArt = k => (M[k] ? `<svg viewBox="0 0 64 64" style="fill:${M[k][1]};stroke:#F4EDDD;stroke-width:2;stroke-linejoin:round">${M[k][2]}</svg>` : '');
