// Things of The Gap Game: the table with the Line along its edge, flags, the model yard behind, and the rival's hand.
import { Shape, C, mix, dim, chance } from './shape.js';

const smooth = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
export const CLOTH = { you: [C.teal, '#06241f'], noor: ['#e3b04a', '#3a1428'], pakka: ['#4a1c17', '#ffdccb'], them: [C.balloon, '#2a1108'], post: [C.paper, C.ink] };
export const EDGE = { you: 'point', noor: 'swallow', pakka: 'stub', them: 'swallow', post: 'straight' };   // the lower edge tells whose flag it is, also without colour
export const DIGIT = 0.62, CLOTH_H = 0.86, TAIL = 0.34;

// The table: a front board that ends in the page's colour, and a top that rises away from us, so that it is seen although we look square-on.
export function table() {
  const s = new Shape(), q = chance(4), wood = '#8a5a38';
  const light = (x, y) => 0.4 + 0.75 * Math.exp(-((x + 1) ** 2) / 26);
  const tone = Array.from({ length: 40 }, () => 0.86 + q() * 0.22);
  for (let i = 0; i < 6; i++) { const z0 = -i * 0.62, z1 = z0 - 0.6, y0 = i * 0.125, y1 = y0 + 0.122, c = dim(wood, tone[i] * (1.02 - i * 0.07)); s.panel([-13, y0, z0], [13, y0, z0], [13, y1, z1], [-13, y1, z1], c, [0, 1, 0.4], 18, 1, x => dim(c, light(x * 26 - 13))); }
  s.panel([-13, -0.3, 0], [13, -0.3, 0], [13, 0, 0], [-13, 0, 0], '#5a3a26', [0, 0, 1], 18, 1, x => dim('#6d4830', light(x * 26 - 13)));
  for (let r = 0; r < 3; r++) { const y1 = -0.3 - r * 0.98, y0 = y1 - 0.98, c = dim('#4b3426', tone[10 + r]); s.panel([-13, y0, -0.02], [13, y0, -0.02], [13, y1, -0.02], [-13, y1, -0.02], c, [0, 0, 1], 18, 2, (x, y) => mix(dim(c, 0.35 + 0.8 * light(x * 26 - 13)), C.night1, smooth((-(y0 + (y1 - y0) * y) - 0.5) / 1.9))); }
  return s;
}
export const rail = () => { const s = new Shape(); s.box(26, 0.15, 0.06, '#b98a4a', { at: [0, -0.12, 0.02], cut: 0.02 }); return s; };         // the Line, unlit
export const band = () => { const s = new Shape(); s.in({ glow: 1 }, () => s.box(1, 0.15, 0.05, '#ffffff', { at: [0, -0.12, 0.05], cut: 0.02 })); return s; };   // a part of it, lit
export const notch = () => { const s = new Shape(); s.in({ glow: 1 }, () => s.box(1, 1, 0.03, '#ffffff', { at: [0, -0.5, 0.03], cut: 0 })); return s; };
export const pole = () => { const s = new Shape(); s.tube([[0, -0.14, 0], [0, 1, 0]], 0.05, ['#a9814e', '#efd9a8'], { sides: 7, caps: [false, false] }); return s; };
export const bar = () => { const s = new Shape(); s.tube([[-0.5, 0, 0], [0.5, 0, 0]], 0.045, '#d8b478', { sides: 6 }); return s; };
export const knob = () => { const s = new Shape(); s.ball(0.115, '#f0c766', { at: [0, 0.1, 0], sides: 10, rows: 7 }); s.tube([[0, -0.03, 0], [0, 0.03, 0]], 0.075, C.brass, { sides: 8 }); return s; };
export const speck = () => { const s = new Shape(); s.rock(0.13, 0.08, 0.1, '#ffffff', { seed: 3, sides: 5 }); return s; };

export const clothWidth = text => Math.max(1.12, 0.34 + [...text].reduce((w, c) => w + (c === '/' ? 0.52 : 0.68), 0) * DIGIT);
// A banner hanging from its bar at 0,0,0; the number stands exactly over the place that it names.
export function banner(who, text) {
  const s = new Shape(), [col, ink] = CLOTH[who], w = clothWidth(text) / 2, n = 8, fold = x => Math.sin(x / w * 4.4 + 0.6) * 0.055, shade = x => 0.84 + 0.16 * Math.cos(x / w * 4.4 + 0.6);
  const strip = (y0, y1, bone, c, f0 = 1) => s.in({ bone }, () => { for (let i = 0; i < n; i++) { const a = -w + i * w * 2 / n, b = a + w * 2 / n, ya = typeof y0 === 'function' ? y0(a) : y0, yb = typeof y0 === 'function' ? y0(b) : y0; s.quad([a, ya, fold(a)], [b, yb, fold(b)], [b, y1, fold(b) * f0], [a, y1, fold(a) * f0], null, [0, 0, 1], { cs: [dim(c, shade(a) * 0.93), dim(c, shade(b) * 0.93), dim(c, shade(b)), dim(c, shade(a))] }); } });
  strip(-0.1, 0.04, 0, dim(col, 0.72)); strip(-CLOTH_H, -0.1, 0, col);
  const edge = { point: x => -CLOTH_H - TAIL * (1 - Math.abs(x) / w), swallow: x => -CLOTH_H - 0.06 - TAIL * Math.abs(x) / w, stub: () => -CLOTH_H - 0.13, straight: () => -CLOTH_H - 0.05 }[EDGE[who]];
  strip(edge, -CLOTH_H, 1, who === 'pakka' ? C.vermilion : who === 'noor' ? '#b03a68' : who === 'post' ? '#cdbb92' : dim(col, 0.88));
  s.in({ bone: 0 }, () => s.mark(text, DIGIT, { at: [0, -0.48, 0.1], ink }));
  return s;
}
export const BONES = [{ name: 'cloth', at: [0, 0, 0] }, { name: 'tail', parent: 'cloth', at: [0, -CLOTH_H, 0] }];
export const bannerOf = (() => { const kept = new Map(); return (who, text) => { const k = who + text; if (!kept.has(k)) kept.set(k, banner(who, text)); return kept.get(k); }; })();

// The numbers under the marks: each on its own bone, so that they come out of the wood one after another.
export function labels(list, size, ink = C.chalk) {
  const s = new Shape(); list.forEach((t, i) => s.in({ bone: i, at: [0, 0, 0] }, () => s.mark(t, size, { at: [0, 0, 0], ink }))); return s;
}
// The model yard: small houses in the dark. Their windows are a mesh of their own: they light up when a lamp is won.
export const YARD = [[-7.6, 1.5, 2.2, 2.6], [-5.4, 1.2, 1.7, 1.7], [-3.7, 1.1, 1.3, 2.3], [3.9, 1.1, 1.5, 2.1], [5.7, 1.3, 1.9, 2.9], [8.1, 1.4, 2.2, 1.9]];   // x, depth, width, height
export function yard() {
  const s = new Shape(), q = chance(9); s.in({}, () => { for (const [x, d, w, h] of YARD) { const c = mix('#33475f', '#2a3950', q()); s.box(w, h, d, c, { at: [x, 0.7 + h / 2, -5.6], cut: 0.03 }); s.in({ at: [x, 0.7 + h, -5.6] }, () => { const e = w / 2 + 0.14, z = d / 2 + 0.14, t = 0.5 + q() * 0.35; s.quad([-e, 0, z], [e, 0, z], [e * 0.72, t, 0], [-e * 0.72, t, 0], '#41566e', [0, 1, 1]); s.tri([-e, 0, z], [-e, 0, -z], [-e * 0.72, t, 0], '#34475d', [-1, 1, 0]); s.tri([e, 0, z], [e, 0, -z], [e * 0.72, t, 0], '#34475d', [1, 1, 0]); }); } });
  return s;
}
export const windows = () => { const q = chance(5), o = []; for (const [x, d, w, h] of YARD) for (let c = -1; c <= 1; c += 2) for (let r = 0; r < Math.floor(h / 0.95); r++) if (q() > 0.16) o.push([x + c * w * 0.23, 1.2 + r * 0.85, -5.6 + d / 2 + 0.03]); return o; };
export const pane = () => { const s = new Shape(); s.in({ glow: 1 }, () => s.box(0.3, 0.4, 0.02, '#ffffff', { cut: 0 })); return s; };

// A plate of biscuits on the table: Noor's only while she eats.
export function biscuits() {
  const s = new Shape(); s.loft([{ at: [0, 0, 0], r: 0.42 }, { at: [0, 0.05, 0], r: 0.62 }, { at: [0, 0.09, 0], r: 0.66 }, { at: [0, 0.06, 0], r: 0.5 }], { sides: 16, col: '#8fa9b8' });
  for (const [x, y, z, r] of [[-0.2, 0.13, 0.1, 0.1], [0.2, 0.14, 0.05, -0.15], [0, 0.24, 0.05, 0.2]]) s.in({ at: [x, y, z], rot: [0.25, r, r] }, () => { s.tube([[0, -0.035, 0], [0, 0.035, 0]], 0.25, ['#b9803f', '#dca85c'], { sides: 12 }); });
  return s;
}
// The rival's hand comes down to the rack. The finger tips are at 0,0,0; the sleeve goes up.
export function hand(who) {
  const s = new Shape();
  if (who === 'pakka') {
    s.tube([[0, 3.4, 0], [0, 1.35, 0]], 0.17, '#4a5566', { sides: 9 }); s.ball(0.26, C.brass, { at: [0, 1.3, 0], sides: 12, rows: 8 }); s.tube([[0, 1.2, 0], [0, 0.75, 0]], 0.15, '#4a5566', { sides: 9 });
    s.loft([{ at: [0, 0.98, 0], r: 0.14 }, { at: [0, 0.86, 0], r: 0.33 }, { at: [0, 0.6, 0], r: 0.2 }, { at: [0, 0.42, 0], r: 0.28 }], { sides: 14, col: '#9a6236' }); s.box(1.05, 0.24, 0.5, '#7a4a2a', { at: [0, 0.3, 0], cut: 0.05 }); s.box(1, 0.17, 0.48, '#a3322a', { at: [0, 0.1, 0], cut: 0.02 });
    return s;
  }
  const skin = '#aa744e', kurta = '#b03a68';
  s.loft([{ at: [0.12, 3.6, 0], r: 0.52 }, { at: [0.08, 2.6, 0], r: 0.47 }, { at: [0.02, 1.62, 0], r: 0.42 }, { at: [0.02, 1.6, 0], r: 0.45, c: '#d8b25a' }, { at: [0.01, 1.42, 0], r: 0.45, c: '#d8b25a' }, { at: [0.01, 1.41, 0], r: 0.3, c: '#5d2038' }], { sides: 14, col: kurta, shade: (c, k, t) => dim(c, 0.86 + 0.14 * Math.sin(t * 25 + k)) });
  s.loft([{ at: [0, 1.5, 0], r: [0.2, 0.17] }, { at: [0, 1.2, 0], r: [0.19, 0.15] }, { at: [0, 1.0, 0], r: [0.29, 0.17] }, { at: [0, 0.74, 0.02], r: [0.34, 0.17] }, { at: [0, 0.56, 0.03], r: [0.3, 0.15] }], { sides: 14, col: skin });
  for (const [x, l, b] of [[-0.23, 0.12, -0.03], [-0.08, 0, 0], [0.08, 0.02, 0.01], [0.22, 0.14, 0.04]]) s.tube([[x, 0.66, 0.05], [x * 1.12 + b, 0.34 + l * 0.6, 0.13], [x * 0.95 + b, 0.1 + l, 0.04]], [0.085, 0.08, 0.06], skin, { sides: 8 });
  s.tube([[-0.24, 0.95, 0.08], [-0.42, 0.72, 0.18], [-0.38, 0.46, 0.2]], [0.1, 0.09, 0.065], skin, { sides: 8 });
  return s;
}
