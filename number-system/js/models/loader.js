// Things of Night Loader. One unit = the edge of one light-cube, so a rod is 1 × 10, a slab 10 × 10, a block 10 × 10 × 10: ten really make one.
// Pieces have their middle at 0,0,0. The lorry stands with the floor of its tray at y = 0 and the front of its load at z = 0.
import { Shape, C, mix, dim, chance } from './shape.js';

export const GROUND = -6.5, RIM = 1.85, DEEP = 10.7, WALL = 0.5, HIGH = 10.55;
const HONEY = '#ffc66b', SEAM = '#a3622a';
// one face of n × m cells; every cell is lighter above than below, so that each cube can be seen and counted
function cells(s, o, a, b, n, m, out, col = HONEY, lift = 0.015, gap = 0.055) {
  const P = (x, y) => [0, 1, 2].map(i => o[i] + a[i] * x + b[i] * y + out[i] * lift), up = Math.abs(out[1]) < 0.5, hi = mix(col, '#ffffff', 0.2), lo = dim(col, up ? 0.8 : 0.95);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) s.quad(P(i + gap, j + gap), P(i + 1 - gap, j + gap), P(i + 1 - gap, j + 1 - gap), P(i + gap, j + 1 - gap), null, out, { cs: [lo, lo, hi, hi] });
}
function pack(w, h, d) {
  const s = new Shape(), x = w / 2, y = h / 2, z = d / 2; s.in({ glow: 0.16 }, () => {
    s.box(w, h, d, SEAM, { cut: 0 });
    cells(s, [-x, -y, z], [1, 0, 0], [0, 1, 0], w, h, [0, 0, 1]); cells(s, [-x, y, z], [1, 0, 0], [0, 0, -1], w, d, [0, 1, 0], '#ffdc9c');
    cells(s, [x, -y, z], [0, 0, -1], [0, 1, 0], d, h, [1, 0, 0], '#e0a050'); cells(s, [-x, -y, z], [0, 0, -1], [0, 1, 0], d, h, [-1, 0, 0], '#e0a050');
  }); return s;
}
const thin = s => { for (let i = 0; i < s.p.length; i += 3) { s.p[i] *= 0.88; s.p[i + 2] *= 0.94; } return s; };   // a hair of night between two rods, so that they can be counted
export const cube = () => { const s = new Shape(); s.in({ glow: 0.16 }, () => { s.box(0.94, 0.94, 0.94, HONEY, { cut: 0.09, top: '#ffdc9c' }); }); return s; };
export const PIECE = [() => pack(10, 10, 10), () => pack(10, 10, 1), () => thin(pack(1, 10, 1)), cube];     // block, slab, rod, cube: the order of the bays
export const BIG = [[10, 10, 10], [10, 10, 1], [1, 10, 1], [0.94, 0.94, 0.94]];
// The band round a pack. White, so that it can be dyed: rope as delivered, teal where the learner packed it.
export function strap(kind) {
  const s = new Shape(), [w, h, d] = BIG[kind], t = 0.07, b = kind === 2 ? 0.34 : 0.42;
  const ring = y => s.box(kind === 2 ? 0.98 : w + t * 2, b, d + t * 2, '#ffffff', { at: [0, y, 0], cut: 0.03 });
  if (kind === 2) { ring(-2.5); ring(2.5); } else { ring(0); s.box(b, h + t * 2, d + t * 2, '#ffffff', { cut: 0.03 }); s.box(1.1, 1.1, 0.24, '#ffffff', { at: [0, 0, d / 2 + 0.12], rot: [0, 0, Math.PI / 4], cut: 0.08 }); }
  return s;
}
// a torn band on the road
export function scrap() {
  const s = new Shape(), arc = (a, b, r, x) => Array.from({ length: 9 }, (_, i) => { const t = a + (b - a) * i / 8; return [x + Math.cos(t) * r, 0.12 + Math.abs(Math.sin(t)) * r * 0.75, Math.sin(t) * 0.35]; });
  s.tube(arc(0.2, 3.5, 0.78, -0.2), 0.13, '#ffffff', { sides: 5 }); s.tube(arc(-0.4, 2.2, 0.5, 0.6), 0.12, '#dddddd', { sides: 5 }); return s;
}
export const bit = () => { const s = new Shape(); s.in({ glow: 0.8 }, () => s.box(0.3, 0.3, 0.3, '#ffffff', { cut: 0 })); return s; };
export const socket = () => { const s = new Shape(); s.in({ glow: 0.7 }, () => { for (const [x, y, w, h] of [[0, 0.44, 1, 0.1], [0, -0.44, 1, 0.1], [0.44, 0, 0.1, 0.8], [-0.44, 0, 0.1, 0.8]]) s.box(w * 0.92, h, 0.05, '#ffffff', { at: [x * 0.92, y * 0.92, 0], cut: 0 }); }); return s; };

// ---- the lorry ---- W = layout of the bays: { x: [left of each], w: [width of each], left, right, first }
const PAINT = '#8f3d2c', TRIM = '#e7b14c', DARK = '#1c2836';
export function tray(L) {
  const s = new Shape(), q = chance(6), w = L.right - L.left, mid = (L.left + L.right) / 2, wood = '#5b4030';
  s.panel([L.left, -0.04, 0.5], [L.right, -0.04, 0.5], [L.right, -0.04, -DEEP], [L.left, -0.04, -DEEP], '#1d1614', [0, 1, 0]); s.panel([L.left, 0, -DEEP - 0.05], [L.right, 0, -DEEP - 0.05], [L.right, HIGH, -DEEP - 0.05], [L.left, HIGH, -DEEP - 0.05], '#1d1614', [0, 0, 1]);
  const n = Math.round(w / 1.3); for (let i = 0; i < n; i++) { const x = L.left + w * (i + 0.5) / n, c = dim(wood, 0.82 + q() * 0.3); s.panel([x - w / n / 2 + 0.03, 0, 0.5], [x + w / n / 2 - 0.03, 0, 0.5], [x + w / n / 2 - 0.03, 0, -DEEP], [x - w / n / 2 + 0.03, 0, -DEEP], c, [0, 1, 0], 1, 4, (a, b) => dim(c, 1.05 - 0.6 * b)); }
  for (let r = 0; r < 8; r++) { const y = r * 1.32, c = dim('#46342b', 0.85 + q() * 0.25); s.panel([L.left, y + 0.03, -DEEP], [L.right, y + 0.03, -DEEP], [L.right, y + 1.3, -DEEP], [L.left, y + 1.3, -DEEP], c, [0, 0, 1], 10, 1); }
  for (let b = L.first; b < 5; b++) { const x = b < 4 ? L.x[b] - WALL / 2 : L.right - WALL / 2; s.box(WALL, HIGH, DEEP + 0.4, '#6d4c37', { at: [x, HIGH / 2 - 0.05, -DEEP / 2 + 0.2], cut: 0.08 }); s.box(WALL + 0.12, HIGH + 0.1, 0.25, '#9a6b42', { at: [x, HIGH / 2 - 0.05, 0.5], cut: 0.06 }); }
  // the painted side board, as on every lorry on these roads
  s.box(w + 0.5, 3.3, 0.9, PAINT, { at: [mid, -1.75, 0.45], cut: 0.1 }); for (const y of [-0.2, -3.3]) s.box(w + 0.7, 0.26, 1.05, TRIM, { at: [mid, y, 0.45], cut: 0.06 });
  s.box(w - 1, 0.9, 7, DARK, { at: [mid, -3.9, -4.6], cut: 0.05 });
  for (let b = L.first; b < 4; b++) {   // on both sides of every number plate: a diamond and two petals
    const c = L.x[b] + L.w[b] / 2, r = L.w[b] / 2; if (r < 3) continue;
    for (const k of [-1, 1]) { const x = c + k * (2.05 + (r - 2.05) / 2); s.box(1.15, 1.15, 0.1, TRIM, { at: [x, -1.75, 0.93], rot: [0, 0, Math.PI / 4], cut: 0.03 }); s.box(0.55, 0.55, 0.1, '#f1e3c2', { at: [x, -1.75, 1], rot: [0, 0, Math.PI / 4], cut: 0.02 }); for (const j of [-1, 1]) s.ball([0.42, 0.24, 0.08], '#f1e3c2', { at: [x + j * 1.22, -1.75, 0.92], sides: 8, rows: 4 }); }
  }
  s.in({ glow: 0.85 }, () => s.box(0.3, 0.8, 0.7, '#e2482f', { at: [L.right + 0.35, -1.3, 0.45], cut: 0.06 }));
  return s;
}
export function numberPlate(text, hot) {   // the count of a bay, painted; it glows where there are more than nine
  const s = new Shape(); s.in({ glow: hot ? 0.75 : 0.12 }, () => { s.box(3.5, 2.6, 0.2, hot ? C.amber : '#f1e3c2', { cut: 0.09 }); s.in({ glow: hot ? 0.6 : 0 }, () => s.mark(text, text.length > 1 ? 2.05 : 2.3, { at: [0, 0, 0.13], ink: C.ink })); }); return s;
}
export function lid(L) {   // hinged at the back: at rest over the tray, its front edge at z = +0.4 (made round its hinge)
  const s = new Shape(), w = L.right - L.left + 0.3, mid = (L.left + L.right) / 2, D = DEEP + 1, n = 5;
  for (let i = 0; i < n; i++) s.box(w, 0.42, D / n - 0.06, i % 2 ? '#9b4632' : '#8a3a29', { at: [mid, 0.21, D / n * (i + 0.5)], cut: 0.07 });
  for (const k of [0.07, 0.5, 0.93]) s.box(0.7, 0.2, D, TRIM, { at: [L.left + w * k, 0.48, D / 2], cut: 0.05 });
  s.box(w + 0.2, 0.62, 0.3, TRIM, { at: [mid, 0.12, D + 0.1], cut: 0.07 }); return s;
}
export function wheel(r = RIM) {
  const s = new Shape(), Q = Math.PI / 2; s.in({ rot: [Q, 0, 0] }, () => { s.tube([[0, -0.75, 0], [0, 0.75, 0]], r, '#232b35', { sides: 20 }); s.tube([[0, 0.7, 0], [0, 0.86, 0]], r * 0.62, TRIM, { sides: 18 }); s.tube([[0, 0.8, 0], [0, 0.95, 0]], r * 0.47, '#8f3d2c', { sides: 16 }); s.ball([0.36, 0.3, 0.36], '#f1e3c2', { at: [0, 0.98, 0], sides: 8, rows: 4 }); });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; s.ball(0.15, '#f1e3c2', { at: [Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0.95], sides: 6, rows: 4 }); } return s;
}
export function cab(L) {   // to the left of the tray; the lorry looks left
  const s = new Shape(), x = L.left - 0.7, W = 7.6; s.in({ at: [x - W / 2, 0, -5] }, () => {
    s.box(W, 8.2, 10, PAINT, { at: [0, 1, 0], cut: 0.35 }); s.box(W - 0.6, 4.6, 9.6, '#a54a34', { at: [0.3, 6.8, 0], cut: 0.5, taper: 0.93 }); s.box(W + 0.3, 0.3, 10.2, TRIM, { at: [0, 4.4, 0], cut: 0.08 }); s.box(W + 0.4, 0.5, 10.3, DARK, { at: [0, -3.2, 0], cut: 0.1 });
    s.in({ glow: 0.75 }, () => s.box(3.6, 3, 0.2, '#ffd183', { at: [0.9, 6.7, 4.86], cut: 0.1 })); s.box(0.22, 3.1, 0.24, '#7a3426', { at: [-0.1, 6.7, 4.92], cut: 0.04 });
    s.box(2.6, 1.3, 11, '#c79a3f', { at: [0.1, 10.1, 0], cut: 0.3 }); for (let i = -2; i <= 2; i++) s.ball(0.3, i % 2 ? C.vermilion : '#f1e3c2', { at: [i * 0.5, 10.1, 5.55], sides: 7, rows: 4 });   // the crown
    s.box(5.4, 5.6, 0.16, '#7f3526', { at: [0.3, 0.6, 5.02], cut: 0.05 }); s.box(1.9, 1.9, 0.12, TRIM, { at: [0.3, 0.9, 5.14], rot: [0, 0, Math.PI / 4], cut: 0.05 }); s.box(1, 1, 0.12, '#f1e3c2', { at: [0.3, 0.9, 5.22], rot: [0, 0, Math.PI / 4], cut: 0.04 }); s.box(0.9, 0.22, 0.2, '#cfd6db', { at: [2.2, 3, 5.15], cut: 0.05 });
    s.box(1.3, 3.4, 9.4, '#c79a3f', { at: [-W / 2 - 0.4, -1.4, 0], cut: 0.15 }); s.in({ glow: 1 }, () => s.ball([0.45, 0.8, 0.8], C.core, { at: [-W / 2 - 1.05, -0.8, 3.7], sides: 10, rows: 6 }));
  }); return s;
}
// ---- the hoist: a shallow box of ten places on a hook ---- its floor at y = 0, its middle at x = 0
export function hoist() {
  const s = new Shape(); s.box(10.9, 0.34, 1.9, '#7a5236', { at: [0, 0.2, 0], cut: 0.06 }); s.box(10.9, 0.5, 0.24, '#a4744a', { at: [0, 0.42, 0.92], cut: 0.06 }); s.panel([-5.3, 0.3, -0.75], [5.3, 0.3, -0.75], [5.3, 2.5, -0.75], [-5.3, 2.5, -0.75], '#22303f', [0, 0, 1]);
  for (const k of [-1, 1]) { s.box(0.3, 2.5, 1.9, '#8c613f', { at: [k * 5.42, 1.4, 0], cut: 0.06 }); s.tube([[k * 5.42, 2.6, 0], [k * 0.12, 5, 0]], 0.1, C.rope, { sides: 5 }); }
  s.box(10.9, 0.2, 0.26, '#8c613f', { at: [0, 2.58, -0.75], cut: 0.05 }); s.tube([[0, 4.8, 0], [0, 5.5, 0]], 0.26, C.brass, { sides: 7 }); s.tube([[0, 5.4, 0], [0, 40, 0]], 0.1, C.rope, { sides: 5 }); return s;
}
// ---- the depot by night ----
export function yard() {
  const s = new Shape(), q = chance(12), road = '#2c3a49';
  s.panel([-70, GROUND, 9], [60, GROUND, 9], [60, GROUND, -34], [-70, GROUND, -34], road, [0, 1, 0], 26, 18, (x, y) => { const X = -70 + 130 * x, Z = 9 - 43 * y; return mix(mix(road, '#a37a4c', 0.75 * Math.exp(-((X + 3) ** 2) / 260 - ((Z - 1) ** 2) / 130)), '#070d15', Math.max(0, Math.min(1, (Z - 2) / 7))); });
  s.panel([-70, GROUND, 9.2], [60, GROUND, 9.2], [60, GROUND - 14, 9.2], [-70, GROUND - 14, 9.2], C.night1, [0, 0, 1]);
  const crate = (x, y, z, w, h, c) => { s.box(w, h, 5, c, { at: [x, y + h / 2, z], cut: 0.1 }); for (const k of [0.12, 0.88]) s.box(w + 0.1, 0.5, 5.1, dim(c, 1.25), { at: [x, y + h * k, z], cut: 0.05 }); s.box(w * 0.42, h * 0.3, 0.1, '#c9bd9f', { at: [x, y + h / 2, z + 2.6], cut: 0.03 }); };
  for (let col = -9; col < 9; col++) { let y = GROUND; const top = 2 + Math.floor(q() * 3) + (Math.abs(col) > 3 ? 1 : 0); for (let r = 0; r < top; r++) { const h = 3.9 + q() * 0.9; crate(col * 6.4 + 2 + (q() - 0.5) * 0.7, y, -24 - q() * 2, 5.5 + q() * 0.5, h, mix('#4a3a31', '#33404e', q())); y += h; } }
  return s;
}
export function post() {   // the lamp at the gate; its light is at 0,0,0
  const s = new Shape(); s.tube([[0, GROUND - 14, 0], [0, 0.5, 0], [0.6, 2, 0], [2, 2.6, 0]], 0.26, '#3b4957', { sides: 7 }); return s;
}
export const cord = () => { const s = new Shape(); s.tube([[0, 0, 0], [0, 30, 0]], 0.09, '#6b5434', { sides: 4 }); return s; };
