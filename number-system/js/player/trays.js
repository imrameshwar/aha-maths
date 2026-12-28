// Two trays with cubes, rods and slabs, for the return questions. { h: slabs, t: rods, u: loose cubes }
import { el, T } from '../core.js';

const cube = (x, y, i = 0) => `<rect x="${x}" y="${y}" width="9" height="9" rx="1.5" fill="${i % 2 ? '#F0B65C' : '#FFC977'}"/>`;
const tray = ({ h = 0, t = 0, u = 0 }, x0, w) => {
  let out = `<path d="M${x0} 196h${w}l-7 20H${x0 + 7}z" fill="#5b3f2a"/><path d="M${x0} 196h${w}" stroke="#a87648" stroke-width="5" stroke-linecap="round"/>`, x = x0 + 8;
  const floor = 193;
  const slab = Math.min(16, (w - 24 - (t ? 60 : 0) - Math.min(u, 5) * 11) / Math.max(1, h));      // slabs stand behind one another, all the same size
  for (let i = 0; i < h; i++) { out += `<g transform="translate(${x} ${floor - 84})"><path d="M0 8 8 0h56v76l-8 8H0z" fill="#B8641A"/><path d="M0 8h56v76H0z" fill="#F0B65C"/><path d="M0 8h56v76H0zM14 8v76M28 8v76M42 8v76M0 27h56M0 46h56M0 65h56" fill="none" stroke="#7a3f0c" stroke-width="1.200"/></g>`; x += slab; }
  if (h) x += 64 - slab + 8;
  for (let i = 0; i < t; i++) { out += `<g transform="translate(${x} ${floor - 90})"><rect width="9" height="90" rx="1.500" fill="#FFC977"/><path d="M0 9h9M0 18h9M0 27h9M0 36h9M0 45h9M0 54h9M0 63h9M0 72h9M0 81h9" stroke="#7a3f0c"/></g>`; x += 11.5; }
  if (t) x += 5;
  for (let i = 0; i < u; i++) out += cube(x + (i % 5) * 10.5, floor - 9 - Math.floor(i / 5) * 10.5, i);
  return out;
};
const says = o => [[o.h, 'slabs of 100', '100 की परतें'], [o.t, 'rods of 10', '10 की छड़ें'], [o.u, 'loose cubes', 'खुले घन']].filter(x => x[0]).map(([k, en, hi]) => `${k} ${T(en, hi)}`).join(', ');
export function trays({ left, right }, names = []) {
  const box = el('div.trays', { role: 'img', ariaLabel: [left, right].filter(Boolean).map(says).join(' · ') });
  const name = (x, i) => (names[i] ? `<text x="${x}" y="244" text-anchor="middle" font-family="Yatra One" font-size="22" fill="#F4EDDD">${names[i]}</text>` : '');
  box.innerHTML = `<svg viewBox="0 0 360 270" aria-hidden="true"><defs><radialGradient id="tr-lamp"><stop offset="0" stop-color="#ffb648" stop-opacity=".3"/><stop offset="1" stop-color="#ffb648" stop-opacity="0"/></radialGradient></defs><ellipse cx="180" cy="130" rx="200" ry="130" fill="url(#tr-lamp)"/>${right ? tray(left, 14, 176) + tray(right, 204, 142) + name(102, 0) + name(275, 1) : tray(left, 50, 260) + name(180, 0)}</svg>`;
  return box;
}
