// A person or a thing as a still picture, drawn without the graphics card from the same model as in 3D.
// portrait('pakka', { height: 160, move: 'stamp', key: 1, turn: 0.4 }) → <canvas>, sharp on phones. pictureOf(shape, …) for things.
import { people, poseOf } from './people.js';
import { bend, rgb, C, unit, loadMarks, marks, ONE } from './shape.js';

const lin = c => rgb(c).map(v => v ** 2.2);
const LIGHT = { up: lin('#5f7f9f'), down: lin('#141c2b'), moonD: unit([-0.45, 0.6, 0.66]), moon: lin('#4d6a88'), rim: lin('#5b87a8') };

export function portrait(name, { move, key = 0, pose, turn = name === 'baaki' ? -0.35 : 0.3, ...o } = {}) {
  const P = people(name), k = move ? P.moves[move][key][1] : pose || {}, id = `${name}|${move}|${key}|${turn}|${JSON.stringify([pose, o])}`;
  return pictureOf(P.shape, { bones: bend(P.rig, poseOf(P, k, 0.4)), turn, id, ...o });
}
const TONE = Uint8Array.from({ length: 4096 }, (_, i) => { const o = (i / 1448) ** 2; return Math.min(255, Math.round(255 * (o * (1 + o * 0.12) / (1 + o * 0.72)) ** 0.4545)); });
const cache = new Map();
export function pictureOf(s, { bones, height = 160, turn = 0, tip = 0.06, lamp = [-1.3, 1.5, 1.6], power = 3.4, color = C.amber, dpr = Math.min(window.devicePixelRatio || 1, 2), pad = 0.03, box, id } = {}) {
  if (id && cache.has(id)) return copy(cache.get(id));
  const n = s.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), cs = Math.cos(turn), sn = Math.sin(turn), ct = Math.cos(tip), st = Math.sin(tip);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  let la = -1, lb = -1, lw = -1, m = null;
  for (let i = 0; i < n; i++) {
    const j = i * 3; let X = s.p[j], Y = s.p[j + 1], Q = s.p[j + 2], A = s.n[j], B = s.n[j + 1], G = s.n[j + 2];
    if (bones) {
      const a = s.b[j], b = s.b[j + 1], w = s.b[j + 2]; if (a !== la || b !== lb || w !== lw) { const M = bones[a] || ONE, E = bones[b] || ONE; m = w ? M.map((v, q) => v + (E[q] - v) * w) : M; la = a; lb = b; lw = w; }
      [X, Y, Q] = [m[0] * X + m[1] * Y + m[2] * Q + m[3], m[4] * X + m[5] * Y + m[6] * Q + m[7], m[8] * X + m[9] * Y + m[10] * Q + m[11]]; [A, B, G] = [m[0] * A + m[1] * B + m[2] * G, m[4] * A + m[5] * B + m[6] * G, m[8] * A + m[9] * B + m[10] * G];
    }
    const px = X * cs + Q * sn, pz = Q * cs - X * sn, py = Y * ct - pz * st, na = A * cs + G * sn, nz = G * cs - A * sn; P[j] = px; P[j + 1] = py; P[j + 2] = Y * st + pz * ct; N[j] = na; N[j + 1] = B * ct - nz * st; N[j + 2] = B * st + nz * ct;
    if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
  }
  if (box) [x0, y0, x1, y1] = box;
  const e = (y1 - y0) * pad; x0 -= e; x1 += e; y0 -= e; y1 += e;
  const H = Math.round(height * dpr), k = H / (y1 - y0), W = Math.max(1, Math.round((x1 - x0) * k)), A = 2, w = W * A, h = H * A, K = k * A;   // drawn twice as large, then halved: smooth edges
  const Z = new Float32Array(w * h).fill(-1e9), D = new Uint8ClampedArray(w * h * 4), L = lin(color).map(v => v * power);
  const { up: U1, down: U0, moonD: MD, moon: MC, rim: RC } = LIGHT, col = new Float32Array(n * 4), sc = s.c, su = s.u, md = marks?.data, mw = marks?.W, [lx, ly, lz] = lamp;
  for (let i = 0; i < n * 4; i++) col[i] = i % 4 === 3 ? sc[i] : sc[i] ** 2.2;   // light is added up in linear colour; TONE brings it back
  for (let t = 0; t < n; t += 3) {
    const a = t * 3, i0 = a, i1 = a + 3, i2 = a + 6, c0 = t * 4, c1 = c0 + 4, c2 = c0 + 8, X0 = (P[i0] - x0) * K, X1 = (P[i1] - x0) * K, X2 = (P[i2] - x0) * K, Y0 = (y1 - P[i0 + 1]) * K, Y1 = (y1 - P[i1 + 1]) * K, Y2 = (y1 - P[i2 + 1]) * K, ar = (X1 - X0) * (Y2 - Y0) - (X2 - X0) * (Y1 - Y0);
    if (ar >= -1e-6) continue;   // faces away
    const u0 = Math.max(0, Math.floor(Math.min(X0, X1, X2))), u1 = Math.min(w - 1, Math.ceil(Math.max(X0, X1, X2))), v0 = Math.max(0, Math.floor(Math.min(Y0, Y1, Y2))), v1 = Math.min(h - 1, Math.ceil(Math.max(Y0, Y1, Y2))), marked = md && su[t * 2] > 0, r = 1 / ar, d1 = (Y2 - Y0) * r, d2 = -(Y1 - Y0) * r;
    for (let v = v0; v <= v1; v++) {
      const py = v + 0.5; let b1 = ((u0 + 0.5 - X0) * (Y2 - Y0) - (X2 - X0) * (py - Y0)) * r, b2 = ((X1 - X0) * (py - Y0) - (u0 + 0.5 - X0) * (Y1 - Y0)) * r, at = v * w + u0;
      for (let u = u0; u <= u1; u++, at++, b1 += d1, b2 += d2) {
        const b0 = 1 - b1 - b2; if (b0 < 0 || b1 < 0 || b2 < 0) continue; const z = P[i0 + 2] * b0 + P[i1 + 2] * b1 + P[i2 + 2] * b2; if (z <= Z[at]) continue;
        if (marked) { const q = t * 2, mu = ((su[q] * b0 + su[q + 2] * b1 + su[q + 4] * b2) * mw) | 0, mv = ((1 - su[q + 1] * b0 - su[q + 3] * b1 - su[q + 5] * b2) * mw) | 0; if (md[(mv * mw + mu) * 4] < 128) continue; }
        Z[at] = z; let nx = N[i0] * b0 + N[i1] * b1 + N[i2] * b2, ny = N[i0 + 1] * b0 + N[i1 + 1] * b1 + N[i2 + 1] * b2, nz = N[i0 + 2] * b0 + N[i1 + 2] * b1 + N[i2 + 2] * b2; const nl = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= nl; ny *= nl; nz *= nl;
        const dx = lx - P[i0] * b0 - P[i1] * b1 - P[i2] * b2, dy = ly - P[i0 + 1] * b0 - P[i1 + 1] * b1 - P[i2 + 1] * b2, dz = lz - z, far = Math.sqrt(dx * dx + dy * dy + dz * dz), g = Math.max(0, 1 - far / 5), wr = Math.max(0, (nx * dx + ny * dy + nz * dz) / far + 0.32) / 1.32 * g * g;
        const mo = Math.max(0, nx * MD[0] + ny * MD[1] + nz * MD[2]), e1 = 1 - Math.max(0, nz), rim = e1 * e1 * e1 * (0.35 + 0.65 * Math.max(0, ny)), up = ny * 0.5 + 0.5, glow = col[c0 + 3] * b0 + col[c1 + 3] * b1 + col[c2 + 3] * b2;
        for (let i = 0; i < 3; i++) { const al = col[c0 + i] * b0 + col[c1 + i] * b1 + col[c2 + i] * b2; let o = al * (U0[i] + (U1[i] - U0[i]) * up + MC[i] * mo + L[i] * wr) + RC[i] * rim; o += (al * 2.4 - o) * glow; D[at * 4 + i] = TONE[Math.min(4095, (Math.sqrt(o) * 1448) | 0)]; }
        D[at * 4 + 3] = 255;
      }
    }
  }
  const big = document.createElement('canvas'); big.width = w; big.height = h; big.getContext('2d').putImageData(new ImageData(D, w, h), 0, 0);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(big, 0, 0, W, H);
  Object.assign(c, { box: [x0, y0, x1, y1] }); c.style.width = `${W / dpr}px`; c.style.height = `${H / dpr}px`; if (id) cache.set(id, c); return id ? copy(c) : c;
}
function copy(c) { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); o.style.cssText = c.style.cssText; o.box = c.box; o.setAttribute('aria-hidden', 'true'); return o; }
export { loadMarks };
