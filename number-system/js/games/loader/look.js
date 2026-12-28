// Night Loader as a picture: one interface, two drawings (3D and flat). Both draw a LoaderSim.
// We look at the lorry from straight in front and a little from above, so that a slab shows its hundred and still can be counted from its edge.
import { makeStage } from '../../stage.js';
import { C, mix } from '../../models/shape.js';
import * as P from '../../models/props.js';
import * as M from '../../models/loader.js';
import { pictureOf, loadMarks } from '../../models/portrait.js';

const CY = 3.9, HALF = 11.7, ROPE = '#8a452c', TURN = 3.7, gateOf = L => L.left - 20;
// the part that must be seen, in cubes. Where there is height to spare, most of it goes to the night above: the lorry stays near the thumb
const fitBox = (x0, x1, high, fw, fh) => { const u = Math.min(fw / (x1 - x0), fh / high), spare = Math.max(0, fh / u - high); return [x0, CY - HALF - spare * 0.22, x1, CY - HALF + high + spare * 0.78]; };
const boxOf = (L, w, h) => fitBox(L.left - 0.35, L.right + 0.35, HALF * 2, w, h), AWAY = (L, w, h) => fitBox(L.left - 21.5, L.right + 1, HALF * 2 + 4, w, h);                                             // at Go the picture steps back: the whole lorry
const hexOf = c => (typeof c === 'string' ? c : '#' + c.map(v => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join(''));
const hot = t => 0.62 + 0.38 * Math.sin(t * 4.4);
// a point of the lorry after it has sunk, tilted and rolled
const ride = (sim, [x, y, z]) => { const a = sim.bank.at * 0.05, c = Math.cos(a), s = Math.sin(a); return [x * c - (y + 4) * s + sim.x, x * s + (y + 4) * c - 4 + sim.bed.at * 0.06, z]; };
const loose = p => p.own || (p.m && !p.on && !p.m.fall) || (p.r[2] !== 0);
const wheelsOf = L => [L.left - 4.6, L.x[L.first + 1] - 0.25, L.right - 4.8];
const seen = p => p.p[1] < 24;

export async function look3d(host, { L }) {
  const GATE = gateOf(L), S = await makeStage(host); if (!S) return null; S.canvas.style.touchAction = 'none';
  S.air({ near: 16, far: 60, amount: 0.9, deep: [M.GROUND - 1, M.GROUND - 7], horizon: 0.5, spread: 0.8, up: '#8297ad', down: '#2c3545', moon: '#5f7d9a', moonFrom: [-0.4, 0.75, 0.5], top: '#060d19', mid: '#1d364b', vignette: 0.5 });
  const m = (s, o = {}) => S.mesh(s, o), car = S.group([0, 0, 0]), on = o => ({ parent: car, ...o });
  m(M.yard()); m(M.tray(L), on()); m(M.cab(L), on()); const lid = m(M.lid(L), on({ at: [0, M.HIGH, -M.DEEP - 0.6] })), wheels = m(M.wheel(), { count: 3 }), box = m(M.hoist());
  const pieces = M.PIECE.map((f, k) => m(f(), { count: [2, 11, 12, 34][k] })), straps = [0, 1, 2].map(k => m(M.strap(k), { count: [2, 11, 12][k] })), sockets = m(M.socket(), { count: 11 }), scraps = m(M.scrap(), { count: 8 }), bits = m(M.bit(), { count: 48 });
  const LAMP = [L.left + 9.6, 18.4, 3.5], lan = m(P.lantern(9), { at: LAMP }); m(M.cord(), { at: LAMP }); S.halo({ parent: lan, at: [0, -1.75, 0.4], size: 11, color: '#ffb155', power: 0.75, core: 0.8 });
  const post = m(M.post(), { at: [GATE + 2, 12, 2] }); m(P.lantern(9), { parent: post, at: [2, 2.6, 0] }); const glow = S.halo({ parent: post, at: [2, 0.8, 0.5], size: 16, power: 0, core: 1 }), pool = S.halo({ at: [GATE + 4, 0, 4], size: 46, color: '#ff9f3d', power: 0, core: 0 });
  S.lamp(0, { at: [L.left + 5, 16, 13], power: 2.1, reach: 46 }); S.lamp(1, { at: [L.right - 1, 9, 24], color: '#ffe2c0', power: 0.75, reach: 50 }); S.lamp(2, { at: [0, 8, 2], color: '#ffc26e', power: 0.5, reach: 20 }); S.lamp(3, { at: [16, 20, -18], color: '#5d8bb0', power: 0.7, reach: 40 }); S.lamp(4, { power: 0, reach: 40, at: [GATE + 5, 10, 8] }); S.lamp(5, { at: [0, 5, 6], power: 0, reach: 16 });
  S.shade({ parent: car, at: [-2, M.GROUND + 0.05, -3], size: [L.right - L.left + 6, 15], power: 0.75 }); S.mist({ at: [-9, -1, -17], size: [46, 14], power: 0.4 }); S.mist({ at: [14, 0, -19], size: [44, 13], power: 0.34, seed: 4 });
  const flash = S.halo({ power: 0, size: 14, color: '#ffd38a', core: 0 }), here = S.halo({ power: 0, size: 12, color: '#ffb648', core: 0 }), beam = S.beam({ at: [0, 0, 0], to: [-1, 0, 0], size: [1.5, 9], color: '#ffd38a', power: 0, end: 0 });
  const plates = [null, null, null, null], WHEEL = wheelsOf(L); let far = false; const shot = () => { const r = S.free(); return { box: (far ? AWAY : boxOf)(L, r.w, r.h), z: 0, fov: 18, yaw: 0, pitch: far ? 0.2 : L.pitch }; }; S.look(shot());
  return {
    three: true, get scale() { return S.scale; }, size(w, h, ins) { S.inset(ins); S.look(shot()); }, run: f => S.frame(f), redraw: S.redraw, lost(f) { S.onLost = f; }, dispose: S.dispose,
    toPage(x, y, z = 0) { const p = S.project([x, y, z]); return [p.x, p.y]; }, toWorld(px, py) { const p = S.ground({ clientX: px, clientY: py }, 0); return [p.x, p.y]; },
    away: (v, ms) => { far = v; return S.look(shot(), ms); },
    draw(sim, { point = -1, t = 0 }) {
      const n = [0, 0, 0, 0], q = [0, 0, 0]; car.position.set(sim.x + 4 * Math.sin(sim.bank.at * 0.05), sim.bed.at * 0.06, 0); car.rotation.z = sim.bank.at * 0.05;
      for (const p of sim.pieces) {
        if (!seen(p)) continue; const free = loose(p) || sim.hold.includes(p) || !p.on, at = free ? p.p : ride(sim, p.p), k = p.grow.at, e = p.sq.at, z = [k * (1 - e * 0.35), k * (1 + e * 0.6), k * (1 - e * 0.35)], r = [p.r[0], p.r[1], p.r[2] + (p.own ? sim.sway.at * 0.05 + sim.tip.at : 0)], i = n[p.kind]++;
        pieces[p.kind].put(i, at, r, z); if (p.kind < 3) { straps[p.kind].put(i, at, r, z); straps[p.kind].dye(i, p.made ? C.teal : ROPE); q[p.kind]++; }
      }
      pieces.forEach((x, k) => { x.count = n[k]; }); straps.forEach((x, k) => { x.count = q[k]; });
      WHEEL.forEach((x, i) => wheels.put(i, [x + sim.x, M.GROUND + M.RIM, 0.6], [0, 0, -sim.x / M.RIM]));
      lid.rotation.x = -Math.max(0, sim.lid.at) * TURN;
      const B = sim.box; box.visible = !!B; let s = 0; if (B) { const a = sim.sway.at * 0.05 + sim.tip.at, c = Math.cos(a), d = Math.sin(a); box.position.set(sim.boxX + 5 * d, sim.hook.at + 5 - 5 * c, 0); box.rotation.z = a; const [rods, cubes] = B.want, short = B.short; for (let i = 0; i < rods * 10 + cubes; i++) { const rod = i < rods * 10, own = rod ? [-4.5 + i, 0.95, 0.3] : [sim.berth(3, i - rods * 10)[0], sim.berth(3, 0)[1], 0.3], full = rod ? B.pieces.some(p => p.kind === 2) : i - rods * 10 < B.cubes; if (full || B.pour) continue; if (s < 11) { sockets.put(s, sim.atBox(own), [0, 0, a]); sockets.dye(s++, short ? mix('#7a5a2c', C.amber, hot(t)) : '#6f8397'); } } } sockets.count = s;
      sim.scraps.slice(0, 8).forEach((x, i) => { scraps.put(i, x.p, [0, 0, x.r], 1.15); scraps.dye(i, '#c98a5c'); }); scraps.count = Math.min(8, sim.scraps.length); sim.bits.forEach((b, i) => { bits.put(i, [b.x, b.y, b.z], [b.t * 9, b.t * 7, 0], b.big * (1 - b.t / 0.55)); bits.dye(i, '#ffd38a'); }); bits.count = sim.bits.length;
      for (let b = L.first; b < 4; b++) { const v = sim.count(b), key = `${v}`; if (plates[b]?.key === key) continue; if (plates[b]) S.remove(plates[b]); plates[b] = m(M.numberPlate(key, v > 9), on({ at: [L.x[b] + L.w[b] / 2, -1.75, 1.05] })); plates[b].key = key; }
      const f = sim.flash.at, sp = sim.spot; flash.set(f > 0.01 && sp ? { at: [sp[0], sp[1], 2], power: 0.8 * f, size: 9 + 9 * (1 - f) } : { power: 0 }); S.lamp(5, { at: sp ? [sp[0], sp[1], 6] : [0, 5, 6], power: 1.6 * Math.max(0, f), reach: 18 });
      here.set(point >= 0 ? { at: [L.x[point] + L.w[point] / 2, 5, 2.4], power: 0.2 + 0.2 * hot(t), size: [L.w[point] + 9, 17] } : { power: 0 });
      const w = sim.win.at, g = sim.lights ?? 0; glow.set({ power: 1.1 * w }); pool.set({ power: 0.5 * w }); S.lamp(4, { at: [GATE + 5, 11, 9], power: 3 * w, reach: 48 }); const hx = L.left - 9.7 + sim.x; beam.set({ at: [hx, -0.8, -1.3], to: [hx - 22, -3.4, -1], power: 0.5 * g }); S.moved();
    },
  };
}

// ---- flat ---- the same lorry as a night poster: every solid drawn as its front and its top, from the same numbers.
const D = (tag, at = {}, inner = '') => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); if (inner) e.innerHTML = inner; return e; };
const N = v => (v * 20).toFixed(1);
export async function lookFlat(host, { L }) {
  await loadMarks(); const GATE = gateOf(L), COS = Math.cos(L.pitch), SIN = Math.sin(L.pitch), svg = D('svg', { class: 'ld-flat', 'aria-hidden': 'true' }); host.append(svg); let s = 12, cx = 0, cy = 0, raf = 0, far = false, W = 1, H = 1, ins = { top: 0, right: 0, bottom: 0, left: 0 };
  const V = (y, z = 0) => -((y - CY) * COS - z * SIN), F = 'font-family="Yatra One,Mukta,sans-serif" text-anchor="middle"', rect = (x, y, w, h, fill, o = '') => `<rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${N(h)}" fill="${fill}" ${o}/>`;
  const solid = (x0, x1, y0, y1, z0, z1, front, top, o = '') => (z0 > z1 ? rect(x0, V(y1, z1), x1 - x0, V(y1, z0) - V(y1, z1), top) : '') + rect(x0, V(y1, z0), x1 - x0, V(y0, z0) - V(y1, z0), front, o);      // z0 = its front
  const defs = `<defs><linearGradient id="ls" x2="0" y2="1"><stop stop-color="#081322"/><stop offset=".62" stop-color="#1d384d"/><stop offset="1" stop-color="#16293a"/></linearGradient><radialGradient id="ll"><stop stop-color="#ffc56a" stop-opacity=".8"/><stop offset=".35" stop-color="#ffab45" stop-opacity=".28"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient><linearGradient id="lg" x2="0" y2="1"><stop stop-color="#223344"/><stop offset=".55" stop-color="#4b4a45"/><stop offset="1" stop-color="#0d1826"/></linearGradient><linearGradient id="lh" x2="0" y2="1"><stop stop-color="#ffd896"/><stop offset="1" stop-color="#f0ac52"/></linearGradient>
    <pattern id="lc" width="20" height="${20 * COS}" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="url(#lh)"/><path d="M0 0H20M0 0V20" stroke="#9a5a22" stroke-width="2.4"/></pattern><pattern id="lt" width="20" height="${20 * SIN}" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#ffe6b4"/><path d="M0 0H20M0 0V20" stroke="#b9793a" stroke-width="2"/></pattern></defs>`;
  const lan = pictureOf(P.lantern(9), { height: 150, power: 5, id: 'ld-lantern' }).toDataURL(), q = (i => () => (i = i * 16807 % 2147483647) / 2147483647)(77);
  let yard = ''; for (let c = -9; c < 9; c++) { let y = M.GROUND; const n = 2 + Math.floor(q() * 3) + (Math.abs(c) > 3 ? 1 : 0); for (let r = 0; r < n; r++) { const h = 3.9 + q() * 0.9, x = c * 6.4 + (q() - 0.5) * 0.7; yard += solid(x, x + 5.8, y, y + h, -21, -26, hexOf(mix('#31404f', '#40414a', q())), '#3a4a5b') + rect(x + 1.7, V(y + h * 0.66, -21), 2.4, 1.1, '#6d7680'); y += h; } }
  yard += rect(-80, V(M.GROUND, -30), 160, V(M.GROUND, 9) - V(M.GROUND, -30), 'url(#lg)') + rect(-80, V(M.GROUND, 9), 160, 60, '#0d1826');
  let bed = rect(L.left, V(10.5, -M.DEEP), L.right - L.left, V(0, -M.DEEP) - V(10.5, -M.DEEP), '#3a2d2a') + Array.from({ length: 7 }, (_, i) => `<path d="M${N(L.left)} ${N(V(1.32 * (i + 1), -M.DEEP))}H${N(L.right)}" stroke="#2a201f" stroke-width="2"/>`).join('') + rect(L.left, V(0, -M.DEEP), L.right - L.left, V(0, 0.5) - V(0, -M.DEEP), '#5b4030');
  let front = rect(L.left - 0.25, V(-0.1, 0.9), L.right - L.left + 0.5, 3.05, '#a34632', 'rx="6"') + [-0.05, -3.2].map(y => rect(L.left - 0.35, V(y, 0.95), L.right - L.left + 0.7, 0.28, '#e7b14c', 'rx="3"')).join('') + rect(L.right + 0.2, V(-0.9, 0.9), 0.35, 0.8, '#ff6a45', 'rx="3"');
  for (let b = L.first; b < 4; b++) { const r = L.w[b] / 2, c = L.x[b] + r; if (r > 3) for (const k of [-1, 1]) { const x = c + k * (2.05 + (r - 2.05) / 2), y = V(-1.75, 0.95); front += `<g transform="translate(${N(x)} ${N(y)})"><path d="M0 -17L17 0L0 17L-17 0z" fill="#e7b14c"/><path d="M0 -8L8 0L0 8L-8 0z" fill="#f1e3c2"/><ellipse cx="-26" rx="8" ry="5" fill="#f1e3c2"/><ellipse cx="26" rx="8" ry="5" fill="#f1e3c2"/></g>`; } }
  const walls = Array.from({ length: 5 - L.first }, (_, i) => { const b = L.first + i, x = b < 4 ? L.x[b] - M.WALL : L.right - M.WALL; return solid(x, x + M.WALL, 0, 10.5, 0.4, -M.DEEP, '#a5764b', '#7d5840'); }).join('');
  const cx0 = L.left - 8.6, cab = solid(cx0, L.left - 0.7, -3, 4.4, 0.4, -9, '#9b4331', '#7d3426', 'rx="8"') + solid(cx0 + 0.5, L.left - 0.8, 4.4, 9.6, 0.2, -9, '#ad4d38', '#7d3426', 'rx="10"') + rect(cx0 + 2.3, V(8.4, 0.2), 4, 3, '#ffd183', 'rx="6"') + rect(cx0 + 0.9, V(11.4, 0.2), 6, 1.4, '#e7b14c', 'rx="8"') + rect(cx0 - 0.2, V(4.6, 0.4), 8.2, 0.3, '#e7b14c') + `<circle cx="${N(cx0)}" cy="${N(V(-0.8, 0.4))}" r="11" fill="#ffe0a3"/>`;
  svg.innerHTML = `${defs}<rect width="100%" height="100%" fill="url(#ls)"/><g class="w"><g>${yard}</g><g class="car"><g><ellipse cx="-40" cy="${N(V(M.GROUND, -2))}" rx="${N((L.right - L.left) / 2 + 4)}" ry="60" fill="#060d16" opacity=".6"/>${cab}${bed}</g><g class="load"></g><g>${front}</g><g class="num"></g><g class="lid"></g></g><g class="whl"></g><g class="lamp"></g><g class="top"></g></g>`;
  const $ = c => svg.querySelector('.' + c), world = $('w'), car = $('car'), load = $('load'), num = $('num'), lid = $('lid'), whl = $('whl'), top = $('top'), lamp = $('lamp');
  const band = (p, x0, y0, w, h) => { const c = p.made ? C.teal : ROPE; return p.kind === 2 ? rect(x0 - 0.05, y0 + h * 0.23, w + 0.1, 0.34, c) + rect(x0 - 0.05, y0 + h * 0.71, w + 0.1, 0.34, c) : rect(x0 - 0.05, y0 + h / 2 - 0.2, w + 0.1, 0.4, c) + rect(x0 + w / 2 - 0.2, y0 - 0.05, 0.4, h + 0.1, c) + `<path transform="translate(${N(x0 + w / 2)} ${N(y0 + h / 2)})" d="M0 -13L13 0L0 13L-13 0z" fill="${c}"/>`; };
  const draw1 = p => {
    const [w0, h, d] = M.BIG[p.kind], w = p.kind === 2 ? 0.86 : w0, k = p.grow.at, e = p.sq.at, x = p.p[0], fz = p.p[2] + d / 2, y = V(p.p[1], fz), hh = h * COS, dd = d * SIN; let o = rect(-w / 2, -hh / 2 - dd, w, dd, p.kind === 3 ? '#ffe6b4' : 'url(#lt)', 'stroke="#8a4d1c" stroke-width="1"');
    o += rect(-w / 2, -hh / 2, w, hh, p.kind === 3 ? 'url(#lh)' : 'url(#lc)', 'stroke="#8a4d1c" stroke-width="1.6"') + (p.kind < 3 ? band(p, -w / 2, -hh / 2, w, hh) : ''); return `<g transform="translate(${N(x)} ${N(y)}) rotate(${(-p.turn * 57.3).toFixed(1)}) scale(${(k * (1 - e * 0.35)).toFixed(3)} ${(k * (1 + e * 0.6)).toFixed(3)})">${o}</g>`;
  };
  const place = () => { const fw = Math.max(40, W - ins.left - ins.right), fh = Math.max(40, H - ins.top - ins.bottom), [x0, y0, x1, y1] = (far ? AWAY : boxOf)(L, fw, fh); s = Math.min(fw / (x1 - x0), fh / (y1 - y0)); cx = ins.left + fw / 2 - (x0 + x1) / 2 * s; cy = ins.top + fh / 2 + ((y0 + y1) / 2 - CY) * s; world.setAttribute('transform', `translate(${cx} ${cy}) scale(${s / 20})`); };
  return {
    three: false, get scale() { return s; }, redraw() {}, lost() {}, size(w, h, i) { W = w; H = h; ins = i; place(); }, away(v) { far = v; place(); return Promise.resolve(); },
    run(step) { let last = 0; const tick = now => { raf = 0; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (step(dt)) raf = requestAnimationFrame(tick); }; if (!raf) raf = requestAnimationFrame(tick); },
    toPage(x, y, z = 0) { const r = host.getBoundingClientRect(); return [r.left + cx + x * s, r.top + cy + V(y, z) * s]; }, toWorld(px, py) { const r = host.getBoundingClientRect(); return [(px - r.left - cx) / s, CY - (py - r.top - cy) / s / COS]; },
    dispose() { cancelAnimationFrame(raf); svg.remove(); },
    draw(sim, { point = -1, t = 0 }) {
      const inside = [], out = []; for (const p of sim.pieces) if (seen(p)) { p.turn = p.r[2] + (p.own ? sim.sway.at * 0.05 + sim.tip.at : 0); (p.own || sim.hold.includes(p) || !p.on ? out : inside).push(p); }
      const deep = (a, b) => a.p[2] - b.p[2]; load.innerHTML = [...inside].sort(deep).map(draw1).join('') + walls; car.setAttribute('transform', `translate(${N(sim.x)} ${N(-sim.bed.at * 0.06)}) rotate(${(-sim.bank.at * 2.9).toFixed(2)})`);
      let n = ''; for (let b = L.first; b < 4; b++) { const v = sim.count(b), c = L.x[b] + L.w[b] / 2, y = V(-1.75, 1), h = v > 9; n += rect(c - 1.75, y - 1.2, 3.5, 2.4, h ? C.amber : '#f1e3c2', 'rx="6"') + `<text x="${N(c)}" y="${N(y + 0.78)}" ${F} font-size="${h ? 41 : 46}" fill="${C.ink}">${v}</text>`; } if (num.k !== n) num.innerHTML = num.k = n;
      const a = Math.max(0, sim.lid.at) * TURN, D2 = M.DEEP + 1, fy = M.HIGH + Math.sin(a) * D2, fz = -M.DEEP - 0.6 + Math.cos(a) * D2, y0 = V(M.HIGH, -M.DEEP - 0.6), y1 = V(fy, fz), show = a < 1.6; lid.innerHTML = show ? rect(L.left, Math.min(y0, y1), L.right - L.left, Math.abs(y1 - y0), '#93402f') + [0.07, 0.5, 0.93].map(k => rect(L.left + (L.right - L.left) * k - 0.35, Math.min(y0, y1), 0.7, Math.abs(y1 - y0), '#e7b14c')).join('') + rect(L.left - 0.2, y1 - 0.3, L.right - L.left + 0.4, 0.62, '#e7b14c', 'rx="4"') : '';
      whl.innerHTML = wheelsOf(L).map(x => `<g transform="translate(${N(x + sim.x)} ${N(V(M.GROUND + M.RIM, 1))}) rotate(${(sim.x / M.RIM * 57.3).toFixed(1)})"><circle r="37" fill="#1a222c"/><circle r="25" fill="#e7b14c"/><circle r="19" fill="#8f3d2c"/>${[0, 60, 120].map(d => `<path d="M-19 0H19" stroke="#f1e3c2" stroke-width="3" transform="rotate(${d})"/>`).join('')}<circle r="7" fill="#f1e3c2"/></g>`).join('');
      const w = sim.win.at, lx = GATE + 4; lamp.innerHTML = `<circle cx="${N(L.left + 9.6)}" cy="${N(V(16, 3))}" r="230" fill="url(#ll)"/><path d="M${N(L.left + 9.6)} -1600V${N(V(17.4, 3))}" stroke="#6b5434" stroke-width="3"/><image href="${lan}" x="${N(L.left + 9.6 - 1.2)}" y="${N(V(17.5, 3))}" width="48" height="60"/><path d="M${N(lx - 2)} ${N(V(M.GROUND, 0))}V${N(V(13, 0))}q0 -30 40 -30" fill="none" stroke="#3b4957" stroke-width="10"/><image href="${lan}" x="${N(lx - 1.2)}" y="${N(V(14.6, 0))}" width="48" height="60" opacity="${0.4 + 0.6 * Math.min(1, w)}"/>${w > 0.01 ? `<circle cx="${N(lx)}" cy="${N(V(12.8, 0))}" r="${560 * w}" fill="url(#ll)"/>` : ''}`;
      let o = sim.scraps.map(x => `<g transform="translate(${N(x.p[0])} ${N(V(x.p[1], x.p[2]))}) rotate(${(-x.r * 57.3).toFixed(0)})"><path d="M-20 0C-18 -20 8 -20 6 0M0 -2C6 -14 22 -10 20 2" fill="none" stroke="#c98a5c" stroke-width="5"/></g>`).join('');
      if (sim.lights) o += `<path d="M${N(cx0 + sim.x)} ${N(V(-0.8, 0.4))}L${N(cx0 - 24 + sim.x)} ${N(V(-0.6, 0))}V${N(V(-7, 0))}z" fill="#ffd38a" opacity="${0.16 * sim.lights}"/>`;
      const B = sim.box; if (B) {
        const y = sim.hook.at, an = sim.sway.at * 0.05 + sim.tip.at, bx = sim.boxX; let g = `<path d="M0 ${N(-5)}V-1600M${N(-5.4)} ${N(-2.4)}L0 ${N(-5)}L${N(5.4)} ${N(-2.4)}" fill="none" stroke="${C.rope}" stroke-width="4"/>` + rect(-5.6, -2.5, 11.2, 2.5, '#22303f') + rect(-5.6, -0.5, 11.2, 0.55, '#a4744a', 'rx="3"') + rect(-5.7, -2.6, 0.4, 2.6, '#8c613f') + rect(5.3, -2.6, 0.4, 2.6, '#8c613f'); const [rods, cubes] = B.want;
        if (!B.pour) for (let i = 0; i < rods * 10 + cubes; i++) { const rod = i < rods * 10; if (rod ? B.pieces.some(p => p.kind === 2) : i - rods * 10 < B.cubes) continue; const own = rod ? [-4.5 + i, 0.95] : [-4.5 + i - rods * 10, sim.berth(3, 0)[1]]; g += rect(own[0] - 0.43, -own[1] * COS - 0.43, 0.86, 0.86, 'none', `stroke="${B.short ? hexOf(mix('#7a5a2c', C.amber, hot(t))) : '#6f8397'}" stroke-width="2.4"`); }
        const c = Math.cos(an), d = Math.sin(an); o += `<g transform="translate(${N(bx + 5 * d)} ${N(V(y + 5 - 5 * c, 0))}) rotate(${(-an * 57.3).toFixed(1)})">${g}</g>`;
      }
      o += out.sort(deep).map(draw1).join(''); for (const b of sim.bits) o += `<circle cx="${N(b.x)}" cy="${N(V(b.y, b.z))}" r="${(5 * b.big * (1 - b.t / 0.55)).toFixed(1)}" fill="#ffd38a"/>`;
      if (sim.flash.at > 0.01 && sim.spot) o += `<circle cx="${N(sim.spot[0])}" cy="${N(V(sim.spot[1], 1))}" r="${(120 + 160 * (1 - sim.flash.at)).toFixed(0)}" fill="url(#ll)" opacity="${sim.flash.at.toFixed(2)}"/>`;
      if (point >= 0) o += rect(L.x[point] - 0.15, V(10.6, 0.4), L.w[point] + 0.3, V(0, 0.4) - V(10.6, 0.4), 'none', `rx="8" stroke="${C.amber}" stroke-width="6" opacity="${(0.4 + 0.6 * hot(t)).toFixed(2)}"`); top.innerHTML = o;
    },
  };
}

