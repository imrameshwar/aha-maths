// Goat Bridge: timber, iron, stone and water. One unit = 1 metre of the game, so a length on the screen is the number.
// Deck level is y = 0. Things that repeat are drawn many times from one shape: put(i, at, rot, [length, 1, 1]).
import { Shape, C, mix, dim, chance } from './shape.js';
const TAU = Math.PI * 2;
export const T = 0.13, D = 0.36, FRONT = D / 2;                    // how thick and how deep a plank is
export const RAIL = { top: -T - 0.004, high: 0.082 };
export const WOOD = ['#c98a4b', '#dda55f', '#b8733c', '#cf9a68', '#e0ad6a', '#ba8250'];

// 1 m long, its left end at 0. Painted near white: every plank gets its own wood with dye().
export function plank() {
  const s = new Shape(), q = chance(11), z = FRONT, e = 0.014, hi = '#ffffff', mid = '#e9e1d6', low = '#b9aa9a';
  s.quad([0, -T, z], [1, -T, z], [1, -T * 0.5, z], [0, -T * 0.5, z], dim(mid, 0.86), [0, 0, 1]);
  s.quad([0, -T * 0.5, z], [1, -T * 0.5, z], [1, -e, z], [0, -e, z], mid, [0, 0, 1]);
  s.quad([0, -e, z], [1, -e, z], [1, 0, z - e], [0, 0, z - e], '#fffaf0', [0, 1, 1]);
  for (let i = 0; i < 4; i++) { const a = z - e - i * (D - 2 * e) / 4, b = a - (D - 2 * e) / 4 + 0.006; s.quad([0, 0, a], [1, 0, a], [1, 0, b], [0, 0, b], i % 2 ? mid : hi, [0, 1, 0]); s.quad([0, 0, b], [1, 0, b], [1, 0, b - 0.006], [0, 0, b - 0.006], low, [0, 1, 0]); }
  s.quad([0, -T, -z], [1, -T, -z], [1, -T, z], [0, -T, z], dim(low, 0.6), [0, -1, 0]); s.quad([0, -T, -z], [1, -T, -z], [1, 0, -z], [0, 0, -z], low, [0, 0, -1]);
  for (const x of [0, 1]) { s.quad([x, -T, -z], [x, -T, z], [x, -e, z], [x, -e, -z], '#fff3dc', [x ? 1 : -1, 0, 0]); }
  for (let i = 0; i < 9; i++) { const x = q() * 0.8, l = 0.1 + q() * 0.25, y = -T * (0.14 + 0.76 * q()), h = 0.0025 + q() * 0.0025; s.quad([x, y, z + 0.001], [Math.min(1, x + l), y + 0.004, z + 0.001], [Math.min(1, x + l), y + 0.004 + h, z + 0.001], [x, y + h, z + 0.001], low, [0, 0, 1]); }
  return s;
}
// A saw line: dark kerf, fresh wood on both sides. Its middle at 0.
export function kerf() {
  const s = new Shape(), z = FRONT + 0.003, w = 0.0062, v = 0.0125, strip = (a, b, c) => { s.quad([a, -T, z], [b, -T, z], [b, 0.002, z], [a, 0.002, z], c, [0, 0, 1]); s.quad([a, 0.003, z], [b, 0.003, z], [b, 0.003, -z], [a, 0.003, -z], c, [0, 1, 0]); };
  strip(-v, -w, '#f3d6a6'); strip(w, v, '#f3d6a6'); strip(-w, w, '#2a170c'); return s;
}
export function bolt() {   // a hexagon head on a washer, looking at us; radius 1 in x and y so that it can be made to fit a piece
  const s = new Shape(); s.in({ rot: [Math.PI / 2, 0, 0], k: [1, 0.05, 1] }, () => {
    s.loft([{ at: [0, 0, 0], r: 1 }, { at: [0, 0.16, 0], r: 1 }], { sides: 12, col: '#6d7d8b' });
    s.loft([{ at: [0, 0.16, 0], r: 0.78 }, { at: [0, 0.8, 0], r: 0.76 }, { at: [0, 0.95, 0], r: 0.6 }], { sides: 6, flat: true, col: '#e2b25f' });
  }); return s;
}
export function hole() {
  const s = new Shape(), n = 10, P = (r, i, z) => [Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r, z];
  for (let i = 0; i < n; i++) { s.tri([0, 0, 0.002], P(0.68, i, 0.002), P(0.68, i + 1, 0.002), '#04080d', [0, 0, 1]); s.quad(P(0.68, i, 0.003), P(1, i, 0), P(1, i + 1, 0), P(0.68, i + 1, 0.003), '#dfb878', [0, 0, 1]); }
  return s;
}
// The steel frame: always 1 m from end to end, whatever the gap.
export function frame() {
  const s = new Shape(), y = RAIL.top - RAIL.high / 2, z = FRONT - 0.02;
  s.box(1.05, RAIL.high, 0.05, '#5d7085', { at: [0.5, y, z], cut: 0.004 });
  for (const k of [-1, 1]) s.box(1.05, 0.013, 0.075, '#93a9bd', { at: [0.5, y + k * (RAIL.high / 2 - 0.004), z], cut: 0.003 });
  for (const x of [0, 1]) s.box(0.02, RAIL.high + 0.05, 0.085, '#b98a4a', { at: [x + (x ? 0.012 : -0.012), y, z], cut: 0.004 });
  return s;
}
// A railway wall of cut stone, w wide, from x = 0. Its lips are exactly upright: a plank fits like a piece of a puzzle.
export function wall(w, seed = 1, { grass = true, rows = 7 } = {}) {
  const s = new Shape(), q = chance(seed), row = (y, h, front, size, col, cut) => { let x = 0; while (x < w - 0.001) { let l = size * (0.7 + q() * 0.7); if (w - x - l < size * 0.5) l = w - x; const near = Math.min(x, w - x - l) < 1.4, edge = 0.0035;
    s.box(l - edge, h - edge * 2, 0.95, mix(dim(col, 0.84 + q() * 0.26), C.earth, q() * 0.2), { at: [x + l / 2, y - h / 2, front - 0.475], cut: near ? cut : 0 }); x += l; } };
  row(0, T, FRONT, 0.42, '#8594a3', 0.011);
  for (let i = 0; i < rows; i++) row(-T - i * 0.165, 0.165, FRONT - 0.035 - q() * 0.012, 0.29, '#5d6d7e', 0.013);
  if (grass) for (let i = 0; i < w * 9; i++) { const x = 0.05 + q() * (w - 0.1), z = FRONT - 0.03 - q() * 0.5, g = mix('#5f8a5e', '#8aa35b', q()); for (let k = 0; k < 4; k++) { const a = (q() - 0.5) * 0.05, h = 0.025 + q() * 0.045; s.tri([x + a - 0.007, 0, z], [x + a + 0.007, 0, z], [x + a * 2.2, h, z + (q() - 0.5) * 0.02], g, [0, 0, 1], { n: [[0, 0.6, 0.8], [0, 0.6, 0.8], [0, 0.6, 0.8]] }); } }
  return s;
}
// Everything far away: black water, two lines of hills, the Depot with its lit windows, lamps along the Line.
export function valley() {
  const s = new Shape(), q = chance(8);
  s.panel([-26, -1.25, 1], [26, -1.25, 1], [26, -1.25, -34], [-26, -1.25, -34], '#16283b', [0, 1, 0], 1, 6);
  const ridge = (z, base, high, col, seed) => { const r = chance(seed); let a = base + r() * high; for (let x = -24; x < 24; x += 1.6) { const b = base + high * (0.5 + 0.5 * Math.sin(x * 0.33 + seed)) * (0.6 + 0.4 * r()); s.quad([x, -2, z], [x + 1.6, -2, z], [x + 1.6, b, z], [x, a, z], col, [0, 0, 1]); a = b; } };
  ridge(-26, 1.2, 2.4, '#33506a', 2); ridge(-16, -0.4, 1.7, '#22394f', 5);
  s.in({ at: [-1.35, -1.2, -5.5] }, () => { s.box(1.5, 2.75, 0.9, '#52677d', { at: [0, 1.37, 0], cut: 0 }); s.box(1.76, 0.1, 1.1, '#2a3a4b', { at: [0, 2.78, 0], cut: 0 }); s.box(0.2, 0.5, 0.2, '#52677d', { at: [0.42, 3.05, 0], cut: 0 }); for (const [x, y, on] of [[-0.42, 2.32, 0], [0.02, 2.32, 1], [0.46, 2.32, 0], [0.02, 1.7, 0], [0.46, 1.7, 1]]) { s.box(0.25, 0.32, 0.03, '#33465a', { at: [x, y, 0.455], cut: 0 }); s.in({ glow: on ? 0.75 : 0 }, () => s.box(0.19, 0.26, 0.03, on ? '#f0a349' : '#1b2a3a', { at: [x, y, 0.465], cut: 0 })); s.box(0.012, 0.26, 0.03, '#33465a', { at: [x, y, 0.475], cut: 0 }); } });
  s.in({ glow: 1 }, () => { for (let i = 0; i < 7; i++) s.ball(0.045, '#ffc873', { at: [-1.2 + i * 1.75, -0.1 + 0.06 * Math.sin(i), -14 - q()], sides: 5, rows: 3 }); });
  return s;
}
export function post() {   // the lamp post on the far side; the lantern hangs from its arm at 0.02, 1.02
  const s = new Shape(); s.box(0.05, 1.2, 0.05, '#4a5360', { at: [0.24, 0.6, 0], cut: 0.008 }); s.box(0.09, 0.09, 0.09, '#38414d', { at: [0.24, 0.04, 0], cut: 0.012 });
  s.tube([[0.24, 1.12, 0], [0.13, 1.13, 0], [0.03, 1.1, 0], [0.0, 1.03, 0]], 0.014, '#4a5360', { sides: 6 }); s.tube([[0.24, 0.94, 0], [0.12, 1.12, 0]], 0.01, '#4a5360', { sides: 5 }); return s;
}
export function saw() {   // hangs by its teeth at 0,0: a carpenter's saw, seen from the side
  const s = new Shape(), z = 0.004, n = 13, w = 0.3; s.quad([-0.02, 0, z], [w, 0, z], [w, 0.045, z], [-0.02, 0.09, z], '#cfdbe4', [0, 0, 1]); s.quad([-0.02, 0.078, z + 0.001], [w, 0.037, z + 0.001], [w, 0.045, z + 0.001], [-0.02, 0.09, z + 0.001], '#8195a6', [0, 0, 1]);
  for (let i = 0; i < n; i++) { const x = i * w / n; s.tri([x, 0, z], [x + w / n, 0, z], [x + w / n * 0.3, -0.016, z], '#f2f7fa', [0, 0, 1]); }
  s.box(0.085, 0.13, 0.03, '#8a4f2a', { at: [-0.055, 0.045, 0], rot: [0, 0, 0.25], cut: 0.012 }); s.box(0.03, 0.055, 0.034, '#1a2634', { at: [-0.057, 0.045, 0], rot: [0, 0, 0.25], cut: 0.004 }); return s;
}
export function chip() { const s = new Shape(); s.box(1, 0.6, 0.8, '#ffffff', { cut: 0 }); return s; }   // sawdust, crumbs, drops
