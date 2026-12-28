// The people: always the same four. Each is one Shape with bones (one draw call), used in 3D and in the flat pictures.
// A person faces +z, stands on y = 0. Vahida is 1.62 high, Noor 1.46, Pakka 1.18, Baaki 0.95 at the horns (she faces +x).
import { Shape, C, mix, dim, chance } from './shape.js';

const SKIN = '#a06c49', HAIR = '#9aa3ad', TAU = Math.PI * 2;
const near = (a, b) => Math.abs(((a - b + 1.5) % 1) - 0.5);

function arm(s, side, y, len, r, col, { up, low, hand = SKIN, cuff, x = 0.155 }) {   // hangs straight down; bones up, low
  const X = side * x, e = y - len * 0.5, w = y - len * 0.94;
  s.loft([
    { at: [X * 0.62, y + 0.05, -0.002], r: [r * 0.5, r * 0.8], b: up, c: col, tilt: [0, side * -0.5] }, { at: [X * 0.86, y + 0.034, 0], r: r * 1.12, b: up, c: col, tilt: [0, side * -0.5] }, { at: [X, y - 0.012, 0], r: r * 1.22, b: up, c: col, tilt: [0, side * -0.15] }, { at: [X + side * 0.012, y - len * 0.25, 0], r, b: up, c: dim(col, 0.94) },
    { at: [X + side * 0.016, e + 0.03, 0], r: r * 0.9, b: [up, low, 0.25], c: dim(col, 0.9) }, { at: [X + side * 0.016, e - 0.03, 0], r: r * 0.9, b: [up, low, 0.75], c: dim(col, 0.9) },
    { at: [X + side * 0.014, y - len * 0.75, 0.004], r: r * 0.96, b: low, c: dim(col, 0.94) }, { at: [X + side * 0.012, w, 0.008], r: r * 1.12, b: low, c: cuff || col }, { at: [X + side * 0.012, w - 0.004, 0.008], r: r * 0.5, b: low, c: dim(col, 0.4) },
  ], { sides: 9, caps: [true, false] });
  s.in({ bone: low, at: [X + side * 0.012, w - 0.045, 0.014] }, () => {
    s.ball([0.025, 0.055, 0.037], hand, { sides: 7, rows: 5 }); s.ball([0.012, 0.028, 0.013], dim(hand, 0.95), { at: [-side * 0.012, 0.006, 0.034], rot: [0.5, 0, 0], sides: 5, rows: 4 });
  });
}
function head(s, bone, y, { k = 1, skin = SKIN, brow = '#5d5f66', smile = 0, hair = HAIR, wave = 0.22, low = 0.02 }) {   // y = height of the chin
  s.in({ bone, at: [0, y, 0], k }, () => {
    s.loft([
      { at: [0, 0.002, 0.03], r: [0.02, 0.02], c: dim(skin, 0.74) }, { at: [0, 0.016, 0.022], r: [0.041, 0.047], c: dim(skin, 0.88) }, { at: [0, 0.05, 0.01], r: [0.065, 0.073] }, { at: [0, 0.088, 0.003], r: [0.078, 0.086], c: mix(skin, '#d2835a', 0.3) }, { at: [0, 0.112, 0.001], r: [0.079, 0.09], c: mix(skin, '#d08a5c', 0.12) },
      { at: [0, 0.15, 0], r: [0.077, 0.092] }, { at: [0, 0.188, -0.006], r: [0.069, 0.086] }, { at: [0, 0.22, -0.012], r: [0.045, 0.06] }, { at: [0, 0.232, -0.014], r: 0.01 },
    ], { sides: 16, col: skin });
    s.loft([{ at: [0, 0.078, 0.088], r: [0.0135, 0.01], c: dim(skin, 0.82) }, { at: [0, 0.087, 0.0935], r: [0.0145, 0.0145], c: mix(skin, '#d58f60', 0.25) }, { at: [0, 0.112, 0.088], r: [0.008, 0.0105] }, { at: [0, 0.14, 0.088], r: [0.007, 0.004] }], { sides: 7, col: skin });   // nose
    const dark = dim(skin, 0.24), on = (x, y) => 0.0905 - x * x * 5.4 - (y - 0.115) ** 2 * 2.5;
    for (const x of [-1, 1]) {
      s.tube((smile ? [[0.0165, 0.1165], [0.026, 0.1205], [0.037, 0.1205], [0.0485, 0.115]] : [[0.017, 0.1165], [0.026, 0.1185], [0.036, 0.1185], [0.047, 0.1145]]).map(([a, b]) => [x * a, b, on(a, b)]), [0.0018, 0.0036, 0.0038, 0.0014], dark, { sides: 5 });    // a lowered lid, and under it the dark of an eye that looks at you
      s.ball([0.0068, 0.0062, 0.003], dark, { at: [x * 0.0315, 0.1135 + smile * 0.001, on(0.0315, 0.1135) - 0.0008], sides: 7, rows: 4 });
      s.tube((smile ? [[0.017, 0.1435], [0.031, 0.1505], [0.049, 0.144]] : [[0.016, 0.1375], [0.03, 0.1445], [0.046, 0.1405]]).map(([a, b]) => [x * a, b, on(a, b) + 0.001]), [0.0036, 0.0034, 0.0014], brow, { sides: 5 });
      s.ball([0.0105, 0.0105, 0.0105], '#e0b254', { at: [x * 0.086, 0.052, -0.002], sides: 6, rows: 4 });   // ear-rings
    }
    const lip = mix(skin, '#8e3a3a', 0.55), m = smile ? [0.0575, 0.047, 0.029] : [0.0535, 0.0492, 0.0255];
    s.tube([[-m[2], m[0], 0.0785 - smile * 0.003], [-0.011, m[1] + 0.0008, 0.0835], [0, m[1], 0.085], [0.011, m[1] + 0.0008, 0.0835], [m[2], m[0], 0.0785 - smile * 0.003]], [0.0012, 0.005, 0.0052, 0.005, 0.0012], lip, { sides: 5 });
    // hair: parted in the middle, drawn back over the ears
    const h = (c, kk, t) => dim(c, 0.74 + wave * (0.5 + 0.5 * Math.sin(t * TAU * 11 + kk * 0.7)) + 0.08);
    s.loft([{ at: [0, low, -0.022], r: [0.064, 0.074] }, { at: [0, 0.055, -0.014], r: [0.084, 0.088] }, { at: [0, 0.1, -0.01], r: [0.091, 0.094] }, { at: [0, 0.15, -0.008], r: [0.091, 0.1] }, { at: [0, 0.176, -0.008], r: [0.087, 0.1] }], { sides: 18, arc: [0.355, 1.145], col: hair, back: dim(hair, 0.4), shade: h });
    s.loft([{ at: [0, 0.166, -0.004], r: [0.0885, 0.1], tilt: [-0.24, 0] }, { at: [0, 0.194, -0.01], r: [0.082, 0.097], tilt: [-0.16, 0] }, { at: [0, 0.226, -0.014], r: [0.059, 0.074] }, { at: [0, 0.244, -0.016], r: 0.02 }], { sides: 20, col: hair, caps: [false, true], shade: h });
    s.box(0.004, 0.006, 0.075, dim(skin, 0.9), { at: [0, 0.2235, 0.042], rot: [0.62, 0, 0], cut: 0.001 });
  });
}

// ---- Vahida: upright and narrow, long indigo coat with brass buttons, pale shawl, silver bun, round spectacles, keys ----
function vahida() {
  const s = new Shape(), coat = '#2f4480', shawl = '#b9b3a6', B = { hips: 0, chest: 1, head: 2, upL: 3, lowL: 4, upR: 5, lowR: 6 };
  for (const x of [-1, 1]) s.in({ bone: 0 }, () => { s.loft([{ at: [x * 0.07, 0.03, 0], r: 0.042 }, { at: [x * 0.075, 0.36, 0], r: 0.055 }], { sides: 8, col: '#cfc8b8' }); s.loft([{ at: [x * 0.075, 0, 0.03], r: [0.046, 0.088] }, { at: [x * 0.075, 0.03, 0.028], r: [0.046, 0.086] }, { at: [x * 0.073, 0.062, 0.008], r: [0.034, 0.05] }], { sides: 8, col: '#2b211c' }); });
  const trim = (c, k, t, r) => dim(c, 0.72 + 0.28 * Math.min(1, r.at[1]) + (r.at[1] < 0.8 ? 0.08 * Math.sin(t * TAU * 4) : 0));
  const fold = a => t => 1 + a * Math.sin(t * 7);
  s.loft([
    { at: [0, 0.27, 0], r: [0.2, 0.165], b: 0, f: fold(0.035) }, { at: [0, 0.285, 0], r: [0.205, 0.17], b: 0, f: fold(0.035) }, { at: [0, 0.55, 0], r: [0.178, 0.145], b: 0, f: fold(0.022) }, { at: [0, 0.8, 0], r: [0.166, 0.128], b: 0 },
    { at: [0, 0.93, 0], r: [0.137, 0.107], b: [0, 1, 0.4] }, { at: [0, 0.965, 0], r: [0.139, 0.109], b: [0, 1, 0.5] }, { at: [0, 1.1, 0.004], r: [0.151, 0.12], b: 1 }, { at: [0, 1.22, 0], r: [0.156, 0.112], b: 1, e: 2.3 }, { at: [0, 1.295, -0.006], r: [0.137, 0.088], b: 1, e: 2.3 }, { at: [0, 1.345, -0.01], r: [0.076, 0.062], b: 1 },
  ], { sides: 20, col: coat, shade: trim, caps: [true, false] });
  s.loft([[0.275, 0.1735, 0], [0.55, 0.1485, 0], [0.8, 0.1285, 0], [0.93, 0.1105, [0, 1, 0.4]], [1.1, 0.1255, 1], [1.22, 0.1155, 1], [1.3, 0.089, 1]].map(([y, z, b]) => ({ at: [0.006, y, z], r: [0.0085, 0.004], b, tilt: [y > 1.15 ? -0.3 : 0, 0] })), { sides: 6, col: C.brass });   // the edge of the coat
  s.in({ bone: 1 }, () => {
    s.loft([{ at: [0, 1.33, -0.008], r: [0.062, 0.056] }, { at: [0, 1.385, 0], r: [0.054, 0.052] }], { sides: 12, col: dim(coat, 1.15), caps: [false, false] });   // stand-up collar
    s.loft([{ at: [0, 1.34, 0], r: 0.036 }, { at: [0, 1.42, 0.004], r: 0.034 }], { sides: 9, col: dim(SKIN, 0.75) });
    for (const y of [1.06, 1.14, 1.22]) s.ball(0.0105, C.brass, { at: [0.03, y, 0.121 - (y - 1.06) * 0.07], sides: 6, rows: 4 });
    // shawl: over the left shoulder, across the back and hanging in front
    const f = (y, z, w, d) => ({ at: [0.1, y, z], r: [w, d] });
    s.loft([{ at: [0.092, 0.86, 0.0], r: [0.055, 0.135], f: fold(0.03) }, { at: [0.098, 1.05, 0], r: [0.062, 0.142] }, { at: [0.105, 1.22, -0.004], r: [0.074, 0.134] }, { at: [0.1, 1.315, -0.01], r: [0.07, 0.108] }, { at: [0.07, 1.355, -0.012], r: [0.04, 0.074] }], { sides: 12, col: shawl, shade: (c, k, t) => (k === 0 ? C.ember : dim(c, 0.78 + 0.22 * Math.sin(t * TAU * 2 + 1) ** 2)) });
  });
  s.in({ bone: 0 }, () => {   // belt, keys
    s.loft([{ at: [0, 0.918, 0], r: [0.144, 0.114] }, { at: [0, 0.95, 0], r: [0.143, 0.113] }], { sides: 18, col: '#4b3325', caps: [false, false] }); s.box(0.034, 0.036, 0.012, C.brass, { at: [0, 0.934, 0.115], cut: 0.004 });
    const ring = Array.from({ length: 9 }, (_, i) => [-0.115 + Math.cos(i / 8 * TAU) * 0.021, 0.88 + Math.sin(i / 8 * TAU) * 0.026, 0.088]); s.tube(ring, 0.0036, C.brass, { sides: 4, caps: [false, false] });
    for (const [x, a] of [[-0.128, 0.2], [-0.112, -0.1], [-0.1, -0.35]]) s.box(0.008, 0.062, 0.006, '#d8c08a', { at: [x, 0.83, 0.094], rot: [0.05, 0, a], cut: 0.002 });
  });
  arm(s, 1, 1.25, 0.56, 0.043, coat, { up: 3, low: 4, x: 0.14, cuff: dim(coat, 1.35) }); arm(s, -1, 1.25, 0.56, 0.043, coat, { up: 5, low: 6, x: 0.14, cuff: dim(coat, 1.35) });
  head(s, 2, 1.395, {});
  s.in({ bone: 2, at: [0, 1.395, 0] }, () => {
    s.ball([0.054, 0.047, 0.05], dim(HAIR, 1.02), { at: [0, 0.262, -0.062], sides: 12, rows: 7, shade: (c, k, t) => dim(c, 0.8 + 0.2 * Math.sin(t * TAU * 5 + k * 0.8)) }); s.tube([[-0.074, 0.292, -0.05], [0.07, 0.243, -0.072]], 0.0042, C.brass, { sides: 5 }); s.ball(0.009, C.vermilion, { at: [-0.076, 0.293, -0.05], sides: 6, rows: 4 });
    for (const x of [-1, 1]) { s.tube(Array.from({ length: 11 }, (_, i) => [x * 0.034 + Math.cos(i / 10 * TAU) * 0.0235, 0.113 + Math.sin(i / 10 * TAU) * 0.0225, 0.1 - Math.abs(x * 0.034 + Math.cos(i / 10 * TAU) * 0.0235) * 0.16]), 0.0026, '#e0b264', { sides: 4, caps: [false, false] }); s.tube([[x * 0.057, 0.116, 0.09], [x * 0.09, 0.118, 0.004]], 0.0022, C.brass, { sides: 4 }); }
    s.tube([[-0.011, 0.115, 0.1], [0.011, 0.115, 0.1]], 0.0026, '#e0b264', { sides: 4 });
  });
  return { shape: s, rig: [{ name: 'hips', at: [0, 0.8, 0] }, { name: 'chest', parent: 'hips', at: [0, 0.95, 0] }, { name: 'head', parent: 'chest', at: [0, 1.4, 0] }, { name: 'upL', parent: 'chest', at: [0.135, 1.25, 0] }, { name: 'lowL', parent: 'upL', at: [0.152, 0.97, 0] }, { name: 'upR', parent: 'chest', at: [-0.135, 1.25, 0] }, { name: 'lowR', parent: 'upR', at: [-0.152, 0.97, 0] }], tall: 1.72,
    rest: { upL: [0.42, 0, 0.1], lowL: [-0.55, 0, -0.55], upR: [0.42, 0, -0.1], lowR: [-0.55, 0, 0.55], chest: [-0.03, 0, 0], head: [0.02, 0, 0] },   // hands behind her back
    breath: (t, p) => { const b = Math.sin(t * 1.25); p.chest[0] += b * 0.008; p.chest[4] += b * 0.003; p.head[0] -= b * 0.006; },
    moves: {
      away: [[380, { head: [0.1, -0.85, 0.02], chest: [-0.02, -0.22, 0] }, 'smooth'], [1500, { head: [0.1, -0.85, 0.02], chest: [-0.02, -0.22, 0] }], [600, {}, 'smooth']],
      toward: [[420, { head: [0.04, 0.6, 0], chest: [-0.02, 0.15, 0] }, 'smooth'], [1600, { head: [0.04, 0.6, 0], chest: [-0.02, 0.15, 0] }], [600, {}, 'smooth']],
      point: [[200, { upR: [0.3, 0, -0.05], lowR: [-0.9, 0, 0] }, 'smooth'], [260, { upR: [-0.35, 0, -1.25], lowR: [-0.12, 0, -0.1], head: [0, -0.4, 0], chest: [-0.02, -0.1, 0] }, 'land'], [1200, { upR: [-0.35, 0, -1.25], lowR: [-0.12, 0, -0.1], head: [0, -0.4, 0], chest: [-0.02, -0.1, 0] }], [520, {}, 'smooth']],
      nod: [[180, { head: [0.24, 0, 0] }, 'smooth'], [320, {}, 'land']],
      pocket: [[300, { upL: [-0.5, 0, 0.18], lowL: [-1.5, 0, -0.35], head: [0.3, 0.2, 0] }, 'smooth'], [260, { upL: [0.1, 0, 0.2], lowL: [-0.5, 0, -0.5], head: [0.3, 0.2, 0] }, 'smooth'], [700, { upL: [0.1, 0, 0.2], lowL: [-0.5, 0, -0.5], head: [0.05, -0.5, 0] }, 'smooth'], [500, {}, 'smooth']],
      read: [[420, { upR: [-0.55, 0, 0.05], lowR: [-1.35, 0, 0.45], upL: [-0.55, 0, -0.05], lowL: [-1.35, 0, -0.45], head: [0.32, 0, 0] }, 'smooth'], [1700, { upR: [-0.55, 0, 0.05], lowR: [-1.35, 0, 0.45], upL: [-0.55, 0, -0.05], lowL: [-1.35, 0, -0.45], head: [0.32, 0, 0] }], [500, {}, 'smooth']],
    } };
}

// ---- Noor: short, round, leaning into the wind; rose kurta, climbing belt with two hooks, long scarf, thick plait, boots ----
function noor() {
  const s = new Shape(), kurta = '#b03a68', trousers = '#48596a', scarf = '#dba643';
  for (const x of [-1, 1]) s.in({ bone: 0 }, () => {
    s.loft([{ at: [x * 0.112, 0.16, 0.0], r: 0.06 }, { at: [x * 0.115, 0.22, 0], r: 0.088 }, { at: [x * 0.105, 0.42, 0], r: 0.1 }, { at: [x * 0.07, 0.64, 0], r: 0.1 }], { sides: 10, col: trousers, shade: (c, k, t) => dim(c, 0.8 + 0.12 * Math.sin(t * TAU * 5) + 0.05 * k) });
    s.loft([{ at: [x * 0.118, 0, 0.035], r: [0.062, 0.108] }, { at: [x * 0.118, 0.028, 0.034], r: [0.062, 0.107], c: '#1f1713' }, { at: [x * 0.118, 0.03, 0.032], r: [0.058, 0.1] }, { at: [x * 0.116, 0.085, 0.01], r: [0.052, 0.068] }, { at: [x * 0.115, 0.19, 0], r: [0.062, 0.064] }, { at: [x * 0.115, 0.21, 0], r: [0.066, 0.068], c: '#8a5c38' }], { sides: 10, col: '#5d3b26' });
  });
  const fold = a => t => 1 + a * Math.sin(t * 6 + 1);
  s.loft([
    { at: [0, 0.415, 0], r: [0.25, 0.2], b: 0, f: fold(0.05), c: '#d8b25a' }, { at: [0, 0.44, 0], r: [0.248, 0.199], b: 0, f: fold(0.05), c: '#d8b25a' }, { at: [0, 0.441, 0], r: [0.245, 0.197], b: 0, f: fold(0.05) }, { at: [0, 0.66, 0], r: [0.205, 0.17], b: 0 }, { at: [0, 0.79, 0.004], r: [0.188, 0.155], b: [0, 1, 0.4] },
    { at: [0, 0.95, 0.008], r: [0.18, 0.156], b: 1 }, { at: [0, 1.08, 0], r: [0.163, 0.13], b: 1, e: 2.2 }, { at: [0, 1.155, -0.004], r: [0.132, 0.098], b: 1 }, { at: [0, 1.2, -0.008], r: [0.07, 0.06], b: 1 },
  ], { sides: 18, col: kurta, caps: [true, false], shade: (c, k, t, r) => dim(c, 0.7 + 0.3 * Math.min(1, r.at[1] / 0.9)) });
  s.in({ bone: 0 }, () => {   // climbing belt and two hooks
    s.loft([{ at: [0, 0.745, 0.002], r: [0.2, 0.167] }, { at: [0, 0.79, 0.004], r: [0.198, 0.165] }], { sides: 18, col: '#e6dcc4', caps: [false, false] });
    for (const x of [-1, 1]) { const o = [x * 0.15, 0.72, 0.112]; s.tube(Array.from({ length: 9 }, (_, i) => [o[0] + Math.cos(i / 8 * 5.4 + 1.2) * 0.026, o[1] + Math.sin(i / 8 * 5.4 + 1.2) * 0.04, o[2]]), 0.0072, '#d9a951', { sides: 5 }); }
  });
  s.in({ bone: 1 }, () => {
    for (const x of [-1, 1]) s.tube([[x * 0.12, 0.79, 0.128], [x * 0.1, 0.98, 0.158], [x * 0.09, 1.13, 0.105], [x * 0.085, 1.185, 0], [x * 0.1, 1.05, -0.125], [x * 0.1, 0.8, -0.125]], 0.013, '#e6dcc4', { sides: 5 });
    s.loft([{ at: [0, 1.19, 0], r: 0.045 }, { at: [0, 1.27, 0.006], r: 0.042 }], { sides: 9, col: dim(SKIN, 0.75) });
    s.loft([{ at: [0, 1.165, 0.002], r: [0.1, 0.092] }, { at: [0, 1.195, 0.004], r: [0.108, 0.1] }, { at: [0, 1.225, 0.004], r: [0.098, 0.092] }, { at: [0, 1.25, 0.004], r: [0.07, 0.066] }], { sides: 14, col: scarf, shade: (c, k, t) => dim(c, 0.8 + 0.2 * Math.sin(t * TAU * 6 + k)) });
  });
  // the loose end of the scarf: three bones, always a little in the wind
  s.loft([[1.2, 0.0, 0.03], [1.16, 0.08, 0.036], [1.09, 0.17, 0.04], [1.0, 0.26, 0.044], [0.93, 0.35, 0.047], [0.88, 0.42, 0.05]].map(([y, x, w], i) => ({ at: [-0.04 - x, y, -0.09 - i * 0.012], r: [w * 0.8, w], tilt: [0, -0.9], e: 1.4, b: i < 2 ? 7 : i < 4 ? [7, 8, 0.6] : 8, c: i % 2 ? dim(scarf, 0.82) : scarf })), { sides: 8, col: scarf });
  arm(s, 1, 1.105, 0.5, 0.05, kurta, { up: 3, low: 4, x: 0.158, cuff: '#d8b25a' }); arm(s, -1, 1.105, 0.5, 0.05, kurta, { up: 5, low: 6, x: 0.158, cuff: '#d8b25a' });
  head(s, 2, 1.245, { k: 1.06, smile: 1, skin: '#aa744e', brow: '#3f3d42', hair: '#66636b', wave: 0.3, low: 0.05 });
  s.in({ bone: 2, at: [0, 1.245, 0], k: 1.06 }, () => {
    s.ball(0.0045, '#f0c766', { at: [-0.0155, 0.085, 0.095], sides: 5, rows: 4 });   // nose pin
    s.loft([{ at: [0, 0.172, -0.006], r: [0.0915, 0.103], tilt: [-0.24, 0] }, { at: [0, 0.186, -0.009], r: [0.094, 0.106], tilt: [-0.22, 0] }, { at: [0, 0.202, -0.012], r: [0.085, 0.099], tilt: [-0.18, 0] }], { sides: 18, col: '#e2d6ba', caps: [false, false], shade: (c, k, t) => dim(c, 0.86 + 0.14 * Math.sin(t * TAU * 6)) });   // head band
    s.tube([[-0.05, 0.176, 0.082], [-0.068, 0.14, 0.078], [-0.07, 0.108, 0.07]], [0.004, 0.005, 0.0015], '#8d8a92', { sides: 5 }); s.ball([0.03, 0.022, 0.02], '#e2d6ba', { at: [0.075, 0.2, 0.05], rot: [0, 0.6, 0.6], sides: 7, rows: 5 });
  });
  // the plait hangs over her shoulder, in front
  s.loft([[1.33, 0.082, -0.03, 0.04], [1.27, 0.108, 0.005, 0.043], [1.2, 0.118, 0.06, 0.035], [1.14, 0.115, 0.115, 0.042], [1.07, 0.112, 0.145, 0.033], [1.0, 0.11, 0.162, 0.039], [0.93, 0.108, 0.17, 0.03], [0.87, 0.106, 0.172, 0.035], [0.83, 0.105, 0.172, 0.02], [0.81, 0.105, 0.172, 0.03], [0.76, 0.106, 0.17, 0.005]].map(([y, x, z, r], i) => ({ at: [x, y, z], r, b: i < 2 ? 2 : [2, 9, Math.min(1, (i - 1) / 3)], c: i === 8 ? C.vermilion : i % 2 ? '#8a8790' : '#5c5962' })), { sides: 9 });
  return { shape: s, tall: 1.5, rig: [{ name: 'hips', at: [0, 0.6, 0] }, { name: 'chest', parent: 'hips', at: [0, 0.8, 0] }, { name: 'head', parent: 'chest', at: [0, 1.25, 0] }, { name: 'upL', parent: 'chest', at: [0.152, 1.1, 0] }, { name: 'lowL', parent: 'upL', at: [0.174, 0.855, 0] }, { name: 'upR', parent: 'chest', at: [-0.152, 1.1, 0] }, { name: 'lowR', parent: 'upR', at: [-0.174, 0.855, 0] }, { name: 'scarf', parent: 'chest', at: [-0.05, 1.19, -0.08] }, { name: 'tip', parent: 'scarf', at: [-0.23, 1.07, -0.11] }, { name: 'plait', parent: 'chest', at: [0.11, 1.24, 0.03] }],
    rest: { hips: [0, 0, 0.03], chest: [0.02, 0, -0.07], head: [-0.03, 0, 0.09], upL: [0.25, 0, 0.42], lowL: [-0.9, 0, -1.15], upR: [0.05, 0, -0.16], lowR: [-0.3, 0, 0] },   // one hand on her hip
    breath: (t, p) => { const b = Math.sin(t * 1.5); p.chest[0] += b * 0.01; p.chest[4] += b * 0.004; p.scarf = [0, Math.sin(t * 1.9) * 0.1, Math.sin(t * 2.3) * 0.12 - 0.1, 0, 0, 0]; p.tip = [0, Math.sin(t * 1.9 - 1) * 0.16, Math.sin(t * 2.3 - 1.1) * 0.2, 0, 0, 0]; p.plait = [Math.max(0, Math.sin(t * 1.5 - 0.6)) * -0.02, 0, Math.sin(t * 1.1) * 0.035, 0, 0, 0]; },
    moves: {
      wave: [[170, { upR: [0.1, 0, -0.3], lowR: [-0.5, 0, 0.2], chest: [0.02, 0, -0.1] }, 'smooth'], [300, { upR: [-0.25, 0, -1.0], lowR: [-0.1, -1.3, -2.0], chest: [0, 0.05, 0.02], head: [-0.05, 0.08, -0.06] }, 'land'], ...[-1.45, -2.3, -1.5, -2.25, -1.8].map((a, i) => [180, { upR: [-0.25, 0, -1.0 + (i % 2) * 0.07], lowR: [-0.1, -1.3, a], chest: [0, 0.05, 0.02 - (i % 2) * 0.03], head: [-0.05, 0.08, -0.06 + (i % 2) * 0.05] }, 'smooth']), [460, {}, 'smooth']],   // the hand beside her face, from the elbow
      laugh: [[160, { head: [-0.28, 0, 0.05], chest: [-0.08, 0, -0.04, 0, 0.012] }, 'smooth'], ...[0, 1, 0, 1].map(a => [110, { head: [-0.2 - a * 0.1, 0, 0.05], chest: [-0.05, 0, -0.04, 0, a * 0.014] }, 'smooth']), [420, {}, 'land']],
      biscuit: [[380, { upR: [-0.75, 0, 0.05], lowR: [-1.75, 0, 0.5], head: [0.06, 0, 0] }, 'smooth'], [160, { upR: [-0.75, 0, 0.05], lowR: [-1.85, 0, 0.5], head: [0.14, 0, 0] }], [160, { upR: [-0.75, 0, 0.05], lowR: [-1.75, 0, 0.5], head: [0.06, 0, 0] }], [500, {}, 'smooth']],
      point: [[160, { upR: [0.1, 0, -0.3], lowR: [-0.9, 0, 0.1] }, 'smooth'], [240, { upR: [-0.35, 0, -1.15], lowR: [-0.15, 0, -0.35], head: [0, -0.35, 0], chest: [0, -0.1, 0.02] }, 'land'], [1000, { upR: [-0.35, 0, -1.15], lowR: [-0.15, 0, -0.35], head: [0, -0.35, 0], chest: [0, -0.1, 0.02] }], [450, {}, 'smooth']],
    } };
}

// ---- Pakka: a red Indian letter box who became a clerk. Brass-lipped slot with a line of light, one arm that is a rubber stamp ----
function pakka() {
  const s = new Shape(), red = '#b8432f', iron = '#262b33';
  for (const x of [-1, 1]) s.in({ bone: 0 }, () => { s.tube([[x * 0.11, 0.17, 0], [x * 0.115, 0.05, 0]], 0.036, iron, { sides: 7 }); s.loft([{ at: [x * 0.12, 0, 0.03], r: [0.075, 0.115] }, { at: [x * 0.12, 0.04, 0.03], r: [0.075, 0.115] }, { at: [x * 0.12, 0.07, 0.015], r: [0.05, 0.075] }], { sides: 10, col: iron }); });
  const worn = (c, k, t, r) => dim(c, 0.84 + 0.16 * Math.min(1, (r.at[1] - 0.15) / 0.5));
  s.in({ bone: 1 }, () => {
    s.loft([{ at: [0, 0.14, 0], r: 0.245, c: iron }, { at: [0, 0.155, 0], r: 0.262, c: iron }, { at: [0, 0.225, 0], r: 0.262, c: iron }, { at: [0, 0.235, 0], r: 0.24, c: dim(red, 0.8) }, { at: [0, 0.26, 0], r: 0.238 }, { at: [0, 0.7, 0], r: 0.234 }, { at: [0, 0.715, 0], r: 0.252, c: mix(red, '#ffffff', 0.12) }, { at: [0, 0.752, 0], r: 0.252 }, { at: [0, 0.765, 0], r: 0.225, c: dim(red, 0.55) }, { at: [0, 0.8, 0], r: 0.2, c: iron }], { sides: 24, col: red, shade: worn });
    // the paper form on his front, with ruled lines; an ink pad on his hip
    s.in({ at: [0, 0.47, 0] }, () => {
      s.loft([{ at: [0, -0.15, 0], r: 0.2415 }, { at: [0, 0.15, 0], r: 0.2395 }], { sides: 5, arc: [0.135, 0.365], col: C.brass, caps: [false, false] });
      s.loft([{ at: [0, -0.135, 0], r: 0.2445 }, { at: [0, 0.135, 0], r: 0.2425 }], { sides: 5, arc: [0.15, 0.35], col: C.paper, caps: [false, false] });
      for (const [y, a, b] of [[0.085, 0.18, 0.32], [0.045, 0.18, 0.29], [0.005, 0.2, 0.32]]) s.loft([{ at: [0, y, 0], r: 0.2468 }, { at: [0, y + 0.013, 0], r: 0.2466 }], { sides: 4, arc: [a, b], col: '#7c6a55', caps: [false, false] });
      for (const [y, a, b, c] of [[-0.1, 0.27, 0.335, C.vermilion]]) s.loft([{ at: [0, y, 0], r: 0.2472 }, { at: [0, y + 0.06, 0], r: 0.2468 }], { sides: 3, arc: [a, b], col: c, caps: [false, false] });
    });
    for (const x of [-1, 1]) s.loft([{ at: [x * 0.225, 0.62, 0], r: 0.001 }, { at: [x * 0.225, 0.66, 0], r: 0.045 }, { at: [x * 0.225, 0.7, 0], r: 0.001 }], { sides: 8, col: iron });
  });
  s.in({ bone: 2 }, () => {   // the cap: turns, tilts and lifts
    s.loft([{ at: [0, 0.8, 0], r: 0.215, c: iron }, { at: [0, 0.812, 0], r: 0.232 }, { at: [0, 0.965, 0], r: 0.236 }, { at: [0, 0.972, 0], r: 0.282, c: mix(red, '#ffffff', 0.14) }, { at: [0, 1.0, 0], r: 0.286 }, { at: [0, 1.012, 0], r: 0.262 }, { at: [0, 1.065, 0], r: 0.205 }, { at: [0, 1.102, 0], r: 0.12 }, { at: [0, 1.115, 0], r: 0.04 }], { sides: 24, col: red });
    s.loft([{ at: [0, 1.11, 0], r: 0.03 }, { at: [0, 1.13, 0], r: 0.014 }, { at: [0, 1.15, 0], r: 0.026 }, { at: [0, 1.172, 0], r: 0.016 }], { sides: 8, col: C.brass });
    s.loft([{ at: [0, 0.846, 0], r: 0.2395 }, { at: [0, 0.932, 0], r: 0.2405 }], { sides: 9, arc: [0.1, 0.4], col: C.brass, caps: [false, false] });
    s.loft([{ at: [0, 0.858, 0], r: 0.2425 }, { at: [0, 0.92, 0], r: 0.2435 }], { sides: 9, arc: [0.115, 0.385], col: '#0c0f14', caps: [false, false] });
    s.tube([[0.246, 0.86, -0.04], [0.262, 0.955, 0.06], [0.272, 1.01, 0.12]], [0.004, 0.012, 0.012], ['#2a1c12', '#d6a043', '#d6a043'], { sides: 6 });   // pencil behind the ear he does not have
  });
  s.in({ bone: 3, glow: 1 }, () => { for (const [a, b] of [[0.172, 0.222], [0.278, 0.328]]) s.loft([{ at: [0, 0.881, 0], r: 0.2447 }, { at: [0, 0.899, 0], r: 0.2449 }], { sides: 3, arc: [a, b], col: '#ffc765', caps: [false, false] }); });   // two dashes of lamplight inside the slot
  const limb = (x, up, low, f) => { s.tube([[x, 0.66, 0], [x * 1.12, 0.5, 0]], 0.028, iron, { sides: 7, bones: [up, up] }); s.ball(0.037, C.brass, { at: [x * 1.12, 0.49, 0], sides: 8, rows: 5 }); s.in({ bone: low }, f); };
  s.in({ bone: 6 }, () => 0); limb(0.255, 6, 7, () => { s.tube([[0.286, 0.49, 0], [0.286, 0.35, 0.03]], 0.024, iron, { sides: 7 }); s.in({ at: [0.286, 0.31, 0.05] }, () => { s.box(0.03, 0.2, 0.17, '#54402f', { cut: 0.006 }); s.box(0.012, 0.185, 0.155, C.paper, { at: [0.012, 0.004, 0], cut: 0.002 }); }); });   // a ledger
  limb(-0.255, 4, 5, () => {
    s.tube([[-0.286, 0.49, 0], [-0.286, 0.34, 0]], 0.026, iron, { sides: 7 });
    s.loft([{ at: [-0.286, 0.35, 0], r: 0.03 }, { at: [-0.286, 0.32, 0], r: 0.056 }, { at: [-0.286, 0.27, 0], r: 0.034 }, { at: [-0.286, 0.235, 0], r: 0.045 }], { sides: 12, col: '#9a6236' });
    s.box(0.19, 0.045, 0.16, '#7a4a2a', { at: [-0.286, 0.215, 0], cut: 0.01 }); s.box(0.182, 0.034, 0.152, '#7c2622', { at: [-0.286, 0.178, 0], cut: 0.004 });
  });
  const held = { upR: [-0.55, 0, -0.12], lowR: [-0.95, 0, 0] };
  return { shape: s, tall: 1.2, rig: [{ name: 'feet', at: [0, 0, 0] }, { name: 'body', parent: 'feet', at: [0, 0.17, 0] }, { name: 'cap', parent: 'body', at: [0, 0.8, 0] }, { name: 'eyes', parent: 'cap', at: [0, 0.89, 0] }, { name: 'upR', parent: 'body', at: [-0.255, 0.66, 0] }, { name: 'lowR', parent: 'upR', at: [-0.286, 0.49, 0] }, { name: 'upL', parent: 'body', at: [0.255, 0.66, 0] }, { name: 'lowL', parent: 'upL', at: [0.286, 0.49, 0] }],
    rest: { ...held, upL: [0.05, 0, 0.1], lowL: [-0.55, 0, 0] },
    breath: (t, p) => { const b = Math.sin(t * 2.1); p.cap[4] += Math.max(0, b) * 0.006; p.upR[0] += b * 0.02; p.eyes[1] += Math.sin(t * 0.55) * 0.14 * (Math.sin(t * 0.21) > 0 ? 1 : 0); },   // a clerk's ticking, and a glance
    moves: {
      stamp: [[260, { upR: [-1.9, 0, -0.1], lowR: [-0.7, 0, 0], body: [-0.1, 0, 0], cap: [-0.12, 0, 0, 0, 0.02] }, 'smooth'], [110, { upR: [-0.95, 0, 0.05], lowR: [-0.35, 0, 0], body: [0.13, 0, 0], cap: [0.12, 0, 0, 0, -0.006] }, 'in'], [140, { upR: [-0.95, 0, 0.05], lowR: [-0.35, 0, 0], body: [0.1, 0, 0], cap: [0.02, 0, 0, 0, 0.03] }, 'out'], [420, {}, 'land']],
      self: [[260, { upR: [-2.3, 0, 0.25], lowR: [-1.2, 0, 0.2], cap: [0.1, 0, 0] }, 'smooth'], [120, { upR: [-1.1, 0, 0.55], lowR: [-2.1, 0, 0.2], body: [-0.08, 0, 0] }, 'in'], [420, { upR: [-1.1, 0, 0.55], lowR: [-2.1, 0, 0.2], cap: [0.2, 0, 0] }, 'land'], [420, {}, 'land']],   // stamps his own front
      doubt: [[300, { cap: [0.04, 0.5, 0.16, 0, 0.02] }, 'land'], [1000, { cap: [0.04, 0.5, 0.16, 0, 0.02] }], [420, {}, 'land']],
      fright: [[110, { cap: [-0.1, 0, 0, 0, 0.09], upR: [-1.6, 0, -0.5], upL: [-1.4, 0, 0.5], body: [0, 0, 0, 0, 0.02] }, 'out'], [380, { cap: [-0.1, 0, 0, 0, 0.05], upR: [-1.5, 0, -0.45], upL: [-1.3, 0, 0.45] }], [420, {}, 'land']],
      down: [[240, { cap: [0.3, 0, 0, 0, -0.01], upR: [-0.2, 0, 0], lowR: [-0.2, 0, 0], body: [0.05, 0, 0] }, 'smooth'], [1300, { cap: [0.3, 0, 0, 0, -0.01], upR: [-0.2, 0, 0], lowR: [-0.2, 0, 0], body: [0.05, 0, 0] }], [500, {}, 'smooth']],
      look: [[300, { cap: [0.02, -0.75, 0] }, 'land'], [1000, { cap: [0.02, -0.75, 0] }], [400, {}, 'land']],
    } };
}

// ---- Baaki: a lean Rajasthani goat, long ears, bent nose, one patch like spilled tea, a bell ----
function baaki() {
  const s = new Shape(), coat = '#cdbfa6', tea = '#8a5836', dark = '#3a2c24', q = chance(3);
  const patch = (c, k, t, r) => { const x = r.at[0], a = Math.sin(t * TAU); return x < -0.3 || (Math.abs(x + 0.08) < 0.17 && Math.cos(t * TAU) < 0.75) || (x > 0.2 && Math.cos(t * TAU) > 0.6) ? dim(tea, 0.95 + 0.1 * a) : dim(c, 0.92 + 0.1 * a * a + 0.03 * q()); };
  const body = [[-0.375, 0.71, 0.05, 0.05], [-0.34, 0.69, 0.12, 0.1], [-0.24, 0.672, 0.153, 0.13], [-0.1, 0.65, 0.165, 0.145], [0.05, 0.632, 0.182, 0.15], [0.17, 0.64, 0.178, 0.135], [0.28, 0.665, 0.152, 0.11], [0.345, 0.69, 0.09, 0.07]];
  s.in({ bone: 0 }, () => s.loft(body.map(([x, y, ry, rz]) => ({ at: [x, y, 0], r: [ry, rz], tilt: [0, -Math.PI / 2] })), { sides: 18, col: coat, shade: patch }));
  s.loft([[0.2, 0.69, 0.135, 0], [0.3, 0.79, 0.105, 0.35], [0.385, 0.91, 0.074, 0.75], [0.435, 1.02, 0.06, 1]].map(([x, y, r, w]) => ({ at: [x, y, 0], r: [r, r * 0.82], tilt: [0, -0.65], b: w === 0 ? 0 : w === 1 ? 1 : [0, 1, w] })), { sides: 10, col: coat, shade: (c, k) => dim(c, 0.82 + k * 0.05) });
  s.in({ bone: 1 }, () => { s.loft([{ at: [0.37, 0.885, 0], r: [0.086, 0.074], tilt: [0, -0.65] }, { at: [0.381, 0.907, 0], r: [0.083, 0.071], tilt: [0, -0.65] }], { sides: 10, col: C.vermilion, caps: [false, false] }); s.loft([{ at: [0.452, 0.775, 0], r: 0.03 }, { at: [0.452, 0.79, 0], r: 0.031 }, { at: [0.45, 0.825, 0], r: 0.018 }, { at: [0.447, 0.85, 0], r: 0.004 }], { sides: 8, col: C.brass }); });
  s.in({ bone: 2, at: [0.45, 1.06, 0], rot: [0, 0, -0.42] }, () => {
    const R = (x, y, ry, rz, c) => ({ at: [x, y, 0], r: [ry, rz], tilt: [0, -Math.PI / 2], c });
    s.loft([R(-0.07, 0, 0.035, 0.035), R(-0.045, 0.002, 0.062, 0.052), R(0.02, 0.012, 0.07, 0.054), R(0.09, 0.012, 0.058, 0.045), R(0.155, -0.002, 0.046, 0.037), R(0.2, -0.014, 0.039, 0.034, '#8b7a68'), R(0.226, -0.022, 0.026, 0.025, dark)], { sides: 10, col: coat, shade: (c, k, t) => (c !== coat ? c : near(t, 0.0) < 0.12 && k > 1 ? '#efe6d2' : k < 3 ? mix(tea, coat, 0.15 + k * 0.1) : c) });
    for (const z of [-1, 1]) {
      s.box(0.026, 0.008, 0.012, '#15100c', { at: [0.05, 0.034, z * 0.05], rot: [0, 0, -0.15], cut: 0.003 }); s.ball([0.012, 0.008, 0.005], '#d8a44a', { at: [0.05, 0.026, z * 0.0515], sides: 6, rows: 4 });
      s.tube([[-0.02, 0.055, z * 0.022], [-0.05, 0.125, z * 0.034], [-0.11, 0.17, z * 0.052], [-0.18, 0.17, z * 0.07], [-0.225, 0.13, z * 0.078]], [0.021, 0.02, 0.0165, 0.011, 0.003], ['#6d5b47', '#8a7660', '#8a7660', '#a18d74', '#b9a78e'], { sides: 7 });
      s.loft([[0, 0.012, 0.012], [-0.025, 0.045, 0.034], [-0.085, 0.062, 0.042], [-0.15, 0.066, 0.036], [-0.2, 0.062, 0.008]].map(([y, dz, w], i) => ({ at: [-0.035 - i * 0.003, 0.018 + y, z * (0.045 + dz)], r: [w, 0.007], c: i < 2 ? tea : dim(tea, 0.8), b: z < 0 ? 3 : 4 })), { sides: 7 });   // ears
    }
    s.in({ bone: 5 }, () => { s.loft([R(-0.01, -0.052, 0.018, 0.03), R(0.1, -0.044, 0.02, 0.028), R(0.19, -0.045, 0.014, 0.02)], { sides: 7, col: dim(coat, 0.72) }); s.loft([{ at: [0.13, -0.05, 0], r: [0.022, 0.014] }, { at: [0.135, -0.1, 0], r: [0.015, 0.01] }, { at: [0.128, -0.15, 0], r: 0.002 }], { sides: 6, col: '#efe6d2' }); });
  });
  const leg = (x, z, b, back) => s.in({ bone: b }, () => { const o = back ? -0.05 : 0; s.loft([{ at: [x, 0.67, z * 0.8], r: [0.082, 0.048] }, { at: [x + (back ? 0.02 : 0), 0.52, z], r: [0.056, 0.04] }, { at: [x + o, 0.36, z], r: [0.03, 0.027] }, { at: [x + o, 0.33, z], r: [0.032, 0.028] }, { at: [x + (back ? -0.01 : 0), 0.09, z], r: 0.02 }, { at: [x, 0.07, z], r: 0.026 }, { at: [x + 0.008, 0.055, z], r: [0.028, 0.025], c: dark }, { at: [x + 0.014, 0, z], r: [0.034, 0.029], c: dark }], { sides: 8, col: coat, shade: (c, k) => (c === dark ? c : back && k < 2 ? mix(tea, coat, 0.35) : dim(c, 0.96 - k * 0.05)) }); });
  leg(0.24, 0.075, 6); leg(0.24, -0.075, 7); leg(-0.27, 0.075, 8, 1); leg(-0.27, -0.075, 9, 1);
  s.in({ bone: 10 }, () => s.loft([{ at: [-0.36, 0.72, 0], r: 0.028 }, { at: [-0.41, 0.77, 0], r: [0.034, 0.026] }, { at: [-0.44, 0.83, 0], r: 0.004 }], { sides: 7, col: tea }));
  const feet = ['fl', 'fr', 'bl', 'br'].map((name, i) => ({ name, parent: 'body', at: [i < 2 ? 0.24 : -0.27, 0.64, i % 2 ? -0.075 : 0.075] }));
  const step = (a, b = 0) => ({ fl: [0, 0, a], br: [0, 0, a], fr: [0, 0, -a], bl: [0, 0, -a], body: [0, 0, 0, 0, b], neck: [0, 0, -a * 0.12] });
  const low = { body: [0, 0, 0.02], neck: [0, 0, -1.25], head: [0, 0, -0.1] };
  return { shape: s, tall: 1.28, side: true, rig: [{ name: 'body', at: [0, 0.65, 0] }, { name: 'neck', parent: 'body', at: [0.28, 0.76, 0] }, { name: 'head', parent: 'neck', at: [0.44, 1.05, 0] }, { name: 'earR', parent: 'head', at: [0.41, 1.09, -0.045] }, { name: 'earL', parent: 'head', at: [0.41, 1.09, 0.045] }, { name: 'jaw', parent: 'head', at: [0.42, 1.03, 0] }, ...feet, { name: 'tail', parent: 'body', at: [-0.35, 0.71, 0] }],
    rest: {}, breath: (t, p) => { const b = Math.sin(t * 1.7); p.body[4] += b * 0.003; p.neck[2] += b * 0.012; const f = Math.max(0, Math.sin(t * 0.9)) ** 24; p.earL[0] -= f * 0.5; p.tail[0] += Math.sin(t * 16) * 0.5 * Math.max(0, Math.sin(t * 0.55 + 2)) ** 18; p.jaw[2] -= Math.max(0, Math.sin(t * 5)) * 0.1 * (Math.sin(t * 0.4) > 0.2 ? 1 : 0); },
    moves: {
      eat: [[520, low, 'smooth'], ...[1, 0, 1, 0, 1, 0].map(a => [130, { neck: [0, 0, -1.25 + a * 0.06], head: [0, 0, -0.1], jaw: [0, 0, -a * 0.3] }]), [560, {}, 'smooth'], ...[1, 0, 1, 0].map(a => [140, { jaw: [0.0, 0, -a * 0.26] }])],
      look: [[340, { head: [0, -0.9, 0], neck: [0, -0.35, 0] }, 'land'], [1200, { head: [0, -0.9, 0], neck: [0, -0.35, 0] }], [420, {}, 'smooth']],
      walk: [...[0.42, -0.42, 0.42, -0.42, 0.42, -0.42].map((a, i) => [210, step(a, i % 2 ? 0.012 : 0.004), 'smooth']), [200, {}, 'smooth']],
      refuse: [[200, { body: [0, 0, 0.1, -0.03], neck: [0, 0, 0.25], head: [0, 0, 0.1] }, 'smooth'], ...[-0.5, 0.4, -0.3].map(a => [150, { body: [0, 0, 0.1, -0.03], neck: [0, a * 0.5, 0.25], head: [0, a, 0.1] }, 'smooth']), [460, {}, 'land']],
    } };
}

const MAKE = { vahida, noor, pakka, baaki }, made = {};
export const people = name => (made[name] ||= MAKE[name]());

// The pose of a person at one moment: the resting pose, plus breath, plus what the gesture adds.
export function poseOf(P, extra = {}, t = null) {
  const out = {};
  for (const b of P.rig) { const r = extra[b.name] || P.rest[b.name] || []; out[b.name] = [0, 1, 2, 3, 4, 5].map(i => r[i] || 0); }
  if (t !== null) P.breath(t, out);
  return out;
}

// A person on the stage. f.play('stamp') → promise; f.keep({joint:[…]}) changes the resting pose; f.group moves and turns them.
export function makeFigure(S, name, { at, k = 1, rot, parent, alive = true, seed = 0 } = {}) {
  const P = people(name), group = S.group(at, parent), mesh = S.mesh(P.shape, { rig: P.rig, parent: group }), zero = () => poseOf(P);
  group.scale.setScalar(k); if (rot) group.rotation.set(...rot);
  let now = zero(), t = seed, turnId = 0, rest = {};
  const target = key => { const o = {}; for (const b of P.rig) { const r = key[b.name] || rest[b.name] || P.rest[b.name] || []; o[b.name] = [0, 1, 2, 3, 4, 5].map(i => r[i] || 0); } return o; };
  const apply = () => { const p = {}; for (const j in now) p[j] = [...now[j]]; if (alive) P.breath(t, p); mesh.pose(p); };
  const off = S.idle(clock => { t = clock + seed; apply(); });
  apply();
  const f = {
    group, mesh, name, tall: P.tall,
    async play(move, { times = 1, on } = {}) {
      const keys = P.moves[move]; if (!keys) return; const id = ++turnId, { ease } = await import('../stage.js');
      for (let n = 0; n < times; n++) for (const [i, [ms, key, e]] of keys.entries()) {
        if (id !== turnId) return; const from = now, to = target(key);
        await S.tween(ms, q => { if (id !== turnId) return; now = {}; for (const j in to) now[j] = to[j].map((v, x) => from[j][x] + (v - from[j][x]) * q); apply(); }, ease[e] || ease.smooth);
        on?.(i);
      }
    },
    keep(key, ms = 0) { rest = key; const from = now, to = target({}), id = ++turnId; return S.tween(ms, q => { if (id !== turnId) return; now = {}; for (const j in to) now[j] = to[j].map((v, x) => from[j][x] + (v - from[j][x]) * q); apply(); }); },
    remove() { off(); S.remove(group); },
  };
  return f;
}
