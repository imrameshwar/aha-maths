// The first thing anyone sees: one amber light far off in the fog; the Depot window; the light that answers; the dark Line.
// show({ scene: 'light' | 'window' | 'line' | 'choose' }) · can(['tap']) · on({ act:'tap', n }) at once, on({ act:'answer', n }) when the
// light has copied the taps · at('light' | 'vahida') · say(). Contract: design/architecture.md, section 4.
// No number stands anywhere in this picture, and nothing shows where on the Line the light is: nobody knows yet.
import { calm } from '../core.js';
import { makeStage, ease } from '../stage.js';
import { play, feel } from '../sound.js';
import { C, Shape, mix, dim, chance } from '../models/shape.js';
import * as P from '../models/props.js';
import { makeFigure } from '../models/people.js';
import { portrait, pictureOf } from '../models/portrait.js';

const LIGHT = [0.25, 2.3, -34], GROUND = -1.4, HOLE = 1.25, STRAIGHT = 1.7, ARCH = 0.92, FIRST = 4.2;
const trackX = z => LIGHT[0] + (z - LIGHT[2]) ** 2 * 0.0011, postX = z => trackX(z) - 2.1 - (z + 34) * 0.02, posts = Array.from({ length: 15 }, (_, i) => -FIRST - i * 2.1);
const HER = [-0.72, GROUND, -8.4];
const HANG = [postX(HER[2]) + 0.3, GROUND + 1.64, HER[2] + 0.15];
const VIEWS = {   // box = what must be seen, z = how far away it stands. The camera's own place follows from these.
  light: { at: [0.1, 3.1], away: 32, z: -34, fov: 30, yaw: 0, pitch: 0 }, window: { box: [-1.62, -0.42, 1.62, 3.0], z: 0, fov: 30, yaw: 0, pitch: 0 },
  line: { at: [0.1, 1.0], away: 10.4, z: -12, fov: 40, yaw: 0, pitch: 0 }, choose: { box: [-1.75, -1.75, 1.75, 1.95], z: -8.4, fov: 34, yaw: 0, pitch: 0 },
};
const FOG = { light: [0, 9], window: [5, 26], line: [6, 30], choose: [6, 32] };
const FLIGHT = { light: 1200, window: 3000, line: 3000, choose: 2200 };

export async function makePlace(host, { flat = false, inset } = {}) {
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.style.touchAction = 'pan-y'; host.style.webkitTapHighlightColor = 'transparent';
  let S = flat ? null : await makeStage(host, { fov: 30 }), art = S ? make3d(S) : await makeFlat(host);
  let scene = null, can = [], fn = () => {}, alive = true, taps = [], flashes = [], mine = [], timer = 0, n = 0, W = 1, H = 1;
  const now = () => performance.now(), box = () => inset || (H < 460 ? { top: 48, right: 6, bottom: 26, left: 6 } : { top: 60, right: 10, bottom: H > W ? Math.round(H * 0.3) : 44, left: 10 });
  const swell = (list, len) => { const t = now(); let v = 0; for (const f of list) { const d = t - f; if (d >= 0 && d < len * 4) v = Math.max(v, d < 70 ? d / 70 : Math.exp(-(d - 70) / len)); } return v; };
  const glow = () => { art.shine(swell(flashes, 170), swell(mine, 130), can.includes('tap') && !taps.length); return [...flashes, ...mine].some(f => now() - f < 1100); };
  const light = () => { if (!alive) return; if (S) { S.frame(glow); S.wake(); } else art.run(glow); };

  function tap(at) {   // your lantern winks at once; when you stop, the far light gives the same rhythm back
    if (!can.includes('tap')) return false; const t = now(); taps.push(t); if (taps.length > 8) taps.shift(); mine = mine.filter(f => t - f < 1200).concat(t); n++; play.tap?.(); feel?.('tap'); art.touch?.(at); light(); fn({ act: 'tap', n, state: { scene } });
    clearTimeout(timer); timer = setTimeout(answer, 720); return true;
  }
  function answer() {
    if (!alive) return; const list = taps; taps = []; let t = now() + 120; flashes = list.map((x, i) => (t += i ? Math.max(170, Math.min(700, x - list[i - 1])) : 0)); light();
    if (calm()) art.shine(1, 0, false); flashes.forEach(f => setTimeout(() => alive && play.lamp?.({ vol: 0.5 }), f - now())); setTimeout(() => { if (!alive) return; if (calm()) art.shine(0, 0, false); fn({ act: 'answer', n: list.length, state: { scene } }); }, t - now() + 420);
  }
  let press = null; const down = e => { press = [e.clientX, e.clientY]; }, up = e => { if (press && Math.hypot(e.clientX - press[0], e.clientY - press[1]) < 14) { const r = host.getBoundingClientRect(); tap([e.clientX - r.left, e.clientY - r.top]); } press = null; };
  host.addEventListener('pointerdown', down); host.addEventListener('pointerup', up);
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (w && h) { W = w; H = h; art.size(w, h, box()); glow(); } }, watch = new ResizeObserver(size); watch.observe(host); size();

  if (S) S.onLost = async () => { art.dispose(); S = null; art = await makeFlat(host); if (!alive) return art.dispose(); size(); art.go(null, scene || 'light', 0); };   // the phone took the graphics card away: go on as a drawing
  return {
    show(next = {}, { animate = true } = {}) { const to = VIEWS[next.scene] ? next.scene : 'window', from = scene, go = animate && !calm() && from && from !== to; if (from === to) return Promise.resolve(); scene = to; const p = art.go(from, to, go ? FLIGHT[to] : 0); if (to === 'choose' && go) setTimeout(() => alive && scene === to && art.greet?.(), 1100); glow(); light(); return p; },
    can(list) { can = [list || []].flat(); host.style.cursor = can.length ? 'pointer' : ''; light(); },
    on(f) { fn = f || (() => {}); }, do(a) { return a === 'tap' ? tap(null) : false; }, view() { return Promise.resolve(); }, react(who, move) { art.react?.(who, move); },
    at(name) { const p = art.at(name, scene); return p && p[0] >= 0 && p[1] >= 0 && p[0] <= W && p[1] <= H ? [p[0] / W, p[1] / H] : null; },
    say() { return { light: ['Night and fog. One amber light, far away.', 'रात और कोहरा। बहुत दूर एक पीली रोशनी।'], window: ['A warm window at night: a kettle, two mugs, and far away in the fog one amber light.', 'रात में एक गरम खिड़की: केतली, दो कप, और दूर कोहरे में एक पीली रोशनी।'], line: ['A railway line runs away into the fog. Its lamps are dark and have no numbers. Far away, one amber light.', 'रेल की एक लाइन कोहरे में दूर जाती है। उसके लैंप बुझे हैं, उन पर नंबर नहीं। बहुत दूर एक पीली रोशनी।'], choose: ['Vahida stands by the dark Line with her lantern. Behind her, far away, the amber light.', 'वहीदा लालटेन लिए अँधेरी लाइन के पास खड़ी हैं। पीछे बहुत दूर पीली रोशनी।'] }[scene || 'light']; },
    get stage() { return S; }, get state() { return { scene }; },
    dispose() { alive = false; clearTimeout(timer); watch.disconnect(); host.removeEventListener('pointerdown', down); host.removeEventListener('pointerup', up); art.dispose(); },
  };
}

// ---- the room: a wall with an arched hole, a deep wooden sill ----
function roomShape() {
  const s = new Shape(), wall = '#a8785a', wood = '#8a5a36', top = STRAIGHT, arc = t => [Math.cos(t) * HOLE, top + Math.sin(t) * ARCH], plaster = (x, y) => mix(wall, '#6d4c40', Math.min(1, Math.max(0, (Math.abs(x) - 1) * 0.28 + Math.abs(y - 1.2) * 0.1)));
  const p = (...v) => s.quad(...v, null, [0, 0, 1], { cs: v.map(a => plaster(a[0], a[1])) });
  for (const d of [-1, 1]) for (let y = -5; y < 6; y++) for (let x = 0; x < 9; x++) { const x0 = d * (HOLE + x), x1 = d * (HOLE + x + 1), y0 = y < 0 ? y : y === 0 ? 0 : y === 1 ? 1 : y === 2 ? STRAIGHT : y, y1 = y < 0 ? y + 1 : y === 0 ? 1 : y === 1 ? STRAIGHT : y + 1; const a = d > 0 ? [x0, x1] : [x1, x0]; p([a[0], y0, 0], [a[1], y0, 0], [a[1], y1, 0], [a[0], y1, 0]); }
  for (let y = -5; y < 0; y++) p([-HOLE, y, 0], [HOLE, y, 0], [HOLE, y + 1, 0], [-HOLE, y + 1, 0]);
  const N = 14; for (let i = 0; i < N; i++) { const a = arc(Math.PI * (1 - i / N)), b = arc(Math.PI * (1 - (i + 1) / N)); p([a[0], a[1], 0], [b[0], b[1], 0], [b[0], 6, 0], [a[0], 6, 0]); s.quad([a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], -0.42], [a[0], a[1], -0.42], '#7a5644', [-(a[0] + b[0]) / 2, -1, 0.2]); }
  for (const d of [-1, 1]) s.panel([d * HOLE, 0, 0], [d * HOLE, 0, -0.42], [d * HOLE, top, -0.42], [d * HOLE, top, 0], '#8a6350', [-d, 0, 0.1], 2, 4);
  const frame = [[-HOLE, 0, 0.02], [-HOLE, top * 0.5, 0.02], [-HOLE, top, 0.02], ...Array.from({ length: 13 }, (_, i) => { const a = arc(Math.PI * (1 - (i + 1) / 14)); return [a[0], a[1], 0.02]; }), [HOLE, top, 0.02], [HOLE, top * 0.5, 0.02], [HOLE, 0, 0.02]]; s.tube(frame, 0.062, wood, { sides: 7 }); s.tube(frame.map(([x, y]) => [x * 0.985, y * 0.99, -0.4]), 0.035, '#5a3b27', { sides: 5 });
  s.box(3.1, 0.09, 0.98, wood, { at: [0, -0.045, 0.06], cut: 0.02, top: '#a8713f' }); for (const x of [-1.05, 1.05]) s.box(0.1, 0.3, 0.3, dim(wood, 0.7), { at: [x, -0.24, 0.2], cut: 0.01 }); s.box(3.0, 0.05, 0.05, dim(wood, 0.75), { at: [0, -0.115, 0.5], cut: 0.01 });
  for (const d of [-1, 1]) s.in({ at: [d * 1.36, 0.02, 0.06], rot: [0, d * -0.5, 0] }, () => { for (let i = 0; i < 4; i++) s.box(0.235, 1.72 + (i < 2 ? 0.1 : 0) - i * 0.06, 0.045, mix('#4f6f7c', '#3d5a68', (i % 2)), { at: [d * (0.15 + i * 0.24), 0.86, 0], cut: 0.008 }); for (const y of [0.3, 1.4]) s.box(0.94, 0.09, 0.05, '#36505d', { at: [d * 0.5, y, 0.035], cut: 0.008 }); });   // open shutters
  s.tube([[-0.74, 2.62, 0.16], [-0.74, 2.5, 0.16], [-0.7, 2.44, 0.16]], 0.016, '#2b2b30', { sides: 5 }); return s;
}
// ---- outside: the Line, running away ----
function lineShape() {
  const s = new Shape(), q = chance(9), g = GROUND;
  s.panel([-8, g, 0], [8, g, 0], [8, g, -9], [-8, g, -9], null, [0, 1, 0], 20, 14, (x, y) => mix('#2f4b57', '#1f3442', 0.5 + 0.5 * Math.sin(x * 23 + Math.sin(y * 9) * 2) * Math.cos(y * 17 + x * 6))); s.panel([-34, g, -9], [34, g, -9], [34, g, -42], [-34, g, -42], '#27404d', [0, 1, 0], 6, 5);
  for (let z = -1; z > -36; z -= z > -14 ? 0.5 : 1) s.box(1.25, 0.05, 0.16, mix('#a07a54', '#7a5c40', q()), { at: [trackX(z), g + 0.03, z], cut: 0 });
  for (const d of [-0.42, 0.42]) for (let z = -1; z > -37; z -= 1.5) s.tube([[trackX(z) + d, g + 0.09, z], [trackX(z - 1.5) + d, g + 0.09, z - 1.5]], 0.035, '#c3b49a', { sides: 4, caps: [false, false] });
  posts.forEach((z, i) => { const x = postX(z), t = 3.75; s.box(0.09, t, 0.09, '#5d6f80', { at: [x, g + t / 2, z], cut: 0, taper: 0.7 }); s.tube([[x, g + t - 0.12, z], [x + 0.3, g + t + 0.03, z], [x + 0.62, g + t - 0.1, z]], 0.026, '#5d6f80', { sides: 5 }); s.in({ at: [x + 0.62, g + t - 0.14, z] }, () => { s.loft([{ at: [0, 0, 0], r: 0.03 }, { at: [0, -0.04, 0], r: 0.1 }, { at: [0, -0.07, 0], r: 0.13 }], { sides: 9, col: '#38434f' }); s.ball(0.085, '#8b8d85', { at: [0, -0.13, 0], sides: 9, rows: 6 }); });
    if (i < posts.length - 1) { const z2 = posts[i + 1], x2 = postX(z2); s.tube(Array.from({ length: 7 }, (_, j) => { const k = j / 6; return [x + (x2 - x) * k, g + t - 0.02 - Math.sin(k * Math.PI) * 0.2, z + (z2 - z) * k]; }), 0.014, '#7f93a6', { sides: 3, caps: [false, false] }); } else return; });
  for (let i = 0; i < 26; i++) { const z = -5.5 - q() * 13, x = trackX(z) + (q() < 0.4 ? -1 : 1) * (1.3 + q() * 3.2); if (q() < 0.4) s.rock(0.2 + q() * 0.3, 0.16 + q() * 0.14, 0.24, '#4d6070', { at: [x, g + 0.03, z], seed: i + 1 }); else for (let j = 0; j < 4; j++) { const a = (q() - 0.5) * 0.24; s.tri([x + j * 0.05, g, z], [x + j * 0.05 + 0.035, g, z], [x + j * 0.05 + a, g + 0.22 + q() * 0.22, z], '#41605f', [0, 0.4, 1]); } }
  for (const [z, h] of [[-39, 4], [-46, 8]]) { let a = h * 0.6; for (let x = -42; x < 42; x += 3.5) { const near = Math.max(0.25, Math.min(1, Math.abs(x + 1) / 9)), b = h * (0.3 + q() * 0.7) * near; s.quad([x, g, z], [x + 3.5, g, z], [x + 3.5, g + b, z], [x, g + a, z], z < -40 ? '#29455b' : '#2d4a5c', [0, 0, 1]); a = b; } }
  return s;
}

function make3d(S) {
  S.air({ near: 6, far: 30, amount: 0.96, horizon: 0.5, spread: 0.6, top: '#050a14', mid: '#23405a', low: '#101f30', stars: 0.8, up: '#6d8aa6', down: '#1a2433', moon: '#58789a', rim: '#6f9dbf', vignette: 0.55 });
  const room = S.group([0, 0, 0]), line = S.mesh(lineShape()), wall = S.mesh(roomShape(), { parent: room }), kettle = S.mesh(P.kettle(), { parent: room, at: [-0.66, 0, 0.14], k: 1.25, rot: [0, 0.25, 0] }), lan = S.mesh(P.lantern(1.5), { parent: room, at: [-0.7, 2.44, 0.16] });
  S.mesh(P.mug('#e2dac6'), { parent: room, at: [0.46, 0, 0.2], k: 1.35, rot: [0, -0.4, 0] }); S.mesh(P.mug('#b8573d'), { parent: room, at: [0.83, 0, 0.1], k: 1.35, rot: [0, 0.5, 0] }); for (const [x, z, w] of [[-0.64, 0.16, 0.75], [0.46, 0.21, 0.34], [0.83, 0.11, 0.34]]) S.shade({ parent: room, at: [x, 0.006, z], size: [w, w * 0.7], power: 0.6 });
  const lanGlow = S.halo({ parent: lan, at: [0, -0.28, 0.1], size: 1.9, color: '#ffb155', power: 0.8, core: 0.8 }), puffs = Array.from({ length: 9 }, () => S.halo({ parent: room, at: [0, 0, 0], size: 0.3, power: 0, color: '#d9b48c', core: 0 }));
  const her = makeFigure(S, 'vahida', { at: HER, rot: [0, 0.32, 0], seed: 2 }), hers = S.mesh(P.lantern(1.3), { at: HANG }), hook = new Shape(), px = postX(HER[2]); hook.tube([[px, GROUND + 1.72, HER[2] + 0.05], [px + 0.16, GROUND + 1.8, HER[2] + 0.12], [HANG[0], GROUND + 1.66, HANG[2]]], 0.02, '#5d6f80', { sides: 5 }); const pole = S.mesh(hook), hersGlow = S.halo({ parent: hers, at: [0, -0.2, 0.1], size: 1.8, power: 0, color: '#ffb155', core: 0.8 }), shade = S.shade({ at: [HER[0], GROUND + 0.012, HER[2]], size: [1, 0.7], power: 0 });
  // the light: a small bright heart, a wide breath of fog around it, its way along the wet rails to you
  const heart = S.halo({ at: LIGHT, size: 3.4, power: 1, color: '#ffb648', core: 1 }), wide = S.halo({ at: LIGHT, size: 13, power: 0.5, color: '#ff8f2e', core: 0 }), wider = S.halo({ at: LIGHT, size: 34, power: 0.2, color: '#d0641c', core: 0 }), ring = S.halo({ at: LIGHT, size: 5, power: 0, color: C.amber, core: 0 });
  const wet = [-0.42, 0.42].flatMap(d => [[-15, -33], [-15, -7], [-7, -1.4]].map(([a, b], i) => S.beam({ at: [trackX(a) + d, GROUND + 0.13, a], to: [trackX(b) + d, GROUND + 0.13, b], size: [[0.17, 0.24], [0.17, 0.12], [0.12, 0.08]][i], power: 0, color: '#ffb25a', end: [0, 0.8, 0.5][i] })));
  [[-4, -0.5, -10, 12, 2.4], [5, -0.2, -14, 15, 3], [-2, 0.2, -20, 24, 4.4], [3, 1.6, -26, 30, 7], [0, -0.7, -7, 11, 1.4]].forEach(([x, y, z, w, h], i) => S.mist({ at: [x, y, z], size: [w, h], seed: i + 1, power: [0.4, 0.42, 0.5, 0.42, 0.24][i], color: '#48657c', drift: 0.05 }));
  S.lamp(0, { at: [-0.45, 2.1, 1.05], power: 1.5, reach: 5, color: '#ffc07a' }); S.lamp(1, { at: [0.9, 0.9, 2.4], power: 0.5, reach: 5, color: '#ff9f5a' }); S.lamp(2, { at: [0.15, 0.55, -0.75], power: 0.4, reach: 2.3, color: '#ffab4a' }); S.lamp(3, { at: [LIGHT[0], 2.2, -27], power: 1, reach: 17, color: '#ff9f43' }); S.lamp(4, { at: [HER[0] - 0.5, GROUND + 1.45, HER[2] + 1.0], power: 0, reach: 4.6 });
  let far = 0, near = 0, wait = false, t = 0, out = 0; const fog = S.uniforms.uFog.value;
  const view = name => { const { at, away, ...v } = VIEWS[name]; if (!at) return v; const f = S.free(), h = away * Math.tan(v.fov * Math.PI / 360) * f.h / Math.max(1, S.canvas.clientHeight); return { ...v, box: [at[0] - 0.1, at[1] - h, at[0] + 0.1, at[1] + h] }; };   // `away`: the eye stands exactly there, on every screen
  let here = 'light';
  const paint = () => {
    const b = 0.86 + 0.1 * Math.sin(t * 1.7) + 0.04 * Math.sin(t * 4.3), v = b * (far > 0 ? 0.35 : 1) + far * 1.5, fl = 1 + 0.05 * Math.sin(t * 9) * Math.sin(t * 2.3);
    heart.set({ power: Math.min(1.6, 0.95 * v), size: 3.3 + far * 2 }); wide.set({ power: 0.55 * v, size: 13 + far * 5 }); wider.set({ power: 0.28 * v }); wet.forEach((w, i) => w.set({ power: (i % 3 === 2 ? 0.46 : 0.58) * v * Math.min(1, fog.y / 24) ** 1.6 })); S.lamp(2, { power: 0.45 * v }); S.lamp(3, { power: 0.8 * v }); ring.set({ power: wait ? 0.16 + 0.14 * Math.sin(t * 3.4) : 0, size: 6.5 });
    S.lamp(0, { power: (1.45 + near * 1.6) * fl * (1 - out) }); S.lamp(1, { power: 0.5 * (1 - out) }); lanGlow.set({ power: room.visible ? (0.8 + near * 0.9) * fl : 0, size: 1.9 + near * 0.8 }); S.lamp(4, { power: 1.5 * out * fl }); hersGlow.set({ power: her.group.visible ? 0.85 * fl : 0 });
    puffs.forEach((p, i) => { const k = (t * 0.15 + i / 5) % 1, a = i < 5 ? [-0.27, 0.42, 0.14] : [i < 7 ? 0.46 : 0.83, 0.2, 0.18], m = i < 5 ? 1 : 0.55; p.set({ at: [a[0] + Math.sin(k * 5 + t * 0.6) * 0.05 + k * 0.05, a[1] + k * 0.8 * m, a[2]], size: [(0.16 + k * 0.4) * m, (0.3 + k * 0.6) * m], power: room.visible ? Math.sin(k * Math.PI) ** 1.4 * 0.13 : 0 }); });
  };
  S.idle((clock, dt) => { t += dt || 0.033; paint(); }); her.group.visible = hers.visible = pole.visible = false;
  return {
    size(w, h, i) { S.inset(i); S.look(view(here)); }, dispose: S.dispose, shine(f, n, w) { far = f; near = n; wait = w; paint(); S.redraw(); },
    touch() {}, greet() { her.play('nod'); }, react(who, m) { if (who === 'vahida') her.play(m); },
    go(from, to, ms) {
      here = to; const a0 = fog.x, b0 = fog.y, [a1, b1] = FOG[to]; const outside = to === 'line' || to === 'choose', set = () => { room.visible = !outside; her.group.visible = hers.visible = pole.visible = to === 'choose'; shade.set({ power: to === 'choose' ? 0.7 : 0 }); out = outside ? 1 : 0; paint(); S.redraw(); };
      if (!ms) { fog.x = a1; fog.y = b1; S.look(view(to)); set(); return Promise.resolve(); } if (to === 'choose') { her.group.visible = hers.visible = pole.visible = true; shade.set({ power: 0.7 }); } if (!outside) { room.visible = true; } const o0 = out, o1 = outside ? 1 : 0;
      S.tween(ms, k => { fog.x = a0 + (a1 - a0) * k; fog.y = b0 + (b1 - b0) * k; out = o0 + (o1 - o0) * k; if (outside && S.camera.position.z < -0.55) room.visible = false; }); return S.look(view(to), ms, ease.smooth).then(set);
    },
    at(name, scene) { const r = S.canvas.getBoundingClientRect(), p = name === 'light' ? LIGHT : name === 'vahida' && scene === 'choose' ? [HER[0], GROUND + 1.75, HER[2]] : null; if (!p) return null; const now = S.shot; S.look(view(scene)); const q = S.project(p); S.look(now); return [q.x - r.left, q.y - r.top]; },
  };
}

// ---- flat: the same night as a poster. Two layers, the outside and the room, that move at different speeds ----
async function makeFlat(host) {
  const id = 'op', u = n => `url(#${id}${n})`, q = chance(12), N = v => Math.round(v * 10) / 10, F = 497, cam = [0, 0.9, -1.5], pr = (x, y, z) => { const d = cam[2] - z; return [N((x / d - LIGHT[0] / 32.5) * F), N(-((y - 0.9) / d - 1.4 / 32.5) * F)]; }, pt = a => a.join(' ');
  const pic = (c, x, y, k = 1) => { const [x0, y0, x1, y1] = c.box; return `<image href="${c.toDataURL()}" x="${N((x + x0 * k) * 100)}" y="${N(-(y + y1 * k) * 100)}" width="${N((x1 - x0) * k * 100)}" height="${N((y1 - y0) * k * 100)}"/>`; };
  let o = ''; const hz = pr(0, GROUND, -60)[1]; for (let i = 0; i < 70; i++) o += `<circle cx="${N(q() * 1200 - 600)}" cy="${N(-60 - q() * 560)}" r="${N(0.5 + q() * 0.9)}" fill="#cfe0ee" opacity="${(0.15 + q() * 0.6).toFixed(2)}"/>`;
  for (const [h, c, sd] of [[95, '#1a3246', 3], [52, '#16293a', 8]]) { const r = chance(sd); let d = `M-900 ${hz}`; for (let x = -900; x <= 900; x += 75) d += `L${x} ${N(hz - h * (0.3 + r() * 0.8) * Math.min(1, 0.25 + Math.abs(x) / 320))}`; o += `<path d="${d}L900 ${hz}Z" fill="${c}"/>`; }
  o += `<rect x="-2000" y="${hz}" width="4000" height="2400" fill="${u('ground')}"/>`; for (let i = 0; i < 9; i++) { const y = hz + 6 + i * i * 4.5; o += `<ellipse cx="${N(q() * 500 - 250)}" cy="${N(y)}" rx="${N(90 + i * 26)}" ry="${N(1.5 + i * 1.3)}" fill="#2d4654" opacity=".35"/>`; }
  o += `<ellipse cx="0" cy="${hz}" rx="420" ry="34" fill="${u('fog')}" opacity=".8"/>`;
  for (let z = -34; z < -2; z += z < -14 ? 1 : 0.5) { const x = trackX(z), a = pr(x - 0.62, GROUND, z), b = pr(x + 0.62, GROUND, z), c = pr(x + 0.62, GROUND, z + 0.17), d = pr(x - 0.62, GROUND, z + 0.17); o += `<path d="M${pt(a)}L${pt(b)}L${pt(c)}L${pt(d)}Z" fill="#4c3a2c" opacity="${Math.min(1, 1.25 + z / 34).toFixed(2)}"/>`; }
  for (const d of [-0.42, 0.42]) { const l = [], r = []; for (let z = -34; z <= -1.9; z += 0.7) { l.push(pt(pr(trackX(z) + d - 0.035, GROUND + 0.1, z))); r.unshift(pt(pr(trackX(z) + d + 0.035, GROUND + 0.1, z))); } o += `<path d="M${l.join('L')}L${r.join('L')}Z" fill="${u('rail')}"/>`; }
  let wires = ''; [...posts].reverse().forEach((z, i, all) => { const x = postX(z), k = F / (cam[2] - z) / 100, a = pr(x, GROUND, z), b = pr(x, GROUND + 3.75, z), l = pr(x + 0.62, GROUND + 3.6, z), op = Math.max(0.12, Math.min(1, 1.15 + z / 30)).toFixed(2); if (all[i + 1]) { const z2 = all[i + 1], c = pr(postX(z2), GROUND + 3.73, z2), m = pr((x + postX(z2)) / 2, GROUND + 3.4, (z + z2) / 2); wires += `<path d="M${pt(b)}Q${pt(m)} ${pt(c)}" stroke="#7f93a6" stroke-width="${N(1.6 * k + 0.4)}" fill="none" opacity="${op}"/>`; }
    wires += `<g opacity="${op}"><path d="M${N(a[0] - 4.5 * k)} ${a[1]}L${N(b[0] - 3 * k)} ${b[1]}h${N(6 * k)}L${N(a[0] + 4.5 * k)} ${a[1]}Z" fill="#54677a"/><path d="M${pt(b)}Q${N((b[0] + l[0]) / 2)} ${N(b[1] - 16 * k)} ${pt(l)}" stroke="#54677a" stroke-width="${N(5 * k)}" fill="none"/><path d="M${N(l[0] - 13 * k)} ${N(l[1] + 7 * k)}l${N(9 * k)} ${N(-8 * k)}h${N(8 * k)}l${N(9 * k)} ${N(8 * k)}Z" fill="#2f3a46"/><circle cx="${l[0]}" cy="${N(l[1] + 13 * k)}" r="${N(8.5 * k)}" fill="${u('dark')}"/></g>`; }); o += wires;
  const wood = '#8a5a36', H1 = HOLE * 100, hole = `M${-H1} 0V${-STRAIGHT * 100}A${H1} ${ARCH * 100} 0 0 1 ${H1} ${-STRAIGHT * 100}V0Z`, slats = d => Array.from({ length: 4 }, (_, i) => `<path d="M${d * (131 + i * 21)} ${-i * -3 - 2}V${-186 + i * 5}h${d * 20}V${-i * -3 + 1}Z" fill="${i % 2 ? '#3d5a68' : '#4f6f7c'}"/>`).join('') + [30, 140].map(y => `<path d="M${d * 131} ${-y}h${d * 84}v-9h${d * -84}Z" fill="#36505d"/>`).join('');
  const room = `<path d="M-1200 -1200H1200V1200H-1200Z${hole}" fill="${u('wall')}" fill-rule="evenodd"/><path d="${hole}" fill="none" stroke="#5a3b27" stroke-width="22"/><path d="${hole}" fill="none" stroke="${wood}" stroke-width="12"/><path d="${hole}" fill="none" stroke="#d99a58" stroke-width="2.4" opacity=".8"/>${slats(-1)}${slats(1)}<rect x="-160" y="-6" width="320" height="24" rx="3" fill="${u('sill')}"/><rect x="-160" y="16" width="320" height="8" fill="#3a2417"/><path d="M-115 24v34l22-34ZM115 24v34l-22-34Z" fill="#4b2f1d"/><path d="M-70 -262v18" stroke="#2b2b30" stroke-width="3"/>${[[-64, 52], [47, 17], [84, 17]].map(([x, w]) => `<ellipse cx="${x}" cy="0" rx="${w}" ry="4" fill="#2a160b" opacity=".6"/>`).join('')}${pic(pictureOf(P.kettle(), { height: 120, turn: 0.25, id: 'ok' }), -0.66, 0, 1.25)}${pic(pictureOf(P.mug('#e2dac6'), { height: 60, turn: -0.4, id: 'om' }), 0.46, 0, 1.35)}${pic(pictureOf(P.mug('#b8573d'), { height: 60, turn: 0.5, id: 'on' }), 0.83, 0, 1.35)}<g fill="none" stroke="#f1e3c2" stroke-linecap="round" opacity=".34"><path stroke-width="7" d="M-26 -58q14-16 2-32t6-34"/><path stroke-width="4" d="M46 -30q8-9 0-18t4-18M83 -30q8-9 0-18t4-18"/></g>${pic(pictureOf(P.lantern(1.5), { height: 110, turn: 0.2, id: 'ol' }), -0.7, 2.44)}<circle class="mine" cx="-70" cy="-212" r="70" fill="${u('glow')}"/>`;
  const SIZE = F / (cam[2] - HER[2]) / 100, hx = (HANG[0] - HER[0]) * 100, px = (postX(HER[2]) - HER[0]) * 100, her = `<g transform="translate(${pt(pr(...HER))}) scale(${SIZE.toFixed(4)})"><circle cx="${N(hx)}" cy="-140" r="150" fill="${u('soft')}"/><path d="M${N(px)} -172q14-12 ${N(hx - px)} 8" stroke="#5d6f80" stroke-width="4" fill="none"/><ellipse rx="42" ry="7" fill="#02060c" opacity=".55"/>${pic(pictureOf(P.lantern(1.3), { height: 80, turn: 0.2, id: 'oh' }), hx / 100, 1.64)}<circle cx="${N(hx)}" cy="-138" r="44" fill="${u('glow')}" opacity=".8"/>${pic(portrait('vahida', { height: 260, turn: 0.32, lamp: [-0.9, 1.7, 2.4], power: 5, color: '#ffdcae' }), 0, 0)}</g>`;
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:#101f30;user-select:none;-webkit-user-select:none';
  const stop = (a, c, op = 1) => `<stop offset="${a}" stop-color="${c}" stop-opacity="${op}"/>`;
  box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" style="display:block"><defs><linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1">${stop(0, '#050a14') + stop(0.55, '#1c3449') + stop(1, '#27475f')}</linearGradient><linearGradient id="${id}ground" x1="0" y1="0" x2="0" y2="1">${stop(0, '#233c4c') + stop(0.12, '#152634') + stop(1, '#0d1826')}</linearGradient><radialGradient id="${id}glow">${stop(0, '#ffe3ab') + stop(0.08, '#ffc25c', 0.8) + stop(0.35, '#ff9d3c', 0.26) + stop(1, '#ff8a2c', 0)}</radialGradient><radialGradient id="${id}soft">${stop(0, '#ff9d3c', 0.5) + stop(0.5, '#d8772c', 0.16) + stop(1, '#d8772c', 0)}</radialGradient><radialGradient id="${id}fog">${stop(0, '#5a7c94', 0.6) + stop(1, '#48657c', 0)}</radialGradient><radialGradient id="${id}dark" cx=".38" cy=".3">${stop(0, '#a8a89c') + stop(0.4, '#6d6f69') + stop(1, '#3b3f42')}</radialGradient><linearGradient id="${id}veil" gradientUnits="userSpaceOnUse" x1="0" y1="-420" x2="0" y2="420">${stop(0, '#0a1523', 0.2) + stop(0.42, '#29465c') + stop(0.62, '#22394c') + stop(1, '#0d1826', 0.96)}</linearGradient><linearGradient id="${id}rail" x1="0" y1="0" x2="0" y2="1">${stop(0, '#ffbe66') + stop(0.16, '#b98f63') + stop(0.6, '#8fa4b5') + stop(1, '#6b8093')}</linearGradient><radialGradient id="${id}wall" gradientUnits="userSpaceOnUse" cx="-50" cy="-190" r="520">${stop(0, '#b07a55') + stop(0.4, '#7d543f') + stop(1, '#33241f')}</radialGradient><linearGradient id="${id}sill" x1="0" y1="0" x2="0" y2="1">${stop(0, '#c98a4e') + stop(0.5, '#8a5a36') + stop(1, '#5f3c23')}</linearGradient></defs>
<rect class="sky" fill="${u('sky')}"/><g class="out">${o}<g class="her">${her}</g><rect class="veil" x="-3000" y="-3000" width="6000" height="6000" fill="${u('veil')}"/><circle class="soft" r="150" fill="${u('soft')}"/><circle class="light" r="30" fill="${u('glow')}"/><ellipse class="wet" cx="8" cy="${hz + 40}" rx="16" ry="62" fill="${u('soft')}"/><ellipse cx="-60" cy="${hz - 10}" rx="330" ry="30" fill="${u('fog')}" opacity=".55"/></g><g class="room">${room}</g></svg>`;
  host.append(box); const svg = box.firstChild, $ = c => svg.querySelector('.' + c), WIN = [4, 151], POSE = { light: [0.62, 2.7, 0, 0, 0.86, 0], window: [0.42, 1, 1, 0, 0.3, 0], line: [1, 3, 0, 0, 0.02, 0], choose: [1.34, 3, 0, 1, 0.02, -84] };   // outside, room, room seen, Vahida seen, fog, higher
  let W = 1, H = 1, ins = { top: 0, right: 0, bottom: 0, left: 0 }, now = [...POSE.light], scene = 'light', far = 0, near = 0, wait = false, raf = 0, jobs = new Set();
  const where = p => { const w = W - ins.left - ins.right, h = H - ins.top - ins.bottom, k = Math.min(w / 324, h / 342), cy = ins.top + h / 2 + (132 - WIN[1]) * k * (0.4 + 0.6 * Math.min(1, p[2])) + p[5] * k; return { k, x: ins.left + w / 2, y: cy }; };
  const foot = pr(...HER), herAt = (p, w) => [w.x + foot[0] * w.k * p[0], w.y + foot[1] * w.k * p[0]];
  const draw = () => { const p = now, w = where(p); const s = $('sky'); s.setAttribute('width', W); s.setAttribute('height', Math.max(1, w.y + hz * w.k * p[0] + 4)); $('out').setAttribute('transform', `translate(${N(w.x)} ${N(w.y)}) scale(${(w.k * p[0]).toFixed(4)})`); const r = $('room'); r.style.display = p[2] > 0.01 ? '' : 'none'; r.style.opacity = p[2]; r.setAttribute('transform', `translate(${N(w.x)} ${N(w.y)}) scale(${(w.k * p[1]).toFixed(4)}) translate(${-WIN[0]} ${WIN[1]})`);
    const g = $('her'); g.style.display = p[3] > 0.01 ? '' : 'none'; g.style.opacity = p[3]; $('veil').style.opacity = p[4];
    const v = far > 0 ? 0.55 + far * 0.9 : 1; $('light').setAttribute('r', N(44 / Math.sqrt(p[0]) * (0.86 + 0.5 * far + (wait ? 0.12 : 0)))); $('light').style.opacity = Math.min(1, v); $('soft').style.opacity = Math.min(1, 0.7 * v); $('soft').setAttribute('r', N(150 + 60 * far)); $('wet').style.opacity = 0.6 * v; $('mine').style.opacity = Math.min(1, 0.7 + near); $('mine').setAttribute('r', N(70 + 40 * near)); };
  const tick = () => { raf = 0; for (const j of [...jobs]) if (!j()) jobs.delete(j); draw(); if (jobs.size) raf = requestAnimationFrame(tick); }, run = j => { jobs.add(j); raf ||= requestAnimationFrame(tick); };
  return {
    size(w, h, i) { W = w; H = h; ins = i; svg.setAttribute('viewBox', `0 0 ${w} ${h}`); draw(); }, shine(f, n, w) { far = f; near = n; wait = w; draw(); }, run,
    go(from, to, ms) { scene = to; const a = [...now], b = POSE[to]; if (!ms) { now = [...b]; draw(); return Promise.resolve(); } const t0 = performance.now(), len = ms * 0.6; return new Promise(done => run(() => { const k = Math.min(1, (performance.now() - t0) / len), e = ease.smooth(k); now = b.map((v, i) => (i < 2 ? a[i] * (v / a[i]) ** e : i === 2 ? (v ? Math.max(0, e * 1.6 - 0.6) : Math.max(0, a[i] * (1 - e * 1.7))) : a[i] + (v - a[i]) * e)); if (k === 1) { now = [...b]; done(); return false; } return true; })); },
    at(name) { const p = POSE[scene], w = where(p); if (name === 'light') return [w.x, w.y]; if (name === 'vahida' && scene === 'choose') { const a = herAt(p, w); return [a[0], a[1] - 178 * SIZE * w.k * p[0]]; } return null; },
    dispose() { cancelAnimationFrame(raf); jobs.clear(); box.remove(); },
  };
}
