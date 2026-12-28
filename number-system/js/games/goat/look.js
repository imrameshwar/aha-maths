// Goat Bridge as a picture: one interface, two drawings (3D and flat). Both draw a GoatSim. 1 unit = 1 metre.
import { makeStage } from '../../stage.js';
import { C, mix, dim, chance } from '../../models/shape.js';
import * as P from '../../models/props.js';
import * as B from '../../models/bridge.js';
import { makeFigure, people, poseOf } from '../../models/people.js';
import { portrait, pictureOf, loadMarks } from '../../models/portrait.js';
import { ISLAND, SIZE, POSE, T } from './sim.js';

const COLD = '#7f93a6';
// where a plank stands: its left upper corner, its slope, and how much it is stretched so that its shadow on the ground stays exact
function stand(sim, p) {
  const G = sim.gaps[p.g], x = p.x.at;
  if (p.phase === 'on') { const a = Math.atan(G.tilt.at); return { x, y: (x - G.x) * G.tilt.at + G.dip.at * 0.6, a, k: 1 / Math.cos(a), s: 1 }; }
  const s = p.size, c = Math.cos(p.r), n = Math.sin(p.r), l = -p.len / 2 * s, h = T / 2 * s, cx = x + p.len / 2, cy = p.y - T / 2; return { x: cx + l * c - h * n, y: cy + l * n + h * c, a: p.r, k: s, s };
}
// saw lines of one plank: [distance, strength]
function lines(sim, p, group) {
  if (p.phase === 'bit') return []; const { c, left } = sim.divide(p), o = []; for (let k = 1; k / c < p.len - 0.0015; k++) o.push([k / c, group ? (k % group ? 0.4 : 1) : 1]); return o;
}
const railY = B.RAIL.top - B.RAIL.high / 2;

export async function look3d(host, sim) {
  const S = await makeStage(host); if (!S) return null; S.canvas.style.touchAction = 'none';
  S.air({ near: 1.2, far: 26, amount: 0.96, deep: [-0.6, -1.5], horizon: 0.5, spread: 0.72, up: '#8fa6bd', down: '#2c3a4e', moon: '#7c9ab8', moonFrom: [-0.5, 0.7, 0.7], top: '#060d19', mid: '#234055' });
  const one = sim.gaps.length, wall = (w, x, seed) => S.mesh(B.wall(w, seed), { at: [x, 0, 0] }); wall(3.6, -3.6, 3); wall(3.6, sim.last, 9); for (let i = 1; i < one; i++) wall(ISLAND, sim.gaps[i - 1].end, 5);
  S.mesh(B.valley()); const rails = S.mesh(B.frame(), { count: one }), post = S.mesh(B.post(), { at: [sim.last, 0, -0.34] }), lan = S.mesh(P.lantern(0.62), { at: [sim.last, 1.03, -0.34] });
  const planks = S.mesh(B.plank(), { count: 26 }), kerfs = S.mesh(B.kerf(), { count: 330 }), bolts = S.mesh(B.bolt(), { count: 260 }), holes = S.mesh(B.hole(), { count: 121 * one }), bits = S.mesh(B.chip(), { count: 60 });
  const saw = S.mesh(B.saw()), home = S.mesh(P.lantern(0.62), { at: [-0.66, 0.31 * 0.62, 0.02] }); saw.visible = false;
  const G = people('baaki'), body = S.group([0, 0, 0]), goat = S.mesh(G.shape, { rig: G.rig, parent: body }); body.scale.setScalar(SIZE);
  const pakka = makeFigure(S, 'pakka', { at: [sim.last + 0.44, 0, -0.16], k: 0.5, rot: [0, -0.62, 0], seed: 2 });
  const under = [0.26, -0.27].map(x => ({ x, card: S.shade({ parent: body, at: [x, 0.02, 0], size: [0.56, 0.5], power: 0.8 }) }));   // one shadow under each pair of feet S.shade({ parent: pakka.group, at: [0, 0.024, 0], size: [0.84, 0.6], power: 0.8 });
  S.lamp(0, { at: [-0.62, 0.62, 0.85], power: 1.45, reach: 2.9 }); S.lamp(1, { at: [0.45, 1.15, 1.7], color: '#ffdcb0', power: 0.95, reach: 4.4 }); S.lamp(2, { at: [sim.last + 0.05, 0.86, 0.12], power: 0, reach: 3 }); S.lamp(3, { at: [2.4, 2.4, 2], color: '#6d9cc4', power: 0.35, reach: 9 }); S.lamp(4, { power: 0, reach: 1 });
  S.halo({ parent: home, at: [0, -0.12, 0.1], size: 0.85, color: '#ffb155', power: 0.6, core: 0.9 });
  const glow = S.halo({ at: [sim.last, 0.91, -0.2], size: 1.7, color: '#ffb155', power: 0.05, core: 1 }), flood = S.halo({ at: [sim.last - 0.1, 0.55, 0.3], size: 4.4, color: '#ff9f3d', power: 0, core: 0 }), here = S.halo({ power: 0, size: 0.8, core: 0 }), step = S.halo({ power: 0, size: 0.5, core: 0.2 });
  for (const [x, y, z, w, h, k] of [[0.3, -0.55, -0.5, 3.4, 0.6, 0.75], [1.4, -0.35, -2.5, 6, 0.8, 0.5], [-0.8, 0.1, -6, 9, 1.2, 0.45]]) S.mist({ at: [x, y, z], size: [w, h], power: k, seed: x + 3, color: '#3a5a72' });
  const streak = S.halo({ at: [sim.last * 0.5, -0.62, -3], size: [0.5, 2.4], color: '#ffb155', power: 0, core: 0 }); S.halo({ at: [0.42, -0.35, -5], size: [0.9, 1.6], color: '#9fc4dd', power: 0.16, core: 0 });
  const rings = Array.from({ length: 2 }, () => S.halo({ power: 0, size: 0.4, color: '#a9cfe0', core: 0 })); let clock = 0; S.idle(t => { clock = t; pose(sim); });
  const pose = s => { const g = s.goat, p = { ...g.pose, neck: g.pose.neck.map((v, i) => v + (i === 2 ? g.gaze.at * 0.55 : 0)), head: g.pose.head.map((v, i) => v + (i === 2 ? g.gaze.at * 0.45 : 0)), body: g.pose.body.map((v, i) => v + (i === 2 ? g.lean * 0.85 : 0)) }; goat.pose(poseOf(G, p, s.calm ? 0.4 : clock)); };
  return {
    three: true, get scale() { return S.scale; }, size(w, h, ins) { S.inset(ins); }, run: f => S.frame(f), redraw: S.redraw,
    toPage(x, y) { const p = S.project([x, y, B.FRONT]); return [p.x, p.y]; }, toWorld(px, py) { const p = S.ground({ clientX: px, clientY: py }, B.FRONT); return [p.x, p.y]; },
    react(m) { return pakka.play(m); }, lost(f) { S.onLost = f; }, dispose: S.dispose,
    draw(s, { hint, t, group } = {}) {
      S.look({ box: s.box, z: B.FRONT, yaw: 0, pitch: 0.1, fov: 18 }); let ip = 0, ik = 0, ib = 0, ih = 0;
      for (const p of s.planks) {
        if (ip > 24) break; const q = stand(s, p), wood = B.WOOD[p.col % 6], d = s.divide(p), cold = p.phase === 'bit' ? 0 : p.cold.at, left = cold > 0.02 ? d.left : 0, z = p.phase === 'on' ? 0 : p.phase === 'bit' ? 0.12 : 0.16, c = Math.cos(q.a), n = Math.sin(q.a), at = (m, w = 0) => [q.x + (c * m + n * w) * q.k, q.y + (n * m - c * w) * q.k, z];
        const warm = p.len - left, sy = [1, q.s, q.s], hot = 1 + 0.35 * p.hit; if (warm > 0.0015) { planks.put(ip, [q.x, q.y, z], [0, 0, q.a], [warm * q.k, sy[1], sy[2]]); planks.dye(ip++, dim(wood, hot).map((v, i) => v * [1, 1, 1][i])); }
        if (left) { planks.put(ip, at(warm), [0, 0, q.a - cold * Math.min(0.2, 0.016 / left)], [left * q.k, sy[1] * 0.985, sy[2]]); planks.dye(ip++, mix(wood, COLD, 0.72 * cold)); }
        const G2 = s.gaps[p.g], hotline = 1 + 2.4 * G2.spark; for (const [m, w] of lines(s, p, group)) { if (ik > 328) break; kerfs.put(ik, at(m), [0, 0, q.a], [(d.c > 50 ? 0.45 : 1) * (0.35 + 0.65 * w), q.s, q.s]); kerfs.dye(ik++, [hotline, 1 + 1.3 * G2.spark, 1 + 0.5 * G2.spark]); }
        for (const b of p.bolts) { if (ib > 258) break; const e = b.pop && b.k >= 0.99 ? b.pop : 0, m = at(b.x, T * 0.43); bolts.put(ib++, [m[0], m[1] - e * e * 0.35, B.FRONT + z + 0.004 + (1 - b.k) * 0.55 + e * 0.3], [0, 0, (1 - b.k) * 9 + e * 5], [b.r * (1 + 0.8 * (1 - b.k)), b.r * (1 + 0.8 * (1 - b.k)), 1]); }
      }
      s.gaps.forEach((g, i) => { const y = g.dip.at * 0.6, c = g.cut.at; rails.put(i, [g.x, y, 0]); rails.dye(i, dim('#ffffff', 0.55 + 0.45 * g.on.at)); const r = Math.min(0.0225, 0.36 / c); for (let k = 0; k <= Math.floor(c + 0.02); k++) { const w = group && k % group ? 0.5 : 1; holes.put(ih, [g.x + Math.min(1, k / c), y + railY, B.FRONT + 0.0075], [0, 0, 0], [r * w, r * w, 1]); holes.dye(ih++, [(0.5 + 0.5 * g.on.at) * w * (1 + g.spark), (0.5 + 0.5 * g.on.at) * w * (1 + 0.6 * g.spark), 0.5 * w + 0.5 * g.on.at]); } });
      planks.count = ip; kerfs.count = ik; bolts.count = ib; holes.count = ih; bits.count = s.bits.length; s.bits.forEach((b, i) => { bits.put(i, [b.x, b.y, b.z], [b.r, b.r * 1.3, b.r], b.s); bits.dye(i, b.col); });
      saw.visible = !!s.saw; if (s.saw) { const k = s.saw.k; saw.position.set(s.saw.x - 0.15 + Math.sin(k * Math.PI * 7) * 0.09, 0.012 - T * k * 0.95, B.FRONT + 0.03); saw.rotation.set(0, 0, 0.05 * Math.sin(k * 20)); }
      body.position.set(s.goat.x, s.goat.y + s.goat.hop, 0); body.rotation.y = s.goat.turn.at; pose(s); pakka.group.position.x = s.pakka.at; pakka.group.position.y = Math.abs(Math.sin(s.pakka.at * 22)) * Math.min(0.03, Math.abs(s.pakka.v) * 0.03); S.moved(); 
      for (const { x, card } of under) { const at = s.goat.x + x * SIZE, air = s.gaps.some((G, i) => at > G.x + s.length(i) + 0.02 && at < G.end); card.set({ at: [x, 0.02 + (s.ground(at) - s.goat.y - s.goat.hop) / SIZE, 0], power: air ? 0 : 0.8 - s.goat.hop * 8 }); }   // none over the empty gap
      S.lamp(4, { at: [s.goat.x + 0.25, 0.95, 1.15], color: '#ffdcb0', power: 0.75, reach: 1.9 }); const w = s.lamp.at; S.lamp(2, { power: 2.5 * w }); glow.set({ power: 0.05 + 0.9 * w, size: 0.8 + 1.5 * w }); flood.set({ power: 0.42 * w }); streak.set({ power: 0.5 * w }); lan.tone('#ffffff', 0); lan.material.uniforms.uTone.value.set(0.25 + 0.75 * w, 0.25 + 0.75 * w, 0.3 + 0.7 * w, 0);
      here.set(hint ? { at: [hint[0], hint[1], 0.4], power: 0.36 + 0.24 * Math.sin(t * 4.2) } : { power: 0 });
      rings.forEach((h, i) => { const r = s.rings[i]; h.set(r ? { at: [r.x, -0.56, 0.1], size: [0.3 + r.t * 1.1, 0.12 + r.t * 0.12], power: 0.6 * (1 - r.t / 1.1) } : { power: 0 }); });
      const l = s.lit; step.set(l ? { at: [s.gaps[l.g].x + (l.i - 0.5) / s.gaps[l.g].cut.goal, s.goat.y - 0.03, 0.24], power: 0.7 * l.k, size: 0.42 } : { power: 0 });
    },
  };
}

// ---- flat ---- the same bridge as a night poster. 1 m = 300 units, y grows downwards.
const M = 300, N = v => Math.round(v * M * 10) / 10, hex = c => (typeof c === 'string' ? c : `rgb(${c.map(v => Math.round(Math.min(1, v) * 255)).join()})`), D = (tag, at, inner = '') => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); if (inner) e.innerHTML = inner; return e; };
export async function lookFlat(host, sim) {
  await loadMarks(); const svg = D('svg', { width: '100%', height: '100%', style: 'display:block;touch-action:none;user-select:none;-webkit-user-select:none;background:#0d1826' }); host.append(svg);
  const pic = (c, x, y, k, more = '') => { const [x0, y0, x1, y1] = c.box; return `<image href="${c.toDataURL()}" x="${N(x + x0 * k)}" y="${N(-(y + y1 * k))}" width="${N((x1 - x0) * k)}" height="${N((y1 - y0) * k)}" ${more}/>`; };
  const q = chance(4), rock = (x0, x1, seed) => { const r = chance(seed); let d = '', y = 0; for (let j = 0; j < 7; j++) { const h = j ? 0.165 : T; let x = x0; while (x < x1 - 0.001) { let w = (j ? 0.29 : 0.42) * (0.7 + r() * 0.7); if (x1 - x - w < 0.13) w = x1 - x; d += `<rect x="${N(x + 0.003)}" y="${N(y + 0.003)}" width="${N(w - 0.006)}" height="${N(h - 0.006)}" rx="3" fill="${hex(mix(dim(j ? '#4c5d70' : '#8292a2', 0.82 + r() * 0.3), '#0d1826', Math.min(0.92, j * 0.15)))}"/><path d="M${N(x + 0.01)} ${N(y + 0.007)}H${N(x + w - 0.01)}" stroke="#dfeaf2" stroke-opacity="${j ? 0.1 : 0.32}" stroke-width="3"/>`; x += w; } y += h; } for (let i = 0; i < (x1 - x0) * 10; i++) { const x = x0 + 0.03 + r() * (x1 - x0 - 0.06), h = 0.03 + r() * 0.04; d += `<path d="M${N(x - 0.008)} 0L${N(x + (r() - 0.5) * 0.05)} ${N(-h)}L${N(x + 0.008)} 0" fill="${r() < 0.5 ? '#5f8a5e' : '#7f9a58'}"/>`; } return `<rect x="${N(x0)}" y="0" width="${N(x1 - x0)}" height="${N(1.3)}" fill="#0b1521"/>${d}`; };
  const hills = (h, c, s) => { const r = chance(s); let d = `M${N(-6)} ${N(1)}`; for (let x = -6; x <= 8; x += 0.35) d += `L${N(x)} ${N(-h * (0.35 + r() * 0.75))}`; return `<path d="${d}L${N(8)} ${N(1)}Z" fill="${c}"/>`; }; let back = `<rect x="${N(-6)}" y="${N(-4)}" width="${N(14)}" height="${N(4.3)}" fill="url(#gsky)"/>`; for (let i = 0; i < 70; i++) back += `<circle cx="${N(q() * 6 - 2)}" cy="${N(-0.45 - q() * 2)}" r="${1 + q() * 1.7}" fill="#cfe0ee" opacity="${(0.15 + q() * 0.6).toFixed(2)}"/>`;
  back += hills(0.62, '#1d3448', 3) + hills(0.34, '#172a3c', 8); for (let i = 0; i < 6; i++) back += `<circle cx="${N(-0.4 + i * 0.42)}" cy="${N(-0.13)}" r="4" fill="#ffc873"/>`; back += `<rect x="${N(-6)}" y="${N(-0.02)}" width="${N(14)}" height="${N(2)}" fill="url(#gsea)"/>`; for (let i = 0; i < 9; i++) back += `<path d="M${N(q() * sim.last)} ${N(0.32 + q() * 0.35)}h${N(0.05 + q() * 0.12)}" stroke="#7fa6c0" stroke-opacity=".35" stroke-width="3"/>`;
  svg.innerHTML = `<defs><linearGradient id="gsky" x2="0" y2="1"><stop offset=".45" stop-color="#070f1b"/><stop offset="1" stop-color="#2a4a60"/></linearGradient><linearGradient id="gsea" x2="0" y2="1"><stop stop-color="#1b3245"/><stop offset=".35" stop-color="#0d1826"/></linearGradient><radialGradient id="gglow"><stop stop-color="#ffb155" stop-opacity=".85"/><stop offset=".35" stop-color="#ff9f3d" stop-opacity=".28"/><stop offset="1" stop-color="#ff9f3d" stop-opacity="0"/></radialGradient><linearGradient id="gdeep" x2="0" y2="1"><stop stop-color="#0d1826" stop-opacity="0"/><stop offset="1" stop-color="#0d1826"/></linearGradient></defs>`;
  const L = sim.last, still = D('g', {}, back + rock(-4, 0, 3) + sim.gaps.slice(0, -1).map((g, i) => rock(g.end, sim.gaps[i + 1].x, 5)).join('') + rock(L, L + 4, 9)
    + `<path d="M${N(L + 0.24)} 0V${N(-1.12)}Q${N(L + 0.1)} ${N(-1.2)} ${N(L)} ${N(-1.04)}M${N(L + 0.24)} ${N(-0.92)}L${N(L + 0.11)} ${N(-1.12)}" fill="none" stroke="#59636f" stroke-width="12" stroke-linecap="round"/>` + `<circle cx="${N(-0.66)}" cy="${N(-0.12)}" r="150" fill="url(#gglow)" opacity=".75"/>` + pic(pictureOf(P.lantern(0.62), { height: 70, id: 'glan' }), -0.66, 0.19, 1));
  const lampG = D('circle', { cx: N(L), cy: N(-0.9), r: 520, fill: 'url(#gglow)' }), lan = D('g', {}, pic(pictureOf(P.lantern(0.62), { height: 70, id: 'glan' }), L, 1.03, 1)), rails = D('g', {}), woods = D('g', {}), pk = D('g', {}), go = D('g', {}), front = D('g', {}), deep = D('rect', { x: N(-6), y: N(0.32), width: N(14), height: N(0.5), fill: 'url(#gdeep)' }), low = D('rect', { x: N(-6), y: N(0.8), width: N(14), height: N(4), fill: '#0d1826' });
  svg.append(still, deep, low, lampG, lan, pk, rails, woods, go, front); let W = 1, H = 1, ins = { top: 0, right: 0, bottom: 0, left: 0 }, sc = 1, ox = 0, oy = 0, raf = 0, said = 0; const made = {};
  const pakka = (pose = {}, tag = 'rest') => { pk.innerHTML = pic(portrait('pakka', { height: 190, pose, tag, turn: -0.55 }), 0, 0, 0.5); }; pakka();
  const goatArt = (name, side) => (made[name + side] ||= pic(portrait('baaki', { height: 200, pose: POSE[name] || {}, tag: 'g' + name, turn: side ? -0.95 : -0.36 }), 0, 0, SIZE)); let shown = '';
  return {
    three: false, get scale() { return sc; }, size(w, h, i) { W = w; H = h; ins = i; }, redraw() {}, lost() {},
    run(f) { let last = 0; const tick = now => { raf = 0; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (f(dt)) raf = requestAnimationFrame(tick); }; if (!raf) raf = requestAnimationFrame(tick); },
    toPage(x, y) { const r = host.getBoundingClientRect(); return [r.left + ox + x * sc, r.top + oy - y * sc]; }, toWorld(px, py) { const r = host.getBoundingClientRect(); return [(px - r.left - ox) / sc, (oy - py + r.top) / sc]; },
    react(m) { const mv = people('pakka').moves[m]; if (!mv) return; const id = ++said, key = mv[m === 'stamp' ? 1 : 0]?.[1] || {}; pakka(key, m); setTimeout(() => id === said && host.isConnected && pakka(), 1100); }, dispose() { said = -1; cancelAnimationFrame(raf); svg.remove(); },
    draw(s, { hint, t = 0, group } = {}) {
      const [x0, y0, x1, y1] = s.box, w = W - ins.left - ins.right, h = H - ins.top - ins.bottom; sc = Math.min(w / (x1 - x0), h / (y1 - y0)); ox = ins.left + w / 2 - (x0 + x1) / 2 * sc; oy = ins.top + h / 2 + (y0 + y1) / 2 * sc; const u = M / sc; svg.setAttribute('viewBox', `${-ox * u} ${-oy * u} ${W * u} ${H * u}`);
      rails.innerHTML = s.gaps.map(g => { const c = g.cut.at, y = -railY - g.dip.at * 0.6, r = Math.min(0.0225, 0.36 / c); let o = `<g opacity="${(0.55 + 0.45 * g.on.at).toFixed(2)}"><rect x="${N(g.x - 0.022)}" y="${N(y - 0.041)}" width="${N(1.044)}" height="${N(0.082)}" rx="3" fill="#53667a"/><path d="M${N(g.x - 0.022)} ${N(y - 0.036)}h${N(1.044)}M${N(g.x - 0.022)} ${N(y + 0.037)}h${N(1.044)}" stroke="#9fb4c6" stroke-width="4"/>`; for (let k = 0; k <= Math.floor(c + 0.02); k++) { const v = group && k % group ? 0.55 : 1; o += `<circle cx="${N(g.x + Math.min(1, k / c))}" cy="${N(y)}" r="${N(r * v * 0.85)}" fill="#04080d" stroke="${g.spark > 0.3 ? '#ffe0a3' : '#dfb878'}" stroke-width="${N(r * 0.3)}" opacity="${v}"/>`; } return o + '</g>'; }).join('');
      woods.innerHTML = s.planks.map(p => { const e = stand(s, p), d = s.divide(p), cold = p.phase === 'bit' ? 0 : p.cold.at, left = cold > 0.02 ? d.left : 0, wood = B.WOOD[p.col % 6], warm = p.len - left, G2 = s.gaps[p.g]; let o = `<g transform="translate(${N(e.x)} ${N(-e.y)}) rotate(${(-e.a * 57.3).toFixed(2)}) scale(${e.k.toFixed(4)} ${e.s.toFixed(3)})">`;
        const slab = (x, l, c, a = 0) => `<g transform="translate(${N(x)} 0) rotate(${a})"><rect width="${N(l)}" height="${N(T)}" fill="${hex(c)}"/><rect width="${N(l)}" height="9" fill="#fff3dc" opacity=".55"/><rect y="${N(T * 0.55)}" width="${N(l)}" height="${N(T * 0.45)}" fill="#2a170c" opacity=".2"/></g>`; if (warm > 0.001) o += slab(0, warm, dim(wood, 1 + 0.25 * p.hit)); if (left) o += slab(warm, left, mix(wood, COLD, 0.72 * cold), 57 * cold * Math.min(0.2, 0.016 / left));
        o += `<rect width="${N(p.len)}" height="${N(T)}" fill="none" stroke="#1a0f08" stroke-width="3"/>`; for (const [m, v] of lines(s, p, group)) o += `<path d="M${N(m)} 0V${N(T)}" stroke="${G2.spark > 0.25 ? '#ffd98f' : '#2a170c'}" stroke-width="${(d.c > 50 ? 1.6 : 4.5) * v}" ${v < 1 ? 'stroke-dasharray="7 7"' : ''}/>`;
        for (const b of p.bolts) if (!b.pop) { const r = N(b.r * (1.7 - 0.7 * b.k)); o += `<g transform="translate(${N(b.x)} ${N(T * 0.43)}) rotate(${((1 - b.k) * 400).toFixed(0)})"><circle r="${r}" fill="#6d7d8b"/><path d="M${r * 0.78} 0L${r * 0.39} ${r * 0.67}H${-r * 0.39}L${-r * 0.78} 0L${-r * 0.39} ${-r * 0.67}H${r * 0.39}Z" fill="#e2b25f"/></g>`; } return o + '</g>'; }).join('');
      pk.setAttribute('transform', `translate(${N(s.pakka.at)} 0)`); const g = s.goat, side = g.turn.at < -0.7 && g.turn.at > -1.5, flip = g.turn.at < -1.5, id = g.name + side; if (id !== shown) { shown = id; go.innerHTML = goatArt(g.name, side); } go.setAttribute('transform', `translate(${N(g.x)} ${N(-g.y - g.hop)}) rotate(${(-g.lean * 48).toFixed(1)})${flip ? ' scale(-1 1)' : ''}`);
      let f = s.bits.map(b => `<rect x="${N(b.x)}" y="${N(-b.y)}" width="${N(b.s)}" height="${N(b.s * 0.7)}" fill="${b.col}" transform="rotate(${(b.r * 50).toFixed(0)} ${N(b.x)} ${N(-b.y)})"/>`).join('') + s.rings.map(r => `<ellipse cx="${N(r.x)}" cy="${N(0.56)}" rx="${N(0.1 + r.t * 0.4)}" ry="${N(0.02 + r.t * 0.05)}" fill="none" stroke="#a9cfe0" stroke-width="5" opacity="${(1 - r.t / 1.1).toFixed(2)}"/>`).join('');
      if (s.saw) { const k = s.saw.k, x = s.saw.x - 0.15 + Math.sin(k * Math.PI * 7) * 0.09; f += `<g transform="translate(${N(x)} ${N(T * k * 0.95 - 0.012)})"><path d="M-6 0H90V-14L-6 -27Z" fill="#cfdbe4"/><path d="M0 0${Array.from({ length: 13 }, () => 'l2 5 4.900-5').join('')}" fill="#fff"/><rect x="-30" y="-34" width="26" height="40" rx="6" fill="#8a4f2a"/></g>`; }
      if (hint) f += `<circle cx="${N(hint[0])}" cy="${N(-hint[1])}" r="${(44 + 7 * Math.sin(t * 4.2)).toFixed(1)}" fill="none" stroke="${C.amber}" stroke-width="5"/>`; front.innerHTML = f; lampG.setAttribute('opacity', s.lamp.at.toFixed(2)); lan.setAttribute('opacity', (0.35 + 0.65 * s.lamp.at).toFixed(2));
    },
  };
}
