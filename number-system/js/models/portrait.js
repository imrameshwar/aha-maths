// A person or a thing as a still picture, drawn without the graphics card from the same model as in 3D.
// portrait('pakka', { height: 160, move: 'stamp', key: 1, turn: 0.4 }) → <canvas>, sharp on phones. pictureOf(shape, …) for things.
import { people, poseOf } from './people.js';
import { bend, rgb, C, unit, loadMarks, marks, ONE } from './shape.js';

const lin = c => rgb(c).map(v => v ** 2.2);
const LIGHT = { up: lin('#5f7f9f'), down: lin('#141c2b'), moonD: unit([-0.45, 0.6, 0.66]), moon: lin('#4d6a88'), rim: lin('#5b87a8') };

export function portrait(name, { move, key = 0, pose, turn = name === 'baaki' ? -0.35 : 0.3, ...o } = {}) {
  const P = people(name), k = move ? P.moves[move][key][1] : pose || {}, id = `${name}|${move}|${key}|${turn}|${JSON.stringify(o)}`;
  return pictureOf(P.shape, { bones: bend(P.rig, poseOf(P, k, 0.4)), turn, id, ...o });
}
const cache = new Map();
export function pictureOf(s, { bones, height = 160, turn = 0, tip = 0.06, lamp = [-1.3, 1.5, 1.6], power = 3.4, color = C.amber, dpr = Math.min(window.devicePixelRatio || 1, 2), pad = 0.03, box, id } = {}) {
  if (id && cache.has(id)) return copy(cache.get(id));
  const n = s.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), cs = Math.cos(turn), sn = Math.sin(turn), ct = Math.cos(tip), st = Math.sin(tip);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < n; i++) {
    let p = [s.p[i * 3], s.p[i * 3 + 1], s.p[i * 3 + 2]], q = [s.n[i * 3], s.n[i * 3 + 1], s.n[i * 3 + 2]];
    if (bones) {
      const [a, b, w] = [s.b[i * 3], s.b[i * 3 + 1], s.b[i * 3 + 2]], A = bones[a] || ONE, B = bones[b] || ONE, m = w ? A.map((v, j) => v + (B[j] - v) * w) : A;
      p = [0, 4, 8].map(r => m[r] * p[0] + m[r + 1] * p[1] + m[r + 2] * p[2] + m[r + 3]); q = [0, 4, 8].map(r => m[r] * q[0] + m[r + 1] * q[1] + m[r + 2] * q[2]);
    }
    const spin = v => { const x = v[0] * cs + v[2] * sn, z = -v[0] * sn + v[2] * cs; return [x, v[1] * ct - z * st, v[1] * st + z * ct]; };
    p = spin(p); q = spin(q); P.set(p, i * 3); N.set(q, i * 3);
    x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
  }
  if (box) [x0, y0, x1, y1] = box;
  const e = (y1 - y0) * pad; x0 -= e; x1 += e; y0 -= e; y1 += e;
  const H = Math.round(height * dpr), k = H / (y1 - y0), W = Math.max(1, Math.round((x1 - x0) * k)), A = 2, w = W * A, h = H * A, K = k * A;   // drawn twice as large, then halved: smooth edges
  const Z = new Float32Array(w * h).fill(-1e9), D = new Uint8ClampedArray(w * h * 4), L = lin(color).map(v => v * power);
  for (let t = 0; t < n; t += 3) {
    const a = t * 3, X = [0, 1, 2].map(i => (P[a + i * 3] - x0) * K), Y = [0, 1, 2].map(i => (y1 - P[a + i * 3 + 1]) * K), ar = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]);
    if (ar >= -1e-6) continue;   // faces away
    const u0 = Math.max(0, Math.floor(Math.min(...X))), u1 = Math.min(w - 1, Math.ceil(Math.max(...X))), v0 = Math.max(0, Math.floor(Math.min(...Y))), v1 = Math.min(h - 1, Math.ceil(Math.max(...Y)));
    for (let v = v0; v <= v1; v++) for (let u = u0; u <= u1; u++) {
      const px = u + 0.5, py = v + 0.5, b1 = ((px - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (py - Y[0])) / ar, b2 = ((X[1] - X[0]) * (py - Y[0]) - (px - X[0]) * (Y[1] - Y[0])) / ar, b0 = 1 - b1 - b2;
      if (b0 < 0 || b1 < 0 || b2 < 0) continue;
      const f = (R, i, m = 3) => R[t * m + i] * b0 + R[(t + 1) * m + i] * b1 + R[(t + 2) * m + i] * b2, z = f(P, 2), at = v * w + u; if (z <= Z[at]) continue; Z[at] = z;
      let c = [f(s.c, 0, 4), f(s.c, 1, 4), f(s.c, 2, 4)]; const glow = f(s.c, 3, 4);
      if (s.u[t * 2] > 0 && marks) { const mu = Math.floor(f(s.u, 0, 2) * marks.W), mv = Math.floor((1 - f(s.u, 1, 2)) * marks.W), m = marks.data[(mv * marks.W + mu) * 4] / 255, ink = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15 > 0.42 ? rgb(C.ink) : [0.96, 0.93, 0.87]; c = c.map((x, i) => x + (ink[i] - x) * m); }
      const q = unit([f(N, 0), f(N, 1), f(N, 2)]), p = [f(P, 0), f(P, 1), z], d = [lamp[0] - p[0], lamp[1] - p[1], lamp[2] - p[2]], r = Math.hypot(...d), g = Math.max(0, 1 - r / 5), wr = Math.max(0, (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / r + 0.32) / 1.32 * g * g;
      const mo = Math.max(0, q[0] * LIGHT.moonD[0] + q[1] * LIGHT.moonD[1] + q[2] * LIGHT.moonD[2]), e1 = 1 - Math.max(0, q[2]), rim = e1 * e1 * e1 * (0.35 + 0.65 * Math.max(0, q[1])), up = q[1] * 0.5 + 0.5;
      for (let i = 0; i < 3; i++) { const al = c[i] ** 2.2; let o = al * (LIGHT.down[i] + (LIGHT.up[i] - LIGHT.down[i]) * up + LIGHT.moon[i] * mo + L[i] * wr) + LIGHT.rim[i] * rim; o += (al * 2.4 - o) * glow; D[at * 4 + i] = 255 * (o * (1 + o * 0.12) / (1 + o * 0.72)) ** 0.4545; }
      D[at * 4 + 3] = 255;
    }
  }
  const big = document.createElement('canvas'); big.width = w; big.height = h; big.getContext('2d').putImageData(new ImageData(D, w, h), 0, 0);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(big, 0, 0, W, H);
  Object.assign(c, { box: [x0, y0, x1, y1] }); c.style.width = `${W / dpr}px`; c.style.height = `${H / dpr}px`; if (id) cache.set(id, c); return id ? copy(c) : c;
}
function copy(c) { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); o.style.cssText = c.style.cssText; o.box = c.box; o.setAttribute('aria-hidden', 'true'); return o; }
export { loadMarks };
