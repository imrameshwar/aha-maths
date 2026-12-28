// The things of the story as Shapes. One unit = one floor of the shaft; a hanging thing has its knot at 0,0,0.
import { Shape, C, mix, dim, chance } from './shape.js';
const TAU = Math.PI * 2, bank = {}, once = (id, fn) => (bank[id] ||= fn(new Shape()));

const ballAt = (s, r, at, col, text, size) => s.in({ at }, () => {
  s.loft([-1, -0.86, -0.6, -0.25, 0.12, 0.48, 0.78, 0.95, 1].map(y => ({ at: [0, y * r * 1.06, 0], r: Math.max(0.004, r * Math.sqrt(Math.max(0, 1 - y * y)) * (y < 0 ? 1 - 0.12 * y * y : 1)), c: mix(dim(col, 0.72), mix(col, '#fff0d8', 0.2), (y + 1) / 2) })), { sides: 16, caps: [false, false] });
  s.loft([{ at: [0, -r * 1.06, 0], r: 0.02 }, { at: [0, -r * 1.06 - 0.045, 0], r: 0.036 }], { sides: 7, col: dim(col, 0.6) });
  s.in({ at: [-r * 0.42, r * 0.5, r * 0.72], rot: [-0.55, -0.45, 0], glow: 0.35 }, () => s.ball([r * 0.16, r * 0.1, r * 0.05], '#ffe9d2', { sides: 7, rows: 4 }));
  if (text) s.mark(text, size, { at: [0, -r * 0.06, 0.004], back: mix(col, '#fff0d8', 0.06), curve: r * 1.012 });
});
export const balloon = (text = '+1') => once('b' + text, s => ballAt(s, 0.31, [0, 0.4, 0], C.balloon, text, 0.27));
export const bunch = (n = 3) => once('bunch' + n, s => { ballAt(s, 0.24, [-0.21, 0.42, -0.1], dim(C.balloon, 0.86)); ballAt(s, 0.24, [0.21, 0.44, -0.1], dim(C.balloon, 0.92)); ballAt(s, 0.28, [0, 0.66, 0.08], C.balloon, `+${n}`, 0.25); for (const [x, y] of [[-0.21, 0.14], [0.21, 0.16], [0, 0.34]]) s.tube([[0, 0, 0], [x, y, 0]], 0.009, C.rope, { sides: 4 }); return s; });

// A cut stone in a rope sling: square, like its mark.
export const stone = (seed = 1, text = '−1') => once(`s${seed}${text}`, s => {
  const from = s.count, w = 0.56, h = 0.5, q = chance(seed), sh = [q(), q(), q(), q()];
  s.box(w, h, 0.42, mix(C.stone, '#6f8091', q() * 0.5), { at: [0, -0.34, 0], cut: 0.075 });
  for (let i = from; i < s.count; i++) { const x = s.p[i * 3], y = s.p[i * 3 + 1] + 0.34, z = s.p[i * 3 + 2]; if (z < 0.2) { s.p[i * 3] += (sh[x > 0 ? 0 : 1] - 0.5) * 0.07 * Math.sign(y); s.p[i * 3 + 1] += (sh[y > 0 ? 2 : 3] - 0.5) * 0.06 * Math.sign(x); } else { s.p[i * 3] *= 0.96; } }
  s.bake((p, n, c) => dim(c, 0.72 + 0.3 * Math.min(1, Math.max(0, (p[1] + 0.6) / 0.45)) + 0.06 * n[1]), from);
  s.mark(text, 0.27, { at: [-0.01, -0.345, 0.2125], back: dim(mix(C.stone, '#6f8091', sh[0] * 0.2), 0.9) });
  for (const x of [-0.2, 0.2]) s.tube([[0, 0, 0], [x, -0.095, 0.05], [x * 1.12, -0.12, 0.2], [x * 1.12, -0.59, 0.21]], 0.014, C.rope, { sides: 5 });
  s.ball(0.03, dim(C.rope, 0.9), { sides: 6, rows: 4 }); return s;
});
export const pebble = () => once('pebble', s => s.rock(0.2, 0.16, 0.18, C.stone, { seed: 3 }));

// A bag of n stones (its number on it), or a sealed sack with a question mark and a wax seal.
export const bag = (n, { sealed = false, k = 1 } = {}) => once(`bag${n}${sealed}${k}`, s => s.in({ k }, () => {
  const col = sealed ? '#7f6244' : C.sack, r = [0.06, 0.05, 0.13, 0.25, 0.285, 0.235, 0.06], y = [0, -0.075, -0.15, -0.27, -0.42, -0.56, -0.6], b = 1 + (sealed ? 0.02 : 0.06);
  s.loft(y.map((v, i) => ({ at: [0, v, 0], r: [r[i] * 1.04, r[i] * 0.86], e: i > 3 ? 2.4 : 2, f: t => 1 + (i > 2 && i < 6 ? (b - 1) * Math.sin(t * (n + 1) + i) : i < 3 ? 0.1 * Math.sin(t * 7) : 0), c: dim(col, 0.72 + 0.28 * (i < 5 ? 1 : 0.5)) })), { sides: 16 });
  s.loft([{ at: [0, -0.06, 0], r: 0.062 }, { at: [0, -0.095, 0], r: 0.064 }], { sides: 10, col: sealed ? C.vermilion : C.rope }); s.loft([{ at: [0, -0.01, 0], r: 0.05 }, { at: [0, 0.05, 0], r: 0.085, f: t => 1 + 0.2 * Math.sin(t * 5) }], { sides: 10, col: dim(col, 0.9) });
  s.box(0.36, 0.27, 0.012, sealed ? dim(col, 1.18) : C.paper, { at: [0, -0.405, 0.246], rot: [-0.04, 0, 0], cut: 0.004 }); s.mark(sealed ? '?' : `−${n}`, 0.2, { at: [0, -0.405, 0.2535], rot: [-0.04, 0, 0], back: sealed ? dim(col, 1.18) : C.paper });
  if (sealed) s.ball([0.05, 0.05, 0.02], C.vermilion, { at: [0.14, -0.1, 0.08], sides: 8, rows: 4 });
  return s;
}));

export const lantern = (k = 1) => once('lantern' + k, s => s.in({ k }, () => {   // hangs from its ring at 0,0,0; height 0.34
  s.tube(Array.from({ length: 9 }, (_, i) => [Math.cos(i / 8 * TAU) * 0.03, -0.03 + Math.sin(i / 8 * TAU) * 0.03, 0]), 0.007, C.brass, { sides: 4, caps: [false, false] });
  s.loft([{ at: [0, -0.06, 0], r: 0.018 }, { at: [0, -0.085, 0], r: 0.05 }, { at: [0, -0.115, 0], r: 0.088 }, { at: [0, -0.125, 0], r: 0.07 }], { sides: 8, col: '#3a3a3c', flat: true });
  s.in({ glow: 1 }, () => s.loft([{ at: [0, -0.128, 0], r: 0.05 }, { at: [0, -0.19, 0], r: 0.063 }, { at: [0, -0.262, 0], r: 0.05 }], { sides: 8, col: '#ffcf83' }));
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.5, c = Math.cos(a) * 0.072, d = Math.sin(a) * 0.072; s.tube([[c, -0.12, d], [c, -0.27, d]], 0.0065, '#3a3a3c', { sides: 4 }); }
  s.loft([{ at: [0, -0.262, 0], r: 0.078 }, { at: [0, -0.3, 0], r: 0.082 }, { at: [0, -0.315, 0], r: 0.06 }], { sides: 8, col: '#3a3a3c', flat: true }); return s;
}));
export const kettle = () => once('kettle', s => {   // 0.42 high, spout to +x
  s.loft([[0, 0.13], [0.02, 0.17], [0.09, 0.185], [0.17, 0.165], [0.23, 0.115], [0.25, 0.09]].map(([y, r]) => ({ at: [0, y, 0], r, c: mix('#8d5a2f', '#d59a55', Math.min(1, y * 5)) })), { sides: 18 });
  s.loft([{ at: [0, 0.25, 0], r: 0.094 }, { at: [0, 0.265, 0], r: 0.09 }, { at: [0, 0.29, 0], r: 0.04 }, { at: [0, 0.3, 0], r: 0.012 }], { sides: 14, col: '#c98d4b' }); s.ball(0.02, '#2b1f18', { at: [0, 0.315, 0], sides: 7, rows: 5 });
  s.tube([[0.15, 0.08, 0], [0.225, 0.13, 0], [0.255, 0.2, 0], [0.285, 0.225, 0]], [0.042, 0.03, 0.021, 0.018], '#c98d4b', { sides: 8 });
  s.tube([[-0.11, 0.22, 0], [-0.13, 0.34, 0], [-0.06, 0.42, 0], [0.06, 0.42, 0], [0.13, 0.34, 0], [0.11, 0.22, 0]], 0.0115, '#2b1f18', { sides: 6 }); return s;
});
export const mug = (col = '#d9d2c0') => once('mug' + col, s => { s.loft([{ at: [0, 0, 0], r: 0.058 }, { at: [0, 0.012, 0], r: 0.066 }, { at: [0, 0.13, 0], r: 0.069 }, { at: [0, 0.135, 0], r: 0.062, c: dim(col, 1.1) }, { at: [0, 0.11, 0], r: 0.058, c: '#5b3418' }], { sides: 14, col }); s.loft([{ at: [0, 0.092, 0], r: 0.0695 }, { at: [0, 0.112, 0], r: 0.0697 }], { sides: 14, col: '#33557c', caps: [false, false] }); s.tube([[0.064, 0.105, 0], [0.108, 0.1, 0], [0.108, 0.045, 0], [0.064, 0.035, 0]], 0.0105, col, { sides: 5 }); return s; });
export const crate = (text = '', w = 0.6, h = 0.46, d = 0.46) => once(`crate${text}${w}${h}${d}`, s => { s.box(w, h, d, '#6d4c32', { at: [0, h / 2, 0], cut: 0.008 }); for (const y of [0.06, h - 0.06]) s.box(w + 0.025, 0.07, d + 0.025, '#8b6442', { at: [0, y, 0], cut: 0.008 }); for (const x of [-1, 1]) s.box(0.065, h, d + 0.035, '#80593a', { at: [x * (w / 2 - 0.03), h / 2, 0], cut: 0.008 }); if (text) { s.box(w * 0.62, h * 0.42, 0.01, C.paper, { at: [0, h / 2, d / 2 + 0.012], cut: 0.002 }); s.mark(text, h * 0.3, { at: [0, h / 2, d / 2 + 0.0185], back: C.paper }); } return s; });
export const printer = () => once('printer', s => {   // the wire printer: brass wheel, paper tongue, 0.46 high
  s.box(0.46, 0.16, 0.34, '#4d3527', { at: [0, 0.08, 0], cut: 0.015 }); s.box(0.4, 0.14, 0.27, '#263241', { at: [0, 0.23, 0], cut: 0.03, taper: 0.85 }); s.in({ at: [-0.11, 0.37, 0], rot: [Math.PI / 2, 0, 0] }, () => { s.loft([{ at: [0, -0.02, 0], r: 0.11 }, { at: [0, 0.02, 0], r: 0.11 }], { sides: 18, col: C.brass }); s.loft([{ at: [0, 0.02, 0], r: 0.085 }, { at: [0, 0.024, 0], r: 0.085 }], { sides: 18, col: C.paper }); });
  s.loft([{ at: [0.12, 0.3, 0], r: 0.05 }, { at: [0.12, 0.4, 0], r: 0.045 }, { at: [0.12, 0.42, 0], r: 0.02 }], { sides: 10, col: C.brass }); s.box(0.16, 0.012, 0.2, C.paper, { at: [0.04, 0.275, 0.18], rot: [0.7, 0, 0], cut: 0.001 }); s.in({ glow: 0.9 }, () => s.ball(0.016, C.amber, { at: [0.17, 0.24, 0.13], sides: 6, rows: 4 })); return s;
});
export const ink = () => once('ink', s => { for (const [x, z, k, c] of [[0, 0, 1, '#23324d'], [0.13, 0.05, 0.8, '#3b2436'], [-0.12, 0.04, 0.85, '#23324d']]) s.in({ at: [x, 0, z], k }, () => { s.loft([{ at: [0, 0, 0], r: 0.055, e: 5 }, { at: [0, 0.1, 0], r: 0.055, e: 5 }, { at: [0, 0.125, 0], r: 0.022 }, { at: [0, 0.155, 0], r: 0.022 }], { sides: 12, col: c }); s.loft([{ at: [0, 0.15, 0], r: 0.027 }, { at: [0, 0.175, 0], r: 0.024 }], { sides: 8, col: '#b08050' }); s.box(0.07, 0.045, 0.004, C.paper, { at: [0, 0.05, 0.053], cut: 0.001 }); }); return s; });
export const paper = () => once('paper', s => { for (const [x, y, z] of [[-0.09, 0.07, 0], [0.07, 0.07, 0.02], [-0.01, 0.2, 0.01]]) s.in({ at: [x, y, z], rot: [Math.PI / 2, 0, 0] }, () => { s.loft([{ at: [0, -0.13, 0], r: 0.074 }, { at: [0, 0.13, 0], r: 0.074 }], { sides: 14, col: C.paper }); s.loft([{ at: [0, 0.13, 0], r: 0.026 }, { at: [0, 0.133, 0], r: 0.024 }], { sides: 8, col: '#4a3423' }); }); return s; });
export const bucket = () => once('bucket', s => { s.loft([{ at: [0, 0, 0], r: 0.085 }, { at: [0, 0.19, 0], r: 0.12 }, { at: [0, 0.2, 0], r: 0.125 }, { at: [0, 0.19, 0], r: 0.112, c: '#3a4654' }, { at: [0, 0.15, 0], r: 0.108, c: '#1b2b3c' }], { sides: 14, col: '#7d8c9a' }); s.loft([{ at: [0, 0.1, 0], r: 0.1055 }, { at: [0, 0.115, 0], r: 0.108 }], { sides: 14, col: '#a9b7c2', caps: [false, false] }); s.tube([[-0.12, 0.19, 0], [-0.09, 0.3, 0.02], [0, 0.34, 0.03], [0.09, 0.3, 0.02], [0.12, 0.19, 0]], 0.007, '#a9b7c2', { sides: 4 }); return s; });
export const straw = () => once('straw', s => { const q = chance(9); s.loft([{ at: [0, 0, 0], r: [0.3, 0.2] }, { at: [0, 0.08, 0], r: [0.24, 0.16] }, { at: [0, 0.16, 0], r: [0.1, 0.07] }], { sides: 12, flat: true, col: '#a88645' }); for (let i = 0; i < 46; i++) { const a = q() * TAU, r = q() * 0.26, y = 0.17 * (1 - r / 0.32); s.box(0.007, 0.16, 0.007, q() < 0.5 ? '#d8b564' : '#c09a4c', { at: [Math.cos(a) * r, y, Math.sin(a) * r * 0.7], rot: [q() * 2 - 1, 0, q() * 2.6 - 1.3], cut: 0 }); } return s; });
export const umbrella = (col = '#2f3a4d') => once('umbrella' + col, s => {   // closed, 0.5 long, handle down
  s.loft([{ at: [0, 0.13, 0], r: 0.02 }, { at: [0, 0.2, 0], r: 0.036, f: t => 1 + 0.2 * Math.sin(t * 6) }, { at: [0, 0.42, 0], r: 0.016 }, { at: [0, 0.5, 0], r: 0.005 }], { sides: 7, col }); s.tube([[0, 0.14, 0], [0, 0.03, 0], [0.012, 0, 0], [0.036, 0.004, 0], [0.042, 0.03, 0]], 0.007, '#8a5a34', { sides: 4 }); return s; });
export const canopy = (col = '#2f3a4d') => once('canopy' + col, s => { s.loft([{ at: [0, 0.18, 0], r: 0.24 }, { at: [0, 0.27, 0], r: 0.19 }, { at: [0, 0.33, 0], r: 0.1 }, { at: [0, 0.35, 0], r: 0.008 }], { sides: 8, flat: true, col, caps: [false, false] }); s.tube([[0, 0.36, 0], [0, 0.03, 0], [0.014, 0, 0], [0.036, 0.006, 0]], 0.006, '#8a5a34', { sides: 4 }); return s; });
