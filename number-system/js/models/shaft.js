// The shaft through zero, in 3D. 1 unit = 1 floor. Doors on the left, the cage beside them, the rail on the right.
// Used by places/ch2.js and by the game The Cage. Interface: design/3d.md
import { Shape, C, mix, dim, chance } from './shape.js';
import { makeFigure } from './people.js';
import * as P from './props.js';
import { X, MID, LOW } from './shaft-sim.js';

const up0 = '#94796a', low0 = '#4d6883';                                   // plaster above the ground, cut stone below
const wallTone = (f, x, y, q) => { const base = f >= 0 ? mix(up0, '#5d5b66', Math.min(1, f / 7)) : mix(low0, '#26364a', Math.min(1, -f / 9)); return dim(base, (0.62 + 0.38 * Math.sin(Math.min(1, y * 1.25) * Math.PI * 0.62)) * (0.9 + q * 0.14)); };

function room(s, f, q) {   // one floor of the house, cut open
  const above = f >= 0, wall = (x0, x1, z, nx, k = 1) => s.panel([x0, f, z], [x1, f, z], [x1, f + 1, z], [x0, f + 1, z], null, [0, 0, 1], nx, 4, (x, y) => dim(wallTone(f, x, y, 0.5), k));
  wall(-4.5, -2.2, -0.62, 5); wall(-2.2, 4.5, -0.95, 10, 0.8);
  s.panel([-2.2, f, -0.62], [-2.2, f, -0.95], [-2.2, f + 1, -0.95], [-2.2, f + 1, -0.62], dim(wallTone(f, 0, 0.5, 0.5), 0.7), [1, 0, 0]);
  // stones and patches in the wall
  for (let i = 0; i < 9; i++) { const left = i < 3, x = left ? -4.4 + q() * 2 : -1.9 + q() * 6.2, y = f + 0.12 + q() * 0.75, w = above ? 0.18 + q() * 0.12 : 0.26 + q() * 0.3, h = above ? 0.07 : 0.13 + q() * 0.08; if (above && i > 5) continue; s.box(w, h, 0.05, dim(wallTone(f, 0, y - f, q()), left ? 0.98 : 0.8), { at: [x, y, left ? -0.63 : -0.96], cut: 0 }); }
  // landing
  const deck = above ? '#7d583a' : '#5d6e80';
  s.box(2.42, 0.085, 1.0, deck, { at: [-3.3, f - 0.0425, -0.14], cut: 0.014, top: dim(deck, 0.92) });
  for (const x of [-4.1, -2.35]) s.box(0.07, 0.16, 0.7, dim(deck, 0.7), { at: [x, f - 0.15, -0.26], cut: 0 });
  // door
  const jamb = above ? '#a57c4e' : '#7f909f', D = X.door;
  s.panel([D - 0.31, f, -0.6], [D + 0.31, f, -0.6], [D + 0.31, f + 0.8, -0.6], [D - 0.31, f + 0.8, -0.6], '#070b12', [0, 0, 1]);
  for (const x of [-0.35, 0.35]) s.box(0.085, 0.84, 0.12, jamb, { at: [D + x, f + 0.41, -0.57], cut: 0 }); s.box(0.86, 0.085, 0.15, jamb, { at: [D, f + 0.85, -0.56], cut: 0 });
  s.box(0.15, 0.035, 0.15, '#2d3036', { at: [D, f + 0.965, -0.47], cut: 0 }); s.tube([[D, f + 0.965, -0.56], [D, f + 0.965, -0.47]], 0.012, '#2d3036', { sides: 3 });   // lamp shade
}
function windowAt(s, x, f, q) {   // an arched window with the night behind it
  const w = 0.42, y = f + 0.24, h = 0.36, z = -0.93, pts = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; pts.push([x + Math.cos(a) * w, y + h + Math.sin(a) * 0.24]); }
  s.in({ glow: 0.62 }, () => { const sky = (px, py) => mix('#2b5877', '#0d1f38', Math.min(1, Math.max(0, (py - y) / 0.6))), c = [x, y + h * 0.6];
    const ring = [[x - w, y], [x + w, y], ...pts]; ring.forEach((p, i) => { const r = ring[(i + 1) % ring.length]; s.tri([...c, z], [...p, z], [...r, z], null, [0, 0, 1], { cs: [sky(...c), sky(...p), sky(...r)] }); });
    for (let i = 0; i < 4; i++) s.box(0.013, 0.013, 0.005, '#dce8f2', { at: [x - 0.32 + q() * 0.64, y + 0.25 + q() * 0.28, z + 0.004], cut: 0 }); });
  s.tube([[x - w, y - 0.02, z], [x - w, y + h, z], ...pts.slice(1, -1).reverse().map(p => [...p, z]), [x + w, y + h, z], [x + w, y - 0.02, z]], 0.038, '#a57c4e', { sides: 4, flat: true });
  s.box(0.02, 0.58, 0.02, '#8a6641', { at: [x, y + 0.28, z + 0.01], cut: 0 }); s.box(0.82, 0.02, 0.02, '#8a6641', { at: [x, y + 0.3, z + 0.01], cut: 0 }); s.box(1.0, 0.05, 0.14, '#a57c4e', { at: [x, y - 0.035, z + 0.05], cut: 0 });
}
const bake = (s, lamps, from = 0) => s.bake((p, n, c, g) => {   // warm pools that never move are painted on
  if (g > 0.3) return null; let k = 0; for (const [x, y, z, r, w] of lamps) { const d = [x - p[0], y - p[1], z - p[2]], l = Math.hypot(...d); if (l < r) k += w * (1 - l / r) ** 2 * Math.max(0, (n[0] * d[0] + n[1] * d[1] + n[2] * d[2]) / l + 0.3); }
  return k > 0.004 ? [...mix(c, [Math.min(1, c[0] * 1.5 + 0.12), c[1] * 1.18 + 0.05, c[2] * 0.78], Math.min(1, k)), Math.min(0.42, k * 0.42)] : null; }, from);

export function makeShaft(S, { top = 5, bottom = -8, signed = false, outside = true, parent } = {}) {
  const group = S.group([0, 0, 0], parent), n = top - bottom + 1, floors = Array.from({ length: n }, (_, i) => bottom + i), q = chance(11), H = top + 1;
  const s = new Shape();
  floors.forEach(f => { room(s, f, q); if (f >= 1) { windowAt(s, 0.75, f, q); windowAt(s, 3.05, f, q); } });
  // cut edges of the house and the rock: the light catches them
  for (const [x, w] of [[-4.72, 0.44], [4.72, 0.44]]) { for (const f of floors) s.box(w, 0.995, 1.5, f >= 0 ? '#8f7a66' : '#54687b', { at: [x, f + 0.5, -0.4], cut: 0.018 }); }
  // the ground: 0 is a brass line right across
  s.box(9.9, 0.05, 0.06, '#e0a94f', { at: [0, -0.012, 0.36], cut: 0.01 }); s.in({ glow: 0.8 }, () => s.box(9.9, 0.016, 0.01, '#ffc665', { at: [0, -0.012, 0.394], cut: 0 }));
  // guides of the cage (iron) and of the rail (brass)
  for (const x of [-2.1, -0.3]) s.tube([[x, bottom, -0.35], [x, H + 0.3, -0.35]], 0.035, '#5d6a78', { sides: 6 }); s.tube([[X.rail, bottom, -0.2], [X.rail, H + 0.3, -0.2]], 0.04, C.brass, { sides: 8 });
  for (const f of floors) for (const x of [-2.1, -0.3, X.rail]) s.box(0.14, 0.05, 0.62, '#39434f', { at: [x, f + 0.02, -0.62], cut: 0 });
  // below the ground: pipes, roots, a drip
  if (bottom < 0) { s.tube([[4.15, 0, -0.75], [4.15, bottom + 1.3, -0.75], [3.7, bottom + 1, -0.75], [3.7, bottom, -0.75]], 0.07, '#4e6173', { sides: 8 }); s.tube([[3.9, 0, -0.8], [3.9, -2.6, -0.8], [2.4, -2.9, -0.8], [2.4, bottom, -0.8]], 0.045, '#8a5f3d', { sides: 7 }); for (let i = 0; i < 9; i++) { const x = 0.4 + q() * 3.6, l = 0.3 + q() * 0.7; s.tube([[x, 0, -0.85], [x + q() * 0.2 - 0.1, -l * 0.5, -0.84], [x + q() * 0.4 - 0.2, -l, -0.86]], [0.03, 0.017, 0.003], '#6b5140', { sides: 5 }); } }
  // roof, winding house
  s.box(9.9, 0.14, 1.5, '#6d4c32', { at: [0, H + 0.02, -0.4], cut: 0.02 });
  for (const d of [-1, 1]) s.box(5.6, 0.12, 1.9, '#4f3a3a', { at: [d * 2.62, H + 0.95, -0.45], rot: [0, 0, -d * 0.27], cut: 0.02 });
  s.panel([-4.6, H + 0.08, -0.95], [4.6, H + 0.08, -0.95], [0.5, H + 1.55, -0.95], [-0.5, H + 1.55, -0.95], '#4b4038', [0, 0, 1], 6, 2, (x, y) => mix('#4b4038', '#8a6038', Math.max(0, 1 - Math.abs(x - 0.4) * 3) * (1 - y * 0.5)));
  for (const x of [-1.55, -0.85]) s.box(0.08, 0.72, 0.5, '#7d583a', { at: [x, H + 0.4, -0.35], cut: 0.012 });
  s.box(0.5, 0.9, 0.5, '#7b5a48', { at: [3.4, H + 1.1, -0.6], cut: 0.02 }); s.box(0.62, 0.1, 0.62, '#8f6d58', { at: [3.4, H + 1.56, -0.6], cut: 0.02 });
  if (outside) {   // the earth, the yard, the hills
    const earth = (x0, x1, dir) => { for (let i = 0; i < 6; i++) { const y1 = -i * (-bottom + 2) / 6, y0 = y1 - (-bottom + 2) / 6; s.panel([x0, y0, 0.1], [x1, y0, 0.1], [x1, y1, 0.1], [x0, y1, 0.1], null, [0, 0, 1], 5, 1, (x, y) => mix(i % 2 ? '#34414f' : '#2b3745', C.night1, Math.min(1, (dir > 0 ? x : 1 - x) * 0.9 + 0.1 * (1 - y)))); } for (let i = 0; i < 11; i++) { const t = q(); s.rock(0.3 + q() * 0.6, 0.2 + q() * 0.35, 0.3, mix('#4a5b6c', C.night1, t * 0.8), { at: [dir > 0 ? x0 + 0.3 + t * (x1 - x0) : x1 - 0.3 - t * (x1 - x0), bottom * q() - 0.3, 0.1], seed: i + 3 }); } };
    earth(4.94, 14, 1); earth(-14, -4.94, -1);
    for (const d of [-1, 1]) { s.box(9.2, 0.16, 5, '#3c4a4c', { at: [d * 9.5, -0.08, -2.2], cut: 0.03, top: '#46575a' }); for (let i = 0; i < 22; i++) { const x = d * (5.1 + q() * 7), h = 0.08 + q() * 0.14; s.tri([x - 0.03, 0, 0.2 - q()], [x + 0.03, 0, 0.2 - q()], [x + q() * 0.1 - 0.05, h, 0.1], '#5d7268', [0, 0, 1]); } }
    for (let i = 0; i < 5; i++) { const x = 6.3 + i * 1.7; s.box(0.07, 1.7, 0.07, '#54677a', { at: [x, 0.85, -1.2], cut: 0 }); s.ball(0.07, '#56606a', { at: [x, 1.62, -1.05], sides: 6, rows: 4 }); s.tube(Array.from({ length: 5 }, (_, j) => [x + j / 4 * 1.7, 1.68 - Math.sin(j / 4 * Math.PI) * 0.16, -1.2]), 0.012, '#7f93a6', { sides: 3 }); }   // the Line sets out, dark
    for (const [z, h, c] of [[-14, 2.6, '#22394d'], [-22, 4.6, '#1d344a']]) { let y = h; for (let x = -34; x < 34; x += 3) { const y2 = h * (0.5 + q() * 0.7); s.quad([x, -3, z], [x + 3, -3, z], [x + 3, y2, z], [x, y, z], c, [0, 0, 1]); y = y2; } }
  }
  bake(s, [...floors.map(f => [X.door, f + 0.92, 0.1, f >= 0 ? 1.9 : 1.2, f >= 0 ? 0.8 : 0.16]), [-2.3, 3.9, 0.3, 2.6, 0.75], [-1.2, H + 0.7, 0.2, 2.6, 0.9], ...floors.filter(f => f >= 0 && f % 2 === 1).map(f => [2.2, f + 0.9, 0.7, 2.6, 0.34])]);
  const walls = S.mesh(s, { parent: group });

  // number plates: one bone each, so that they stay upright when the shaft lies down
  const pl = new Shape(), rig = floors.map(f => ({ name: `f${f}`, at: [X.plate, f + MID, -0.5] }));
  floors.forEach((f, i) => pl.in({ bone: i, at: [X.plate, f + MID, -0.5] }, () => {
    const low = f < 0, face = low ? '#1c2836' : f === 0 ? '#e29a3e' : '#20303f', t = String(Math.abs(f));
    pl.in({ glow: f === 0 ? 0.4 : 0.1 }, () => { pl.box(0.98, 0.74, 0.07, low ? '#64788a' : '#b08a58', { cut: 0.03 }); pl.box(0.88, 0.64, 0.03, face, { at: [0, 0, 0.03], cut: 0 }); });
    for (const x of [-0.4, 0.4]) for (const y of [-0.28, 0.28]) pl.box(0.034, 0.034, 0.012, low ? '#0b1119' : '#e4c48f', { at: [x, y, 0.045], cut: 0 });   // below zero only the screw holes are left
    pl.in({ glow: 0.5 }, () => pl.mark(t, 0.45, { at: [low ? 0.16 : 0, -0.012, 0.0495], ink: f === 0 ? '#2a1702' : low ? '#dfe5e6' : C.chalk, chalk: low }));
  }));
  const plates = S.mesh(pl, { rig, parent: group }), pose = {}, minusAt = f => [X.plate - 0.25, f + MID + 0.012, -0.443];
  const ms = new Shape(); ms.in({ glow: 0.75 }, () => ms.mark('−', 0.42, { ink: '#ffffff', chalk: true })); const minus = S.mesh(ms, { count: n, parent: group, clear: true }), ringS = new Shape();
  ringS.in({ glow: 0.8 }, () => { const loop = (r, w) => Array.from({ length: 25 }, (_, i) => { const a = i / 24 * 6.6 + 0.6, e = 1 + 0.05 * Math.sin(a * 2.3 + r * 9); return [Math.cos(a) * r * e, Math.sin(a) * r * 0.76 * e, 0]; }); ringS.tube(loop(0.62), 0.021, C.chalk, { sides: 4 }); ringS.tube(loop(0.655).slice(3, 20), 0.012, C.chalk2, { sides: 4 }); });
  const ring = S.mesh(ringS, { count: n, parent: group });

  // doors, the lit room behind each, bulbs
  const leafS = new Shape(); leafS.box(0.6, 0.76, 0.045, '#ffffff', { at: [0.3, 0.385, 0], cut: 0 }); for (const y of [0.2, 0.57]) leafS.box(0.44, 0.26, 0.012, '#d9d9d9', { at: [0.3, y, 0.026], cut: 0 }); leafS.ball(0.028, '#ffd27a', { at: [0.53, 0.38, 0.05], sides: 5, rows: 3 });
  const leaf = S.mesh(leafS, { count: n, parent: group }), rs = new Shape(); rs.in({ glow: 0.85 }, () => { rs.panel([-0.31, 0, 0], [0.31, 0, 0], [0.31, 0.8, 0], [-0.31, 0.8, 0], '#ffffff', [0, 0, 1], 3, 4, (x, y) => mix('#ffe0a3', '#b5651e', Math.min(1, Math.hypot(x - 0.5, y - 0.75) * 1.3))); }); const inside = S.mesh(rs, { count: n, parent: group });
  const bs = new Shape(); bs.in({ glow: 1 }, () => bs.ball(0.055, '#ffffff', { sides: 6, rows: 3 })); const bulbs = S.mesh(bs, { count: n, parent: group });
  const glows = floors.map(() => S.halo({ parent: group, power: 0, core: 0.5 })), spill = floors.map(() => S.halo({ parent: group, power: 0, core: 0 }));

  // the cage, its rope and the drum
  const cs = new Shape(), iron = '#8b98a5';
  cs.box(1.56, 0.07, 0.84, '#6b4a31', { at: [0, 0.035, 0], cut: 0.012, top: '#7d583a' }); cs.box(1.6, 0.08, 0.88, '#b8863f', { at: [0, 0.95, 0], cut: 0.016 }); cs.box(1.6, 0.05, 0.05, '#e0b05a', { at: [0, 0.075, 0.42], cut: 0.01 });
  for (const x of [-0.75, 0.75]) for (const z of [-0.38, 0.38]) cs.tube([[x, 0.06, z], [x, 0.94, z]], 0.026, iron, { sides: 6 });
  for (let i = 1; i < 9; i++) cs.tube([[-0.75 + i * 0.167, 0.06, -0.39], [-0.75 + i * 0.167, 0.93, -0.39]], 0.0105, dim(iron, 0.72), { sides: 4 }); for (const y of [0.33, 0.66]) cs.tube([[-0.75, y, -0.39], [0.75, y, -0.39]], 0.011, dim(iron, 0.72), { sides: 4 });
  for (let i = 0; i < 2; i++) cs.tube([[0.75, 0.3 + i * 0.3, -0.38], [0.75, 0.3 + i * 0.3, 0.38]], 0.012, dim(iron, 0.8), { sides: 4 });
  cs.tube([[-0.62, 0.99, 0], [0, 1.16, 0], [0.62, 0.99, 0]], 0.026, C.brass, { sides: 6 }); cs.loft([{ at: [0, 1.13, 0], r: 0.055 }, { at: [0, 1.22, 0], r: 0.035 }], { sides: 8, col: C.brass });
  cs.box(0.62, 0.07, 0.12, C.brass, { at: [1.02, 0.52, -0.12], cut: 0.016 }); // the arm that holds the rail
  const cage = S.group([X.cage, 0, -0.08], group), body = S.mesh(cs, { parent: cage });
  const lamp = S.mesh(P.lantern(0.72), { parent: cage, at: [0.12, 0.915, 0.12] }), glow = S.halo({ parent: lamp, at: [0, -0.14, 0.05], size: 1.5, color: '#ffb155', power: 0.85, core: 0.7 }), pool = S.shade({ parent: cage, at: [-0.33, 0.076, 0.1], size: [0.5, 0.42], power: 0.6 });
  const pakka = makeFigure(S, 'pakka', { parent: cage, at: [-0.36, 0.07, 0.06], k: 0.62, rot: [0, 0.22, 0] });
  const rs2 = new Shape(); rs2.tube([[0, 0, 0], [0, 1, 0]], 0.022, C.rope, { sides: 5 }); const rope = S.mesh(rs2, { parent: group });
  const ds = new Shape(); ds.in({ rot: [0, 0, Math.PI / 2] }, () => { ds.loft([{ at: [0, -0.3, 0], r: 0.3 }, { at: [0, -0.26, 0], r: 0.3 }, { at: [0, -0.255, 0], r: 0.21 }, { at: [0, 0.255, 0], r: 0.21 }, { at: [0, 0.26, 0], r: 0.3 }, { at: [0, 0.3, 0], r: 0.3 }], { sides: 14, flat: true, col: '#8a6038' }); for (let i = 0; i < 6; i++) ds.loft([{ at: [0, -0.2 + i * 0.075, 0], r: 0.215 }, { at: [0, -0.15 + i * 0.075, 0], r: 0.24 }, { at: [0, -0.13 + i * 0.075, 0], r: 0.215 }], { sides: 12, col: C.rope, caps: [false, false] }); }); for (let i = 0; i < 4; i++) ds.box(0.03, 0.5, 0.05, '#c79a5a', { at: [0.32, 0, 0], rot: [i * Math.PI / 4, 0, 0], cut: 0.006 });
  const drum = S.mesh(ds, { parent: group, at: [X.cage, H + 0.62, -0.3] });

  const at = f => f - bottom, st = floors.map(f => ({ lit: 0, open: 0, minus: signed && f < 0 ? 1 : 0, ring: 0, mine: !signed })); let turn = 0;
  const lampPos = (f, k) => [X.door + (X.cage - X.door) * k, f + 0.93 + (MID - 0.93) * k, -0.47 + 0.47 * k];
  function lay(f) {   // put one floor's moving parts in place
    const i = at(f), o = st[i], k = turn, away = Math.max(0, 1 - k * 2.2), up = [0, 0, k * Math.PI / 2], dx = (LOW - X.plate) * k, out = 1.85 * Math.min(1, k * 2), grow = 1 + 0.12 * k;
    leaf.put(i, [X.door - 0.3, f + 0.005, -0.565], [0, -1.95 * o.open, 0], away ? [1 - 0.07 * o.lit * (1 - o.open), 1 - 0.05 * o.lit * (1 - o.open), 1] : 0); inside.put(i, [X.door, f, -0.598], [0, 0, 0], away && (o.lit || o.open) ? 1 : 0); inside.dye(i, mix('#3a2c20', '#ffffff', Math.max(o.lit * 0.9, o.open)));
    const l = lampPos(f, k); bulbs.put(i, l, [0, 0, 0], k > 0.02 && Math.abs(f) > 5 ? 0 : 1 + 0.5 * k); leaf.dye(i, f >= 0 ? '#5e7788' : '#40566c'); bulbs.dye(i, mix(f >= 0 ? '#5b4a3c' : '#2c3946', '#ffe3ae', Math.max(o.lit, f === 0 ? 0.75 : 0, o.minus * o.mine * 0.55)));
    const v = Math.max(o.lit, f === 0 ? 0.4 + 0.3 * k : 0, o.minus * o.mine * 0.32); glows[i].set({ at: [l[0], l[1], l[2] + 0.1], size: 0.7 + 1.1 * v + k * 0.9, color: C.amber, power: k > 0.02 && Math.abs(f) > 5 ? 0 : v }); spill[i].set({ at: [X.door, f + 0.36, -0.2], size: [1.5, 1.7], color: '#ff9f3d', power: Math.max(o.lit * 0.62, o.open * 0.6) * away });
    const far = k > 0.02 && Math.abs(f) > 5 ? 99 : 0; pose[`f${f}`] = [0, 0, up[2], dx + far, 0, out]; const c = Math.cos(up[2]), sn = Math.sin(up[2]), mx = -0.225, my = 0.012; minus.put(i, [X.plate + dx + mx * c - my * sn, f + MID + mx * sn + my * c, -0.445 + out], up, f < 0 && !far ? [Math.max(0.0001, o.minus) * grow, grow * Math.min(1, o.minus * 3), 1] : 0); minus.dye(i, o.mine ? C.teal : '#dfe5e6');
    ring.put(i, [X.plate + dx, f + MID, -0.42 + out], [0, 0, up[2] + (1 - o.ring) * 1.5], o.ring > 0.01 ? 0.7 + 0.3 * o.ring : 0);
  }
  const api = {
    group, cage, pakka, body, lamp, glow, rope, drum, walls, plates, leaf, inside, bulbs, top, bottom, state: st, gone: 0,
    setFloor(f, lurch = 0) {   // any fraction
      cage.position.y = f + lurch * 0.05; cage.rotation.z = lurch * 0.022; const y0 = cage.position.y + 1.2; rope.position.set(X.cage, y0, -0.08); rope.scale.y = Math.max(0.01, H + 0.6 - y0); drum.rotation.x = f * 3.1; lamp.rotation.z = -lurch * 0.35; S.lamp(0, { at: api.world(X.cage + 0.15, f + 0.72, 0.35) }); S.moved();
    },
    world(x, y, z) { return group.localToWorld(new S.T.Vector3(x, y, z)).toArray(); },
    door(f) { const o = st[at(f)]; return { get lit() { return o.lit; }, light(v) { o.lit = v; lay(f); }, open(v) { o.open = v; lay(f); }, at: [X.door, f + 0.4, -0.5] }; },
    plate(f) { const o = st[at(f)]; return { ring(v) { o.ring = v; lay(f); }, minus(v, mine = true) { o.minus = v; o.mine = mine; lay(f); }, at: [X.plate, f + MID, -0.45] }; },
    paint() { floors.forEach(lay); plates.pose(pose); S.moved(); },
    lie(k) { turn = k; group.rotation.z = -k * Math.PI / 2; group.updateMatrixWorld(true); const f = Math.min(1, Math.max(0, (k - 0.35) / 0.5)); api.gone = f; for (const m of [walls, leaf, inside, rope, drum, body, pakka.mesh, lamp]) m.fade(f); cage.visible = f < 0.99; api.paint(); },
    floorOfDoorAt(p) { const v = group.worldToLocal(p.clone ? p.clone() : new S.T.Vector3(...p)), f = Math.floor(v.y); return v.x > -4.5 && v.x < -2.2 && f >= bottom && f <= top ? f : null; },
    secret(f) { return secrets[f] ||= makeSecret(S, group, f); },
  };
  const secrets = {};
  api.setFloor(top >= 3 ? 3 : 0); api.paint(); return api;
}

// What waits behind a door. show(k) = how far it has come out; −4 has pop(k), 1 has swing(angle).
function makeSecret(S, parent, f) {
  const g = S.group([X.door, f, -0.36], parent), q = chance(f + 50), one = (s, o) => S.mesh(s, { parent: g, ...o }), api = { group: g, show(k) { g.visible = k > 0.01; g.position.z = -0.6 + 0.24 * k; S.redraw(); }, pop() {}, swing() {} };
  if (f === -4) {
    const cols = ['#33507c', '#7c3346', '#3c6a5c', '#7c5a33', '#4a4a5c'], put = Array.from({ length: 61 }, (_, i) => ({ at: [(q() - 0.5) * 0.95, 0.02 + Math.floor(i / 9) * 0.075 + q() * 0.05, q() * 0.42], rot: [q() * 0.8 - 0.4, q() * 6, q() * 2.6 - 1.3], c: cols[i % 5] }));
    const shut = one(P.umbrella('#e8e8e8'), { count: 61 }), open = one(P.canopy('#e8e8e8'), { count: 61 }); put.forEach((p, i) => { shut.put(i, p.at, p.rot, 0.62); shut.dye(i, p.c); open.dye(i, p.c); });
    api.pop = k => { const n = k * 61; put.forEach((p, i) => { const v = Math.max(0, Math.min(1, n - i)); shut.put(i, p.at, p.rot, v < 0.5 ? 0.62 : 0); open.put(i, [p.at[0] * (1 + v * 0.35), p.at[1] + v * 0.12, p.at[2] + v * 0.18], [p.rot[0] * 0.6, p.rot[1], p.rot[2] * 0.45], v < 0.5 ? 0 : 0.36 + 0.2 * Math.sin(v * Math.PI)); }); }; api.count = 61;
  } else if (f === 1) { const s = new Shape(); for (const x of [-0.14, 0.14]) s.tube([[x, 0.76, 0], [x, 0.26, 0]], 0.009, C.rope, { sides: 5 }); s.box(0.36, 0.03, 0.14, '#a8703c', { at: [0, 0.25, 0], cut: 0.008 }); s.box(0.2, 0.024, 0.11, '#b8b3a6', { at: [0.02, 0.275, 0], cut: 0.01 }); const w = one(s, { at: [0, 0, 0.16] }); const pivot = S.group([0, 0.76, 0.16], g); w.position.set(0, -0.76, 0); pivot.add(w); api.swing = a => { pivot.rotation.x = a; S.redraw(); }; }
  else if (f === -2) one(P.bucket(), { at: [0.05, 0, 0.12], k: 1.25 }); else if (f === -3) one(P.paper(), { at: [0, 0, 0.12], k: 1.1 }); else if (f === -5) { one(P.ink(), { at: [-0.12, 0, 0.14], k: 1.2 }); one(P.straw(), { at: [0.3, 0, 0.3], k: 0.55 }); }
  else if (f === 3) one(P.kettle(), { at: [0, 0, 0.1], k: 0.9 }); else if (f === 0) { one(P.lantern(1.3), { at: [0, 0.72, 0.1] }); } else if (f === 2) one(P.crate('304'), { at: [0, 0, 0.05], k: 0.7 }); else one(P.crate(''), { at: [0, 0, 0.05], k: 0.62 });
  api.show(0); return api;
}

// The rail: a brass bar held at one end. bow = −1 (weights win) … 1 (balloons win). Its near end sits at x = 0.
export function makeRail(S, { length = 4.2, parent, at } = {}) {
  const s = new Shape(), n = 14, W = []; s.loft(Array.from({ length: n + 1 }, (_, i) => ({ at: [0, i / n * length, 0], r: 0.042 })), { sides: 8, col: '#d9a552' });
  for (let i = 0; i < s.p.length; i += 3) { [s.p[i], s.p[i + 1]] = [s.p[i + 1], -s.p[i]]; [s.n[i], s.n[i + 1]] = [s.n[i + 1], -s.n[i]]; }
  s.box(0.26, 0.3, 0.2, '#4a5a6b', { at: [0, 0, -0.05], cut: 0.03 }); s.ball(0.075, C.brass, { at: [length, 0, 0], sides: 8, rows: 5 }); for (const y of [-0.1, 0.1]) s.ball(0.03, C.brass, { at: [0.0, y, 0.06], sides: 5, rows: 3 });
  const g = S.group(at, parent), m = S.mesh(s, { parent: g }), pos = m.geometry.attributes.position, base = pos.array.slice(); m.frustumCulled = false;
  return { group: g, mesh: m, length, y: (x, bow) => bow * 0.34 * Math.max(0, x / length) ** 1.5, bow(v) { for (let i = 0; i < base.length; i += 3) pos.array[i + 1] = base[i + 1] + v * 0.34 * Math.max(0, base[i] / length) ** 1.5; pos.needsUpdate = true; S.redraw(); } };
}
export const makeBalloon = S => S.mesh(P.balloon()), makeStone = (S, seed) => S.mesh(P.stone(seed)), makeBag = (S, n) => S.mesh(P.bag(n)), makeSack = (S, size) => S.mesh(P.bag(size === 'big' ? 2 : 1, { sealed: true, k: size === 'big' ? 1.2 : 0.95 })), makeBunch = (S, n = 3) => S.mesh(P.bunch(n));

// The Line: what the shaft becomes when it lies down. Lamp n stands at x = n + MID; the cable hangs at y = −X.cage.
export function makeLine(S, { from = -9, to = 9 } = {}) {
  const s = new Shape(), y = -X.cage, g = -1.05, q = chance(4);
  for (let n = from; n <= to; n++) { const x = n + MID; s.box(0.06, y - g + 0.12, 0.06, '#54677a', { at: [x, (y + g) / 2 + 0.05, -0.5], cut: 0.01, taper: 0.7 }); s.tube([[x, y + 0.08, -0.5], [x, y + 0.11, -0.2], [x, y + 0.02, 0]], 0.016, '#54677a', { sides: 5 }); if (n < to) s.tube(Array.from({ length: 6 }, (_, i) => [x + i / 5, y + 0.1 - Math.sin(i / 5 * Math.PI) * 0.12, -0.5]), 0.012, '#7f93a6', { sides: 4 }); }
  for (const z of [0.1, 0.62]) s.box(to - from + 1, 0.035, 0.04, '#8195a8', { at: [MID, g + 0.08, z], cut: 0.008 }); for (let x = from; x < to + 1; x += 0.33) s.box(0.13, 0.045, 0.95, '#4b3b30', { at: [x, g + 0.035, 0.36], cut: 0.008 });
  s.panel([from - 8, g, 1.05], [to + 8, g, 1.05], [to + 8, g, -9], [from - 8, g, -9], null, [0, 1, 0], 24, 6, (x, v) => mix('#33474b', '#15242f', Math.min(1, v * 1.8 + 0.35 * Math.abs(Math.sin(x * 40)))));
  s.panel([from - 8, g - 1.5, 1.5], [to + 8, g - 1.5, 1.5], [to + 8, g, 1.05], [from - 8, g, 1.05], null, [0, 0.2, 1], 24, 3, (x, v) => mix('#0b1521', '#2b3d48', v * (0.75 + 0.25 * Math.sin(x * 61))));
  s.in({ glow: 0.3 }, () => s.panel([from - 8, g - 1.5, 26], [to + 8, g - 1.5, 26], [to + 8, g - 1.5, 1.5], [from - 8, g - 1.5, 1.5], null, [0, 1, 0], 8, 10, (x, v) => mix(C.night1, '#12283b', v ** 3)));   // still water below the bank
  for (const [z, h] of [[-8, 1.6], [-14, 3]]) { let a = h; for (let x = from - 10; x < to + 10; x += 2.4) { const b = h * (0.35 + q() * 0.8); s.quad([x, g, z], [x + 2.4, g, z], [x + 2.4, g + b, z], [x, g + a, z], z < -10 ? '#2a465d' : '#355168', [0, 0, 1]); a = b; } }
  const D = MID; s.box(1.5, 1.05, 1.1, '#5f5148', { at: [D, g + 0.52, -1.7], cut: 0.03 }); for (const d of [-1, 1]) s.box(1.05, 0.09, 1.4, '#4a3634', { at: [D + d * 0.42, g + 1.3, -1.7], rot: [0, 0, -d * 0.55], cut: 0.01 }); s.box(0.2, 0.5, 0.2, '#6b5448', { at: [D + 0.42, g + 1.55, -1.7], cut: 0.01 }); s.in({ glow: 0.95 }, () => { for (const x of [-0.42, 0.42]) s.box(0.26, 0.34, 0.02, '#ffc56b', { at: [D + x, g + 0.55, -1.14], cut: 0 }); });
  const m = S.mesh(s); m.fade(1); return { mesh: m, y, ground: g, water: g - 1.5 };
}
