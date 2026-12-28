// Light-cubes at true size: a cube is 10 cm, a rod 10 cubes, a slab 10 rods. Used by Chapter 1; any place or game may use them.
import { Shape, C, mix, chance } from './shape.js';
const U = 0.1, bank = {}, once = (id, fn) => (bank[id] ||= (s => (fn(s), s))(new Shape()));
const body = '#9a4f10', lit = (q, k = 1) => mix('#ffb23e', '#ffdc97', q() * 0.75 * k), GLOW = 0.4;

// little lit squares on one side of a block: from corner a, along u and v, nu × nv of them
function cells(s, a, u, v, nu, nv, out, q, shade = 1) {
  const g = 0.09, P = (i, j) => a.map((x, k) => x + u[k] * i * U + v[k] * j * U + out[k] * 0.0015);
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const c = mix(body, lit(q), shade), hi = mix(c, '#fff2cf', 0.22), lo = mix(c, body, 0.22);
    s.quad(P(i + g, j + g), P(i + 1 - g, j + g), P(i + 1 - g, j + 1 - g), P(i + g, j + 1 - g), null, out, { cs: [lo, c, hi, c] });
  }
}
export const cube = () => once('u', s => s.in({ glow: GLOW }, () => s.box(0.094, 0.094, 0.094, '#ffc05a', { cut: 0.014 })));
// stands on its end, its middle at 0,0,0; n cubes high
export const rod = (n = 10) => once('t' + n, s => s.in({ glow: GLOW }, () => {
  const h = n * U / 2, w = 0.047, q = chance(3), e = [-w - 0.003, -h, w]; s.box(w * 2, h * 2 - 0.004, w * 2, body, { cut: 0 });
  cells(s, [-0.05, -h, w], [1, 0, 0], [0, 1, 0], 1, n, [0, 0, 1], q); cells(s, [-w, -h, -0.05], [0, 0, 1], [0, 1, 0], 1, n, [-1, 0, 0], q, 0.72); cells(s, [w, -h, -0.05], [0, 0, 1], [0, 1, 0], 1, n, [1, 0, 0], q, 0.72);
  cells(s, [-0.05, h, -0.05], [1, 0, 0], [0, 0, 1], 1, 1, [0, 1, 0], q); cells(s, [-0.05, -h, -0.05], [1, 0, 0], [0, 0, 1], 1, 1, [0, -1, 0], q);
}));
// stands on its edge and looks at you; n × n cubes
export const slab = (n = 10) => once('h' + n, s => s.in({ glow: GLOW }, () => {
  const h = n * U / 2, w = 0.047, q = chance(7); s.box(h * 2 - 0.004, h * 2 - 0.004, w * 2, body, { cut: 0 });
  cells(s, [-h, -h, w], [1, 0, 0], [0, 1, 0], n, n, [0, 0, 1], q); cells(s, [-h, h, -0.05], [1, 0, 0], [0, 0, 1], n, 1, [0, 1, 0], q); cells(s, [-h, -h, -0.05], [1, 0, 0], [0, 0, 1], n, 1, [0, -1, 0], q, 0.8);
  cells(s, [-h, -h, -0.05], [0, 0, 1], [0, 1, 0], 1, n, [-1, 0, 0], q, 0.72); cells(s, [h, -h, -0.05], [0, 0, 1], [0, 1, 0], 1, n, [1, 0, 0], q, 0.72);
}));
// where a rod would be, if there were one
export const ghost = (n = 10) => once('g' + n, s => s.in({ glow: 0.7 }, () => {
  const h = n * U / 2, c = '#8fb4cf'; for (const x of [-1, 1]) s.box(0.009, h * 2, 0.009, c, { at: [x * 0.044, 0, 0.044], cut: 0 });
  for (let i = 0; i <= n; i++) s.box(0.09, 0.008, 0.008, c, { at: [0, -h + i * U, 0.044], cut: 0 });
}));
// the same three for a drawing, 1 cube = 10 units, middle at 0,0; the back leans right and up
export function flatDefs(id) {
  const q = chance(5), hx = c => '#' + c.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''), D = 3;
  const block = (nx, ny) => {
    const w = nx * 5, h = ny * 5; let d = `<path d="M${-w} ${-h}l${D}-${D}h${w * 2}v${h * 2}l-${D} ${D}z" fill="#7d4210"/><path d="M${-w} ${-h}l${D}-${D}h${w * 2}l-${D} ${D}z" fill="#ffd488"/><path d="M${w} ${-h}l${D}-${D}v${h * 2}l-${D} ${D}z" fill="#b9701f"/><path d="M${-w} ${-h}h${w * 2}v${h * 2}H${-w}z" fill="#8a4a12"/>`;
    const tone = {}; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const k = Math.floor(q() * 5); (tone[k] ||= []).push(`M${-w + i * 10 + 0.8} ${-h + j * 10 + 0.8}h8.400v8.400h-8.400z`); }
    for (const k in tone) d += `<path d="${tone[k].join('')}" fill="${hx(mix('#fbb245', '#ffdc97', k / 4))}"/>`; return d;
  };
  const wire = n => `<path d="M-4.500 ${-n * 5}V${n * 5}M4.500 ${-n * 5}V${n * 5}${Array.from({ length: n + 1 }, (_, i) => `M-4.500 ${-n * 5 + i * 10}h9`).join('')}" fill="none" stroke="#8fb4cf" stroke-width="1"/>`;
  return `<g id="${id}u">${block(1, 1)}</g><g id="${id}t">${block(1, 10)}</g><g id="${id}h">${block(10, 10)}</g><g id="${id}t5">${block(1, 5)}</g><g id="${id}h5">${block(5, 5)}</g><g id="${id}g">${wire(10)}</g>`;
}
