// The things of Chapter 1, the Depot on floor 3. One unit = one metre. Shapes only; what they do is in depot-sim.js.
import { Shape, C, mix, dim, chance } from './shape.js';
import { BAY, DECK, CELL, ROWS, PITCH, COLS } from './depot-sim.js';
const TAU = Math.PI * 2, bank = {}, once = (id, fn) => (bank[id] ||= (s => (fn(s), s))(new Shape()));
const wood = '#7d5638', dark = '#4d3524', trim = '#a57848';

// ---- the hall: plank floor, brick wall, a round window onto the night ----
export const HOLE = { x: 0.2, y: 3.02, r: 0.52 };
export const hall = () => once('hall', s => {
  const q = chance(8), W = 6, tone = (x, y) => mix('#93715a', '#2b3442', Math.min(1, Math.max(0, Math.hypot((x - 0.5) * 0.8, y - 2) - 0.5) * 0.36));
  s.in({ at: [0, 0, -1.75] }, () => {   // the wall is a ring of plaster round the window, then plain
    const n = 24, R = i => [HOLE.x + Math.cos(i / n * TAU) * HOLE.r, HOLE.y + Math.sin(i / n * TAU) * HOLE.r, 0], B = i => { const a = i / n * TAU, c = Math.cos(a), d = Math.sin(a), k = 1.5 / Math.max(Math.abs(c), Math.abs(d)); return [HOLE.x + c * k, HOLE.y + d * k, 0]; };
    for (let i = 0; i < n; i++) s.quad(R(i), R(i + 1), B(i + 1), B(i), null, [0, 0, 1], { cs: [tone(...R(i)), tone(...R(i + 1)), tone(...B(i + 1)), tone(...B(i))] });
    const l = HOLE.x - 1.5, r = HOLE.x + 1.5, b = HOLE.y - 1.5, t = HOLE.y + 1.5, part = (x0, y0, x1, y1, a, d) => s.panel([x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], null, [0, 0, 1], a, d, (x, y) => tone(x0 + (x1 - x0) * x, y0 + (y1 - y0) * y));
    part(-W, 0, l + 0.01, 7, 5, 5); part(r - 0.01, 0, W, 7, 5, 5); part(l, 0, r, b + 0.01, 4, 3); part(l, t - 0.01, r, 7, 4, 2);
    for (let i = 0; i < n; i++) { const a = i / n * TAU, e = (i + 1) / n * TAU, P = (r2, x, z) => [HOLE.x + Math.cos(x) * r2, HOLE.y + Math.sin(x) * r2, z]; s.quad(P(HOLE.r - 0.02, a, 0.09), P(HOLE.r - 0.02, e, 0.09), P(HOLE.r + 0.09, e, 0.09), P(HOLE.r + 0.09, a, 0.09), trim, [0, 0, 1]); s.quad(P(HOLE.r - 0.02, a, 0.09), P(HOLE.r - 0.02, e, 0.09), P(HOLE.r - 0.02, e, -0.22), P(HOLE.r - 0.02, a, -0.22), mix(trim, dark, 0.45), [-Math.cos(a), -Math.sin(a), 0]); }
    s.box(0.045, HOLE.r * 2, 0.04, dark, { at: [HOLE.x - 0.17, HOLE.y, -0.02], cut: 0 });
  });
  for (let i = 0; i < 20; i++) { const x = -W + i * 0.6 + 0.3; s.box(0.585, 0.06, 6, mix('#6b4a33', '#83603f', q()), { at: [x, -0.03, 1.2], cut: 0.006 }); }
  s.box(12, 1.6, 0.1, '#1a2430', { at: [0, -0.86, 4.2], cut: 0 });
});
// what is seen through the window: the dark valley. The far light itself is a glow.
export const outside = () => once('outside', s => {
  const x = HOLE.x, y = HOLE.y; s.in({ at: [0, 0, -4.4], glow: 0.55 }, () => { s.panel([x - 2.4, y - 1.9, 0], [x + 2.4, y - 1.9, 0], [x + 2.4, y + 1.9, 0], [x - 2.4, y + 1.9, 0], null, [0, 0, 1], 2, 6, (a, b) => mix('#16304a', '#050b15', b)); });
  const q = chance(6); s.in({ at: [0, 0, -4.2], glow: 0.35 }, () => { let h = 0.3; for (let i = 0; i < 9; i++) { const k = 0.12 + q() * 0.42, a = x - 2.4 + i * 0.54; s.quad([a, y - 1.9, 0], [a + 0.54, y - 1.9, 0], [a + 0.54, y - 0.62 + k, 0], [a, y - 0.62 + h, 0], '#0d1c2b', [0, 0, 1]); h = k; } });
});
// the rack: crates on two chains that climb into the dark. One crate, drawn many times; its numbers are one mesh per hundred
export const stored = () => once('stored', s => {
  s.box(0.6, 0.42, 0.4, '#6d4c32', { at: [0, 0.25, 0], cut: 0 }); s.box(0.64, 0.05, 0.44, '#8b6442', { at: [0, 0.07, 0], cut: 0 }); s.box(0.64, 0.05, 0.44, '#8b6442', { at: [0, 0.45, 0], cut: 0 }); s.box(0.36, 0.23, 0.01, '#d8c59c', { at: [0, 0.26, 0.206], cut: 0 });
});
export const numbers = base => once('num' + base, s => { for (let r = 0; r < ROWS; r++) COLS.forEach(([x, c]) => s.mark(`${base + r * 10 + c}`, 0.17, { at: [x, r * PITCH + 0.26, 0.216], ink: '#3a2718' })); });
export const chains = () => once('chains', s => { for (const x of [...new Set(COLS.map(c => c[0]))].flatMap(x => [x - 0.34, x + 0.34])) s.box(0.035, 6.4, 0.05, '#39434f', { at: [x, 3.2, -0.16], cut: 0 }); });

// ---- the crate that comes down in front: 1.15 × 0.78 × 0.8, open above, with a lid ----
export const BOX = { w: 1.15, h: 0.78, d: 0.8, x: 0.3, z: 0.25 };
export const crate = n => once('crate' + n, s => {
  const { w, h, d } = BOX, t = 0.035;
  s.box(w, 0.04, d, dark, { at: [0, 0.03, 0], cut: 0 });
  for (const z of [-1, 1]) for (let i = 0; i < 4; i++) s.box(w, h / 4 - 0.012, t, mix(wood, '#946a45', (i % 2) * 0.6 + (z > 0 ? 0.25 : 0)), { at: [0, h / 8 + i * h / 4, z * (d / 2 - t / 2)], cut: 0.008 });
  for (const x of [-1, 1]) for (let i = 0; i < 4; i++) s.box(t, h / 4 - 0.012, d, mix(wood, dark, 0.2 + (i % 2) * 0.2), { at: [x * (w / 2 - t / 2), h / 8 + i * h / 4, 0], cut: 0.008 });
  for (const x of [-1, 1]) s.box(0.09, h + 0.02, 0.04, trim, { at: [x * (w / 2 - 0.05), h / 2, d / 2 + 0.014], cut: 0.01 });
  s.box(n > 99 ? 0.68 : 0.56, 0.34, 0.014, C.paper, { at: [0, h * 0.52, d / 2 + 0.01], cut: 0.004 }); s.mark(`${n}`, 0.27, { at: [0, h * 0.52, d / 2 + 0.0185], ink: C.ink });
});
export const crateLid = () => once('crateLid', s => {   // its hinge is at 0,0,0, at the back
  const { w, d } = BOX; for (let i = 0; i < 4; i++) s.box(w + 0.03, 0.035, d / 4 - 0.01, mix(wood, '#9a7048', (i % 2) * 0.7), { at: [0, 0.0175, d / 8 + i * d / 4], cut: 0.008 }); for (const x of [-1, 1]) s.box(0.09, 0.03, d + 0.03, trim, { at: [x * 0.4, 0.048, d / 2], cut: 0.008 });
});
export const cob = () => once('cob', s => {   // lies along x
  s.in({ rot: [0, 0, Math.PI / 2] }, () => { s.loft([{ at: [0, -0.1, 0], r: 0.014 }, { at: [0, -0.06, 0], r: 0.031 }, { at: [0, 0.05, 0], r: 0.028 }, { at: [0, 0.105, 0], r: 0.006 }], { sides: 6, col: '#ffc844', caps: [false, false], shade: (c, k, t) => dim(c, 0.86 + 0.14 * Math.sin(t * TAU * 3 + k)) }); s.loft([{ at: [0, -0.13, 0], r: 0.012 }, { at: [0, -0.07, 0], r: 0.036 }, { at: [0, -0.01, 0], r: 0.034 }], { sides: 5, col: '#7f9a4a', caps: [true, false] }); });
});
// where cob i lies: a heap round the goat
export const cobAt = i => { const q = chance(i + 3); q(); const row = i < 14 ? 0 : i < 26 ? 1 : 2, k = row === 0 ? i / 13 : row === 1 ? (i - 14) / 11 : (i - 26) / 7; return { at: [(k - 0.5) * (0.98 - row * 0.1), 0.75 + row * 0.055 + q() * 0.03, 0.33 - row * 0.09 - q() * 0.05], rot: [q() * 0.6, (q() - 0.5) * 1.6, (q() - 0.5) * 0.35] }; };

// ---- the Finder: a brass searchlight with a hopper on top. It looks along +z. ----
export const finder = () => once('finder', s => {
  const b = '#d09a4c', d = '#8a5f2a', lay = [Math.PI / 2, 0, 0];
  s.box(0.46, 0.05, 0.34, dark, { at: [0, 0.025, 0], cut: 0.012 }); for (const x of [-1, 1]) { s.box(0.045, 0.42, 0.09, d, { at: [x * 0.29, 0.25, 0], cut: 0.01 }); s.ball(0.036, b, { at: [x * 0.31, 0.42, 0], sides: 8, rows: 4 }); } s.box(0.6, 0.04, 0.1, d, { at: [0, 0.07, 0], cut: 0.01 });
  s.in({ at: [0, 0.42, 0] }, () => {
    s.in({ rot: lay }, () => s.loft([{ at: [0, -0.24, 0], r: 0.1 }, { at: [0, -0.2, 0], r: 0.19, c: d }, { at: [0, -0.12, 0], r: 0.235 }, { at: [0, 0.16, 0], r: 0.245 }, { at: [0, 0.17, 0], r: 0.3, c: mix(b, '#ffffff', 0.2) }, { at: [0, 0.23, 0], r: 0.3, c: b }, { at: [0, 0.235, 0], r: 0.225, c: d }], { sides: 18, col: b, caps: [true, false] }));
    s.in({ at: [0, 0.22, -0.05] }, () => s.loft([{ at: [0, 0, 0], r: 0.06 }, { at: [0, 0.07, 0], r: 0.065 }, { at: [0, 0.19, 0], r: 0.15 }, { at: [0, 0.2, 0], r: 0.13, c: dark }, { at: [0, 0.1, 0], r: 0.05, c: '#1a120c' }], { sides: 10, col: mix(b, d, 0.3), flat: true, caps: [false, true] }));
  });
});
export const glass = () => once('glass', s => { const n = 20, P = (r, i, z) => [Math.cos(i / n * TAU) * r, 0.42 + Math.sin(i / n * TAU) * r, z]; for (let i = 0; i < n; i++) { s.tri([0, 0.42, 0.262], P(0.13, i, 0.25), P(0.13, i + 1, 0.25), '#ffffff', [0, 0, 1]); s.quad(P(0.13, i, 0.25), P(0.226, i, 0.226), P(0.226, i + 1, 0.226), P(0.13, i + 1, 0.25), '#d6e2ea', [0, 0, 1]); } });
export const pip = () => once('pip', s => s.ball(0.034, '#ffffff', { sides: 8, rows: 4 }));
export const pipAt = i => [Math.cos(Math.PI * (0.92 - i * 0.168)) * 0.262, 0.42 + Math.sin(Math.PI * (0.92 - i * 0.168)) * 0.262, 0.245];
// a child's skipping rope with two knots, hung over the edge of the crate
export const rope = () => once('rope', s => {
  const c = '#e9d3a4', arc = Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI; return [-0.21 * Math.cos(a), -0.3 * Math.sin(a) + 0.02, 0.035 + 0.012 * Math.sin(a * 3)]; });
  s.tube(arc, 0.014, c, { sides: 5 }); for (const i of [4, 9]) s.ball([0.034, 0.03, 0.03], '#fff0cb', { at: arc[i], sides: 7, rows: 4 });
  for (const x of [-1, 1]) { s.tube([[x * 0.21, 0.02, 0.035], [x * 0.215, 0.05, 0.0], [x * 0.22, 0.03, -0.05]], 0.014, c, { sides: 5 }); s.loft([{ at: [x * 0.21, -0.02, 0.04], r: 0.024 }, { at: [x * 0.215, 0.07, 0.03], r: 0.03 }, { at: [x * 0.215, 0.1, 0.028], r: 0.02 }], { sides: 7, col: C.vermilion }); }
});

// ---- the tape: one paper box per turn ----
export const paperCell = n => once('cell' + n, s => {
  s.box(CELL - 0.006, 0.36, 0.012, '#f1e3c2', { cut: 0.002 }); for (const y of [-1, 1]) for (let i = 0; i < 6; i++) s.box(0.03, 0.022, 0.004, '#8a7351', { at: [-CELL / 2 + 0.05 + i * 0.09, y * 0.15, 0.007], cut: 0 });
  const w = n === 3 ? 0.13 : 0.115; for (let i = 0; i < n; i++) s.in({ at: [(i - (n - 1) / 2) * w, 0, 0.008], rot: [Math.PI / 2, 0, 0] }, () => s.loft([{ at: [0, 0, 0], r: 0.045 }, { at: [0, 0.007, 0], r: 0.04 }], { sides: 12, col: '#3a2416' }));
});

// ---- the tray: a low cart with three bays ----
export const tray = (wheels = true) => once('tray' + wheels, s => {
  const [x0, x1] = [BAY.h[0], BAY.u[1]], w = x1 - x0, m = (x0 + x1) / 2, D = 1.25, z = -0.15;
  s.box(w + 0.1, DECK - 0.1, D, dark, { at: [m, DECK / 2 + 0.01, z], cut: 0.02, top: '#5c4029' });
  s.box(w + 0.12, 0.46, 0.05, wood, { at: [m, DECK - 0.23, z + D / 2 + 0.02], cut: 0.015 }); s.box(w + 0.14, 0.035, 0.08, trim, { at: [m, DECK + 0.01, z + D / 2 + 0.02], cut: 0.01 });
  for (const x of [x0, BAY.t[0], BAY.u[0], x1]) { s.box(0.045, 0.3, D, mix(wood, '#946a45', 0.4), { at: [x, DECK + 0.13, z], cut: 0.01 }); s.box(0.055, 0.03, D + 0.02, trim, { at: [x, DECK + 0.29, z], cut: 0.008 }); s.box(0.055, 0.5, 0.03, trim, { at: [x, DECK - 0.23, z + D / 2 + 0.05], cut: 0.008 }); }
  s.box(w, 0.3, 0.04, '#5c4029', { at: [m, DECK + 0.13, z - D / 2 + 0.02], cut: 0.01 });
  for (const k of ['h', 't', 'u']) { const x = (BAY[k][0] + BAY[k][1]) / 2; s.box(0.37, 0.41, 0.012, trim, { at: [x, 0.27, z + D / 2 + 0.047], cut: 0 }); s.box(0.32, 0.36, 0.012, '#2b1e15', { at: [x, 0.27, z + D / 2 + 0.05], cut: 0 }); }
  if (wheels) for (const x of [x0 + 0.45, x1 - 0.45]) for (const zz of [z + D / 2 - 0.06, z - D / 2 + 0.06]) s.in({ at: [x, 0.05, zz], rot: [Math.PI / 2, 0, 0] }, () => s.loft([{ at: [0, -0.03, 0], r: 0.1 }, { at: [0, 0.03, 0], r: 0.1 }], { sides: 12, col: '#39434f' }));
});
export const trayLid = () => once('trayLid', s => { const w = BAY.u[1] - BAY.h[0], D = 1.25; for (let i = 0; i < 5; i++) s.box(w + 0.12, 0.04, D / 5 - 0.03, mix(wood, '#9a7048', (i % 2) * 0.6), { at: [0, 0, -D / 2 + D / 10 + i * D / 5], cut: 0.01 }); for (const x of [-1.5, 0, 1.5]) s.box(0.09, 0.03, D, trim, { at: [x, 0.03, 0], cut: 0.008 }); s.box(0.5, 0.06, 0.05, C.brass, { at: [0, 0.02, D / 2 + 0.02], cut: 0.015 }); });
// a number plate for a bay. The learner's own has a teal rim.
export const digit = (ch, mine = false) => once(`d${ch}${mine}`, s => { s.box(0.34, 0.38, 0.03, mine ? C.teal : C.brass, { cut: 0.012 }); s.box(0.29, 0.33, 0.012, '#13202f', { at: [0, 0, 0.0155], cut: 0.002 }); s.in({ glow: 0.5 }, () => s.mark(ch, 0.29, { at: [0, 0, 0.0245], ink: C.chalk })); });
export const slip = n => once('slip' + n, s => s.in({ glow: 0.45 }, () => { const w = `${n}`.length * 0.13 + 0.12; s.box(w, 0.32, 0.01, '#fff3d6', { cut: 0.002 }); s.mark(`${n}`, 0.22, { at: [0, 0, 0.0065], ink: '#0f4f48', chalk: true }); }));
export const step = () => once('step', s => { s.box(4.6, 0.5, 0.8, '#54402f', { at: [0, 0.25, 0], cut: 0.02, top: '#6b4d35' }); s.box(4.6, 0.04, 0.05, trim, { at: [0, 0.49, 0.4], cut: 0.01 }); for (let i = 0; i < 8; i++) s.box(0.02, 0.44, 0.012, '#36281d', { at: [-2 + i * 0.57, 0.24, 0.402], cut: 0 }); });
export const board = () => once('board', s => { s.box(1.36, 0.07, 1.5, wood, { at: [0, -0.035, 0], cut: 0.015, top: '#6d4c32' }); for (const z of [-0.75, 0.75]) s.box(1.4, 0.1, 0.05, trim, { at: [0, -0.01, z], cut: 0.01 }); for (const x of [-0.68, 0.68]) s.box(0.05, 0.1, 1.5, trim, { at: [x, -0.01, 0], cut: 0.01 }); s.loft([{ at: [0, -0.18, 0], r: 0.34 }, { at: [0, -0.07, 0], r: 0.3 }], { sides: 16, col: '#39434f' }); });

// ---- the Line at night, lamps 0 to 9, one lamp per unit; the Depot stands on the left and hides what is behind it ----
export const track = () => once('track', s => {
  const q = chance(4), from = -4, to = 14;
  for (let n = 0; n <= 9; n++) { s.box(0.1, 3, 0.1, '#5b6f83', { at: [n, 1.5, -0.35], cut: 0.015, taper: 0.7 }); s.box(0.26, 0.14, 0.26, '#46586a', { at: [n, 0.07, -0.35], cut: 0.02 }); s.tube([[n, 2.95, -0.35], [n, 3.06, -0.2], [n, 2.98, 0]], 0.03, '#5b6f83', { sides: 5 }); if (n < 9) s.tube(Array.from({ length: 6 }, (_, i) => [n + i / 5, 3 - Math.sin(i / 5 * Math.PI) * 0.13, -0.35]), 0.014, '#7f93a6', { sides: 4 });
    s.box(0.8, 0.86, 0.04, '#8a6a44', { at: [n, 1.25, -0.26], cut: 0.02 }); s.box(0.71, 0.77, 0.02, '#13202f', { at: [n, 1.25, -0.24], cut: 0.01 }); s.in({ glow: 0.6 }, () => s.mark(`${n}`, 0.66, { at: [n, 1.25, -0.225], ink: C.chalk })); }
  for (const z of [0.25, 0.85]) s.box(to - from, 0.05, 0.05, '#8195a8', { at: [(from + to) / 2, 0.08, z], cut: 0.01 }); for (let x = from; x < to; x += 0.36) s.box(0.16, 0.05, 1.05, '#4b3b30', { at: [x, 0.03, 0.55], cut: 0 });
  s.panel([from - 6, 0, 1.5], [to + 6, 0, 1.5], [to + 6, 0, -14], [from - 6, 0, -14], null, [0, 1, 0], 24, 6, (x, v) => mix('#33474b', '#15242f', Math.min(1, v * 1.8 + 0.35 * Math.abs(Math.sin(x * 40)))));
  s.panel([from - 6, -1.6, 2], [to + 6, -1.6, 2], [to + 6, 0, 1.5], [from - 6, 0, 1.5], null, [0, 0.2, 1], 24, 3, (x, v) => mix('#0d1826', '#2b3d48', v * (0.75 + 0.25 * Math.sin(x * 61))));
  for (const [z, h] of [[-9, 2.2], [-15, 4.4]]) { let a = h; for (let x = from - 10; x < to + 10; x += 2.4) { const b = h * (0.35 + q() * 0.8); s.quad([x, 0, z], [x + 2.4, 0, z], [x + 2.4, b, z], [x, a, z], z < -10 ? '#2a465d' : '#355168', [0, 0, 1]); a = b; } }
  // the Depot
  s.in({ at: [0.1, 0, 0], k: 1.28 }, () => {
  s.box(2.7, 2.6, 1.7, '#7a6353', { at: [-1.75, 1.3, -1.5], cut: 0.04 }); for (let i = 0; i < 9; i++) s.box(0.3, 0.09, 0.02, '#8f7663', { at: [-2.8 + q() * 2, 0.3 + q() * 2, -0.64], cut: 0 });
  for (const d of [-1, 1]) s.box(1.8, 0.14, 2.1, '#5a4242', { at: [-1.75 + d * 0.74, 3.05, -1.5], rot: [0, 0, -d * 0.52], cut: 0.02 }); s.box(0.3, 0.9, 0.3, '#6b5448', { at: [-2.5, 3.5, -1.7], cut: 0.02 });
  s.in({ glow: 0.95 }, () => { for (const x of [-2.45, -1.75]) s.box(0.42, 0.56, 0.02, '#ffc56b', { at: [x, 1.6, -0.64], cut: 0 }); }); for (const x of [-2.45, -1.75]) { s.box(0.04, 0.56, 0.03, '#6d4c32', { at: [x, 1.6, -0.62], cut: 0 }); s.box(0.5, 0.06, 0.06, trim, { at: [x, 1.3, -0.62], cut: 0.01 }); } s.box(0.62, 1.3, 0.04, '#3f5a70', { at: [-0.98, 0.72, -0.63], cut: 0.02 });
  s.box(3.6, 0.3, 1.7, '#5c5148', { at: [-1.9, 0.12, 0.35], cut: 0.03, top: '#75675b' });
  s.box(0.5, 0.06, 0.5, trim, { at: [-0.72, 2.66, -0.6], cut: 0.01 });
  });
});
export const bulb = () => once('bulb', s => s.ball(0.15, '#ffffff', { sides: 9, rows: 6 }));
export const lampAt = n => [n, 2.88, 0.02];
export const tag = () => once('tag', s => { s.box(0.74, 0.7, 0.02, C.paper, { cut: 0.01 }); s.box(0.02, 0.4, 0.012, C.rope, { at: [0, 0.54, 0], cut: 0 }); });
export const arrow = () => once('arrow', s => { s.box(0.2, 0.07, 0.015, '#1f6f65', { at: [-0.06, 0, 0], cut: 0 }); s.tri([0.02, 0.13, 0.006], [0.02, -0.13, 0.006], [0.18, 0, 0.006], '#1f6f65', [0, 0, 1]); });
export const gate = () => once('gate', s => s.in({ glow: 0.45 }, () => { s.box(0.08, 3.9, 0.08, C.teal, { at: [0, 1.65, 0], cut: 0.015 }); for (const d of [-1, 1]) s.tri([0.04, 3.6, 0.02], [0.04, 3, 0.02], [0.46, 3.3, 0.02], C.teal, [0, 0, d]); }));
export const pin = () => once('pin', s => s.in({ glow: 0.4 }, () => { s.loft([{ at: [0, 0, 0], r: 0.008 }, { at: [0, 0.5, 0], r: 0.03 }], { sides: 6, col: '#cfe5e0' }); s.ball(0.17, C.teal, { at: [0, 0.62, 0], sides: 12, rows: 7 }); }));

// ---- the map by the lift doors: the right half, and the half that was folded away ----
const MAPW = 1.62, MAPH = 1.0;
const half = (s, d) => {
  s.panel([0, -MAPH / 2, 0], [d * MAPW, -MAPH / 2, 0], [d * MAPW, MAPH / 2, 0], [0, MAPH / 2, 0], null, [0, 0, 1], 4, 2, (x, y) => mix('#f3e6c6', '#d9c08d', x * 0.35 + (x < 0.05 ? 0.35 : 0) + Math.abs(y - 0.5) * 0.3)); s.panel([0, -MAPH / 2, -0.004], [d * MAPW, -MAPH / 2, -0.004], [d * MAPW, MAPH / 2, -0.004], [0, MAPH / 2, -0.004], '#b89d6e', [0, 0, -1]);
  s.box(MAPW - 0.04, 0.022, 0.004, '#6b4e33', { at: [d * MAPW / 2, 0.08, 0.004], cut: 0 }); for (let n = d > 0 ? 0 : 1; n <= 3; n++) { const x = d * n * 0.45, r = n ? 0.05 : 0.07; s.in({ at: [x, 0.08, 0.006], rot: [Math.PI / 2, 0, 0] }, () => s.loft([{ at: [0, 0, 0], r }, { at: [0, 0.008, 0], r: r * 0.8 }], { sides: 12, col: n ? '#6b4e33' : '#b5521f' })); if (n || d > 0) s.mark(`${n}`, 0.25, { at: [x + (n ? 0 : 0.08), -0.2, 0.008], ink: C.ink }); }
  const q = chance(d + 4); for (let i = 0; i < 3; i++) { const x = d * (0.2 + i * 0.42), h = 0.09 + q() * 0.09; s.tri([x - 0.14, 0.22, 0.005], [x + 0.14, 0.22, 0.005], [x, 0.22 + h, 0.005], '#c0a270', [0, 0, 1]); }
};
export const mapRight = () => once('mapR', s => { half(s, 1); s.box(MAPW + 0.05, 0.05, 0.05, dark, { at: [MAPW / 2, MAPH / 2 + 0.02, 0], cut: 0.01 }); });
export const mapLeft = () => once('mapL', s => { half(s, -1); s.box(MAPW + 0.02, 0.05, 0.05, dark, { at: [-MAPW / 2, MAPH / 2 + 0.02, 0], cut: 0.01 }); });
export const doors = () => once('doors', s => {   // the lift, shut, behind the map
  s.box(2.3, 2.5, 0.1, '#33475a', { at: [0, 1.25, -1.05], cut: 0.02 }); s.box(0.03, 2.4, 0.03, '#17222f', { at: [0, 1.25, -0.99], cut: 0 }); for (const x of [-1.2, 1.2]) s.box(0.14, 2.7, 0.2, trim, { at: [x, 1.35, -1], cut: 0.02 }); s.box(2.6, 0.16, 0.24, trim, { at: [0, 2.68, -1], cut: 0.02 }); for (const x of [-0.6, 0.6]) for (let i = 0; i < 3; i++) s.box(0.8, 0.5, 0.02, '#3d5569', { at: [x, 0.5 + i * 0.72, -0.985], cut: 0.01 });
  s.box(2.7, 1.3, 0.1, '#4a3b36', { at: [0, 3.4, -1.08], cut: 0.02 }); s.box(0.5, 0.42, 0.05, C.brass, { at: [0, 3.02, -1], cut: 0.015 }); s.box(0.44, 0.36, 0.02, '#13202f', { at: [0, 3.02, -0.97], cut: 0 }); s.in({ glow: 0.6 }, () => s.mark('3', 0.28, { at: [0, 3.02, -0.955], ink: '#f4e4c4' }));
});
