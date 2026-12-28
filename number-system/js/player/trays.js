// Two trays with cubes, rods and slabs, for the return questions. { h: slabs, t: rods, u: loose cubes }
import { el, T } from '../core.js';

const cube = (x, y, i = 0) => `<rect x="${x}" y="${y}" width="9" height="9" rx="1.5" fill="${i % 2 ? '#F0B65C' : '#FFC977'}"/>`;
const tray = ({ h = 0, t = 0, u = 0 }, x0, w) => {
  const top = 193, loose = u ? Math.min(u, 5) * 10.5 : 0;
  let out = `<path d="M${x0} 196h${w}l-7 20H${x0 + 7}z" fill="#5b3f2a"/><path d="M${x0} 196h${w}" stroke="#a87648" stroke-width="5" stroke-linecap="round"/>`;
  const step = h > 1 ? Math.min(20, (w - 20 - 98 - 8 - loose - t * 11.5) / (h - 1)) : 0;             // a slab is 10 rods wide; slabs stand one behind another
  let x = x0 + Math.max(10, w > 290 ? (w - (h ? 106 + (h - 1) * step : 0) - t * 11.5 - loose) / 2 : 0);       // one tray alone: its load stands in the middle
  for (let i = 0; i < h; i++) { out += `<g transform="translate(${x} ${top - 98})"><path d="M0 8 8 0h90v90l-8 8H0z" fill="#B8641A"/><path d="M0 8h90v90H0z" fill="#F0B65C"/><path d="M0 8h90v90H0z${Array.from({ length: 9 }, (_, k) => `M${(k + 1) * 9} 8v90M0 ${17 + k * 9}h90`).join('')}" fill="none" stroke="#7a3f0c" stroke-width=".900"/></g>`; x += step; }
  if (h) x += 98 - step + 8;
  for (let i = 0; i < t; i++) { out += `<g transform="translate(${x} ${top - 90})"><rect width="9" height="90" rx="1.500" fill="#FFC977"/><path d="M0 9h9M0 18h9M0 27h9M0 36h9M0 45h9M0 54h9M0 63h9M0 72h9M0 81h9" stroke="#7a3f0c"/></g>`; x += 11.5; }
  if (t) x += 5;
  for (let i = 0; i < u; i++) out += cube(x + (i % 5) * 10.5, top - 9 - Math.floor(i / 5) * 10.5, i);
  return out;
};
const says = o => [[o.h, 'slabs of 100', '100 की तख़्तियाँ'], [o.t, 'rods of 10', '10 की छड़ें'], [o.u, 'loose cubes', 'खुले घन']].filter(x => x[0]).map(([k, en, hi]) => `${k} ${T(en, hi)}`).join(', ');
export function trays({ left, right }, names = []) {
  const box = el('div.trays', { role: 'img', ariaLabel: [left, right].filter(Boolean).map(says).join(' · ') });
  const wide = left.h && right, W = wide ? 460 : left.h ? 330 : 320, cut = wide ? 268 : 160;
  const name = (x, i) => (names[i] ? `<text x="${x}" y="246" text-anchor="middle" font-family="Yatra One" font-size="${wide ? 28 : 22}" fill="#F4EDDD">${names[i]}</text>` : '');
  box.innerHTML = `<svg viewBox="0 60 ${W} 200" aria-hidden="true"><defs><radialGradient id="tr-lamp"><stop offset="0" stop-color="#ffb648" stop-opacity=".3"/><stop offset="1" stop-color="#ffb648" stop-opacity="0"/></radialGradient></defs><ellipse cx="${W / 2}" cy="150" rx="${W * 0.6}" ry="120" fill="url(#tr-lamp)"/>${right ? tray(left, 10, cut - 16) + tray(right, cut + 8, W - cut - 18) + name(cut / 2, 0) + name((cut + W) / 2, 1) : tray(left, 10, W - 20) + name(W / 2, 0)}</svg>`;
  return box;
}
