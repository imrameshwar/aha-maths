// The Cage as a picture: one interface, two drawings (3D and flat). Both draw a CageSim.
import { makeStage } from '../../stage.js';
import { C, Shape, mix } from '../../models/shape.js';
import * as P from '../../models/props.js';
import { makeFigure } from '../../models/people.js';
import { makeShaft, makeRail } from '../../models/shaft.js';
import { makeFlatShaft } from '../../models/shaft-flat.js';
import { X, isUp } from './sim.js';

const SHAPE = { b: () => P.balloon(), s: () => P.stone(), bag1: () => P.bag(1), bag2: () => P.bag(2), bag3: () => P.bag(3, { k: 1.08 }), bag5: () => P.bag(5, { k: 1.2 }), bunch3: () => P.bunch(3), small: () => P.bag(1, { sealed: true, k: 0.95 }), big: () => P.bag(2, { sealed: true, k: 1.22 }) };
export const pops = t => Math.min(1, (t < 0.5 ? 0 : ((t - 0.5) / 1.9) ** 1.7));   // how many of the 61 umbrellas are open: slowly, then all at once
export const swings = t => (t < 0.4 ? 0 : 0.62 * Math.sin((t - 0.4) * 3.6) * Math.exp(-(t - 0.4) * 0.35));

const BIG = 1.1, PAKKA = 1.22;                                              // the cage and its passenger, larger than in the story: here they are the toy
// an upright phone never sees the yard beside the house; lying down, or with very large letters, it does
export const seesYard = () => innerWidth > innerHeight || parseFloat(getComputedStyle(document.documentElement).fontSize) > 22;
export async function look3d(host, { top, bottom, kinds, long = 4.2 }) {
  const S = await makeStage(host); if (!S) return null; S.canvas.style.touchAction = 'none';
  S.air({ near: 5, far: 34, amount: 1, deep: [-9.5, -15], horizon: 0.45, spread: 0.75, up: '#93a7bc', down: '#3d4a5f', moon: '#6a86a3' });
  const sh = makeShaft(S, { top, bottom, signed: true, outside: seesYard() }), G = sh.group, rail = makeRail(S, { parent: G, at: [X.rail, 0, 0.1] });
  rail.group.scale.x = long / 4.2; sh.cage.scale.setScalar(BIG); sh.pakka.group.scale.multiplyScalar(PAKKA);
  const things = {}; for (const k of kinds) things[k] = { m: S.mesh(SHAPE[k](), { count: 12, parent: G }), n: 0 };
  const cs = new Shape(); cs.tube([[0, 0, 0], [0, -1, 0]], 0.0125, C.rope, { sides: 4, caps: [false, false] }); const cords = S.mesh(cs, { count: 40, parent: G });
  const hs = new Shape(); hs.tube(Array.from({ length: 13 }, (_, i) => [Math.sin(i / 12 * 6.283) * 0.05, -0.05 + Math.cos(i / 12 * 6.283) * 0.05, 0]), 0.0125, C.rope, { sides: 4, caps: [false, false] }); const loops = S.mesh(hs, { count: 12, parent: G });
  const vahida = makeFigure(S, 'vahida', { parent: G, at: [-2.44, 3.002, 0.2], k: 0.5, rot: [0, 0.3, 0], seed: 1 }); S.shade({ parent: vahida.group, at: [0, 0.012, 0], size: [0.75, 0.6], power: 0.75 });
  const lan = S.mesh(P.lantern(0.85), { parent: G, at: [-2.86, 3.93, 0.3] }); S.halo({ parent: lan, at: [0, -0.16, 0.06], size: 1.7, color: '#ffb155', power: 0.8, core: 0.8 });
  S.lamp(0, { power: 1.4, reach: 4.4 }); S.lamp(1, { at: [-2.7, 3.8, 0.85], power: 1.15, reach: 2.9 }); S.lamp(3, { at: [-1, 8, 6], color: '#5d8bb0', power: 0.32, reach: 30 }); S.lamp(4, { color: '#ffe2c0', power: 0.75, reach: 14 }); S.lamp(5, { power: 0, reach: 6 });
  const spark = Array.from({ length: 3 }, () => S.halo({ parent: G, power: 0, size: 1.5, core: 0.2 })), here = S.halo({ parent: G, power: 0, size: 1.5, core: 0 }), flood = S.halo({ parent: G, power: 0, size: 6, color: '#ff9f3d', core: 0 });
  const beacons = Array.from({ length: 3 }, () => S.halo({ parent: G, power: 0, size: 2.7, color: '#ffa53f', core: 0 }));
  let shown = null;
  return {
    three: true, get scale() { return S.scale; }, size(w, h, ins) { S.inset(ins); }, run: f => S.frame(f), redraw: S.redraw,
    toPage(x, y) { const p = S.project([x, y, 0.2]); return [p.x, p.y]; }, toWorld(px, py) { const p = S.ground({ clientX: px, clientY: py }, 0.2); return [p.x, p.y]; },
    react(who, m) { return { pakka: sh.pakka, vahida }[who]?.play(m); }, lost(f) { S.onLost = f; }, dispose: S.dispose,
    draw(sim, { hint, t }) {
      const y = sim.cage.y, shot = sim.shot, spill = (shot.box[3] - shot.box[1]) * 0.35, sees = (a, b) => b > shot.box[1] - spill && a < shot.box[3] + spill; S.look(shot); vahida.group.visible = lan.visible = sees(2.9, 4.1); sh.drum.visible = sees(top + 1, top + 2.2);   // nothing is drawn that is out of sight
      sh.setFloor(y, sim.sway.at);
      for (const [n, o] of sim.floors) { const q = sh.state[n - sh.bottom]; if (q) { q.lit = Math.max(0, o.lit.at); q.open = Math.max(0, o.open.at); q.ring = Math.max(0, o.ring.at); q.mine = false; } } sh.paint();
      const lit = sim.goal, w = sim.win.at; if (lit !== null && lit !== undefined) S.lamp(2, { at: [X.door, lit + 0.75, 0.35], power: (sim.floors.get(lit)?.lit.at || 0) * (0.9 + 1.5 * w), reach: 2 + 3.4 * w }); else S.lamp(2, { power: 0 });
      const on = [...sim.floors].filter(([, o]) => o.lit.goal === 1); beacons.forEach((b, i) => b.set(on[i] ? { at: [X.door, on[i][0] + 0.6, 0.3], power: 0.5 * Math.min(1, on[i][1].lit.at) } : { power: 0 }));
      flood.set({ at: [X.door, (lit ?? 0) + 0.45, 0.4], power: 0.42 * w }); S.lamp(4, { at: [1.8, y + 1.6, 5.5], power: 0.75 + 0.25 * w });
      rail.group.position.y = y + 0.52; rail.bow(sim.bow.at); let ic = 0, il = 0; for (const k in things) things[k].n = 0; const lights = [];
      for (const o of sim.items) {
        const q = things[o.k]; if (!q || q.n > 11) continue; const up = isUp(o.k), row = sim.rowOf(Math.max(0, o.slot)), held = o.phase === 'held' || o.grab, z = held ? 0.6 : 0.28 - row * 0.2;
        q.m.put(q.n, [o.x, y + o.y, z], [0, up ? 0.12 : ((o.id * 37) % 7 - 3) * 0.05, o.r || 0], o.hide ? 0 : sim.k * o.size * (1 + 0.16 * o.pulse)); q.m.dye(q.n++, '#ffffff'); if (o.pulse > 0.03) lights.push([o.x, y + o.y + (up ? 0.4 : -0.34) * sim.k, z + 0.3, o.pulse]);
        if (o.phase === 'on' && o.slot >= 0) { const n = sim.knot({ ...o, a: 0 }); cords.dye(ic, '#ffffff'); cords.put(ic++, [n.hx, y + n.hy, z - 0.06], [0, 0, Math.atan2(o.x - n.hx, n.hy - o.y)], [1, Math.hypot(o.x - n.hx, n.hy - o.y), 1]); }
        if (o.mate && up && o.phase === 'on' && o.mate.phase === 'on') { const m = o.mate; cords.dye(ic, C.vermilion); cords.put(ic++, [o.x, y + o.y, z + 0.06], [0, 0, Math.atan2(m.x - o.x, o.y - m.y)], [3.6, Math.hypot(m.x - o.x, o.y - m.y), 2]); }
      }
      for (const h of sim.hooks) { const n = sim.knot({ ...h, a: 0 }), up = isUp(h.k), a = up ? Math.PI - h.a : h.a, l = Math.min(0.34, n.len), ex = n.hx + Math.sin(a) * l, ey = y + n.hy - Math.cos(a) * l; cords.dye(ic, '#ffffff'); cords.put(ic++, [n.hx, y + n.hy, 0.2], [0, 0, a], [1, l, 1]); if (il < 12) loops.put(il++, [ex, ey, 0.2], [0, 0, a], 1 + 0.6 * h.pulse); if (h.pulse > 0.03) lights.push([ex, ey, 0.4, h.pulse]); }
      cords.count = ic; loops.count = il; for (const k in things) things[k].m.count = things[k].n;
      spark.forEach((s, i) => { const l = lights[i]; s.set(l ? { at: l.slice(0, 3), power: 0.75 * l[3], size: 1.2 + 0.5 * l[3] } : { power: 0 }); });
      here.set(hint ? { at: [hint[0], hint[1], 0.8], power: 0.34 + 0.24 * Math.sin(t * 4.2), size: 1.4 } : { power: 0 });
      // what is behind the door
      const open = sim.openDoor; if (shown !== null && shown !== open) { sh.secret(shown).show(0); shown = null; }
      if (open !== null && open !== undefined && open >= bottom && open <= top) { const s = sh.secret(open), k = Math.max(0, Math.min(1, sim.floors.get(open)?.open.at || 0)); shown = open; s.show(k); const u = sim.show.door === open ? sim.show.t : 0; if (open === -4) { s.pop(pops(u)); const k2 = pops(u); s.group.scale.setScalar(1 + 0.3 * k2); s.group.position.x = X.door + 0.34 * k2; } if (open === 1) s.swing(swings(u)); S.lamp(5, { at: [X.door + 0.1, open + 0.75, 0.75], power: open === lit ? 0 : 1.25 * k, reach: 2.2 }); } else S.lamp(5, { power: 0 });
    },
  };
}

// ---- flat ---- the same shaft as a drawing; things, empty strings and surprises are drawn here
const D = (tag, at, inner = '') => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in at) e.setAttribute(k, at[k]); if (inner) e.innerHTML = inner; return e; };
export async function lookFlat(host, { top, bottom, kinds, long = 4.2 }) {
  const f = await makeFlatShaft(host, { top, bottom, signed: true }), { N, pic } = f, F = 'font-family="Yatra One,Mukta,sans-serif" text-anchor="middle"', R = C.rope;
  const bag = (n, k = 1, seal) => `<g transform="scale(${k})"><path d="M-7 4Q0-4 7 4L6 9H-6Z" fill="#8a6843"/><path d="M-6 9C-18 18-30 30-29 43-28 57-16 61 0 61S28 57 29 43C30 30 18 18 6 9Z" fill="${seal ? '#7f6244' : '#b98f58'}"/><path d="M-6 9C-14 18-24 30-24 42" fill="none" stroke="#fff3d6" stroke-opacity=".35" stroke-width="3"/><path d="M-7 9H7" stroke="${seal ? C.vermilion : R}" stroke-width="5"/><rect x="-18" y="27" width="36" height="26" rx="2" fill="${seal ? '#977751' : '#f1e3c2'}"/><text y="48" ${F} font-size="24" fill="#2a1c12">${seal ? '?' : '−' + n}</text></g>`;
  const ball = (x, y, k, t = '') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4 4l4-9 4 9Z" fill="#8c3a26"/><ellipse cy="-39" rx="31" ry="34" fill="${f.u('ball')}"/><ellipse cx="-12" cy="-55" rx="6" ry="3.6" fill="#fff2e2" opacity=".75" transform="rotate(-30 -12 -55)"/><text y="-28" ${F} font-size="35" fill="#40160c">${t}</text></g>`;
  const ART = { b: ball(0, 0, 1, '+1'), s: `<path d="M-22 10L0 0 22 10" stroke="${R}" stroke-width="4" fill="none"/><path d="M-27 16L-18 9H19L28 17V52L20 59H-20L-28 51Z" fill="${f.u('rock')}"/><path d="M-27 16L-18 9H19L28 17L21 20H-20Z" fill="#dbe5ec" opacity=".5"/><path d="M-22 10V58M22 10V58" stroke="${R}" stroke-width="3.4"/><text y="46" ${F} font-size="33" fill="#0c1420">−1</text>`,
    bag1: bag(1), bag2: bag(2), bag3: bag(3, 1.08), bag5: bag(5, 1.2), small: bag(0, 0.95, 1), big: bag(0, 1.22, 1), bunch3: ball(-20, -8, 0.72) + ball(20, -10, 0.72) + ball(0, -26, 0.86, '+3') };
  const va = f.person('vahida', { turn: 0.35, lamp: [-0.7, 1.7, 2.6], power: 5.6, color: '#ffe2bd' });
  f.extra.innerHTML = `<g><circle cx="-262" cy="-374" r="120" fill="${f.u('glow')}" opacity=".7"/>${pic(f.thing(P.lantern(0.85), { height: 90 }), -2.62, 3.93, 1)}<ellipse cx="-242" cy="-299" rx="26" ry="4" fill="#02060c" opacity=".5"/>${pic(va, -2.42, 3, 0.45)}</g>`;
  const behind = D('g', { class: 'behind' }), flood = D('circle', { r: 330, fill: f.u('glow'), opacity: 0 }); f.extra.append(flood, behind);
  const cords = D('g', { stroke: R, 'stroke-width': 2.6, fill: 'none' }), things = D('g', {}), hint = D('circle', { r: 58, fill: 'none', stroke: C.amber, 'stroke-width': 5 }); f.over.append(cords, things, hint);
  const inner = D('g', { transform: `scale(${BIG})` }), pk = f.cage.querySelector('.pakka'); inner.append(...f.cage.childNodes); f.cage.append(inner); pk.setAttribute('transform', `translate(-36 -7) scale(${PAKKA}) translate(36 7)`); const bar = f.hang.querySelector('.bar2');
  const made = new Map(), pick = c => behind.querySelectorAll(c), quiet = { items: [] }; let W = 1, H = 1, ins = null, shown = null, raf = 0;
  const PROP = { '-2': [P.bucket, 0, 1.2], '-3': [P.paper, 0, 1.1], '-5': [P.ink, -0.1, 1.2], 3: [P.kettle, 0, 0.9], 0: [P.lantern, 0, 1.3] };
  function open(n) {
    behind.innerHTML = ''; shown = n; if (n === null) return; behind.setAttribute('transform', `translate(${N(X.door)} ${N(-n)})`); let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647;
    if (n === -4) behind.innerHTML = Array.from({ length: 61 }, (_, i) => { const x = (r() - 0.5) * 78, y = -4 - Math.floor(i / 9) * 8 - r() * 5, a = r() * 60 - 30, c = ['#4a6ca0', '#a3465d', '#4f8c79', '#a37742', '#646478'][i % 5]; return `<g class="um" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"><path class="shut" d="M-2 0Q-5-14 0-27Q5-14 2 0Z" fill="${c}"/><g class="wide" visibility="hidden"><path d="M0-24V0Q0 5 4 3" stroke="#8a5a34" stroke-width="2" fill="none"/><path d="M-17-12Q-14-27 0-28Q14-27 17-12Q11-16 6-12Q0-16-6-12Q-11-16-17-12Z" fill="${c}"/><path d="M-6-12Q-5-22 0-28Q5-22 6-12" fill="none" stroke="#0d1826" stroke-opacity=".35"/></g></g>`; }).join('');
    else if (n === 1) behind.innerHTML = `<g class="sw"><path d="M-14-76V-24M14-76V-24" stroke="${R}" stroke-width="3"/><rect x="-19" y="-25" width="38" height="5" rx="1.500" fill="#a8703c"/><rect x="-10" y="-28" width="21" height="4" rx="1.500" fill="#b8b3a6"/></g>`;
    else { const [make, x, k] = PROP[n] || [() => P.crate(''), 0, 0.62]; behind.innerHTML = pic(f.thing(make(), { height: 90 }), x, n === 0 ? 0.72 : 0, k); }
  }
  return {
    three: false, get scale() { return f.scale; }, size(w, h, i) { W = w; H = h; ins = i; }, redraw() {}, lost() {},
    run(step) { let last = 0; const tick = now => { raf = 0; const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; if (step(dt)) raf = requestAnimationFrame(tick); }; if (!raf) raf = requestAnimationFrame(tick); },
    toPage(x, y) { const r = host.getBoundingClientRect(), p = f.toPage(x, y); return [p[0] + r.left, p[1] + r.top]; }, toWorld(px, py) { const r = host.getBoundingClientRect(); return f.toWorld(px - r.left, py - r.top); },
    react(w, m) { f.react(w, m); }, dispose() { cancelAnimationFrame(raf); f.dispose(); },
    draw(sim, { hint: at, t }) {
      const all = sim.items; sim.items = quiet.items; f.draw(sim, W, H, ins); sim.items = all; const y = sim.cage.y; let b = ''; for (let i = 0; i <= 8; i++) { const x = X.rail + i / 8 * long; b += `${i ? 'L' : 'M'}${N(x)} ${N(-y - sim.railY(x))}`; } bar.setAttribute('d', b);
      for (const [o, e] of made) if (!all.includes(o)) { e.remove(); made.delete(o); }
      let d = '', tie = '';
      for (const o of all) {
        let e = made.get(o); if (!e) { made.set(o, e = D('g', {}, `<circle class="pu" cy="${isUp(o.k) ? -40 : 34}" r="62" fill="${f.u('glow')}" opacity="0"/>${ART[o.k]}`)); things.append(e); }
        e.setAttribute('transform', `translate(${N(o.x)} ${N(-y - o.y)}) rotate(${(-(o.r || 0) * 57).toFixed(1)}) scale(${(sim.k * o.size * (1 + 0.16 * o.pulse)).toFixed(3)})`); e.style.opacity = o.hide ? 0 : 1; e.firstChild.setAttribute('opacity', o.pulse.toFixed(2));
        if (o.phase === 'on' && o.slot >= 0) { const n = sim.knot({ ...o, a: 0 }); d += `M${N(n.hx)} ${N(-y - n.hy)}L${N(o.x)} ${N(-y - o.y)}`; if (o.mate?.phase === 'on' && isUp(o.k)) tie += `M${N(o.x)} ${N(-y - o.y)}L${N(o.mate.x)} ${N(-y - o.mate.y)}`; }
      }
      for (const h of sim.hooks) { const n = sim.knot({ ...h, a: 0 }), s = isUp(h.k) ? 1 : -1, l = Math.min(0.34, n.len), ex = N(n.hx + Math.sin(h.a) * l), ey = N(-y - n.hy - s * Math.cos(h.a) * l), r = 5 + 5 * h.pulse; d += `M${N(n.hx)} ${N(-y - n.hy)}L${ex} ${ey}m${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }
      cords.innerHTML = `<path d="${d}"/><path d="${tie}" stroke="${C.vermilion}" stroke-width="7"/>`;
      hint.style.display = at ? '' : 'none'; if (at) { hint.setAttribute('cx', N(at[0])); hint.setAttribute('cy', N(-at[1])); hint.setAttribute('r', 52 + 8 * Math.sin(t * 4.2)); }
      flood.setAttribute('opacity', 0.8 * sim.win.at); flood.setAttribute('cx', N(X.door)); flood.setAttribute('cy', N(-(sim.goal ?? 0) - 0.45));
      const door = sim.openDoor ?? null; if (door !== shown) open(door); if (door !== null) { const k = Math.max(0, Math.min(1, sim.floors.get(door)?.open.at || 0)), u = sim.show.door === door ? sim.show.t : 0; behind.style.opacity = k; behind.setAttribute('transform', `translate(${N(X.door + (door === -4 ? 0.34 * pops(u) : 0))} ${N(-door)}) scale(${door === -4 ? 1 + 0.25 * pops(u) : 1})`);
        if (door === -4) { const n = pops(u) * 61; pick('.um').forEach((e, i) => { const on = i < n; e.children[0].setAttribute('visibility', on ? 'hidden' : 'visible'); e.children[1].setAttribute('visibility', on ? 'visible' : 'hidden'); }); }
        if (door === 1) { const a = swings(u); pick('.sw')[0].setAttribute('transform', `translate(0 -76) scale(${1 + a * 0.25} ${Math.cos(a)}) translate(0 76)`); } }
    },
  };
}
