// The Gap Game as a picture: one interface, two drawings (3D and flat). Both draw a GapSim. Square-on: equal pieces look equal.
import { makeStage } from '../../stage.js';
import { C, mix, bend } from '../../models/shape.js';
import * as P from '../../models/props.js';
import * as G from '../../models/gap.js';
import { makeFigure, people, poseOf } from '../../models/people.js';
import { pictureOf, loadMarks } from '../../models/portrait.js';
import { SPAN, POST, TALL } from './sim.js';

const HEAD = { noor: [7.1, -4.6, 0], pakka: [6, -1.95, 0] };                 // size and height of the rival behind the table
const lampAt = rival => [-3.55, rival ? 6.55 : 4.3, -1.2], WIDE = SPAN / 2 + 0.72, LABEL = -1.02;
export const boxOf = rival => [-WIDE, -2.2, WIDE, rival ? 6.6 : 4.05];
const HANG = { scarf: [0.1, 0, 1.05], tip: [0, 0, 0.35] };                                 // at a table the loose end of her scarf hangs; it does not blow across the board
const NOOR = { think: { head: [0.3, 0.1, 0.05], chest: [0.1, 0, -0.03] }, away: { head: [0.05, -0.75, 0.1] } }, PAKKA = { think: { cap: [0.24, 0.12, 0, 0, -0.01], body: [0.05, 0, 0] }, away: {} };
const height = f => POST + TALL * f.tall.at, seen = x => Math.abs(x) < SPAN / 2 + 1.3;
const spanOf = (sim, i) => { const s = sim.split; const [a, b] = sim.ends, e = s === null ? [a, b] : i ? [s, b] : [a, s]; return s === null && i ? null : e.map(v => sim.X(v)); };
const shut = (sim, f) => (f.at < sim.ends[0] || f.at > sim.ends[1] ? sim.dark.at : 0);   // out of play: 0 … 1
export const handArt = who => pictureOf(G.hand(who), { height: 170, turn: who === 'noor' ? 0.12 : 0.35, tip: 0.1, lamp: [-2, 1.2, 3.4], power: 5.5, id: `hand-${who}` });

export async function look3d(host, { rival, eating, turned }) {
  const LAMP = lampAt(rival), S = await makeStage(host); if (!S) return null; S.canvas.style.touchAction = 'none';
  S.air({ near: 3, far: 46, amount: 0.92, deep: [-1.2, -3.4], horizon: 0.42, spread: 0.8, up: '#8fa6bd', down: '#33435a', moon: '#6f8dab', moonFrom: [-0.5, 0.7, 0.6], top: '#060d19', mid: '#1f3a50' });
  const T = S.group([0, 0, 0]), m = (s, o = {}) => S.mesh(s, { parent: T, ...o });
  m(G.yard()); const wins = G.windows(), panes = m(G.pane(), { count: wins.length }); wins.forEach((w, i) => panes.put(i, w));
  m(G.table()); m(G.rail()); const bands = m(G.band(), { count: 4 }), notches = m(G.notch(), { count: 60 }), poles = m(G.pole(), { count: 14 }), bars = m(G.bar(), { count: 14 }), knobs = m(G.knob(), { count: 14 }), specks = m(G.speck(), { count: 60 });
  const lan = m(P.lantern(3.7), { at: LAMP }), cord = G.pole(); m(cord, { at: [LAMP[0], LAMP[1] - 0.05, LAMP[2]] }).scale.set(0.45, 4, 0.45); S.halo({ parent: lan, at: [0, -0.72, 0.3], size: 4.4, color: '#ffb155', power: 0.8, core: 0.7 });
  if (eating) m(G.biscuits(), { at: [2.75, 0.42, -2], k: 1.15 });
  const who = rival && makeFigure(S, rival, { parent: T, at: [0, HEAD[rival][1], -3.4], k: HEAD[rival][0], rot: [0, rival === 'pakka' ? -0.1 : 0.05, 0], seed: 2 }), NAP = rival === 'pakka' ? PAKKA : NOOR;
  if (rival === 'noor') { const pose = who.mesh.pose; who.mesh.pose = p => pose({ ...p, scarf: [0.1, 0, 1.05 + (p.scarf?.[2] || 0) * 0.3], tip: [0, 0, 0.35 + (p.tip?.[2] || 0) * 0.3] }); }
  if (rival) S.shade({ parent: T, at: [0, 0.6, -2.4], size: [5.5, 1.6], power: 0.6 });
  S.mist({ at: [-4, 1.4, -4.6], size: [13, 3.2], power: 0.42 }); S.mist({ at: [5, 1.1, -4.8], size: [13, 3], power: 0.36, seed: 4 });
  S.lamp(0, { at: [-2.6, 5.2, 2.6], power: 1.7, reach: 15 }); S.lamp(1, { at: [2.4, 4.2, 7], color: '#ffe2c0', power: 0.62, reach: 20 }); S.lamp(2, { at: [0, 0.6, 1.2], color: '#ffbe6a', power: 0.3, reach: 6 }); S.lamp(3, { at: [6, 7, -7], color: '#5d8bb0', power: 0.6, reach: 22 }); S.lamp(4, { power: 0, reach: 9 }); S.lamp(5, { at: [-1.9, 5.4, 0.6], power: rival ? 0.75 : 0, reach: 7 });   // a warm light for the face
  const flame = S.halo({ parent: T, power: 0, size: 3, core: 1 }), flood = S.halo({ parent: T, power: 0, size: 9, color: '#ff9f3d', core: 0 }), here = S.halo({ parent: T, power: 0, size: 1.6, core: 0 }), runs = [0, 1].map(() => S.halo({ parent: T, power: 0, size: 1.5, core: 1 }));
  const cloths = new Map(), shot = { box: boxOf(rival), fov: 18, yaw: 0, pitch: 0 }; let names = null, tags = null, mineTag = null, mineName = null; S.look(shot);
  const flip = p => { if (!turned()) return p; const r = S.canvas.getBoundingClientRect(); return [r.left + r.right - p[0], r.top + r.bottom - p[1]]; };
  return {
    three: true, get scale() { return S.scale; }, size(w, h, ins) { S.inset(ins); }, run: f => S.frame(f), redraw: S.redraw,
    toPage(x, y) { const p = S.project([x, y, 0]); return flip([p.x, p.y]); }, toWorld(px, py) { const [x, y] = flip([px, py]), p = S.ground({ clientX: x, clientY: y }, 0); return [p.x, p.y]; },
    react: (move, o) => who?.play(move, o), mood: (name, ms = 260) => who?.keep(NAP[name] || {}, ms), lost(f) { S.onLost = f; }, dispose: S.dispose,
    draw(sim, { hint, t }) {
      T.position.y = sim.thump.at; const w = sim.win.at; let n = 0;
      bands.count = 4; for (const i of [0, 1]) { const e = spanOf(sim, i), k = Math.max(0, sim.bands[i].at); if (!e) { bands.put(i, [0, 0, 0], [0, 0, 0], 0); continue; } bands.put(i, [(e[0] + e[1]) / 2, 0, 0], [0, 0, 0], [Math.max(0.01, e[1] - e[0]), 1, 1]); bands.dye(i, mix(mix('#4d3a22', C.amber, Math.min(1, k)), C.core, w)); }
      // the stretch that is out of play goes dark
      for (const i of [0, 1]) { const [a, b] = i ? [sim.ends[1], sim.to[1]] : [sim.to[0], sim.ends[0]], x0 = sim.X(a), x1 = sim.X(b), k = sim.dark.at; bands.put(2 + i, [(x0 + x1) / 2, 0, 0.004], [0, 0, 0], k > 0.02 && x1 - x0 > 0.05 ? [x1 - x0, 1, 1] : 0); bands.dye(2 + i, mix('#8a6636', '#141d2b', k)); }
      // flags
      const live = new Set(); for (const f of sim.flags) {
        const x = sim.xOf(f); if (!seen(x) || n > 13) { const c = cloths.get(f); if (c) c.mesh.visible = false; continue; } live.add(f);
        const h = height(f), y = f.y.at, off = mix('#ffffff', '#3b4552', shut(sim, f)); let c = cloths.get(f); if (!c || c.name !== f.name) { if (c) S.remove(c.mesh); cloths.set(f, c = { name: f.name, mesh: m(G.bannerOf(f.by, f.name), { rig: G.BONES }) }); }
        poles.put(n, [x, y, 0.02], [0, 0, 0], [1, h, 1]); poles.dye(n, off); knobs.put(n, [x, y + h, 0.02], [0, 0, 0], 1 + 0.35 * f.lamp.at); knobs.dye(n, off); bars.put(n, [x, y + h - 0.12, 0.08], [0, 0, f.sway.at * 0.05], [G.clothWidth(f.name) + 0.16, 1, 1]); bars.dye(n++, off); const k = shut(sim, f); if ((c.k || 0) !== k) { c.k = k; c.mesh.tone(off); }
        c.mesh.visible = true; c.mesh.position.set(x, y + h - 0.12, 0.1 + 0.16 * f.tall.at); c.mesh.scale.set(1, Math.max(0.08, f.open.at), 1); c.mesh.pose({ cloth: [f.sway.at * 0.35, 0, f.sway.at * 0.05], tail: [f.sway.at * 1.1, 0, 0] });
      }
      for (const [f, c] of cloths) if (!sim.flags.includes(f)) { S.remove(c.mesh); cloths.delete(f); } poles.count = bars.count = knobs.count = n;
      // marks
      const L = sim.marks.filter(q => !q.out), key = L.map(q => q.label).join(); if (key !== names) { if (tags) S.remove(tags); tags = L.length ? m(G.labels(L.map(q => q.label), 0.52), { rig: L.map((q, i) => ({ name: 'n' + i, at: [0, 0, 0] })), clear: true }) : null; names = key; }
      if (tags) { const pose = {}; L.forEach((q, i) => { pose['n' + i] = [0, 0, 0, sim.X(q.v), LABEL - q.row * 0.55 + 0.35 * (1 - q.grow.at), q.grow.at > 0.35 && !q.lit.goal ? 0.06 : -3]; }); tags.pose(pose); }
      const own = L.find(q => q.lit.goal), on = own?.label ?? null; if (on !== mineName) { if (mineTag) S.remove(mineTag); mineTag = on ? m(G.labels([on], 0.62, C.teal), { clear: true }) : null; mineName = on; } if (own) mineTag.position.set(sim.X(own.v), LABEL - own.row * 0.55, 0.08);
      let i = 0; for (const q of sim.marks) { const x = sim.X(q.v), g = Math.max(0, q.grow.at); if (!seen(x) || i > 58) continue; notches.put(i, [x, -0.02, 0.05], [0, 0, 0], [0.055 + 0.05 * q.lit.at, (q.out ? 0.34 : 0.62 + 0.55 * q.row) * g, 1]); notches.dye(i++, q.out ? '#6d8299' : mix(C.chalk, C.teal, q.lit.at)); } 
      for (const d of sim.dust) if (i < 60) { notches.put(i, [d.x, d.y, 0.3], [0, 0, 0], 0.07 * (1 - d.t / 0.6)); notches.dye(i++, '#d8b07a'); } notches.count = i;
      let j = 0; for (const s of sim.specks) { const x = sim.X(s.v); if (Math.abs(x) > 13 || j > 59) continue; specks.put(j, [x, 0.1 + s.z * 0.55, -0.35 - s.z * 2.7], [0, s.turn, 0], s.big * Math.max(0, s.size.at)); specks.dye(j++, ['#8d7a63', '#6d7f8f', '#a08a55'][s.kind]); } specks.count = j;
      // light
      const g = sim.X(sim.source), top = sim.flags.find(f => f.lamp.goal), hy = top ? top.y.at + height(top) + 0.1 : 2.5;
      flame.set({ at: [g, hy, 0.5], power: top ? 1.1 * top.lamp.at : 0, size: 2.6 }); flood.set({ at: [g, 1.4, 0.6], power: 0.4 * w, size: 6 + 5 * w }); S.lamp(4, { at: [g, hy, 1.4], power: 2 * w, reach: 4 + 9 * w });
      wins.forEach((p, q) => panes.dye(q, mix('#22344a', '#ffc765', Math.max(q % 4 === 1 ? 0.55 : 0, Math.min(1, Math.max(0, w * 2.6 - Math.abs(p[0] - g) / 7))))));
      here.set(hint ? { at: [hint[0], hint[1], 0.7], power: 0.4 + 0.26 * Math.sin(t * 4.2), size: 1.7 } : { power: 0 });
      runs.forEach((r, q) => { const u = sim.run; r.set(u && u.t < 1 ? { at: [sim.X(q ? u.b + (u.a - u.b) / 2 * u.t : u.a + (u.b - u.a) / 2 * u.t), -0.1, 0.5], power: 1 } : { power: 0 }); }); S.moved();
    },
  };
}

// ---- flat ---- the same table as a night poster. Units of the sim times 100, y down.
const D = (tag, at = {}, inner = '') => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); if (inner) e.innerHTML = inner; return e; };
const N = v => (v * 100).toFixed(1), hex = c => (typeof c === 'string' ? c : '#' + c.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''));
const KEY = { stamp: 1, self: 2, doubt: 0, fright: 0, down: 0, look: 0, wave: 1, laugh: 2, biscuit: 1, point: 0 };
export async function lookFlat(host, { rival, eating, turned }) {
  await loadMarks(); const LAMP = lampAt(rival), back = D('svg', { class: 'gap-back', 'aria-hidden': 'true' }), front = D('svg', { class: 'gap-front', 'aria-hidden': 'true' }), face = document.createElement('div'); face.className = 'gap-face'; host.append(back, face, front);
  const F = 'font-family="Yatra One,Mukta,sans-serif" text-anchor="middle"'; let s = 40, cx = 0, cy = 0, raf = 0, shown = null, faceT = 0, W = 1;
  const defs = '<defs><linearGradient id="gs" x2="0" y2="1"><stop stop-color="#0a1626"/><stop offset=".6" stop-color="#1f3a50"/><stop offset="1" stop-color="#1b2c3e"/></linearGradient><radialGradient id="gl"><stop stop-color="#ffc56a" stop-opacity=".85"/><stop offset=".35" stop-color="#ffab45" stop-opacity=".32"/><stop offset="1" stop-color="#ff9a30" stop-opacity="0"/></radialGradient><linearGradient id="gt" x2="0" y2="1"><stop stop-color="#4c3425"/><stop offset="1" stop-color="#8f6241"/></linearGradient><linearGradient id="gb" x2="0" y2="1"><stop stop-color="#5b3e2b"/><stop offset=".55" stop-color="#2c2527"/><stop offset="1" stop-color="#0d1826"/></linearGradient></defs>';
  const wins = G.windows(), houses = G.YARD.map(([x, , w, h]) => `<path d="M${N(x - w / 2 - 0.14)} ${N(-0.7 - h)}l${N(w * 0.18)} -62h${N(w * 0.64 + 0.28)}l${N(w * 0.18)} 62z" fill="#3a4f68"/><path d="M${N(x - w / 2)} ${N(-0.7 - h)}h${N(w)}V0H${N(x - w / 2)}z" fill="#26384f"/>`).join('');
  const gb = D('g', {}, `${houses}${wins.map(([x, y]) => `<rect class="gap-w" x="${N(x - 0.15)}" y="${N(-y - 0.2)}" width="30" height="40" fill="#22344a"/>`).join('')}<circle cx="${N(LAMP[0])}" cy="${N(-LAMP[1] + 0.75)}" r="230" fill="url(#gl)"/><path d="M${N(LAMP[0])} -1100V${N(-LAMP[1])}" stroke="#6b5434" stroke-width="7"/>`), sky = D('rect', { width: '100%', height: '100%', fill: 'url(#gs)' }); back.innerHTML = defs; back.append(sky, gb);
  const lanP = pictureOf(P.lantern(3.7), { height: 130, power: 5, id: 'gap-lantern' }), lanE = D('image', { href: lanP.toDataURL(), x: N(LAMP[0] - 0.45), y: N(-LAMP[1]), width: 90, height: 122, preserveAspectRatio: 'xMidYMid meet' }); gb.append(lanE);
  const planks = Array.from({ length: 5 }, (_, i) => `<path d="M-1400 ${-70 + i * 15}H1400" stroke="#2a1c14" stroke-opacity=".55" stroke-width="${1.5 + i * 0.4}"/>`).join('');
  front.innerHTML = defs; const gf = D('g', {}, `<path d="M-1400 -72H1400V0H-1400z" fill="url(#gt)"/>${planks}<path d="M-1400 0H1400V260H-1400z" fill="url(#gb)"/><path d="M-1400 260H1400V900H-1400z" fill="#0d1826"/><path d="M-1400 124H1400" stroke="#1a1414" stroke-opacity=".5" stroke-width="3"/><path d="M-1400 12H1400" stroke="#6e5230" stroke-width="15"/>`), live = D('g'); front.append(gf); gf.append(live);
  if (eating) { const b = pictureOf(G.biscuits(), { height: 60, tip: 0.35, power: 4, id: 'gap-biscuits' }); gf.insertBefore(D('image', { href: b.toDataURL(), x: 200, y: -98, width: 170, height: 64 }), live); }
  // a person's picture is slow to make, so only what the table does not hide is made, once for each pose, and the later ones while nobody is waiting
  let faces = {}, later = 0; const NAP = rival === 'pakka' ? PAKKA : NOOR, CUT = rival === 'pakka' ? [-0.62, 0.4, 0.62, 1.42] : [-0.72, 0.72, 0.52, 1.86];
  const make = (move, key = KEY[move] ?? 0) => {
    const [k] = HEAD[rival], id = move + key + Math.round(s); if (faces[id]) return faces[id];
    const Q = people(rival), pose = NAP[move] || (move === 'rest' ? {} : Q.moves[move][key][1]); return faces[id] = pictureOf(Q.shape, { bones: bend(Q.rig, poseOf(Q, rival === 'noor' ? { ...pose, ...HANG } : pose)), height: (CUT[3] - CUT[1]) * k * s, box: CUT, pad: 0, dpr: Math.min(devicePixelRatio || 1, 1.3), turn: rival === 'pakka' ? -0.1 : 0.05, lamp: [-1.2, 1.9, 1.7], power: 4.2, color: '#ffc98a' });
  };
  const put = move => {
    if (!rival) return; const [k, y0] = HEAD[rival], c = make(move), b = c.box; if (c === shown) return; shown = c;
    c.style.cssText = `position:absolute;left:${cx + b[0] * k * s}px;top:${cy - (y0 + b[3] * k) * s}px;width:${(b[2] - b[0]) * k * s}px;height:${(b[3] - b[1]) * k * s}px`; face.replaceChildren(c);
  };
  const ahead = () => { clearTimeout(later); const list = rival ? ['think', ...(rival === 'pakka' ? ['stamp', 'self'] : [eating ? 'biscuit' : 'wave', 'laugh'])] : []; const one = () => { const m = list.shift(); if (m) { make(m); later = setTimeout(one, 160); } }; later = setTimeout(one, 260); };
  let mood = 'rest';
  const flag = (f, x) => {
    const h = height(f), y = -(f.y.at + h), w = G.clothWidth(f.name) / 2 * 100, [col, ink] = G.CLOTH[f.by], o = Math.max(0.1, f.open.at), H = G.CLOTH_H * 100, T = G.TAIL * 100, sw = f.sway.at * 6;
    const edge = { point: `L${w} ${H}L${sw} ${H + T}L${-w} ${H}`, swallow: `L${w} ${H + T}L${sw} ${H + 6}L${-w} ${H + T}`, stub: `L${w} ${H + 13}H${-w}`, straight: `L${w} ${H + 5}H${-w}` }[G.EDGE[f.by]];
    return `<g transform="translate(${N(x)} ${(y * 100).toFixed(1)})"><path d="M0 0V${(h * 100 + 14).toFixed(1)}" stroke="#d9bd87" stroke-width="10"/>${f.lamp.at > 0.02 ? `<circle r="${150 * f.lamp.at}" fill="url(#gl)"/>` : ''}<g transform="translate(0 12) scale(1 ${o.toFixed(3)})"><path d="M${-w} -4H${w}${edge}z" fill="${col}"/><path d="M${-w} -4H${w}V10H${-w}z" fill="#000" opacity=".2"/><path d="M${-w * 0.45} 10V${H}M${w * 0.5} 10V${H}" stroke="#000" stroke-opacity=".08" stroke-width="16"/><text y="70" ${F} font-size="68" fill="${ink}">${f.name}</text></g><path d="M${-w - 8} 12H${w + 8}" stroke="#d8b478" stroke-width="9" stroke-linecap="round"/><circle cy="-8" r="12" fill="${f.lamp.at > 0.3 ? C.core : '#f0c766'}"/></g>`;
  };
  return {
    three: false, get scale() { return s; }, redraw() {}, lost() {},
    size(w, h, i) { const [x0, y0, x1, y1] = boxOf(rival), fw = Math.max(40, w - i.left - i.right), fh = Math.max(40, h - i.top - i.bottom); s = Math.min(fw / (x1 - x0), fh / (y1 - y0)); cx = i.left + fw / 2 - (x0 + x1) / 2 * s; cy = i.top + fh / 2 + (y0 + y1) / 2 * s; W = w; for (const g of [gb, gf]) g.setAttribute('transform', `translate(${cx} ${cy}) scale(${s / 100})`); shown = null; put(mood); ahead(); },
    run(step) { let last = 0; const tick = now => { raf = 0; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (step(dt)) raf = requestAnimationFrame(tick); }; if (!raf) raf = requestAnimationFrame(tick); },
    toPage(x, y) { const r = host.getBoundingClientRect(), p = [cx + x * s, cy - y * s]; return turned() ? [r.right - p[0], r.bottom - p[1]] : [r.left + p[0], r.top + p[1]]; },
    toWorld(px, py) { const r = host.getBoundingClientRect(), p = turned() ? [r.right - px, r.bottom - py] : [px - r.left, py - r.top]; return [(p[0] - cx) / s, (cy - p[1]) / s]; },
    react(move) { put(move); clearTimeout(faceT); faceT = setTimeout(() => put(mood), 1000); }, mood(name) { mood = name || 'rest'; clearTimeout(faceT); put(mood); },
    dispose() { cancelAnimationFrame(raf); clearTimeout(faceT); clearTimeout(later); back.remove(); face.remove(); front.remove(); },
    draw(sim, { hint, t }) {
      const w = sim.win.at, g = sim.X(sim.source); let o = '';
      for (const p of sim.specks) { const x = sim.X(p.v); if (Math.abs(x) < W / s) o += `<ellipse cx="${N(x)}" cy="${N(-0.1 - p.z * 0.5)}" rx="${7 * p.big * Math.max(0, p.size.at)}" ry="${4 * p.big * Math.max(0, p.size.at)}" fill="${['#a08a70', '#7f8f9d', '#b59a5f'][p.kind]}" opacity=".7"/>`; }
      if (w > 0.01) o += `<circle cx="${N(g)}" cy="-120" r="${420 * w}" fill="url(#gl)"/>`;
      for (const i of [0, 1]) { const e = spanOf(sim, i), k = Math.min(1, Math.max(0, sim.bands[i].at, w)); if (e && k > 0.01) o += `<path d="M${N(e[0])} 12H${N(e[1])}" stroke="${hex(mix(C.amber, C.core, w))}" stroke-width="16" opacity="${k.toFixed(2)}"/>`; }
      if (sim.dark.at > 0.02) for (const [a, b] of [[sim.to[0], sim.ends[0]], [sim.ends[1], sim.to[1]]]) if (b > a) o += `<path d="M${N(sim.X(a))} 12H${N(sim.X(b))}" stroke="#141d2b" stroke-width="16" opacity="${sim.dark.at.toFixed(2)}"/>`;
      for (const q of sim.marks) { const x = sim.X(q.v), k = Math.max(0, q.grow.at); if (!seen(x) || k < 0.02) continue; o += `<path d="M${N(x)} 6V${((q.out ? 38 : 64 + 55 * q.row) * k).toFixed(1)}" stroke="${q.out ? '#6d8299' : hex(mix(C.chalk, C.teal, q.lit.at))}" stroke-width="${6 + 6 * q.lit.at}"/>`; if (!q.out) o += `<text x="${N(x)}" y="${(120 + 55 * q.row - 30 * (1 - k)).toFixed(1)}" ${F} font-size="54" fill="${hex(mix(C.chalk, C.teal, q.lit.at))}" opacity="${Math.min(1, k)}">${q.label}</text>`; }
      for (const f of [...sim.flags].sort((a, b) => a.tall.at - b.tall.at)) { const x = sim.xOf(f); const k = shut(sim, f); if (seen(x)) o += k > 0.02 ? `<g opacity="${(1 - 0.62 * k).toFixed(2)}">${flag(f, x)}</g>` : flag(f, x); }
      for (const d of sim.dust) o += `<circle cx="${N(d.x)}" cy="${N(-d.y)}" r="${5 * (1 - d.t / 0.6)}" fill="#d8b07a"/>`;
      if (sim.run?.t < 1) { const u = sim.run, m = (u.b - u.a) / 2 * u.t; for (const v of [u.a + m, u.b - m]) o += `<circle cx="${N(sim.X(v))}" cy="10" r="60" fill="url(#gl)"/><circle cx="${N(sim.X(v))}" cy="10" r="11" fill="${C.core}"/>`; }
      if (hint) o += `<circle cx="${N(hint[0])}" cy="${N(-hint[1])}" r="${46 + 7 * Math.sin(t * 4.2)}" fill="none" stroke="${C.amber}" stroke-width="7"/>`;
      live.innerHTML = o; gb.querySelectorAll('.gap-w').forEach((e, i) => { const k = Math.max(i % 4 === 1 ? 0.55 : 0, Math.min(1, Math.max(0, w * 2.6 - Math.abs(wins[i][0] - g) / 7))); if (e.k !== k) { e.k = k; e.setAttribute('fill', hex(mix('#22344a', '#ffc765', k))); } });
    },
  };
}
