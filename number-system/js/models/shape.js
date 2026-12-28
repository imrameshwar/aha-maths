// Shapes made of coloured triangles, with bones and painted marks. No three.js here,
// so the 3D stage and the flat pictures are built from exactly the same models.

export const C = {
  night0: '#070e18', night1: '#0d1826', night2: '#17263a', night3: '#2c405a',
  amber: '#ffb648', core: '#ffe0a3', ember: '#c9701c', chalk: '#f4eddd', chalk2: '#b8bcbc',
  teal: '#57d3be', vermilion: '#e8674b', paper: '#f1e3c2', ink: '#2a1c12',
  balloon: '#f08a5d', stone: '#8fa0b0', brass: '#c08a45', iron: '#4a5566', wood: '#7a5236',
  rope: '#cdb68a', sack: '#a98257', wall: '#5b6b7d', earth: '#3b4654',
};
const memo = new Map();
export function rgb(c) {   // '#rrggbb' or [r,g,b] → 0..1, as seen on the screen
  if (typeof c !== 'string') return c;
  let v = memo.get(c);
  if (!v) { const n = parseInt(c.slice(1), 16); memo.set(c, v = [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]); }
  return v;
}
export const mix = (a, b, k) => { a = rgb(a); b = rgb(b); return [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * k); };
export const dim = (c, k) => rgb(c).map(v => Math.min(1, v * k));

// ---- small matrices: 12 numbers, the rows of a 3 × 4 ----
export const ONE = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
export function mul(a, b) {
  const o = new Array(12);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++)
    o[r * 4 + c] = a[r * 4] * b[c] + a[r * 4 + 1] * b[4 + c] + a[r * 4 + 2] * b[8 + c] + (c === 3 ? a[r * 4 + 3] : 0);
  return o;
}
export function place(at = [0, 0, 0], rot = [0, 0, 0], k = 1) {   // turn about x, then y, then z
  const [x, y, z] = rot, a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z);
  const [p, q, r] = typeof k === 'number' ? [k, k, k] : k;
  return [e * c * p, (e * d * b - f * a) * q, (e * d * a + f * b) * r, at[0], f * c * p, (f * d * b + e * a) * q, (f * d * a - e * b) * r, at[1], -d * p, c * b * q, c * a * r, at[2]];
}
export const point = (m, [x, y, z]) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];
export const unit = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export const turn = (m, [x, y, z]) => unit([m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z]);
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function chance(seed = 1) { let s = seed * 9301 + 7; return () => (s = (s * 16807 + 11) % 2147483647) / 2147483647; }
const TAU = Math.PI * 2, S2 = [-1, 1];

export class Shape {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.u = []; this.m = ONE; this.bone = [0, 0, 0]; this.glow = 0; }

  // Everything drawn inside fn is moved, turned, scaled, tied to a bone or made to glow.
  in({ at, rot, k, bone, glow }, fn) {
    const old = [this.m, this.bone, this.glow];
    if (at || rot || k) this.m = mul(this.m, place(at, rot, k));
    if (bone !== undefined) this.bone = typeof bone === 'number' ? [bone, bone, 0] : bone;
    if (glow !== undefined) this.glow = glow;
    fn(this); [this.m, this.bone, this.glow] = old; return this;
  }
  // One triangle, wound so that it faces `out`.
  tri(a, b, c, col, out, { n, cs, bs, uvs } = {}) {
    let f = cross(sub(b, a), sub(c, a)); if (Math.hypot(...f) < 1e-10) return;
    f = unit(f); const flip = out && dot(f, out) < 0; if (flip) f = f.map(v => -v);
    const P = [a, b, c];
    for (const i of flip ? [0, 2, 1] : [0, 1, 2]) {
      this.p.push(...point(this.m, P[i])); this.n.push(...turn(this.m, n ? n[i] : f)); this.c.push(...rgb(cs ? cs[i] : col), this.glow);
      this.b.push(...(bs?.[i] || this.bone)); this.u.push(...(uvs?.[i] || [0, 0]));
    }
  }
  quad(a, b, c, d, col, out, o = {}) {
    const part = (...i) => { const t = {}; for (const k in o) if (o[k]) t[k] = i.map(j => o[k][j]); return t; };
    this.tri(a, b, c, col, out, part(0, 1, 2)); this.tri(a, c, d, col, out, part(0, 2, 3)); return this;
  }

  // Box with a cut edge that catches the light. taper = size of the top against the bottom.
  box(w, h, d, col, { at = [0, 0, 0], rot, cut = 0.02, taper = 1, top } = {}) {
    return this.in({ at, rot }, () => {
      const H = [w / 2, h / 2, d / 2], e = Math.min(cut, ...H.map(x => x * 0.9));
      const v = (s, a) => { const p = s.map((q, i) => q * (i === a ? H[i] : H[i] - e)); if (p[1] > 0) { p[0] *= taper; p[2] *= taper; } return p; };
      const lit = mix(col, '#ffffff', 0.14);
      for (let a = 0; a < 3; a++) {
        const [i, j] = [0, 1, 2].filter(x => x !== a), g = (x, y, z) => { const t = []; t[a] = x; t[i] = y; t[j] = z; return t; };
        for (const s of S2) {
          this.quad(v(g(s, -1, -1), a), v(g(s, 1, -1), a), v(g(s, 1, 1), a), v(g(s, -1, 1), a), a === 1 && s > 0 && top ? top : col, g(s, 0, 0));
          if (e > 0) for (const t of S2) this.quad(v(g(-1, s, t), i), v(g(1, s, t), i), v(g(1, s, t), j), v(g(-1, s, t), j), lit, g(0, s, t));
        }
      }
      if (e > 0) for (const x of S2) for (const y of S2) for (const z of S2) this.tri(v([x, y, z], 0), v([x, y, z], 1), v([x, y, z], 2), lit, [x, y, z]);
    });
  }

  // A skin over rings: robes, heads, limbs, vessels. Each ring: { at:[x,y,z], r:[rx,rz] or number,
  // c colour, b bone or [i,j,share of j], tilt:[ax,az], e squareness (2 round, 4 boxy), f(angle) → factor on the radius }.
  loft(rings, { sides = 12, col = C.stone, flat = false, caps = [true, true], arc = [0, 1], back, shade } = {}) {
    const [a0, a1] = arc, full = a1 - a0 >= 0.999, cols = full ? sides : sides + 1, share = i => a0 + (a1 - a0) * i / sides;
    const G = rings.map(r => {
      const [rx, rz] = typeof r.r === 'number' ? [r.r, r.r] : r.r, tl = place([0, 0, 0], [r.tilt?.[0] || 0, 0, r.tilt?.[1] || 0]), e = 2 / (r.e || 2);
      return Array.from({ length: cols }, (_, i) => {
        const t = share(i) * TAU, cs = Math.cos(t), sn = Math.sin(t), f = r.f ? r.f(t) : 1;
        const q = point(tl, [Math.sign(cs) * Math.abs(cs) ** e * rx * f, 0, Math.sign(sn) * Math.abs(sn) ** e * rz * f]);
        return [q[0] + r.at[0], q[1] + r.at[1], q[2] + r.at[2]];
      });
    });
    const at = (k, i) => G[k][full ? (i + cols) % cols : Math.max(0, Math.min(cols - 1, i))], mid = rings.map(r => r.at), last = G.length - 1;
    const N = G.map((g, k) => g.map((p, i) => {
      let n = cross(sub(at(k, i + 1), at(k, i - 1)), sub(at(Math.min(last, k + 1), i), at(Math.max(0, k - 1), i)));
      const o = sub(p, mid[k]); if (Math.hypot(...n) < 1e-10) n = sub(mid[k], mid[k === 0 ? 1 : k - 1]);
      return unit(dot(n, o) < 0 ? n.map(v => -v) : n);
    }));
    const paint = (k, i) => { const c = rings[k].c || col; return shade ? shade(c, k, share(i), rings[k]) : c; };
    const B = k => { const b = rings[k].b; return b === undefined ? this.bone : typeof b === 'number' ? [b, b, 0] : b; };
    for (let k = 0; k < last; k++) for (let i = 0; i < sides; i++) {
      const j = full ? (i + 1) % cols : i + 1, P = [G[k][i], G[k][j], G[k + 1][j], G[k + 1][i]];
      const out = [0, 1, 2].map(x => (P[0][x] + P[1][x] + P[2][x] + P[3][x]) / 4 - (mid[k][x] + mid[k + 1][x]) / 2);
      const o = { n: flat ? null : [N[k][i], N[k][j], N[k + 1][j], N[k + 1][i]], cs: [paint(k, i), paint(k, i + 1), paint(k + 1, i + 1), paint(k + 1, i)], bs: [B(k), B(k), B(k + 1), B(k + 1)] };
      this.quad(...P, null, out, o);
      if (back) this.quad(...P, back, out.map(v => -v), { bs: o.bs });
    }
    if (full) for (const [end, k, s] of [[0, 0, -1], [1, last, 1]]) if (caps[end]) {
      const out = sub(mid[k], mid[k - s]), c = paint(k, 0);
      for (let i = 0; i < cols; i++) this.tri(mid[k], G[k][i], G[k][(i + 1) % cols], c, out, { bs: [B(k), B(k), B(k)] });
    }
    return this;
  }
  // A tube along points: arms, ropes, horns, pipes. r and col may be lists, one per point.
  tube(pts, r, col, { sides = 7, bones, caps = [true, true], flat = false } = {}) {
    const n = pts.length, rad = i => (Array.isArray(r) ? r[i] : r), many = Array.isArray(col) && typeof col[0] !== 'number', cc = i => (many ? col[i] : col);
    let up = null; const G = pts.map((p, i) => {
      const d = unit(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]));
      up = up ? unit(sub(up, d.map(v => v * dot(up, d)))) : unit(cross(d, Math.abs(d[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0]));
      const w = cross(d, up);
      return Array.from({ length: sides }, (_, k) => { const t = k / sides * TAU, c = Math.cos(t), s = Math.sin(t); return [0, 1, 2].map(x => p[x] + (up[x] * c + w[x] * s) * rad(i)); });
    });
    const B = i => { const b = bones?.[i]; return b === undefined ? this.bone : typeof b === 'number' ? [b, b, 0] : b; };
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) {
      const j = (k + 1) % sides, P = [G[i][k], G[i][j], G[i + 1][j], G[i + 1][k]], o = q => sub(P[q], pts[q < 2 ? i : i + 1]);
      this.quad(...P, null, [0, 1, 2].map(x => o(0)[x] + o(1)[x] + o(2)[x] + o(3)[x]), { n: flat ? null : [0, 1, 2, 3].map(q => unit(o(q))), cs: [cc(i), cc(i), cc(i + 1), cc(i + 1)], bs: [B(i), B(i), B(i + 1), B(i + 1)] });
    }
    for (const [c, i, j] of [[0, 0, 1], [1, n - 1, n - 2]]) if (caps[c]) for (let k = 0; k < sides; k++)
      this.tri(pts[i], G[i][k], G[i][(k + 1) % sides], cc(i), sub(pts[i], pts[j]), { bs: [B(i), B(i), B(i)] });
    return this;
  }
  ball(r, col, { at = [0, 0, 0], sides = 10, rows = 6, rot, flat = false, shade } = {}) {
    const [x, y, z] = typeof r === 'number' ? [r, r, r] : r;
    const R = Array.from({ length: rows + 1 }, (_, i) => { const t = -Math.PI / 2 + Math.PI * i / rows, c = Math.max(0.03, Math.cos(t)); return { at: [0, Math.sin(t) * y, 0], r: [x * c, z * c] }; });
    return this.in({ at, rot }, () => this.loft(R, { sides, col, flat, caps: [false, false], shade }));
  }
  // A stone with flat faces; the same seed always gives the same stone.
  rock(w, h, d, col, { at, rot, seed = 1, sides = 7, square = 3.2 } = {}) {
    const q = chance(seed), J = k => 1 + (q() - 0.5) * k;
    const ring = (y, s) => { const f = Array.from({ length: sides }, () => J(0.2)); return { at: [(q() - 0.5) * w * 0.08, y * h * J(0.08), 0], r: [w * s / 2, d * s / 2], e: square, f: t => f[Math.round(t / TAU * sides) % sides], c: mix(col, '#ffffff', q() * 0.1) }; };
    return this.in({ at, rot }, () => this.loft([ring(-0.5, 0.66), ring(-0.3, 0.98), ring(0.16, 1.02), ring(0.42, 0.78), ring(0.52, 0.4)], { sides, flat: true }));
  }
  // A flat rectangle a-b-c-d facing `out`, cut into nx × ny so that light can be painted on it. col2(x, y) → colour.
  panel(a, b, c, d, col, out, nx = 1, ny = 1, col2) {
    const L = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k), P = (x, y) => L(L(a, b, x), L(d, c, x), y);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([x, y]) => [x / nx, y / ny]);
      this.quad(...q.map(([x, y]) => P(x, y)), col, out, col2 ? { cs: q.map(([x, y]) => (typeof col2 === 'function' ? col2(x, y) : mix(col, col2, y))) } : {});
    }
    return this;
  }
  // Painted or chalked numbers facing +z, just in front of a surface. size = height of a digit.
  // curve = radius of a ball they are painted on. Returns the width.
  mark(text, size, { at = [0, 0, 0], rot, ink = C.chalk, chalk = false, curve = 0 } = {}) {
    if (!marks) return 0;
    const L = [...String(text)].map(ch => marks.glyph(ch, chalk)), w = L.reduce((s, g) => s + g.adv, 0) * size, seg = curve ? 4 : 1; let x = -w / 2;
    const Z = (px, py) => (curve ? Math.sqrt(Math.max(0, curve * curve - px * px - py * py)) : 0);
    this.in({ at, rot }, () => {
      for (const g of L) {
        const c = Math.min(0.94, (g.adv + 0.12) / g.cell), l = x + g.adv * size / 2 - size * g.cell * c / 2, b = -size * g.cell / 2;
        for (let i = 0; i < seg; i++) for (let j = 0; j < seg; j++) {
          const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, d]) => [a / seg, 0.13 + d / seg * 0.75]);
          const P = q.map(([a, d]) => { const px = l + size * g.cell * c * a, py = b + size * g.cell * d; return [px, py, Z(px, py)]; });
          this.quad(...P, ink, [0, 0, 1], { n: P.map(p => (curve ? unit(p) : [0, 0, 1])), uvs: q.map(([a, d]) => [g.u + (0.5 + (a - 0.5) * c) * g.s, g.v + d * g.s]) });
        }
        x += g.adv * size;
      }
    });
    return w;
  }
  // Repaint: fn(point, normal, colour, glow) → [r,g,b], [r,g,b,glow] or nothing. Used to bake light and shade.
  bake(fn, from = 0) {
    for (let i = from; i < this.count; i++) {
      const v = fn(this.p.slice(i * 3, i * 3 + 3), this.n.slice(i * 3, i * 3 + 3), this.c.slice(i * 4, i * 4 + 3), this.c[i * 4 + 3]);
      if (v) for (let k = 0; k < v.length; k++) this.c[i * 4 + k] = v[k];
    }
    return this;
  }
  get count() { return this.p.length / 3; }
  get tris() { return this.p.length / 9; }
}

// ---- the sheet of numbers, drawn once with the site's own letters ----
export let marks = null;
const CHARS = '0123456789−+./=?√×÷()%';
export async function loadMarks() {
  if (marks) return marks;
  const c = document.createElement('canvas'), W = 1024, D = 128, map = new Map(); c.width = c.height = W;
  const faces = ['400 84px "Yatra One"', '700 92px "Kalam"'];
  await Promise.race([Promise.all(faces.map(f => document.fonts.load(f, CHARS).catch(() => 0))), new Promise(r => setTimeout(r, 2000))]);
  const g = c.getContext('2d', { willReadFrequently: true }), grain = chance(5);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, W); g.textAlign = 'center';
  let i = 0;   // cell 0 stays empty: (0,0) means "no mark here"
  faces.forEach((font, k) => [...CHARS].forEach(ch => {
    i++; const x = i % 8 * D, y = Math.floor(i / 8) * D;
    g.save(); g.beginPath(); g.rect(x + 3, y + 3, D - 6, D - 6); g.clip(); g.fillStyle = g.strokeStyle = '#fff'; g.font = font + ', "Mukta", system-ui, sans-serif';
    const m = g.measureText(ch);
    if (ch === '−') { g.lineWidth = k ? 13 : 14; g.lineCap = k ? 'round' : 'butt'; g.beginPath(); g.moveTo(x + 38, y + (k ? 67 : 64)); g.quadraticCurveTo(x + 64, y + (k ? 60 : 64), x + 90, y + (k ? 63 : 64)); g.stroke(); } else g.fillText(ch, x + 64, y + 94);
    if (k) { g.fillStyle = 'rgba(0,0,0,.42)'; for (let n = 0; n < 340; n++) g.fillRect(x + grain() * D, y + grain() * D, 1 + grain() * 3, 1 + grain() * 2); }   // the grain of the wall breaks the chalk
    g.restore();
    map.set(ch + k, { u: x / W, v: 1 - (y + D) / W, s: D / W, adv: Math.max(0.3, (ch === '−' ? 60 : m.width) / 62), cell: D / 62 });
  }));
  return marks = { canvas: c, W, data: g.getImageData(0, 0, W, W).data, glyph: (ch, chalk) => map.get((ch === '-' ? '−' : ch) + (chalk ? 1 : 0)) || map.get('?0') };
}

// ---- bones ----
// rig: [{ name, parent, at }]; pose: { name: [rx, ry, rz, dx, dy, dz] }. One 3 × 4 matrix per bone.
export function bend(rig, pose) {
  const out = [];
  rig.forEach((b, i) => {
    const q = pose[b.name] || [0, 0, 0], t = b.at, m = mul(place([t[0] + (q[3] || 0), t[1] + (q[4] || 0), t[2] + (q[5] || 0)], q), place([-t[0], -t[1], -t[2]]));
    out[i] = b.parent === undefined ? m : mul(out[rig.findIndex(x => x.name === b.parent)], m);
  });
  return out;
}
